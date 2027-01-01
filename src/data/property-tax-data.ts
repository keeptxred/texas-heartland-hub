export type PropertyTaxOfficialFile = {
  label: string;
  url: string;
  year: number;
  scope: string;
  format: "XLSX";
};

export type PropertyTaxHistoryFile = {
  year: number;
  countyUrl: string;
  combinedUrl: string;
};

export const PROPERTY_TAX_DATA_REVIEWED_AT = "2027-01-01";

export const PROPERTY_TAX_OFFICIAL_FILES: PropertyTaxOfficialFile[] = [
  {
    label: "2026 County Rates and Levies",
    url: "https://comptroller.texas.gov/taxes/property-tax/docs/2026-county-rates-levies.xlsx",
    year: 2026,
    scope: "County taxing-unit rates, reported taxable values, and calculated levies published by the Texas Comptroller.",
    format: "XLSX",
  },
  {
    label: "2026 School District Rates and Levies",
    url: "https://comptroller.texas.gov/taxes/property-tax/docs/2026-school-district-rates-levies.xlsx",
    year: 2026,
    scope: "School district tax rates, taxable values, and calculated levies used with the Comptroller's property-value reporting.",
    format: "XLSX",
  },
  {
    label: "2026 City Rates and Levies",
    url: "https://comptroller.texas.gov/taxes/property-tax/docs/2026-city-rates-levies.xlsx",
    year: 2026,
    scope: "Municipal tax rates, taxable values, and calculated levies reported through appraisal districts.",
    format: "XLSX",
  },
  {
    label: "2026 Special District Rates and Levies",
    url: "https://comptroller.texas.gov/taxes/property-tax/docs/2026-special-district-rates-levies.xlsx",
    year: 2026,
    scope: "Special-purpose taxing district rates, taxable values, and calculated levies.",
    format: "XLSX",
  },
  {
    label: "2026 All Taxing Units — Combined File",
    url: "https://comptroller.texas.gov/taxes/property-tax/docs/2026-total-rates-levies.xlsx",
    year: 2026,
    scope: "Combined cities, counties, school districts, and special districts in one statewide workbook.",
    format: "XLSX",
  },
];

export const PROPERTY_TAX_HISTORY_FILES: PropertyTaxHistoryFile[] = [2025, 2024, 2023, 2022, 2021].map((year) => ({
  year,
  countyUrl: `https://comptroller.texas.gov/taxes/property-tax/docs/${year}-county-rates-levies.xlsx`,
  combinedUrl: `https://comptroller.texas.gov/taxes/property-tax/docs/${year}-total-rates-levies.xlsx`,
}));

export const PROPERTY_TAX_REFERENCE_LINKS = [
  {
    label: "Texas Comptroller Tax Rates and Levies",
    url: "https://comptroller.texas.gov/taxes/property-tax/rates/index.php",
    note: "Official publication page for current and historical statewide tax-rate and levy workbooks.",
  },
  {
    label: "Local Property Appraisal and Tax Information",
    url: "https://comptroller.texas.gov/taxes/property-tax/county-directory/",
    note: "County-by-county directory for appraisal districts, tax offices, and the taxing units they serve.",
  },
  {
    label: "Property Tax Data Reports and Surveys",
    url: "https://comptroller.texas.gov/taxes/property-tax/reports/index.php",
    note: "Biennial reports, appraisal-district operations data, and other statewide property-tax reports.",
  },
] as const;
