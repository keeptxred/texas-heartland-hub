import { Link } from "@tanstack/react-router";
import type { PolicyTracker } from "@/data/policy-trackers";
import { POLITICAL_SEARCH_GUIDES } from "@/data/political-search-guides";
import { relatedIssueGuidesForTracker } from "@/lib/issue-policy-links";
import { isPoliticalReferenceIndexable } from "@/lib/political-reference-indexability";
import { buildSeo, SITE_URL } from "@/lib/seo";
import { texasDefinedPolicyHandoffFor } from "@/lib/texasdefined-policy-handoffs";

const POLICY_REVIEW_DAYS = 30;
const PERMANENT_HREF_ALIASES: Record<string, string> = {
  "/texas-case/secure-border": "/texas-case/secure-texas-border",
  "/texas-case/facts/secure-border": "/texas-case/facts/secure-texas-border",
  "/texas-case/gun-rights": "/texas-case/gun-rights-over-gun-control",
  "/texas-case/facts/gun-rights": "/texas-case/facts/gun-rights-over-gun-control",
  "/texas-case/protecting-unborn-life": "/texas-case/protect-unborn-life",
  "/texas-case/facts/protecting-unborn-life": "/texas-case/facts/protect-unborn-life",
  "/laws/texas-gun-laws-explained": "/news/texas-gun-laws-explained",
  "/laws/texas-property-tax-laws-explained": "/news/texas-property-tax-laws-explained",
  "/laws/texas-election-laws-explained": "/news/texas-election-laws-explained",
  "/laws/texas-new-laws-2026": "/news/texas-new-laws-2026",
  "/laws/texas-constitution": "/laws",
};

function canonicalPermanentHref(href: string) {
  return PERMANENT_HREF_ALIASES[href] ?? href;
}

function relatedGuides(tracker: PolicyTracker) {
  const keywords = tracker.keywords.map((keyword) => keyword.toLowerCase());
  return POLITICAL_SEARCH_GUIDES
    .filter(isPoliticalReferenceIndexable)
    .map((guide) => {
      const text = `${guide.searchQuery} ${guide.title} ${guide.dek} ${guide.quickAnswer}`.toLowerCase();
      const score = keywords.reduce((total, keyword) => total + (text.includes(keyword) ? (keyword.includes(" ") ? 3 : 1) : 0), 0);
      return { guide, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ guide }) => guide);
}

function policyIsStale(tracker: PolicyTracker) {
  const reviewed = new Date(`${tracker.updated}T23:59:59-05:00`).getTime();
  return Date.now() - reviewed > POLICY_REVIEW_DAYS * 86_400_000;
}

export function policyTrackerHead(tracker: PolicyTracker) {
  const path = `/policy/${tracker.slug}`;
  const published = tracker.slug === "border-security" ? "2026-08-20" : tracker.updated;
  const url = `${SITE_URL}${path}`;
  const seo = buildSeo({
    title: tracker.title,
    description: tracker.description,
    path,
    type: "article",
    publishedTime: `${published}T12:00:00-05:00`,
    modifiedTime: `${tracker.updated}T12:00:00-05:00`,
    section: "Texas Policy Trackers",
    author: "Keep TX Red Policy Desk",
  });
  return {
    meta: seo.meta,
    links: seo.links,
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          "@id": `${url}#article`,
          headline: tracker.title,
          description: tracker.description,
          datePublished: published,
          dateModified: tracker.updated,
          articleSection: "Texas Policy Trackers",
          mainEntityOfPage: { "@type": "WebPage", "@id": url },
          author: { "@type": "Organization", name: "Keep TX Red Policy Desk", url: `${SITE_URL}/about` },
          publisher: { "@type": "Organization", name: "Keep TX Red", url: SITE_URL },
          inLanguage: "en-US",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Texas Politics", item: `${SITE_URL}/texas-politics` },
            { "@type": "ListItem", position: 3, name: "Policy Trackers", item: `${SITE_URL}/policy` },
            { "@type": "ListItem", position: 4, name: tracker.shortTitle, item: url },
          ],
        }),
      },
    ],
  };
}

