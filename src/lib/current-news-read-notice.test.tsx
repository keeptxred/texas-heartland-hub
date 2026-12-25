import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { loadCurrentNewsSnapshot } from "@/lib/current-news-snapshot";
import { CurrentNewsReadNotice } from "@/components/current-news-read-notice";

const receipt = "2026-12-25T21:00:00.000Z";
const healthyQuiet = "No verified reports were retrieved for this view.";
const row = { slug: "verified-fixture" };
const render = (snapshot: Awaited<ReturnType<typeof loadCurrentNewsSnapshot<typeof row>>>, completeEmptyMessage?: string) =>
  renderToStaticMarkup(<CurrentNewsReadNotice readStatus={snapshot.readStatus} checkedAt={snapshot.checkedAt} count={snapshot.articles.length} completeEmptyMessage={completeEmptyMessage} />);

describe("Homepage and news current-feed receipt", () => {
  it("shows healthy quiet only for a completed empty read, with its separate timestamp", async () => {
    const fetch = vi.fn(async () => ({ articles: [], readStatus: "complete" as const, checkedAt: receipt }));
    const x = await loadCurrentNewsSnapshot(fetch, (rows) => rows);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(render(x, healthyQuiet)).toContain(healthyQuiet);
    expect(render(x, healthyQuiet)).toContain('data-current-news-read-status="complete"');
    expect(render(x, healthyQuiet)).toContain('dateTime="' + receipt + '"');
    expect(render(x)).not.toContain("role=");
    expect(render(x)).toContain("not a new report’s publication time");
  });
  it("has no quiet message for successful nonempty, keeps existing retrieved articles", async () => {
    const fetch = vi.fn(async () => ({ articles: [row], readStatus: "complete" as const, checkedAt: receipt }));
    const x = await loadCurrentNewsSnapshot(fetch, (rows) => rows);
    expect(x.articles).toEqual([row]);
    expect(render(x, healthyQuiet)).not.toContain(healthyQuiet);
  });
  it.each([{ rows: [] as typeof row[] }, { rows: [row] }])("distinguishes a partial read with $rows.length retrieved rows", async ({ rows }) => {
    const fetch = vi.fn(async () => ({ articles: rows, readStatus: "partial" as const, checkedAt: receipt }));
    const x = await loadCurrentNewsSnapshot(fetch, (received) => received);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(x.articles).toEqual(rows);
    expect(render(x, healthyQuiet)).toContain("part of the read did not succeed");
    expect(render(x, healthyQuiet)).toContain('data-current-news-read-status="partial"');
    expect(render(x, healthyQuiet)).not.toContain(healthyQuiet);
  });
  it("an unavailable or thrown read cannot retain fallback cards or falsely assert quiet", async () => {
    const fetch = vi.fn(async () => ({ articles: [row], readStatus: "unavailable" as const, checkedAt: receipt }));
    const x = await loadCurrentNewsSnapshot(fetch, (rows) => rows);
    expect(x.articles).toEqual([]);
    expect(render(x, healthyQuiet)).toContain("cannot establish whether new verified reports are available");
    expect(render(x, healthyQuiet)).toContain('data-current-news-read-status="unavailable"');
    expect(render(x, healthyQuiet)).not.toContain(healthyQuiet);
    const broken = vi.fn(async () => { throw new Error("transport failure"); });
    const y = await loadCurrentNewsSnapshot<typeof row>(broken, (rows) => rows);
    expect(broken).toHaveBeenCalledTimes(1);
    expect(y.articles).toEqual([]);
    expect(render(y, healthyQuiet)).toContain("temporarily unavailable");
    expect(render(y, healthyQuiet)).not.toContain("<time");
  });
  it("wires both exact route loaders and notices without changing their existing separate selection", () => {
    const home = fs.readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
    const news = fs.readFileSync(new URL("../routes/news.index.tsx", import.meta.url), "utf8");
    for (const src of [home, news]) {
      expect(src.match(/loadCurrentNewsSnapshot\(\(\) => getDailyArticles\(\), \(articles\) => articles\)/g)).toHaveLength(1);
      expect(src).toContain("<CurrentNewsReadNotice readStatus={readStatus} checkedAt={checkedAt} count={reports.length}");
    }
    expect(home).toContain('readStatus === "complete" ? "All recent reports shown here are featured.');
    expect(home).toContain("homepageNewsReports(articles, 30)");
    expect(news).toContain("getRecentNewsArchive(),");
    expect(news).toContain("visibleCurrent.filter(isNewsroomReport)");
    expect(news).toContain('readStatus === "complete" ? "No newly verified news report');
    expect(news).toContain('readStatus === "complete" ? "" : "retrieved "');
  });
});
