import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { SEARCH_RECOVERY_AUTHORITY_GUIDES } from "@/data/search-recovery-authority";
import { searchRecoveryAuthorityHead } from "@/components/search-recovery-authority-page";

describe("indexed legislative source comparison", () => {
  it("documents like-for-like official fiscal estimates and limitations", () => {
    const guide = SEARCH_RECOVERY_AUTHORITY_GUIDES["texas-bill-fiscal-notes"];
    const body = guide.sections.flatMap(section => section.paragraphs).join(" ");
    expect(guide.updated).toBe("2026-12-17");
    expect(body).toContain("$7,568,572,060");
    expect(body).toContain("$8,381,506,751");
    expect(body).toContain("$" + (8381506751 - 7568572060).toLocaleString("en-US"));
    const differences = [4033729029 - 3626701227, 4347777722 - 3941870833];
    for (const difference of differences) {
      expect(body).toContain("$" + difference.toLocaleString("en-US"));
    }
    expect(differences[0] + differences[1]).toBe(8381506751 - 7568572060);
    expect(body).toContain("do not pull in columns from the separate All Funds table");
    expect(body).toContain("Do not treat the difference as actual money spent");
    expect(guide.sources.some(source => source.url.endsWith("HB00002I.HTM"))).toBe(true);
    expect(guide.sources.some(source => source.url.endsWith("HB00002A.pdf"))).toBe(true);
  });
  it("distinguishes unopposed precinct-chair declarations from elections", () => {
    const guide = SEARCH_RECOVERY_AUTHORITY_GUIDES["texas-precinct-chairs-county-parties"];
    expect(guide.sections.flatMap(section => section.paragraphs).join(" ")).toContain("§171.0221");
    expect(guide.faq.find(item => item.q === "How is a precinct chair chosen?")?.a).toContain("without an election for that office");
  });
  it("identifies the actual session and records the governor's action", () => {
    const guide = SEARCH_RECOVERY_AUTHORITY_GUIDES["how-to-read-a-texas-bill"];
    const body = guide.sections.flatMap(section => section.paragraphs).join(" ");
    expect(guide.updated).toBe("2026-12-17");
    expect(body).toContain("June 20, 2025");
    expect(body).toContain("§48.1581 (support staff retention allotment) took effect September 1, 2025");
    expect(body).toContain("§48.112(c) and (d) took effect September 1, 2026");
    expect(guide.sources.some(source => source.url.endsWith("HB00002F.HTM"))).toBe(true);
    expect(guide.sources.some(source => source.url.includes("BillStages.aspx?Bill=HB2&LegSess=89R"))).toBe(true);
    expect(guide.sources.some(source => source.url.includes("Bill=HB2&LegSess=89R"))).toBe(true);
  });
  it("provides a clearly hypothetical property-tax policy calculation instead of draft instructions", () => {
    const source = readFileSync("src/data/issue-guide-priority-upgrades.ts", "utf8");
    expect(source).toContain("$1,056");
    expect(source).toContain("tax rose $56");
    expect(220000 / 100 * 0.48 - 200000 / 100 * 0.50).toBe(56);
    expect(source).not.toContain("KTR should report the levy");
    expect(readFileSync("src/data/issue-guide-property-tax-policy-patch.ts", "utf8")).not.toContain("same search intent");
  });
  it.each(["texas-lobbying-2026", "texas-campaign-finance-2026", "texas-bill-fiscal-notes", "how-to-read-a-texas-bill", "texas-precinct-chairs-county-parties"])("attributes %s to the actual publisher organization", (slug) => {
    const head = searchRecoveryAuthorityHead(SEARCH_RECOVERY_AUTHORITY_GUIDES[slug]);
    const article = head.scripts.map(script => JSON.parse(script.children)).find(schema => schema["@type"] === "Article");
    expect(article.author).toMatchObject({ "@type": "Organization", name: "Keep TX Red", url: "https://keeptxred.com/about" });
    expect(article.author["@id"]).toBe("https://keeptxred.com/#organization");
  });
});
