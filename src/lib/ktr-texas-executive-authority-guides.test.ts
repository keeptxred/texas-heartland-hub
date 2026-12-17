import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
import { ARTICLES } from "@/data/articles";
import { articleMainWordCount, hasMeaningfulArticleStructure, hasValidArticleSources } from "@/lib/article-length";

const reviewed = [
  { slug: "texas-governor-powers", publishedAt: "2026-06-26T13:00:00" },
  { slug: "texas-attorney-general-powers", publishedAt: "2026-06-26T12:00:00" },
] as const;

describe("Phase 2A — Texas executive authority guides", () => {
  for (const { slug, publishedAt } of reviewed) {
    it(`${slug} preserves publication history and contains checkable original civic value`, () => {
      const article = ARTICLES.find((row) => row.slug === slug);
      const body = ARTICLE_BODIES[slug];
      expect(article?.publishedAt).toBe(publishedAt);
      expect(body.updated).toBe("2026-12-17");
      expect(articleMainWordCount(body)).toBeGreaterThanOrEqual(950);
      expect(hasMeaningfulArticleStructure(body)).toBe(true);
      expect(hasValidArticleSources(body)).toBe(true);
      expect(body.sections.length).toBeGreaterThanOrEqual(8);
      expect(body.sources.length).toBeGreaterThanOrEqual(5);
      expect(body.sources.some(s => s.url === "https://tcss.legis.texas.gov/resources/CN/htm/CN.4.htm")).toBe(true);
    });
  }

  it("distinguishes constitutional appointments, appropriations veto and disaster statutes", () => {
    const guide = ARTICLE_BODIES["texas-governor-powers"];
    const bodyText = JSON.stringify(guide).toLowerCase();
    expect(bodyText).toContain("senate");
    expect(bodyText).toContain("appropriation");
    expect(bodyText).toContain("418");
    expect(bodyText).not.toContain("1,500 appointments per term");
    expect(guide.sources.some(s => s.url === "https://tcss.legis.texas.gov/resources/GV/htm/GV.418.htm")).toBe(true);
    expect(bodyText).toContain("reported enrolled on may 20");
    expect(bodyText).toContain("the twentieth day after adjournment at june 22");
    expect(bodyText).toContain("final disposition as vetoed");
    expect(guide.sources.some(s => s.url === "https://capitol.texas.gov/billlookup/History.aspx?Bill=HB4885&LegSess=89R")).toBe(true);
    expect(guide.sources.some(s => s.url.startsWith("https://gov.texas.gov/uploads/files/press/VETO_proclamations_SCANS_2025-06-22_"))).toBe(true);
    expect(new Set(guide.sources.map(s => s.url)).size).toBe(guide.sources.length);
  });

  it("does not mistake attorney general opinions for binding statutes or unlimited prosecutions", () => {
    const guide = ARTICLE_BODIES["texas-attorney-general-powers"];
    const bodyText = JSON.stringify(guide).toLowerCase();
    expect(bodyText).not.toContain("issue binding legal opinions");
    expect(bodyText).not.toContain("binding guidance for state officials");
    expect(bodyText).toContain("cannot create");
    expect(bodyText).toContain("local");
    expect(bodyText).toContain("visitation");
    expect(guide.sources.some(s => s.url === "https://www.texasattorneygeneral.gov/attorney-general-opinions")).toBe(true);
    expect(bodyText).toContain("it does not decide disputed facts about actual control");
    expect(bodyText).toContain("not a blanket answer for all counties");
    expect(guide.sources.some(s => s.url === "https://www.texasattorneygeneral.gov/requests/ken-paxton/rq-0643-kp")).toBe(true);
    expect(guide.sources.some(s => s.url === "https://www.texasattorneygeneral.gov/opinions/ken-paxton/kp-0547")).toBe(true);
  });
});