import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
import { ARTICLES, isPublished } from "@/data/articles";
import { formatArticleDate, validArticleDate, visibleArticleDates } from "@/lib/article-visible-dates";
import { isStaticArticleIndexable } from "@/lib/static-article-indexability";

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
