import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Route as DataRoute } from "./data.$slug";
import { Route as HubRoute } from "./data.index";
import { getTexasDataSet } from "@/data/texas-data-catalog";
import { isDataDetailIndexable, dataDetailWordCount, MIN_DATA_DETAIL_WORDS } from "@/lib/data-detail-indexability";

describe("energy and water research expansions remain unpromoted", () => {
  it("keeps both fully populated source maps at noindex under the unchanged quantitative gate plus explicit hold", () => {
    for (const slug of ["energy-grid", "water"]) {
      const d=getTexasDataSet(slug)!;
      expect(d.editorialHold).toBe(true);
      expect(d.published).toBe("2026-08-19");
      expect(d.updated).toBe("2026-12-27");
      expect(dataDetailWordCount(d)).toBeGreaterThanOrEqual(MIN_DATA_DETAIL_WORDS);
      expect(d.sources.length).toBeGreaterThanOrEqual(8);
      expect(new Set(d.sources.map(s=>s.url)).size).toBe(d.sources.length);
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
      const article=JSON.parse(head.scripts[0].children);
      expect(article.datePublished).toBe("2026-08-19");
      expect(article.dateModified).toBe("2026-12-27");
      expect(JSON.parse(head.scripts[1].children).mainEntity.numberOfItems).toBe(d.sources.length);
      expect(d.related.some(x=>x.href==="/data")).toBe(true);
    }
  });
  it("keeps actual source access limits and illustrative arithmetic explicit", () => {
    const e=getTexasDataSet("energy-grid")!, w=getTexasDataSet("water")!;
    expect(e.whatAvailable.join(" ")).toContain("no live ERCOT measurement");
    expect(e.methodology.join(" ")).toContain("not 200 MWh");
    expect(e.methodology.join(" ")).toContain("not a forecast, actual grid record");
    expect(w.methodology.join(" ")).toContain("not the unweighted 65% average");
    expect(w.methodology.join(" ")).toContain("hypothetical reservoir values");
    expect(w.methodology.join(" ")).toContain("Amendment No. 1");
    expect(w.methodology.join(" ")).toContain("November 6, 2026");
    expect(w.methodology.join(" ")).toContain("not a reliable statement of current restrictions");
    expect(80*.25+120*.25).toBe(50);
    expect(50/.5).toBe(100);
    expect(1200/(100*24)*100).toBe(50);
    expect(70000-15000).toBe(55000);
    expect(200/1000*100).toBe(20);
    expect((80000+10000)/(100000+20000)*100).toBe(75);
    expect((80+50)/2).toBe(65);
    expect((12000-9000)/12000*100).toBe(25);
    expect(12000-9000-2000).toBe(1000);
  });
  it("renders purposeful reciprocal hub links without reviewed guide schema promotion", () => {
    const html=renderToStaticMarkup(createElement((HubRoute.options as any).component));
    const group=/<aside[^>]*aria-labelledby="data-guide-in-review"[\s\S]*?<\/aside>/.exec(html)?.[0] ?? "";
    expect(group).toContain('href="/data/energy-grid"');
    expect(group).toContain('href="/data/water"');
    const json=/<script[^>]*id="data-item-list-jsonld"[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? "";
    const urls=JSON.parse(json).itemListElement.map((x:any)=>x.url);
    expect(urls).not.toContain("https://keeptxred.com/data/energy-grid");
    expect(urls).not.toContain("https://keeptxred.com/data/water");
  });
});
