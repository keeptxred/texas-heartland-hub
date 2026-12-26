import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { articleMainWordCount, meetsArticleMainWordCount } from "../../src/lib/article-length.ts";
import { qualifyLegacySoccerArchive, projectLegacySoccerArchiveBody } from "../../src/lib/legacy-soccer-archive.ts";
import { historicalSoccerRow } from "./legacy-soccer-archive-fixture.mjs";

describe("exact historical noindex soccer reader", () => {
  it("admits only independently matched historical prose and sources while normal publication stays rejected", async () => {
    const row=historicalSoccerRow();
    expect(articleMainWordCount(row.body_json)).toBe(423);
    expect(meetsArticleMainWordCount("news",row.body_json)).toBe(true);
    expect(meetsArticleMainWordCount("sports-general",row.body_json)).toBe(false);
    const body=await qualifyLegacySoccerArchive(row,row.body_json);
    expect(body).toEqual(row.body_json);
    expect(await projectLegacySoccerArchiveBody(body)).toEqual(body);
    // Unverified optional extras can never enter the returned historical projection.
    const extras={...row.body_json,faq:[{q:"Invented question",a:"Invented answer"}],keyTakeaways:["Injected statement"],cta:{href:"https://example.com"},sections:row.body_json.sections.map(s=>({...s,image:{src:"https://example.com/image.png"},table:{headers:["x"],rows:[["y"]]}}))};
    expect(await qualifyLegacySoccerArchive(row,extras)).toEqual(body);
  });
  it("fails closed on exact identity, date, source, flags, body, or structure drift", async () => {
    const r=historicalSoccerRow();
    const body=r.body_json;
    const identityChanges=[
      {slug:r.slug+"-other"},{title:r.title+" changed"},{kind:"news"},{category:"Politics"},
      {published_at:"2026-07-11"},{updated_at:"2026-09-18"},{source_url:"https://example.com"},
      {quality_flags:r.quality_flags.filter(f=>f!=="seo_noindex")},{quality_flags:[...r.quality_flags,"extra"]},
      {quality_flags:[...r.quality_flags.slice(0,-1),r.quality_flags[0]]},{quality_flags:null},
    ];
    for(const change of identityChanges) expect(await qualifyLegacySoccerArchive({...r,...change},body)).toBeNull();
    const changes=[
      {...body,updated:"2026-08-28"}, {...body,intro:[body.intro[0]+" Unverified.",body.intro[1]]},
      {...body,sections:[...body.sections,{heading:"Extra",paragraphs:["Extra"]}]},
      {...body,sections:body.sections.map((s,i)=>i===0?{...s,paragraphs:[s.paragraphs.join(" ")]}:s)},
      {...body,sources:body.sources.slice(1)}, {...body,sources:[...body.sources].reverse()},
      {...body,sources:body.sources.map((s,i)=>i===0?{...s,url:"https://wrong.example"}:s)},
      {...body,sources:body.sources.map((s,i)=>i===0?{...s,label:"Changed label"}:s)},
      {...body,sections:body.sections.map((s,i)=>i===0?{...s,bullets:["Added"]}:s)},
      null,
    ];
    for(const changed of changes)expect(await qualifyLegacySoccerArchive(r,changed)).toBeNull();
  });
  it("leaves the generic news/sports thresholds and public indexability/sitemap boundary unchanged", () => {
    const source=readFileSync("src/lib/evergreen.functions.ts","utf8");
    const route=readFileSync("src/routes/news.$slug.tsx","utf8");
    expect(source).toContain('if (!exactLegacyArchive && !meetsArticleMainWordCount(row.kind, body)) return fallback');
    expect(source).toContain('if (exactLegacyArchive && !archiveBody) return null');
    const sitemap=source.slice(source.indexOf("export const listSitemapArticles"));
    expect(sitemap).not.toContain("qualifyLegacySoccerArchive");
    expect(sitemap).toContain("isLegacyArticleAllowedInSitemap(a.slug, a.quality_flags)");
    expect(sitemap).toContain("meetsArticleMainWordCount(a.kind, sanitized)");
    expect(route).toContain("!ever?.legacyPublicNoindexArchive || !isLegacySoccerArchiveIdentity(ever)");
    expect(route).toContain("if (!meetsArticleMainWordCount(ever.kind, ever.body)) throw notFound()");
    expect(route).toContain("data-adsense-ineligible={isLegacyArchive");
    expect(route).toContain("scripts: article.noindex ? []");
  });
});
