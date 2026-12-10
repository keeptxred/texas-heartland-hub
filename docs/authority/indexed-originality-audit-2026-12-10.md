# Exact 69 retained URLs: originality and thin-content risk audit — Dec 10, 2026

Checkpoint #3772. Exact 69 canonicals from fixed 77-record snapshot; seven intentional seasonal 404s and one www alias are excluded. Fresh public GETs all returned 200 with one main and exact self canonical. Baseline main 3e4646fd29a8d3b907c93727fa8959f3a5419ebf. This is a reader-value review, not a Google score.

## Method and limitations

- Extracted rendered main-content blocks excluding navigation, forms, interactive buttons, footer, scripts and hidden nodes. Exact repeated blocks of at least five words across the cohort discounted. Unrepeated long-prose counts sum paragraph/list/definition blocks of at least 12 words; diagnostic only. Nested text and cards can inflate counts; no Google minimum word count. Structured directories and option selectors can be useful with less prose.
- Compared 5-word shingles from prose/list/definition blocks: all 21 pairs among the seven product listings had by far the largest overlap (Jaccard approximately 0.29–0.56, including shared checkout/care text). Only three desk pairs exceeded 0.09 outside products (0.095–0.107); no non-product/non-desk pair exceeded that threshold. This tests within-cohort overlap, not plagiarism across the web.
- Distinguish actual reader tasks, data synthesis and worked examples from rewritten source material, metadata and card snippets. Claim/source verification from Dec 8–9 is preserved in earlier evidence files; this review tests visible original contextual value, not independent eyewitness reporting or a complete web plagiarism search. Google guidance emphasizes substantial added value and originality, not word count: https://developers.google.com/search/docs/fundamentals/creating-helpful-content.
- New automated articles linked from hubs are outside the exact cohort. No fabricated product testing, measurements or testimonials.

## Source-dependence spot check: all four dated press-release-derived articles

Fresh GET of 14 exact external evidence URLs linked from the four dated articles; 13 returned 200, publisher catalogue URL returned 403. Compared the fraction of five-word article prose shingles present in each retrieved source after removing source header/nav/footer/scripts/forms. This is a conservative literal-overlap diagnostic only; paraphrasing alone is not originality. Read the page-specific follow-up and practical value in the table below.

| Article ID | Source | HTTP | Article prose shingles found in source |
|---:|---|---:|---:|
| 31 | https://gov.texas.gov/es/news/post/governor-abbott-appoints-don-huffines-as-comptroller-of-public-accounts | 200 | 0.9% |
| 31 | https://www.texastribune.org/2026/07/02/texas-comptroller-greg-abbott-appoints-don-huffines/ | 200 | 0.0% |
| 31 | https://comptroller.texas.gov/about/media-center/news/20260801-don-huffines-sworn-in-as-texas-comptroller-refuses-salary-calls-for-property-tax-relief-1785512488796 | 200 | 0.3% |
| 61 | https://gov.texas.gov/news/post/governor-abbottannounces-axiom-space-redomiciles-in-texas | 200 | 1.4% |
| 61 | https://www.axiomspace.com/release/axiom-space-redomiciles-to-texas | 200 | 0.6% |
| 13 | https://gov.texas.gov/news/post/governor-abbott-directs-hhsc-to-investigate-birth-tourism-packages-to-foreign-nationals | 200 | 1.0% |
| 13 | https://gov.texas.gov/news/post/governor-abbott-announces-hhsc-referral-in-birth-tourism-investigation | 200 | 0.7% |
| 13 | https://gov.texas.gov/news/post/governor-abbott-issues-executive-order-cracking-down-on-birth-tourism-schemes | 200 | 1.6% |
| 5 | https://www.unt.edu/announcements/2026/provost-mcpherson-stepping-down-named-senior-advisor-to-the-president.html | 200 | 0.4% |
| 5 | https://president.unt.edu/people/albert-bimper.html | 200 | 5.8% |
| 5 | https://www.bloomsbury.com/ca/black-collegiate-athletes-and-the-neoliberal-state-9781978754850/ | 403 | not retrieved |
| 5 | https://president.unt.edu/presidents-executive-leadership.html | 200 | 0.7% |
| 5 | https://vpaa.unt.edu/about/communications/deans-named-college-of-education-college-of-science.html | 200 | 0.3% |
| 5 | https://vpaa.unt.edu/about/communications/smart-scheduling-a-message-from-the-provost.html | 200 | 0.1% |

