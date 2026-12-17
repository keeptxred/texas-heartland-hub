type DeskSource = { label: string; href: string; use: string };
type DeskGuide = { focus: string; example?: { title: string; explanation: string }; sources: DeskSource[]; references: { label: string; href: string }[] };
const GUIDES: Record<string, DeskGuide> = {
  "energy-desk": {
    focus: "For an electricity claim, identify the grid region, timestamp and units. Compare actual load with forecast load, and instantaneous megawatts with energy over time. An oil or gas permit is not proof of production; use production records and their reporting periods. These distinctions help readers test claims about reliability, supply and regulation without confusing the grid operator with the regulator.",
    example: { title: "Example: a 2,000 MW reserve headline", explanation: "Suppose an ERCOT dashboard shows 2,000 MW of available reserves at a particular timestamp. It is a power figure, not 2,000 MWh of energy delivered over a day. To evaluate a claim about reliability, record the timestamp and reserve definition, then compare the forecast, actual demand and any system advisory for that same interval. A neighborhood outage may instead be a distribution issue; locate the affected utility before attributing it to statewide supply. This is an illustrative scenario, not a current grid reading." },
    sources: [
      { label: "ERCOT grid information", href: "https://www.ercot.com/gridinfo", use: "Operating conditions, outages and load forecasts versus actual demand." },
      { label: "Railroad Commission production records", href: "https://www.rrc.texas.gov/oil-and-gas/research-and-statistics/production-data/", use: "Reported oil and gas production; check the reporting period and possible revisions." },
      { label: "Railroad Commission research queries", href: "https://www.rrc.texas.gov/resource-center/research/research-queries/", use: "Well, permit, pipeline and other regulatory records." },
    ],
    references: [{ label: "How ERCOT and the Texas grid work", href: "/news/texas-grid-ercot-explained" }, { label: "Texas water rights", href: "/news/texas-water-rights-explained" }],
  },
  "education-desk": {
    focus: "Compare school performance within the applicable accountability year and methodology. Separate a district's adopted tax rate from a state-calculated compression rate, and a program appropriation from an individual award. For a board decision, retrieve the agenda, minutes and recorded action from the district instead of inferring policy from a meeting headline.",
    example: { title: "Worked example: Leander ISD's rate stayed flat, but a bill can rise", explanation: "Leander ISD lists the same final rate for 2025–26 and 2026–27: $0.7569 for maintenance and operations (M&O) plus $0.3300 for debt service (I&S), or $1.0869 per $100 of school-taxable value. The board's August 17, 2026 rate of $1.1169 depended on voter approval. Proposition A failed on November 3, and the board adopted the lower rate on November 12. At a hypothetical $300,000 school-taxable value, divide by 100 and multiply by each final rate: $2,270.70 for M&O plus $990 for debt service, or $3,260.70 either year. The August rate would have produced $3,350.70, or $90 more, on that same value. If the taxable value instead rose to $330,000, the unchanged $1.0869 rate would produce $3,586.77. These are school-tax illustrations, not actual bills: the inputs are taxable values after applicable exemptions, not appraised values before exemptions. The examples exclude tax ceilings and all other taxing units and do not estimate district revenue. TEA's maximum compressed rate applies to a component of M&O, not the district's total rate." },
    sources: [
      { label: "Leander ISD adopted tax rates and historical rate table", href: "https://www.leanderisd.org/financialtransparency/", use: "Compare the 2025–26 final history with the November 12, 2026 adoption and the Tier 1 rate." },
      { label: "Leander ISD board brief: August 17, 2026 rate and election call", href: "https://news.leanderisd.org/board-briefs-aug-17-2026/", use: "Check the August rate, its M&O and debt components, and why voter approval was required." },
      { label: "TEA 2026 maximum compressed rates and local rate adoption", href: "https://tea.texas.gov/taa-letters/final-maximum-compressed-tax-rates-mcr-and-adoption-tax-rate-tax-year-2026", use: "Distinguish the state-calculated M&O component from the district's adopted tax rate." },
      { label: "TEA academic accountability", href: "https://tea.texas.gov/school-and-district-leaders/accountability/academic-accountability/a-f-accountability", use: "Ratings and applicable school-year accountability materials." },
      { label: "TEA school report cards", href: "https://tea.texas.gov/school-and-district-leaders/accountability/academic-accountability/performance-reporting/school-report-cards", use: "Campus performance, accountability and financial context." },
      { label: "Texas Education Freedom Accounts", href: "https://educationfreedom.texas.gov/families/", use: "Official application-cycle, eligibility and award guidance." },
    ],
    references: [{ label: "School board powers", href: "/news/texas-school-board-powers" }, { label: "Education savings accounts", href: "/news/school-choice-esa-guide" }, { label: "District school tax lookup", href: "/news/isd-tax-burdens" }, { label: "UNT interim provost appointment and the office’s responsibilities", href: "/news/2026-07-11-unt-appoints-scholar-focused-on-race-and-neoliberalism-as-interim-provost" }],
  },
  "elections-desk": {
    focus: "Record the election date, jurisdiction and office before comparing returns. Distinguish preliminary results from canvassed or certified totals, a nomination from a general-election victory, and election-night projections from the legal process that determines the result. For a voting deadline, use the current election-specific calendar rather than a previous year's dates.",
    example: { title: "Worked example: read two Fort Bend County ballot totals", explanation: "For the November 3, 2026 general election, Fort Bend County’s preliminary reconciliation (Form 12-1, signed November 4) shows 334,989 counted ballots on line I. Its official reconciliation (Form 12-2, signed November 10) shows 336,301 on line M. Subtract the preliminary count from the official count to get 1,312 more countywide counted ballots in the later report. Compare those two counted-ballot lines, not the forms’ separate voter, rejection or reconciliation-difference lines. The difference alone does not establish why the total changed. These forms report ballots, not votes for a candidate or measure. Use the county’s separate Official Results link and select the specific contest for that question." },
    sources: [
      { label: "Fort Bend County: November 2026 official results and reports", href: "https://www.fortbendcountytx.gov/government/departments/elections-voter-registration/2026-election-results", use: "Under November 3, open Official Results for a specific contest rather than a countywide reconciliation total." },
      { label: "Fort Bend County: November 2026 preliminary reconciliation (Form 12-1)", href: "https://www.fortbendcountytx.gov/sites/default/files/document-central/document-central/elections-documents/statistics/2026/PER.pdf", use: "Line I is the reported counted-ballot total in the preliminary snapshot." },
      { label: "Fort Bend County: November 2026 official reconciliation (Form 12-2)", href: "https://www.fortbendcountytx.gov/sites/default/files/document-central/document-central/elections-documents/elections-results/2026/Election-Reconciliation---Official-Totals_2.pdf", use: "Line M is the official counted-ballot total, not a candidate or measure result." },
      { label: "Secretary of State election calendars", href: "https://www.sos.texas.gov/elections/important-election-dates", use: "Dates and election-specific official guidance." },
      { label: "Secretary of State historical results", href: "https://www.sos.texas.gov/elections/research-election-data", use: "Historical results; identify the status and scope of the underlying return." },
      { label: "VoteTexas registration guidance", href: "https://www.votetexas.gov/register-to-vote/", use: "Current registration instructions and official voter services." },
    ],
    references: [{ label: "County election office directory", href: "/county-elections" }, { label: "Primary versus general elections", href: "/news/primary-vs-general-election" }, { label: "Texas voter registration", href: "/register-to-vote" }],
  },
  "civics-desk": {
    focus: "Start with the institution that has jurisdiction over the decision. For a bill, identify the session, bill number, text version, action history and effective date. For a local public meeting, distinguish the posted agenda from the vote and approved minutes. For an open-records request, identify the records sought and the responsible public information officer.",
    example: { title: "Worked example: why HB 1056 has two effective dates", explanation: "Open the 89th regular session history for HB 1056 to confirm enactment. Then read Section 2 of the enrolled bill: it puts Government Code §2116.101, which recognizes qualifying gold and silver specie as legal tender, into effect on September 1, 2026. The rest of the act takes effect May 1, 2027. The earlier date does not show that the separate transactional-currency system was available then." },
    sources: [
      { label: "HB 1056 (89R): official action history", href: "https://capitol.texas.gov/billlookup/History.aspx?Bill=HB1056&LegSess=89R", use: "Check the legislative actions and effective-date note for this bill." },
      { label: "HB 1056 (89R): enrolled bill, Section 2", href: "https://capitol.texas.gov/tlodocs/89R/billtext/html/HB01056F.HTM", use: "Compare the general effective date with the exception for Government Code §2116.101." },
      { label: "Texas Legislature Online", href: "https://capitol.texas.gov/", use: "Bill text, legislative action history and related official documents." },
      { label: "Texas Constitution and Statutes", href: "https://statutes.capitol.texas.gov/", use: "Current codified legal authority; check effective dates and amendments." },
      { label: "Attorney General public information guidance", href: "https://www.texasattorneygeneral.gov/open-government/members-public/overview-public-information-act", use: "Public-records law, official guidance and access procedures." },
    ],
    references: [{ label: "Read a Texas bill", href: "/texas-government/reference/how-to-read-a-texas-bill" }, { label: "Texas open meetings and public information", href: "/news/texas-open-meetings-public-info" }, { label: "Find your representatives", href: "/find-representative" }],
  },
  "border-bureau": {
    focus: "Separate state public-safety operations from federal immigration administration. Compare statistics only when the geographic area, time period, reporting agency and unit of measurement match; encounters are events, not necessarily a count of distinct people. Arrests, allegations, charges and final court findings must not be treated as the same outcome.",
    sources: [
      { label: "Texas DPS responsibilities", href: "https://www.dps.texas.gov/", use: "Agency organization, official announcements and public-safety functions." },
      { label: "DPS public information requests", href: "https://www.dps.texas.gov/section/general-counsel/public-information-requests", use: "Request underlying state records where disclosure is permitted." },
      { label: "U.S. Customs and Border Protection statistics", href: "https://www.cbp.gov/newsroom/stats", use: "Federal reporting definitions and published encounter data." },
    ],
    references: [{ label: "DPS authority and oversight", href: "/texas-government/agencies/texas-department-public-safety" }, { label: "Texas border geography", href: "/news/texas-border-geography-101" }, { label: "Texas border policy", href: "/news/texas-border-policy-full-guide" }],
  },
};
export function getEditorialDeskGuide(slug: string): DeskGuide | undefined { return GUIDES[slug]; }
