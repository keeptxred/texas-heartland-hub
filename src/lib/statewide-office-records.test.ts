import { describe, expect, it } from "vitest";
import { getStatewideOfficeRecords } from "@/data/statewide-office-records";
import { getGovernmentEntity, governmentReviewedAt } from "@/lib/texas-government";
describe("indexed statewide office records", () => {
  it.each(["land-commissioner", "secretary-of-state", "comptroller"])("provides distinct official sources for %s", slug => {
    const guide = getStatewideOfficeRecords(slug)!;
    expect(guide.examples.length).toBeGreaterThanOrEqual(5);
    expect(guide.examples.every(record => record.url.startsWith("https://"))).toBe(true);
    expect(guide.related.length).toBeGreaterThanOrEqual(2);
    expect(governmentReviewedAt(getGovernmentEntity(slug)!)).toBe("2026-11-30");
  });
  it("separates an SOS Certificate of Fact from a Comptroller termination status certificate", () => {
    const examples = getStatewideOfficeRecords("secretary-of-state")!.examples;
    expect(examples.find(x => x.url.endsWith("/search-and-order-records"))?.description).toContain("Certificate of Fact");
    const taxRecord = examples.find(x => x.url.endsWith("/certificate-letter-request.php"));
    expect(taxRecord?.description).toContain("Certificate of Account Status");
    expect(taxRecord?.description).toContain("ordinary tax-account search printout is not that certificate");
  });
  it("distinguishes local property tax and updated business filing services", () => {
    expect(getStatewideOfficeRecords("comptroller")!.distinction).toContain("does not set local property tax rates");
    expect(getStatewideOfficeRecords("secretary-of-state")!.examples.some(record => record.description.includes("September 29, 2026"))).toBe(true);
  });
});
