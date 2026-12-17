import { createFileRoute, Link } from "@tanstack/react-router";
import { HUBS } from "@/data/hubs";
import { HubView } from "@/components/hub-view";
import { PillarRelationshipNav } from "@/components/pillar-relationship-nav";
import { buildSeo, collectionPageScripts } from "@/lib/seo";

const HUB = HUBS.find((h) => h.slug === "texas-economy")!;
const EMPTY_BILLS_SEARCH = { q: "", status: "", legislature: 0, chamber: "", billType: "", page: 1 } as const;
const TEXAS_ECONOMY_TITLE = "Texas Economy: Jobs, Taxes & Business Policy";
const TEXAS_ECONOMY_DESCRIPTION = "Coverage of Texas economic policy, energy regulation, jobs, state spending, taxes, and business conditions.";
const SECTIONS = [
  { title: "Energy & Oil", description: "Permian Basin, ERCOT, and state energy policy.", href: "/news/texas-energy-economy-overview" },
  { title: "Jobs & Employment", description: "Workforce policy, business conditions, and the Texas labor market.", href: "/texas-business" },
  { title: "Business Growth", description: "Corporate investment, regulation, startups, and Texas competitiveness.", href: "/texas-business" },
  { title: "Taxes & State Budget", description: "Tax policy, appropriations, public spending, and legislative proposals.", href: "/bills" },
];

export function texasEconomyHead() {
  const seo = buildSeo({
    title: TEXAS_ECONOMY_TITLE,
    description: TEXAS_ECONOMY_DESCRIPTION,
    path: "/texas-economy",
    type: "website",
    imageAlt: "Keep TX Red Texas economy coverage",
  });
  return { ...seo, scripts: collectionPageScripts({ url: seo.url, title: TEXAS_ECONOMY_TITLE, description: TEXAS_ECONOMY_DESCRIPTION, modifiedAt: "2026-12-17", sources: ["https://www.bls.gov/news.release/archives/laus_11202026.htm", "https://www.bls.gov/eag/eag.tx.htm", "https://www.bea.gov/data/gdp/gdp-state", "https://comptroller.texas.gov/transparency/revenue/watch/", "https://comptroller.texas.gov/transparency/reports/cash-report/2025/96-368.pdf"] }) };
}

const { scripts: economyStructuredData, ...economyMeta } = texasEconomyHead();

export const Route = createFileRoute("/texas-economy")({
  head: () => economyMeta,
  component: TexasEconomyPage,
});

