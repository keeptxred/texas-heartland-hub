import { availableElectionReferences, publicElectionReference } from "@/lib/public-election-reference";
import type { PoliticalHistoryAuthorityPage as PoliticalHistoryPageData } from "@/data/texas-political-history-authority";

const SITE_URL = "https://keeptxred.com";

const CANONICAL_INTERNAL_HREFS: Record<string, string> = {
  "/laws/topic/texas-election-law": "/news/texas-election-laws-explained",
  "/texas-politics/figures/tom-delay-texas-redistricting-congress":
    "/texas-politics/figures/tom-delay-texas-house-majority-leader",
};

const canonicalInternalHref = (href: string) => CANONICAL_INTERNAL_HREFS[href] ?? href;

// Keep the proven routes' inert graph under the page component rather than
// positional document-head reconciliation. Other template routes are unchanged.
const BODY_OWNED_POLITICAL_HISTORY = new Set([
  "south-texas-rio-grande-valley-political-history",
  "texas-political-geography-history",
  "texas-metro-regional-realignment-history",
  "texas-urban-suburban-rural-politics-history",
  "texas-democratic-party-history",
  "texas-republican-party-history",
  "voting-rights-history",
  "texas-election-history",
  "texas-redistricting-history",
  "texas-white-primary-history",
  "texas-women-suffrage-political-representation-history",
]);

function politicalHistoryAuthorityScripts(page: PoliticalHistoryPageData) {
  const canonical = `${SITE_URL}/texas-politics/${page.slug}`;
  const breadcrumbItems = [
    { name: "Home", item: SITE_URL },
    { name: "Texas Politics", item: `${SITE_URL}/texas-politics` },
    { name: page.title, item: canonical },
  ];

  return [
    {
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: page.title,
        description: page.description,
        url: canonical,
        dateModified: page.reviewed,
        author: {
          "@type": "Organization",
          name: "Keep TX Red Editorial Desk",
          url: `${SITE_URL}/about`,
        },
        publisher: {
          "@type": "Organization",
          name: "Keep TX Red",
          url: SITE_URL,
        },
        citation: page.sources.map((source) => ({
          "@type": "CreativeWork",
          name: source.label,
          url: source.href,
        })),
        isPartOf: {
          "@type": "WebSite",
          name: "KeepTXRed",
          url: SITE_URL,
        },
      }).replace(/</g, "\\u003c"),
    },
    {
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbItems.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: item.item,
        })),
      }).replace(/</g, "\\u003c"),
    },
    {
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: page.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      }).replace(/</g, "\\u003c"),
    },
  ];
}

const TEXT_SUMMARY_HISTORY_SLUGS = new Set([
  "texas-constitutional-history",
  "texas-election-history",
  "voting-rights-history",
  "texas-redistricting-history",
  "republic-of-texas-government-history",
  "presidents-of-republic-of-texas",
  "congress-of-republic-of-texas",
  "constitution-of-1836-republic-of-texas",
  "republic-of-texas-capitals-government-seats",
  "republic-of-texas-diplomacy-recognition",
  "texas-annexation-statehood-history",
  "republic-of-texas-debt-finance",
  "republic-to-state-government-transition",
  "texas-secession-convention-1861",
  "constitution-of-1861-texas",
  "texas-government-during-civil-war",
  "texas-reconstruction-government",
  "constitution-of-1866-texas",
  "constitution-of-1869-texas",
  "texas-constitutional-convention-1875",
  "texas-democratic-dominance-1876-1952",
  "texas-populist-progressive-era",
  "ferguson-era-texas-politics",
  "texas-white-primary-history",
  "texas-new-deal-politics",
  "texas-civil-rights-era-politics"
]);

export function politicalHistoryAuthorityHead(page: PoliticalHistoryPageData) {
  const canonical = `${SITE_URL}/texas-politics/${page.slug}`;
  return {
    meta: [
      { title: page.seoTitle },
      { name: "description", content: page.description },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { property: "og:title", content: page.seoTitle },
      { property: "og:description", content: page.description },
      { property: "og:url", content: canonical },
      { property: "og:type", content: "article" },
      { property: "og:site_name", content: "Keep TX Red" },
      ...(TEXT_SUMMARY_HISTORY_SLUGS.has(page.slug) ? [
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: page.seoTitle },
        { name: "twitter:description", content: page.description },
      ] : [{ name: "twitter:card", content: "summary_large_image" }]),
    ],
    links: [{ rel: "canonical", href: canonical }],
    ...(BODY_OWNED_POLITICAL_HISTORY.has(page.slug)
      ? {}
      : { scripts: politicalHistoryAuthorityScripts(page) }),
  };
}

