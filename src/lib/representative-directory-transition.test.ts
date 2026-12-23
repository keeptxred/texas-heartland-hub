import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const source = readFileSync("src/routes/representatives.tsx", "utf8");
const registry = JSON.parse(readFileSync("scripts/authority/indexed-reference-review.json", "utf8"));
const markers = ["Who represents my Texas address?","https://wrm.capitol.texas.gov/home/","https://www.house.gov/representatives/find-your-representative","does not determine representation from a street address","January 2, 2027","run the official lookup again","webmaster does not forward constituent messages","not a new roster-wide review","U.S. House — Current Texas Delegation"];
const hasGuide = (input: string) => markers.every((marker) => input.includes(marker));
describe("representative directory current member lookup", () => {
  it("contains distinct current and 2026 lookup guidance", () => {
    expect(hasGuide(source)).toBe(true);
    for (const marker of markers) expect(hasGuide(source.split(marker).join(""))).toBe(false);
    expect(source).toContain('DIRECTORY_SOURCING_UPDATED = "2026-12-17"');
    expect(source).toContain('CONGRESSIONAL_LOOKUP_REVIEWED = "2026-12-22"');
    expect(source).toContain("Directory membership and vacancies were separately verified December 8, 2026");
    expect(source).not.toContain('U.S. House — Complete Texas Delegation');
  });
  it("retains the scope and review cadence and enrolls both exact government sources", () => {
    const row = registry.records.find((r: {path: string}) => r.path === "/representatives");
    expect(row.reviewed).toBe("2026-12-08");
    expect(row.reviewDays).toBe(30);
    expect(row.sources).toContain("https://wrm.capitol.texas.gov/home/");
    expect(row.sources).toContain("https://www.house.gov/representatives/find-your-representative");
    expect(registry.records.length).toBe(78);
  });
});