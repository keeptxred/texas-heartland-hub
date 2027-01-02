#!/usr/bin/env python3
"""Verify indexability and official-source research for representative pilot profiles.

The check is bound to the actual deployed Worker, not the preview source code.
Source retrieval is recorded separately; an upstream agency bot block is not
misreported as a broken URL or a false zero activity count.
"""
from __future__ import annotations

import html
import json
from pathlib import Path
from collections import Counter
import http.client
import os
import re
import socket
import sys
import time
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import urlparse

SITE_URL = os.environ.get("SITE_URL", "https://keeptxred-site.freddy-coppola.workers.dev").rstrip("/")
CANONICAL = "https://keeptxred.com"
READY = (
    "bryan-hughes", "judith-zaffirini", "terri-leo-wilson", "mihaela-plesa",
    "brent-money", "will-metcalf", "tan-parker", "royce-west",
    "joanne-shofner", "lois-kolkhorst", "richard-hayes", "cesar-blanco",
    "bob-hall", "robert-nichols", "charles-schwertner", "carol-alvarado",
    "paul-bettencourt", "angela-paxton", "phil-king", "mayes-middleton",
    "borris-miles", "molly-cook", "nathan-johnson",
    "joan-huffman", "roland-gutierrez", "chuy-hinojosa", "pete-flores",
    "donna-campbell", "jose-menendez", "adam-hinojosa", "charles-perry",
    "brent-hagenbuch", "kevin-sparks",
    "angelia-orr", "paul-dyson", "janis-holt",
    "greg-bonnen", "cody-vasut", "matt-morgan", "ron-reynolds", "gary-gates",
    "ryan-guillen", "todd-hunter", "katrina-pierson",
    "denise-villalobos", "oscar-longoria", "sergio-munoz", "janie-lopez",
    "erin-gamez", "mando-martinez", "terry-canales", "bobby-guerra",
    "richard-raymond", "alan-schoolcraft", "erin-zwiener",
    "sheryl-cole", "vikki-goodwin", "donna-howard", "gina-hinojosa", "james-talarico",
    "lulu-flores", "caroline-harris-davila", "brad-buckley", "hillary-hickland", "shelby-slawson",
    "cecil-bell", "keith-bell", "cole-hefner", "daniel-alders", "jay-dean",
    "cody-harris", "trent-ashby", "brian-harrison", "trey-wharton",
    "steve-toth", "stan-gerdes", "ellen-troxclair", "terry-wilson",
    "keresa-richardson", "ben-bumgarner", "andy-hopper",
    "shelley-luther", "mitch-little",
    "matt-shaheen", "jeff-leach", "david-spiller", "james-frank",
    "stan-lambert", "drew-darby", "carrie-isaac", "eddie-morales",
    "mary-gonzalez", "suleman-lalani", "vince-perez", "joe-moody",
    "claudia-ordaz", "don-mclaughlin", "brooks-landgraf", "tom-craddick",
    "dustin-burrows",
    "carl-tepper", "stan-kitzman", "john-smithee", "caroline-fairly",
    "ken-king", "candy-noble", "ramon-romero",
    "david-lowe", "salman-bhojani", "tony-tinderholt", "nicole-collier",
    "david-cook", "john-mcqueeney", "charlie-geren",
    "venton-jones",
    "chris-turner", "ana-maria-rodriguez-ramos", "rafael-anchia", "jessica-gonzalez",
    "terry-meza", "jared-patterson", "linda-garcia", "morgan-meyer", "aicha-davis",
    "toni-rose", "yvonne-davis", "angie-button",
    "rhetta-bowers", "john-bryant", "cas-garcia-hernandez",
    "trey-martinez-fischer", "philip-cortez", "john-lujan",
    "liz-campos", "barbara-gervin-hawkins",
    "marc-lahood", "mark-dorazio", "diego-bernal", "josey-garcia",
    "ray-lopez", "sam-harless", "charles-cunningham", "briscoe-cain",
    "dennis-paul", "tom-oliverson", "mano-deayala", "alma-allen",
    "mike-schofield", "ann-johnson", "jon-rosenthal", "john-bucy", "gene-wu", "lacey-hull", "charlene-ward-johnson", "armando-walle",
)
NOT_READY = ("dan-crenshaw", "john-cornyn", "greg-abbott", "jeff-barry", "sarah-eckhardt")
# LRL member 5750 records resignation effective 2026-11-19. The
# historical source work remains accessible; current certification does not.
HISTORICAL = ("giovanni-capriglione",)
NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}


