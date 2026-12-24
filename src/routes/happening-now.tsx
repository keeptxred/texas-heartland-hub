import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getDailyArticles, type DailyArticle } from "@/lib/daily-news.functions";
import { isNewsroomReport, verifiedNewsroomImage, newsroomPublicationDate } from "@/lib/newsroom-presentation";
import { buildSeo, PUBLISHER_LOGO } from "@/lib/seo";
import { shouldContainArticleImage } from "@/lib/article-image-attribution";
import { loadCurrentNewsSnapshot, currentNewsStatusMessage } from "@/lib/current-news-snapshot";

const MAX_VISIBLE_STORIES = 24;
const REFRESH_MS = 60_000;
const HAPPENING_NOW_TITLE = "Happening Now — Latest Texas News";
const HAPPENING_NOW_DESCRIPTION =
  "Happening Now on Keep TX Red: the newest publish-ready Texas politics, elections, government, law, business, and economic-policy stories in one rolling feed.";

export const PUBLIC_RECORD_WATCH = [
  { name: "Texas Legislature Online", url: "https://capitol.texas.gov/", reference: "/texas-government/reference/how-to-read-a-texas-bill", detail: "Check bill histories, filed and adopted amendments, committee actions and recorded votes. A filed proposal is not an enacted law; confirm its status and effective date." },
  { name: "Texas governor's official newsroom", url: "https://gov.texas.gov/news", reference: "/news/texas-governor-powers", detail: "Find executive announcements, appointments and directives. Check the underlying order or statutory authority before treating an announcement as a change in law." },
  { name: "Texas Secretary of State elections", url: "https://www.sos.texas.gov/elections", reference: "/county-elections", detail: "Use official election calendars, county contacts and results. An unofficial return, canvass and certified result are not interchangeable." },
  { name: "Texas Comptroller fiscal records", url: "https://comptroller.texas.gov/transparency/reports/cash-report/", reference: "/texas-economy", detail: "Consult actual reported state revenue and expenditures. Distinguish cash collections from budget estimates, forecasts and proposed appropriations." },
] as const;

function currentReports(articles: DailyArticle[]) {
  return articles.filter(isNewsroomReport)
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
    .slice(0, MAX_VISIBLE_STORIES);
}

export function happeningNowHead() {
  const seo = buildSeo({
    title: HAPPENING_NOW_TITLE,
    description: HAPPENING_NOW_DESCRIPTION,
    path: "/happening-now",
    type: "website",
    imageAlt: "Keep TX Red latest Texas news",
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
              "@type": "NewsMediaOrganization",
              "@id": "https://keeptxred.com/#org",
              name: "Keep TX Red",
              url: "https://keeptxred.com",
              logo: {
                "@type": "ImageObject",
                url: PUBLISHER_LOGO,
                contentUrl: PUBLISHER_LOGO,
                caption: "Keep TX Red",
              },
              areaServed: { "@type": "State", name: "Texas" },
            },
            {
              "@type": "CollectionPage",
              "@id": "https://keeptxred.com/happening-now#page",
              url: "https://keeptxred.com/happening-now",
              name: "Happening Now — Latest Texas News",
              description:
                "A rolling feed of the newest publish-ready Keep TX Red reporting across Texas politics, elections, government, law, business, and economic policy.",
              isPartOf: { "@id": "https://keeptxred.com/#org" },
            },
          ],
        }),
      },
    ],
  };
}

export const Route = createFileRoute("/happening-now")({
  head: happeningNowHead,
  loader: async () => loadCurrentNewsSnapshot(() => getDailyArticles(), currentReports),
  component: HappeningNowPage,
});

type ArticleRow = DailyArticle;

