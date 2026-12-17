import { describe, it, expect } from "vitest";
import { ARTICLE_BODIES } from "./article-bodies";
import { ARTICLES } from "./articles";
import { nextReviewDate } from "../lib/content-maintenance";

describe("Texas energy economy source integrity", () => {
  const body = ARTICLE_BODIES["texas-energy-economy-overview"];
  const text = JSON.stringify(body);
  it("distinguishes measured statewide production from the two-state forecast", () => {
    expect(text).toContain("5.706 million barrels per day");
    expect(text).toContain("6.8 million barrels per day");
    expect(text).toContain("includes New Mexico");
    expect(text).not.toContain("Texas side — anchored");
    expect(text).not.toContain("over $150 billion");
    expect(body.sources.some((s) => s.url.includes("mcrfptx2"))).toBe(true);
    expect(body.sources.some((s) => s.url.includes("id=68125"))).toBe(true);
  });
  it("keeps source-specific geographic and tax distinctions", () => {
    expect(text).toContain("Sabine Pass is in Louisiana");
    expect(text).toContain("75% of Texas land area");
    expect(text).toContain("State Highway Fund");
    expect(text).toContain("Separate from production taxes");
    expect(body.sources.some((s) => s.url.includes("id=68144"))).toBe(true);
    expect(body.sources.some((s) => s.url.includes("ferc.gov"))).toBe(true);
    expect(body.related).not.toContain("permian-energy");
  });
  it("names ERCOT accurately without implying its grid powers the entire United States", () => {
    const article = ARTICLES.find((a) => a.slug === "texas-energy-economy-overview");
    expect(article?.title).toBe("Texas Energy Economy: Oil, Gas and the ERCOT Grid");
    expect(article?.dek).toContain("electricity generation, ERCOT");
    expect(text).toContain("About 90% of Texas load is served by ERCOT");
    expect(text).toContain("the El Paso area, parts of East Texas, and the Panhandle sit on other grids");
  });
  it("sets a ninety-day policy refresh using actual review date", () => {
    const article = ARTICLES.find((a) => a.slug === "texas-energy-economy-overview");
    expect(article?.lastReviewedDate).toBe("2026-12-03");
    expect(article?.dateModified).toBe("2026-12-03");
    expect(body.updated).toBe("2026-12-03");
    expect(nextReviewDate(article?.lastReviewedDate, article?.contentCategory)).toBe("2027-03-03");
  });
});
