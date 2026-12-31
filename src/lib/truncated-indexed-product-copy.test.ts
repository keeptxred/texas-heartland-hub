import { describe, expect, it } from "vitest";
import { TRUNCATED_INDEXED_PRODUCTS, REVIEWED_KISS_CUT_BUYER_IDS, reviewedKissCutBuyerOptions, PRINTIFY_KISS_CUT_GUIDE, isReviewedPrintifyMockup } from "./truncated-indexed-product-copy";
import { parseProductVariantOptions } from "./product-variant-options";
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

describe("exact six stickers: current price-per-size and cut dimensions", () => {
  const offers = [
    {id:45754,color:"White",size:'6" × 6"',price:7.31},
    {id:45750,color:"White",size:'3" × 3"',price:5.99},
    {id:45748,color:"White",size:'2" × 2"',price:5.22},
    {id:45752,color:"White",size:'4" × 4"',price:6.57}
  ];
  it("reports actual enabled prices in size order, with no fabricated backing", () => {
    expect(REVIEWED_KISS_CUT_BUYER_IDS).toHaveLength(6);
    for(const id of REVIEWED_KISS_CUT_BUYER_IDS) {
      expect(reviewedKissCutBuyerOptions(id,offers)?.map(o=>[o.id,o.price])).toEqual([[45748,5.22],[45750,5.99],[45752,6.57],[45754,7.31]]);
    }
    const sunset = offers.map(o=>({id:o.id, ...parseProductVariantOptions(o.size+" / White",o.size), price:o.price}));
    expect(reviewedKissCutBuyerOptions("6a7729e34c9ec38c7d0f6f86",sunset)?.map(o=>[o.id,o.color,o.size,o.price])).toEqual([
      [45748,"White",'2" × 2"',5.22],[45750,"White",'3" × 3"',5.99],[45752,"White",'4" × 4"',6.57],[45754,"White",'6" × 6"',7.31]
    ]);
    expect(PRINTIFY_KISS_CUT_GUIDE).toBe("https://help.printify.com/hc/en-us/articles/4483637274257-What-are-the-recommended-guidelines-for-stickers");
  });
  it("rejects unknown products and source drift rather than inventing current variants", () => {
    const id=REVIEWED_KISS_CUT_BUYER_IDS[0];
    expect(reviewedKissCutBuyerOptions("6a7729ef3a11d8b52806127a",offers)).toBeNull();
    expect(reviewedKissCutBuyerOptions("6a772a1f5993eeb5300e8a99",offers)).toBeNull();
    for(const bad of [offers.slice(1),[...offers,offers[0]],offers.map(o=>({...o,color:"Transparent"})),
      offers.map(o=>({...o,id:1})),offers.map(o=>({...o,size:'2" × 2"'})),offers.map(o=>({...o,price:0})),offers.map(o=>({...o,price:NaN}))]) {
      expect(reviewedKissCutBuyerOptions(id,bad)).toBeNull();
    }
  });
});

describe("exact reviewed sticker mockup provenance", () => {
  const id = REVIEWED_KISS_CUT_BUYER_IDS[0];
  const mock = "https://images.printify.com/mockup/" + id + "/45748/16655/view.jpg?camera_label=front";
  it("labels exact supplier hosting without inferring rights or dimensions", () => {
    expect(isReviewedPrintifyMockup(id,mock)).toBe(true);
    for (const url of [mock.replace("https:","http:"),mock.replace("images.printify.com","images.printify.com.example"),mock.replace("https://","https://name@"),mock.replace(id,REVIEWED_KISS_CUT_BUYER_IDS[1]),mock.replace("view.jpg","view.svg"),"not a URL",mock.replace("/mockup/","/other/")]) expect(isReviewedPrintifyMockup(id,url)).toBe(false);
    expect(isReviewedPrintifyMockup("other",mock)).toBe(false);
  });
});
