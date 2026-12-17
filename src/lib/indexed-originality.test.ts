import { describe, expect, it } from "vitest";
import { INDEXED_PRODUCT_BUYING_GUIDES, INDEXED_PRODUCT_COPY } from "./indexed-product-copy";
import { reviewedBuyingGuide } from "./shop-seo";
import { getEditorialDeskGuide } from "@/data/editorial-desk-guides";

describe("exact indexed originality repair", () => {
  it("keeps every reviewed product's distinct guidance tied to its actual title and source specification", () => {
    expect(Object.keys(INDEXED_PRODUCT_BUYING_GUIDES).sort()).toEqual(Object.keys(INDEXED_PRODUCT_COPY).sort());
    const choices = new Set<string>();
    for (const [id, copy] of Object.entries(INDEXED_PRODUCT_COPY)) {
      const guide = reviewedBuyingGuide({ id, title: copy.original, description: copy.anchor });
      expect(guide).toEqual(INDEXED_PRODUCT_BUYING_GUIDES[id]);
      expect(guide?.comparison.id).not.toBe(id);
      expect(INDEXED_PRODUCT_COPY[guide!.comparison.id]).toBeDefined();
      expect(guide?.choice).toBeTruthy();
      expect(guide?.check).toBeTruthy();
      choices.add(guide!.choice);
      expect(reviewedBuyingGuide({ id, title: "Changed product", description: copy.anchor })).toBeUndefined();
      expect(reviewedBuyingGuide({ id, title: copy.original, description: "Changed specifications" })).toBeUndefined();
    }
    expect(choices.size).toBe(7);
  });

  it("provides distinct record-reading cases with labeled hypotheticals or exact official evidence", () => {
    const slugs = ["energy-desk", "education-desk", "elections-desk", "civics-desk"];
    const cases = slugs.map(slug => getEditorialDeskGuide(slug)?.example);
    expect(cases.every(Boolean)).toBe(true);
    expect(new Set(cases.map(c => c?.title)).size).toBe(4);
    expect(cases[1]?.explanation).toMatch(/hypothetical/);
    const energy = getEditorialDeskGuide("energy-desk");
    expect(energy?.example?.title).toMatch(/^Worked example:.*not a live alert/);
    for (const marker of ["8 a.m. Central Standard Time", "75,148 MW", "2.95%", "not measured demand", "not an alert ERCOT issued"]) {
      expect(energy?.example?.explanation).toContain(marker);
    }
    expect(energy?.sources.map(({ href }) => href)).toEqual(expect.arrayContaining([
      "https://www.ercot.com/files/docs/2026/10/02/MORA_December2026.pdf#page=2",
      "https://www.ercot.com/gridmktinfo/dashboards/supplyanddemand",
      "https://www.ercot.com/services/comm/mkt_notices/opsmessages",
    ]));
    const elections = getEditorialDeskGuide("elections-desk");
    expect(elections?.example?.title).toMatch(/^Worked example:.*Fort Bend County/);
    for (const marker of ["Form 12-1", "Form 12-2", "334,989", "336,301", "1,312", "not votes for a candidate or measure"]) {
      expect(elections?.example?.explanation).toContain(marker);
    }
    expect(elections?.sources.map(({ href }) => href)).toEqual(expect.arrayContaining([
      "https://www.fortbendcountytx.gov/government/departments/elections-voter-registration/2026-election-results",
      "https://www.fortbendcountytx.gov/sites/default/files/document-central/document-central/elections-documents/statistics/2026/PER.pdf",
      "https://www.fortbendcountytx.gov/sites/default/files/document-central/document-central/elections-documents/elections-results/2026/Election-Reconciliation---Official-Totals_2.pdf",
    ]));
    const education = getEditorialDeskGuide("education-desk");
    expect(education?.example?.title).toMatch(/^Worked example:.*Leander ISD/);
    for (const marker of ["$0.7569", "$0.3300", "$1.0869", "$1.1169", "$3,260.70", "$3,350.70", "$3,586.77", "after applicable exemptions", "November 12"]) {
      expect(education?.example?.explanation).toContain(marker);
    }
    expect(education?.sources.map(({ href }) => href)).toEqual(expect.arrayContaining([
      "https://www.leanderisd.org/financialtransparency/",
      "https://news.leanderisd.org/board-briefs-aug-17-2026/",
      "https://tea.texas.gov/taa-letters/final-maximum-compressed-tax-rates-mcr-and-adoption-tax-rate-tax-year-2026",
    ]));
    const civics = getEditorialDeskGuide("civics-desk");
    expect(civics?.example?.title).toMatch(/^Worked example:.*HB 1056/);
    expect(civics?.example?.explanation).toMatch(/§2116\.101.*September 1, 2026.*May 1, 2027/);
    expect(civics?.sources.map(({ href }) => href)).toEqual(expect.arrayContaining([
      "https://capitol.texas.gov/billlookup/History.aspx?Bill=HB1056&LegSess=89R",
      "https://capitol.texas.gov/tlodocs/89R/billtext/html/HB01056F.HTM",
    ]));
  });
});
