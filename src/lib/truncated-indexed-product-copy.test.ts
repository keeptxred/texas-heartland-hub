import { describe, expect, it } from "vitest";
import { TRUNCATED_INDEXED_PRODUCTS } from "./truncated-indexed-product-copy";
import { INDEXED_PRODUCT_COPY, INDEXED_PRODUCT_BUYING_GUIDES } from "./indexed-product-copy";
import { seoTitle, seoDescription, seoSnippetDescription, reviewedBuyingGuide } from "./shop-seo";

describe("exact observed shortened catalog records", () => {
  for (const [id,entry] of Object.entries(TRUNCATED_INDEXED_PRODUCTS)) {
    it("uses conservative verified presentation only for "+id, () => {
      // The exact sunset-ranch source is 799 characters after live whitespace normalization.
      // Preserve the other nine exact 800-character witnesses.
      expect(entry.source.length).toBe(id === "6a7729e34c9ec38c7d0f6f86" ? 799 : 800);
      for (const title of entry.sourceTitles) {
        const p={id,title,description:entry.source};
        expect(seoTitle(p)).toBe(entry.title);
        expect(seoDescription(p)).toBe(entry.copy);
        expect(reviewedBuyingGuide(p)).toEqual(entry.guide);
        expect(seoSnippetDescription(p)).toMatch(/[.!?]$/);
        expect(seoSnippetDescription(p).length).toBeLessThanOrEqual(175);
        expect(seoDescription({...p,description:"<p>"+entry.source+"</p>"})).toBe(entry.copy);
        for(const bad of [{...p,id:"unknown"},{...p,title:title+" changed"},{...p,description:entry.source.slice(0,-1)},{...p,description:entry.source+" changed"},{...p,description:"X"+entry.source.slice(1)}]){
          expect(seoDescription(bad)).not.toBe(entry.copy);
          expect(reviewedBuyingGuide(bad)).toBeUndefined();
        }
      }
    });
  }
  it("preserves existing reviewed product and historic limitation controls", () => {
    for (const [id,entry] of Object.entries(INDEXED_PRODUCT_COPY)) {
      const p={id,title:entry.original,description:entry.anchor};
      expect(seoTitle(p)).toBe(entry.title);
      expect(seoDescription(p)).toBe(entry.copy);
      expect(reviewedBuyingGuide(p)).toEqual(INDEXED_PRODUCT_BUYING_GUIDES[id]);
    }
    expect(TRUNCATED_INDEXED_PRODUCTS["6a442df46ffc0e3b360ce6bd"].guide.choice).toMatch(/does not reconfirm/);
    expect(TRUNCATED_INDEXED_PRODUCTS["6a52e202fd678250810a14fd"].guide.choice).toMatch(/not a verified leakproof/);
    expect(TRUNCATED_INDEXED_PRODUCTS["6a52e202fd678250810a14fd"].guide.check).toMatch(/do not establish.*measured heat-retention/);
  });
});