function StoryCard({ article }: { article: ArticleRow }) {
  const image = verifiedNewsroomImage(article);
  const summary = article.cardDek ?? article.dek;

  return (
    <article className="overflow-hidden border-2 border-foreground/10 bg-card transition-colors hover:border-primary">
      {image ? (
        <a href={`/news/${article.slug}`} className="block aspect-[16/9] overflow-hidden bg-muted">
          <img
            src={image}
            alt={article.image_alt_text || ""}
            className={`h-full w-full ${shouldContainArticleImage(image) ? "object-contain bg-white p-4" : "object-cover"} transition-transform duration-300 hover:scale-[1.02]`}
            loading="lazy"
          />
        </a>
      ) : null}
      <div className="p-5">
        <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-widest">
          {article.is_breaking ? <span className="text-primary">Breaking</span> : null}
          <span className="text-muted-foreground">{article.category}</span>
          <time className="text-muted-foreground" dateTime={article.published_at}>
            {newsroomPublicationDate(article.published_at)}
          </time>
        </div>
        <h2 className="font-serif text-lg font-bold leading-snug">
          <a href={`/news/${article.slug}`} className="hover:underline underline-offset-4">
            {article.title}
          </a>
        </h2>
        {summary ? (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{summary}</p>
        ) : null}
        {article.source_name ? (
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Source: {article.source_name}
          </p>
        ) : null}
      </div>
    </article>
  );
}

