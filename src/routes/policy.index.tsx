import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ALL_POLICY_TRACKERS } from "@/data/policy-trackers-all";
import { isPolicyTrackerIndexable } from "@/lib/policy-tracker-indexability";
import { buildSeo, SITE_URL, webPageJsonLd } from "@/lib/seo";

const TITLE = "Texas Policy Trackers | Taxes, Border, Energy, Elections & More";
const DESCRIPTION = "Keep TX Red's permanent Texas policy trackers connect the daily news to laws, agencies, bills, official data, editorial positions, and the questions that keep shaping Texas.";
const INDEXABLE_POLICY_TRACKERS = ALL_POLICY_TRACKERS.filter(isPolicyTrackerIndexable);

const POLICY_WORKED_EXAMPLE_DATE = "2026-12-17";
const POLICY_COLLECTION_SCHEMA = webPageJsonLd({ name: TITLE, description: DESCRIPTION, path: "/policy", type: "CollectionPage", dateModified: POLICY_WORKED_EXAMPLE_DATE });
const POLICY_ITEM_LIST_SCHEMA = { "@context": "https://schema.org", "@type": "ItemList", name: "Texas Policy Trackers", numberOfItems: INDEXABLE_POLICY_TRACKERS.length, itemListElement: INDEXABLE_POLICY_TRACKERS.map((tracker, index) => ({ "@type": "ListItem", position: index + 1, name: tracker.title, url: `${SITE_URL}/policy/${tracker.slug}` })) };

const AUTHORITY_LAYERS = [
  { href: "/issues", eyebrow: "Evergreen context", title: "Issue Guides", text: "Broad, source-first explanations of the durable Texas policy framework behind recurring headlines." },
  { href: "/policy", eyebrow: "Current status", title: "Policy Trackers", text: "Narrower laws, implementation, litigation, agencies, official data and what to watch next." },
  { href: "/tools", eyebrow: "Arithmetic", title: "Policy Tools", text: "Transparent calculators and scenario explorers that expose assumptions instead of hiding them." },
  { href: "/civic-tools", eyebrow: "Primary-source navigation", title: "Civic Tools", text: "Find the controlling law, bill, government authority or elected official behind a policy claim." },
  { href: "/news", eyebrow: "Live event", title: "Texas News", text: "Follow the bill, ruling, campaign, agency action or political fight as it happens." },
] as const;

export const Route = createFileRoute("/policy/")({
  head: () => {
    const seo = buildSeo({ title: TITLE, description: DESCRIPTION, path: "/policy", modifiedTime: POLICY_WORKED_EXAMPLE_DATE });
    return {
      meta: seo.meta,
      links: seo.links,
    };
  },
  component: PolicyHub,
});

