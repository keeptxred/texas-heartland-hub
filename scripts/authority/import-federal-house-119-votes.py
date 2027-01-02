#!/usr/bin/env python3
"""Conservative source-backed Texas U.S. House 119th Congress roll-call importer.

This is a research-data collection tool, NOT an indexability certification or
a claim that any member has voted on every bill. It uses only public,
individual recorded votes from the U.S. House Clerk, not sponsored-bill
inference or AI copy. Historical term: January 2025 through January 2027.

Fail-closed properties:
* The official House MemberData XML must identify the 119th Congress before
  the first run. Once captured, the verified 119th mapping can be used after
  the Clerk advances to the next Congress, with unchanged source provenance.
* Each bioguide ID is matched by TX district, party and a plausible full name.
* Each roll must have the expected year, roll number and 119th Congress.
* Missing roll 001, invalid XML, unexpected non-404 HTTP, or source drift
  abort the run rather than manufacturing zero activity.
* Source descriptions are neutral and fully traceable to original XML URLs.
* Existing verified records are retained on failures; no successful partial
  publication after a corrupt or inaccessible source.
"""
from __future__ import annotations

import argparse
import datetime as dt
import difflib
import hashlib
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path
from xml.etree import ElementTree as ET

MEMBER_URL = "https://clerk.house.gov/xml/lists/MemberData.xml"
ROLL_URL = "https://clerk.house.gov/evs/{year}/roll{roll:03d}.xml"
ROOT = Path(__file__).resolve().parents[2]
CANDIDATE_PATH = ROOT / "scripts/authority/texas-119th-house-candidate-roster.json"
RESULT_PATH = ROOT / "data/authorities/texas-house-119th-official-votes.json"
YEARS = (2025, 2026)
MAX_BYTES = 1_500_000
SOURCE_CONGRESS = 119

class SourceError(RuntimeError):
    pass

def local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]

def direct(parent: ET.Element, name: str) -> ET.Element | None:
    return next((c for c in parent if local(c.tag) == name), None)

def path_text(parent: ET.Element, *parts: str) -> str:
    node = parent
    for part in parts:
        node = direct(node, part)
        if node is None:
            return ""
    return (node.text or "").strip()

def parse_xml(blob: bytes, expected: str) -> ET.Element:
    if len(blob) > MAX_BYTES or b"<!ENTITY" in blob.upper():
        raise SourceError("XML exceeds safe limit or contains an entity declaration")
    try:
        root = ET.fromstring(blob)
    except ET.ParseError as e:
        raise SourceError(f"Invalid official source XML: {e}") from e
    if local(root.tag) != expected:
        raise SourceError(f"Unexpected source XML root: {local(root.tag)!r}")
    return root

def normalized(value: str) -> str:
    ascii_value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9]+", " ", ascii_value.lower())).strip()

def parse_members(blob: bytes) -> dict:
    root = parse_xml(blob, "MemberData")
    congress = path_text(root, "title-info", "congress-num")
    if congress != str(SOURCE_CONGRESS):
        raise SourceError(f"Expected 119th Congress Clerk MemberData, got {congress or 'missing'}")
    members_element = direct(root, "members")
    if members_element is None:
        raise SourceError("Official member data lacks <members>")
    rows = {}
    ids = set()
    for member in members_element:
        if local(member.tag) != "member":
            continue
        state_district = path_text(member, "statedistrict")
        if not re.fullmatch(r"TX\d{2}", state_district):
            continue
        district = int(state_district[-2:])
        info = direct(member, "member-info")
        if info is None:
            raise SourceError(f"Missing member-info for TX district {district}")
        bioguide = path_text(info, "bioguideID")
        name = path_text(info, "official-name") or (
            path_text(info, "firstname") + " " + path_text(info, "lastname")
        ).strip()
        party = path_text(info, "party")
        if not re.fullmatch(r"[A-Z]\d{6}", bioguide):
            # The 119th TX-23 seat is vacant in the Jan 2 source roster. A
            # legitimate vacant-seat row has no Bioguide ID, party or named
            # legislator. Never assign its recorded votes to a placeholder.
            if district == 23 and not bioguide and not party and (
                not name or normalized(name) in ("vacant", "vacancy")
            ):
                continue
            raise SourceError(
                f"Invalid bioguide ID in TX district {district}: "
                f"name={name!r}, party={party!r}, id={bioguide!r}"
            )
        if party not in ("R", "D", "I") or not name:
            raise SourceError(f"Missing name/party in TX district {district}")
        if district in rows or bioguide in ids:
            raise SourceError(f"Duplicate Texas district/bioguide: {district}/{bioguide}")
        rows[district] = {"bioguideId": bioguide, "officialName": name, "party": party,
                          "district": district, "source": MEMBER_URL}
        ids.add(bioguide)
    if len(rows) < 30 or len(rows) > 38:
        raise SourceError(f"Implausible Clerk Texas member count: {len(rows)}")
    return rows