// The border tracker links each topic directly to its supporting record, not just the source directory.
const BORDER_CONTEXT_TOPICS = [
  { prefix: "Who controls what?", title: "State and federal responsibilities", sourceLabels: ["Texas Governor — Operation Lone Star program", "88th Legislature, fourth called session — SB 4 enrolled act, Chapters 5B and 51"] },
  { prefix: "SB 4's return-order", title: "SB 4: legal scope and court orders", sourceLabels: ["88th Legislature, fourth called session — SB 4 enrolled act, Chapters 5B and 51", "Fifth Circuit — April 24 en banc opinion, No. 24-50149, pp. 6–7", "Fifth Circuit — May 29 stay, No. 26-50418 (court-filed order)"] },
  { prefix: "SB 8 (89th", title: "SB 8: sheriff obligations and December 1 deadline", sourceLabels: ["89th Legislature — SB 8 enrolled act, sheriff agreements"] },
  { prefix: "SB 8 implementation", title: "Implementation and grant awards", sourceLabels: ["Texas Comptroller — SB 8 FY2026 grant awards", "Texas Comptroller — SB 8 grant eligibility and allowable costs", "Travis County Sheriff — November 19, 2026 agreement announcement"] },
  { prefix: "Measuring enforcement:", title: "Operation Lone Star: reported enforcement counts", sourceLabels: ["Governor — June 20, 2025 OLS cumulative enforcement report"] },
  { prefix: "The Texas Indigent Defense", title: "Pending criminal cases and defense costs", sourceLabels: ["Texas Indigent Defense Commission — 2028–29 LAR, printed p. 7"] },
  { prefix: "SB 4 implementation", title: "Arrests, legal disputes and evaluation limits", sourceLabels: ["Texas Tribune — December 10, 2026 DPS-records analysis of SB 4 arrests", "Texas Tribune — December 10 investigation of arrests during injunctions"] },
  { prefix: "Funding and accountability:", title: "State budget and federal reimbursement", sourceLabels: ["LBB — enacted 2026–27 GAA, Article IX, p. IX-42", "Texas leaders — signed December 4 reimbursement letter (Senate copy)"] },
  { prefix: "Border infrastructure", title: "Infrastructure and local costs", sourceLabels: ["Texas Facilities Commission — border barrier construction status", "Governor's Public Safety Office — FY2027 Operation Lone Star grant program"] },
  { prefix: "Recent regional comparison:", title: "October 2026 border-sector comparison", sourceLabels: ["USAFacts — CBP sector comparisons, October 2026", "U.S. Customs and Border Protection — Southwest Land Border Encounters"] },
  { prefix: "How to evaluate results:", title: "Interpreting and comparing outcomes", sourceLabels: ["U.S. Customs and Border Protection — Southwest Land Border Encounters", "LBB — Public Safety and Criminal Justice report directory"] },
];

function BorderContext({ tracker }: { tracker: PolicyTracker }) {
  return <div className="mt-5 space-y-6">{tracker.context.map(paragraph => {
    const topic = BORDER_CONTEXT_TOPICS.find(item => paragraph.startsWith(item.prefix));
    const sources = topic ? tracker.sources.filter(source => topic.sourceLabels.includes(source.label)) : [];
    return <div key={paragraph} className="space-y-2">
      {topic && <h3 className="font-display text-xl tracking-tight">{topic.title}</h3>}
      <p className="font-serif text-base leading-8 md:text-[17px]">{paragraph}</p>
      {sources.length > 0 && <p className="flex flex-wrap gap-x-3 gap-y-2 text-sm leading-6"><span className="font-semibold">Supporting records:</span>{sources.map(source => <a key={source.url} href={source.url} className="break-words text-primary underline underline-offset-4">{source.label}</a>)}</p>}
    </div>;
  })}</div>;
}

