export type BorderSecurityAgencyFunding = {
  agency: string;
  biennium2024_25Millions: number;
  biennium2026_27Millions: number;
};

export const BORDER_SECURITY_DATA_REVIEWED_AT = "2026-12-10";
export const BORDER_SECURITY_SOURCE_REVIEWED_AT = "2026-12-14";
export const BORDER_SECURITY_POLICY_REVIEWED_AT = "2026-12-14";
export const BORDER_SECURITY_GAA_2026_27_URL = "https://www.lbb.texas.gov/Documents/Appropriations_Bills/89/Final/General_Appropriations_Act_2026_2027.pdf#page=972";
export const BORDER_SECURITY_GAA_2024_25_URL = "https://www.lbb.texas.gov/Documents/Appropriations_Bills/88/Final/General_Appropriations_Act_2024_2025.pdf";
export const BORDER_SECURITY_FISCAL_SIZEUP_2026_27_URL = "https://lbb.texas.gov/Documents/Publications/Fiscal_SizeUp/9046_Fiscal_Size-up_26-27_Biennium.pdf";
export const BORDER_SECURITY_HISTORICAL_EXPENDITURE_URL = "https://www.lbb.texas.gov/Documents/Publications/Presentation/Texas_Border_Security_Reporting.pdf";
export const BORDER_SECURITY_REIMBURSEMENT_CONTEXT_URL = "https://comptroller.texas.gov/transparency/reports/certification-revenue-estimate/2026-27/";

export const BORDER_SECURITY_TOTALS = {
  biennium2024_25Millions: 6_571.7,
  biennium2026_27Millions: 3_351.7,
} as const;

export const BORDER_SECURITY_AGENCY_FUNDING: BorderSecurityAgencyFunding[] = [
  { agency: "Office of the Attorney General", biennium2024_25Millions: 38.6, biennium2026_27Millions: 2.6 },
  { agency: "Trusteed Programs within the Office of the Governor", biennium2024_25Millions: 2_888.7, biennium2026_27Millions: 228.5 },
  { agency: "Department of State Health Services", biennium2024_25Millions: 16.4, biennium2026_27Millions: 16.4 },
  { agency: "Office of Court Administration, Texas Judicial Council", biennium2024_25Millions: 44.8, biennium2026_27Millions: 44.8 },
  { agency: "Texas Alcoholic Beverage Commission", biennium2024_25Millions: 6.9, biennium2026_27Millions: 6.9 },
  { agency: "Texas Department of Criminal Justice", biennium2024_25Millions: 25.9, biennium2026_27Millions: 25.9 },
  { agency: "Commission on Jail Standards", biennium2024_25Millions: 0.4, biennium2026_27Millions: 0.4 },
  { agency: "Texas Commission on Law Enforcement", biennium2024_25Millions: 0.3, biennium2026_27Millions: 0.3 },
  { agency: "Texas Military Department", biennium2024_25Millions: 2_265.5, biennium2026_27Millions: 1_765.5 },
  { agency: "Department of Public Safety", biennium2024_25Millions: 1_234.6, biennium2026_27Millions: 1_194.6 },
  { agency: "Texas Parks and Wildlife Department", biennium2024_25Millions: 33.6, biennium2026_27Millions: 33.6 },
  { agency: "Texas Soil and Water Conservation Board", biennium2024_25Millions: 7.2, biennium2026_27Millions: 7.2 },
  { agency: "Department of Motor Vehicles", biennium2024_25Millions: 8.8, biennium2026_27Millions: 25.1 },
];

export const BORDER_SECURITY_HISTORICAL_REPORTED_EXPENDITURE = {
  biennium: "2020–21",
  appropriatedMillions: 800.6,
  agencyReportedExpendedMillions: 820.1,
  percentExpended: 102.4,
  note: "LBB's March 31, 2022 border-security reporting presentation compares the 2020–21 appropriation with agency-reported expenditures. The presentation notes that some reported expenditures can reflect funding sources or timing outside the headline appropriation, so this figure should not be treated as a simple over-budget calculation.",
} as const;