function PolicyHub() {
  const [query, setQuery] = useState("");
  const [searchReady, setSearchReady] = useState(false);
  useEffect(() => setSearchReady(true), []);
  const normalizedQuery = query.trim().toLowerCase();
  const visibleTrackers = useMemo(() => {
    if (!normalizedQuery) return INDEXABLE_POLICY_TRACKERS;
    return INDEXABLE_POLICY_TRACKERS.filter((tracker) =>
      [tracker.shortTitle, tracker.title, tracker.description, ...tracker.keywords]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  return (
    <div className="bg-background">
      <script id="policy-hub-collection-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(POLICY_COLLECTION_SCHEMA).replace(/</g, "\\u003c") }} />
      <script id="policy-hub-list-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(POLICY_ITEM_LIST_SCHEMA).replace(/</g, "\\u003c") }} />
      <section className="border-b bg-secondary text-secondary-foreground">
        <div className="mx-auto max-w-[1180px] px-6 py-16 md:py-20">
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-primary">Keep TX Red Policy Desk</p>
          <h1 className="mt-4 max-w-5xl font-display text-5xl leading-none tracking-tight md:text-7xl">Texas Policy Trackers</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-white/80 md:text-xl">The current-status layer beneath the headlines: what Texas law says, who controls the issue, what changed, what KTR believes, and what to watch next.</p>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-white/65">Use a broader Issue Guide when you need durable background. Use a tracker when you need the narrower law, agency, litigation or implementation status. From there, move into source-finding tools, calculators or live reporting instead of duplicating the same answer across multiple pages.</p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm font-bold">
            <a href="/issues" className="text-primary hover:underline">Browse Issue Guides →</a>
            <a href="/tools" className="text-primary hover:underline">Use Policy Tools →</a>
            <a href="/civic-tools" className="text-primary hover:underline">Find primary sources →</a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-6 py-12">
        <div className="mb-8 rounded-xl border bg-card p-5 md:flex md:items-end md:justify-between md:gap-6">
          <div className="flex-1">
            <label htmlFor="policy-tracker-search" className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Find a policy tracker</label>
            <input
              id="policy-tracker-search"
              type="search"
              disabled={!searchReady}
              aria-describedby={searchReady ? undefined : "policy-search-startup"}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search taxes, border, privacy, schools, energy…"
              className="mt-2 w-full rounded-lg border bg-background px-4 py-3 text-base outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
              autoComplete="off"
            />
            {!searchReady && <p id="policy-search-startup" className="mt-2 text-xs text-muted-foreground">Search is available when JavaScript loads. Browse all policy trackers below.</p>}
          </div>
          <div className="mt-3 flex items-center justify-between gap-4 text-sm text-muted-foreground md:mt-0 md:justify-end">
            <span aria-live="polite">Showing {visibleTrackers.length} of {INDEXABLE_POLICY_TRACKERS.length} trackers</span>
            {query ? (
              <button type="button" onClick={() => setQuery("")} className="font-semibold text-primary hover:underline">Clear</button>
            ) : null}
          </div>
        </div>

        {visibleTrackers.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleTrackers.map((tracker) => (
              <a key={tracker.slug} href={`/policy/${tracker.slug}`} className="group flex h-full flex-col rounded-xl border bg-card p-6 transition hover:border-primary hover:shadow-md">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">Permanent tracker</p>
                <h2 className="mt-2 font-display text-2xl leading-tight tracking-tight group-hover:text-primary">{tracker.shortTitle}</h2>
                <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{tracker.description}</p>
                <div className="mt-5 flex items-center justify-between gap-3 text-xs"><span className="font-bold text-primary">Open tracker →</span><span className="text-muted-foreground">Reviewed {tracker.updated}</span></div>
              </a>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed bg-muted/20 p-8 text-center">
            <h2 className="font-display text-2xl">No matching policy tracker</h2>
            <p className="mt-2 text-sm text-muted-foreground">Try a broader term such as taxes, elections, education, privacy, energy, border, or health.</p>
            <button type="button" onClick={() => setQuery("")} className="mt-4 font-semibold text-primary hover:underline">Show all trackers</button>
          </div>
        )}
      </section>

<div className="mx-auto max-w-[1180px] px-6"><section className="mt-8 rounded-xl border bg-card p-5 md:p-7" aria-label="Read a policy tracker as a dated reference"><h2 className="font-display text-2xl tracking-tight">Read a policy tracker as a dated reference</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">A tracker identifies the controlling statute, responsible office and implementation questions as of its stated review date. A proposal, enacted law, regulation, litigation and effective implementation are not interchangeable. The presence of a tracker does not mean that every proposal is in effect or that the publisher supports it.</p><ul className="mt-4 space-y-2 text-sm"><li><a href="https://capitol.texas.gov/" className="font-semibold text-primary underline underline-offset-4">Texas Legislature Online</a> — Official bill versions and status.</li><li><a href="https://statutes.capitol.texas.gov/" className="font-semibold text-primary underline underline-offset-4">Texas statutes</a> — Controlling codified law.</li><li><a href="/texas-government" className="font-semibold text-primary underline underline-offset-4">Government directory</a> — Institutional powers and limits.</li><li><a href="/texas-government/reference/texas-bill-fiscal-notes" className="font-semibold text-primary underline underline-offset-4">Fiscal notes</a> — Distinguish projected fiscal impact from actual spending.</li></ul></section></div>
      <section className="mx-auto max-w-[1180px] px-6 py-10" aria-labelledby="verify-a-policy-implementation-claim">
        <h2 id="verify-a-policy-implementation-claim" className="font-display text-2xl tracking-tight">Worked example: authorization, purchase and holdings are different</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7">For the Texas Strategic Bitcoin Reserve, start with <a href="https://capitol.texas.gov/tlodocs/89R/billtext/html/SB00021F.HTM" className="font-semibold text-primary underline">enrolled SB 21</a> to establish who runs it and what must be reported. Then check the <a href="https://comptroller.texas.gov/transparency/reports/comprehensive-annual-financial/2025/96-471.pdf#page=17" className="font-semibold text-primary underline">2025 Annual Comprehensive Financial Report, PDF page 17</a>. Its discussion describes $10 million allocated to the reserve and $5 million in purchases in late 2025.</p>
        <p className="mt-3 max-w-3xl text-sm leading-7">The disclosed purchase is 50% of that allocation ($5 million ÷ $10 million). That comparison is not an investment return, the amount of unspent cash, or the value of the reserve today. For a holdings claim, look for the reporting period, asset amounts and valuation date; Government Code § 403.708 requires biennium-end figures and changes by asset type. Follow the <a href="/policy/bitcoin-reserve" className="font-semibold text-primary underline">Bitcoin Reserve tracker</a> for more context. <span className="text-muted-foreground">Example checked <time dateTime={POLICY_WORKED_EXAMPLE_DATE}>December 17, 2026</time>; it does not refresh any tracker’s individual review date.</span></p>
      </section>
      <section className="border-t bg-muted/25">
        <div className="mx-auto max-w-[1180px] px-6 py-14">
          <h2 className="font-display text-3xl tracking-tight">Five layers, one issue</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">KTR separates durable explanation, current policy status, arithmetic, primary-source navigation and breaking reporting so each URL has a distinct job.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {AUTHORITY_LAYERS.map((layer) => (
              <a key={layer.href} href={layer.href} className="rounded-xl border bg-background p-5 transition hover:border-primary">
                <p className="text-[10px] font-bold uppercase tracking-wider text-primary">{layer.eyebrow}</p>
                <h3 className="mt-2 font-semibold">{layer.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{layer.text}</p>
              </a>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-5 text-sm font-semibold">
            <a href="/texas-case" className="text-primary hover:underline">Editorial positions: The Texas Case →</a>
            <a href="/texas-political-reference" className="text-primary hover:underline">Search-intent answers: Political Reference →</a>
          </div>
        </div>
      </section>
    </div>
  );
}