export function PolicyTrackerPage({ tracker }: { tracker: PolicyTracker }) {
  const guides = relatedGuides(tracker);
  const broaderIssueGuides = relatedIssueGuidesForTracker(tracker);
  const practicalCompanion = texasDefinedPolicyHandoffFor(tracker.slug);
  const stale = policyIsStale(tracker);
  const border = tracker.slug === "border-security";
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-6 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
        <Link to="/" className="hover:text-primary">Home</Link><span className="mx-2">/</span>
        <Link to="/texas-politics" className="hover:text-primary">Texas Politics</Link><span className="mx-2">/</span>
        <a href="/policy" className="hover:text-primary">Policy Trackers</a>
      </nav>

      <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-primary">Permanent Texas Policy Tracker</p>
      <h1 className="mt-3 font-display text-4xl leading-[1.03] tracking-tight md:text-6xl">{tracker.title}</h1>
      <p className="mt-5 font-serif text-lg italic leading-snug text-muted-foreground md:text-xl">{tracker.description}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 border-y py-3 text-xs text-muted-foreground">
        <a href="/about" className="font-semibold text-foreground underline">Keep TX Red Policy Desk</a><span>•</span>
        <span>Reviewed <time dateTime={tracker.updated}>{new Date(`${tracker.updated}T12:00:00-05:00`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</time></span>
      </div>

      {stale ? <aside className="mt-5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-6"><strong>Freshness notice:</strong> This tracker has passed KTR's {POLICY_REVIEW_DAYS}-day policy review window. Use the official sources below for the latest controlling law, agency action, or data while the Policy Desk refreshes the page.</aside> : null}

      {border ? <nav aria-label="On this page" className="mt-5 flex flex-wrap gap-3 text-sm">{[{ id: "current-status", label: "Current status" }, { id: "key-facts", label: "Policy timeline" }, { id: "policy-context", label: "Law and outcomes" }, { id: "watch-for", label: "Next developments" }, { id: "official-sources", label: "Sources" }].map(item => <a key={item.id} className="inline-flex min-h-11 items-center rounded-md border px-3 py-2 font-medium underline" href={`#${item.id}`}>{item.label}</a>)}</nav> : null}
      <section className="mt-8 border-l-4 border-primary bg-primary/5 p-6">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary">Quick answer</p>
        <p className="mt-3 text-base font-semibold leading-7">{tracker.quickAnswer}</p>
      </section>

      <section id="current-status" className="mt-7 scroll-mt-24 rounded-xl border bg-muted/20 p-6">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-muted-foreground">Current policy status</p>
        <p className="mt-2 text-sm leading-7">{tracker.currentStatus}</p>
      </section>

      <section id="key-facts" className="mt-10 scroll-mt-24">
        <h2 className="border-b pb-2 font-display text-3xl tracking-tight">{border ? "Policy and litigation timeline" : "Key facts"}</h2>
        <ul className="mt-5 space-y-3 text-base leading-7">
          {tracker.keyFacts.map((fact) => <li key={fact} className="flex gap-3"><span className="font-bold text-primary">•</span><span>{fact}</span></li>)}
        </ul>
      </section>

      <section id="policy-context" className="mt-11 scroll-mt-24">
        <h2 className="border-b pb-2 font-display text-3xl tracking-tight">{border ? "Authority, enforcement and measurable outcomes" : "How to read this issue"}</h2>
        {border ? <BorderContext tracker={tracker} /> : <div className="mt-5 space-y-5 font-serif text-base leading-8 md:text-[17px]">{tracker.context.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}
      </section>

      <section id="watch-for" className="mt-11 scroll-mt-24 rounded-xl border bg-card p-6">
        <h2 className="font-display text-2xl tracking-tight">What KTR is watching</h2>
        <ul className="mt-4 space-y-3 text-sm leading-6">{tracker.watchFor.map((item) => <li key={item} className="flex gap-3"><span className="font-bold text-primary">•</span><span>{item}</span></li>)}</ul>
      </section>

      <section id="official-sources" className="mt-12 scroll-mt-24 border-t pt-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-muted-foreground">Primary record</p>
        <h2 className="mt-2 font-display text-2xl tracking-tight">{border ? "Official records and supporting reporting" : "Official sources"}</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {tracker.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">{source.label}</a>{source.primary ? <span className="ml-2 rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Primary</span> : null}</li>)}
        </ul>
      </section>

      {practicalCompanion ? <section className="mt-10 rounded-xl border border-primary/30 bg-primary/5 p-6">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">TexasDefined practical companion</p>
        <h2 className="mt-2 font-display text-2xl tracking-tight">How this reaches everyday Texas life</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{practicalCompanion.description}</p>
        <a href={practicalCompanion.href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-lg border bg-background px-4 py-3 text-sm font-semibold text-primary hover:border-primary">{practicalCompanion.label} →</a>
      </section> : null}

      {broaderIssueGuides.length > 0 ? <section className="mt-10 rounded-xl border bg-primary/5 p-6">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">Broader evergreen context</p>
        <h2 className="mt-2 font-display text-2xl tracking-tight">Related Texas issue guides</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Use these guides for the durable legal, institutional and policy framework behind this narrower tracker.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {broaderIssueGuides.map((guide) => <a key={guide.slug} href={`/issues/${guide.slug}`} className="rounded-lg border bg-background p-4 text-sm font-semibold hover:border-primary hover:text-primary">{guide.title} →</a>)}
        </div>
      </section> : null}

      <section className="mt-10 rounded-xl border bg-card p-6">
        <h2 className="font-display text-2xl tracking-tight">Permanent KTR context</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {tracker.related.map((item) => {
            const href = canonicalPermanentHref(item.href);
            return <a key={`${item.label}-${href}`} href={href} className="rounded-lg border p-4 text-sm font-semibold text-primary hover:border-primary">{item.label} →</a>;
          })}
        </div>
      </section>

      {guides.length > 0 ? <section className="mt-10 rounded-xl border bg-muted/20 p-6">
        <h2 className="font-display text-2xl tracking-tight">Related political reference guides</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">{guides.map((guide) => <a key={guide.slug} href={`/texas-political-reference/${guide.slug}`} className="rounded-lg border bg-background p-4 text-sm font-semibold hover:border-primary hover:text-primary">{guide.title} →</a>)}</div>
      </section> : null}

      {border && <aside className="mt-10 rounded-lg border p-4 text-sm leading-6"><h2 className="font-semibold">Who prepared this reference</h2><p className="mt-2">The Policy Desk is Keep TX Red’s organizational byline, not a claim of individual legal credentials. This reference compares enacted legislation, court orders, official fiscal records and dated reporting. It is not legal advice. See our <a className="underline text-primary" href="/editorial-standards">editorial standards and corrections process</a> and <a className="underline text-primary" href="/authors">editorial desk directory</a>. Send factual corrections to <a className="underline text-primary" href="mailto:corrections@keeptxred.com">corrections@keeptxred.com</a>.</p></aside>}
      <aside className="mt-10 border-t pt-6 text-xs leading-6 text-muted-foreground"><strong className="text-foreground">Reader note:</strong> This reference distinguishes factual records from opinions. For commentary, see the separately labeled Texas Case series. Court orders and reported statistics can change; consult the dated sources for the latest controlling record.</aside>
    </article>
  );
}
