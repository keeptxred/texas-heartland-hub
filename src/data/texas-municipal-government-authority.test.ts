import { describe, expect, it } from "vitest";
import { TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES } from "./texas-municipal-government-authority";

const AUTHORITATIVE_SOURCE_HOSTS = new Set([
  "statutes.capitol.texas.gov",
  "tcss.legis.texas.gov",
  "www.sos.state.tx.us",
  "www.tshaonline.org",
  "www.tml.org",
  "www.txcourts.gov",
]);

function pageWordCount(page: (typeof TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES)[number]) {
  return [
    page.title,
    page.intro,
    page.shortAnswer,
    ...page.timeline.flatMap((item) => [item.event, item.meaning]),
    ...page.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join(" ").trim().split(/\s+/).filter(Boolean).length;
}

describe("Texas municipal government authority pages", () => {
  it("keeps every published municipal-government page substantive", () => {
    expect(TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES.length).toBe(8);
    for (const page of TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES) {
      expect(page.timeline.length, page.slug).toBeGreaterThanOrEqual(8);
      expect(page.sections.length, page.slug).toBeGreaterThanOrEqual(5);
      expect(page.faqs.length, page.slug).toBeGreaterThanOrEqual(3);
      expect(page.sources.length, page.slug).toBeGreaterThanOrEqual(5);
      expect(page.relatedLinks.length, page.slug).toBeGreaterThanOrEqual(5);
      expect(pageWordCount(page), page.slug).toBeGreaterThanOrEqual(850);
    }
  });

  it("uses authoritative state, municipal-association, judicial or archival source families", () => {
    for (const page of TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES) {
      for (const source of page.sources) {
        const host = new URL(source.href).hostname;
        // These two exact official Lufkin records support the dated council example.
        // Do not grant general authority to all videos or third-party hosts.
        const exactLufkinRecord = page.slug === "mayor-city-council-history" && [
          "https://www.youtube.com/watch?v=oCcgfzqyUYo&t=1786s",
          "https://www.cityoflufkin.com/government/council_webcasts.php",
        ].includes(source.href);
        const exactCharterArchive = page.slug === "texas-municipal-government-history" && source.href === "https://www.tsl.texas.gov/ref/citycharters";
        expect(AUTHORITATIVE_SOURCE_HOSTS.has(host) || exactLufkinRecord || exactCharterArchive, `${page.slug}: ${host}`).toBe(true);
      }
    }
  });

  it("connects municipal history to the existing local-government handbook and elections", () => {
    for (const page of TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES) {
      const hrefs = new Set(page.relatedLinks.map((link) => link.href));
      expect(hrefs.has("/issues/texas-local-government-handbook"), page.slug).toBe(true);
      expect(hrefs.has("/elections/2026"), page.slug).toBe(true);
    }
  });

  it("documents the dated Lufkin council vote without implying uniform statewide authority", () => {
    const p = TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES.find(p=>p.slug==="mayor-city-council-history")!;
    const example=p.sections[1].paragraphs.find(x=>x.startsWith("Documented example:"))!;
    expect(example).toContain("December 15, 2026");
    expect(example).toContain("29:46–29:50");
    expect(example).toContain("4–3 denial");
    expect(example).toContain("not a uniform voting rule");
    expect(p.seoTitle).toBe("Texas Mayors and City Council Powers | Keep TX Red");
    expect(p.description).toBe("How Texas mayors and city councils share authority over ordinances, budgets and appointments, and how charters and city managers shape their powers.");
    expect(p.seoTitle.length).toBeLessThanOrEqual(60);
    expect(p.description.length).toBeLessThanOrEqual(160);
    expect(p.sources.some(s=>s.href==="https://www.youtube.com/watch?v=oCcgfzqyUYo&t=1786s")).toBe(true);
    expect(p.relatedLinks.filter(l=>l.href==="/news/2026-12-17-lufkin-city-council-rejects-zoning-change-for-47-home-affordable-housing-project")).toHaveLength(1);
  });
  it("preserves source-specific procedural corrections and removes retired-election claims", () => {
    const pages = TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES;
    const prose=(slug:string)=>{const p=pages.find(p=>p.slug===slug)!;return [p.intro,p.shortAnswer,...p.sections.flatMap(s=>s.paragraphs),...p.faqs.map(q=>q.answer)].join(" ");};
    const sources=(slug:string)=>pages.find(p=>p.slug===slug)!.sources.map(s=>s.href);
    for(const p of pages) expect(prose(p.slug)).not.toMatch(/Election Central (connects|tracks|provides)/);
    expect(prose("texas-municipal-government-history")).toContain("until a 1920 court ruling");
    expect(sources("texas-municipal-government-history")).toContain("https://www.tsl.texas.gov/ref/citycharters");
    expect(prose("home-rule-general-law-cities-history")).toContain("5,000 or fewer to continue amending its charter");
    expect(prose("home-rule-general-law-cities-history")).toContain("Population alone therefore cannot establish either adoption or loss");
    expect(sources("home-rule-general-law-cities-history")).toContain("https://tcss.legis.texas.gov/resources/LG/htm/LG.9.htm");
    expect(prose("mayor-city-council-history")).toContain("not a uniform voting rule for all Texas cities");
    expect(sources("mayor-city-council-history")).toContain("https://tcss.legis.texas.gov/resources/LG/htm/LG.211.htm");
    expect(prose("city-manager-government-history")).toContain("not automatically every home-rule city");
    expect(prose("texas-municipal-courts-history")).toContain("exclusive original jurisdiction");
    expect(prose("texas-municipal-courts-history")).toContain("except where an appeal from a municipal court of record rests on an error shown in the record");
    expect(sources("texas-municipal-courts-history")).toContain("https://tcss.legis.texas.gov/resources/CR/htm/CR.45A.htm");
    expect(prose("texas-special-district-government-history")).not.toMatch(/when law and voter approval require|distinct elected boards/);
    expect(prose("texas-special-district-government-history")).toContain("after any required voter or regulatory approvals");
    expect(prose("municipal-elections-representation-history")).toContain("That provision expires January 1, 2027");
    expect(prose("municipal-elections-representation-history")).toContain("not an unrestricted choice for every municipality");
    expect(sources("municipal-finance-tax-debt-history").join(" ")).not.toContain("LG.1331");
    expect(sources("municipal-finance-tax-debt-history")).toContain("https://tcss.legis.texas.gov/resources/GV/htm/GV.1251.htm");
    expect(prose("municipal-finance-tax-debt-history")).toContain("exempts refunding bonds and certain limited building-repair bonds");
    expect(prose("municipal-finance-tax-debt-history")).toContain("protest-election provisions");
  });
  it("uses unique slugs, titles and descriptions", () => {
    const slugs = TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES.map((page) => page.slug);
    const titles = TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES.map((page) => page.seoTitle);
    const descriptions = TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES.map((page) => page.description);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});
