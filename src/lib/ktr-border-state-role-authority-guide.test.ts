import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
import { ARTICLES } from "@/data/articles";
import { articleMainWordCount, hasMeaningfulArticleStructure, hasValidArticleSources } from "@/lib/article-length";

describe("Operation Lone Star authority guide", () => {
  it("preserves publication and provides source-backed distinctions", () => {
    const slug = "border-security-state-role";
    const body = ARTICLE_BODIES[slug];
    const article = ARTICLES.find((row) => row.slug === slug);
    const text = JSON.stringify(body);
    expect(article?.publishedAt).toBe("2026-05-27T13:00:00");
    expect(body.updated).toBe("2026-12-03");
    expect(articleMainWordCount(body)).toBeGreaterThanOrEqual(650);
    expect(hasMeaningfulArticleStructure(body)).toBe(true);
    expect(hasValidArticleSources(body)).toBe(true);
    expect(text).toContain("March 4, 2021");
    expect(text).toContain("May 31, 2021");
    expect(text).toContain("1357(g)");
    expect(text).toContain("24-50149");
    expect(text).toContain("26-50418");
    expect(text).toContain("did not resolve the underlying preemption merits");
    expect(text).not.toContain("more than $14 billion");
    expect(text).not.toContain("Broadly yes among sheriffs");
    expect(body.cta?.href).toBe("/texas-border-security");
    expect(body.sources.some((source) => source.url === "https://www.dps.texas.gov/operationlonestar")).toBe(true);
    expect(body.sources.some((source) => source.url.includes("24-50149-CV2.pdf"))).toBe(true);
    expect(body.sources.some((source) => source.url.includes("26-50418_documents.pdf"))).toBe(true);
  });
});