def reconcile(candidate: dict, clerk: dict) -> dict:
    if candidate.get("congress") != SOURCE_CONGRESS or candidate.get("schema") != 1:
        raise SourceError("Unexpected local 119th candidate roster schema")
    roster = candidate.get("members", [])
    if len(roster) < 30 or len(roster) > 38:
        raise SourceError("Unexpected Texas House local roster size")
    result = {}
    seen = set()
    for expected in roster:
        district, declared = expected["district"], expected["name"]
        if district in seen:
            raise SourceError(f"Repeated local TX district {district}")
        seen.add(district)
        official = clerk.get(district)
        if not official:
            raise SourceError(f"Clerk has no 119th member for KTR TX-{district}")
        official_name = official["officialName"]
        name_ratio = difflib.SequenceMatcher(
            None, normalized(declared), normalized(official_name)
        ).ratio()
        if name_ratio < .62:
            raise SourceError(f"Name mismatch TX-{district}: {declared!r} vs {official_name!r}")
        if expected["party"] != official["party"]:
            raise SourceError(f"Party discrepancy TX-{district}; requires individual review")
        result[str(district)] = {**official, "displayName": declared,
                                 "officeUrl": expected["officialOfficeUrl"]}
    if len(result) != len(roster):
        raise SourceError("Incomplete verified Texas delegation mapping")
    return result

def action_day(text: str, year: int) -> str:
    for fmt in ("%d-%b-%Y", "%d-%B-%Y", "%Y-%m-%d"):
        try:
            value = dt.datetime.strptime(text, fmt).date()
            if value.year != year:
                raise SourceError("House roll call has a mismatched action year")
            return value.isoformat()
        except ValueError:
            pass
    raise SourceError(f"Unparseable House roll-call date: {text!r}")

def parse_roll(blob: bytes, year: int, number: int, members: dict) -> list:
    root = parse_xml(blob, "rollcall-vote")
    meta = direct(root, "vote-metadata")
    vote_data = direct(root, "vote-data")
    if meta is None or vote_data is None:
        raise SourceError("House roll-call missing vote metadata/data")
    congress = path_text(meta, "congress")
    roll_num = path_text(meta, "rollcall-num")
    if congress != str(SOURCE_CONGRESS) or not roll_num.isdigit() or int(roll_num) != number:
        raise SourceError(f"Wrong roll identity: {congress}/{roll_num}, expected 119/{number}")
    date_iso = action_day(path_text(meta, "action-date"), year)
    question = path_text(meta, "vote-question")
    outcome = path_text(meta, "vote-result")
    bill = path_text(meta, "legis-num")
    if not question or not outcome:
        raise SourceError(f"Unexplained 119th House recorded vote {year}/{number}")
    by_id = {v["bioguideId"]: v for v in members.values()}
    source = ROLL_URL.format(year=year, roll=number)
    results = []
    seen = set()
    for record in vote_data:
        if local(record.tag) != "recorded-vote":
            continue
        leg = direct(record, "legislator")
        vote = path_text(record, "vote")
        if leg is None:
            continue
        member_id = leg.get("name-id", "")
        if member_id not in by_id:
            continue
        if member_id in seen:
            raise SourceError(f"Duplicate recorded member on official roll {source}")
        if leg.get("state", "TX") != "TX" or not vote:
            raise SourceError(f"Bad Texas member attribution/vote on {source}")
        seen.add(member_id)
        member = by_id[member_id]
        results.append({"bioguideId": member_id, "districtAtRoster": member["district"],
                        "year": year, "roll": number, "date": date_iso,
                        "vote": vote, "question": question,
                        "result": outcome, "legislation": bill or None,
                        "sourceUrl": source})
    if not results:
        raise SourceError(f"House roll {year}/{number} had no matched Texas member votes")
    return results