class ParsedHtml(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.meta: list[dict[str, str]] = []
        self.links: list[dict[str, str]] = []
        self.h1 = 0
        self.anchors: list[str] = []
        self.media: list[str] = []
        self.words: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        row = {name.lower(): (value or "") for name, value in attrs}
        if tag == "meta":
            self.meta.append(row)
            if row.get("property", "").lower().startswith(("og:image", "twitter:image")) or row.get("name", "").lower().startswith("twitter:image"):
                self.media.append(row.get("content", ""))
        if tag in ("img", "source"):
            self.media.append(row.get("src", ""))
            self.media.extend(value.strip().split()[0] for value in row.get("srcset", "").split(",") if value.strip())
        if tag == "link" and (row.get("rel") == "image_src" or row.get("as") == "image"):
            self.media.append(row.get("href", ""))
            self.media.extend(value.strip().split()[0] for value in row.get("imagesrcset", "").split(",") if value.strip())
        elif tag == "link":
            self.links.append(row)
        elif tag == "h1":
            self.h1 += 1
        elif tag == "a":
            self.anchors.append(row.get("href", ""))

    def handle_data(self, data: str) -> None:
        if data.strip():
            self.words.append(data.strip())


# Retrying an interrupted TCP/HTTP transfer does not waive any page-level check.
# HTTP status codes, wrong canonicals, missing sources and failed robots gates are
# deliberately not retried or interpreted as successes.
MAX_INTERRUPTED_READ_ATTEMPTS = 3
INTERRUPTED_TRANSFER_ERRORS = (
    http.client.IncompleteRead,
    http.client.RemoteDisconnected,
    ConnectionResetError,
    TimeoutError,
    socket.timeout,
)


def get(path: str) -> tuple[int, str]:
    headers = {
        "User-Agent": "KeepTXRed-representative-pilot-smoke/1.0",
        "Cache-Control": "no-cache",
    }
    if "workers.dev" in SITE_URL:
        headers["x-keeptxred-deployment-smoke"] = "canonical"
    req = urllib.request.Request(SITE_URL + path, headers=headers)
    for attempt in range(1, MAX_INTERRUPTED_READ_ATTEMPTS + 1):
        try:
            with urllib.request.urlopen(req, timeout=40) as response:
                payload = response.read()
                declared_size = response.headers.get("Content-Length")
                if declared_size is not None and len(payload) != int(declared_size):
                    raise http.client.IncompleteRead(
                        payload, int(declared_size) - len(payload)
                    )
                return response.status, payload.decode("utf-8", errors="replace")
        except urllib.error.HTTPError as error:
            # A bad status is a page/deployment failure; never hide it by retrying.
            return error.code, error.read().decode("utf-8", errors="replace")
        except INTERRUPTED_TRANSFER_ERRORS + (urllib.error.URLError,) as error:
            # urllib wraps connect and TLS handshake timeouts in URLError.
            # Certificate failures and other non-transient URL errors still fail immediately.
            if isinstance(error, urllib.error.URLError) and not isinstance(error.reason, INTERRUPTED_TRANSFER_ERRORS):
                raise
            if attempt == MAX_INTERRUPTED_READ_ATTEMPTS:
                raise AssertionError(
                    f"{SITE_URL}{path}: interrupted HTTP response after "
                    f"{attempt} complete-fetch attempts: {error!r}"
                ) from error
            print(
                f"Transport interrupted at {SITE_URL}{path} "
                f"(attempt {attempt}/{MAX_INTERRUPTED_READ_ATTEMPTS}); "
                "retrying the entire document, not bypassing checks",
                file=sys.stderr,
            )
            time.sleep(attempt * 0.5)
    raise AssertionError(f"{SITE_URL}{path}: unexpected transport retry state")



HOUSE_RIGHTS_LEDGER = Path(__file__).with_name("representative-house-portrait-ledger.json")

def prohibited_house_portrait(url):
    try:
        p = urlparse(url)
        return (p.scheme == "https" and p.hostname in ("house.texas.gov", "www.house.texas.gov") and
                re.fullmatch(r"/images/members/[0-9]+[.]jpg", p.path) is not None)
    except ValueError:
        return False

def house_rights_ledger():
    rows = json.loads(HOUSE_RIGHTS_LEDGER.read_text())["cohort"]
    by_slug = {r["slug"]: r for r in rows}
    assert len(rows) == len(by_slug) == 146
    assert len({r["url"] for r in rows}) == 146
    assert sum(r["baselineSitemap"] for r in rows) == 119
    assert all(prohibited_house_portrait(r["url"]) for r in rows)
    return by_slug

def check_house_portrait_rights(parsed, rights):
    assert not any(prohibited_house_portrait(url) for url in parsed.media), "Prohibited Texas House portrait rendered"
    for r in rights:
        assert r["official"] in parsed.anchors, r["slug"] + ": official office source missing"


# Source-scoped outcomes only. Existing representative transport and
# indexability checks remain unchanged; no second request for a READY profile.
LEDGER_PATH = Path(__file__).with_name("representative-reviewed-outcomes-ledger.json")
HD133_STAGE_PATH = Path(__file__).with_name("pending-hd133-staged-authority.json")
HD131_STAGE_PATH = Path(__file__).with_name("pending-hd131-staged-authority.json")


class ResearchRows(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows = []
        self.current = None
        self.in_status = False
        self.in_bill = False
        self.in_role = False

    def handle_starttag(self, tag, attrs):
        row = dict(attrs)
        if tag == "li" and "data-research-bill" in row:
            assert self.current is None, "Nested research rows"
            self.current = dict(row)
            self.current.update(status=[], bill=[], role=[], links=[])
        elif self.current is not None:
            if tag == "span" and "data-research-status" in row:
                assert not self.in_status, "Nested status spans"
                self.in_status = True
            if tag == "span" and "data-research-role-label" in row:
                self.in_role = True
            if tag == "strong":
                self.in_bill = True
            if tag == "a":
                self.current["links"].append(row.get("href", ""))

    def handle_data(self, data):
        if self.current is not None and self.in_status:
            self.current["status"].append(data)
        if self.current is not None and self.in_role:
            self.current["role"].append(data)
        if self.current is not None and self.in_bill:
            self.current["bill"].append(data)

    def handle_endtag(self, tag):
        if self.current is None:
            return
        if tag == "span":
            self.in_status = False
            self.in_role = False
        if tag == "strong":
            self.in_bill = False
        if tag == "li":
            self.current["status"] = "".join(self.current["status"]).strip()
            self.current["bill"] = "".join(self.current["bill"]).strip()
            self.current["role"] = "".join(self.current["role"]).strip()
            self.rows.append(self.current)
            self.current = None


def check_reviewed_outcomes(body, expected):
    parser = ResearchRows()
    parser.feed(body)
    assert parser.current is None and len(parser.rows) == expected["recordCount"], expected["slug"] + ": missing research rows"
    role_labels = {"author":"Author","coauthor":"Coauthor","sponsor":"Sponsor in receiving chamber","cosponsor":"Cosponsor"}
    if expected["slug"] == "mano-deayala":
        # Exact HD133 staged projection adds seven official-journal resolution
        # clarifications and seven specific joint roles, not a generic exception.
        # Preserve the original central-ledger checks after reversing ONLY those
        # verified presentation labels. Full ordered reader evidence must match.
        pin = json.loads(HD133_STAGE_PATH.read_text())
        assert pin["slug"] == expected["slug"] and pin["scope"] == "representative-hd133-staged"
        assert len(pin["rows"]) == expected["recordCount"] == 32
        assert sum(r["law"] for r in pin["rows"]) == expected["becameLawCount"] == 17
        projected = [{"bill":row["bill"], "key":row.get("data-research-bill"),
                      "session":row.get("data-research-session"), "role":row.get("data-research-role"),
                      "roleText":row["role"], "date":row.get("data-research-last-action"),
                      "legislature":row.get("data-research-legislature"),
                      "law":row.get("data-research-law"), "status":row["status"], "links":row["links"]}
                     for row in parser.rows]
        pinned = [{**r, "legislature":str(r["legislature"]), "law":str(r["law"]).lower()}
                  for r in pin["rows"]]
        assert projected == pinned, "HD133 exact staged row or role/status/source mismatch"
        resolutions = {"HR 114","HR 115","HR 116","HR 117","HR 118","HR 119","HR 128"}
        assert {r["bill"] for r in projected if r["status"] == "Adopted (House resolution; not a law)"} == resolutions
        assert sum(r["roleText"].startswith("Joint ") for r in projected) == 7
        actual_outcomes = Counter("Adopted" if row["bill"] in resolutions and row["status"] == "Adopted (House resolution; not a law)" else row["status"] for row in parser.rows)
    elif expected["slug"] == "alma-allen":
        # Exact HD131 staged projection adds four official-journal resolution
        # clarifications and four specific joint roles, not a generic exception.
        # Preserve the original central-ledger checks after reversing ONLY those
        # verified presentation labels. Full ordered reader evidence must match.
        pin = json.loads(HD131_STAGE_PATH.read_text())
        assert pin["slug"] == expected["slug"] and pin["scope"] == "representative-hd131-staged"
        assert len(pin["rows"]) == expected["recordCount"] == 26
        assert sum(r["law"] for r in pin["rows"]) == expected["becameLawCount"] == 13
        projected = [{"bill":row["bill"], "key":row.get("data-research-bill"),
                      "session":row.get("data-research-session"), "role":row.get("data-research-role"),
                      "roleText":row["role"], "date":row.get("data-research-last-action"),
                      "legislature":row.get("data-research-legislature"),
                      "law":row.get("data-research-law"), "status":row["status"], "links":row["links"]}
                     for row in parser.rows]
        pinned = [{**r, "legislature":str(r["legislature"]), "law":str(r["law"]).lower()}
                  for r in pin["rows"]]
        assert projected == pinned, "HD131 exact staged row or role/status/source mismatch"
        resolutions = {"HR 1322","HR 1323","HR 1347","HR 1488"}
        assert {r["bill"] for r in projected if r["status"] == "Adopted (House resolution; not a law)"} == resolutions
        assert sum(r["roleText"].startswith("Joint ") for r in projected) == 4
        original_resolution_statuses = {"HR 1322":"Reported enrolled: Jun 1 2025 8:55PM","HR 1323":"Reported enrolled: Jun 1 2025 6:34PM","HR 1347":"Reported enrolled: Jun 1 2025 6:33PM","HR 1488":"Reported enrolled: Jun 3 2025 10:00AM"}
        actual_outcomes = Counter(original_resolution_statuses[row["bill"]] if row["bill"] in resolutions and row["status"] == "Adopted (House resolution; not a law)" else row["status"] for row in parser.rows)
    else:
        assert all(row["role"] == role_labels.get(row.get("data-research-role")) for row in parser.rows)
        actual_outcomes = Counter(row["status"] for row in parser.rows)
    actual_roles = Counter(row.get("data-research-role") for row in parser.rows)
    assert actual_roles == expected["roles"], expected["slug"] + ": role counts"
    assert actual_outcomes == expected["afterOutcome"], expected["slug"] + ": outcome counts"
    assert sum(row.get("data-research-law") == "true" for row in parser.rows) == expected["becameLawCount"]
    for item in expected["affected"]:
        rows = [row for row in parser.rows if
                row["bill"] == item["bill"] and row["data-research-bill"] == item["bill"]
                and row["data-research-session"] == item["session"]
                and row["data-research-legislature"] == str(item["legislature"])
                and row["data-research-last-action"] == item["lastActionDate"]
                and row["data-research-role"] == item["role"]
                and row["data-research-law"] == "false"
                and row["links"] == [item["source"]]]
        assert len(rows) == 1 and rows[0]["status"] == item["expected"], expected["slug"] + ": exact source outcome mismatch " + item["bill"]
    print("PASS exact reviewed outcome rows", expected["slug"], len(expected["affected"]))


def reviewed_ledger():
    data = json.loads(LEDGER_PATH.read_text())
    indexed = {r["slug"]: r for r in data["routes"]}
    assert len(data["routes"]) == len(indexed) == 111
    assert sum(len(r["affected"]) for r in indexed.values()) == 255
    assert sum(r["baselineSitemap"] for r in indexed.values()) == 92
    return indexed

def robots_tags(parsed: ParsedHtml) -> list[str]:
    return [entry.get("content", "").lower()
            for entry in parsed.meta if entry.get("name", "").lower() == "robots"]


def check_profile(slug: str, expected_index: bool, house_rights=None, reviewed=None) -> None:
    path = "/representatives/" + slug
    status, body = get(path)
    assert status == 200, f"{path}: HTTP {status} (expected 200)"
    parsed = ParsedHtml()
    parsed.feed(body)
    expected = CANONICAL + path
    canonical_links = [row["href"] for row in parsed.links if row.get("rel", "").lower() == "canonical"]
    assert canonical_links == [expected], f"{path}: wrong canonical {canonical_links}"
    values = robots_tags(parsed)
    assert len(values) == 1, f"{path}: expected exactly one robots meta, got {values}"
    robots = values[0].replace(" ", "")
    if expected_index:
        assert "index,follow" in robots and "noindex" not in robots, f"{path}: {robots}"
    else:
        assert "noindex,follow" in robots, f"{path}: {robots}"
    assert parsed.h1 == 1, f"{path}: expected one visible H1, got {parsed.h1}"
    assert not re.search(r'"@type"\s*:\s*"ProfilePage"', html.unescape(body)), f"{path}: unsupported ProfilePage schema"
    titles = [r.get("title", "") for r in parsed.meta if r.get("name") == "title"]
    assert "<title>" in body.lower() or titles, f"{path}: no title"
    if slug in HISTORICAL:
        copy = " ".join(parsed.words)
        assert "Former officeholder" in copy and "Historical representative record" in copy, f"{path}: missing former-officeholder notice"
        assert not expected_index, f"{path}: historical profile must not be indexed"
    if expected_index or slug in HISTORICAL:
        copy = " ".join(parsed.words)
        assert "Coverage and freshness" in copy, f"{path}: missing coverage boundaries"
        if slug == "dustin-burrows":
            assert "89th Legislature: documented Speaker actions" in copy, f"{path}: missing Speaker record module"
            assert "not evidence" in copy, f"{path}: missing no-bill-authorship disclaimer"
            speaker_links = {
                link for link in parsed.anchors
                if ((urlparse(link).hostname == "lrl.texas.gov" and
                     urlparse(link).path.startswith("/scanned/leadershipdocs/")) or
                    (urlparse(link).hostname == "www.house.texas.gov" and
                     urlparse(link).path.startswith("/pdfs/speaker/")))
            }
            assert len(speaker_links) >= 16, f"{path}: only {len(speaker_links)} real Speaker document links"
            assert "89th Legislature: official bill-role research" not in copy, f"{path}: misrepresented Speaker sponsorship"
        else:
            assert "89th Legislature: official bill-role research" in copy, f"{path}: missing source-linked research module"
            official_bill_links = {
                link for link in parsed.anchors
                if urlparse(link).hostname == "capitol.texas.gov" and "BillLookup/History.aspx" in link
            }
            assert len(official_bill_links) >= 16, f"{path}: only {len(official_bill_links)} linked official bills"
    if house_rights is not None:
        check_house_portrait_rights(parsed, [house_rights])
        print(f"PASS {path}: exact House portrait not rendered; official office source retained")
    if reviewed is not None:
        check_reviewed_outcomes(body, reviewed)
    print(f"PASS {path}: status=200 robots={robots} canonical={expected} server_html=True")


def main() -> None:
    rights = house_rights_ledger()
    reviewed = reviewed_ledger()
    for cohort in (rights, reviewed):
        assert set(slug for slug, r in cohort.items() if r["baselineSitemap"]).issubset(READY)
    # Current-only exact HD133 promotion; do not modify the historical central ledger.
    assert "mano-deayala" in READY and rights["mano-deayala"]["baselineSitemap"] is True
    assert reviewed["mano-deayala"]["baselineSitemap"] is False and reviewed["mano-deayala"]["baselineCertification"] == "NOT_READY"
    assert "alma-allen" in READY and rights["alma-allen"]["baselineSitemap"] is True
    assert reviewed["alma-allen"]["baselineSitemap"] is False and reviewed["alma-allen"]["baselineCertification"] == "NOT_READY"
    held = tuple(dict.fromkeys((*[slug for slug, r in rights.items() if not r["baselineSitemap"]], *[slug for slug, r in reviewed.items() if not r["baselineSitemap"] and slug not in ("mano-deayala","alma-allen")])))
    assert not set(held).intersection(READY)
    for slug in READY:
        check_profile(slug, True, rights.get(slug), reviewed.get(slug))
    for slug in dict.fromkeys((*NOT_READY, *HISTORICAL, *held)):
        check_profile(slug, False, rights.get(slug), reviewed.get(slug))

    status, body = get("/sitemap-representatives.xml")
    assert status == 200, f"representative sitemap HTTP {status}"
    root = ET.fromstring(body)
    urls = {item.text.strip() for item in root.findall("sm:url/sm:loc", NS) if item.text}
    expected = {CANONICAL + "/representatives/" + slug for slug in READY}
    assert urls == expected, f"sitemap mismatch actual={sorted(urls)} expected={sorted(expected)}"
    status, directory = get("/representatives")
    assert status == 200, f"directory returned {status}"
    parsed = ParsedHtml()
    parsed.feed(directory)
    assert not any("noindex" in meta for meta in robots_tags(parsed)), "directory became noindex"
    check_house_portrait_rights(parsed, rights.values())
    for slug in rights:
        assert parsed.anchors.count("/representatives/" + slug) == 1, slug + ": current House directory profile missing/duplicated"
    print("PASS directory 146 exact House links and no prohibited portrait render")
    assert not any("/representatives/" + slug in parsed.anchors for slug in HISTORICAL), "former officeholder listed in current directory"
    copy = " ".join(parsed.words)
    assert re.search(r"House District 98\s*—\s*Vacant", copy), "House District 98 vacancy missing"
    print(f"PASS representative sitemap: {len(urls)} certified URLs, non-ready excluded; directory indexable")


if __name__ == "__main__":
    main()
