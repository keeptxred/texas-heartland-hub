import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { getDailyArticles } from "@/lib/daily-news.functions";
import { homepageNewsReports } from "@/lib/newsroom-presentation";
import { briefingRss } from "@/lib/briefing-rss";

export const Route = createFileRoute("/briefing.xml")({
  server: { handlers: { GET: async () => {
    const { articles } = await getDailyArticles();
    return new Response(briefingRss(homepageNewsReports(articles, 30)), { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Robots-Tag": "noindex" } });
  } } },
});