def get_official(url: str, attempts: int = 3) -> bytes | None:
    if not (url == MEMBER_URL or re.fullmatch(
        r"https://clerk\.house\.gov/evs/202[56]/roll\d{3}\.xml", url
    )):
        raise SourceError("Unapproved external URL")
    req = urllib.request.Request(
        url, headers={"User-Agent": "KeepTXRed-Authority-Research/1.0 (+https://keeptxred.com)",
                      "Accept": "application/xml,text/xml;q=0.9,*/*;q=0.1"}
    )
    for attempt in range(attempts):
        try:
            with urllib.request.urlopen(req, timeout=22) as response:
                if response.url != url:
                    raise SourceError(f"Unexpected redirect from official Clerk XML source: {url}")
                blob = response.read(MAX_BYTES + 1)
                if len(blob) > MAX_BYTES:
                    raise SourceError(f"Oversized official XML response: {url}")
                if b"<" not in blob[:200]:
                    raise SourceError(f"Official source did not respond with XML: {url}")
                return blob
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if e.code not in (429, 500, 502, 503, 504) or attempt == attempts - 1:
                raise SourceError(f"Official source HTTP {e.code}: {url}") from e
        except (urllib.error.URLError, TimeoutError) as e:
            if attempt == attempts - 1:
                raise SourceError(f"Official source network failure: {url}") from e
        time.sleep(2 ** attempt)
    raise SourceError(f"Official source could not be fetched: {url}")

def verified_snapshot(previous: dict) -> dict | None:
    if previous.get("congress") != SOURCE_CONGRESS:
        return None
    members = previous.get("verifiedMembers")
    provenance = previous.get("memberDataProvenance", {})
    if (not isinstance(members, dict) or len(members) < 30 or
            provenance.get("sourceUrl") != MEMBER_URL or
            not re.fullmatch(r"[0-9a-f]{64}", provenance.get("sha256", ""))):
        return None
    return members

def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf8")) if path.exists() else {}

