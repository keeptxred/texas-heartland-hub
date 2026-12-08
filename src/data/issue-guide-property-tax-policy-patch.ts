import type { IssueGuide } from "@/data/issue-guides";

const POLICY_OWNERSHIP_SECTION = {
  heading: "KTR covers policy; TexasDefined covers homeowner tasks",
  body: [
    "Keep TX Red uses this page for the policy side of Texas property taxes: legislation, constitutional amendments, school-finance changes, rate compression, appraisal-law changes, state budget choices, local taxing authority and implementation of enacted relief. Those are government and public-policy questions, so they remain part of KTR's Texas Legislature and fiscal-policy coverage.",
    "Practical homeowner tasks belong on TexasDefined. That includes estimating a bill, finding an appraisal district or tax office, claiming a homestead exemption, preparing an appraisal protest, checking deadlines, comparing county or taxing-unit rates and understanding payment logistics. Use the linked TexasDefined guides for those household tasks. Return here to follow the laws, state budget decisions and local government authority behind the numbers."
  ]
} satisfies IssueGuide["sections"][number];

const HOMEOWNER_HANDOFF_LINKS = [
  { label: "Texas property-tax guide", href: "https://texasdefined.com/learn/property-taxes" },
  { label: "Property-tax estimate and comparison", href: "https://texasdefined.com/decide/property-taxes" },
  { label: "Texas homestead exemption guide", href: "https://texasdefined.com/do/homestead-exemption" },
  { label: "Texas property-tax protest guide", href: "https://texasdefined.com/do/property-tax-protest" },
] satisfies NonNullable<IssueGuide["toolLinks"]>;

export function applyPropertyTaxPolicyOwnershipPatch(guide: IssueGuide): IssueGuide {
  if (guide.slug !== "texas-property-tax-relief") return guide;

  return {
    ...guide,
    title: "Texas Property Tax Policy & Relief: Legislature, Rates and School Finance",
    dek: "How Texas lawmakers, constitutional rules, school-finance policy and local taxing authority shape property-tax relief. Practical homeowner tools and filing guidance live on TexasDefined.",
    quickAnswer: "Keep TX Red tracks Texas property-tax policy: legislation, constitutional amendments, school-finance changes, rate compression, appraisal-law changes and the implementation of state relief. Practical homeowner questions such as exemptions, appraisal protests, calculators, county offices and payment steps belong on TexasDefined; this guide explains the policy and government decisions behind them.",
    sections: [POLICY_OWNERSHIP_SECTION, ...guide.sections, {
      heading: "Test a school-tax compression claim",
      body: [
        "The June 18, 2026 TEA notice explains that Tier One compression changes how the state and local shares fund a district’s entitlement, rather than changing the overall entitlement itself. The August 27 final notice sets the district-specific maximum compressed rate for the 2026 tax year; it does not apply to open-enrollment charter schools.",
        "Compare the final maximum compressed rate with the district’s adopted M&O rate, its I&S rate and its Summary of Finances. A lower compressed rate is not the same as a decrease in total school funding or total homeowner tax liability. Follow the adopted rate and formula records before drawing a conclusion about a proposal."
      ],
    }],
    sources: [...guide.sources, {
      label: "TEA — June 18, 2026 Tier One tax compression guidance",
      url: "https://tea.texas.gov/taa-letters/tax-year-2026-maximum-compressed-tax-rates",
    }, {
      label: "Texas Comptroller — Property tax system basics",
      url: "https://comptroller.texas.gov/taxes/property-tax/basics.php",
    }],
    toolLinks: [
      ...(guide.toolLinks ?? []),
      { label: "Texas school finance and local/state funding shares", href: "/news/texas-school-finance-explained" },
      { label: "Texas tax collections and the income tax prohibition", href: "/news/why-texas-has-no-income-tax" },
      { label: "2026 school-tax burden evidence and TEA rates", href: "/news/isd-tax-burdens" },
      { label: "How Texas legislative fiscal notes work", href: "/texas-government/reference/texas-bill-fiscal-notes" },
      { label: "How to read a Texas bill before calling it law", href: "/texas-government/reference/how-to-read-a-texas-bill" },
      ...HOMEOWNER_HANDOFF_LINKS,
    ],
  };
}