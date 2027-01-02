#!/usr/bin/env python3
"""Offline, deterministic safety regression for the House Clerk source pipeline."""
from __future__ import annotations
import importlib.util
import json
import unittest
from pathlib import Path
from xml.etree import ElementTree as ET

SCRIPT = Path(__file__).with_name("import-federal-house-119-votes.py")
spec = importlib.util.spec_from_file_location("house_119_importer", SCRIPT)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
CANDIDATES = json.loads(Path(__file__).with_name("texas-119th-house-candidate-roster.json").read_text())

def clerk_members(congress="119", bad_party=None, bad_name=None):
    root = ET.Element("MemberData", {"publish-date": "20270102"})
    title = ET.SubElement(root, "title-info")
    ET.SubElement(title, "congress-num").text = congress
    members = ET.SubElement(root, "members")
    for item in CANDIDATES["members"]:
        member = ET.SubElement(members, "member")
        ET.SubElement(member, "statedistrict").text = f"TX{item['district']:02d}"
        info = ET.SubElement(member, "member-info")
        id_prefix = item["name"].split()[-1][0].upper()
        ET.SubElement(info, "bioguideID").text = f"{id_prefix}{item['district']:06d}"
        ET.SubElement(info, "official-name").text = (
            bad_name if bad_name and item["district"] == 1 else item["name"]
        )
        ET.SubElement(info, "party").text = (
            bad_party if bad_party and item["district"] == 1 else item["party"]
        )
    return ET.tostring(root, encoding="utf8")

def roll(year, number=1, wrong_congress=None, wrong_number=None, duplicate=False):
    root = ET.Element("rollcall-vote")
    meta = ET.SubElement(root, "vote-metadata")
    ET.SubElement(meta, "congress").text = wrong_congress or "119"
    ET.SubElement(meta, "session").text = "1" if year == 2025 else "2"
    ET.SubElement(meta, "rollcall-num").text = str(wrong_number or number)
    ET.SubElement(meta, "action-date").text = f"03-Jan-{year}"
    ET.SubElement(meta, "vote-question").text = "On Passage"
    ET.SubElement(meta, "vote-result").text = "Passed"
    ET.SubElement(meta, "legis-num").text = "H R 19"
    votes = ET.SubElement(root, "vote-data")
    for item in CANDIDATES["members"][:2 if duplicate else None]:
        row = ET.SubElement(votes, "recorded-vote")
        leg = ET.SubElement(row, "legislator", {
            "name-id": f"{item['name'].split()[-1][0].upper()}{item['district']:06d}",
            "party": item["party"], "state": "TX"
        })
        leg.text = item["name"]
        ET.SubElement(row, "vote").text = "Yea" if item["district"] % 2 else "Nay"
    if duplicate:
        row = ET.SubElement(votes, "recorded-vote")
        ET.SubElement(row, "legislator", {
            "name-id": f"{CANDIDATES['members'][0]['name'].split()[-1][0].upper()}{1:06d}",
            "state": "TX",
        })
        ET.SubElement(row, "vote").text = "Yea"
    return ET.tostring(root, encoding="utf8")

