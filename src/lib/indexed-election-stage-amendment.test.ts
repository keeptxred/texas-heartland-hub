import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";

describe("December 17 scoped civic source examples", () => {
  it("reconciles official Harris County contest votes separately from all ballots", () => {
    const article = ARTICLE_BODIES["primary-vs-general-election"];
    const section = article.sections.find(x => x.heading.startsWith("Worked example: ballots cast"));
    const paragraphs = section?.paragraphs?.join(" ");
    expect(article.updated).toBe("2026-12-17");
    expect(section?.table?.rows).toEqual([["March 3 Republican primary","200,312","198,045","2,267"],["May 26 Republican primary runoff","146,482","145,913","569"]]);
    expect(200312 - 198045).toBe(2241 + 26);
    expect(146482 - 145913).toBe(568 + 1);
    expect(paragraphs).toContain("not statewide nomination totals");
    expect(article.sources.some(x => x.url === "https://www.harrisvotes.com/Election-Results/Archives")).toBe(true);
  });

  it("keeps the historical vote and canvass separate from the school-tax year and the Proposition 14 docket", () => {
    const source = readFileSync("src/routes/laws_.constitutional-amendments.tsx", "utf8");
    expect(source).toContain("November 4, 2025: voters decided");
    expect(source).toContain("November 19, 2025: the result was certified");
    expect(source).toContain("Tax year starting January 1, 2025");
    expect(source).toContain("made its Article 1 contingent on voter approval and the official canvass");
    expect(source).toContain("The public docket reviewed {REVIEWED_DATE} did not show a final appellate judgment");
    expect(source).toContain("https://capitol.texas.gov/tlodocs/89R/billtext/html/SJ00002F.HTM");
    expect(source).toContain("https://capitol.texas.gov/tlodocs/89R/billtext/html/SB00004F.HTM");
  });
});
