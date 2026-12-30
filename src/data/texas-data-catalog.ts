export type TexasDataSource = {
  label: string;
  url: string;
  publisher: string;
  scope: string;
};

export type TexasDataSet = {
  slug: string;
  title: string;
  dek: string;
  updated: string;
  /** Preserve original publication date when a source map is substantively revised. */
  published?: string;
  /** Explicit hold pending signed reader/source acceptance, never a quality threshold waiver. */
  editorialHold?: true;
  quickAnswer: string;
  whatAvailable: string[];
  methodology: string[];
  useCases: string[];
  sources: TexasDataSource[];
  related: { label: string; href: string }[];
};

const updated = "2026-08-19";

export const TEXAS_DATA_SETS: TexasDataSet[] = [
  {
    "slug": "property-tax",
    "title": "Texas Property Tax Data",
    "dek": "Find official Texas tax rates, taxable values, levies and local parcel records, with calculation examples and guidance on comparing tax years.",
    "updated": "2026-12-27",
    "published": "2026-08-19",
    "editorialHold": true,
    "quickAnswer": "Texas has no state property tax. To understand an individual bill, start with the local appraisal district's property account and taxable value for each taxing unit, then check adopted rates and the local collector's bill. For statewide comparisons, use the Comptroller's rates, levies and appraisal reports; those estimated levies are not receipts. This guide explains which records answer each question and how to reconcile their differences.",
    "whatAvailable": [
      "Local appraisal district property-account records: the parcel identifier, valuation date, market and appraised value, applicable exemptions or special appraisal, and the list of taxing units. The value and tax treatment can change when the roll is corrected, so save a dated record rather than reporting a current lookup as a permanent fact.",
      "Adopted local tax rates and taxing-unit budget notices: school, county, city and special-district rates must be compared for the same tax year and the correct overlapping jurisdiction. Texas.gov links to the county truth-in-taxation sites, where proposed rates and estimates help readers understand the adoption process.",
      "Comptroller statewide files for school districts, municipalities, counties and special districts: use the tax-year spreadsheets to compare the reported rates and calculated levies separately. The reports can be revised and the school-funding value adjustments can make their taxable values differ from local rolls.",
      "Comptroller biennial property-tax reports and appraisal district studies: identify whether a table reports category-level property valuations, tax rates, a ratio-study statistic or administrative survey responses. A median appraisal ratio is not the median homeowner's tax bill.",
      "Local exemption information and the tax collector's statements: verify the property category and exemption allowed by each taxing unit. The collector's bill, payment record and any later corrections are different evidence from an appraisal notice or proposed tax rate."
    ],
    "methodology": [
      "Start with the question, then identify the responsible record. Appraisal districts determine local values and administer exemptions; the appraisal review board hears qualifying disagreements over appraisals. Elected taxing units establish their rates and local collectors administer payment. The Comptroller provides technical assistance and publishes statewide compilations, not the controlling parcel bill. Use the county directory to find the correct offices. No invoice, parcel, owner or taxpayer record has been reproduced here.",
      "Keep market value, appraised value and taxable value separate. Market value describes the property under applicable valuation rules; the appraised amount may reflect a statutory limitation or another appraisal method, and taxable value is the base after applicable exemptions or adjustments for the particular taxing unit. A difference between those figures is not proof of an error. Some agricultural or timber land is valued by its productivity under applicable rules, so its taxable base is not interchangeable with comparable sale prices.",
      "Calculate a levy at a rate stated in dollars per $100 of taxable value by dividing the applicable taxable value by 100 and multiplying by the stated rate. Illustrative example only: a hypothetical unit with $200,000 taxable value and a $0.50 rate yields $1,000. At $220,000 of taxable value and a reduced $0.48 rate, the same simple calculation is $1,056. The rate fell 4%, but this estimated levy rose 5.6%. Neither example is an actual Texas tax rate or a personalized bill.",
      "Repeat the calculation separately for every applicable taxing unit because their exemption choices and taxable bases can differ. For a second illustrative unit with a $150,000 taxable value and a $0.60 rate, the estimated levy is $900; combined with the first example's original $1,000, the illustrative total is $1,900. Do not add it to a real parcel's tax bill, and do not assume each home has those rates, values or districts. Actual statements may contain adjustments.",
      "Do not mistake the Comptroller's calculated statewide levy for a cash collection. Its rates and levies page explains that the figures are based on submitted appraisal information with adjustments used for school funding, and later roll corrections can change local totals. A claim about revenue collected requires a collector's collection figures or appropriate financial statements, including the date and accounting period. Dividing a levy by population is a per-person aggregate, not a typical parcel bill.",
      "Use the no-new-revenue and voter-approval rates for their stated purposes. The former compares revenue on properties already taxed across the two years using statutory adjustments; it is not the rate that necessarily keeps every individual's bill unchanged. The latter is calculated differently by type of taxing unit and relates to applicable voter-approval rules. Compare the actual calculation worksheet, proposed rate, adopted rate and local budget; a proposal or notice alone does not prove adoption. Separate operating and debt components rather than confusing one component with the total.",
      "Preserve a reproducible comparison record: tax year, exact unit name and identifier, unit category, geographic coverage, rate units, market/appraised/taxable value definitions, levy or collection status, source file and worksheet, retrieval date, and any revision. Compare the same categories across years, check for boundary or reporting changes, keep dollars nominal unless explicitly adjusted, and mark missing cells as unavailable rather than zero. Audit a sample against the controlling local source and publish the denominator as well as the numerator.",
      "Keep the policy discussion distinct from data. A change in statewide exemption or school-finance policy does not necessarily determine the net bill on an individual parcel. Use the adopted local record before attributing a tax change to legislation. This is public-record research and illustrative arithmetic, not tax or legal advice; consult the appraisal or taxing office, or an appropriate professional, about eligibility, objections, deadlines or your specific bill."
    ],
    "useCases": [
      "For a parcel, locate the local appraisal and collector offices in the county directory; compare the current account, adopted rates and each unit's taxable value with the dated bill, not just a real-estate listing's estimates.",
      "For a rate-change story, preserve the Comptroller workbook and local adoption notice, check whether the files refer to the same year and jurisdiction, then report the actual rate change separately from the estimated levy or collections.",
      "For statewide trends, compare like-for-like property categories using the biennial reports, identify any revised observations and retain the source rather than silently mixing market and taxable values.",
      "For school finance, distinguish the school district's maximum compressed tax rate from its complete adopted rate; see the separate district lookup and calculator for its stated calculation scope.",
      "For accountability reporting, retain the local budget and rate worksheet alongside the adopted rate. Use the policy tracker and property tax law guide for the legislative and statutory context without treating editorial proposals as enacted law."
    ],
    "sources": [
      {
        "label": "Property Tax Assistance",
        "url": "https://comptroller.texas.gov/taxes/property-tax/",
        "publisher": "Texas Comptroller",
        "scope": "Statewide property-tax guidance, reports and support; local offices control property-specific records."
      },
      {
        "label": "Tax Rates and Levies",
        "url": "https://comptroller.texas.gov/taxes/property-tax/rates/",
        "publisher": "Texas Comptroller",
        "scope": "Tax-year spreadsheets, revision notes, taxing-unit groups and the distinction between calculated levies and collections."
      },
      {
        "label": "Property Tax Data, Reports and Surveys",
        "url": "https://comptroller.texas.gov/taxes/property-tax/reports/",
        "publisher": "Texas Comptroller",
        "scope": "Biennial property tax reports, ratio studies, appraisal district and appraisal review board survey information."
      },
      {
        "label": "Property Tax System Basics",
        "url": "https://comptroller.texas.gov/taxes/property-tax/basics.php",
        "publisher": "Texas Comptroller",
        "scope": "The functions of appraisal districts, elected taxing units, appraisal review boards and local collectors."
      },
      {
        "label": "Property Tax Exemptions",
        "url": "https://comptroller.texas.gov/taxes/property-tax/exemptions/",
        "publisher": "Texas Comptroller",
        "scope": "Eligibility categories and the distinction between partial and total exemptions."
      },
      {
        "label": "Truth-in-Taxation",
        "url": "https://comptroller.texas.gov/taxes/property-tax/truth-in-taxation/",
        "publisher": "Texas Comptroller",
        "scope": "Rate adoption, calculated comparison rates, notices and taxing-unit differences."
      },
      {
        "label": "Property Tax Transparency",
        "url": "https://www.texas.gov/business-taxes/taxes/property-tax-transparency",
        "publisher": "Texas.gov",
        "scope": "Starting point for local truth-in-taxation websites with property estimates and rate proposals."
      },
      {
        "label": "Local Property Appraisal and Tax Information",
        "url": "https://comptroller.texas.gov/taxes/property-tax/county-directory/index.php",
        "publisher": "Texas Comptroller",
        "scope": "Official county office directory and taxing-unit contacts for local records."
      }
    ],
    "related": [
      {
        "label": "Texas Data Center",
        "href": "/data"
      },
      {
        "label": "Property Tax Policy Tracker",
        "href": "/policy/property-taxes"
      },
      {
        "label": "Property Tax Law",
        "href": "/laws/topic/property-tax-law"
      },
      {
        "label": "2026 School Tax Lookup and Estimator",
        "href": "/news/isd-tax-burdens"
      },
      {
        "label": "The Texas Case for Eliminating Property Taxes",
        "href": "/texas-case/eliminate-property-taxes"
      }
    ]
  },
  {
    "slug": "state-budget-spending",
    "title": "Texas State Budget and Spending Data",
    "dek": "Compare Texas budget authority, the 2026–27 certified revenue estimate, cash expenditures and fund sources with reproducible official-record examples.",
    "published": "2026-08-19",
    "updated": "2026-12-27",
    "editorialHold": true,
    "quickAnswer": "Use the Legislative Budget Board to identify spending authority and the Texas Comptroller to identify projected resources and recorded payments. The December 2025 Fiscal Size-Up reports $338.5008 billion in all-funds appropriations for 2026–27, including the second called session's Senate Bill 5; that is a budget measure, not the amount already paid. Earlier LBB charts and the October 2025 revenue certification use different scopes, so label the document alongside every total.",
    "whatAvailable": [
      "Enacted state appropriations by agency, budget article and fund type in the General Appropriations Act, alongside supplemental appropriations and the Legislative Budget Board's fiscal overview.",
      "Revenue forecasts before the Legislature meets, updated certification estimates after legislation, and the associated available revenue, spending and projected ending balances.",
      "The Comptroller's downloadable revenue and expenditure dashboard, payee and travel payment records, and county expenditure records derived from the state's accounting system.",
      "Agency requests, legislative fiscal notes, spending riders, program descriptions and performance measures; each answers a different question about proposed, authorized or measured government activity.",
      "Source-specific comparisons of the earlier LBB funding charts with the December 2025 Fiscal Size-Up, and the existing KTR cash-basis fiscal-year table for historical payment context.",
      "Contract and grant records, which help identify planned purchases and recipients but must not be confused with recorded disbursements or delivered services."
    ],
    "methodology": [
      "Start by writing the question in a way the record can answer: how much could an agency spend, how much revenue was estimated to be available, how much did an agency actually pay, or which appropriation changed? For spending authority, use the enacted appropriation and any applicable later adjustments. For cash activity, use the Comptroller's accounting reports. A fiscal note or agency request is a proposal-side estimate, not evidence a bill passed or money was transferred.",
      "Reconcile published budget totals before treating them as a single measure. The LBB original funding-by-article charts numbered 9306 show $337,939.6 million in all funds and $149,095.5 million in General Revenue funds for the 2026–27 General Appropriations Act. The December 2025 Fiscal Size-Up, ID 9046, Chapter 1 Figure 2 instead reports $338,217.7 million for SB 1 and another $283.1 million for second-called-session SB 5, for $338,500.8 million in its grand total. The Fiscal Size-Up notes its treatment of contingent allocations, supplements and interagency contracts. These totals have distinct published accounting contexts; this source map neither adds them together nor labels their difference as extra cash spending.",
      "Reproduce a real article comparison from the original LBB charts, not from rounded headline percentages: Article III education $134,662.7 million plus Article II health and human services $105,667.8 million equals $240,330.5 million. Divide by the same chart's $337,939.6 million total: 71.1% of all-funds authority. For General Revenue alone, the corresponding rows $73,611.2 million and $45,131.0 million sum to $118,742.2 million; divide by $149,095.5 million to obtain 79.6%. The article shares differ because the financing denominators differ. These are the original charts' appropriations, not counts of recipients, FY2026 payments, or the later Fiscal Size-Up shares.",
      "The state's budget combines General Revenue, General Revenue–Dedicated, Federal and Other funds. A difference between all-funds authority and General Revenue alone is therefore not automatically federal aid. Compare like methods of finance and avoid counting money twice when a transfer or an interagency transaction appears across reports. The LBB charts identify exclusions and rounding, while the Fiscal Size-Up explains funding classifications and supplemental treatment. Note whether amounts are nominal dollars, adjusted dollars or per resident before comparing years.",
      "Reconcile revenue separately. The Comptroller's January 2025 Biennial Revenue Estimate placed 2026–27 general-purpose resources at $194.60 billion. The October 2025 Certification Revenue Estimate, after the regular and two called sessions, instead projected $203.63 billion available after the specified adjustments and $198.97 billion supporting general-purpose spending. Their difference is the projected $4.66 billion certification balance. The latter is an estimate at certification, not a current cash balance or the all-funds budget. Do not add the Rainy Day Fund estimate to that balance or assume either forecast has already occurred.",
      "For geographical spending comparisons, the Comptroller's county report measures net expenditure records from State Treasury accounts over a fiscal year running September 1 through August 31. Filter the same fiscal years, agencies and expenditure types, retain the export and source notes, and avoid mixing a partial-year table with a completed fiscal year. County of recorded payment is not by itself a count of beneficiaries, jobs or residents served; inspect the underlying transaction definition before making such claims.",
      "To investigate a claimed project payment, first identify the agency and appropriation; next find the awarded contract or grant, then locate the accounting payment records and the applicable performance or completion evidence. Contract ceiling, awarded commitment, cash paid and completed output are different milestones. A single recipient can have multiple payments and a fiscal-year total can include reversals or ongoing work. A public ledger supports scrutiny, but cannot independently establish that a vendor has performed satisfactorily or that spending was wasteful.",
      "The budget snapshot above retains separately dated figures from its original source documents. This source-map review verifies the distinctions among those charts, the post-session estimate and the later published Fiscal Size-Up. It does not claim a new statewide expenditure extract, an updated transaction-level audit or a final 2026–27 outturn. Recheck the exact document edition, applicable legislative changes, and complete payment reporting period before publishing a new trend."
    ],
    "useCases": [
      "Which budget number is being quoted? Match the summary document ID and the articles or supplemental bills included; do not compare the December 2025 FSU grand total with the earlier single-act chart as if they were identical.",
      "Which functions dominate the original budget? Recompute the education and health share independently for the all-funds and General Revenue charts using the worked arithmetic above, then use the later Fiscal Size-Up for its own comparison.",
      "Was an announced appropriation actually spent? Match the budget article and agency to the expenditure records with a consistent fiscal year and fund scope.",
      "Investigate a proposed bill: read the measure's text and fiscal note, then check its legislative history and enacted authority before seeking payment evidence.",
      "Compare government spending with population growth using a documented same-period scope, consistent resident denominators and funds; never divide a two-year budget by an unrelated population count and label the result annual spending."
    ],
    "sources": [
      {
        "label": "Legislative Budget Board — official budget records",
        "url": "https://www.lbb.texas.gov/",
        "publisher": "Texas Legislative Budget Board",
        "scope": "Controlling starting point for appropriations, agency requests, fiscal notes and program performance."
      },
      {
        "label": "2026–27 original GAA all-funds chart, ID 9306",
        "url": "https://lbb.texas.gov/Documents/Appropriations_Bills/89/Final/9306_2026-27_Biennium_Funding_by_Article_All_Funds.pdf",
        "publisher": "Texas Legislative Budget Board",
        "scope": "Exact chart inputs for Article II, Article III, total appropriations and the chart's stated exclusions."
      },
      {
        "label": "2026–27 original GAA General Revenue chart, ID 9306",
        "url": "https://lbb.texas.gov/Documents/Appropriations_Bills/89/Final/9306_2026-27_Biennium_Funding_by_Article_General_Revenue_Funds.pdf",
        "publisher": "Texas Legislative Budget Board",
        "scope": "Separate method-of-finance totals used in the worked calculation."
      },
      {
        "label": "December 2025 Fiscal Size-Up, ID 9046",
        "url": "https://www.lbb.texas.gov/documents/publications/fiscal_sizeup/fiscal_sizeup.pdf#page=25",
        "publisher": "Texas Legislative Budget Board",
        "scope": "Chapter 1, Figures 1–14, methods of finance, adjusted appropriations, separate SB 5 amount, and biennial comparison notes."
      },
      {
        "label": "January 2025 Biennial Revenue Estimate",
        "url": "https://comptroller.texas.gov/transparency/reports/biennial-revenue-estimate/2026-27/",
        "publisher": "Texas Comptroller",
        "scope": "Pre-session estimate, with downloadable tables and later called-session updates."
      },
      {
        "label": "October 2025 Certification Revenue Estimate",
        "url": "https://comptroller.texas.gov/transparency/reports/certification-revenue-estimate/2026-27/",
        "publisher": "Texas Comptroller",
        "scope": "Post-session projections for general-purpose resources, spending and ending certification balance; downloadable source tables."
      },
      {
        "label": "State revenue and expenditure records",
        "url": "https://comptroller.texas.gov/transparency/revenue/",
        "publisher": "Texas Comptroller",
        "scope": "Official dashboard and associated revenue, payments, expenditure, travel, contract and grant tools."
      },
      {
        "label": "State expenditures by county",
        "url": "https://comptroller.texas.gov/transparency/reports/expenditures-by-county/",
        "publisher": "Texas Comptroller",
        "scope": "Net expenditures from the state's accounting system, with downloadable data and stated fiscal-year coverage."
      },
      {
        "label": "Texas Transparency",
        "url": "https://comptroller.texas.gov/transparency/",
        "publisher": "Texas Comptroller",
        "scope": "State financial reporting, disclosure and official data entry point."
      }
    ],
    "related": [
      {
        "label": "Texas Data Center — choose the right public record",
        "href": "/data"
      },
      {
        "label": "Texas population estimates and demographic denominators",
        "href": "/data/population-demographics"
      },
      {
        "label": "Texas Contract Watch — compare awards with payments",
        "href": "/data/contracts"
      },
      {
        "label": "State Budget Policy Tracker",
        "href": "/policy/state-budget"
      },
      {
        "label": "How to read a Texas fiscal note",
        "href": "/texas-government/reference/texas-bill-fiscal-notes"
      },
      {
        "label": "The Texas Case for Spending Restraint",
        "href": "/texas-case/spending-restraint"
      },
      {
        "label": "Texas Legislature",
        "href": "/texas-legislature"
      }
    ]
  },
  {
    "slug": "elections-results",
    "title": "Texas Election Results and Voter Data",
    "dek": "Find official historical Texas election returns, voter registration and turnout records, with methods for checking reporting status and denominators.",
    "updated": "2026-12-27",
    "published": "2026-08-19",
    "editorialHold": true,
    "quickAnswer": "The Texas Secretary of State's election research directory links official statewide and district results, historical returns, voter registration figures and early-voting records. To reproduce a historical election statistic, record the election type and date, jurisdiction, source, reporting status and denominator. Election-night returns, canvassed results, registration counts and turnout rates answer different questions. This guide is historical public-record research, not a live race dashboard, prediction or campaign recommendation.",
    "whatAvailable": [
      "The state election research directory identifies separate results archives for 1992–2019, 2019–2024, and 2025 onward, plus separate historical presidential and constitutional-amendment election records. Select the intended election and result status; the directory itself is not the controlling tally for an individual contest.",
      "Statewide historical turnout tables provide total registered voters, voting-age population, turnout and several ratios computed from those measures. The published series includes presidential and gubernatorial general elections, primaries, runoffs and constitutional elections, which are distinct election types.",
      "Monthly certified voter registration figures by county and statewide, beginning in 1991, provide total, suspense and non-suspense registration categories. The month is part of the table definition and a registration snapshot is not a count of ballots cast.",
      "The Secretary of State's county turnout/early-voting table explicitly identifies its early-vote information as unofficial returns from the applicable contested races. Retain that qualifier rather than describing all values as canvassed total ballots.",
      "Canvassing guidance, county election offices and local certifying authorities identify the process and sources for official results and corrections. A local election not present in the statewide results archive may need its own local canvass record."
    ],
    "methodology": [
      "Begin with the exact historical election being studied: date, phase (general, primary, runoff, special or constitutional amendment), office or proposition, district or county, and result status. A primary and its runoff are not one continuous vote tally, and a later general election has a different electorate and ballot. Look up each election separately in the Secretary of State directory. For a city, school district or other local political subdivision, identify the responsible election and canvassing authority rather than assuming the statewide archive contains the complete record.",
      "Distinguish election-night returns from the canvass. The Secretary of State directory labels election-night and canvassed records separately, and its canvassing guidance describes how the official record and election certificates are established. Votes counted or reconciled later may change an unofficial tally. When documenting a historical outcome, preserve the controlling canvass and date; do not label an early report as certified because it was published on an official website. A missing result, an unreported precinct or a blank field must remain unknown until verified.",
      "Use a recorded denominator for every turnout rate. A count of registered voters is not all adults, and voting-age population includes people who may not be eligible to vote. Citizen voting-age population from another source is a different denominator again. For a worked historical example, the Secretary of State's November 2020 historical table lists 16,955,519 registered voters, voting-age population 21,596,071 and turnout 11,315,056. Dividing the turnout by registered voters gives 66.73%; dividing the same turnout by voting-age population gives 52.39%. Both are correct for their stated denominators and refer to a completed 2020 election, not current participation.",
      "For a hypothetical jurisdiction with 40,000 registered voters and 20,000 ballots cast, turnout on that denominator is 50%. If 19,000 votes were recorded for a specific question on that ballot, the 1,000 difference is not by itself an irregularity: some ballots may omit the question, or counting conventions may differ. Inspect the official contest and reconciliation records rather than substituting summed contest votes for total turnout. The figures in this example are invented only to explain the method and do not describe an actual election.",
      "Keep the county's monthly registration snapshot separate from election-date registration and turnout records. A suspense category is included in registered voters, and the Secretary of State explains that the person's address has not been confirmed; the category does not automatically mean an ineligible registration or a cancelled vote. The official table distinguishes suspense and non-suspense counts. Record the month and report basis, and compare changes with the relevant registration and cancellation definitions rather than inferring fraud from a raw numerical difference.",
      "Election-specific party affiliation is not a party-registration field. Texas voter registration does not enroll a voter in a political party. The Secretary of State's historical turnout tables separate primaries, but primary participation cannot establish an individual's ballot choices, long-term party preference or future behavior. Do not assign political preferences to demographic groups, and do not treat turnout or registration changes as a forecast. This is aggregate public-record analysis, with no voter-level data or targeting.",
      "Keep district geography consistent through the date of the historical election. A district number alone does not establish identical boundaries across election years. If a boundary changed, compare an official consistent geographic unit or clearly state why the figures are not directly comparable. Report the source table's geographical scope and whether turnout counts are for the entire election or a subset. A statewide rate must be calculated from statewide numerator and denominator or the sum of compatible county counts, not the arithmetic mean of county percentages.",
      "Preserve a reproducible research worksheet: official publisher, archive section, election date, election phase, jurisdiction, district or precinct definition if relevant, report title, canvass status, date accessed, ballot or vote measure, denominator, data units and any revisions or uncertainties. Use public aggregate counts and preserve accessibility of source links; do not republish personal voter records. This is educational historical reference material, not legal advice or individual voting guidance. For registration status, deadlines or a personal election question, consult the responsible election official and current official voter information."
    ],
    "useCases": [
      "For a historical return, locate the appropriate SOS archive edition, verify the election phase and official canvass status, and retain the jurisdiction and date with the source link.",
      "For a turnout comparison, reproduce the reported ratio with the exact published registered-voter or voting-age denominator; label each ratio and do not compare unlike denominators as a change in participation.",
      "For monthly registration research, preserve the report month and its suspense/non-suspense definitions. Distinguish a registration category from a ballot count or administrative cancellation.",
      "For a local history or public-administration question, identify the actual local canvassing authority and obtain the dated final record if the state archive lacks the subdivision's result.",
      "For a correction, retain the original and revised official aggregates with their publication or retrieval dates and document the exact change. Do not publish a race forecast or promote an unverified return."
    ],
    "sources": [
      {
        "label": "Research election data",
        "url": "https://www.sos.texas.gov/elections/research-election-data",
        "publisher": "Texas Secretary of State",
        "scope": "Official directory of historical election-result archives, turnout, registration and constitutional-amendment records; this review did not independently inspect individual contest tally files."
      },
      {
        "label": "Turnout and Voter Registration Figures (1970–2024)",
        "url": "https://www.sos.texas.gov/elections/research-election-data/voter-registration-and-turnout-figures",
        "publisher": "Texas Secretary of State",
        "scope": "Historical statewide registration, voting-age population and turnout tables, including the November 2020 worked denominator example."
      },
      {
        "label": "Voter Registration Figures 1991–Present",
        "url": "https://www.sos.texas.gov/elections/research-election-data/voter-registration-figures",
        "publisher": "Texas Secretary of State",
        "scope": "Certified monthly county and state registration snapshots and suspense/non-suspense definitions."
      },
      {
        "label": "Voter Registration and Unofficial Early Voting Figures by County",
        "url": "https://www.sos.texas.gov/elections/research-election-data/voter-registration-and-early-voting-figures-by-county",
        "publisher": "Texas Secretary of State",
        "scope": "County historical voting figures with explicit unofficial early-vote coverage limitations."
      },
      {
        "label": "Canvassing and certifying",
        "url": "https://www.sos.texas.gov/elections/conduct-an-election/canvassing-and-certifying",
        "publisher": "Texas Secretary of State",
        "scope": "Official guidance on transition from unofficial reports to canvassed results, plus relevant historical advisories."
      },
      {
        "label": "VoteTexas Party Affiliation FAQs",
        "url": "https://www.votetexas.gov/faq/party-affiliation.html",
        "publisher": "Texas Secretary of State",
        "scope": "Official FAQ explaining party affiliation and registration; complete interactive voter-resource access was not verified during this review."
      },
      {
        "label": "VoteTexas.gov",
        "url": "https://www.votetexas.gov/",
        "publisher": "Texas Secretary of State",
        "scope": "Official voter-facing starting point identified by the state; direct homepage content was not accessible in this research review."
      }
    ],
    "related": [
      {
        "label": "Texas Data Center",
        "href": "/data"
      },
      {
        "label": "Texas Population and Demographic Data",
        "href": "/data/population-demographics"
      },
      {
        "label": "Texas Politics",
        "href": "/texas-politics"
      },
      {
        "label": "Election Policy Tracker",
        "href": "/policy/elections"
      },
      {
        "label": "Texas Political Reference",
        "href": "/texas-political-reference"
      }
    ]
  },
  {
    "slug": "population-demographics",
    "title": "Texas Population and Demographic Data",
    "dek": "Find Texas Census counts, population estimates, ACS surveys and state projections; reproduce growth calculations with the right geography and reporting period.",
    "published": "2026-08-19",
    "updated": "2026-12-27",
    "editorialHold": true,
    "quickAnswer": "Use the Census Bureau's decennial count for a census-date resident total, its Population Estimates Program for annual population change, and American Community Survey tables for characteristics and uncertainty. The Texas Demographic Center offers state and local estimates plus scenario-based projections. Census Vintage 2025 reports 31,709,821 Texas residents on July 1, 2025, a distinct observation from the April 2020 census.",
    "whatAvailable": [
      "Decennial Census counts, separate resident and congressional apportionment totals, and consistent geographic identifiers for county, municipal, district and tract-level analysis.",
      "Annual Census Population Estimates Program state, county and place series, with revised vintage-specific baselines, boundaries and population change components.",
      "American Community Survey estimates of household characteristics, housing, education, earnings, commuting and other characteristics, alongside published margins of error.",
      "Texas Demographic Center Vintage 2025 estimates for counties and places through January 1, 2026, including July 2025 county characteristics and prior-year revisions.",
      "State and county demographic projections from the Texas Demographic Center Vintage 2024 series, with alternative migration scenarios for long-term planning.",
      "Downloadable official tables and source documentation, rather than an inferred political profile or a claim that every statistic on this site is continuously updated."
    ],
    "methodology": [
      "Identify the type of question first. A decennial count measures people at its reference date; an annual population estimate constructs a comparable series using an adjusted base and updated information; a sample survey estimates characteristics over a stated period; and a projection describes a potential future under specified assumptions. They answer different questions. For a county population total, start with the official counts or estimates rather than adding ACS household estimates.",
      "Reproduce a real same-vintage Texas growth calculation from the Census Bureau's QuickFacts population section. Vintage 2025 gives an April 1, 2020 estimates base of 29,149,498 and a July 1, 2025 estimate of 31,709,821. Subtract the base from the estimate: 2,560,323. Divide that change by 29,149,498 and multiply by 100 to obtain 8.8% after rounding to one decimal place. This is a historical estimate-based interval, not population growth during 2025 alone, a 2026 count, a constant annual growth rate, or proof of net migration.",
      "The actual April 1, 2020 resident census count was 29,145,505, which differs from the Vintage 2025 estimates base by 3,993. Do not report the difference as newly arrived residents or use those two base values interchangeably. The Census Bureau revises its annual series when new records, geographic corrections and methods become available; using a single vintage prevents a revision from being misinterpreted as real year-to-year demographic change. The figures here are expressly pinned to Vintage 2025, not asserted to be the newest release after every later Census publication.",
      "When comparing counties, choose the same population concept, vintage, dates and geographic level. Use stable official geographic identifiers rather than joining data solely by place name. Cities can cross county boundaries; statewide and county totals are not always equivalent to the sum of independently selected municipal records. A county-level percentage can conceal large differences within that county, and district boundaries can change independently of the population. Preserve boundary vintage and denominator in any calculation.",
      "For household or demographic characteristics, use the American Community Survey's estimate and its associated margin of error. Compare one-year datasets with other one-year datasets and five-year products with other non-overlapping five-year products; a multi-year period is not a single July 1 count. Check variable definitions and geography changes before comparing. A hypothetical survey estimate of 1,000 plus or minus 100 and another of 1,100 plus or minus 150 overlap substantially; the difference alone is not strong evidence of change. That is an illustrative caution, not a Texas observation or a formal significance test.",
      "Use the Texas Demographic Center's final Vintage 2025 release for its stated Texas geography and date. The program reports estimates for July each year from 2021 through 2025 and January 1, 2026, and explains that the 2021–24 series was revised following changes to the federal state estimates. Use the final files, not a blend of preliminary and revised rows. State and federal vintages may have different release schedules, so do not quietly splice a Texas Demographic Center January count onto an incompatible federal July series.",
      "For long-term planning, the Texas Demographic Center Vintage 2024 projections provide three migration scenarios through 2060 and align the early years with the Census vintage identified in the methodology. Select the scenario and geographic unit, and retain both with the estimate. A county's projected school-age population can help test infrastructure requirements, but a projection is not an observed enrollment count, an official school funding decision or a guarantee that the forecast will occur. Changing migration, births, deaths and other conditions can alter the trajectory.",
      "Demographics alone cannot identify political views, citizenship, voter registration or turnout. Do not convert age, ethnicity, migration, birthplace or other population attributes into presumed individual political preference. When comparing published community statistics with actual election participation, use the election authority's confirmed result and a separately documented denominator; a resident population is not a count of eligible or registered voters. Keep statistical description separate from political inference.",
      "Make every future KTR demographic calculation reproducible: record the official source and table title, observation date, release vintage, geographic identifier, units, numerator and denominator, uncertainty where applicable, and date retrieved. Keep original exports and note revisions. If a comparable estimate or source is unavailable, mark it unavailable instead of using an unrelated estimate or filling it with zero."
    ],
    "useCases": [
      "How much did Texas grow between the 2020 estimates base and July 2025? Use the single-vintage calculation above; do not substitute the separate census count or annualize the result without a defined period.",
      "Which counties are growing fastest? Download the same final county series, compute both absolute change and percent change, and flag the small denominators that can exaggerate percentages.",
      "How should planners compare water, infrastructure or service needs? Use current estimates and the relevant projection scenario, not a demographic forecast as a guarantee of funding, utilization or demand.",
      "How can a reader compare public spending across periods? Match geography and fiscal period to a documented resident denominator; distinguish total dollars from per-person dollars and a biennial figure from an annual one.",
      "How do survey characteristics change over time? Retain margins of error, choose comparable non-overlapping periods and variables, and describe uncertainty rather than treating a small numerical difference as exact."
    ],
    "sources": [
      {
        "label": "Census QuickFacts — Texas",
        "url": "https://www.census.gov/quickfacts/TX",
        "publisher": "U.S. Census Bureau",
        "scope": "Pinned Vintage 2025 July estimate and April 2020 estimates base, separate 2020 resident census count; worked growth inputs."
      },
      {
        "label": "Population estimates data tables",
        "url": "https://www.census.gov/programs-surveys/popest/data/tables.html",
        "publisher": "U.S. Census Bureau",
        "scope": "Downloadable annual population and housing estimates organized by vintage and reference geography."
      },
      {
        "label": "Population Estimates Program user guidance",
        "url": "https://www.census.gov/programs-surveys/popest/guidance.html",
        "publisher": "U.S. Census Bureau",
        "scope": "Selecting consistent vintages and understanding revised, intercensal and postcensal estimates."
      },
      {
        "label": "Census Data",
        "url": "https://data.census.gov/",
        "publisher": "U.S. Census Bureau",
        "scope": "Decennial Census and ACS population, household, economic and demographic tables."
      },
      {
        "label": "Comparing ACS Data",
        "url": "https://www.census.gov/programs-surveys/acs/guidance/comparing-acs-data.html",
        "publisher": "U.S. Census Bureau",
        "scope": "Rules for comparing survey periods, estimates, margins of error and geographies."
      },
      {
        "label": "Texas Demographic Center",
        "url": "https://demographics.texas.gov/",
        "publisher": "Texas Demographic Center",
        "scope": "Texas estimates, projections, data downloads, statewide analysis and methodology."
      },
      {
        "label": "Texas Demographic Center — population estimates",
        "url": "https://demographics.texas.gov/Estimates/",
        "publisher": "Texas Demographic Center",
        "scope": "Final Vintage 2025 estimates through January 2026, state and county characteristics and prior series revisions."
      },
      {
        "label": "Texas Demographic Center — population projections",
        "url": "https://demographics.texas.gov/Projections/",
        "publisher": "Texas Demographic Center",
        "scope": "Vintage 2024 population projections to 2060, scenario assumptions, methodology and downloadable tables."
      }
    ],
    "related": [
      {
        "label": "Texas Data Center — compare the two 2020 census measures",
        "href": "/data"
      },
      {
        "label": "Texas state budget and expenditure data",
        "href": "/data/state-budget-spending"
      },
      {
        "label": "Texas water planning and demand-data sources",
        "href": "/data/water"
      },
      {
        "label": "Historical election turnout and registration denominators",
        "href": "/data/elections-results"
      },
      {
        "label": "Texas Political Reference",
        "href": "/texas-political-reference"
      },
      {
        "label": "Texas Politics",
        "href": "/texas-politics"
      },
      {
        "label": "Texas Economy",
        "href": "/texas-economy"
      }
    ]
  },
  {
    "slug": "energy-grid",
    "title": "Texas Energy and ERCOT Data",
    "dek": "Find official ERCOT grid, electricity generation, Texas oil and gas production, and utility regulation records, with methods for comparing units and dates.",
    "updated": "2026-12-27",
    "published": "2026-08-19",
    "editorialHold": true,
    "quickAnswer": "Choose the source by question: ERCOT for its control area operations and planning, federal EIA surveys for comparable electricity and generation statistics, the Railroad Commission for Texas oil and gas production, and PUCT public case records for regulatory decisions. Capacity, energy generated, demand, reserve forecasts and production volumes are different measures. A statewide Texas statistic or a retail electricity bill is not automatically an ERCOT operating observation.",
    "whatAvailable": [
      "ERCOT grid information and load archives identify observed system demand, short-term forecasts and datasets for particular time intervals. Interactive dashboard access was not available in the December 27 source-map review; no live ERCOT measurement or forecast value is quoted here.",
      "ERCOT's published resource-adequacy reports distinguish expected supply and demand from real-time operations. The December 2025 official explanatory document describes planning reserve margins, peak demand, and net peak demand, and what they are intended to measure.",
      "Federal Energy Information Administration electricity files provide generation by fuel and geography, generating capacity, consumption, sales and prices. The agency's EIA-923 and EIA-860 related files are survey products with their own coverage, units and release schedules.",
      "Railroad Commission production records include operator-reported oil and gas production by lease and other groupings, historical ledger files, field identifiers and data dictionaries. Preliminary production may change after late or revised reports.",
      "Public Utility Commission proceedings, applications, proposed decisions and final orders can establish the regulatory status of a particular policy or rate case. The public filing guide from the Office of Public Utility Counsel describes how to find a case by its control number."
    ],
    "methodology": [
      "Begin by recording the question, geography, source, timestamp, observation interval and unit. The ERCOT control area is an electricity-system reporting boundary, not a substitute for Texas state geography. A publication of all Texas generating plants may include plants outside that boundary. For an hour of system demand, do not mix a statewide monthly EIA generation total with one ERCOT hourly observation.",
      "Keep power and energy separate. Megawatts (MW) express the rate of electricity delivery or generation, whereas megawatt-hours (MWh) measure energy over a specified period. Illustrative only: a generator producing an average 80 MW during a 15-minute interval produces 80 × 0.25 = 20 MWh. If the next 15-minute average is 120 MW, that interval produces 30 MWh. The combined half-hour is 50 MWh, not 200 MWh, and its average rate is 100 MW. Do not sum instantaneous power readings as if they were energy.",
      "Capacity is not generation. A hypothetical 100 MW unit producing 1,200 MWh over 24 hours has a daily capacity factor of 1,200 ÷ (100 × 24) = 50% using that capacity denominator. That measure is not its efficiency, availability at tomorrow's peak, fuel cost or the reserve available to the grid. A storage resource can deliver power for a limited duration; power rating alone does not describe its stored energy. Preserve the exact capacity definition, period and whether generation is net or gross.",
      "Use ERCOT planning reports for the questions they answer. Its December 2025 explanatory PDF distinguishes planning reserve margin calculations for future seasonal peak and peak net load from real-time scarcity risk. Peak demand and peak net demand may occur at different hours; for the net-demand comparison the variable renewable output is subtracted. A purely illustrative case with demand of 70,000 MW and 15,000 MW from the specified variable renewable resources has net demand of 55,000 MW at that instant. This is not a forecast, actual grid record or measure of all resources available.",
      "Compare observed demand with the forecast available at the relevant earlier cutoff, not a revised forecast produced after the event. Check the timestamp and time zone, including repeated or missing clock hours at daylight-saving transitions. Label preliminary observations and corrected files. A local outage may be caused by local delivery infrastructure even when the broader system has resources available; seek the responsible utility and official event reports before claiming a statewide cause.",
      "Use federal EIA files for consistent comparisons across states or time periods. Match producing sector, fuel, geographic definition, generation type and unit. For a fuel-share comparison, divide the fuel's MWh by the same-scope total MWh; do not mix its share of installed MW with its share of generation. A hypothetical source producing 200 MWh of a 1,000 MWh total contributes 20% in that interval, with no implications about the next hour. Net generation conventions and station consumption matter when comparing published figures.",
      "Treat Railroad Commission oil and gas production as a separate dataset from electricity generation. Use the lease or field identifiers, production month and release date, not simply a county name or well count. The Commission's official FAQ explains that late or corrected submissions can revise recent production. Do not interpret a preliminary month lower than the previous finalized month as a confirmed decline until the same revision basis, reporting coverage and units are checked. Oil, condensate and gas categories must remain distinct; do not casually combine barrels and cubic feet.",
      "For regulatory claims, use the state case control number, date and document type. A utility's application or testimony is not the same as the Commission's effective order. Preserve the filed document, final decision and any later change, and distinguish retail contract prices from regulated delivery charges and wholesale market figures. These are research methods, not legal or billing advice. Use the responsible utility, regulator or qualified adviser for a specific dispute."
    ],
    "useCases": [
      "For a grid event, choose the ERCOT operating interval and archive, separately record demand, generation and reserve measures according to the publisher's labels, then compare the actual event report with forecast vintage. If the source is unavailable, report that limitation, not zero power or an assumed normal condition.",
      "For an electricity-mix analysis, use a consistent EIA or ERCOT generation dataset and report each fuel as a share of MWh over the same interval. Keep a separate capacity table and disclose what the source excludes.",
      "For a reliability debate, preserve the exact ERCOT adequacy report edition, seasonal scenario, demand definition and resource assumptions. Compare model scenarios rather than presenting projected reserve margins as measured outage probabilities.",
      "For Texas oil and gas reporting, save the downloaded Railroad Commission file and reporting-month comparison, then recheck preliminary observations when the source updates. A distinct production series may use a different product definition or method.",
      "For utility oversight, follow the public docket number and actual filed records, note whether a decision is final, and keep policy commentary under the separate energy policy tracker."
    ],
    "sources": [
      {
        "label": "ERCOT Grid Information",
        "url": "https://www.ercot.com/gridinfo",
        "publisher": "Electric Reliability Council of Texas",
        "scope": "Official directory for operating, historical and planning records; the interactive ERCOT pages were not readable in this review."
      },
      {
        "label": "ERCOT Load Data",
        "url": "https://www.ercot.com/gridinfo/load",
        "publisher": "Electric Reliability Council of Texas",
        "scope": "Official load observation and forecasting directory; direct interactive content unavailable in this review."
      },
      {
        "label": "ERCOT Resource Adequacy",
        "url": "https://www.ercot.com/gridinfo/resource",
        "publisher": "Electric Reliability Council of Texas",
        "scope": "Official planning report directory; direct page unavailable in this review, and no current report figures claimed."
      },
      {
        "label": "ERCOT Grid Insights — Future Resource Adequacy (December 2025 PDF)",
        "url": "https://www.ercot.com/files/docs/2025/12/19/ERCOT-Grid-Insights-Future-Resource-Adequacy.pdf#page=1",
        "publisher": "Electric Reliability Council of Texas",
        "scope": "Dated primary explanation distinguishing seasonal planning margins, peak and net peak demand, and operations."
      },
      {
        "label": "Electricity Data",
        "url": "https://www.eia.gov/electricity/data.php",
        "publisher": "U.S. Energy Information Administration",
        "scope": "Federal survey datasets for electricity generation, fuel, capacity, sales, prices and customers."
      },
      {
        "label": "Electricity Generation, Capacity and Sales",
        "url": "https://www.eia.gov/energyexplained/electricity/electricity-in-the-us-generation-capacity-and-sales.php",
        "publisher": "U.S. Energy Information Administration",
        "scope": "Official definitions and sector/coverage distinctions for energy and capacity measures."
      },
      {
        "label": "Railroad Commission Data Sets",
        "url": "https://www.rrc.texas.gov/resource-center/research/data-sets-available-for-download/",
        "publisher": "Railroad Commission of Texas",
        "scope": "Oil, gas, lease, historical ledger and downloadable regulatory datasets."
      },
      {
        "label": "Production Data Query FAQs",
        "url": "https://www.rrc.texas.gov/about-us/faqs/oil-gas-faq/production-data-query-system-faqs",
        "publisher": "Railroad Commission of Texas",
        "scope": "Reporting frequency, revised or delinquent submissions, aggregation boundaries and data limitations."
      },
      {
        "label": "PUCT public filing and participation guidance",
        "url": "https://opuc.texas.gov/public-participation/",
        "publisher": "Texas Office of Public Utility Counsel",
        "scope": "Official explanation of agency authority, control-number search, applications, proposed decisions and Commission final orders; links to public Interchange records."
      },
      {
        "label": "PUCT Case Records — Interchange",
        "url": "https://interchange.puc.texas.gov/",
        "publisher": "Public Utility Commission of Texas",
        "scope": "Official public docket repository identified in OPUC's guidance; no individual proceeding was inspected in this review."
      }
    ],
    "related": [
      {
        "label": "Texas Data Center",
        "href": "/data"
      },
      {
        "label": "Energy & ERCOT Policy Tracker",
        "href": "/policy/energy-ercot"
      },
      {
        "label": "Texas Energy",
        "href": "/texas-energy"
      },
      {
        "label": "Texas Grid and ERCOT Explained",
        "href": "/news/texas-grid-ercot-explained"
      },
      {
        "label": "The Texas Case for Reliable, Affordable Energy",
        "href": "/texas-case/reliable-affordable-energy"
      }
    ]
  },
  {
    "slug": "water",
    "title": "Texas Water, Reservoir, and Drought Data",
    "dek": "Use official Texas reservoir storage, groundwater, drought and water planning records, with methods for comparing water supply and projected needs.",
    "updated": "2026-12-27",
    "published": "2026-08-19",
    "editorialHold": true,
    "quickAnswer": "For current reservoir storage, use the Texas Water Development Board's Water Data for Texas records and their measurement methodology. For groundwater, use TWDB well and water-level datasets with the measurement date and aquifer. For long-term supply needs, use the specific edition of the State Water Plan. These are separate from the local water provider's current restrictions, the flow measured at a river gauge and a forecast of future shortages.",
    "whatAvailable": [
      "TWDB reservoir records with surface elevation, storage, conservation storage, conservation capacity, collection or basin totals and individual reservoir footnotes. The statewide view is an aggregation of monitored water supply reservoirs, not a simple count of full lakes.",
      "TWDB groundwater datasets and well reports organized by state well number, county, aquifer, water-level measurement and reporting system. Groundwater Database records are a selected monitoring and planning resource, not a complete inventory of every Texas well.",
      "TWDB statewide and regional water planning records, including projected demand, existing supplies under the planning assumptions, identified needs, recommended management strategies and planning-level cost or implementation estimates.",
      "USGS streamgaging records distinguish water-surface height from discharge at a particular monitoring location. Use the monitoring site and interval when analyzing river conditions, not the name of a river alone.",
      "TCEQ's water-use restriction report and drought resources list reporting public water systems and their notification dates. A local provider's current notice remains the appropriate record for the rules affecting a specific service address."
    ],
    "methodology": [
      "Compare reservoir storage and conservation capacity rather than water-surface height alone. TWDB estimates water volume from measured elevation and the reservoir's elevation-capacity relationship. The reservoir storage number can include flood storage or water below usable intake levels; the conservation storage calculation subtracts those components as applicable. Conservation capacity can vary under seasonal operating rules and individual reservoir conditions. Consult the publisher's methodology and individual footnotes before comparing years.",
      "Calculate percentage full using conservation storage divided by conservation capacity, not total reservoir storage or a simple average of percentages. Illustrative only: Lake A has conservation capacity of 100,000 acre-feet and conservation storage of 80,000; Lake B has capacity of 20,000 and storage of 10,000. The two are 80% and 50% full, but their combined storage share is 90,000 ÷ 120,000 = 75%, not the unweighted 65% average. These are hypothetical reservoir values, not observations of Texas lakes.",
      "Preserve a reservoir comparison's observation date, collection or geographic definition, source units, capacity basis and any adjustments for shared water. TWDB explains that missing daily reservoir readings can be estimated using nearby valid dates or the last available value, and that interstate and international reservoirs can require special treatment. Do not attribute every aggregate change to rainfall. Releases, withdrawals, evaporation, reporting corrections and changed capacity assumptions may matter. The statewide page is not a forecast of how long a household or community can obtain water.",
      "Separate monitoring of a groundwater well from estimates of regional aquifer storage and available supply. Name the aquifer, exact state well number, measurement date, observation method and reference point. Compare like measures from the same monitoring well; a depth to water below land surface is not the same measure as an elevation above a datum. TWDB warns that its Groundwater Database is incomplete and Submitted Drillers Report locations are not independently verified by state staff. Do not infer that a missing well report means a well does not exist or has stopped producing.",
      "River stage and discharge answer different questions. USGS streamgaging guidance explains that the relationship is particular to a site and is derived from measurement. A rise in stage at one gauge cannot be converted to discharge at another using a universal factor. Compare discharge in cubic feet per second at the same gauge and appropriate interval, retaining provisional flags and missing observations. A single gauge's reading is not proof of a downstream neighborhood's flood conditions, a reservoir's available capacity or a safe recreational crossing. Follow current responsible local and emergency notices for safety.",
      "Treat long-range water planning as scenario analysis. TWDB prepares state plans on a five-year cycle using 16 regional planning areas and projected water demand, existing supplies, drought conditions and recommended strategies over a long horizon. Its 2027 State Water Plan page identifies Amendment No. 1 as the Phase II plan replacing the July 2026 Phase I document in its entirety. Use the exact edition and accompanying workbook, and do not mix older and newer plan assumptions without labeling them. A recommended project location or expected online date is not proof of actual construction, permits, financing or operation.",
      "Compare a projected demand against the matching supply scenario and planning year. Illustrative only: a model water user with projected annual demand of 12,000 acre-feet and existing supply of 9,000 under the same drought scenario has a 3,000 acre-foot annual shortfall, or 25% of projected demand. A recommended strategy adding 2,000 on the same basis would leave 1,000 acre-feet per year in this simplified example if implemented. This is not a Texas forecast or guarantee, and the outcome depends on availability, timing, actual demand, strategy effectiveness and model assumptions.",
      "Check the date meaning of restriction listings. During this December 27 review, the TCEQ list available through its published page was generated and verified November 6, 2026 and describes restrictions as reported on each notification date. A historical report or absent entry is not a reliable statement of current restrictions. Use the local provider's current rules and the exact service area. This guide gives public-record comparison methods, not engineering, water-rights, legal or safety advice. Seek the relevant water provider or qualified specialist for an individual decision."
    ],
    "useCases": [
      "For a reservoir story, retain the individual and aggregate records from the same observation date, confirm the conservation denominator and read shared-water or flood-storage notes before comparing percent full.",
      "For drought reporting, compare TWDB records with the current local provider's notices, not a historical restriction row alone. Distinguish measured storage, water use restrictions, outages and long-term supply needs.",
      "For groundwater analysis, use TWDB structured water-level downloads and data dictionaries for exact observation details; separately verify any site-specific well location through appropriate records. Do not treat selected wells as a complete statewide inventory.",
      "For water infrastructure policy, identify the specific state or regional plan edition and the water user group, compare demand/available supply in the same scenario, then check project implementation and actual financing separately.",
      "For a river or flooding story, preserve the USGS gauge number, measurement type, time zone, observation period and status; consult official warnings for current conditions rather than using hypothetical examples as safety guidance."
    ],
    "sources": [
      {
        "label": "Texas Water Development Board Water Supply Planning",
        "url": "https://www.twdb.texas.gov/waterplanning/",
        "publisher": "Texas Water Development Board",
        "scope": "Regional and state planning cycle, demand and supply assumptions, shortages, annual water-use surveys and planning methods."
      },
      {
        "label": "Water Data for Texas Reservoirs",
        "url": "https://www.waterdatafortexas.org/reservoirs/statewide",
        "publisher": "Texas Water Development Board",
        "scope": "Monitored water supply reservoir aggregation, dated measurements, capacity and special-condition notes."
      },
      {
        "label": "Water Data for Texas Reservoir Methodology",
        "url": "https://waterdatafortexas.org/reservoirs/methodology",
        "publisher": "Texas Water Development Board",
        "scope": "Elevation-to-storage, conservation capacity, flood/dead pool, aggregate and missing-observation methods."
      },
      {
        "label": "Groundwater Data and Well Reports",
        "url": "https://www.twdb.texas.gov/groundwater/data/data-well-reports.asp",
        "publisher": "Texas Water Development Board",
        "scope": "Well and water-level structured files, data dictionaries, exact report finder and limitations of selected data and unverified submitted locations."
      },
      {
        "label": "2027 State Water Plan — Amendment No. 1 and supporting data",
        "url": "https://www.twdb.texas.gov/waterplanning/swp/2027/",
        "publisher": "Texas Water Development Board",
        "scope": "Phase II replacement of Phase I, exact plan editions, downloadable planning inputs, recommended strategy and needs tables."
      },
      {
        "label": "USGS Streamgaging Basics",
        "url": "https://www.usgs.gov/mission-areas/water-resources/science/streamgaging-basics",
        "publisher": "U.S. Geological Survey",
        "scope": "Stage and discharge observations, site-specific measurement relationships and links to Water Data for the Nation."
      },
      {
        "label": "Public Water Systems Limiting Water Use",
        "url": "https://www.tceq.texas.gov/drinkingwater/trot/droughtw.html",
        "publisher": "Texas Commission on Environmental Quality",
        "scope": "Self-reported restrictions by notification date; the reviewed report stated November 6, 2026 generation/verification, not a current local-use guarantee."
      },
      {
        "label": "Public Water Systems During Drought",
        "url": "https://www.tceq.texas.gov/response/drought/drought-and-public-water-systems",
        "publisher": "Texas Commission on Environmental Quality",
        "scope": "Official restriction reporting and drought response resources for public water systems."
      }
    ],
    "related": [
      {
        "label": "Texas Data Center",
        "href": "/data"
      },
      {
        "label": "Water Policy Tracker",
        "href": "/policy/water"
      },
      {
        "label": "Texas Population and Demographic Data",
        "href": "/data/population-demographics"
      },
      {
        "label": "Texas Legislature",
        "href": "/texas-legislature"
      },
      {
        "label": "Texas Government",
        "href": "/texas-government"
      }
    ]
  },
  {
    slug: "crime-public-safety",
    title: "Texas Crime and Public Safety Data",
    dek: "A permanent primary-source guide to Texas reported-crime trends, offense rates, clearances, felony court activity, bail-related case reporting, state corrections populations, releases, and the methodological boundaries needed to compare public-safety statistics without treating every stage of the justice system as the same measure.",
    updated: "2026-09-06",
    quickAnswer: "Texas does not have one master statistic that answers whether crime, prosecution, courts, bail, or incarceration are rising or falling. DPS is the statewide repository for reported UCR/NIBRS offenses; the Office of Court Administration reports court cases and dispositions; TDCJ reports state correctional custody and releases. KTR uses each source for the question it actually measures and does not substitute arrests, cases, convictions, incarceration, or releases for reported crime.",
    whatAvailable: [
      "DPS Crime in Texas annual snapshots showing statewide reported index-crime volume and rates, five-year offense trends, local-agency comparisons, clearances, weapons information, property losses, sexual-assault reporting, family violence, hate crime, and other supplemental NIBRS/UCR measures.",
      "Five-year statewide violent- and property-crime trend tables that preserve both the number of reported offenses and the rate per 100,000, allowing Texas population change to be separated from changes in raw offense volume.",
      "Office of Court Administration fiscal-year files for district, statutory county, constitutional county, justice, and municipal courts, including felony and misdemeanor case activity, dispositions, sentencing information, pending caseloads, age of disposed cases, and selected bail-related case counts.",
      "TDCJ fiscal-year statistical reports covering people on hand in prison, state jail, and substance-abuse felony punishment facilities, as well as receives, releases, departures, offense-of-record information, sentence characteristics, demographics, and supervision-related categories.",
      "Official source notes that explain reporting cutoffs, revisions, population denominators, agency participation, NIBRS definitions, court reporting completeness, and TDCJ counting conventions so a change in methodology is not misreported as a change in public safety.",
      "Downloadable KTR-derived trend files that preserve the DPS annual snapshot values while linking readers back to the official report, supplemental tables, court files, and correctional reports used for verification.",
    ],
    methodology: [
      "Use DPS reported-crime statistics only for what they measure: offenses submitted by law-enforcement agencies to the Texas Uniform Crime Reporting program. The 2025 Crime in Texas report states that its annual publication is a static snapshot based on data reported by March 20, 2026, while the online UCR portal can change later when agencies add or revise records. KTR should therefore preserve the publication year, retrieval date, and annual-report cutoff instead of silently replacing a historical figure with a later portal value and calling the difference a new crime trend.",
      "Keep crime volume and crime rate separate. Volume is the number of reported offenses; the rate expresses reported offenses per 100,000 people using the population basis assigned for reporting jurisdictions. A growing state can have a falling crime rate even when raw incidents do not fall by the same percentage, and a shrinking or changing reporting population can produce the reverse. When KTR compares years or places, show the denominator and avoid mixing a statewide rate with a city, county, sheriff, or zero-population agency measure.",
      "Account for the reporting-system transition before drawing long-run conclusions. DPS explains that Texas reporting is now NIBRS-based and that statutory reporting requirements expanded participation. NIBRS records more incident detail than the older summary system, and changes in agency participation, zero-population agencies, corrections, submission timing, definitions, or quality-control processes can move statewide totals. A five-year chart is useful, but KTR should pair it with the DPS methodology note rather than imply that every movement is caused by an equivalent change in underlying victimization.",
      "Do not treat reported crime as the same thing as victimization. Some offenses are never reported to law enforcement, while some reported incidents are later reclassified, supplemented, or corrected. Likewise, a clearance is not synonymous with a conviction. DPS can record a clearance through arrest or qualifying exceptional means; prosecution and adjudication occur later in a different system. KTR should describe a DPS clearance as a law-enforcement outcome and use court records for charges, dispositions, convictions, dismissals, acquittals, deferred adjudication, sentencing, or pending caseload questions.",
      "Treat Office of Court Administration statistics as case activity, not unique people or unique crimes. One defendant can have multiple cases, one event can generate multiple charges, a case can move between active and inactive status, and motions to revoke or reactivated cases can enter the fiscal-year docket without representing a newly reported crime. OCA's FY2025 felony files explicitly count cases. Bail-related figures in the Judicial Council reporting system are also case counts in several datasets, so KTR should not label a failure-to-appear case count as the number of distinct defendants who failed to appear.",
      "Separate court dispositions from correctional custody. A conviction can result in prison, state jail, local jail, community supervision, a fine, another sentence, or combinations defined by law and case circumstances. TDCJ's on-hand population is a point-in-time snapshot of people in particular state correctional statuses as of August 31, while its annual receives and releases describe flows during a fiscal year. Neither measure is a direct proxy for the number of crimes committed, arrests made, felony cases filed, or convictions entered during that year.",
      "Read TDCJ totals with the agency's counting conventions. The FY2025 statistical report explains that an individual can experience multiple episodes or types of TDCJ control during a year and can be counted in more than one category. KTR should use point-in-time on-hand totals for custody snapshots and separately label annual receives, releases, departures, parole or mandatory-supervision categories. Do not sum overlapping categories to invent a unique-person total unless the source specifically says the categories are mutually exclusive.",
      "For city or county comparisons, use the local reporting agency and statewide DPS methodology together. Police departments, sheriff offices, constables, university agencies, transit agencies, and other law-enforcement entities can overlap geography, and some are assigned no population by the FBI for rate calculations. A mailing address or county name does not automatically define the correct reporting jurisdiction. KTR should identify the responsible agency, its population denominator where applicable, the reporting year, and whether the comparison is volume, rate, clearance, arrest, or another measure.",
      "For bail and repeat-offender policy reporting, trace the claim to the correct unit of analysis. OCA publishes Public Safety Report System data and Judicial Council case activity, but the systems do not always count the same thing. A case in which a defendant failed to appear, violated a release condition, or allegedly committed an offense while on bail or supervision is not automatically a unique defendant count or proof of guilt for a new offense. Use the statutory definition, court record, disposition, and local case context before turning an aggregate into an individual-level claim.",
      "Maintain a primary-source evidence chain for consequential claims. DPS is the starting point for statewide reported crime; OCA and the Judicial Branch are the starting point for state court activity; TDCJ is the starting point for state corrections. Local courts, county jails, prosecutors, clerks, and law-enforcement agencies remain controlling sources for many local records. KTR should preserve report dates and source links, distinguish preliminary or revisable data from published fiscal-year snapshots, and correct derived charts when an official source revises the underlying record.",
    ],
    useCases: [
      "Track statewide violent- and property-crime volume and rates over time while preserving DPS reporting cutoffs, NIBRS methodology, and population denominators.",
      "Evaluate claims that a particular offense is increasing or decreasing by comparing both raw volume and per-capita rate instead of selecting whichever measure best fits a headline.",
      "Connect reported-crime trends to court capacity by showing felony filings, dispositions, convictions, dismissals, deferred adjudication, pending caseloads, and case-age measures without implying that the court statistics are additional crime counts.",
      "Add correctional context with TDCJ point-in-time custody, receives, releases, sentence characteristics, and offense-of-record data while keeping incarceration separate from arrests, prosecutions, and convictions.",
      "Investigate bail and repeat-offender policy using OCA's case-based bail reporting, local court records, and disposition data rather than treating aggregate case flags as unique-person guilt determinations.",
      "Support permanent city, county, district, law-enforcement, criminal-justice, and legislative pages with the same source definitions so breaking-news coverage strengthens durable KTR reference infrastructure.",
      "Build future county and major-city public-safety comparisons that record the reporting agency, geographic denominator, completeness caveats, and source year before ranking jurisdictions.",
    ],
    sources: [
      { label: "2025 Crime in Texas Annual Report", url: "https://www.dps.texas.gov/sites/default/files/documents/crimereports/25/2025cit.pdf", publisher: "Texas Department of Public Safety", scope: "Official statewide 2025 UCR/NIBRS annual snapshot, statewide violent- and property-crime volume and rate trends, five-year offense tables, local-agency comparisons, methodology, clearances, weapons, sexual assault, family violence, hate crime, and reporting-cutoff notes." },
      { label: "2025 Crime in Texas Supplemental Reports", url: "https://www.dps.texas.gov/section/crime-records/2025-crime-texas-supplemental-reports", publisher: "Texas Department of Public Safety", scope: "Official supplemental offense-volume, offense-rate, clearance, weapons, property-loss, demographics, drug-seizure and law-enforcement staffing tables that extend the streamlined annual report." },
      { label: "Texas UCR Crime in Texas", url: "https://www.dps.texas.gov/section/crime-records/crime-texas", publisher: "Texas Department of Public Safety", scope: "State Crime in Texas publication hub and access point for current and historical statewide crime-reporting resources." },
      { label: "FY2025 Texas Judicial Branch Statistical Supplement", url: "https://www.txcourts.gov/statistics/annual-statistical-reports/2025/", publisher: "Texas Office of Court Administration / Texas Judicial Branch", scope: "Official FY2025 district, county, justice and municipal court activity files, statewide felony and misdemeanor case activity, dispositions, sentencing, bail information, case age, pending caseloads, and county-level downloadable tables." },
      { label: "FY2025 Statewide Felony Case Activity", url: "https://www.txcourts.gov/media/1461812/felony_activity_detail-2025.pdf", publisher: "Texas Office of Court Administration / Texas Judicial Branch", scope: "Statewide district and statutory county court felony docket, filings, convictions, deferred adjudication, acquittals, dismissals, dispositions, pending cases, sentencing and selected bail-related case counts for September 1, 2024 through August 31, 2025." },
      { label: "TDCJ Fiscal Year 2025 Statistical Report", url: "https://tdcj.texas.gov/documents/Statistical_Report_FY2025.pdf", publisher: "Texas Department of Criminal Justice", scope: "Official FY2025 prison, state-jail and SAFP on-hand populations, demographics, offense of record, receives, releases, departures, sentence information, supervision-related categories and agency counting notes." },
      { label: "TDCJ Statistical Reports Archive", url: "https://tdcj.texas.gov/publications/statistical_reports.html", publisher: "Texas Department of Criminal Justice", scope: "Current and historical TDCJ fiscal-year statistical reports for longitudinal correctional analysis and source verification." },
    ],
    related: [{ label: "Criminal Justice Policy Tracker", href: "/policy/criminal-justice" }, { label: "Texas Law Enforcement", href: "/texas-law-enforcement" }, { label: "The Texas Case for Law, Order, and Consequences", href: "/texas-case/law-order-public-safety" }, { label: "Texas Legislature", href: "/texas-legislature" }],
  },
];

export function getTexasDataSet(slug: string): TexasDataSet | undefined {
  return TEXAS_DATA_SETS.find((dataset) => dataset.slug === slug);
}
