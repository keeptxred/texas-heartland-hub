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

  it("provides clearly hypothetical, distinct record-reading cases for the four indexed editorial desks", () => {
    const slugs = ["energy-desk", "education-desk", "elections-desk", "civics-desk"];
    const cases = slugs.map(slug => getEditorialDeskGuide(slug)?.example);
    expect(cases.every(Boolean)).toBe(true);
    expect(new Set(cases.map(c => c?.title)).size).toBe(4);
    for (const c of cases) expect(c?.explanation).toMatch(/hypothetical|illustrative scenario|not a claim/);
  });
});