function TexasEconomyPage() {
  return (
    <HubView hub={HUB} sections={SECTIONS}>
      <script id="economy-hub-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: economyStructuredData[0].children.replace(/</g, "\\u003c") }} />
      <section className="mt-10 max-w-3xl">
        <h2 className="font-display text-2xl tracking-tight mb-3">Inside Texas Economic Policy</h2>
        <div className="space-y-4 font-serif text-base text-foreground/90 leading-relaxed">
          <p>
            Keep TX Red follows the decisions in Austin that shape the state economy: taxes,
            appropriations, energy regulation, workforce policy, infrastructure, and the business
            climate. The focus is on government action and measurable public consequences rather
            than household relocation or personal-finance planning.
          </p>
          <p>
            Energy remains central to the state economy. Legislative decisions involving ERCOT,
            the Public Utility Commission, oil and gas production, transmission, and reliability can
            affect employers, local governments, and consumers across Texas.
          </p>
          <p>
            Tax and spending coverage centers on proposals before the Legislature, adopted budgets,
            agency implementation, and local-government authority. Follow the
            {" "}<Link to="/bills" search={EMPTY_BILLS_SEARCH} className="underline text-primary">Texas bills database</Link>{" "}
            and our <Link to="/texas-legislature" className="underline text-primary">Legislature coverage</Link>
            {" "}for the measures and votes behind those changes.
          </p>
        </div>
      </section>

      <section className="mt-10 rounded-xl border bg-muted/20 p-7 md:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Track state decisions</p>
        <h2 className="mt-2 font-display text-3xl">Taxes, spending, regulation, and growth</h2>
        <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">
          Review active legislation, state-government actions, and reporting on how public policy
          affects Texas employers, taxpayers, industries, and regional economies.
        </p>
        <div className="mt-5 flex flex-wrap gap-4">
          <Link to="/bills" search={EMPTY_BILLS_SEARCH} className="font-semibold text-primary hover:underline">Browse Texas bills</Link>
          <Link to="/texas-business" className="font-semibold text-primary hover:underline">Read Texas business coverage</Link>
        </div>
      </section>

<section className="mt-8 rounded-xl border bg-card p-5 md:p-7" aria-label="Texas economic data: which measure answers your question?"><h2 className="font-display text-2xl tracking-tight">Texas economic data: which measure answers your question?</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">Employment, economic output and government revenue measure different things. Labor-force estimates count people, payroll employment counts jobs, and GDP estimates production. Preliminary estimates may be revised. Compare matching periods, geography and seasonal adjustment; never describe an announced investment as realized employment.</p><p className="mt-3 text-sm leading-7 text-muted-foreground">To reproduce an October 2026 headline, open the <a href="https://www.bls.gov/news.release/archives/laus_11202026.htm" className="text-primary underline">November 20 BLS archive</a>, not today’s rolling dashboard. In Table 1, divide 700,347 unemployed residents by the civilian labor force of 15,964,867, then multiply by 100: about 4.3868%, published as 4.4%. The same release’s Table 3 shows 14,500,500 nonfarm payroll jobs (14,500.5 thousand). That jobs series counts positions, not the residents in the unemployment calculation. Neither the gap between the two series nor the number unemployed counts open jobs. All October figures here were seasonally adjusted and preliminary in that release. The <a href="https://comptroller.texas.gov/transparency/reports/cash-report/2025/96-368.pdf" className="text-primary underline">Comptroller’s fiscal 2025 Annual Cash Report</a> recorded about $49.1 billion in state sales taxes out of $84.2 billion in state tax collections. That annual fiscal measure is not statewide retail sales or GDP.</p><p className="mt-3 text-xs text-muted-foreground">Source-navigation and example update: <time dateTime="2026-12-17">December 17, 2026</time> (BLS, BEA and Comptroller data portals). Each data release has its own observation and revision dates; this is not a live economic estimate. See <a href="/editorial-standards" className="text-primary underline">our editorial standards</a> for methodology and corrections.</p><ul className="mt-4 space-y-2 text-sm"><li><a href="https://www.bls.gov/eag/eag.tx.htm" className="font-semibold text-primary underline underline-offset-4">Bureau of Labor Statistics — Texas economy</a> — State labor-force and payroll indicators.</li><li><a href="https://www.bea.gov/data/gdp/gdp-state" className="font-semibold text-primary underline underline-offset-4">Bureau of Economic Analysis — GDP by state</a> — Quarterly and annual production estimates, including revisions.</li><li><a href="https://comptroller.texas.gov/transparency/revenue/watch/" className="font-semibold text-primary underline underline-offset-4">Comptroller — Monthly State Revenue Watch</a> — Actual monthly cash collections rather than forecasts.</li><li><a href="/news/why-texas-has-no-income-tax" className="font-semibold text-primary underline underline-offset-4">Texas tax revenue framework</a> — Distinguish state tax collections from local property taxes.</li><li><a href="/texas-government/comptroller" className="font-semibold text-primary underline underline-offset-4">Comptroller authority</a> — Understand revenue estimates and reporting responsibilities.</li></ul></section>
      <section className="mt-8 rounded-xl border bg-card p-5 md:p-7" aria-labelledby="regional-economic-evidence">
        <h2 id="regional-economic-evidence" className="font-display text-2xl tracking-tight">Regional investment and corporate filings</h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">A company changing its legal domicile is not the same as relocating an existing workplace, creating jobs, or completing new capital investment. Start with the relevant business filing or company announcement, then verify employment and expenditure claims separately against dated records.</p>
        <ul className="mt-4 space-y-2 text-sm">
          <li><Link to="/houston" className="font-semibold text-primary underline underline-offset-4">Houston and Harris County public records</Link> — Regional government, Port Commission decisions, budgets and business context.</li>
          <li><Link to="/news/$slug" params={{ slug: "live-2026-06-28-governor-abbott-announces-axiom-space-redomiciles-in-texas-gcfyg" }} className="font-semibold text-primary underline underline-offset-4">June 2026 Axiom Space legal-domicile case</Link> — A dated example of how corporate legal jurisdiction differs from physical operations.</li>
          <li><Link to="/texas-government/$entitySlug" params={{ entitySlug: "secretary-of-state" }} className="font-semibold text-primary underline underline-offset-4">Texas Secretary of State</Link> — Identify the office responsible for state business filings and official records.</li>
        </ul>
      </section>
      <PillarRelationshipNav pillarSlug="texas-economy-small-business" />
    </HubView>
  );
}
