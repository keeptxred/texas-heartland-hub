import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Route as DataRoute } from "./data.$slug";
import { Route as HubRoute } from "./data.index";
import { TEXAS_DATA_SETS } from "@/data/texas-data-catalog";
import { ACCOUNTABILITY_DATA_SETS } from "@/data/accountability-data-catalog";
import { dataDetailWordCount, isDataDetailIndexable, MIN_DATA_DETAIL_WORDS } from "@/lib/data-detail-indexability";
import { texasDataHead } from "@/lib/texas-data-head";

const all = [...TEXAS_DATA_SETS, ...ACCOUNTABILITY_DATA_SETS];
const staged = ["property-tax", "contracts"];
const allStaged = ["contracts","elections-results","energy-grid","population-demographics","property-tax","rules","state-budget-spending","water"];
const oldIndexable = ["border-security", "crime-public-safety"];

describe("expanded tax and procurement research guides remain editorially staged", () => {
  it("preserves a separate original publication date, current source-map review and strict noindex", () => {
    for (const slug of staged) {
      const dataset = all.find(x => x.slug === slug)!;
      expect(dataset.editorialHold).toBe(true);
      expect(dataset.published).toBe("2026-08-19");
      expect(dataset.updated).toBe("2026-12-27");
      expect(dataDetailWordCount(dataset)).toBeGreaterThanOrEqual(MIN_DATA_DETAIL_WORDS);
      expect(new Set(dataset.sources.map(x => x.url)).size).toBe(dataset.sources.length);
      expect(dataset.sources.length).toBeGreaterThanOrEqual(8);
      expect(isDataDetailIndexable(dataset)).toBe(false);
      // Demonstrates the pre-existing quantitative controls still apply independently.
      expect(isDataDetailIndexable({...dataset, editorialHold: undefined})).toBe(true);
      expect(isDataDetailIndexable({...dataset, editorialHold: undefined, sources: []})).toBe(false);
      expect(isDataDetailIndexable({...dataset, editorialHold: undefined, quickAnswer: "brief"})).toBe(false);
      const options = DataRoute.options as any;
      expect(options.loader({params:{slug}})).toEqual({dataset});
      const head = options.head({loaderData:{dataset}});
      expect(head.links).toEqual([{rel:"canonical", href:"https://keeptxred.com/data/"+slug}]);
      expect(head.meta.find((x:any) => x.name==="robots")?.content).toBe("noindex,follow");
      expect(head.meta.find((x:any) => x.name==="description")?.content).toBe(dataset.dek);
      expect(head.meta.find((x:any) => x.property==="og:description")?.content).toBe(dataset.dek);
      expect(head.meta.find((x:any) => x.name==="twitter:description")?.content).toBe(dataset.dek);
      const article = JSON.parse(head.scripts[0].children);
      expect(article.datePublished).toBe("2026-08-19");
      expect(article.dateModified).toBe("2026-12-27");
      expect(article.headline).toBe(dataset.title);
      expect(JSON.parse(head.scripts[1].children).mainEntity.numberOfItems).toBe(dataset.sources.length);
      expect(dataset.related.some(x => x.href==="/data")).toBe(true);
    }
  });

  it("holds the source-backed budget and population records with exact metadata and worked comparisons", () => {
    for (const slug of ["state-budget-spending","population-demographics"]) {
      const d=all.find(x=>x.slug===slug)!;
      expect(d.editorialHold).toBe(true);
      expect(d.published).toBe("2026-08-19");
      expect(d.updated).toBe("2026-12-27");
      expect(dataDetailWordCount(d)).toBeGreaterThanOrEqual(MIN_DATA_DETAIL_WORDS);
      expect(d.sources.length).toBeGreaterThanOrEqual(8);
      expect(isDataDetailIndexable(d)).toBe(false);
      expect(isDataDetailIndexable({...d,editorialHold:undefined})).toBe(true);
      expect(isDataDetailIndexable({...d,editorialHold:undefined,sources:[]})).toBe(false);
      const head=(DataRoute.options as any).head({loaderData:{dataset:d}});
      expect(head.links).toEqual([{rel:"canonical",href:"https://keeptxred.com/data/"+slug}]);
      expect(head.meta.find((x:any)=>x.name==="robots")?.content).toBe("noindex,follow");
      expect(head.meta.find((x:any)=>x.name==="description")?.content).toBe(d.dek);
      expect(head.meta.find((x:any)=>x.property==="og:description")?.content).toBe(d.dek);
      expect(head.meta.find((x:any)=>x.name==="twitter:description")?.content).toBe(d.dek);
      const article=JSON.parse(head.scripts[0].children);
      expect(article.datePublished).toBe("2026-08-19");
      expect(article.dateModified).toBe("2026-12-27");
    }
    const budget=all.find(d=>d.slug==="state-budget-spending")!;
    const population=all.find(d=>d.slug==="population-demographics")!;
    const b=budget.methodology.join(" "),p=population.methodology.join(" ");
    for(const token of ["338,500.8","71.1%","79.6%","$4.66 billion"]) expect(b).toContain(token);
    for(const token of ["2,560,323","8.8%","3,993","Vintage 2025"]) expect(p).toContain(token);
    expect(((134662.7+105667.8)/337939.6*100).toFixed(1)).toBe("71.1");
    expect(((73611.2+45131)/149095.5*100).toFixed(1)).toBe("79.6");
    expect((203.63-198.97).toFixed(2)).toBe("4.66");
    expect(31709821-29149498).toBe(2560323);
    expect(((31709821-29149498)/29149498*100).toFixed(1)).toBe("8.8");
    expect(29149498-29145505).toBe(3993);
    for(const [from,to] of [
      ["state-budget-spending","population-demographics"],
      ["state-budget-spending","contracts"],
      ["population-demographics","water"],
      ["population-demographics","elections-results"]
    ]) {
      expect(all.find(d=>d.slug===from)!.related.some(x=>x.href==="/data/"+to)).toBe(true);
      expect(all.find(d=>d.slug===to)!.related.some(x=>x.href==="/data/"+from)).toBe(true);
    }
  });

  it("does not move any other data guide, including the existing border and crime records", () => {
    expect(all.filter(d=>d.editorialHold===true).map(d=>d.slug).sort()).toEqual(allStaged);
    expect(all.filter(isDataDetailIndexable).map(d=>d.slug).sort()).toEqual(oldIndexable);
    const options=DataRoute.options as any;
    for (const dataset of all.filter(d=>!allStaged.includes(d.slug))) {
      expect(dataset.published).toBeUndefined();
      expect(dataset.editorialHold).toBeUndefined();
      const head=options.head({loaderData:{dataset}});
      expect(head.links).toEqual([{rel:"canonical",href:"https://keeptxred.com/data/"+dataset.slug}]);
      expect(head.meta.find((x:any)=>x.name==="robots")?.content).toBe(oldIndexable.includes(dataset.slug)?"index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1":"noindex,follow");
      const article=JSON.parse(texasDataHead(dataset).scripts[0].children);
      expect(article.datePublished).toBe(dataset.slug==="border-security"?"2026-09-06":dataset.updated);
      expect(article.dateModified).toBe(dataset.updated);
      if(dataset.slug==="crime-public-safety") {
        const description="Texas public-safety data: reported crime, offense rates, clearances, felony court activity, corrections populations and comparison limits.";
        expect(head.meta.find((item:any)=>item.name==="description")?.content).toBe(description);
        expect(head.meta.find((item:any)=>item.property==="og:description")?.content).toBe(description);
        expect(head.meta.find((item:any)=>item.name==="twitter:description")?.content).toBe(description);
        expect(article.description).toBe(dataset.dek);
      }
    }
    const border=all.find(d=>d.slug==="border-security")!;
    expect(texasDataHead(border).scripts).toHaveLength(4);
    expect(options.head({loaderData:{dataset:border}}).scripts).toEqual([]);
  });

  it("publishes purposeful reciprocal hub links separate from the reviewed cards and ItemList", () => {
    const html=renderToStaticMarkup(createElement((HubRoute.options as any).component));
    const group=/<aside[^>]*aria-labelledby="data-guide-in-review"[\s\S]*?<\/aside>/.exec(html)?.[0] ?? "";
    expect(group).toContain('href="/data/property-tax"');
    expect(group).toContain('href="/data/contracts"');
    for(const slug of allStaged) expect(group).toContain('href="/data/'+slug+'"');
    expect([...group.matchAll(/href="\/data\/([^"]+)"/g)].map(m=>m[1]).sort()).toEqual(allStaged);
    expect(group).toContain("remain under editorial");
    const itemList=/<script[^>]*id="data-item-list-jsonld"[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? "";
    expect(JSON.parse(itemList).itemListElement.map((x:any)=>x.url).sort()).toEqual(oldIndexable.map(s=>"https://keeptxred.com/data/"+s).sort());
  });

  it("keeps the illustrative examples mathematically auditable and not actual observations", () => {
    const tax=all.find(d=>d.slug==="property-tax")!.methodology.join(" ");
    expect(tax).toContain("hypothetical unit");
    expect(tax).toContain("$1,056");
    expect(tax).toContain("5.6%");
    expect(tax).toContain("$1,900");
    expect(200000/100*0.5).toBe(1000);
    expect(220000/100*0.48).toBe(1056);
    expect(150000/100*0.6 + 1000).toBe(1900);
    const contracts=all.find(d=>d.slug==="contracts")!.methodology.join(" ");
    expect(contracts).toContain("hypothetical contract");
    expect(contracts).toContain("12.5%");
    expect(contracts).toContain("do not add");
    expect(150000/1200000*100).toBe(12.5);
  });
});
