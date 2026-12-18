import { createFileRoute, Link } from "@tanstack/react-router";
import { AUTHORS, EDITORIAL_BYLINE_DISCLOSURE, authorSlug } from "@/data/authors";
import { ARTICLES, isPublished } from "@/data/articles";
import { getPublishedAuthorArticles } from "@/lib/daily-news.functions";
import { getDiscoverableStaticArticleSlugs } from "@/lib/static-article-discovery.functions";
import { isStaticArticleIndexable } from "@/lib/static-article-indexability";
import { buildSeo } from "@/lib/seo";

const AUTHORS_TITLE = "Editorial Bylines & Desks";
const AUTHORS_DESCRIPTION =
  "How Keep TX Red identifies subject-matter editorial bylines for Texas politics, elections, government, energy, education, border, tax, and policy coverage.";

export function authorsIndexHead() {
  const seo = buildSeo({
    title: AUTHORS_TITLE,
    description: AUTHORS_DESCRIPTION,
    path: "/authors",
    type: "website",
    imageAlt: "Keep TX Red editorial bylines and desks",
  });

  return { meta: seo.meta, links: seo.links };
}

export const Route = createFileRoute("/authors/")({
  loader: async () => {
    const [{ articles }, discoverableStaticSlugs] = await Promise.all([
      getPublishedAuthorArticles(),
      getDiscoverableStaticArticleSlugs(),
    ]);
    const discoverableStatic = new Set(discoverableStaticSlugs);
    const activeSlugs = new Set(
      articles
        .filter((article) => article.slug)
        .map((article) => authorSlug(article.author)),
    );

    for (const article of ARTICLES) {
      if (
        isPublished(article)
        && isStaticArticleIndexable(article)
        && discoverableStatic.has(article.slug)
      ) activeSlugs.add(authorSlug(article.author));
    }

    return { activeSlugs: [...activeSlugs] };
  },
  head: authorsIndexHead,
  component: AuthorsIndex,
});

function AuthorsIndex() {
  const { activeSlugs } = Route.useLoaderData();
  const activeAuthors = AUTHORS.filter((author) => activeSlugs.includes(author.slug));

  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-6">
        <Link to="/news" className="hover:text-primary">Newsroom</Link>
        <span className="mx-2">/</span>
        <span className="text-primary">Editorial Bylines</span>
      </nav>
      <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-primary">★ Keep TX Red</span>
      <h1 className="font-display text-5xl md:text-6xl tracking-tight mt-2">Editorial Bylines &amp; Desks</h1>
      <p className="mt-3 font-serif text-muted-foreground max-w-3xl leading-relaxed">
        {EDITORIAL_BYLINE_DISCLOSURE}
      </p>
      <p className="mt-3 text-sm text-muted-foreground max-w-3xl">
        For details on sourcing, aggregation, synthesis, AI assistance, corrections, and review practices, see our <Link to="/editorial-standards" className="text-primary underline underline-offset-2">Editorial Standards</Link>.
      </p>

<section className="mt-8 rounded-xl border bg-card p-5 md:p-7" aria-label="How to evaluate a desk byline"><h2 className="font-display text-2xl tracking-tight">How to evaluate a desk byline</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">Start with the individual article’s publication date, evidence links and source notes. Identify whether the article is reporting, analysis or an explainer; then compare the specific statement with the linked record and its date. An official document may support a factual statement without endorsing the article’s interpretation.</p><ul className="mt-4 space-y-2 text-sm"><li><a href="/editorial-standards" className="font-semibold text-primary underline underline-offset-4">Editorial standards</a> — Review sourcing, aggregation, AI assistance and corrections.</li><li><a href="/news" className="font-semibold text-primary underline underline-offset-4">Newsroom</a> — Find dated reporting and separately identified explainers.</li><li><a href="/contact" className="font-semibold text-primary underline underline-offset-4">Contact the publisher</a> — Identify the article, disputed statement and supporting record when requesting correction.</li></ul></section>
      <section className="mt-6 rounded-xl border bg-card p-5 md:p-7" aria-labelledby="desk-byline-worked-example">
        <h2 id="desk-byline-worked-example" className="font-display text-2xl tracking-tight">Worked example: Check a number in an Energy Desk article</h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">The <Link to="/news/$slug" params={{ slug: "texas-grid-ercot-explained" }} className="font-semibold text-primary underline">Energy Desk grid explainer</Link> uses a 91,155 MW peak on July 22, 2026 to explain how grid demand is measured. Open <a href="https://www.ercot.com/static-assets/data/news/content/a-peak-demand/all-time-records.htm" className="font-semibold text-primary underline">ERCOT's yearly peak-demand table</a>, then match the year, date and MW before repeating the number. In the source revision described in the article, November 6, 2026, the value was still provisional.</p>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">The record measures system load over a full hour, not annual energy use or available generation. It supports the dated reading and its limits; it does not endorse the article or establish the credentials of a person behind the desk name. If ERCOT later settles the value differently, note the revision rather than treating the two figures as separate events.</p>
        <p className="mt-2 text-xs text-muted-foreground">Example checked <time dateTime="2026-12-17">December 17, 2026</time>.</p>
      </section>
      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {activeAuthors.map((author) => (
          <li key={author.slug} className="border border-border p-5">
            <Link to="/authors/$slug" params={{ slug: author.slug }} className="group block">
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-primary">{author.role}</span>
              <h2 className="font-display text-2xl tracking-tight mt-1 group-hover:underline underline-offset-4">{author.name}</h2>
              <p className="font-serif text-sm text-muted-foreground mt-2 line-clamp-3">{author.bio[0]}</p>
              {author.beats.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {author.beats.slice(0, 4).map((beat) => (
                    <span key={beat} className="text-[10px] border border-border px-2 py-0.5">{beat}</span>
                  ))}
                </div>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}