# December 14, 2026 — Election law: reconciliation and public-record reader reference

Scope: source-checked, original practical reference update for `/laws/topic/election-law`, following #4174. User requested further authority improvement. This is an editorial source audit and original computation, not an independent attorney review, a certification of the election, or a new whole-guide review date.

## Material claims and controlling evidence

| Claim | Verified source | Scope and caveat |
|---|---|---|
| Central counting station reconciliation at election-night tabulation close and final meeting; county posting | [EL §127.131(f)](https://tcss.legis.texas.gov/resources/EL/htm/EL.127.htm), [SOS reconciliation resources](https://www.sos.texas.gov/elections/conduct-an-election/reconciling-auditing), [SOS forms index](https://www.sos.texas.gov/elections/election-form-index) | Applies to the central counting station; preliminary and final forms are distinct, not canvass or hand count audits. |
| Form 12-2 fields and formula | [SOS Form 12-2](https://www.sos.texas.gov/sites/default/files/2026-09/12-2f.pdf) | N=E−H−M; O=N/(E−H)×100 with nonzero denominator; field P records the explanation. |
| Actual Fort Bend County example | [Original signed county PDF](https://www.fortbendcountytx.gov/sites/default/files/document-central/document-central/elections-documents/elections-results/2026/Election-Reconciliation---Official-Totals_2.pdf) | Nov 3 2026 General; signed Nov 10. E=338,433, H=1,996, M=336,301; N=136, O=0.04%. County attributes discrepancy to departures before completing voting. Attribution is not independent verification of the explanation. |
| Separate per-location reporting and electronic voter acceptance records | [EL §§66.005–.006](https://tcss.legis.texas.gov/resources/EL/htm/EL.66.htm), [SOS Advisory 2026-21](https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-21), [SOS forms index](https://www.sos.texas.gov/elections/election-form-index) | SB 2217 effective Sep 1 2025; separate 30-day deadlines, per-location reporting posted with county results, Form 12-3. Pollbook reports under §66.006 are election records, not a privacy waiver. |
| Election-record availability, custodian, retention | [EL §§1.012](https://tcss.legis.texas.gov/resources/EL/htm/EL.1.htm), [EL §§66.001 and .058](https://tcss.legis.texas.gov/resources/EL/htm/EL.66.htm), [52 USC §20701](https://uscode.house.gov/us/usc/119-124/t52/s20701/) | State precinct election record retention generally at least 22 months, plus federal-election record duty for qualifying records; inspection, confidentiality and preservation differ. |
| Candidate-office contests timing | [EL §232.008](https://tcss.legis.texas.gov/resources/EL/htm/EL.232.htm), [EL §221.005](https://tcss.legis.texas.gov/resources/EL/htm/EL.221.htm) | 45-day general and 15-day primary/runoff framework, statutory trigger includes record availability and official result. New canvass after recount controls official-result date (subject to statutory exception). Petition cannot precede day after election; copy to SOS by filing deadline. No individualized deadline computed; separate office/measure procedures and counsel caveat. |

## Independent arithmetic reproduction (editorial calculation, not independent review of election)

- E−H = 338,433−1,996 = 336,437.
- E−H−M = 336,437−336,301 = 136.
- (136/336,437)×100 = 0.04042361571408615%, rounded to 0.04% (agrees with official Form 12-2).
- The county form is a specific November 2026 record. It is not a claim about a statewide audit, a particular race's margin, the legality of votes, or an individual voter's choices.
- Blank-form formula and county's PDF were both retrieved from official public domains; the latter read in text and anchored PDF view. Source reports and statute text were distinct sources.

## Page and provenance

Added a dedicated navigable section (append only; preserve prior identifiers), visible semantic table with caption, labels, arithmetic/limitation, direct official PDF citations, two targeted FAQs, narrow records request example, and candidate-contest timing. Move detailed topic navigation ahead of the long framework, with keyboard focus and minimum 44px target. The updated review scope remains focused; preserve `updated: 2026-09-06`, no made-up legal credentials or index claim. This evidence cannot substitute for the human independent claim-by-claim review required by #2938 and the strict authority rubric. Regression tests must validate arithmetic, source links, visible/schema citation parity, navigation and dates.