def import_batch(previous: dict, candidate: dict, member_blob: bytes | None,
                 fetched_rolls: dict[tuple[int, int], bytes | None],
                 max_per_year: int, today: str) -> dict:
    """Pure batch transformation for unit tests; caller performs network IO."""
    old_members = verified_snapshot(previous)
    fresh_members = None
    if member_blob is not None:
        try:
            fresh_members = reconcile(candidate, parse_members(member_blob))
        except SourceError as exc:
            if "Expected 119th Congress" not in str(exc) or not old_members:
                raise
    if fresh_members:
        if old_members and {
            k: v["bioguideId"] for k, v in fresh_members.items()
        } != {k: v["bioguideId"] for k, v in old_members.items()}:
            raise SourceError("Official 119th district/bioguide identity drift")
        members = fresh_members
        current_hash = hashlib.sha256(member_blob).hexdigest()
        prior_provenance = previous.get("memberDataProvenance", {})
        provenance = (
            prior_provenance
            if old_members and prior_provenance.get("sha256") == current_hash
            else {"sourceUrl": MEMBER_URL, "sha256": current_hash,
                  "capturedAt": today, "congress": 119}
        )
    elif old_members:
        members, provenance = old_members, previous["memberDataProvenance"]
    else:
        raise SourceError("No independently verified 119th House member mapping")
    records = list(previous.get("recordedVotes", []))
    cursors = dict(previous.get("lastProcessedRoll", {"2025": 0, "2026": 0}))
    complete = dict(previous.get("complete", {"2025": False, "2026": False}))
    for year in YEARS:
        if complete.get(str(year)):
            continue
        cursor = int(cursors.get(str(year), 0))
        missing = 0
        processed = 0
        for number in range(cursor + 1, cursor + max_per_year + 1):
            token = (year, number)
            if token not in fetched_rolls:
                break
            blob = fetched_rolls[token]
            if blob is None:
                missing += 1
                if number == 1 and cursor == 0:
                    raise SourceError(f"First official roll {year}/001 is not available")
                if missing >= 4:
                    complete[str(year)] = True
                    break
                continue
            if missing:
                raise SourceError(f"Roll-number gap in Clerk source for {year}: before {number}")
            new = parse_roll(blob, year, number, members)
            records.extend(new)
            cursors[str(year)] = number
            processed += 1
        if processed == 0 and not complete.get(str(year)):
            raise SourceError(f"Zero verified official rolls processed for {year}")
    seen = set()
    for item in records:
        key = (item["year"], item["roll"], item["bioguideId"])
        if key in seen:
            raise SourceError("Duplicate House roll-call/member evidence")
        seen.add(key)
        if not item["sourceUrl"].startswith(f"https://clerk.house.gov/evs/{item['year']}/"):
            raise SourceError("Improper official source provenance")
    records.sort(key=lambda x: (x["year"], x["roll"], x["bioguideId"]))
    changed = (
        not previous or records != previous.get("recordedVotes") or
        members != previous.get("verifiedMembers") or
        cursors != previous.get("lastProcessedRoll") or complete != previous.get("complete")
    )
    return {
        "schemaVersion": 1, "congress": 119, "scope": "Historic U.S. House recorded roll calls, 2025-2026; not legislation sponsorship, full roll call history until both cursors complete, or a current 120th roster",
        "capturedAt": today if changed else previous.get("capturedAt", today),
        "memberDataProvenance": provenance, "verifiedMembers": members,
        "lastProcessedRoll": cursors, "complete": complete, "recordedVotes": records,
        "indexability": "UNDETERMINED: evidence source data only; A–F officeholder quality gates and production readers remain separate",
    }

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--max-rolls-per-year", type=int, default=65)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    if not 1 <= args.max_rolls_per_year <= 250:
        raise SourceError("Batch must request 1-250 rolls per year")
    previous, candidate = load_json(RESULT_PATH), load_json(CANDIDATE_PATH)
    today = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    member_blob = get_official(MEMBER_URL)
    if member_blob is None:
        raise SourceError("Clerk current member XML 404; cannot verify source")
    # Parse/verify first to avoid downloading rolls for an unverified identity.
    if path_text(parse_xml(member_blob, "MemberData"), "title-info", "congress-num") == "119":
        reconcile(candidate, parse_members(member_blob))
    elif not verified_snapshot(previous):
        raise SourceError("Clerk already moved past 119th Congress and no verified archive exists")
    fetched = {}
    for year in YEARS:
        if previous.get("complete", {}).get(str(year), False):
            continue
        cursor = int(previous.get("lastProcessedRoll", {}).get(str(year), 0))
        for number in range(cursor + 1, cursor + args.max_rolls_per_year + 1):
            url = ROLL_URL.format(year=year, roll=number)
            fetched[(year, number)] = get_official(url)
            if fetched[(year, number)] is None:
                # Observe four missing consecutive records before finishing a year.
                missing = [fetched.get((year, x)) is None for x in range(max(1, number - 3), number + 1)]
                if len(missing) == 4 and all(missing):
                    break
            time.sleep(.15)
    updated = import_batch(previous, candidate, member_blob, fetched, args.max_rolls_per_year, today)
    print(json.dumps({"congress": 119, "members": len(updated["verifiedMembers"]),
                      "records": len(updated["recordedVotes"]),
                      "cursors": updated["lastProcessedRoll"], "complete": updated["complete"],
                      "dataFile": str(RESULT_PATH.relative_to(ROOT)),
                      "dryRun": args.dry_run}))
    if not args.dry_run and updated != previous:
        RESULT_PATH.parent.mkdir(parents=True, exist_ok=True)
        RESULT_PATH.write_text(json.dumps(updated, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except (SourceError, OSError, ValueError, KeyError, json.JSONDecodeError) as exc:
        print(f"OFFICIAL SOURCE HOLD: {exc}", file=sys.stderr)
        sys.exit(1)
