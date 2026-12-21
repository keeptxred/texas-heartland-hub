import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SEARCH_RECOVERY_AUTHORITY_GUIDES, SEARCH_RECOVERY_AUTHORITY_SLUGS } from "@/data/search-recovery-authority";

const allowedPrimaryDomains = [
  "ethics.state.tx.us",
  "www.ethics.texas.gov",
  "www.ethics.state.tx.us",
  "webservices.ethics.state.tx.us",
  "statutes.capitol.texas.gov",
  "capitol.texas.gov",
  "lbb.texas.gov",
  "www.lbb.texas.gov",
  "comptroller.texas.gov",
  "www.sos.state.tx.us",
  "www.sos.texas.gov",
  "tcss.legis.texas.gov",
  "sos.state.tx.us",
  "lrl.texas.gov",
  "www.lrl.texas.gov",
];

function wordCount(guide: (typeof SEARCH_RECOVERY_AUTHORITY_GUIDES)[string]) {
  return [
    guide.title,
    guide.dek,
    ...guide.keyTakeaways,
    ...guide.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.bullets ?? [])]),
    ...guide.faq.flatMap((item) => [item.q, item.a]),
    guide.methodology,
  ].join(" ").split(/\s+/).filter(Boolean).length;
}

describe("KTR search-recovery authority guides", () => {
  it("uses the individual verified date for each public government reference sitemap entry", () => {
    const sitemap = readFileSync("src/routes/sitemap-government[.]xml.ts", "utf8");
    expect(sitemap).toContain("toIsoDate(SEARCH_RECOVERY_AUTHORITY_GUIDES[slug].updated)");
    expect(sitemap).not.toContain('lastmod: "2026-09-28"');
    expect(SEARCH_RECOVERY_AUTHORITY_GUIDES["texas-lobbying-2026"].updated).toBe("2026-12-03");
    for (const [slug, guide] of Object.entries(SEARCH_RECOVERY_AUTHORITY_GUIDES)) {
      expect(guide.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(guide.slug).toBe(slug);
    }
  });

  it("2026 lobbying authority links directly to original registries and does not invent exact amounts", () => {
    const guide = SEARCH_RECOVERY_AUTHORITY_GUIDES["texas-lobbying-2026"];
    const article = [guide.dek, ...guide.sections.flatMap((s) => s.paragraphs)].join(" ");
    expect(article).toContain("1A Smart Start LLC");
    expect(article).toContain("June 7, 2026");
    expect(article).toContain("printed timestamp");
    expect(article.toLowerCase()).toContain("not a complete annual total");
    expect(article).not.toContain("The long-term KTR product");
    expect(guide.sources.some((s) => s.url === "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.xlsx")).toBe(true);
    expect(guide.sources.some((s) => s.url === "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.pdf")).toBe(true);
    expect(guide.sources.some((s) => s.url.includes("LobbyExpendituresByCategory.pdf"))).toBe(true);
    expect(guide.sources.every((s) => !s.url.includes("webservices.ethics.state.tx.us"))).toBe(true);
  });

  it("qualifies the 2026 lobby thresholds, time calculation and initial activity reporting period", () => {
    const guide = SEARCH_RECOVERY_AUTHORITY_GUIDES["texas-lobbying-2026"];
    const rules = guide.sections.find((section) => section.heading === "2026 registration thresholds and important exceptions")!;
    const text = rules.paragraphs.join(" ");
    expect(text).toContain("more than $650");
    expect(text).toContain("more than $1,200");
    expect(text).toContain("compensation or reimbursement threshold is crossed but the expenditure threshold is not");
    expect(text).toContain("40 hours or fewer per calendar quarter, counting preparation");
    expect(text).toContain("a day with more than eight lobbying hours counts as eight");
    expect(text).not.toMatch(/40 hours.{0,80}(?:regardless of|even when exceeding) the expenditure threshold/i);
    const faq = guide.faq.find((item) => item.q.startsWith("Who must register"))!;
    expect(faq.a).toContain("only when the expenditure threshold has not been crossed");
    expect(faq.a).toContain("preparation counts");
    const reporting = guide.sections.find((section) => section.heading === "Activity reports, reporting deadlines and public-record limits")!.paragraphs.join(" ");
    expect(reporting).toContain("November 10, 2026 deadline covers October 1–31 for an ongoing monthly filer, or January 1–October 31");
    expect(reporting).toContain("first activity report");
    expect(reporting).not.toContain("November 10, 2026 monthly activity deadline covers October 2026.");
    expect(guide.sources.map((source) => source.url)).toEqual(expect.arrayContaining([
      "https://www.ethics.texas.gov/wp-content/uploads/2026/11/lobby_guide.pdf#page=8",
      "https://www.ethics.texas.gov/wp-content/uploads/2026/08/s26lobby.pdf#page=2",
      "https://www.ethics.texas.gov/legal/rules/proposed-adopted/",
    ]));
    expect(guide.updated).toBe("2026-12-03");
  });

  it("matches modern TEC campaign search and distinguishes duplicates, corrections and paper records", () => {
    const guide = SEARCH_RECOVERY_AUTHORITY_GUIDES["texas-campaign-finance-2026"];
    const article = guide.sections.flatMap((section) => section.paragraphs).join(" ");
    const search = guide.sections.find((section) => section.heading === "Start with the filer, not a headline")!.paragraphs.join(" ");
    expect(search).toContain("surname or an organization's name");
    expect(search).toContain("report number, filer ID or PAC acronym");
    expect(search).toContain("unique TEC filer ID");
    expect(search).toContain("appearances of a named party in other filers' records");
    expect(article).not.toContain("treasurer name");
    expect(search).toContain("no individual contribution or expenditure details from paper-filed reports");
    expect(search).toContain("only their reported totals");
    const duplicates = guide.sections.find((section) => section.heading === "Why the same transaction can appear more than once")!.paragraphs.join(" ");
    expect(duplicates).toContain("leaving the Include Duplicate Reports checkbox unchecked omits these special-report entries");
    expect(duplicates).toContain("latest corrected version");
    expect(duplicates).not.toMatch(/(?:checking|enabling) the Include Duplicate Reports checkbox omits/i);
    const help = guide.sources.find((source) => source.name.includes("Campaign Finance Search Help"))!;
    expect(help.url).toBe("https://www.ethics.texas.gov/data-reports/campaign-finance/search/help/");
    expect(guide.sources.map((source) => source.url)).toEqual(expect.arrayContaining([
      "https://www.ethics.texas.gov/data-reports/campaign-finance/search/",
      "https://www.ethics.texas.gov/data-reports/campaign-finance/contributions-maintained/",
      "https://www.ethics.texas.gov/filers/local/campaign/",
      "https://votetravis.gov/candidates-office-holders/campaign-finance/",
    ]));
    expect(new Set(guide.sources.map((source) => source.url)).size).toBe(guide.sources.length);
    expect(article).toContain("November 11, 2021 – Present");
    expect(article).toContain("These are illustrative figures");
    expect(guide.updated).toBe("2026-11-25");
  });

  it("rulemaking guide distinguishes statutory timing and links current official sources", () => {
    const guide = SEARCH_RECOVERY_AUTHORITY_GUIDES["texas-rulemaking"];
    const text = guide.sections.flatMap((section) => section.paragraphs).join(" ");
    expect(text).toContain("§2001.023");
    expect(text).toContain("30 days");
    expect(text).toContain("six months");
    expect(text).toContain("20 days");
    expect(text).toContain("120 days");
    expect(text).toContain("60 days");
    expect(text).toContain("§2001.037");
    expect(text).not.toContain("higher-value product");
    expect(guide.sources.some((source) => source.url === "https://www.sos.texas.gov/rules-and-meetings")).toBe(true);
    expect(guide.sources.some((source) => source.url === "https://tcss.legis.texas.gov/resources/GV/htm/GV.2001.htm")).toBe(true);
    expect(guide.sources.every((source) => !source.url.includes("sos.state.tx.us"))).toBe(true);
  });

  it("ships exactly the eight deliberately selected guides", () => {
    expect(SEARCH_RECOVERY_AUTHORITY_SLUGS).toHaveLength(8);
    expect(new Set(SEARCH_RECOVERY_AUTHORITY_SLUGS).size).toBe(8);
  });

  for (const [slug, guide] of Object.entries(SEARCH_RECOVERY_AUTHORITY_GUIDES)) {
    it(`${slug} clears the authority quality floor`, () => {
      expect(guide.slug).toBe(slug);
      const verifiedReviewDates: Record<string, string> = {
        "texas-lobbying-2026": "2026-12-03",
        "texas-rulemaking": "2026-12-03",
        "how-to-read-a-texas-bill": "2026-12-17",
        "texas-bill-fiscal-notes": "2026-12-17",
        "texas-campaign-finance-2026": "2026-11-25",
        "texas-precinct-chairs-county-parties": "2026-12-08",
      };
      expect(guide.verified ?? guide.updated).toBe(verifiedReviewDates[slug] ?? "2026-09-28");
      expect(guide.keyTakeaways.length).toBeGreaterThanOrEqual(5);
      expect(guide.sections.length).toBeGreaterThanOrEqual(5);
      expect(guide.faq.length).toBeGreaterThanOrEqual(4);
      expect(guide.sources.length).toBeGreaterThanOrEqual(3);
      expect(wordCount(guide)).toBeGreaterThanOrEqual(500);
      for (const source of guide.sources) {
        expect(source.url.startsWith("https://")).toBe(true);
        const isExactLocalFilingSource = slug === "texas-campaign-finance-2026" &&
          source.url === "https://votetravis.gov/candidates-office-holders/campaign-finance/";
        if (!isExactLocalFilingSource) {
          expect(allowedPrimaryDomains).toContain(new URL(source.url).hostname);
        }
      }
    });
  }
});