export const BORDER_SECURITY_REIMBURSEMENT_CONTEXT = {
  description: "The Comptroller's 2026–27 Certification Revenue Estimate does not include potential federal reimbursement for Texas border-security costs because the amount and timing were unknown when the estimate was certified.",
  treatment: "A reimbursement approval is not a treasury deposit. The September approval remains subject to federal documentation and payment requirements; historical state appropriations remain unchanged.",
} as const;

export function borderSecurityFundingChangePercent(): number {
  return ((BORDER_SECURITY_TOTALS.biennium2026_27Millions / BORDER_SECURITY_TOTALS.biennium2024_25Millions) - 1) * 100;
}

export function borderSecurityFundingCsv(rows: BorderSecurityAgencyFunding[] = BORDER_SECURITY_AGENCY_FUNDING): string {
  const header = "agency,2024_25_millions,2026_27_millions,measure,source_2024_25,source_2026_27,reviewed";
  const lines = rows.map((row) => `"${row.agency.replaceAll('"', '""')}",${row.biennium2024_25Millions},${row.biennium2026_27Millions},appropriations,${BORDER_SECURITY_GAA_2024_25_URL},${BORDER_SECURITY_GAA_2026_27_URL},${BORDER_SECURITY_DATA_REVIEWED_AT}`);
  return [header, ...lines].join("\n");
}

export const BORDER_SECURITY_CSV_PATH = "/datasets/texas-border-security-funding-2024-2027.csv";
export const BORDER_SECURITY_HISTORY_URL = "https://www.lbb.texas.gov/Documents/Publications/Presentation/7451_Border_Security_3822.pdf#page=2";
export const BORDER_SECURITY_HISTORY = [
  { period: "2016–17", millions: 800, note: "LBB March 2022 historical snapshot" },
  { period: "2018–19", millions: 800, note: "LBB March 2022 historical snapshot" },
  { period: "2020–21", millions: 800.6, note: "LBB March 2022 historical snapshot" },
  { period: "2022–23", millions: 2926.3, note: "March 2022 snapshot; does not capture later changes" },
  { period: "2024–25", millions: 6571.7, note: "Enacted Article IX budget baseline" },
  { period: "2026–27", millions: 3351.7, note: "Enacted Article IX appropriations" },
] as const;
export const BORDER_SECURITY_REIMBURSEMENT_EVENTS = [
  { date: "2026-06-24", label: "Application submitted", detail: "Governor reported submitting cost documentation to DHS; claimed costs exceeded $10 billion.", url: "https://gov.texas.gov/news/post/governor-abbott-submits-request-for-reimbursement-of-state-border-security-costs" },
  { date: "2026-09-18", label: "DHS approval announced — $7.5 billion", detail: "Governor announced approval through the State Border Security Reinforcement Fund; this was not a cash receipt.", url: "https://gov.texas.gov/news/post/governor-abbott-delivers-historic-7.5-billion-border-security-reimbursement" },
  { date: "2026-09-21", label: "No transfer yet", detail: "Comptroller confirmed the approved funds had not been transferred to the treasury.", url: "https://comptroller.texas.gov/about/media-center/news/20260921-texas-comptroller-huffines-announces-75-billion-border-reimbursement-calls-it-step-one-in-repaying-texas-1789754054460" },
  { date: "2026-12-04", label: "Release requested; separate DOJ application pending", detail: "Texas officials cited $11.1 billion in costs incurred since March 2021 and requested release of the approved DHS funds plus a decision on Texas's separate DOJ application. The $3.5 billion DOJ fund is nationwide, not an award to Texas.", url: "https://www.cruz.senate.gov/imo/media/doc/2026.pdf#page=1" },
  { date: "2026-12-09", label: "Full reimbursement not guaranteed", detail: "DHS secretary said payment depends on receipts and eligibility requirements, according to Houston Public Media. No treasury deposit was verified in this review.", url: "https://www.tpr.org/border-immigration/2026-12-09/dhs-secretary-says-texas-may-not-get-7-5-billion-in-border-security-reimbursements" },
] as const;
