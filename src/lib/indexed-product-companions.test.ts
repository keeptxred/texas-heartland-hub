import { describe, expect, it } from "vitest";
import { INDEXED_PRODUCT_COPY } from "./indexed-product-copy";
import { seoTitle, seoDescription, seoSnippetDescription, reviewedBuyingGuide } from "./shop-seo";
import { TRUNCATED_INDEXED_PRODUCTS } from "./truncated-indexed-product-copy";
const cases=[
  {
    "id": "6a500b2ff2038250b80cad63",
    "title": "Keep Texas Red Longhorn Skull Tee",
    "copy": "A lightweight 4.3 oz cotton crew-neck tee with a vintage Keep Texas Red longhorn skull design. Ribbed collar, shoulder tape and side seams help retain shape. Machine wash cold, tumble dry low, do not bleach or dry-clean, and iron on low heat.",
    "choice": "The longhorn skull and vintage typography are the central design features. The published 4.3 oz fabric is this tee’s own specification. For a relaxed garment-dyed alternative, compare the outline-and-star design; its exact current fabric weight is not reconfirmed.",
    "check": "Compare the selected size against a tee you already wear comfortably before ordering. Fabric weight does not establish the garment's measurements or guarantee a particular fit."
  },
  {
    "id": "6a550682b08986747003b066",
    "title": "Keep Texas Red Retro Texas Sunset T-Shirt",
    "copy": "Lightweight softstyle crew-neck tee with a retro Texas sunset and Keep Texas Red lettering. Ring-spun cotton content varies by color blend. Tubular knit, ribbed collar and shoulder tape. Wash cold with similar colors, tumble dry low, do not bleach or dry-clean, and iron on low heat.",
    "choice": "The retro sunset lettering, rather than a plain Texas outline, is the main visual difference. Choose this softstyle construction for a lightweight tee, or compare the outline-and-star design for a relaxed garment-dyed alternative; its exact current fabric weight is not reconfirmed.",
    "check": "Different colors can have different fiber blends. Choose the specific color first, then check its available sizes and price; do not assume every color combination has the same composition or cost."
  },
  {
    "id": "6a466888b706a0bfc50e0a2e",
    "title": "Keep TX Red Texas Flag Outline T-Shirt",
    "copy": "Lightweight ring-spun cotton tee with the Texas flag outline, steer skull and Keep TX Red lettering. The published fabric weight is 153 g/m². Tubular knit, ribbed collar and shoulder tape. Machine wash cold with similar colors, tumble dry low, do not bleach or dry-clean, and iron on low heat.",
    "choice": "This tee combines the flag-shaped state outline, steer skull and lettering in one graphic. Its own published 153 g/m² fabric weight is about 4.5 oz/yd². Compare the garment-dyed state-outline design for a different graphic and cut; its exact current fabric weight is not reconfirmed.",
    "check": "Fabric weight is not a measure of print durability or fit. Review the chosen color's image for contrast with the flag design and check the available size before buying."
  }
];
describe("source-guarded companion buying guidance",()=>{
 for(const c of cases)it("preserves own specs and qualifies the changed target "+c.id,()=>{
  const old=INDEXED_PRODUCT_COPY[c.id],p={id:c.id,title:old.original,description:old.anchor};
  expect(seoTitle(p)).toBe(c.title);expect(seoDescription(p)).toBe(c.copy);
  const guide=reviewedBuyingGuide(p);expect(guide?.choice).toBe(c.choice);expect(guide?.check).toBe(c.check);
  expect(guide?.comparison).toEqual({id:"6a442df46ffc0e3b360ce6bd",label:"Garment-dyed outline-and-star tee"});
  expect(JSON.stringify(guide)).not.toMatch(/6\.1 oz|heavier garment|lighter than our/i);
  expect(guide?.choice).toMatch(/exact current fabric weight is not reconfirmed/);
  expect(reviewedBuyingGuide({...p,description:"Supplier source changed"})).toBeUndefined();
 });
 it("retains row46 exact historical distinction and guarded source",()=>{
  const id="6a442df46ffc0e3b360ce6bd",entry=TRUNCATED_INDEXED_PRODUCTS[id],p={id,title:entry.sourceTitles[0],description:entry.source};
  expect(seoDescription(p)).toBe(entry.copy);expect(seoSnippetDescription(p)).toBe(entry.copy);
  expect(reviewedBuyingGuide(p)?.choice).toMatch(/December 8 supplier-source review recorded 6\.1 oz/);
  expect(reviewedBuyingGuide(p)?.choice).toMatch(/does not reconfirm the precise weight/);
  expect(reviewedBuyingGuide({...p,description:entry.source+"x"})).toBeUndefined();
 });
});
