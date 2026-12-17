#!/usr/bin/env python3
"""Fixture tests for the public legal-disclaimer acceptance contract."""
import runpy
import unittest
from pathlib import Path

check = runpy.run_path(str(Path(__file__).with_name("verify-deployed-laws-runtime.py")))["disclaimer_errors"]
NOTICE = '<aside aria-label="Legal information disclaimer"><strong>Informational only — not legal advice.</strong> Consult sources and seek advice from a qualified attorney when necessary. Reading this guide does not create an attorney-client relationship.</aside>'
HEADING = "<h1>Texas Election Law Reference</h1>"
NAV = '<nav aria-label="On this page"></nav>'
QUICK = '<section id="law-quick-answer">Quick answer</section>'
HELP = '<section aria-labelledby="texas-legal-help-heading"><a href="https://www.sll.texas.gov/faqs/free-legal-help/">Library</a><a href="https://texaslawhelp.org/">Help</a><a href="https://www.texasbar.com/AM/Template.cfm?Section=Lawyer_Referral_Service_LRIS_">State Bar</a></section>'

class DisclaimerContract(unittest.TestCase):
    def test_valid(self):
        self.assertEqual(check(HEADING + NOTICE + NAV + QUICK + HELP), [])

    def test_missing_or_misplaced_notice(self):
        for fragment in (HEADING + NAV + QUICK + HELP,
                         HEADING + NAV + QUICK + NOTICE + HELP,
                         HEADING + NOTICE + NOTICE + NAV + QUICK + HELP):
            self.assertTrue(check(fragment))

    def test_missing_legal_help_or_wording(self):
        self.assertTrue(check(HEADING + NOTICE + NAV + QUICK))
        self.assertTrue(check(HEADING + NOTICE.replace("not legal advice", "legal advice") + NAV + QUICK + HELP))
        self.assertTrue(check(HEADING + NOTICE + NAV + QUICK + HELP.replace("https://texaslawhelp.org/", "/")))
 
    def test_serialized_markup_is_not_rendered_notice(self):
        self.assertTrue(check(HEADING + '<script type="application/json">' + NOTICE + '</script>' + NAV + QUICK + HELP))

if __name__ == "__main__":
    unittest.main()
