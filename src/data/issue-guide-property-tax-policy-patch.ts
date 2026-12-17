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
    reviewedAt: "2026-12-17",
    title: "Texas Property Tax Policy & Relief: Legislature, Rates and School Finance",
    dek: "How Texas lawmakers, constitutional rules, school-finance policy and local taxing authority shape property-tax relief. Practical homeowner tools and filing guidance live on TexasDefined.",
    quickAnswer: "Keep TX Red tracks Texas property-tax policy: legislation, constitutional amendments, school-finance changes, rate compression, appraisal-law changes and the implementation of state relief. Practical homeowner questions such as exemptions, appraisal protests, calculators, county offices and payment steps belong on TexasDefined; this guide explains the policy and government decisions behind them.",
    sections: [POLICY_OWNERSHIP_SECTION, ...guide.sections, {
      heading: "Test a school-tax compression claim",
      body: [
        "The June 18, 2026 TEA notice explains that Tier One compression changes how the state and local shares fund a district’s entitlement, rather than changing the overall entitlement itself. The August 27 final notice sets the district-specific maximum compressed rate for the 2026 tax year; it does not apply to open-enrollment charter schools.",
        "Compare the final maximum compressed rate with the district’s adopted M&O rate, its I&S rate and its Summary of Finances. A lower compressed rate is not the same as a decrease in total school funding or total homeowner tax liability. Follow the adopted rate and formula records before drawing a conclusion about a proposal."
      ],
    }, {
      heading: "Proposition 9 changed a business property tax base, not the rate",
      body: [
        "Voters approved Proposition 9 in November 2025. HJR 1 provided the constitutional authority; enacted HB 9 set the implementation and was contingent on that vote. Beginning January 1, 2026, Tax Code §11.145 generally exempts up to $125,000 of qualifying income-producing tangible personal property under its location and ownership rules.",
        "To see what changed, assume one unrelated business owns $150,000 of qualifying appraised equipment at one location it owns within one taxing unit, does not lease out the property, and has no additional exemptions or special treatment. For that unit, $150,000 minus $125,000 leaves $25,000 subject to that unit’s rate. The $125,000 is a reduction in the base, not the amount of tax saved; neither the rate nor the full bill was calculated.",
        "That illustration does not apply to a home or the land and building themselves. The statute has different rules for leased property, property at a location not owned or leased by the owner, and certain related business entities. This is a policy example, not filing, eligibility, or tax advice.",
      ],
    }],
    sources: [...guide.sources, {
      label: "Texas Legislature — enacted HB 9 and conditional effective date",
      url: "https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00009F.HTM",
    }, {
      label: "Texas Legislature — HJR 1 / Proposition 9 authorization",
      url: "https://capitol.texas.gov/tlodocs/89R/billtext/html/HJ00001F.HTM",
    }, {
      label: "Legislative Reference Library — November 2025 amendment results",
      url: "https://lrl.texas.gov/legis/constamends/results.cfm?electionDate=2025-11-04",
    }, {
      label: "Texas Tax Code §11.145 — business personal property exemption",
      url: "https://tcss.legis.texas.gov/resources/TX/htm/TX.11.htm#11.145",
    }, {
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