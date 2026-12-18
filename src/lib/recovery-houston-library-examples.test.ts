import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INDEXED_RECOVERY_LASTMOD } from "./indexed-recovery-lastmod";
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
describe("Exact Recovery 3 public-library examples", () => {
  it("uses the adopted baseline and distinguishes the current-budget comparison", () => {
    const source = read("../routes/houston.tsx");
    const values = source.match(/fy26Adopted: (\d+), fy26Current: (\d+), fy27Adopted: (\d+)/)?.slice(1).map(Number);
    expect(values).toEqual([50056632,50531503,50531503]);
    expect(values![2] - values![0]).toBe(474871);
    expect(((values![2] - values![0])/values![0]*100).toFixed(2)).toBe("0.95");
    expect(values![2] - values![1]).toBe(0);
    expect(source).toContain("LIBRARY_ADOPTED_CHANGE / HOUSTON_LIBRARY_BUDGET.fy26Adopted");
    expect(source).toContain("https://www.houstontx.gov/budget/27budadopt/II_GFS.pdf#page=2");
    expect(source).toContain("Neither measures total library resources, actual expenditures");
    expect(INDEXED_RECOVERY_LASTMOD["/houston"]).toBe("2026-12-17");
  });
  it("attaches both official complete-address results and preserves their limits", () => {
    const source = read("../routes/find-representative.tsx");
    for (const text of ["U.S. House 18, Texas House 147, Texas Senate 13","U.S. House 38, Texas House 133, Texas Senate 17","https://wrm.capitol.texas.gov/map?address=5300+Caroline+St&city=Houston&zip=77004","https://wrm.capitol.texas.gov/map?address=609+N+Eldridge+Pkwy&city=Houston&zip=77079","https://houstonlibrary.org/all-locations","who is on a future ballot, or where to vote"]) expect(source).toContain(text);
    expect(read("../routes/sitemap-pages[.]xml.ts")).toContain('"/find-representative": toIsoDate("2026-12-17")');
  });
});
