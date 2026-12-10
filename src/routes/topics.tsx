import { createFileRoute } from "@tanstack/react-router";
import { CONTENT_PILLARS, getRelatedContentPillars } from "@/lib/content-pillars";
import { buildSeo, SITE_URL } from "@/lib/seo";

const TOPICS_TITLE = "Texas Coverage Topics & Content Pillars";
const TOPICS_DESCRIPTION =
  "Browse Keep TX Red's core Texas coverage pillars: politics, elections, border security, energy, economy and small business, agriculture, veterans, law enforcement, and the Legislature.";

export function topicsHead() {
  const seo = buildSeo({
    title: TOPICS_TITLE,
    description: TOPICS_DESCRIPTION,
    path: "/topics",
    type: "website",
    imageAlt: "Keep TX Red Texas coverage topics",
  });

  return {
    meta: seo.meta,
    links: seo.links,
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": `${SITE_URL}/topics#page`,
              url: `${SITE_URL}/topics`,
              name: "Keep TX Red Texas Coverage Topics",
              dateModified: "2026-12-10",
              description: "The canonical topic map for Keep TX Red's Texas politics, elections, government, law, economy, energy, border, agriculture, veterans, and public-safety coverage.",
              about: CONTENT_PILLARS.map((pillar) => ({
                "@type": "Thing",
                "@id": `${SITE_URL}${pillar.href}#topic`,
                name: pillar.title,
                url: `${SITE_URL}${pillar.href}`,
                description: pillar.description,
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                { "@type": "ListItem", position: 2, name: "Texas Topics", item: `${SITE_URL}/topics` },
              ],
            },
            {
              "@type": "ItemList",
              name: "Keep TX Red Content Pillars",
              itemListElement: CONTENT_PILLARS.map((pillar, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: pillar.title,
                url: `${SITE_URL}${pillar.href}`,
              })),
            },
          ],
        }),
      },
    ],
  };
}

export const Route = createFileRoute("/topics")({
  head: topicsHead,
  component: TopicsPage,
});

function TopicsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-14">
      <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-primary">★ Coverage Map</span>
      <h1 className="mt-2 font-display text-5xl md:text-7xl tracking-tight leading-none">Texas Topics We Cover</h1>
      <p className="mt-5 max-w-3xl font-serif text-lg leading-relaxed text-muted-foreground">
        Keep TX Red organizes developing news and evergreen explainers around these core Texas content pillars. Each hub connects the latest reporting to the laws, institutions, elections, industries, and public-policy context behind the story.
      </p>

      <section className="mt-8 border-l-4 border-primary bg-muted/40 p-5" aria-labelledby="issue-guides-heading">
        <h2 id="issue-guides-heading" className="font-display text-2xl tracking-tight">Need the law and policy behind the headline?</h2>
        <p className="mt-2 max-w-4xl text-sm leading-relaxed text-muted-foreground">
          The coverage hubs below follow developing stories. Our Texas Issues library goes deeper with source-first evergreen guides, direct links to enacted bills and statutes, quick answers, related tools, and cross-topic context.
        </p>
        <a href="/issues" className="mt-4 inline-block text-sm font-bold text-primary hover:underline underline-offset-4">Browse Texas issue guides →</a>
      </section>

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {CONTENT_PILLARS.map((pillar) => {
          const related = getRelatedContentPillars(pillar.slug);
          return (
            <article key={pillar.slug} className="border-2 border-foreground/10 bg-card p-6">
              <a href={pillar.href} className="group block">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Content Pillar</span>
                <h2 className="mt-2 font-display text-2xl tracking-tight group-hover:text-primary">{pillar.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.description}</p>
                <span className="mt-5 inline-block text-xs font-bold uppercase tracking-widest text-primary">Explore coverage →</span>
              </a>

              <div className="mt-5 border-t border-border pt-4">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Key subtopics</h3>
                <p className="mt-2 text-xs leading-relaxed text-foreground/80">{pillar.subtopics.join(" · ")}</p>
              </div>

              <nav className="mt-4" aria-label={`Related topics for ${pillar.title}`}>
                <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Related coverage</h3>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold">
                  {related.map((item) => (
                    <a key={item.slug} href={item.href} className="text-primary hover:underline underline-offset-4">
                      {item.shortTitle}
                    </a>
                  ))}
                </div>
              </nav>
            </article>
          );
        })}
      </div>

      <section className="mt-12 border-t pt-8 text-center">
        <h2 className="font-display text-3xl tracking-tight">From coverage hub to primary source</h2>
        <p className="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">Use Topics for ongoing news and Issues for durable explainers. For a specific claim, start with the relevant type of primary record: election results, bill text and votes, enacted statutes, agency data or the official budget.</p>
        <ul className="mx-auto mt-5 max-w-2xl space-y-3 text-left text-sm">
          <li><a href="/county-elections" className="font-semibold text-primary underline">Election offices and ballots</a> — Find your local election administrator; for statewide returns consult the <a href="https://electionresults.sos.state.tx.us/results.html" className="text-primary underline">Secretary of State election results</a>. Distinguish reported returns from the official canvass.</li>
          <li><a href="/laws" className="font-semibold text-primary underline">Texas laws</a> — Enacted statutes and legal references; use <a href="/texas-legislature" className="text-primary underline">the Legislature</a> for proposals and votes. Verify the text in the <a href="https://statutes.capitol.texas.gov/information/" className="text-primary underline">official statutes</a> and the bill history at <a href="https://capitol.texas.gov/" className="text-primary underline">Texas Legislature Online</a>.</li>
          <li><a href="/data" className="font-semibold text-primary underline">Texas Data Center</a> — Public datasets, geographic definitions and source context. For economic conditions compare <a href="https://www.bls.gov/eag/eag.tx.htm" className="text-primary underline">BLS jobs and labor-force measures</a>; for electricity operations use <a href="https://www.ercot.com/gridmktinfo/dashboards/" className="text-primary underline">ERCOT operating dashboards</a>.</li>
          <li><a href="/texas-government" className="font-semibold text-primary underline">Government offices</a> — Authority, responsibilities and official office records.</li>
          <li><a href="/editorial-standards" className="font-semibold text-primary underline">Editorial standards</a> — Methodology, sourcing and corrections.</li>
        </ul>
        <p className="mt-5 text-xs text-muted-foreground">Source-navigation update: <time dateTime="2026-12-10">December 10, 2026</time>. The linked records have their own reporting dates.</p>
        <a href="/issues" className="mt-5 inline-block border px-5 py-3 text-sm font-semibold hover:border-primary hover:text-primary">Open Texas Issues →</a>
      </section>
    </main>
  );
}
