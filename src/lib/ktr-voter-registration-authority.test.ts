import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
import { ARTICLES } from "@/data/articles";
import { articleMainWordCount, hasMeaningfulArticleStructure, hasValidArticleSources } from "@/lib/article-length";

describe("Phase 2A Texas voter registration authority", () => {
  const slug = "texas-voter-registration-guide";
  const body = ARTICLE_BODIES[slug];

  it("preserves the actual 2026 publication date and records the factual revision", () => {
    const meta = ARTICLES.find(article => article.slug === slug);
    expect(meta?.publishedAt).toBe("2026-05-27T19:00:00");
    expect(meta?.date).toBe("May 27, 2026");
    expect(body.updated).toBe("2026-12-21");
    expect(JSON.stringify(body)).toContain("turns 18 by that date");
    expect(JSON.stringify(body)).toContain("fourth business day after the fax is received");
    expect(JSON.stringify(body)).toContain("main early voting polling place during early voting");
  });

  it("offers a structured primary-source civic reference rather than an abbreviated ID list", () => {
    expect(hasMeaningfulArticleStructure(body)).toBe(true);
    expect(hasValidArticleSources(body)).toBe(true);
    expect(articleMainWordCount(body)).toBeGreaterThanOrEqual(800);
    expect(body.sections.length).toBeGreaterThanOrEqual(8);
    expect(body.sources.length).toBeGreaterThanOrEqual(7);
    expect(body.sources.some(source => source.url.includes("EL.13.htm"))).toBe(true);
    expect(body.sources.some(source => source.url.includes("/voting/need-id"))).toBe(true);
    expect(body.sources.some(source => source.url.includes("election-advisory-no-2026-21"))).toBe(true);
  });

  it("does not misstate the mail deadline, online registration, county moves or photo ID", () => {
    const s = JSON.stringify(body).toLowerCase();
    expect(s).not.toContain("must be received by the county voter registrar at least 30");
    expect(s).not.toContain("must mail or hand-deliver a paper application");
    expect(s).toContain("postmark");
    expect(s).toContain("october 5, 2026");
    expect(s).toContain("17 years and 10 months");
    expect(s).toContain("reasonable impediment declaration");
    expect(s).toContain("limited ballot");
    expect(s).toContain("driver-license");
    expect(s).toContain("texas.gov");
  });
  it("distinguishes county-move limited ballots from ordinary voting and checks the actual statute", () => {
    const passage = body.sections.find(section => section.heading.includes("Moving or changing"))!.paragraphs!.join(" ");
    for (const detail of [
      "would have qualified to vote in the former county if still residing there",
      "was registered there when offering to vote or applying in the new county",
      "does not have an effective new-county registration by Election Day",
      "main early voting polling place during early voting",
      "mail also requires Chapter 82 eligibility",
      "territorial units shared by the former and new residence",
      "not every local contest",
      "Section 112.003",
      "same election precinct",
      "former registration is effective",
    ]) expect(passage).toContain(detail);
    expect(passage).not.toContain("election-advisory-no-2026-24");
    expect(body.sources.some(source => source.url === "https://tcss.legis.texas.gov/resources/EL/htm/EL.112.htm")).toBe(true);
  });

  it("identifies statutory supporting ID requirements without an address-match or blanket substitute rule", () => {
    const passage = body.sections.find(section => section.heading.includes("cannot reasonably obtain"))!.paragraphs!.join(" ");
    expect(passage).toContain("requires the voter's name and an address on a government document (including a voter-registration certificate), current utility bill, bank statement, government check or paycheck");
    expect(passage).toContain("A certified domestic birth certificate or another court-admissible document establishing birth and identity is a separate category");
    expect(passage).toContain("the address need not match the voter registration address");
    expect(passage).toContain("not a universal substitute for photo ID");
    expect(passage).not.toMatch(/address must match|any supporting document/i);
    expect(body.sources.some(source => source.url === "https://tcss.legis.texas.gov/resources/EL/htm/EL.63.htm")).toBe(true);
    expect(body.sources.some(source => source.url === "https://www.sos.texas.gov/elections/forms/pol-sub/7-62.pdf")).toBe(true);
  });

  it("keeps the historical November example separate from the actual May 2027 calendar", () => {
    const passage = body.sections.find(section => section.heading.includes("Calculate the effective date"))!.paragraphs!.join(" ");
    expect(passage).toContain("That date is historical");
    expect(passage).toContain("April 1, 2027 is the registration or effective address-change deadline for elections held on that uniform date");
    expect(passage).toContain("Local election schedules vary");
    expect(body.sources.some(source => source.url === "https://www.sos.texas.gov/election-advisories/may-1-2027-election")).toBe(true);
    expect(body.editorNote).toContain("Targeted December 21, 2026");
    expect(body.editorNote).toContain("earlier full review remains dated December 8");
  });

});
