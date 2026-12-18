import { publicElectionReference } from "@/lib/public-election-reference";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Gavel, Landmark, Scale } from "lucide-react";
import { StatewideOfficePowersComparison } from "@/components/government/StatewideOfficePowersComparison";
import { getSearchRecoveryAuthorityDirectory } from "@/lib/search-recovery-authority.functions";
import { getGovernmentHistoryDirectory } from "@/lib/government-history-route.functions";
import { GOVERNMENT_ENTITIES, governmentHubJsonLd, governmentPath } from "@/lib/texas-government";
import { buildSeo } from "@/lib/seo";

const JUDICIAL_RECORDS_SOURCE = "https://www.txcourts.gov/about-texas-courts/frequently-asked-questions/";
const TITLE = "Texas Government: Offices, Powers & Elections";
const DESCRIPTION = "Explore Texas government offices, legislative institutions, highest courts, county authority and municipal government, including powers, limits, elections and history.";

export function governmentHubStructuredData() {
  return JSON.stringify(governmentHubJsonLd()).replace(/</g, "\\u003c");
}

export function texasGovernmentHead() {
  const seo = buildSeo({
    title: TITLE,
    description: DESCRIPTION,
    path: "/texas-government",
    type: "website",
    imageAlt: "Keep TX Red Texas government offices, powers, and elections",
  });

  return {
    meta: seo.meta,
    links: seo.links,
  };
}

export const Route = createFileRoute("/texas-government/")({
  loader: async () => {
    const [history, references] = await Promise.all([
      getGovernmentHistoryDirectory(),
      getSearchRecoveryAuthorityDirectory(),
    ]);
    return { ...history, references };
  },
  head: texasGovernmentHead,
  component: TexasGovernmentHub,
});

const groups = [
  { branch: "Executive", title: "Executive offices and statewide boards", description: "Constitutional officers, independently elected regulators and statewide policymaking boards.", icon: Building2 },
  { branch: "Legislative", title: "Texas legislative institutions", description: "The Legislature, its two chambers and the presiding officers who organize their work.", icon: Landmark },
  { branch: "Judicial", title: "Texas highest courts", description: "The separate courts of last resort for civil and criminal cases.", icon: Scale },
] as const;

