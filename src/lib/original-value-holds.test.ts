import { describe, expect, it } from "vitest";
import { isOriginalValueHeld, applyOriginalValueHoldResponse, ORIGINAL_VALUE_DISPOSITIONS, originalValueRobotsHeader, validOriginalValueRecovery, type OriginalValueRecord } from "./original-value-holds";
import { renderUrlset } from "./sitemap-shared";
import { seoDescription, seoTitle, reviewedBuyingGuide } from "./shop-seo";
import { TRUNCATED_INDEXED_PRODUCTS } from "./truncated-indexed-product-copy";
const products = [
  "6a7729ef3a11d8b52806127a",
  "6a7729579c124578e70819ed",
  "6a77289532d12112860f3a75",
  "6a772a363a11d8b5280612e0",
  "6a772a1f5993eeb5300e8a99",
  "6a772a079c124578e7081a6b",
  "6a772a29b6791b0a710d9826",
  "6a7729e34c9ec38c7d0f6f86"
] as const;
const noHold = [products[0],products[4]];
describe("exact reader-value repair and temporary hold", () => {
  it("holds exactly six witnessed product paths and the witnessed committee directory, not other sections", () => {
    expect(ORIGINAL_VALUE_DISPOSITIONS).toHaveLength(7);
    expect(new Set(ORIGINAL_VALUE_DISPOSITIONS.map(x=>x.path)).size).toBe(7);
    for (const id of products) expect(isOriginalValueHeld("/shop/"+id)).toBe(!noHold.includes(id as typeof noHold[number]));
    for (const path of ["/shop","/shop/checkout","/news","/elections","/shop/"+products[1]+"/extra","/SHOP/"+products[1],"/shop/"+products[1]+"?q=1"]) expect(isOriginalValueHeld(path)).toBe(false);
  });
  it("holds only the exact committee directory and leaves all committee details and legislative routes eligible under their existing policies", () => {
    const directory="/texas-legislature/committees";
    const detail=directory+"/natural-resources";
    expect(isOriginalValueHeld(directory)).toBe(true);
    for(const path of [detail,"/texas-legislature","/bills",directory+"/",directory+"?q=1"]) expect(isOriginalValueHeld(path)).toBe(false);
    const raw=new Response("<main>Committee directory</main>",{headers:{"content-type":"text/html"}});
    expect(applyOriginalValueHoldResponse(directory,raw,true).headers.get("x-robots-tag")).toBe("noindex, follow");
    expect(applyOriginalValueHoldResponse(detail,raw,true)).toBe(raw);
    const xml=renderUrlset([{loc:"https://keeptxred.com"+directory},{loc:"https://keeptxred.com"+detail},{loc:"https://keeptxred.com/texas-legislature"}]);
    expect(xml).not.toContain("<loc>https://keeptxred.com"+directory+"</loc>");
    expect(xml).toContain("<loc>https://keeptxred.com"+detail+"</loc>");
    expect(xml).toContain("<loc>https://keeptxred.com/texas-legislature</loc>");
  });
  it("preserves existing robots restrictions and does not convert nofollow into follow", () => {
    expect(originalValueRobotsHeader(null)).toBe("noindex, follow");
    expect(originalValueRobotsHeader("nofollow")).toBe("nofollow, noindex");
    expect(originalValueRobotsHeader("none")).toBe("none");
    expect(originalValueRobotsHeader("noindex, nofollow")).toBe("noindex, nofollow");
  });
  it("sets noindex for actual exact HTML responses and leaves all nonreader dispositions unchanged", () => {
    const path="/shop/"+products[1];
    const original=new Response("<main>Checkout reader</main>",{headers:{"content-type":"text/html","cache-control":"public, max-age=300"}});
    const held=applyOriginalValueHoldResponse(path,original,true);
    expect(held.status).toBe(200);
    expect(held.headers.get("x-robots-tag")).toBe("noindex, follow");
    expect(held.headers.get("cache-control")).toBe("no-store");
    expect(held.headers.get("content-type")).toBe("text/html");
    for(const response of [new Response(null,{status:301,headers:{location:"/shop"}}),new Response("Gone",{status:410,headers:{"content-type":"text/html"}}),new Response("{}",{headers:{"content-type":"application/json"}})]) expect(applyOriginalValueHoldResponse(path,response,true)).toBe(response);
    const notHeld=new Response("<main>Other artwork</main>",{headers:{"content-type":"text/html","x-robots-tag":"nofollow"}});
    expect(applyOriginalValueHoldResponse("/shop/"+products[0],notHeld,true)).toBe(notHeld);
    expect(applyOriginalValueHoldResponse(path,notHeld,false)).toBe(notHeld);
    expect(applyOriginalValueHoldResponse(path,notHeld,true).headers.get("x-robots-tag")).toBe("nofollow, noindex");
  });
  it("excludes held canonical paths from primary and image sitemap renderers, preserves other entries", () => {
    const entries = products.map(id=>({loc:"https://keeptxred.com/shop/"+id,image:{loc:"https://keeptxred.com/assets/"+id+".jpg"}}));
    for(const options of [undefined,{image:true}]){
      const xml=renderUrlset(entries,options);
      for(const id of products) expect(xml.includes("<loc>https://keeptxred.com/shop/"+id+"</loc>")).toBe(noHold.includes(id as typeof noHold[number]));
    }
    expect(renderUrlset([{loc:"/shop"},{loc:"/elections/races"}])).toContain("<loc>https://keeptxred.com/shop</loc>");
    expect(renderUrlset([{loc:"/elections/races"}])).not.toContain("/elections/races");
  });
  it("applies original buying decisions only to eight exact complete observed source pairs", () => {
    for(const id of products){
      const entry=TRUNCATED_INDEXED_PRODUCTS[id];
      const product={id,title:entry.sourceTitles[0],description:entry.source};
      expect(seoDescription(product)).toBe(entry.copy);
      expect(seoTitle(product)).toBe(entry.title);
      expect(reviewedBuyingGuide(product)).toEqual(entry.guide);
      expect(entry.guide.comparison.id).not.toBe(id);
      expect(reviewedBuyingGuide({...product,description:entry.source+" altered"})).toBeUndefined();
      expect(reviewedBuyingGuide({...product,title:product.title+" altered"})).toBeUndefined();
    }
    expect(new Set(products.map(id=>TRUNCATED_INDEXED_PRODUCTS[id].guide.choice)).size).toBe(8);
  });
  it("requires a separate signed recovery receipt, underlying eligibility and all five gates", () => {
    const hold=ORIGINAL_VALUE_DISPOSITIONS[0];
    expect(validOriginalValueRecovery(hold)).toBe(false);
    const recovered:OriginalValueRecord={...hold,state:"recovered",recovery:{signedSourceRevision:"a".repeat(40),ordinaryRunId:123,activeWorkerVersion:"aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",reviewedAt:"2026-12-31",bothOriginHtmlSha256:["a".repeat(64),"b".repeat(64)],originalReaderTask:"Distinct source-backed buying decision",primaryEvidence:["https://keeptxred.com/shop/"+products[1]],fiveAuthorityGates:[true,true,true,true,true],underlyingEligibility:true}};
    expect(validOriginalValueRecovery(recovered)).toBe(true);
    for(const bad of [{...recovered,recovery:undefined},{...recovered,recovery:{...recovered.recovery,underlyingEligibility:false}},{...recovered,recovery:{...recovered.recovery,signedSourceRevision:hold.sourceRevision}},{...recovered,recovery:{...recovered.recovery,bothOriginHtmlSha256:[hold.observedHtmlSha256,"b".repeat(64)]}},{...recovered,recovery:{...recovered.recovery,fiveAuthorityGates:[true,true,true,false,true]}}]) expect(validOriginalValueRecovery(bad as OriginalValueRecord)).toBe(false);
  });
});
