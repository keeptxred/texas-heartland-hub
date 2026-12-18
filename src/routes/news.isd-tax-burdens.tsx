import { createFileRoute, Link } from "@tanstack/react-router";
import { AdSlot } from "@/components/ad-slot";
import { buildSeo, ORGANIZATION_ID, personJsonLd, SITE_URL, webPageJsonLd, WEBSITE_ID } from "@/lib/seo";
import { useEffect, useMemo, useState } from "react";
import { estimateSchoolTax, type SchoolTaxValueBasis } from "@/lib/school-tax-estimate";
import teaMcr2026 from "@/data/tea-2026-final-mcr.json";

const TEA_2025_MCR_URL = "https://tea.texas.gov/taa-letters/tax-year-2025-maximum-compressed-tax-rates";
const TEA_2026_MCR_URL = "https://tea.texas.gov/taa-letters/tax-year-2026-maximum-compressed-tax-rates";
const TEA_FINAL_2026_URL = "https://tea.texas.gov/taa-letters/final-maximum-compressed-tax-rates-mcr-and-adoption-tax-rate-tax-year-2026";
const TEA_FINAL_DISTRICT_PDF_URL = "https://tea.texas.gov/about-tea/state-funding/ty2026-final-mcrs.pdf";
const TEA_STATE_FUNDING_URL = "https://tea.texas.gov/about-tea/state-funding/state-funding";
const TEA_HISTORIC_RATES_URL = "https://tea.texas.gov/about-tea/state-funding/additional-finance-resources/school-district-property-values-and-tax-rates";
const COMPTROLLER_RATES_URL = "https://comptroller.texas.gov/taxes/property-tax/rates/index.php";
const COMPTROLLER_EXEMPTIONS_URL = "https://comptroller.texas.gov/taxes/property-tax/exemptions/";
const COMPTROLLER_LIMITATIONS_URL = "https://comptroller.texas.gov/taxes/property-tax/appraisal-tax-limitations.php";

const DALLAS_COUNTY_RATES_URL = "https://dallascounty.org/departments/tax/truth-taxation.php";
const DALLAS_ISD_RATES_URL = "https://www.dallasisd.org/about/public-information-portal";

const SCHOOL_TAX_PATH = "/news/isd-tax-burdens";
const SCHOOL_TAX_HEADLINE = "Texas School Property Taxes in 2026: Official District Compression Rates and Homeowner Calculator";
const SCHOOL_TAX_DESCRIPTION = "Review official 2026 district compression rates, distinguish them from adopted total tax rates, and estimate a school property-tax bill.";
const SCHOOL_TAX_RESEARCH_DATE = "2026-11-15";
const SCHOOL_TAX_CALCULATOR_DATE = "2026-12-16";
const SCHOOL_TAX_MODIFIED_DATE = "2026-12-17";
const SCHOOL_TAX_BREADCRUMBS = [
  { name: "Home", item: `${SITE_URL}/` },
  { name: "Newsroom", item: `${SITE_URL}/news` },
  { name: "School property taxes", item: `${SITE_URL}${SCHOOL_TAX_PATH}` },
] as const;