function TexasGovernmentHub() {
  const { state, local, municipal, references } = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script id="government-hub-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: governmentHubStructuredData() }} />
      <nav className="mb-5 text-sm text-muted-foreground" aria-label="Breadcrumb"><Link to="/">Home</Link> / Texas Government</nav>
      <header className="rounded-2xl border bg-card p-6 md:p-10">
        <div className="flex items-center gap-3 text-primary"><Landmark className="h-7 w-7"/><span className="text-sm font-bold uppercase tracking-[0.18em]">Texas government authority guides</span></div>
        <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-tight md:text-6xl">Texas Government: Offices, Leaders, Powers and Elections</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">Understand who runs Texas government, what the constitution allows each institution to do, what limits apply, how leaders are selected, and how state, county and municipal offices connect to laws, elections and public accountability.</p>
        <div className="mt-6 flex flex-wrap gap-3"><a href="/laws" className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Read the Texas Constitution</a><a href={publicElectionReference().href} className="rounded-md border px-4 py-2 text-sm font-bold hover:border-primary">{publicElectionReference().label}</a><a href="/bills" className="rounded-md border px-4 py-2 text-sm font-bold hover:border-primary">Track Texas bills</a><a href="/texas-government/agencies" className="rounded-md border px-4 py-2 text-sm font-bold hover:border-primary">State agency directory</a></div>
      </header>

      <section className="mt-10 rounded-2xl border border-primary/25 bg-primary/[0.04] p-6 md:p-8" aria-labelledby="public-record-research-guides">
        <div className="max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Primary-source authority set</p>
          <h2 id="public-record-research-guides" className="mt-2 text-3xl font-bold md:text-4xl">Texas public-record research guides</h2>
          <p className="mt-3 leading-7 text-muted-foreground">Eight deliberately limited reference pages explain how to verify Texas lobbying, campaign finance, bills, fiscal notes, the state budget, agency rules, party offices and gubernatorial vetoes. They are maintained as durable primary-source guides rather than automated news rewrites.</p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {references.map((guide) => (
            <a key={guide.slug} href={`/texas-government/reference/${guide.slug}`} className="rounded-xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{guide.eyebrow}</p>
              <h3 className="mt-2 text-lg font-bold text-primary">{guide.title}</h3>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{guide.dek}</p>
              <span className="mt-4 inline-flex text-sm font-bold text-primary">Open research guide →</span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="government-history-authority">
        <div className="max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">How Texas institutions got their power</p>
          <h2 id="government-history-authority" className="mt-2 text-3xl font-bold md:text-4xl">Texas government and judiciary history</h2>
          <p className="mt-3 leading-7 text-muted-foreground">Connect today's officeholders and court powers to the constitutional changes, legislative rules, elections and partisan transitions that produced them. These guides are built from Texas constitutional, legislative, archival and judicial sources.</p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {state.map((page) => (
            <a key={page.slug} href={`/texas-government/${page.slug}`} className="rounded-xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm">
              <h3 className="font-bold text-primary">{page.title}</h3>
              <p className="mt-2 line-clamp-4 text-sm leading-6 text-muted-foreground">{page.description}</p>
              <span className="mt-4 inline-flex text-sm font-bold text-primary">Read history guide →</span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-primary/25 bg-primary/[0.04] p-6 md:p-8" aria-labelledby="judicial-accountability-authority">
        <div className="max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Courts, selection and accountability</p>
          <h2 id="judicial-accountability-authority" className="mt-2 text-3xl font-bold md:text-4xl">How Texas courts are structured — and how judges are held accountable</h2>
          <p className="mt-3 leading-7 text-muted-foreground">Texas judicial power is split across trial courts, 15 Courts of Appeals and separate civil and criminal courts of last resort. Judges reach the bench through several election and appointment systems, while the State Commission on Judicial Conduct investigates misconduct and administers discipline. These guides keep court structure, judicial selection and judicial discipline separate so each process is described accurately.</p>
        </div>
        <div className="mt-5 rounded-xl border bg-card p-5" aria-labelledby="court-record-first">
          <h3 id="court-record-first" className="text-xl font-bold">Which office has the court record?</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Start with the court named on the document, not the highest court or the office quoted in a news story. Use the case number if it is available.</p>
          <dl className="mt-3 grid gap-4 text-sm leading-6 sm:grid-cols-3">
            <div><dt className="font-bold">County or district trial order</dt><dd>For a county-court order, start with the county clerk; for a district-court order, start with the district clerk in the county where the case was filed.</dd></div>
            <div><dt className="font-bold">Court of appeals opinion</dt><dd>Find the issuing appellate court on the first page. Start with that court for the opinion or its case records, not the county trial clerk.</dd></div>
            <div><dt className="font-bold">Municipal court docket</dt><dd>Start with the municipal court named on the notice. A statewide office is not a substitute for that local court's case records.</dd></div>
          </dl>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">These examples identify likely record custodians. They do not determine whether a record is public, which court can hear an appeal, or a filing deadline. The Office of Court Administration does not maintain individual case records.</p>
          <p className="mt-3 text-sm"><a href={JUDICIAL_RECORDS_SOURCE} className="font-semibold text-primary underline underline-offset-4">Texas Judicial Branch: where to obtain case records</a> · Example checked <time dateTime="2026-12-17">December 17, 2026</time>.</p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <a href="/texas-courts" className="rounded-xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm">
            <h3 className="font-bold text-primary">Texas courts authority hub</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">All 15 Courts of Appeals, the two high courts, appeal paths, court history and official court links.</p>
            <span className="mt-4 inline-flex text-sm font-bold text-primary">Explore Texas courts →</span>
          </a>
          <a href="/texas-government/judicial-selection-elections" className="rounded-xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm">
            <h3 className="font-bold text-primary">How Texas chooses judges</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Partisan elections, vacancy appointments, qualifications, court-by-court terms and reform history.</p>
            <span className="mt-4 inline-flex text-sm font-bold text-primary">Read judicial selection guide →</span>
          </a>
          <a href="/texas-government/state-commission-on-judicial-conduct" className="rounded-xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm">
            <h3 className="font-bold text-primary">State Commission on Judicial Conduct</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Who can be investigated, how complaints are filed, discipline, confidentiality, review rights and the 2025 reforms.</p>
            <span className="mt-4 inline-flex text-sm font-bold text-primary">Read judicial accountability guide →</span>
          </a>
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-primary/20 bg-primary/[0.03] p-6 md:p-8" aria-labelledby="county-government-authority">
        <div className="max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">County and precinct authority</p>
          <h2 id="county-government-authority" className="mt-2 text-3xl font-bold md:text-4xl">How Texas county government is divided</h2>
          <p className="mt-3 leading-7 text-muted-foreground">Texas counties do not operate under a mayor-style chain of command. These source-backed guides explain commissioners courts, county judges, commissioners, sheriffs, clerks, tax offices, justices of the peace and constables—and connect their constitutional history to the practical county-government explainer already on KeepTXRed.</p>
          <div className="mt-5 flex flex-wrap gap-3"><a href="/news/2026-08-13-how-texas-county-government-works" className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">How county government works</a><a href="/issues/texas-local-government-handbook" className="rounded-md border bg-card px-4 py-2 text-sm font-bold hover:border-primary">Local government handbook</a><a href="/county-elections" className="rounded-md border bg-card px-4 py-2 text-sm font-bold hover:border-primary">County elections</a></div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {local.map((page) => (
            <a key={page.slug} href={`/texas-government/${page.slug}`} className="rounded-xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm">
              <h3 className="font-bold text-primary">{page.title}</h3>
              <p className="mt-2 line-clamp-4 text-sm leading-6 text-muted-foreground">{page.description}</p>
              <span className="mt-4 inline-flex text-sm font-bold text-primary">Read local authority guide →</span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-primary/20 bg-primary/[0.03] p-6 md:p-8" aria-labelledby="municipal-government-authority">
        <div className="max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Cities, charters and local institutions</p>
          <h2 id="municipal-government-authority" className="mt-2 text-3xl font-bold md:text-4xl">How Texas municipal government gets and uses power</h2>
          <p className="mt-3 leading-7 text-muted-foreground">Texas cities operate under a different legal model from counties. These source-backed guides explain home-rule and general-law authority, mayors and councils, city managers, municipal courts, special districts, local elections and the taxes, budgets and debt that turn city policy into government action.</p>
          <div className="mt-5 flex flex-wrap gap-3"><a href="/issues/texas-local-government-handbook" className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Local government handbook</a><a href="/policy/local-preemption-regulatory-consistency" className="rounded-md border bg-card px-4 py-2 text-sm font-bold hover:border-primary">State-local preemption tracker</a><a href={publicElectionReference().href} className="rounded-md border bg-card px-4 py-2 text-sm font-bold hover:border-primary">{publicElectionReference().label}</a></div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {municipal.map((page) => (
            <a key={page.slug} href={`/texas-government/${page.slug}`} className="rounded-xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm">
              <h3 className="font-bold text-primary">{page.title}</h3>
              <p className="mt-2 line-clamp-4 text-sm leading-6 text-muted-foreground">{page.description}</p>
              <span className="mt-4 inline-flex text-sm font-bold text-primary">Read municipal authority guide →</span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-primary/25 bg-primary/[0.04] p-6 md:p-8" aria-labelledby="texas-child-support-government">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Texas families & government</p>
        <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 id="texas-child-support-government" className="text-2xl font-bold md:text-3xl">Texas child support connects the Family Code with the Attorney General's enforcement role.</h2>
            <p className="mt-3 max-w-4xl leading-7 text-muted-foreground">KeepTXRed's verified child-support guide explains the Chapter 154 guideline framework, net resources, deviations and multiple-household rules. The Texas Attorney General authority page explains the office that administers the state's child-support enforcement program.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link to="/guides/$slug" params={{ slug: "texas-child-support-guidelines-law" }} className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Texas child support guide</Link>
            <Link to="/texas-government/$entitySlug" params={{ entitySlug: "attorney-general" }} className="rounded-md border bg-card px-4 py-2 text-sm font-bold hover:border-primary">Texas Attorney General</Link>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-5 md:grid-cols-3" aria-label="Texas government branches">
        {groups.map(({ branch, title, description, icon: Icon }) => <div key={branch} className="rounded-xl border bg-card p-6"><Icon className="h-7 w-7 text-primary"/><h2 className="mt-4 text-xl font-bold">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p><p className="mt-4 text-sm font-semibold">{GOVERNMENT_ENTITIES.filter((entity) => entity.branch === branch).length} authority guides</p></div>)}
      </section>

      {groups.map(({ branch, title }) => {
        const entities = GOVERNMENT_ENTITIES.filter((entity) => entity.branch === branch);
        return <section key={branch} className="mt-12" aria-labelledby={`${branch.toLowerCase()}-heading`}><div className="flex items-center gap-3"><Gavel className="h-6 w-6 text-primary"/><h2 id={`${branch.toLowerCase()}-heading`} className="text-3xl font-bold">{title}</h2></div><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{entities.map((entity) => <a key={entity.slug} href={governmentPath(entity.slug)} className="group rounded-xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold uppercase tracking-wide">{entity.entityType}</span><span className="text-xs text-muted-foreground">{entity.currentOfficeholder}</span></div><h3 className="mt-4 text-xl font-bold group-hover:text-primary">{entity.name}</h3><p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{entity.overview}</p><span className="mt-4 inline-flex text-sm font-bold text-primary">View authority page →</span></a>)}</div></section>;
      })}

<section className="mt-8 rounded-xl border bg-card p-5 md:p-7" aria-label="Find the public body responsible for a decision"><h2 className="font-display text-2xl tracking-tight">Find the public body responsible for a decision</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">Identify the type of decision before contacting an office. A state agency may implement a statute, while a county or municipality may have separate local duties. Court decisions and appointments also have separate records. The directory describes institutions; time-sensitive officeholders should be confirmed with the linked official office.</p><ul className="mt-4 space-y-2 text-sm"><li><a href="https://statutes.capitol.texas.gov/" className="font-semibold text-primary underline underline-offset-4">Texas Constitution and statutes</a> — Controlling legal powers and limits.</li><li><a href="/texas-government/agencies" className="font-semibold text-primary underline underline-offset-4">Texas agency directory</a> — Regulatory and public-service responsibilities.</li><li><a href="/texas-government/agencies/texas-commission-environmental-quality" className="font-semibold text-primary underline underline-offset-4">Texas Commission on Environmental Quality (TCEQ)</a> — Identify state air, water and waste permitting responsibilities, environmental complaint procedures and enforcement records.</li><li><a href="/find-representative" className="font-semibold text-primary underline underline-offset-4">Find your representative</a> — Identify districts based on your address.</li><li><a href="/news/texas-open-meetings-public-info" className="font-semibold text-primary underline underline-offset-4">Texas public records guide</a> — Determine which body holds the record and how to request it.</li></ul></section>
      <StatewideOfficePowersComparison />

      <section className="mt-12 rounded-2xl border bg-muted/30 p-6 md:p-8"><h2 className="text-2xl font-bold">How Texas government power is divided</h2><div className="mt-5 grid gap-6 md:grid-cols-3"><div><h3 className="font-bold">Executive</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Texas divides executive authority among independently elected constitutional officers, appointed officials, boards and commissions rather than concentrating all power in the governor.</p></div><div><h3 className="font-bold">Legislative</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">The House and Senate must agree on legislation. The governor may sign or veto bills, while courts may review enacted laws.</p></div><div><h3 className="font-bold">Judicial and local</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Texas has separate highest courts for civil and criminal cases, while counties divide local authority among commissioners courts and independently elected county and precinct officers, and municipalities exercise city powers through statutory or home-rule structures.</p></div></div></section>
    </div>
  );
}
