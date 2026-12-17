import { describe, expect, it } from "vitest";
import { getStatewideOfficeRecords } from "@/data/statewide-office-records";
import { getGovernmentEntity, governmentReviewedAt } from "@/lib/texas-government";
describe("indexed statewide office records", () => {
  it.each(["land-commissioner", "secretary-of-state", "comptroller"])("provides distinct official sources for %s", slug => {
    const guide = getStatewideOfficeRecords(slug)!;
    expect(guide.examples.length).toBeGreaterThanOrEqual(5);
    expect(guide.examples.every(record => record.url.startsWith("https://"))).toBe(true);
    expect(guide.related.length).toBeGreaterThanOrEqual(2);
    expect(governmentReviewedAt(getGovernmentEntity(slug)!)).toBe(slug === "secretary-of-state" ? "2026-11-30" : "2026-12-17");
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
  it("does not replace current officeholder records with certified winners before taking office", () => {
    const land = getGovernmentEntity("land-commissioner")!;
    const comptroller = getGovernmentEntity("comptroller")!;
    expect(land.currentOfficeholder).toBe("Dawn Buckingham");
    expect(comptroller.currentOfficeholder).toBe("Don Huffines");
    expect(land.officeholderNote).toContain("Benjamin Flores won the election for the next term");
    expect(comptroller.officeholderNote).toContain("Sarah Eckhardt won the election for the next term");
    expect(getStatewideOfficeRecords("land-commissioner")!.examples.find(x => x.url === "https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=11")?.description).toContain("5,034,502");
    expect(getStatewideOfficeRecords("comptroller")!.examples.find(x => x.url === "https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=10")?.description).toContain("5,034,423");
  });

  it("ties the exact coast project and forecast reconciliations to primary records", () => {
    const land = getStatewideOfficeRecords("land-commissioner")!;
    const comptroller = getStatewideOfficeRecords("comptroller")!;
    expect(land.examples.find(x => x.url === "https://www.myspi.org/egov/apps/document/center.egov?id=10254&view=item")?.description).toContain("Beach Access #16");
    expect(land.examples.find(x => x.url === "https://www.glo.texas.gov/about-glo/press-releases/land-commissioner-buckingham-announces-completion-accessibility")?.description).toContain("supplied part of the funding");
    expect(comptroller.examples.find(x => x.url === "https://comptroller.texas.gov/transparency/reports/biennial-revenue-estimate/2026-27/")?.description).toContain("$194.60 billion");
    const check = comptroller.examples.find(x => x.url === "https://comptroller.texas.gov/transparency/reports/certification-revenue-estimate/2026-27/")?.description;
    expect(check).toContain("$" + ((20363 - 19460) / 100).toFixed(2) + " billion");
    expect(check).toContain("$" + ((20363 - 19897) / 100).toFixed(2) + " billion");
    expect(check).toContain("is not proof of additional collections");
  });
});
