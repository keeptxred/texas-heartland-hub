import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Happening Now primary-record explainer", () => {
  const route = readFileSync(new URL("./happening-now.tsx", import.meta.url), "utf8");

  it("keeps the historical exercise distinct from the rolling feed and names two official records", () => {
    const example = route.split('aria-labelledby="read-bill-update"')[1]?.split("</aside>")[0];
    expect(example).toBeTruthy();
    expect(example).toContain("past example, not an item in today’s feed");
    expect(example).toContain("signing school-finance HB 2 on June 20, 2025");
    expect(example).toContain("September 1, 2025 for Article 7, with exceptions");
    expect(example).toContain("September 1, 2028 for Section 5.19");
    expect(example).toContain("History.aspx?Bill=HB2&amp;LegSess=89R");
    expect(example).toContain("/tlodocs/89R/billtext/html/HB00002F.htm");
  });
});
