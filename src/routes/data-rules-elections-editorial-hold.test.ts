import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Route as DataRoute } from "./data.$slug";
import { Route as HubRoute } from "./data.index";
import { getTexasDataSet } from "@/data/texas-data-catalog";
import { getAccountabilityDataSet } from "@/data/accountability-data-catalog";
import { isDataDetailIndexable, dataDetailWordCount, MIN_DATA_DETAIL_WORDS } from "@/lib/data-detail-indexability";

describe("historical rule and election source maps remain staged", () => {
  it("retains noindex and original publication dates despite satisfying the existing depth gate", () => {
    for (const slug of ["elections-results","rules"]) {
      const d=(getTexasDataSet(slug) ?? getAccountabilityDataSet(slug))!;
      expect(d.published).toBe("2026-08-19");
      expect(d.updated).toBe("2026-12-27");
      expect(d.editorialHold).toBe(true);
      expect(dataDetailWordCount(d)).toBeGreaterThanOrEqual(MIN_DATA_DETAIL_WORDS);
      expect(d.sources.length).toBeGreaterThanOrEqual(7);
      expect(new Set(d.sources.map(x=>x.url)).size).toBe(d.sources.length);
      expect(isDataDetailIndexable(d)).toBe(false);
      expect(isDataDetailIndexable({...d,editorialHold:undefined})).toBe(true);
      expect(isDataDetailIndexable({...d,editorialHold:undefined,sources:[]})).toBe(false);
      const opts=DataRoute.options as any;
      expect(opts.loader({params:{slug}})).toEqual({dataset:d});
      const head=opts.head({loaderData:{dataset:d}});
      expect(head.links).toEqual([{rel:"canonical",href:"https://keeptxred.com/data/"+slug}]);
      expect(head.meta.find((x:any)=>x.name==="robots")?.content).toBe("noindex,follow");
      expect(head.meta.find((x:any)=>x.name==="description")?.content).toBe(d.dek);
      expect(head.meta.find((x:any)=>x.property==="og:description")?.content).toBe(d.dek);
      expect(head.meta.find((x:any)=>x.name==="twitter:description")?.content).toBe(d.dek);
      const a=JSON.parse(head.scripts[0].children);
      expect(a.datePublished).toBe("2026-08-19");
      expect(a.dateModified).toBe("2026-12-27");
      expect(JSON.parse(head.scripts[1].children).mainEntity.numberOfItems).toBe(d.sources.length);
      expect(d.related.some(x=>x.href==="/data")).toBe(true);
    }
  });
  it("preserves historical election denominator and vote-status limits without race activity", () => {
    const d=getTexasDataSet("elections-results")!;
    expect(d.quickAnswer).toContain("not a live race dashboard");
    const p=d.methodology.join(" ");
    for (const x of ["November 2020","16,955,519","21,596,071","11,315,056","66.73%","52.39%","not current participation","hypothetical jurisdiction","not a party-registration field","no voter-level data or targeting"]) expect(p).toContain(x);
    expect((11315056/16955519*100).toFixed(2)).toBe("66.73");
    expect((11315056/21596071*100).toFixed(2)).toBe("52.39");
    expect(20000/40000).toBe(0.5);
    expect(20000-19000).toBe(1000);
  });
  it("preserves actual rule lifecycle and exact source cross-reference without today's legal claim", () => {
    const d=getAccountabilityDataSet("rules")!;
    const p=d.methodology.join(" ");
    for(const x of ["51 TexReg 3774–3775","51 TexReg 6273–6274","TRD-202603749","August 27 filing","September 16, 2026","comments ended July 6","not a statement of today's requirements","does not certify that the example remains unchanged today"]) expect(p).toContain(x);
    expect(d.sources.some(x=>x.url.includes("0605prop.pdf#page=18"))).toBe(true);
    expect(d.sources.some(x=>x.url.includes("0911is.pdf#page=39"))).toBe(true);
  });
  it("renders staged reciprocal links without promoting reviewed cards or source ItemList", () => {
    const html=renderToStaticMarkup(createElement((HubRoute.options as any).component));
    const group=/<aside[^>]*aria-labelledby="data-guide-in-review"[\s\S]*?<\/aside>/.exec(html)?.[0] ?? "";
    expect(group).toContain('href="/data/elections-results"');
    expect(group).toContain('href="/data/rules"');
    const json=/<script[^>]*id="data-item-list-jsonld"[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? "";
    const urls=JSON.parse(json).itemListElement.map((x:any)=>x.url);
    expect(urls).not.toContain("https://keeptxred.com/data/elections-results");
    expect(urls).not.toContain("https://keeptxred.com/data/rules");
  });
});
