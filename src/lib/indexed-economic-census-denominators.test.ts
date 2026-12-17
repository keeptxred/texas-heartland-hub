import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
describe("authority examples: do not mix time or populations", () => {
  it("keeps a repeatable BLS snapshot with its exact population at risk", () => {
    const page = readFileSync("src/routes/texas-economy.tsx", "utf8");
    for (const value of ["laus_11202026.htm", "700,347 unemployed", "15,964,867", "Table 3", "14,500,500", "counts positions", "preliminary"]) expect(page).toContain(value);
    expect((700347 / 15964867 * 100).toFixed(1)).toBe("4.4");
  });
  it("reconciles the 2020 Texas resident and apportionment scopes", () => {
    const page = readFileSync("src/routes/data.index.tsx", "utf8");
    for (const value of ["29,183,290", "29,145,505", "37,785", "apportionment-2020-table01.pdf", "apportionment-2020-table02.pdf", "not migration"]) expect(page).toContain(value);
    expect(29183290 - 29145505).toBe(37785);
  });
});