export function schoolTaxArticleHead() {
  const seo = buildSeo({
    title: "Texas School Tax Rates 2026: District MCR Lookup",
    description: SCHOOL_TAX_DESCRIPTION,
    path: SCHOOL_TAX_PATH,
    type: "article",
    modifiedTime: SCHOOL_TAX_MODIFIED_DATE,
    section: "Tax & Spending",
    author: "Data Desk",
    noindex: false,
  });
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${seo.url}#article`,
    url: seo.url,
    headline: SCHOOL_TAX_HEADLINE,
    description: SCHOOL_TAX_DESCRIPTION,
    dateModified: SCHOOL_TAX_MODIFIED_DATE,
    author: personJsonLd({ name: "Data Desk", url: `${SITE_URL}/authors/data-desk` }),
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": WEBSITE_ID },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${seo.url}#webpage` },
    articleSection: "Tax & Spending",
    inLanguage: "en-US",
    citation: [TEA_2025_MCR_URL, TEA_2026_MCR_URL, TEA_FINAL_2026_URL, TEA_FINAL_DISTRICT_PDF_URL, TEA_STATE_FUNDING_URL,
      TEA_HISTORIC_RATES_URL, COMPTROLLER_RATES_URL, COMPTROLLER_EXEMPTIONS_URL, COMPTROLLER_LIMITATIONS_URL, DALLAS_COUNTY_RATES_URL, DALLAS_ISD_RATES_URL],
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: SCHOOL_TAX_BREADCRUMBS.map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
  };
  return {
    meta: seo.meta,
    links: seo.links,
    scripts: [article, breadcrumb, webPageJsonLd({
      name: SCHOOL_TAX_HEADLINE,
      description: SCHOOL_TAX_DESCRIPTION,
      path: SCHOOL_TAX_PATH,
      dateModified: SCHOOL_TAX_MODIFIED_DATE,
    })].map((schema) => ({ type: "application/ld+json", children: JSON.stringify(schema) })),
  };
}

export const Route = createFileRoute("/news/isd-tax-burdens")({
  head: schoolTaxArticleHead,
  component: SchoolTaxRatesArticle,
});

