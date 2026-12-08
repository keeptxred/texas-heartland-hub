import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getEditorialDeskGuide } from "@/data/editorial-desk-guides";
import { getStatewideOfficeRecords } from "@/data/statewide-office-records";

describe("exact cohort public trust and reciprocal references", () => {
  it("links the known historical officeholder appointment and university appointment from their topical guides", () => {
    expect(getStatewideOfficeRecords("comptroller")?.related.some(item => item.href.includes("don-huffines-to-serve-as-new-texas-comptroller"))).toBe(true);
    expect(getEditorialDeskGuide("education-desk")?.references.some(item => item.href.includes("unt-appoints-scholar-focused"))).toBe(true);
  });
  it("adds matching visible and structured organization attribution to the three indexed agency guides and property policy", () => {
    const agency = readFileSync("src/routes/texas-government.agencies.$agencySlug.tsx", "utf8");
    expect(agency).toContain('indexedProfile ? loaderData.reviewed');
    expect(agency).toContain('name: "Keep TX Red", url:');
    expect(agency).toContain('Submit a correction');
    const issue = readFileSync("src/routes/issues/$slug.tsx", "utf8");
    expect(issue).toContain('guide.slug === "texas-property-tax-relief"');
    expect(issue).toContain('"@type": "BreadcrumbList"');
    expect(issue).toContain('Submit a correction');
  });
});
