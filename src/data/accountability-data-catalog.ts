import type { TexasDataSet } from "@/data/texas-data-catalog";

const updated = "2026-08-19";

export const ACCOUNTABILITY_DATA_SETS: TexasDataSet[] = [
  {
    slug: "contracts",
    title: "Texas Contract Watch",
    dek: "Official Texas contract, procurement, bid, and vendor-performance sources for tracking how state agencies award and manage public contracts.",
    updated,
    quickAnswer: "Start with the Legislative Budget Board contracts database for reported state contracts, then use Comptroller procurement and vendor-performance records plus DIR for statewide technology contracts. Contract value is not the same as money actually paid, and a large award is not evidence of wrongdoing by itself.",
    whatAvailable: [
      "Awarded state contracts reported to the Legislative Budget Board",
      "Contract and solicitation documents where agencies provide them",
      "Statewide procurement contracts and bid opportunities",
      "Vendor performance reports and grades",
      "Statewide information-technology contracts",
    ],
    methodology: [
      "The LBB's current 2026–27 reporting framework says contracts greater than $50,000 are generally reportable within 30 calendar days of award. Verify the current rule and any applicable exception before treating a missing record as a reporting failure.",
      "Separate awarded contract value from actual expenditures, invoices, amendments, renewals, and final payments. They answer different questions.",
      "For large-contract reporting, verify whether the procurement was competitive or noncompetitive and whether amendment, attestation, emergency, or vendor-performance requirements apply.",
      "Use contract records as leads for accountability reporting, not as proof of misconduct. Corroborate concerns with performance records, amendments, audit findings, payment data, agency explanations, or other primary evidence.",
    ],
    useCases: [
      "Track major awards and contract amendments by agency and vendor",
      "Connect procurement stories to state spending and agency authority",
      "Identify repeat vendors and vendor-performance concerns for further reporting",
      "Follow major solicitations before an award is finalized",
    ],
    sources: [
      { label: "LBB Contracts Database", url: "https://contracts.lbb.texas.gov/", publisher: "Texas Legislative Budget Board", scope: "Reported state contracts searchable by agency, vendor, subject, award date, contract ID, and related documents" },
      { label: "LBB Contract Reporting and Oversight", url: "https://www.lbb.texas.gov/Contract_Reporting.aspx", publisher: "Texas Legislative Budget Board", scope: "Current reporting thresholds, amendment notices, oversight requirements, and contract reporting guidance" },
      { label: "Texas Comptroller Contracts Open Data", url: "https://comptroller.texas.gov/transparency/open-data/contracts.php", publisher: "Texas Comptroller", scope: "State contract-source directory, statewide procurement records, and contract transparency resources" },
      { label: "Vendor Performance Tracking System", url: "https://comptroller.texas.gov/purchasing/programs/vendor-performance-tracking/", publisher: "Texas Comptroller", scope: "Vendor performance reporting requirements, grades, and published performance records" },
      { label: "Electronic State Business Daily", url: "https://esbd.cpa.state.tx.us/", publisher: "Texas Comptroller", scope: "State and local procurement notices and bid opportunities" },
      { label: "DIR Contract Search", url: "https://dir.texas.gov/contracts", publisher: "Texas Department of Information Resources", scope: "Statewide technology contracts, products, services, and vendors" },
    ],
    related: [
      { label: "Texas State Budget and Spending Data", href: "/data/state-budget-spending" },
      { label: "Texas Government", href: "/texas-government" },
      { label: "Texas Legislature", href: "/texas-legislature" },
    ],
  },
  {
    slug: "rules",
    title: "Texas Rule Watch",
    dek: "Official Texas Register and Administrative Code sources for tracking proposed, adopted, emergency, withdrawn, and reviewed state agency rules.",
    updated,
    quickAnswer: "The Texas Register is the weekly record of Texas agency rulemaking and notices; the Texas Administrative Code is the current compilation of adopted agency rules. A proposal is not a final rule, and the promulgating agency—not the Secretary of State—is the controlling source for interpretation and enforcement questions.",
    whatAvailable: [
      "Proposed agency rules and public-comment instructions",
      "Adopted rules and stated effective dates",
      "Emergency and withdrawn rule notices",
      "Agency rule reviews and related notices",
      "Current codified Texas Administrative Code text",
    ],
    methodology: [
      "Classify every item by lifecycle stage before reporting it. Proposed, adopted, emergency, withdrawn, and rule-review notices have different legal significance.",
      "For proposed rules, verify the agency, TAC citation, statutory authority, fiscal or public-benefit analysis, and the comment instructions and deadline stated in the actual notice.",
      "For adopted rules, compare the final text with the proposal, note the effective date, and review the agency's responses to comments where published.",
      "Do not infer that every proposal becomes final or that a rule applies immediately. Use the Register notice, current TAC, and promulgating agency records together when timing or applicability matters.",
    ],
    useCases: [
      "Catch consequential agency policy changes before they become final",
      "Connect rulemaking to the statute that grants the agency authority",
      "Track costs, regulated parties, comment periods, and effective dates",
      "Link agency actions to lawmakers, policy trackers, and later enforcement stories",
    ],
    sources: [
      { label: "Texas Register", url: "https://www.sos.texas.gov/rules-and-meetings", publisher: "Texas Secretary of State", scope: "Weekly state agency rulemaking, notices, proposed and adopted rules, withdrawals, emergency rules, and rule reviews" },
      { label: "Texas Administrative Code", url: "https://www.sos.state.tx.us/tac/index.shtml", publisher: "Texas Secretary of State", scope: "Current codified Texas state agency rules" },
      { label: "Search the Texas Register", url: "https://texreg.sos.state.tx.us/public/regviewctx.search", publisher: "Texas Secretary of State", scope: "Searchable Texas Register material from January 28, 2000 forward" },
      { label: "Texas Register Back Issues", url: "https://www.sos.state.tx.us/texreg/backview/index.shtml", publisher: "Texas Secretary of State", scope: "Historical Register issues for reconstructing a rule's lifecycle" },
    ],
    related: [
      { label: "Texas Agency Authority", href: "/texas-government/agencies" },
      { label: "Texas Law Library", href: "/laws/topics" },
      { label: "Texas Legislature", href: "/texas-legislature" },
    ],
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