All accessible sources compared at 0–5.8% literal overlap; this does not certify no source dependence or plagiarism. The original reader utility is the specific office powers and August transition (31), legal domicile vs operations and investment verification (61), later July referral/order and distinction between allegations and findings (13), and institutional powers and subsequent UNT leadership communications (5). No inaccessible source was claimed to pass.

## Individual baseline observations

| ID | URL path | Unrepeated long-prose words (diagnostic) | Disposition | Page-specific evidence |
|---:|---|---:|---|---|
| 11 | /news | 658 | No specific thin-content defect identified | Dated news archive with current and previous reporting; distinct editorial selection, not article-length prose. Newly linked stories outside cohort. |
| 33 | /texas-government/agencies/texas-commission-environmental-quality | 879 | No specific thin-content defect identified | Facility identification, air permits, complaint and water-right records, and decision verification. |
| 1 | /bills | 791 | No specific thin-content defect identified | Bill search, live status, sponsor and official history; separate session/version task. |
| 24 | /terms-of-service | 492 | No specific thin-content defect identified | Publisher and merchant terms, payment, shipping, editorial scope; necessary transaction information. |
| 6 | /texas-politics | 1750 | No specific thin-content defect identified | Texas political history, institutions, election resources and topic navigation. |
| 46 | /texas-government/secretary-of-state | 857 | No specific thin-content defect identified | Officeholder and appointment/election duties, limits, official business and election records. |
| 12 | /texas-economy | 394 | No specific thin-content defect identified | Differentiates jobs, labor force, GDP and cash revenues; Axiom domicile vs investment case. |
| 14 | /authors | 576 | No specific thin-content defect identified | Organizational disclosure, desk taxonomy and correction process; no invented personal expertise. |
| 22 | /keep-texas-red | 927 | No specific thin-content defect identified | Editorial perspective and accountability through distinct issue tradeoffs. |
| 25 | /representatives | 175 | No specific thin-content defect identified | 181-seat roster plus federal/statewide officeholders; structured reference and lookup utility. |
| 53 | /shop/6a500b2ff2038250b80cad63 | 43 | Improve: high overlap / short specs | 43 unrepeated long-prose words; add fabric-weight comparison and options. |
| 20 | / | 440 | No specific thin-content defect identified | Magazine front page with distinct lead selection, chronology, editorial context and topical navigation. |
| 3 | /shop/6a45389b4a06e00a2f00683c | 46 | Improve: high overlap / short specs | 46 unrepeated long-prose words; add surface and sizing guidance, comparison and options. |
| 19 | /news/texas-voter-registration-guide | 1371 | No specific thin-content defect identified | Paper versus online paths, effective-date calculation and moving/name-change cases. |
| 26 | /privacy | 848 | No specific thin-content defect identified | Actual publisher privacy practices, checkout, lookup, analytics and choices. |
| 10 | /authors/energy-desk | 205 | Improve: modest profile-specific depth | Grid and RRC sources but short profile; add worked reserve-claim scenario. |
| 2 | /texas-legislature | 398 | No specific thin-content defect identified | Legislative composition, sessions, enactment; distinct from bill lookup. |
| 28 | /about | 541 | No specific thin-content defect identified | Mission, AI and sourcing disclosure, corrections, retail/editorial separation. |
| 4 | /news/beginners-guide-texas-elections | 1249 | No specific thin-content defect identified | Four layers of government, cycle and ballot choice, district identification. |
| 17 | /shop | 110 | Improve: selection guidance | Live catalog of 31 products, but sparse original selection guidance; add comparison navigation. |
| 34 | /data | 385 | No specific thin-content defect identified | Dataset selection and comparability across budgets, taxes, elections and grid measures. |
| 31 | /news/live-2026-07-02-governor-abbott-selects-don-huffines-to-serve-as-new-texas-comptroller-whlu3f | 1065 | No specific thin-content defect identified | Appointment chronology, comptroller powers, August transition and fiscal records beyond July announcement. |
| 30 | /editorial-standards | 970 | No specific thin-content defect identified | Publisher-specific standards for sources, AI, media and corrections. |
| 27 | /laws | 1267 | No specific thin-content defect identified | Statute/regulation/local-rule distinctions, effective dates and legal reference pathways. |
| 61 | /news/live-2026-06-28-governor-abbott-announces-axiom-space-redomiciles-in-texas-gcfyg | 913 | No specific thin-content defect identified | Domicile versus physical operations, corporate filings, measurable economic outcomes beyond release. |
| 80 | /contact-legislators | 677 | No specific thin-content defect identified | Office selection, constituent script, testimony and bill-stage verification. |
| 52 | /county-elections | 244 | No specific thin-content defect identified | 254-county directory and role-based official election office navigation; no padded county bios. |
| 13 | /news/live-2026-07-07-governor-abbott-orders-prompt-investigation-into-birth-tourism-package-wf40tc | 1127 | No specific thin-content defect identified | July 7 directive, July 14 follow-up, July 21 executive order; separates allegations and findings. |
| 83 | /register-to-vote | 541 | No specific thin-content defect identified | Registration action checklist, eligibility, ID and update routes distinct from extended guide. |
| 5 | /news/2026-07-11-unt-appoints-scholar-focused-on-race-and-neoliberalism-as-interim-provost | 577 | No specific thin-content defect identified | Provost role, research scope, appointment chronology and independent institutional context. |
| 7 | /texas-government/agencies/texas-department-public-safety | 869 | No specific thin-content defect identified | DPS service boundaries, misconduct, vehicle handoff and criminal-history routes. |
| 8 | /news/texas-school-board-powers | 1613 | No specific thin-content defect identified | Trustee/superintendent powers, budgets, curriculum and verification of contested decisions. |
| 15 | /news/texas-governor-powers | 1448 | No specific thin-content defect identified | Appointments, confirmation, veto, sessions, shared budget powers and constitutional records. |
| 16 | /texas-government | 1648 | No specific thin-content defect identified | Government institutional map and reference navigation distinct from politics history. |
| 18 | /news/texas-grid-ercot-explained | 804 | No specific thin-content defect identified | ERCOT jurisdiction, dashboard units, wholesale vs household rates and local outage distinction. |
| 29 | /texas-government/agencies/health-human-services-commission | 831 | No specific thin-content defect identified | Benefits, appeals, managed care and facility complaints unique to HHSC. |
| 32 | /news/texas-gun-laws-explained | 804 | No specific thin-content defect identified | Carry versus possession/transfer, restricted places, federal rules; distinct from historical HB1927. |
| 35 | /authors/education-desk | 170 | Improve: modest profile-specific depth | TEA and board/ESA source guidance; short profile; add hypothetical tax-rate example. |
| 36 | /texas-government/reference/texas-lobbying-2026 | 2151 | No specific thin-content defect identified | Dated lobbying data, actual disclosures, compensation codes and expenditure reconciliation. |
| 37 | /texas-government/reference/texas-campaign-finance-2026 | 747 | No specific thin-content defect identified | Filer-first methodology, duplicate transaction risks, state/local boundaries, reproducible records. |
| 38 | /issues/texas-property-tax-relief | 1838 | No specific thin-content defect identified | Worked property-tax example, compression vs appraisal, enacted vs proposed comparison. |
| 39 | /news/school-choice-esa-guide | 1176 | No specific thin-content defect identified | Application window, awards, priority, costs and program evaluation. |
| 40 | /news/primary-vs-general-election | 1195 | No specific thin-content defect identified | Nomination vs election, runoff and dated 2026 record example. |
| 41 | /houston | 434 | No specific thin-content defect identified | Houston-specific city/county/port/election records, verification method and Axiom case; sparse local feed disclosed. |
| 42 | /texas-government/land-commissioner | 901 | No specific thin-content defect identified | Land commissioner authority, limits, records and leadership. |
| 43 | /shop/6a442df46ffc0e3b360ce6bd | 47 | Improve: high overlap / short specs | 47 unrepeated long-prose words; add garment-dyed comparison and size/color guidance. |
| 44 | /glossary | 692 | No specific thin-content defect identified | 25 sourced civic definitions; quick lookup separate from procedural terminology. |
| 45 | /news/why-texas-has-no-income-tax | 1515 | No specific thin-content defect identified | FY26 revenue breakdown, calculation, constitutional history and local tax distinction. |
| 48 | /news/texas-water-rights-explained | 822 | No specific thin-content defect identified | Surface/groundwater, exempt wells, drought and land-purchase pathways. |
| 49 | /shop/6a52e202fd678250810a14fd | 43 | Improve: high overlap / short specs | 43 unrepeated long-prose words; add volume, transport, unmeasured fit caution and options. |
| 50 | /news/texas-border-geography-101 | 1461 | No specific thin-content defect identified | Boundary, ports vs sectors, trade metrics and jurisdictional geography. |
| 51 | /shop/6a550682b08986747003b066 | 46 | Improve: high overlap / short specs | 46 unrepeated long-prose words; add design, color-specific composition and alternative guidance. |
| 54 | /news/texas-border-policy-full-guide | 1222 | No specific thin-content defect identified | State/federal jurisdiction, reimbursement and court timeline, authorization vs actual outcomes. |
| 55 | /contact | 254 | No specific thin-content defect identified | Distinct order, correction and news tip processes and data cautions. |
| 56 | /news/texas-school-finance-explained | 1535 | No specific thin-content defect identified | ADA, allotments, recapture, state/local shares, debt and compression. |
| 58 | /authors/elections-desk | 237 | Improve: modest profile-specific depth | Election sources but short profile; add hypothetical returns reconciliation. |
| 59 | /news/texas-attorney-general-powers | 1486 | No specific thin-content defect identified | Opinions vs law, litigation, child support, prosecution limits, open government. |
| 60 | /shop/6a45407bf91b2ba6ea0c1afc | 38 | Improve: high overlap / short specs | 38 unrepeated long-prose words; add crown/closure decision and comparison. |
| 62 | /policy | 1500 | No specific thin-content defect identified | Issue-specific tracker selection and context across 20+ policy areas. |
| 63 | /authors/civics-desk | 385 | Improve: modest profile-specific depth | Legislature and records sources but short profile; add worked version/action-history scenario. |
| 66 | /news/texas-political-terminology | 1437 | No specific thin-content defect identified | Bill and committee stages, session, sunset and election terminology in context. |
| 69 | /texas-government/reference/texas-bill-fiscal-notes | 840 | No specific thin-content defect identified | Worked one-time versus recurring costs, assumptions, versions and local/state impact. |
| 71 | /news/what-local-governments-control | 1508 | No specific thin-content defect identified | County/city/school/special district jurisdiction and appraisal vs tax collection. |
| 72 | /texas-government/reference/how-to-read-a-texas-bill | 781 | No specific thin-content defect identified | Worked prefiled bill case, text versions, committee/fiscal records and effective dates. |
| 73 | /texas-government/reference/texas-precinct-chairs-county-parties | 821 | No specific thin-content defect identified | Party role vs election authority, county organization, affiliation and vacancies. |
| 74 | /news/constitutional-carry-one-year-later | 434 | No specific thin-content defect identified | HB1927 historical change vs later enforcement, age ruling and outcome evaluation; distinct from general gun law. |
| 75 | /news/texas-voting-guide-2026 | 1108 | No specific thin-content defect identified | Dated 2026 calendar, results research, eligibility and absentee procedures. |
| 81 | /shop/6a466888b706a0bfc50e0a2e | 50 | Improve: high overlap / short specs | 50 unrepeated long-prose words; add fabric-weight comparison and options. |
| 82 | /texas-government/comptroller | 822 | No specific thin-content defect identified | Revenue/spending, officeholder, specific fiscal records and local tax limits. |

## Remediation in this branch

Seven merchandise pages: source-guarded item-specific comparisons, practical choice/limitations, visible enabled-catalog size/price summary and transparent no-hands-on-testing disclosure. Shop hub: direct links to available reviewed items and selection guidance. Four desk profiles: distinct explicitly hypothetical examples tied to existing sources. Twelve targeted improvements, not word-count padding. Remaining 57: no specific thin-content deficiency demonstrated by this review; preserve distinct utility. Post-deployment verification required before claiming live completion.
