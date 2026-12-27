import type { TexasDataSet } from "@/data/texas-data-catalog";

const updated = "2026-08-19";

export const ACCOUNTABILITY_DATA_SETS: TexasDataSet[] = [
  {
    "slug": "contracts",
    "title": "Texas Contract Watch",
    "dek": "Trace Texas public contracts from solicitation to award, amendments, payments and oversight using official LBB, Comptroller and DIR records.",
    "updated": "2026-12-27",
    "published": "2026-08-19",
    "editorialHold": true,
    "quickAnswer": "To investigate a Texas state contract, start with the Legislative Budget Board's reported contracts repository and the awarding agency's original solicitation and executed agreement. Follow signed amendments, purchase orders, payment records and vendor performance separately. A procurement opportunity is not an award, an award ceiling is not an expenditure, and a large contract or reporting gap does not by itself establish misconduct.",
    "whatAvailable": [
      "LBB contract reporting records: search the public contract database and retain the agency, contract identifier, vendor, award date and reported amount. The agency supplies the record; the LBB's reporting and oversight page and official biennial provisions explain the applicable reporting framework.",
      "Comptroller contract-source directory and Electronic State Business Daily (ESBD): look for solicitations, closing dates, award notices and the purchasing organization. An expired or amended advertisement is not evidence that the procurement was awarded on its original terms.",
      "Statewide procurement contracts maintained by the Comptroller for non-IT goods and services and by the Department of Information Resources (DIR) for technology. A cooperative purchasing contract may establish terms available to many eligible buyers, each of which may issue its own purchase orders.",
      "Agency contract documents and amendments: an executed agreement and signed modification establish terms and scope; delivery verification and invoice approval concern performance. Obtain the current effective document and its predecessor rather than treating the first posted PDF as the final agreement.",
      "Comptroller Vendor Performance Tracking System (VPTS) reports and related oversight records: look for the applicable contract, date and reporting event, not simply the vendor's name. Comptroller revenue and expenditure information provides a separate starting point for investigating the disbursement of public funds."
    ],
    "methodology": [
      "Begin with a narrow search rather than a vendor-wide total. Use the agency and exact contract identifier with the vendor name and award date. Preserve each document's version, source URL, amount definition, and retrieval date. LBB's public contract search is a lead to agency records, not an independent finding that each reported fact is correct. A contract can be absent because of coverage, timing, exemptions or search terms. The December 27 source-map review confirmed the LBB reporting guidance but the interactive contract search exposed no readable entries in this research session; no individual award or current aggregate is asserted here.",
      "Read the controlling 2026–27 General Appropriations Act reporting provisions before alleging noncompliance. Article IX Section 7.04 generally covers qualifying state-agency and institution contracts valued above $50,000, including changes that cross the threshold, and requires submission within the stated 30-calendar-day reporting window. Exactly $50,000 is not the same as greater than $50,000 under that section. The text also excludes certain exclusively federally funded grant agreements whose parties and terms are determined by the federal government. Other governing provisions and the dates of the relevant agreement may matter. Consult the actual text, not a threshold copied from another biennium.",
      "Distinguish reporting and additional oversight requirements. The LBB's 2026–27 guidance describes additional notices and certifications for qualifying awards over $10 million, or over $1 million where awarded through emergency or specified noncompetitive procedures, generally with a 15-day or emergency five-day notice window. The provision also contains document exceptions and funding conditions. Section 7.04 addresses qualifying service-contract amendments or renewals where an initial award above $1 million grows by at least 10%. The LBB summary and actual biennial text are the sources to reconcile; these are research checkpoints, not a legal conclusion about a specific procurement.",
      "Separate the original awarded amount, amount after amendments, maximum authorized amount, committed purchase orders, invoices and actual payments. These can all be legitimate but different figures. Illustrative only: a hypothetical contract originally totaling $1.2 million later has a signed $150,000 increase. If that amendment increases the total rather than replacing an amount, the revised total is $1.35 million, up 12.5%. If the agency has actually paid $800,000, do not add it to the revised $1.35 million or present the difference as savings. Unpaid balances, dates, scope and accounting definitions still need reconciliation. These numbers do not describe an actual Texas contract.",
      "Statewide master contracts are a separate level of the evidence chain. DIR's purchasing guidance explains that most cooperative customers place orders under the applicable contract number. The awarded technology agreement establishes available terms, but does not establish that every eligible agency purchased anything. Group orders using the exact customer and order identifier; avoid counting the master agreement plus every order as independent expenditures. For a technology project, compare the applicable cooperative contract and rate schedule against the actual agency order, dates and deliverables.",
      "Read vendor performance records in scope. The Comptroller describes VPTS as an agency-reported evaluation tool and identifies reporting tied to purchases, contract milestones and recurring reviews. One vendor may have several grades for different contracts or periods. Preserve the agency, contract, grade, date and comments; distinguish a performance concern or corrective action from an adjudicated violation. Compare the supporting document and any later correction before reporting a pattern. A missing or old record does not establish acceptable or unacceptable performance.",
      "Cross-check money with the appropriate accounting record. The Comptroller publishes state spending and payee data, but a payment may not include the exact contract identifier. Match the agency, payee, fiscal period, document identifiers and fund where possible; if linkage is uncertain, report it as uncertain rather than attributing every check issued to a vendor to one contract. Account for reversals, duplicate exports, amendments and changes in legal vendor name. Avoid combining an authorization, an obligation and a cash transfer into a single total.",
      "Keep a reproducible evidence worksheet: awarding agency, contract ID, procurement method, original award date and amount, amendments and expected new total, contract term, purchase-order IDs, amount actually paid for the period, source document/page, retrieval date and unresolved questions. Preserve original links and document dates. The 2026–27 reporting thresholds are biennium-specific, not a blanket rule for local governments or future fiscal periods. Read the controlling provisions or seek qualified advice for compliance questions; this guide supplies public-record research methods, not legal advice or a verdict."
    ],
    "useCases": [
      "For a new solicitation, use the ESBD and awarding agency's notices, confirm any addenda and closing dates, and look for an award notice or executed agreement before describing a winner. The direct ESBD interface was not readable in this source-map review; the official Comptroller directory documents its purpose.",
      "For a contract amendment story, record the original and revised totals, calculate the change relative to the original award, then inspect the signed amendment and official LBB provisions before drawing a reporting conclusion.",
      "For spending comparisons, obtain the relevant payment records and reconcile them with specific contract or order identifiers. Use fiscal-year and agency filters before comparing totals; separate actual payments from appropriations or planned spending.",
      "For technology procurement, locate the DIR contract and ordering terms, then identify the actual customer purchase order. Compare applicable terms, deliverables and documented price rather than treating statewide purchasing availability as a purchase.",
      "For accountability reporting, review agency performance records, audit or oversight findings and any documented response. Treat suspected inconsistencies as questions requiring evidence, not proof of wrongdoing. Keep the contract analysis distinct from political commentary."
    ],
    "sources": [
      {
        "label": "LBB Contracts Database",
        "url": "https://contracts.lbb.texas.gov/",
        "publisher": "Texas Legislative Budget Board",
        "scope": "Public search of reported state contracts. The interactive records were not readable in this review; consult LBB guidance and agency records for verification."
      },
      {
        "label": "LBB Contract Reporting and Oversight",
        "url": "https://www.lbb.texas.gov/Contract_Reporting.aspx",
        "publisher": "Texas Legislative Budget Board",
        "scope": "2026–27 reporting, amendment, attestation and oversight framework, with links to controlling provisions."
      },
      {
        "label": "2026–27 GAA Contract Reporting Provisions (PDF)",
        "url": "https://lbb.texas.gov/documents/Instructions/Contracts/Reporting_Provisions_2026-27_GAA.pdf#page=1",
        "publisher": "Texas Legislative Budget Board",
        "scope": "Actual Article IX Sections 7.04, 7.11, 7.12 and 17.09 text; consult applicable provision and exceptions."
      },
      {
        "label": "Texas Comptroller Contracts Open Data",
        "url": "https://comptroller.texas.gov/transparency/open-data/contracts.php",
        "publisher": "Texas Comptroller",
        "scope": "Official procurement resource directory explaining ESBD, statewide procurement agreements and technology contracts."
      },
      {
        "label": "Vendor Performance Tracking System",
        "url": "https://comptroller.texas.gov/purchasing/programs/vendor-performance-tracking/",
        "publisher": "Texas Comptroller",
        "scope": "Agency reporting framework, evaluation categories and guidance on accessing vendor performance."
      },
      {
        "label": "Electronic State Business Daily",
        "url": "https://esbd.cpa.state.tx.us/",
        "publisher": "Texas Comptroller",
        "scope": "Procurement notice search linked by the Comptroller; direct interactive records were unavailable in this review."
      },
      {
        "label": "Explore DIR Contracts",
        "url": "https://dir.texas.gov/contracts",
        "publisher": "Texas Department of Information Resources",
        "scope": "Technology product and service contract directory."
      },
      {
        "label": "How to Buy Through DIR",
        "url": "https://dir.texas.gov/news/how-buy-through-dir",
        "publisher": "Texas Department of Information Resources",
        "scope": "Official cooperative purchasing procedures and use of contract numbers on orders."
      },
      {
        "label": "State Revenue and Spending",
        "url": "https://comptroller.texas.gov/transparency/revenue/",
        "publisher": "Texas Comptroller",
        "scope": "State financial records and dashboards including expenditure and payee categories; not proof of contract-level attribution."
      }
    ],
    "related": [
      {
        "label": "Texas Data Center",
        "href": "/data"
      },
      {
        "label": "Texas State Budget and Spending Data",
        "href": "/data/state-budget-spending"
      },
      {
        "label": "Texas Government",
        "href": "/texas-government"
      },
      {
        "label": "Texas Legislature",
        "href": "/texas-legislature"
      },
      {
        "label": "Texas Comptroller",
        "href": "/texas-government/comptroller"
      },
      {
        "label": "How to Read a Texas Fiscal Note",
        "href": "/texas-government/reference/texas-bill-fiscal-notes"
      },
      {
        "label": "Keep TX Red Editorial Standards",
        "href": "/editorial-standards"
      }
    ]
  },
  {
    "slug": "rules",
    "title": "Texas Rule Watch",
    "dek": "Trace Texas administrative rules from proposal and public comment to adoption, effective dates, withdrawals and the Texas Administrative Code.",
    "updated": "2026-12-27",
    "published": "2026-08-19",
    "editorialHold": true,
    "quickAnswer": "Use the Secretary of State's Texas Register for dated rulemaking actions and the Texas Administrative Code (TAC) for codified rules in effect. Identify the issuing agency, rule citation, filing stage, publication date, and actual effective date. A proposal is not a final rule, a final filing is not necessarily effective immediately, and a weekly notice may contain non-rule business. Read the controlling rule and agency guidance for applicability.",
    "whatAvailable": [
      "The Secretary of State's weekly Texas Register issues, organized by filing type and agency: proposed changes, adoptions, withdrawals, emergency rules, agency rule reviews and other government notices. The current and previous issue directories provide dated HTML and PDF records.",
      "The Texas Administrative Code (TAC) organizes codified administrative rules by subject title, agency part, chapter and section. The official viewing/search and document-request resources support identifying the relevant version rather than relying on stale excerpts.",
      "Historical issue archives through the Secretary of State, with an official link to the University of North Texas Libraries' Texas Register archive beginning in 1976. Use the dated publication to reconstruct the chronology of a rule.",
      "Proposed filings with explanatory statement, statutory authority, proposed rule changes, impact analysis, and comment instructions where applicable. The agency's adoption notice may record what changed from the proposal and summarize public comments or agency responses.",
      "Emergency, withdrawn, review and transferred-rule notices: report the specific action, its scope and stated date. A completed rule review is not automatically a repeal or amendment, and transferring a rule can change its location or agency without necessarily changing its substance."
    ],
    "methodology": [
      "Keep statutes, rules and notices separate. The Texas Legislature enacts statutes. Agencies issue administrative rules under authority delegated to them, and the Secretary of State publishes the Texas Administrative Code without interpreting or enforcing the issuing agency's rule. A bill summary, agency press release, executive notice or meeting agenda is not a substitute for the controlling statutory text and administrative rule. If applicability matters, identify the responsible agency and consult current official materials.",
      "Use exact citations. A TAC citation identifies title and section; the chapter and agency part help resolve the correct subject and issuer. A Texas Register citation identifies the volume and beginning printed page of the filed material, for example 51 TexReg 3774. Record the actual issue date and filing type along with the docket number (TRD, if present). A similarly named rule in another title may have different authority or scope. Do not use a text snippet without its agency and citation.",
      "For a proposed rule, capture the proposal publication date, filing date, title/part/chapter/section, proposed changes and statutory authority. Read the filing's actual comment instructions and earliest possible adoption date; those dates are not an assurance of final adoption. Track fiscal and compliance statements as agency estimates or conclusions presented in the proposal, not verified actual expenditures or independent evidence. Retain the current in-effect text separately.",
      "For an adoption, identify both the proposal and the final filing. The September 11, 2026 Texas Register explains that a rule adopted with no changes to its proposed text may refer readers back to the original proposal without printing that text again. When the adopted wording differs, the final version matters, not the proposal alone. Read the actual effective-date field: the Secretary of State explains that most rules become effective 20 days after filing, but later dates or other exceptions can apply. Do not calculate a definitive effective date from issue date alone.",
      "Worked historical example: The June 5, 2026 Proposed Rules section (51 TexReg 3774–3775) includes the Health and Human Services Commission action for 25 TAC §227.1, concerning human donor milk banks. The September 11 Adopted Rules notice (51 TexReg 6273–6274, TRD-202603749) identifies the same section, states the proposal was adopted without textual changes, records the August 27 filing and lists September 16, 2026 as the effective date. It also reports comments ended July 6. The example demonstrates why the proposal, adoption and effective date records must be kept separately; it is not a statement of today's requirements or medical guidance.",
      "Do not treat every withdrawal, emergency notice or rule review as the same status. A withdrawal terminates the identified proposal from that process, not necessarily the older codified rule on the same subject. An emergency action can be operative for an interim period and may not appear in the ordinary codified rule text. Read its stated scope and expiry or follow-up, and do not assume a permanent adoption. A notice initiating or completing a periodic review may leave existing rules unchanged. Report the actual later filing if the agency adopts, amends or repeals a rule.",
      "Use the current TAC view and appropriate historical date to locate rule text in effect for the date being studied. SOS provides historical search and document request functionality, including exact effective-date selection for requested documents. The public register archive and guidance were reviewed December 27, but the interactive current-rule lookup was not independently queried for the historical example. Consequently this guide does not certify that the example remains unchanged today. For any legal conclusion, verify the exact rule and relevant amendments or orders as of the applicable date.",
      "Maintain a reproducible rule record: agency, TAC citation, title, filing type, proposal citation and date, filing identifier, comment instructions, adoption citation and date, stated effective date, current-version check, statutory authority and source URLs. Distinguish an omitted record or inaccessible archive from evidence of no action. Archive a dated copy or official link for each stage. This is informational public-record methodology, not legal advice or a determination of compliance; seek the issuing agency or appropriate professional for a specific situation."
    ],
    "useCases": [
      "For a new agency proposal, identify the exact TAC section and read the proposed text, stated rationale and comment instructions; record the deadline from the actual filing rather than a generalized rulemaking timetable.",
      "For a final adoption, match proposal and adoption identifiers, check whether wording changed, read the effective date and save the correct codified version for the relevant date.",
      "For historic research, locate the issue by date or TexReg citation and use its printed pages rather than confusing a PDF viewer page number with the printed citation.",
      "For a controversial rule, preserve the agency's stated fiscal, public-benefit and response records, distinguish agency claims from independent findings and follow the actual outcome rather than speculate.",
      "For agency accountability, trace the stated statutory authority and responsible agency, compare the separate legislative and administrative records, and keep the research linked to the agency directory and law library."
    ],
    "sources": [
      {
        "label": "Rules & Meetings",
        "url": "https://www.sos.texas.gov/rules-and-meetings",
        "publisher": "Texas Secretary of State",
        "scope": "Current official directory linking Register search, TAC view/search, historical versions, transfers and meeting notices."
      },
      {
        "label": "The Texas rulemaking process",
        "url": "https://www.sos.texas.gov/rules-and-meetings/texas-rulemaking-process",
        "publisher": "Texas Secretary of State",
        "scope": "Weekly Register categories and distinct proposed, adopted, emergency, withdrawn and review notices."
      },
      {
        "label": "Learn about the Texas Administrative Code",
        "url": "https://www.sos.texas.gov/rules-and-meetings/learn-about-the-texas-administrative-code",
        "publisher": "Texas Secretary of State",
        "scope": "Codified rule authority, effective-date guidance, exact historical document request and issuer responsibilities."
      },
      {
        "label": "Previous issues of the Texas Register",
        "url": "https://www.sos.texas.gov/rules-and-meetings/texreg-previous-issues",
        "publisher": "Texas Secretary of State",
        "scope": "Dated issue archive with printed page ranges and HTML/PDF versions; links to older UNT records."
      },
      {
        "label": "TAC viewer and search guide",
        "url": "https://www.sos.texas.gov/texreg/guides/view-search-TAC.pdf#page=1",
        "publisher": "Texas Secretary of State",
        "scope": "Official illustrated procedure for viewing rule text, historical versions, related filings and document requests."
      },
      {
        "label": "June 5, 2026 issue — Proposed Rules (51 TexReg 3774–3775)",
        "url": "https://www.sos.texas.gov/sites/default/files/register/issue-1eca3ebb-2026-06-05/pdf/0605/0605prop.pdf#page=18",
        "publisher": "Texas Secretary of State",
        "scope": "Actual historical proposal for 25 TAC §227.1 and agency comment instructions."
      },
      {
        "label": "September 11, 2026 Texas Register — Adopted Rules (51 TexReg 6273–6274)",
        "url": "https://www.sos.texas.gov/sites/default/files/register/issue-8af78c30-2026-09-11/pdf/0911/0911is.pdf#page=39",
        "publisher": "Texas Secretary of State",
        "scope": "Actual historical adoption without changes, referenced June proposal, filing, comment closure and September 16 stated effective date."
      }
    ],
    "related": [
      {
        "label": "Texas Data Center",
        "href": "/data"
      },
      {
        "label": "Texas Agency Authority",
        "href": "/texas-government/agencies"
      },
      {
        "label": "Texas Law Library",
        "href": "/laws/topics"
      },
      {
        "label": "Texas Legislature",
        "href": "/texas-legislature"
      }
    ]
  },
  {
    slug: "border-security",
    title: "Texas Border Security Spending & Accountability Tracker",
    dek: "Track Texas border-security budgets, agency spending, Operation Lone Star costs, border wall funding and federal reimbursement with official records.",
    updated: "2026-12-14",
    quickAnswer: "Texas appropriated $3.3517 billion for border security in 2026–27, down 49% from the $6.5717 billion 2024–25 budget. The $7.5 billion federal reimbursement approval announced in September remains conditional; no treasury deposit was verified as of December 14, 2026. Appropriations, expenditures and federal receipts are separate measures.",
    whatAvailable: [
      "The complete Article IX list of 13 agencies receiving identified border-security funding in the 2026–27 General Appropriations Act and the corresponding 2024–25 agency amounts for a like-form comparison.",
      "The current biennial totals for Texas Military Department, Department of Public Safety, Trusteed Programs within the Office of the Governor, courts, corrections, health, parks, motor vehicles, and other participating agencies.",
      "Legislative Budget Board reporting requirements that require agencies to identify expended amounts, methods of finance, objects of expense, performance indicators, and whether activity occurred in border or non-border regions.",
      "Historical LBB comparisons between headline appropriations and agency-reported expenditures, useful for showing why an appropriation total and a reported expenditure total may not reconcile one-for-one.",
      "Comptroller revenue-certification treatment for possible federal reimbursement of Texas border-security costs, including the distinction between a request, an award, a receivable, and cash actually received by the state.",
      "Downloadable KTR-derived tables that preserve the official agency figures and source labels while making biennial comparisons easier to audit and reuse.",
    ],
    methodology: [
      "Read the enacted Article IX Section 7.10 table (2024–25 printed p. IX-40; 2026–27 printed p. IX-42) as budget authority already provided elsewhere in the Act. The 13 rows use nominal millions and preserve the published statewide total rather than silently adjusting for rounding.",
      "For actual spending, use agency expenditure records for the periods ending February 28 and August 31. Reconcile the funding source, reporting period, expense category and geographic scope; interagency transfers, grants and carryforward balances can affect the comparison. The historical LBB report is not a current statewide audit.",
      "Operation Lone Star is narrower than the full border-security budget. Compare Guard deployment, DPS operations, courts, corrections, grants and construction by the appropriate program and agency. One-time infrastructure funding and recurring personnel costs have different budget effects.",
      "For federal reimbursement, verify both the award and the Comptroller's receipt and accounting treatment before calculating a net state cost. The September announcement and December 4 letter establish different stages of that process.",
    ],
    useCases: [
      "Compare changes in each agency's enacted budget using the downloadable CSV and its source fields.",
      "Request the latest semiannual reports from LBB or the responsible agency, including reporting periods, methods of finance, objects of expense and performance indicators. Reports are due March 31 and September 30. LBB's public-safety directory did not yield a newer comparable statewide expenditure table in the December 14 review.",
      "Trace a particular wall project, county grant or agency expense to contracts, invoices and audited expenditure schedules. Record the project, fiscal period and funding source before combining totals.",
      "Check federal receipts against state accounting entries; the signed December 4 letter and subsequent federal comments do not establish a transfer.",
    ],
    sources: [
      { label: "Signed December 4, 2026 reimbursement letter — Senate copy", url: "https://www.cruz.senate.gov/imo/media/doc/2026.pdf#page=1", publisher: "U.S. Senate", scope: "Federal reimbursement applications, national funding pools and the distinction between approval and release." },
      { label: "LBB Public Safety and Criminal Justice report directory", url: "https://www.lbb.texas.gov/Public_Safety_Criminal_Justice.aspx", publisher: "Texas Legislative Budget Board", scope: "Published historical expenditure reports and current report directory." },
      { label: "2026–27 General Appropriations Act — Article IX, p. IX-42", url: "https://www.lbb.texas.gov/Documents/Appropriations_Bills/89/Final/General_Appropriations_Act_2026_2027.pdf#page=972", publisher: "Texas Legislative Budget Board", scope: "Controlling current biennial border-security appropriation table, 13-agency funding list, statutory reporting definition, expenditure-reporting schedule, methods-of-finance requirements, and performance-reporting requirements." },
      { label: "Fiscal Size-Up 2026–27 Biennium", url: "https://lbb.texas.gov/Documents/Publications/Fiscal_SizeUp/9046_Fiscal_Size-up_26-27_Biennium.pdf", publisher: "Texas Legislative Budget Board", scope: "LBB explanation of the $3.3517 billion current border-security budget, concentration at TMD and DPS, Governor trusteed funding, and major policy purposes behind the enacted amounts." },
      { label: "2024–25 General Appropriations Act — Article IX, p. IX-40", url: "https://www.lbb.texas.gov/Documents/GAA/General_Appropriations_Act_2024_2025.pdf#page=934", publisher: "Texas Legislative Budget Board", scope: "Prior-biennium 13-agency border-security table and $6.5717 billion budgeted baseline used for the like-form historical comparison." },
      { label: "Texas Border Security Reporting", url: "https://www.lbb.texas.gov/Documents/Publications/Presentation/Texas_Border_Security_Reporting.pdf", publisher: "Texas Legislative Budget Board", scope: "Historical appropriation-versus-agency-reported expenditure comparison and notes demonstrating why reported expenditures can differ from the headline appropriation." },
      { label: "2026–27 Certification Revenue Estimate", url: "https://comptroller.texas.gov/transparency/reports/certification-revenue-estimate/2026-27/", publisher: "Texas Comptroller", scope: "Certified state revenue context, including the Comptroller's explicit treatment of uncertain federal reimbursement for Texas border-security-related costs." },
      { label: "Texas Comptroller — September 21 reimbursement announcement", url: "https://comptroller.texas.gov/about/media-center/news/20260921-texas-comptroller-huffines-announces-75-billion-border-reimbursement-calls-it-step-one-in-repaying-texas-1789754054460", publisher: "Texas Comptroller", scope: "Distinguishes the announced federal approval from an actual transfer." },
      { label: "Texas Facilities Commission — border wall construction status", url: "https://web.tfc.texas.gov/government/programs-construction-projects/texas-border-wall-construction-status", publisher: "Texas Facilities Commission", scope: "Dated construction progress and February 2026 completion announcement." },
      { label: "Operation Lone Star FY2027 local grant program", url: "https://egrants.gov.texas.gov/fundingopp/page/operation-lone-star-grant-program-ols-fy2027", publisher: "Office of the Governor Public Safety Office", scope: "Eligibility, grant purposes and fiscal-year funding period; not a recipient award ledger." },
    ],
    related: [
      { label: "Texas Comptroller — state revenue and receipts", href: "/texas-government/comptroller" },
      { label: "How to read fiscal notes", href: "/texas-government/reference/texas-bill-fiscal-notes" },
      { label: "Border Security Policy Tracker", href: "/policy/border-security" },
      { label: "Texas State Budget and Spending Data", href: "/data/state-budget-spending" },
      { label: "Texas border policy and enforcement", href: "/texas-border-security" },
      { label: "Texas Department of Public Safety", href: "/texas-government/agencies/texas-department-public-safety" },
    ],
  },
];

export function getAccountabilityDataSet(slug: string): TexasDataSet | undefined {
  return ACCOUNTABILITY_DATA_SETS.find((dataset) => dataset.slug === slug);
}