import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "./article-bodies";
import { ARTICLES } from "./articles";

describe("Texas election-law guide source integrity", () => {
  const body = ARTICLE_BODIES["texas-election-laws-explained"];
  const text = JSON.stringify(body);
  it("distinguishes historical ordinary, runoff and contingent SB 2753 early voting schedules", () => {
    expect(text).toContain("17th day");
    expect(text).toContain("fourth day");
    expect(text).toContain("12th day");
    expect(text).toContain("day before Election Day");
    expect(text).toContain("Sections 32 and 33");
    expect(text).toContain("February 17–27");
    expect(text).toContain("October 19–30");
    expect(text).toContain("completed election");
    expect(body.sources.some(s => s.url.includes("SB02753F.HTM"))).toBe(true);
    expect(body.sources.some(s => s.url.includes("important-election-dates.shtml"))).toBe(true);
  });
  it("distinguishes registration submission, mail receipt, photo ID, and voting locations", () => {
    expect(text).toContain("postmark normally establishes");
    expect(text).toContain("receipt from postmark");
    expect(text).toContain("cannot reasonably obtain");
    expect(text).toContain("does not depend on Election Day participation");
    expect(text).toContain("civil commitment");
    expect(text).not.toContain("standardized early-voting hours statewide");
    expect(text).not.toContain("Registration must be received by your county voter registrar at least 30 days");
    expect(body.cta?.href).toBe("/county-elections");
  });
  it("retains exact legacy publication date while recording the actual review", () => {
    const article = ARTICLES.find(a => a.slug === "texas-election-laws-explained");
    expect(article?.publishedAt).toBe("2026-07-15T10:00:00");
    expect(article?.lastReviewedDate).toBe("2026-12-03");
    expect(article?.dateModified).toBe("2026-12-03");
    expect(body.updated).toBe("2026-12-03");
  });
});
