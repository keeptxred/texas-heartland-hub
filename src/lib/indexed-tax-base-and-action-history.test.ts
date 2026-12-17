import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
describe("authority worked examples retain record and calculation scope", () => {
  it("distinguishes exemption base and tax due in a one-unit example", () => {
    const text = readFileSync("src/data/issue-guide-property-tax-policy-patch.ts", "utf8");
    for (const value of ["$150,000 minus $125,000 leaves $25,000", "not the amount of tax saved", "January 1, 2026", "HB00009F.HTM", "HJ00001F.HTM", "#11.145"]) expect(text).toContain(value);
  });
  it("distinguishes House passage, enrollment, signing and section-specific dates", () => {
    const body = ARTICLE_BODIES["texas-political-terminology"];
    const section = body.sections.find(s => s.heading === "Read one action history from calendar to effective date");
    expect(section?.table?.rows).toHaveLength(3);
    expect(section?.table?.rows[2]?.[1]).toContain("except Section 4.020, which took effect September 1, 2026");
    expect(body.sources.some(s => s.url.includes("Bill=HB8&LegSess=892"))).toBe(true);
  });
});