export function PoliticalHistoryAuthorityPage({ page }: { page: PoliticalHistoryPageData }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {BODY_OWNED_POLITICAL_HISTORY.has(page.slug) && politicalHistoryAuthorityScripts(page).map((graph, index) => (
        <script
          key={`${page.slug}-${index}`}
          id={`${page.slug}-owned-jsonld-${index}`}
          type={graph.type}
          dangerouslySetInnerHTML={{ __html: graph.children }}
        />
      ))}
      <nav className="mb-6 text-sm text-muted-foreground" aria-label="Breadcrumb">
        <a href="/" className="hover:text-primary">Home</a>
        <span aria-hidden="true"> / </span>
        <a href="/texas-politics" className="hover:text-primary">Texas Politics</a>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{page.title}</span>
      </nav>

      <header className="rounded-2xl border bg-card p-6 md:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{page.eyebrow}</p>
        <h1 className="mt-4 max-w-5xl text-4xl font-bold leading-tight md:text-6xl">{page.title}</h1>
        <p className="mt-5 max-w-4xl text-lg leading-8 text-muted-foreground">{page.intro}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={publicElectionReference().href} className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">{publicElectionReference().label}</a>
          <a href="/texas-politics" className="rounded-md border px-4 py-2 text-sm font-bold hover:border-primary">
            Texas political history
          </a>
          <a href="/texas-government" className="rounded-md border px-4 py-2 text-sm font-bold hover:border-primary">
            Texas government
          </a>
        </div>
      </header>

      <section className="mt-10 rounded-2xl border bg-muted/30 p-6 md:p-8" aria-labelledby={`${page.slug}-short-answer`}>
        <h2 id={`${page.slug}-short-answer`} className="text-2xl font-bold">The short answer</h2>
        <p className="mt-4 leading-8 text-foreground/90">{page.shortAnswer}</p>
      </section>

      <section className="mt-10" aria-labelledby={`${page.slug}-timeline`}>
        <h2 id={`${page.slug}-timeline`} className="text-3xl font-bold">Key timeline</h2>
        <div className="mt-6 overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[760px] text-left">
            <thead className="border-b bg-muted/40 text-sm">
              <tr>
                <th className="px-5 py-4 font-bold">Period</th>
                <th className="px-5 py-4 font-bold">Milestone</th>
                <th className="px-5 py-4 font-bold">Why it mattered</th>
              </tr>
            </thead>
            <tbody>
              {page.timeline.map((item) => (
                <tr key={`${item.year}-${item.event}`} className="border-b align-top last:border-b-0">
                  <td className="px-5 py-4 font-bold text-primary">{item.year}</td>
                  <td className="px-5 py-4 font-semibold">{item.event}</td>
                  <td className="px-5 py-4 leading-7 text-muted-foreground">{item.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <article className="mt-12 space-y-8">
        {page.sections.map((section) => (
          <section key={section.heading} className="rounded-xl border bg-card p-6 md:p-8">
            <h2 className="text-3xl font-bold">{section.heading}</h2>
            <div className="mt-4 space-y-4 leading-8 text-foreground/90">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </article>

      <section className="mt-12" aria-labelledby={`${page.slug}-related`}>
        <h2 id={`${page.slug}-related`} className="text-3xl font-bold">Continue through the Texas civic authority network</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {availableElectionReferences(page.relatedLinks).map((link) => (
            <a key={link.href} href={canonicalInternalHref(link.href)} className="rounded-xl border bg-card p-5 transition-colors hover:border-primary">
              <h3 className="font-bold text-primary">{link.label} →</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{link.description}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border bg-muted/20 p-6 md:p-8" aria-labelledby={`${page.slug}-faq`}>
        <h2 id={`${page.slug}-faq`} className="text-3xl font-bold">Frequently asked questions</h2>
        <div className="mt-6 space-y-6">
          {page.faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="text-lg font-bold">{faq.question}</h3>
              <p className="mt-2 leading-7 text-foreground/90">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border bg-card p-6 md:p-8" aria-labelledby={`${page.slug}-sources`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Primary and institutional sources</p>
            <h2 id={`${page.slug}-sources`} className="mt-2 text-3xl font-bold">Sources and further reading</h2>
          </div>
          <p className="text-sm text-muted-foreground">Reviewed {page.reviewed}</p>
        </div>
        <ul className="mt-6 space-y-3">
          {page.sources.map((source) => (
            <li key={source.href}>
              <a href={source.href} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
