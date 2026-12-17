import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";

describe("individual Texas authority reference examples", () => {
  it("ties the same bill number to two sessions and exact official records", () => {
    const r = readFileSync("src/routes/texas-legislature.index.tsx", "utf8");
    for (const fact of ["LegSess=89R", "LegSess=892", "line-item vetoes", "campground and youth camp safety", "May 31, 2027", 'dateTime="2026-12-17"']) expect(r).toContain(fact);
  });
  it("distinguishes the inclusive franchise threshold from reporting and liability", () => {
    const a = ARTICLE_BODIES["why-texas-has-no-income-tax"];
    const rows = a.sections.find(s => s.heading.startsWith("A worked example: no tax due"))?.table?.rows;
    expect(rows?.map(r => r[0])).toEqual(["Exactly $2,650,000", "$2,650,001"]);
    expect(rows?.[0]?.[1]).toContain("Information Report is still required");
    expect(rows?.[1]?.[1]).toContain("amount owed, if any");
    expect(a.sources.some(x=>x.url.endsWith("ntd-rpt-updates-2024.php"))).toBe(true);
  });
});
