import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
import { ARTICLES, isPublished } from "@/data/articles";
import { formatArticleDate, validArticleDate, visibleArticleDates } from "@/lib/article-visible-dates";
import { isStaticArticleIndexable } from "@/lib/static-article-indexability";
import { historicalNewsReferenceUpdatedAt } from "./historical-news-reference-context";
import { readFileSync } from "node:fs";

describe("visible article chronology", () => {
  it("shows Updated only when it is genuinely later than Published", () => {
    expect(visibleArticleDates("2026-06-27T10:00:00-05:00", "2026-06-27").updatedIso).toBeNull();
    expect(visibleArticleDates("2026-06-27T10:00:00-05:00", "2026-06-26").updatedIso).toBeNull();
    expect(visibleArticleDates("2026-06-27T10:00:00-05:00", "2026-08-19").updatedIso).not.toBeNull();
  });

  it("preserves the recorded calendar date in markup and the visible byline", () => {
    const { updatedIso } = visibleArticleDates("2026-06-05T12:00:00Z", "2026-12-08");
    expect(updatedIso).toBe("2026-12-08");
    expect(formatArticleDate(updatedIso!)).toBe("December 8, 2026");
    expect(formatArticleDate("2026-12-08T00:00:00.000Z")).toBe("December 7, 2026");
    expect(validArticleDate("2026-02-30")).toBeNull();
  });

  it("uses the reviewed historical article date for both schema and the visible byline without changing publication", () => {
    const slug = "live-2026-07-02-governor-abbott-selects-don-huffines-to-serve-as-new-texas-comptroller-whlu3f";
    const published = "2026-07-02T17:00:00.000Z";
    const previous = "2026-10-14T22:27:55.323Z";
    const modified = historicalNewsReferenceUpdatedAt(slug, "news", previous);
    const visible = visibleArticleDates(published, modified);
    expect(visible).toEqual({ publishedIso: published, updatedIso: "2026-12-20" });
    expect(formatArticleDate(visible.updatedIso!)).toBe("December 20, 2026");
    expect(historicalNewsReferenceUpdatedAt(slug, "news", null)).toBe("2026-12-20");
    expect(historicalNewsReferenceUpdatedAt(slug, "news", "invalid")).toBe("2026-12-20");
    expect(historicalNewsReferenceUpdatedAt(slug, "news", "2026-12-21T01:10:00Z")).toBe("2026-12-21T01:10:00Z");
    expect(historicalNewsReferenceUpdatedAt(slug, "news", "2026-12-22")).toBe("2026-12-22");
    expect(historicalNewsReferenceUpdatedAt(slug, "evergreen", previous)).toBe(previous);
    expect(historicalNewsReferenceUpdatedAt("unrecognized", "news", previous)).toBe(previous);
    expect(historicalNewsReferenceUpdatedAt("live-2026-07-07-governor-abbott-orders-prompt-investigation-into-birth-tourism-package-wf40tc", "news", previous)).toBe("2026-12-22");
    // Row 25 is now independently researched; its own dated context is intentionally projected.
    expect(historicalNewsReferenceUpdatedAt("live-2026-06-28-governor-abbott-announces-axiom-space-redomiciles-in-texas-gcfyg", "news", previous)).toBe("2026-12-20");

    const source = readFileSync(new URL("../routes/news.$slug.tsx", import.meta.url), "utf8");
    expect(source).toContain("updated: historicalNewsReferenceUpdatedAt(ever.slug, ever.kind, ever.body.updated)");
    expect(source.match(/latestContentUpdate\(body\.updated, article\.contentModifiedAt\)/g)).toHaveLength(2);
    expect(source).toContain("datePublished: published");
    expect(source).toContain("dateModified: modified");
    expect(source).toContain('dateTime={visibleDates.publishedIso}');
    expect(source).toContain('dateTime={visibleDates.updatedIso}');
  });

  it("makes every indexable static article safe for reader-facing chronology", () => {
    const violations = ARTICLES
      .filter((article) => isPublished(article) && isStaticArticleIndexable(article))
      .flatMap((article) => {
        const body = ARTICLE_BODIES[article.slug];
        if (!body?.updated) return [];
        const visible = visibleArticleDates(article.publishedAt, body.updated);
        if (!visible.updatedIso) return [];
        return new Date(visible.updatedIso).getTime() > new Date(visible.publishedIso).getTime()
          ? []
          : [article.slug];
      });
    expect(violations).toEqual([]);
  });
});
