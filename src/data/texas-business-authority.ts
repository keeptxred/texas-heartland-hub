// Source review is a real editorial event, not a render-time clock.
export const TEXAS_BUSINESS_SOURCE_REVIEWED_AT = "2026-12-03";
export const TEXAS_BUSINESS_FY26_RELEASE = "https://comptroller.texas.gov/about/media-center/news/20260911-texas-comptroller-huffines-announces-state-revenue-for-fiscal-2026-1788892132074";
export const TEXAS_BUSINESS_FY26_REVENUE = { salesTaxBillions: 52.24, allFundsTaxBillions: 88.23, allFundsRevenueBillions: 188.89 } as const;
export const TEXAS_BUSINESS_PRIMARY_SOURCES = [
  {
    topic: "Jobs and wages",
    description: "Use TWC’s labor-market tables for employment, unemployment, occupation and wages. Compare the same geography and reporting period; employment estimates are not the same as job openings.",
    sources: [{ label: "Texas Workforce Commission labor-market information", url: "https://lmi.twc.texas.gov/" }],
  },
  {
    topic: "Output and income",
    description: "Use BEA’s state GDP measures for economic output and its personal-income tables for income. Compare real output when discussing growth after inflation, and identify the estimate’s release and reference period.",
    sources: [{ label: "BEA state GDP", url: "https://bea.gov/data/gdp/gdp-state" }, { label: "BEA state personal income", url: "https://www.bea.gov/data/income-saving/personal-income-by-state" }],
  },
  {
    topic: "Energy and reliability",
    description: "RRC production figures reflect operator reports and may be revised; ERCOT dashboards describe conditions on its grid at the indicated time. Production, generation, demand and grid prices are different measures.",
    sources: [{ label: "Railroad Commission production data", url: "https://www.rrc.texas.gov/oil-and-gas/research-and-statistics/production-data/" }, { label: "RRC reporting and revision FAQ", url: "https://www.rrc.texas.gov/about-us/faqs/oil-gas-faq/production-data-query-system-faqs" }, { label: "ERCOT grid and market conditions", url: "https://www.ercot.com/gridmktinfo/dashboards/" }],
  },
  {
    topic: "State revenue and business taxes",
    description: "Consult the Comptroller for current franchise-tax rules and forms. Its fiscal-year revenue release distinguishes All Funds revenue, tax collections and General Revenue-related receipts; those are not interchangeable with total spending.",
    sources: [{ label: "Comptroller franchise tax", url: "https://comptroller.texas.gov/taxes/franchise/" }, { label: "Comptroller fiscal 2026 revenue release", url: TEXAS_BUSINESS_FY26_RELEASE }],
  },
  {
    topic: "Regulation and legislation",
    description: "Follow the actual bill text and legislative status, then the Texas Register and Administrative Code where an agency rule is involved. A filed bill or proposed rule is not an effective law.",
    sources: [{ label: "Secretary of State rules and meetings", url: "https://www.sos.texas.gov/rules-and-meetings" }, { label: "Texas Legislature Online", url: "https://capitol.texas.gov/" }],
  },
] as const;
