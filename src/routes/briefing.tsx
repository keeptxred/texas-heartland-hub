import { createFileRoute } from "@tanstack/react-router";
import { getDailyArticles } from "@/lib/daily-news.functions";
import { homepageNewsReports, newsroomPublicationDate } from "@/lib/newsroom-presentation";
import { homepageStoryTopic, homepageDisplayHeadline } from "@/lib/homepage-editorial";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/briefing")({
  loader: async () => ({ ...await getDailyArticles(), asOf: new Date().toISOString() }),
  head: () => ({ ...buildSeo({ title: "The KTR Weekly Briefing", description: "A rolling seven-day digest of published Texas political reporting with dates and sources.", path: "/briefing", noindex: true }), links: [{ rel: "canonical", href: "https://keeptxred.com/briefing" }, { rel: "alternate", type: "application/rss+xml", title: "KTR Weekly Briefing", href: "/briefing.xml" }] }),
  component: BriefingPage,
});

function BriefingPage() {
  const { articles, asOf } = Route.useLoaderData();
  const reports = homepageNewsReports(articles, 30);
  return <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
    <p className="text-xs font-bold uppercase tracking-wider text-primary">Keep TX Red · Weekly reading list</p>
    <h1 className="mt-2 font-display text-4xl">The KTR Weekly Briefing</h1>
    <p className="mt-3 text-muted-foreground">A rolling seven-day digest of published reporting, as of {newsroomPublicationDate(asOf)}. Each report retains its original date. Free to read or follow via RSS; email delivery is not available yet.</p>
    <p className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-primary"><a href="/briefing.xml" className="underline">RSS feed →</a><a href="/news" className="underline">All Texas news →</a><a href="/editorial-standards" className="underline">Editorial standards →</a></p>
    {reports.length ? <ol className="mt-8 divide-y">{reports.map(article => <li key={article.slug} className="py-5"><p className="text-xs text-primary font-semibold">{homepageStoryTopic(article)} · <time dateTime={article.published_at}>{newsroomPublicationDate(article.published_at)}</time></p><h2 className="mt-2 font-serif text-2xl font-bold"><a href={`/news/${article.slug}`} className="hover:underline">{homepageDisplayHeadline(article)}</a></h2><p className="mt-2 text-muted-foreground">{article.cardDek ?? article.dek}</p><p className="mt-2 text-xs text-muted-foreground">By {article.author || "Keep TX Red Newsroom"}{article.source_name ? ` · Source: ${article.source_name}` : ""}</p></li>)}</ol> : <p className="mt-8">No new eligible reports in this period. Visit the <a href="/news" className="text-primary underline">dated news archive</a> for earlier coverage.</p>}
  </div>;
}