function HappeningNowPage() {
  const initial = Route.useLoaderData();
  const [snapshot, setSnapshot] = useState(initial);
  const { articles: items, readStatus, checkedAt } = snapshot;
  const statusMessage = currentNewsStatusMessage(readStatus, items.length);

  useEffect(() => {
    let active = true;
    let inFlight = false;
    async function load() {
      if (inFlight) return;
      inFlight = true;
      try {
        const latest = await loadCurrentNewsSnapshot(() => getDailyArticles(), currentReports);
        // Do not retain a previous successful response after a failed read.
        // A formerly public article may have been withdrawn in the meantime.
        if (active) setSnapshot(latest);
      } finally {
        inFlight = false;
      }
    }
    const timer = window.setInterval(() => void load(), REFRESH_MS);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const lead = items[0];
  const rest = items.slice(1);

  return (
    <div className="bg-white">
      <section className="border-b-4 border-primary bg-secondary text-secondary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent">
            ★ Happening Now
          </span>
          <h1 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight md:text-6xl">
            Latest
            <br />
            <span className="text-primary">Texas News</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-white/90 md:text-lg">
            Verified Texas news reporting published within the past seven days. New reports appear first; older coverage remains in the dated newsroom archive. Evergreen explainers are listed separately rather than presented as breaking news.
          </p>

        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl tracking-tight md:text-3xl">Newest Stories</h2>
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {readStatus === "complete" ? `${items.length} current stories` : `${items.length} retrieved stories`}
          </span>
        </div>

        {statusMessage && lead ? <p role="status" className="mb-4 rounded-md border p-3 text-sm text-muted-foreground">{statusMessage}</p> : null}
        {checkedAt ? <p className="mb-4 text-xs text-muted-foreground">Feed read completed at <time dateTime={checkedAt}>{checkedAt.slice(0, 16).replace("T", " ")} UTC</time>. This is the response time, not a new report’s publication time.</p> : null}
        {!lead ? (
          <div role="status" className="border-2 border-dashed border-border p-10 text-center text-muted-foreground">
            {statusMessage}
            <p className="mt-3"><a href="/news" className="font-semibold text-primary underline">Browse previous verified reporting and permanent guides</a></p>
          </div>
        ) : (
          <>
            <article className="mb-8 overflow-hidden border-2 border-foreground/10 bg-card md:grid md:grid-cols-[1.25fr_1fr]">
              {verifiedNewsroomImage(lead) ? (
                <a href={`/news/${lead.slug}`} className="block min-h-64 overflow-hidden bg-muted md:min-h-full">
                  <img
                    src={verifiedNewsroomImage(lead) as string}
                    alt={lead.image_alt_text || ""}
                    className={`h-full w-full ${shouldContainArticleImage(verifiedNewsroomImage(lead)) ? "object-contain bg-white p-6" : "object-cover"}`}
                  />
                </a>
              ) : null}
              <div className="flex flex-col justify-center p-6 md:p-8">
                <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-widest">
                  {lead.is_breaking ? <span className="text-primary">Breaking</span> : null}
                  <span className="text-muted-foreground">{lead.category}</span>
                  <time className="text-muted-foreground" dateTime={lead.published_at}>
                    {newsroomPublicationDate(lead.published_at)}
                  </time>
                </div>
                <h2 className="font-display text-3xl leading-tight tracking-tight md:text-4xl">
                  <a href={`/news/${lead.slug}`} className="hover:underline underline-offset-4">
                    {lead.title}
                  </a>
                </h2>
                {(lead.cardDek ?? lead.dek) ? (
                  <p className="mt-4 text-base leading-relaxed text-muted-foreground">{lead.cardDek ?? lead.dek}</p>
                ) : null}
                {lead.source_name ? (
                  <p className="mt-5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Source: {lead.source_name}
                  </p>
                ) : null}
              </div>
            </article>

            {rest.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((article) => (
                  <StoryCard key={article.slug} article={article} />
                ))}
              </div>
            ) : null}
          </>
        )}
        <section aria-labelledby="official-record-watch" className="mt-10 border-t pt-8">
          <h2 id="official-record-watch" className="font-display text-2xl tracking-tight md:text-3xl">Check the underlying public record</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">When the newsroom has no new verified report, these official destinations let you check developments directly. They are source entry points, not a live headline feed or a claim that a new action has occurred. The linked KTR references explain how to interpret each record.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {PUBLIC_RECORD_WATCH.map((item) => <article key={item.url} className="rounded-lg border p-5"><h3 className="font-semibold">{item.name}</h3><p className="mt-2 text-sm leading-6">{item.detail}</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold"><a className="text-primary underline" href={item.url}>Official record</a><a className="text-primary underline" href={item.reference}>KTR interpretation guide</a></div></article>)}
          </div>
          <aside className="mt-5 rounded-lg border p-5" aria-labelledby="read-bill-update">
            <h3 id="read-bill-update" className="font-semibold">How to check a signed-bill headline</h3>
            <p className="mt-2 text-sm leading-6">A signature date tells you when the governor acted, not when every provision applies. In the 89th regular session, Texas Legislature Online records the governor signing school-finance HB 2 on June 20, 2025. The enrolled bill sets September 1, 2025 for Article 7, with exceptions, and September 1, 2028 for Section 5.19. Before quoting one start date, match the bill number and session, then find the section that controls the change you are reading about. This is a past example, not an item in today’s feed.</p>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
              <li><a className="text-primary underline" href="https://capitol.texas.gov/billlookup/History.aspx?Bill=HB2&amp;LegSess=89R">Official HB 2 action history</a></li>
              <li><a className="text-primary underline" href="https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00002F.htm">Enrolled HB 2 and effective-date clauses</a></li>
            </ul>
          </aside>
          <p className="mt-5 text-sm leading-6 text-muted-foreground">A quiet feed is not evidence that no government action occurred. We publish reporting only after editorial review; older reports retain their original publication dates in the <a href="/news" className="font-semibold text-primary underline">dated archive</a>.</p>
        </section>
        <nav aria-label="Newsroom references" className="mt-10 flex flex-wrap gap-x-5 gap-y-3 border-t pt-6 text-sm font-semibold"><a className="text-primary underline" href="/news">News archive</a><a className="text-primary underline" href="/editorial-standards">Sourcing and corrections</a><a className="text-primary underline" href="/authors">Editorial desks</a><a className="text-primary underline" href="/texas-government">Texas government reference</a></nav>
      </div>
    </div>
  );
}
