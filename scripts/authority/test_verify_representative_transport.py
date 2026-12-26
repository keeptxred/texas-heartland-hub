#!/usr/bin/env python3
"""Contract tests for production representative smoke: full-body validation only."""
import html
import http.client
import importlib.util
import io
import json
from pathlib import Path
import unittest
from unittest.mock import patch
import urllib.error


SCRIPT = Path(__file__).with_name("verify-representative-pilot-production.py")
spec = importlib.util.spec_from_file_location("representative_production_smoke", SCRIPT)
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)


class Response:
    def __init__(self, status: int, body: bytes, declared_size: int | None = None):
        self.status = status
        self.body = body
        self.headers = {"Content-Length": str(
            len(body) if declared_size is None else declared_size
        )}

    def __enter__(self):
        return self

    def __exit__(self, *_args):
        return False

    def read(self):
        return self.body


class RepresentativeTransportTests(unittest.TestCase):
    def test_resigned_representative_is_historical_not_current(self):
        slug = "giovanni-capriglione"
        self.assertIn(slug, smoke.HISTORICAL)
        self.assertNotIn(slug, smoke.READY)
        # A historical page still must preserve official bill research.
        links = "".join(f'<a href="https://capitol.texas.gov/BillLookup/History.aspx?Bill=HB{n}">Bill</a>' for n in range(16))
        page = ('<html><head><title>Former representative</title>'
                '<link rel="canonical" href="https://keeptxred.com/representatives/giovanni-capriglione">'
                '<meta name="robots" content="noindex,follow"></head><body><h1>Former representative</h1>'
                'Former officeholder — not listed as the current representative. Historical representative record '
                'Coverage and freshness 89th Legislature: official bill-role research' + links + '</body></html>')
        with patch.object(smoke, "get", return_value=(200, page)):
            smoke.check_profile(slug, False)
        with patch.object(smoke, "get", return_value=(200, page.replace("noindex,follow", "index,follow"))):
            with self.assertRaises(AssertionError):
                smoke.check_profile(slug, False)
        with patch.object(smoke, "get", return_value=(200, page.replace(links, ""))):
            with self.assertRaisesRegex(AssertionError, "linked official bills"):
                smoke.check_profile(slug, False)

    def test_house_rights_detects_rendered_graphics_only_and_preserves_other_origins(self):
        rights=next(iter(smoke.house_rights_ledger().values()))
        url=rights["url"]
        safe='<a href="'+rights["official"]+'">Official</a><img src="https://senate.texas.gov/members/d02/img/headshot.jpg">'
        good=smoke.ParsedHtml()
        good.feed(safe+'<script type="application/json">{"rawPortrait":"'+url+'"}</script>')
        smoke.check_house_portrait_rights(good,[rights])
        for bad in (f'<img src="{url}">',f'<img srcset="{url} 1x">',f'<source srcset="{url} 2x">',f'<meta property="og:image" content="{url}">',f'<link rel="preload" as="image" href="{url}">',f'<img src="{url.replace("house.texas.gov","www.house.texas.gov")}">'):
            parsed=smoke.ParsedHtml()
            parsed.feed(safe+bad)
            with self.assertRaises(AssertionError):
                smoke.check_house_portrait_rights(parsed,[rights])
        missing=smoke.ParsedHtml()
        missing.feed('<img src="https://senate.texas.gov/members/d02/img/headshot.jpg">')
        with self.assertRaises(AssertionError):
            smoke.check_house_portrait_rights(missing,[rights])

    def test_exact_reviewed_row_rejects_wrong_source_outcome_and_role(self):
        c = next(iter(smoke.reviewed_ledger().values()))
        e = c["affected"][0]
        tiny = dict(c, recordCount=1, becameLawCount=0, roles={e["role"]:1}, afterOutcome={e["expected"]:1}, affected=[e])
        role = {"author":"Author","coauthor":"Coauthor","sponsor":"Sponsor in receiving chamber","cosponsor":"Cosponsor"}[e["role"]]
        row = (f'<li data-research-bill="{e["bill"]}" data-research-session="{e["session"]}" data-research-role="{e["role"]}" '
               f'data-research-last-action="{e["lastActionDate"]}" data-research-legislature="{e["legislature"]}" data-research-law="false">'
               f'<strong>{e["bill"]}</strong><span data-research-role-label="true">{role}</span>'
               f'<span data-research-status="true">{e["expected"]}</span><a href="{html.escape(e["source"])}">Official</a></li>')
        smoke.check_reviewed_outcomes(row, tiny)
        for bad in (row.replace(e["expected"], "Passed"),row.replace(e["bill"],"HB 999"),
                    row.replace('data-research-law="false"','data-research-law="true"'),
                    row.replace(e["lastActionDate"],"2026-01-01"),row.replace(role,"Untrue role"),
                    row.replace(html.escape(e["source"]),"https://invalid.example"),row+row,""):
            with self.assertRaises(AssertionError):
                smoke.check_reviewed_outcomes(bad,tiny)

    def test_exact_hd133_staged_projection_preserves_central_ledger(self):
        c = smoke.reviewed_ledger()["mano-deayala"]
        pin = json.loads(smoke.HD133_STAGE_PATH.read_text())
        rows = []
        for e in pin["rows"]:
            links = "".join(f'<a href="{html.escape(url)}">Official</a>' for url in e["links"])
            rows.append(f'<li data-research-bill="{e["key"]}" data-research-session="{e["session"]}" data-research-role="{e["role"]}" '
                        f'data-research-last-action="{e["date"]}" data-research-legislature="{e["legislature"]}" data-research-law="{str(e["law"]).lower()}">'
                        f'<strong>{e["bill"]}</strong><span data-research-role-label="true">{e["roleText"]}</span>'
                        f'<span data-research-status="true">{e["status"]}</span>{links}</li>')
        page = "".join(rows)
        smoke.check_reviewed_outcomes(page,c)
        for bad in (page.replace("Joint author", "Author", 1),
                    page.replace("Joint sponsor in receiving chamber", "Sponsor in receiving chamber", 1),
                    page.replace("Adopted (House resolution; not a law)", "Adopted", 1),
                    page.replace("Received by Senate; not enacted", "Passed", 1),
                    page.replace("2025-09-05","2026-01-01",1),
                    page.replace('data-research-law="true"','data-research-law="false"',1),
                    page.replace(html.escape(pin["rows"][0]["links"][0]),"https://invalid.example",1),
                    "".join(rows[1:]),page+rows[0],"".join([rows[1],rows[0],*rows[2:]])):
            with self.assertRaises(AssertionError):
                smoke.check_reviewed_outcomes(bad,c)

    def test_exact_hd131_staged_projection_preserves_central_ledger(self):
        c = smoke.reviewed_ledger()["alma-allen"]
        pin = json.loads(smoke.HD131_STAGE_PATH.read_text())
        rows = []
        for e in pin["rows"]:
            links = "".join(f'<a href="{html.escape(url)}">Official</a>' for url in e["links"])
            rows.append(f'<li data-research-bill="{e["key"]}" data-research-session="{e["session"]}" data-research-role="{e["role"]}" '
                        f'data-research-last-action="{e["date"]}" data-research-legislature="{e["legislature"]}" data-research-law="{str(e["law"]).lower()}">'
                        f'<strong>{e["bill"]}</strong><span data-research-role-label="true">{e["roleText"]}</span>'
                        f'<span data-research-status="true">{e["status"]}</span>{links}</li>')
        page = "".join(rows)
        smoke.check_reviewed_outcomes(page,c)
        for bad in (page.replace("Joint author", "Author", 1),
                    page.replace("Sponsor in receiving chamber", "Author", 1),
                    page.replace("Adopted (House resolution; not a law)", "Adopted", 1),
                    page.replace("Referred to Senate committee; not enacted", "Passed", 1),
                    page.replace("2025-06-22","2026-01-01",1),
                    page.replace('data-research-law="true"','data-research-law="false"',1),
                    page.replace(html.escape(pin["rows"][0]["links"][0]),"https://invalid.example",1),
                    "".join(rows[1:]),page+rows[0],"".join([rows[1],rows[0],*rows[2:]])):
            with self.assertRaises(AssertionError):
                smoke.check_reviewed_outcomes(bad,c)

    def test_returns_complete_response_unchanged(self):
        with patch.object(smoke.urllib.request, "urlopen", return_value=Response(
            200, b"<html>expected complete page</html>"
        )) as request:
            self.assertEqual(
                smoke.get("/representatives/bryan-hughes"),
                (200, "<html>expected complete page</html>"),
            )
            self.assertEqual(request.call_count, 1)

    def test_one_interrupted_read_refetches_whole_document(self):
        with patch.object(smoke.urllib.request, "urlopen", side_effect=[
            http.client.IncompleteRead(b"partial", 15000),
            Response(200, b"complete SSR HTML"),
        ]) as request, patch.object(smoke.time, "sleep") as pause:
            self.assertEqual(
                smoke.get("/representatives/shelley-luther"),
                (200, "complete SSR HTML"),
            )
            self.assertEqual(request.call_count, 2)
            pause.assert_called_once_with(0.5)

    def test_content_length_mismatch_does_not_pass_with_partial_html(self):
        with patch.object(smoke.urllib.request, "urlopen", return_value=Response(
            200, b"partial", declared_size=32766
        )) as request, patch.object(smoke.time, "sleep"):
            with self.assertRaisesRegex(AssertionError, "interrupted HTTP response after 3"):
                smoke.get("/representatives/mitch-little")
            self.assertEqual(request.call_count, 3)

    def test_permanent_incomplete_read_still_fails_certification(self):
        with patch.object(smoke.urllib.request, "urlopen", side_effect=
            http.client.IncompleteRead(b"partial", 200)
        ) as request, patch.object(smoke.time, "sleep"):
            with self.assertRaisesRegex(AssertionError, "interrupted HTTP response after 3"):
                smoke.get("/representatives/mitch-little")
            self.assertEqual(request.call_count, 3)

    def test_unexpected_http_status_is_never_retried_or_rewritten_as_200(self):
        missing = urllib.error.HTTPError(
            "https://keeptxred.com/representatives/shelley-luther", 404,
            "Not Found", {}, io.BytesIO(b"404 profile missing")
        )
        with patch.object(smoke.urllib.request, "urlopen", side_effect=missing) as request:
            self.assertEqual(
                smoke.get("/representatives/shelley-luther"),
                (404, "404 profile missing"),
            )
            self.assertEqual(request.call_count, 1)


if __name__ == "__main__":
    unittest.main()