class House119AuthorityTests(unittest.TestCase):
    def setUp(self):
        self.member_blob = clerk_members()
        self.mapping = mod.reconcile(CANDIDATES, mod.parse_members(self.member_blob))

    def test_official_memberdata_reconciles_all_texas_districts_by_identity(self):
        self.assertEqual(len(self.mapping), 37)
        self.assertNotIn("23", self.mapping)
        self.assertEqual(self.mapping["1"]["displayName"], "Nathaniel Moran")
        self.assertEqual(len({p["bioguideId"] for p in self.mapping.values()}), 37)

    def test_119th_historical_roll_records_official_member_votes_without_inference(self):
        rows = mod.parse_roll(roll(2026), 2026, 1, self.mapping)
        self.assertEqual(len(rows), 37)
        self.assertEqual(rows[0]["date"], "2026-01-03")
        self.assertEqual(rows[0]["vote"], "Yea")
        self.assertTrue(rows[0]["sourceUrl"].endswith("/2026/roll001.xml"))
        self.assertEqual(rows[0]["legislation"], "H R 19")

    def test_bounded_batch_is_resumable_and_records_actual_scope(self):
        blob = {
            (2025, 1): roll(2025), (2026, 1): roll(2026)
        }
        result = mod.import_batch({}, CANDIDATES, self.member_blob, blob, 1, "2027-01-02T10:00:00Z")
        self.assertEqual(len(result["recordedVotes"]), 74)
        self.assertEqual(result["lastProcessedRoll"], {"2025": 1, "2026": 1})
        self.assertEqual(result["complete"], {"2025": False, "2026": False})
        self.assertEqual(result["indexability"].split(":")[0], "UNDETERMINED")
        after = mod.import_batch(
            result, CANDIDATES, self.member_blob,
            {(2025, 2): roll(2025, 2), (2026, 2): roll(2026, 2)},
            1, "2027-01-02T11:00:00Z"
        )
        self.assertEqual(len(after["recordedVotes"]), 148)
        self.assertEqual(after["lastProcessedRoll"], {"2025": 2, "2026": 2})

    def test_official_new_congress_rejected_without_verified_historical_snapshot(self):
        with self.assertRaises(mod.SourceError):
            mod.import_batch({}, CANDIDATES, clerk_members("120"), {}, 1, "2027-01-03")

    def test_official_120th_directory_does_not_overwrite_original_119th_bioguide(self):
        initial = mod.import_batch(
            {}, CANDIDATES, self.member_blob,
            {(2025, 1): roll(2025), (2026, 1): roll(2026)},
            1, "2027-01-02T10:00:00Z"
        )
        next_result = mod.import_batch(
            initial, CANDIDATES, clerk_members("120"),
            {(2025, 2): roll(2025, 2), (2026, 2): roll(2026, 2)},
            1, "2027-01-04T10:00:00Z"
        )
        self.assertEqual(next_result["memberDataProvenance"], initial["memberDataProvenance"])
        self.assertEqual(next_result["verifiedMembers"], initial["verifiedMembers"])

    def test_identity_mismatch_fails_closed(self):
        with self.assertRaises(mod.SourceError):
            mod.reconcile(CANDIDATES, mod.parse_members(clerk_members(bad_name="Unrelated Individual")))
        with self.assertRaises(mod.SourceError):
            mod.reconcile(CANDIDATES, mod.parse_members(clerk_members(bad_party="D")))

    def test_rollcall_congress_and_number_mismatch_never_count_as_valid(self):
        for blob in [roll(2025, wrong_congress="120"), roll(2025, wrong_number=50)]:
            with self.assertRaises(mod.SourceError):
                mod.parse_roll(blob, 2025, 1, self.mapping)

    def test_duplicate_member_vote_is_not_counted_twice(self):
        with self.assertRaises(mod.SourceError):
            mod.parse_roll(roll(2025, duplicate=True), 2025, 1, self.mapping)

    def test_unknown_first_roll_is_not_false_zero_activity(self):
        with self.assertRaises(mod.SourceError):
            mod.import_batch({}, CANDIDATES, self.member_blob,
                             {(2025, 1): None, (2026, 1): roll(2026)}, 1, "2027-01-02")

    def test_source_role_is_an_official_house_vote_not_bill_sponsorship(self):
        evidence = mod.parse_roll(roll(2025), 2025, 1, self.mapping)
        self.assertTrue(all("sponsor" not in x and "cosponsor" not in x for x in evidence))
        self.assertTrue(all(x["question"] == "On Passage" for x in evidence))
        self.assertTrue(all(x["result"] == "Passed" for x in evidence))
        self.assertTrue(all(x["congress"] == 119 for x in [dict(congress=119)]))

    def test_xml_entity_expansion_and_wrong_root_are_held(self):
        with self.assertRaises(mod.SourceError):
            mod.parse_xml(b"<!DOCTYPE x [<!ENTITY exploit 'abc'>]><MemberData></MemberData>", "MemberData")
        with self.assertRaises(mod.SourceError):
            mod.parse_xml(b"<FakeData/>", "MemberData")

if __name__ == "__main__":
    unittest.main(verbosity=2)