function SchoolTaxRatesArticle() {
  // Do not accept native input before the client handlers own these controls.
  const [toolsReady, setToolsReady] = useState(false);
  useEffect(() => setToolsReady(true), []);
  const [districtQuery, setDistrictQuery] = useState("");
  const matchingDistricts = useMemo(() => {
    const query = districtQuery.trim().toLowerCase();
    return teaMcr2026.districts.filter((district) => !query || district.name.toLowerCase().includes(query) || district.id.includes(query));
  }, [districtQuery]);
  const [valueBasis, setValueBasis] = useState<SchoolTaxValueBasis>("appraised");
  const [certifiedValue, setCertifiedValue] = useState("210000");
  const [homeValue, setHomeValue] = useState("350000");
  const [exemption, setExemption] = useState("140000");
  const [maintenanceRate, setMaintenanceRate] = useState("0.7254");
  const [debtRate, setDebtRate] = useState("0.20");
  const estimate = useMemo(() => estimateSchoolTax(valueBasis, valueBasis === "taxable" ? certifiedValue : homeValue, exemption, maintenanceRate, debtRate), [valueBasis, certifiedValue, homeValue, exemption, maintenanceRate, debtRate]);
  const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-6">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/news" className="hover:text-primary">Newsroom</Link>
        <span className="mx-2">/</span>
        <span aria-current="page" className="text-primary">School property taxes</span>
      </nav>

      <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-primary">★ Tax &amp; Spending</span>
      <h1 className="font-display text-4xl md:text-6xl tracking-tight leading-[1.05] mt-2">
        {SCHOOL_TAX_HEADLINE}
      </h1>
      <p className="mt-4 text-lg md:text-xl text-muted-foreground leading-snug font-serif italic">
        Texas has set the 2026 school-tax compression framework. TEA published final district-specific 2026 maximum compressed rates on August 27. These Tier One limits are not adopted total school-tax rates.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground border-y border-border py-3">
        <Link to="/authors/$slug" params={{ slug: "data-desk" }} className="font-semibold text-foreground hover:underline">By Keep TX Red Data Desk</Link>
        <span>•</span>
        <span>Research expanded <time dateTime={SCHOOL_TAX_RESEARCH_DATE}>November 15, 2026</time>; calculator updated <time dateTime={SCHOOL_TAX_CALCULATOR_DATE}>December 16, 2026</time>; Dallas comparison added <time dateTime={SCHOOL_TAX_MODIFIED_DATE}>December 17, 2026</time></span>
        <span>•</span>
        <span>Tax &amp; Spending</span>
      </div>

      <p className="mt-5 text-sm bg-accent/10 border-l-4 border-accent px-4 py-3 italic text-foreground/80">
        <strong className="not-italic font-semibold text-accent uppercase tracking-wider text-[10px] block mb-1">2026 status</strong>
        TEA released final district-by-district 2026 maximum compressed tax rates on August 27, superseding the August 5 preliminary list. These Tier One limits are not adopted total M&O-plus-debt tax rates.
      </p>

      <div className="prose prose-neutral max-w-none mt-8">
        <p className="font-serif text-lg leading-relaxed text-foreground">
          Texas school property taxes are levied by school districts, not counties. A county can contain several districts, and a district can cross county lines. That is why the old county-based ranking on this page has been retired. The cleaner 2026 comparison is district-level and should distinguish the Tier One maximum compressed rate, enrichment pennies, debt-service tax rate, exemptions, and the final adopted total rate.
        </p>

        <AdSlot placement="top" />

        <section className="mt-10">
          <h2 className="font-display text-2xl md:text-3xl tracking-tight mb-4 border-b border-border pb-2">The official 2026 school-tax numbers</h2>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>2026 metric</th>
                  <th>Official rate</th>
                  <th>What it means</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Statewide Tier One compression rate</td>
                  <td><strong>$0.6254</strong></td>
                  <td>State-calculated maximum compressed Tier One rate per $100 of taxable value before local compression.</td>
                </tr>
                <tr>
                  <td>Local-compression floor</td>
                  <td><strong>$0.5628</strong></td>
                  <td>No district's MCR may fall below 90% of the statewide maximum compression rate.</td>
                </tr>
                <tr>
                  <td>Possible 2026 MCR range</td>
                  <td><strong>$0.5628–$0.6254</strong></td>
                  <td>A district's approved Tier One MCR will fall in this range depending on local property-value growth.</td>
                </tr>
                <tr>
                  <td>Maximum M&amp;O rate for most districts</td>
                  <td><strong>$0.7954</strong></td>
                  <td>The $0.6254 statewide MCR plus up to 17 Tier Two enrichment pennies; locally compressed districts have a lower maximum. TEA identifies certain specially authorized Harris County districts as exceptions.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground mt-3">All rates are per $100 of taxable property value.</p>
        </section>

        <section className="mt-10" aria-labelledby="homeowner-calculator">
          <h2 id="homeowner-calculator" className="font-display text-2xl md:text-3xl tracking-tight mb-4 border-b border-border pb-2">Estimate your school property-tax bill</h2>
          <p>This is an illustrative calculator, not a quote or a district tax lookup. Choose either your appraised value before exemptions or your certified school-taxable value after exemptions. Enter your district's <strong>adopted</strong> M&amp;O and I&amp;S rates per $100 of taxable value. The starting example rates are hypothetical, not attributed to any district. The $140,000 starting exemption is the 2026 general school-district residence-homestead exemption for an eligible owner, <a href={COMPTROLLER_EXEMPTIONS_URL} target="_blank" rel="noreferrer">confirmed by the Texas Comptroller</a>; change it if your exemption eligibility differs. If you already have the certified school-taxable value, use the second option to avoid deducting exemptions twice.</p>
          {!toolsReady && <p id="school-calculator-startup" className="mt-3 text-sm text-muted-foreground">Changing the calculator inputs requires JavaScript. The example below is available without it.</p>}
          <fieldset className="my-5 space-y-2" disabled={!toolsReady} aria-describedby={toolsReady ? undefined : "school-calculator-startup"}><legend className="font-semibold">Which property value are you entering?</legend>
            <label className="flex items-center gap-2"><input type="radio" name="school-value-basis" checked={valueBasis === "appraised"} onChange={() => setValueBasis("appraised")} /> Appraised value before exemptions</label>
            <label className="flex items-center gap-2"><input type="radio" name="school-value-basis" checked={valueBasis === "taxable"} onChange={() => setValueBasis("taxable")} /> Certified school-taxable value after exemptions</label>
          </fieldset>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-5">
            {([
              ...(valueBasis === "appraised" ? [
                ["Appraised value before exemptions ($)", homeValue, setHomeValue],
                ["Applicable school exemptions ($)", exemption, setExemption],
              ] as const : [["Certified school-taxable value ($)", certifiedValue, setCertifiedValue]] as const),
              ["Adopted M&O rate per $100", maintenanceRate, setMaintenanceRate],
              ["Adopted I&S rate per $100", debtRate, setDebtRate],
            ] as const).map(([label, value, setter]) => (
              <label key={label} className="block text-sm font-medium">{label}
                <input className="mt-1 block w-full rounded border border-border bg-background p-2 text-foreground" type="number" min="0" step="any" disabled={!toolsReady} aria-describedby={toolsReady ? undefined : "school-calculator-startup"} value={value} onChange={(e) => setter(e.target.value)} />
              </label>
            ))}
          </div>
          {estimate ? <div aria-live="polite" className="rounded border border-border p-4">
            <p>Estimated taxable value: <strong>{money(estimate.taxable)}</strong></p>
            <p>M&amp;O estimate: <strong>{money(estimate.moTax)}</strong></p>
            <p>I&amp;S estimate: <strong>{money(estimate.debtTax)}</strong></p>
            <p className="text-lg">Estimated annual school tax: <strong>{money(estimate.total)}</strong></p>
          </div> : <p role="alert">Enter nonnegative values and plausible rates (no more than $5 per $100).</p>}
          <p className="text-sm text-muted-foreground mt-3">Formula: school-taxable value × (adopted M&amp;O + adopted I&amp;S rate) ÷ 100. In appraised-value mode, taxable value is max(0, appraised value − applicable exemptions). In certified-value mode, no further exemption is deducted. This simplified formula does not implement the <a href={COMPTROLLER_LIMITATIONS_URL} target="_blank" rel="noreferrer">Texas appraisal cap or age/disability school-tax ceiling</a>; use certified-value mode if appraisal limitations are already reflected in the school-taxable value. A tax ceiling limits tax due, not property value; neither mode computes that ceiling. Actual tax bills can differ due to appraisal caps, special exemptions, separate taxable values, tax ceilings and other adjustments. Confirm your taxable value and rates with your appraisal district and school district.</p>
        </section>

        <section className="mt-10" aria-labelledby="rate-comparison">
          <h2 id="rate-comparison" className="font-display text-2xl md:text-3xl tracking-tight mb-4 border-b border-border pb-2">What changed in the statewide framework?</h2>
          <div className="overflow-x-auto"><table><thead><tr><th>Metric, per $100 taxable value</th><th>2025</th><th>2026</th><th>Difference</th></tr></thead><tbody>
            <tr><td>State Tier One MCR ceiling</td><td>$0.6322</td><td>$0.6254</td><td>−$0.0068</td></tr>
            <tr><td>90% local-compression floor</td><td>$0.5689</td><td>$0.5628</td><td>−$0.0061</td></tr>
            <tr><td>Maximum M&amp;O for most districts</td><td>$0.8022</td><td>$0.7954</td><td>−$0.0068</td></tr>
          </tbody></table></div>
          <p>Compare the <a href={TEA_2025_MCR_URL} target="_blank" rel="noreferrer">June 12, 2025 TEA notice</a> and the <a href={TEA_2026_MCR_URL} target="_blank" rel="noreferrer">June 18, 2026 TEA notice</a> for the official statewide limits. The statewide Tier One ceiling decreased by about <strong>1.08%</strong> ($0.0068 ÷ $0.6322). For an illustrative $210,000 taxable value, a $0.0068 rate reduction would equal <strong>$14.28 per year</strong> if every other factor remained unchanged. This is a comparison of statutory ceilings, <strong>not</strong> a prediction of an individual homeowner's tax savings.</p>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl md:text-3xl tracking-tight mb-4 border-b border-border pb-2">What do verified 2026 district compression rates look like?</h2>
<h3 className="font-display text-xl mt-6 mb-3">Verified district examples from TEA's final 2026 file</h3><p>These are Tier One maximum compressed rates, not adopted total school-tax rates. This is a verified sample, not a statewide ranking. Consult <a href={TEA_FINAL_DISTRICT_PDF_URL} target="_blank" rel="noreferrer">TEA's final district MCR PDF</a> for the full list.</p><div className="overflow-x-auto"><table><thead><tr><th>District (TEA ID)</th><th>2026 Tier One MCR</th></tr></thead><tbody>{["101902", "101903", "227901", "084910", "170902", "101907", "057905", "079907", "220905", "043905"].map((id) => {
            const district = teaMcr2026.districts.find((row) => row.id === id);
            if (!district) return null;
            return <tr key={id}><td>{district.name} ({district.id})</td><td>${Number(district.mcr).toFixed(4)}</td></tr>;
          })}</tbody></table></div><p className="text-sm text-muted-foreground">Source: TEA August 27, 2026 final district MCR PDF, pages 1, 5, 6 and 8. District numbers distinguish similar names.</p>
          <div className="mt-8 rounded border border-border p-4" aria-labelledby="district-mcr-finder">
            <h3 id="district-mcr-finder" className="font-display text-xl mb-2">Find your school district's 2026 Tier One MCR</h3>
            <p className="text-sm mb-3">Search all {teaMcr2026.districtCount.toLocaleString("en-US")} districts in TEA's final August 27, 2026 list by district name or six-digit TEA ID. These are <strong>maximum compressed Tier One rates only</strong>, not adopted total school property-tax rates or household bills.</p>
            <label htmlFor="school-mcr-search" className="block text-sm font-semibold mb-1">District name or TEA ID</label>
            {!toolsReady && <p id="school-district-startup" className="mt-2 text-sm text-muted-foreground">Filtering requires JavaScript. The full district table is available below.</p>}
            <input id="school-mcr-search" type="search" disabled={!toolsReady} aria-describedby={toolsReady ? undefined : "school-district-startup"} value={districtQuery} onChange={(event) => setDistrictQuery(event.target.value)} placeholder="Example: Frisco or 043905" className="w-full rounded border border-border bg-background px-3 py-2 text-foreground" />
            <p aria-live="polite" className="text-sm text-muted-foreground my-3">{matchingDistricts.length.toLocaleString("en-US")} matching districts. Showing the first {Math.min(30, matchingDistricts.length)}; narrow your search to see more.</p>
            <div className="max-h-96 overflow-auto">
              <table><thead><tr><th scope="col">District</th><th scope="col">TEA ID</th><th scope="col">Tier One MCR per $100</th></tr></thead>
                <tbody>{matchingDistricts.slice(0, 30).map((district) => <tr key={district.id}><td>{district.name}</td><td>{district.id}</td><td>${Number(district.mcr).toFixed(4)}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground mt-3">Source: <a href={TEA_FINAL_DISTRICT_PDF_URL} target="_blank" rel="noreferrer">Texas Education Agency, final 2026 MCRs</a>. Rates are not adopted M&amp;O or I&amp;S rates. District IDs distinguish identically named districts.</p>
          </div>
          <p>TEA finalized the district-specific 2026 MCR list on August 27, following the Local Property Value Survey and appeals. The final file under District &amp; Charter Planning Tools on TEA's State Funding page supersedes the August 5 preliminary rates.</p>
          <p>A ranking of actual 2026 school-tax burdens requires comparable adopted total rates, including maintenance-and-operations (M&amp;O) and interest-and-sinking (I&amp;S) debt rates. TEA says total M&amp;O figures in its Summary of Finances will be updated by February 2027 after Comptroller data arrive. Final MCRs alone cannot establish which districts have the highest total rates.</p>
          <p>The <strong>final 2026 district MCR file is published</strong>, but it is not a district-by-district adopted-tax-rate dataset. The searchable directory above reproduces the full final TEA MCR list after automated source validation; it is not a ranking of adopted total school-tax rates. For district-level Tier One ceilings, consult the <a href={TEA_FINAL_DISTRICT_PDF_URL} target="_blank" rel="noreferrer">final 2026 district MCR file (PDF)</a> for Tier One ceilings. A future adopted-rate ranking should identify M&amp;O, I&amp;S and total adopted rates separately using a complete 2026 dataset.</p>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl md:text-3xl tracking-tight mb-4 border-b border-border pb-2">Why the old county ranking was misleading</h2>
          <ul>
            <li><strong>Counties do not levy ISD taxes.</strong> School districts do.</li>
            <li><strong>District boundaries do not follow county lines.</strong> One county can have several ISDs with different rates.</li>
            <li><strong>M&amp;O is not the whole bill.</strong> Debt-service, or I&amp;S, rates can materially change the total.</li>
            <li><strong>Tax rate is not tax burden.</strong> Exemptions and taxable value determine what a homeowner actually pays.</li>
            <li><strong>Tax years must match.</strong> A 2026 article should not rank districts using 2025 adopted rates unless they are explicitly labeled as prior-year context.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl md:text-3xl tracking-tight mb-4 border-b border-border pb-2">How to check your actual school-tax bill</h2>
          <ol>
            <li><strong>Identify the school district on your tax statement.</strong> Do not assume it matches the county or city where your home is located. Use the six-digit TEA ID when district names are similar.</li>
            <li><strong>Check your property's school-taxable value.</strong> Your appraisal district's certified taxable value may differ from a market-value estimate after applicable exemptions and appraisal limitations.</li>
            <li><strong>Find the district's adopted rates for the same tax year.</strong> Obtain the adopted M&amp;O and I&amp;S rates from the school district or the taxing authority; add them for the total school rate. The TEA MCR finder above supplies neither adopted component.</li>
            <li><strong>Calculate and reconcile.</strong> Multiply school-taxable value by the adopted total rate and divide by 100, then compare the result with the school-district portion of your bill. Ask the appraisal district or tax office about any difference before drawing conclusions from a statewide comparison.</li>
          </ol>
          <p className="text-sm text-muted-foreground">The 2025–2026 statewide ceiling comparison above cannot establish whether your district's adopted rate or your own bill increased or decreased.</p>
        </section>

        <section className="mt-10" aria-labelledby="district-analysis">
          <h2 id="district-analysis" className="font-display text-2xl md:text-3xl tracking-tight mb-4 border-b border-border pb-2">What the 2026 district differences actually mean</h2>
          <p>TEA's 2026 statewide maximum compressed rate is $0.6254 per $100 of taxable value. Local property-value growth can produce a lower district Tier One MCR, subject to a $0.5628 floor. That is a <strong>$0.0626 spread per $100</strong> between the statewide ceiling and the floor—not a comparison of adopted total rates, and not proof that one district's homeowners pay less than another's. The state calculates compression from property-value growth and prior-year MCRs, while enrichment and debt service are separate decisions.</p>
          <div className="overflow-x-auto"><table><thead><tr><th>Illustrative Tier One rate</th><th>On $210,000 taxable value</th><th>What is excluded</th></tr></thead><tbody>
            <tr><td>$0.6254 statewide ceiling</td><td>$1,313.34</td><td>Enrichment, I&amp;S debt, and exemptions already reflected in taxable value</td></tr>
            <tr><td>$0.5628 local-compression floor</td><td>$1,181.88</td><td>Enrichment, I&amp;S debt, and exemptions already reflected in taxable value</td></tr>
            <tr><td>Difference in Tier One component</td><td>$131.46</td><td>Not an actual tax-bill saving or an observed district comparison</td></tr>
          </tbody></table></div>
          <p className="text-sm text-muted-foreground">Original calculation: rate × $210,000 ÷ 100. This isolates only the Tier One component and holds taxable value constant. It does not account for enrichment, debt rates, local exemptions, or different property values. Source: <a href={TEA_2026_MCR_URL} target="_blank" rel="noreferrer">TEA's 2026 compression methodology</a>.</p>
          <h3 className="font-display text-xl mt-7 mb-3">Why a lower MCR does not automatically mean a lower school-tax bill</h3>
          <p>A district's adopted M&amp;O rate may include Tier Two enrichment pennies above its compressed Tier One component. TEA describes up to eight golden and nine copper enrichment pennies; voter approval requirements depend on the number and prior authorization. A separate I&amp;S rate funds debt service. Two districts with different MCRs can therefore adopt different total rates, and two homes with the same adopted rate can owe different amounts because their school-taxable values differ.</p>
          <p>For example, a $350,000 home qualifying for the general $140,000 school homestead exemption has $210,000 of school-taxable value <em>before any other applicable adjustments</em>. At a hypothetical adopted combined school rate of $0.9254 per $100, the simplified annual estimate is $1,943.34. That rate is an illustration, not a verified rate for any named district. Homeowners who qualify for an age-65 or disability tax ceiling should not use this illustration as their payable amount.</p>
          <section aria-labelledby="dallas-adopted-rate-example" className="mt-6 rounded-lg border border-border p-4">
            <h3 id="dallas-adopted-rate-example" className="font-display text-xl mb-3">Dallas ISD worked example: why the TEA rate alone gives the wrong bill</h3>
            <p>For tax year 2026, <a href={TEA_FINAL_DISTRICT_PDF_URL + "#page=6"} target="_blank" rel="noreferrer">TEA’s final list (page 6, district 057905)</a> shows a Tier One MCR of <strong>$0.5954</strong> per $100. The <a href={DALLAS_COUNTY_RATES_URL} target="_blank" rel="noreferrer">Dallas County tax office’s adopted-rate table</a> and the <a href={DALLAS_ISD_RATES_URL} target="_blank" rel="noreferrer">Dallas ISD tax-rate table</a> show adopted M&amp;O of <strong>$0.733700</strong> and debt service of <strong>$0.252035</strong>, totaling <strong>$0.985735</strong> per $100. Compare the Dallas ISD tax-year 2026 row in both records.</p>
            <p className="mt-2">At an illustrative <strong>$200,000 already school-taxable value</strong>, multiply each rate by 2,000 ($200,000 ÷ $100). Using the full adopted rate gives <strong>$1,971.47</strong> ($1,467.40 M&amp;O plus $504.07 debt). Using only the Tier One rate gives $1,190.80, an understatement of <strong>$780.67</strong> in this example. To reproduce the first result above, select the certified taxable-value option and enter $200,000 with both adopted rates.</p>
            <p className="mt-2">This shows the difference between two rate measures, not a year-over-year increase or an actual bill. It covers only the school district, does not subtract exemptions again, and does not apply a tax ceiling or include other taxing units.</p>
          </section>

          <h3 className="font-display text-xl mt-7 mb-3">Which government records should you compare?</h3>
          <ul>
            <li><strong>2026 final Tier One MCR:</strong> TEA's August 27 final list; searchable above. This measures compression, not the full adopted rate.</li>
            <li><strong>2026 adopted M&amp;O and I&amp;S:</strong> the school district's adopted tax-rate notice and the local tax office. Compare the two components for the <em>same</em> tax year.</li>
            <li><strong>2026 school-taxable value:</strong> the appraisal district's property record after applicable exemptions and appraisal limits. Use the value assigned to the school taxing unit.</li>
            <li><strong>Prior-year statewide comparisons:</strong> TEA's historical adopted-rate files, explicitly labeled through 2025, rather than presented as 2026 rates.</li>
          </ul>
          <p>The <a href={TEA_FINAL_2026_URL} target="_blank" rel="noreferrer">August 27 TEA final notice</a> states that total M&amp;O figures in the Summary of Finances are expected to be updated by February 2027, after Comptroller property-value and rate reporting. Until a complete comparable adopted-rate source is verified, this page intentionally does not publish a misleading statewide ranking of total 2026 school-tax burdens.</p>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl md:text-3xl tracking-tight mb-4 border-b border-border pb-2">Research methodology and corrections</h2>
          <p>Research by Keep TX Red Data Desk. We compare the TEA June 18, 2026 statewide compression framework with its August 27 final district determinations, keeping statutory Tier One MCRs separate from district-adopted M&amp;O and I&amp;S rates. The arithmetic examples above are original calculations using stated assumptions, not observed household bills.</p>
          <p>District-specific final MCRs are available through TEA's planning tools. TEA's historical adopted-rate spreadsheets currently cover through tax year 2025; we will not silently substitute them for 2026. TEA expects its 2026 total M&amp;O data to be updated by February 2027. Corrections should cite the official district, year, rate type and source document; we will update this page when a verified comparable dataset becomes available.</p>
          <p>Full source review: November 15, 2026. Calculator and exemption guidance revised December 16, 2026, after checking TEA’s June 18 methodology and the Comptroller’s exemption and tax-limitation guidance. Primary sources are linked below. Read our <Link to="/editorial-standards" className="text-primary hover:underline">editorial standards</Link> and <Link to="/contact" className="text-primary hover:underline">send a correction</Link> when a source changes. This page is an editorial explanation, not legal or tax advice.</p>
        </section>
        <section className="mt-10">
          <h2 className="font-display text-2xl md:text-3xl tracking-tight mb-4 border-b border-border pb-2">Official sources</h2>
          <ul>
            <li><a href={TEA_2025_MCR_URL} target="_blank" rel="noreferrer">Texas Education Agency — Tax Year 2025 Maximum Compressed Tax Rates</a></li>
            <li><a href={TEA_2026_MCR_URL} target="_blank" rel="noreferrer">Texas Education Agency — Tax Year 2026 Maximum Compressed Tax Rates</a></li>
            <li><a href={TEA_FINAL_2026_URL} target="_blank" rel="noreferrer">Texas Education Agency — Final 2026 MCR Determinations (August 27, 2026)</a></li>
            <li><a href={TEA_FINAL_DISTRICT_PDF_URL} target="_blank" rel="noreferrer">TEA — Final 2026 District MCRs (official PDF)</a></li>
            <li><a href={TEA_STATE_FUNDING_URL} target="_blank" rel="noreferrer">Texas Education Agency — State Funding / District &amp; Charter Planning Tools</a></li>
            <li><a href={TEA_HISTORIC_RATES_URL} target="_blank" rel="noreferrer">TEA — School District Property Values and Adopted Tax Rates (historical through 2025)</a></li>
            <li><a href={DALLAS_COUNTY_RATES_URL} target="_blank" rel="noreferrer">Dallas County Tax Office — 2026 Dallas ISD adopted rates</a></li>
            <li><a href={DALLAS_ISD_RATES_URL} target="_blank" rel="noreferrer">Dallas ISD — 2026 tax-rate table</a></li>
            <li><a href={COMPTROLLER_RATES_URL} target="_blank" rel="noreferrer">Texas Comptroller — Tax Rates and Levies</a></li>
            <li><a href={COMPTROLLER_EXEMPTIONS_URL} target="_blank" rel="noreferrer">Texas Comptroller — School Residence Homestead Exemptions</a></li>
            <li><a href={COMPTROLLER_LIMITATIONS_URL} target="_blank" rel="noreferrer">Texas Comptroller — Appraisal and School-Tax Limitations</a></li>
          </ul>
        </section>
      </div>

      <div className="mt-12 border-t border-border pt-6 flex flex-wrap gap-4 text-sm">
        <Link to="/texas-business" search={{ topic: "taxation" }} className="text-primary hover:underline">More Texas tax coverage →</Link>
        <Link to="/news" className="text-primary hover:underline">Browse the newsroom →</Link>
      </div>
    </article>
  );
}
