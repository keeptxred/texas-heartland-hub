#!/usr/bin/env python3
"""Check the deployed server-rendered Texas border authority page.

Run from the existing protected Cloudflare deployment workflow against the
newly deployed workers.dev URL, which reaches the Worker without production
zone bot challenges. This is *not* a Google URL Inspection API verdict.
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

CANONICAL = "https://keeptxred.com/texas-border-security"
REQUIRED_SECTIONS = {
    "border-powers",
    "border-spending",
    "border-litigation",
    "border-geography",
    "border-records",
}
REQUIRED_TEXT = (
    "Texas Border & Immigration",
    "Who controls what, what Texas budgeted, and how to check the law",
    "Texas and federal authority: a practical comparison",
    "2026–27 appropriations by agency",
    "SB 4: the orders behind the headlines",
    "Five border regions that should not be treated as one story",
    "Editorial accountability and limitations",
    "Keep TX Red editorial desk",
    "28 vehicle, 5 rail and 1 pedestrian",
    "May 29, 2026",
)
REQUIRED_LINKS = (
    "https://www.ca5.uscourts.gov/Opinions/pub/24/24-50149-CV2.pdf",
    "https://www.tmcec.com/wp-content/uploads/2026/05/26-50418_documents.pdf",
    "https://www.txdot.gov/projects/planning/international-trade-border-planning/btmp.html",
    "#border-powers",
)


def compact(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


class Page(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.canonicals: list[str] = []
        self.robots: list[str] = []
        self.anchors: set[str] = set()
        self.ids: set[str] = set()
        self.visible: list[str] = []
        self.h1: list[str] = []
        self.h1_count = 0
        self.in_h1 = False
        self.in_body = False
        self.ignored = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attrs_map = dict(attrs)
        if tag == "body":
            self.in_body = True
        if tag in {"script", "style", "template"}:
            self.ignored += 1
        if tag == "link" and "canonical" in (attrs_map.get("rel") or "").lower().split():
            self.canonicals.append(attrs_map.get("href") or "")
        if tag == "meta" and (attrs_map.get("name") or "").lower() == "robots":
            self.robots.append(attrs_map.get("content") or "")
        if self.in_body:
            if attrs_map.get("id"):
                self.ids.add(attrs_map["id"] or "")
            if tag == "a" and attrs_map.get("href"):
                self.anchors.add(attrs_map["href"] or "")
            if tag == "h1":
                self.h1_count += 1
                self.in_h1 = True

    def handle_endtag(self, tag: str) -> None:
        if tag in {"script", "style", "template"} and self.ignored:
            self.ignored -= 1
        if tag == "h1":
            self.in_h1 = False
        if tag == "body":
            self.in_body = False

    def handle_data(self, data: str) -> None:
        if self.in_body and not self.ignored:
            self.visible.append(data)
            if self.in_h1:
                self.h1.append(data)


def fetch(site_url: str, path: str = "/texas-border-security") -> tuple[int, str, str]:
    parsed = urlparse(site_url)
    if parsed.scheme != "https" or not parsed.netloc or parsed.username or parsed.password:
        raise ValueError("SITE_URL must be a valid HTTPS host")
    url = site_url.rstrip("/") + path
    with tempfile.TemporaryDirectory(prefix="ktr-border-verify-") as directory:
        body_path = Path(directory) / "body.html"
        headers_path = Path(directory) / "headers.txt"
        smoke_header = (
            ["--header", "x-keeptxred-deployment-smoke: canonical"]
            if parsed.hostname == "keeptxred-site.freddy-coppola.workers.dev"
            else []
        )
        result = subprocess.run(
            [
                "curl", "--location", "--retry", "2", "--retry-delay", "2",
                "--connect-timeout", "8", "--max-time", "45",
                "--silent", "--show-error", *smoke_header, "--dump-header", str(headers_path),
                "--output", str(body_path), "--write-out", "%{http_code}", url,
            ],
            capture_output=True, text=True, check=False,
        )
        if result.returncode:
            raise RuntimeError(f"GET {url} failed: curl exit={result.returncode}; {result.stderr.strip()[:250]}")
        status = int(result.stdout.strip()[-3:])
        return (
            status,
            body_path.read_text(encoding="utf-8", errors="replace"),
            headers_path.read_text(encoding="utf-8", errors="replace"),
        )


def main() -> int:
    site_url = os.environ.get("SITE_URL", "").strip()
    if not site_url:
        raise SystemExit("SITE_URL is required")
    status, html, headers = fetch(site_url)
    errors: list[str] = []
    if status != 200:
        errors.append(f"Expected HTTP 200; received {status}")
    if "<html" not in html.lower():
        errors.append("HTML document missing")
    page = Page()
    page.feed(html)
    h1 = compact(" ".join(page.h1))
    text = compact(" ".join(page.visible))
    if page.h1_count != 1 or h1 != "Texas Border & Immigration":
        errors.append(f"Expected one Texas Border & Immigration H1; found {page.h1_count} / {h1!r}")
    if page.canonicals != [CANONICAL]:
        errors.append(f"Expected exactly one self-canonical {CANONICAL}; found {page.canonicals!r}")
    if any("noindex" in tag.lower() for tag in page.robots):
        errors.append(f"HTML robots forbids indexing: {page.robots!r}")
    if re.search(r"(?im)^x-robots-tag:\s*.*noindex", headers):
        errors.append("HTTP X-Robots-Tag forbids indexing")
    missing_sections = REQUIRED_SECTIONS - page.ids
    if missing_sections:
        errors.append(f"Missing visible authority section IDs: {sorted(missing_sections)!r}")
    for marker in REQUIRED_TEXT:
        if marker not in text:
            errors.append(f"Missing rendered reader-visible text: {marker!r}")
    for href in REQUIRED_LINKS:
        if href not in page.anchors:
            errors.append(f"Missing source or navigation link in rendered document: {href!r}")
    research = text.find("Who controls what, what Texas budgeted, and how to check the law")
    articles = text.find("All Coverage in this Section")
    if research < 0 or articles < 0 or research >= articles:
        errors.append("Original research must render before the article directory")
    if errors:
        for issue in errors:
            print(f"::error title=Texas border SSR verification::{issue}", file=sys.stderr)
        print(f"FAIL: {len(errors)} border authority SSR checks failed at {site_url}", file=sys.stderr)
        return 1
    print(
        "PASS: Texas border page HTTP 200; indexable self-canonical; one correct H1; "
        f"{len(REQUIRED_SECTIONS)} visible sections; {len(REQUIRED_LINKS)} source/navigation links; "
        "new Texas-specific content is server rendered ahead of article directory."
    )
    print(f"Site: {site_url}; HTML bytes: {len(html.encode('utf-8'))}; H1: {h1}")
    data_status, data_html, data_headers = fetch(site_url, "/data/border-security")
    data_page = Page()
    data_page.feed(data_html)
    data_text = compact(" ".join(data_page.visible))
    data_errors = []
    if data_status != 200 or data_page.canonicals != ["https://keeptxred.com/data/border-security"] or data_page.h1_count != 1:
        data_errors.append("Data route must return 200 with one H1 and its self canonical")
    if any("noindex" in tag.lower() for tag in data_page.robots) or re.search(r"(?im)^x-robots-tag:\s*.*noindex", data_headers):
        data_errors.append("Data route must remain indexable")
    for section in ("agency-funding", "funding-history", "budget-drivers", "actual-expenditures", "reimbursement", "programs", "local-expenditures", "official-sources"):
        if section not in data_page.ids:
            data_errors.append(f"Missing spending section: {section}")
    for marker in ("Texas Border Security Spending & Accountability Tracker", "Federal reimbursement status", "Historical appropriations", "actual records", "Local Border Security Program"):
        if marker.lower() not in data_text.lower():
            data_errors.append(f"Missing rendered spending evidence: {marker}")
    download_path = "/datasets/texas-border-security-funding-2024-2027.csv"
    if download_path not in data_page.anchors:
        data_errors.append("Missing linked downloadable dataset")
    csv_status, csv_text, _ = fetch(site_url, download_path)
    if csv_status != 200 or len(csv_text.strip().splitlines()) != 14 or "source_2024_25,source_2026_27,reviewed" not in csv_text:
        data_errors.append("CSV response does not contain all 13 agency rows and provenance")
    if data_errors:
        for issue in data_errors:
            print(f"::error title=Border spending SSR verification::{issue}", file=sys.stderr)
        return 1
    print("PASS: border spending data route, indexability, eight sections, original evidence and 13-row CSV")
    policy_status, policy_html, policy_headers = fetch(site_url, "/policy/border-security")
    policy_page = Page()
    policy_page.feed(policy_html)
    policy_text = compact(" ".join(policy_page.visible))
    policy_errors = []
    if policy_status != 200 or policy_page.canonicals != ["https://keeptxred.com/policy/border-security"] or policy_page.h1_count != 1:
        policy_errors.append("Policy route must return 200 with one H1 and its self canonical")
    if any("noindex" in tag.lower() for tag in policy_page.robots) or re.search(r"(?im)^x-robots-tag:\s*.*noindex", policy_headers):
        policy_errors.append("Policy route must remain indexable")
    for section in ("current-status", "key-facts", "policy-context", "watch-for", "official-sources"):
        if section not in policy_page.ids or "#" + section not in policy_page.anchors:
            policy_errors.append(f"Missing policy section or navigation: {section}")
    for href in ("/data/border-security", "https://www.cruz.senate.gov/imo/media/doc/2026.pdf#page=1", "https://www.ca5.uscourts.gov/Opinions/pub/24/24-50149-CV2.pdf#page=7"):
        if href not in policy_page.anchors:
            policy_errors.append(f"Missing policy evidence link: {href}")
    for marker in ("26-50418", "Policy and litigation timeline", "not a final constitutional ruling"):
        if marker.lower() not in policy_text.lower():
            policy_errors.append(f"Missing rendered policy evidence: {marker}")
    if "https://www.cruz.senate.gov/imo/media/doc/2026.pdf#page=1" not in data_page.anchors:
        policy_errors.append("Missing official Senate letter on spending tracker")
    if policy_errors:
        for issue in policy_errors:
            print(f"::error title=Border policy SSR verification::{issue}", file=sys.stderr)
        return 1
    print("PASS: border policy route, self-canonical, indexability, dated litigation evidence and source navigation")
    print("Caveat: this verifies the deployed Worker response, not Google-selected canonical or indexing.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
