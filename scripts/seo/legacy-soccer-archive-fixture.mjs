import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
export const soccerSlug = "live-2026-07-10-soccer-s-rising-influence-and-the-2026-world-cup-impact-on-texas-sport-xw4uts";
export const soccerTitle = "The 2026 World Cup Strengthened Texas’s Place in American Soccer";
export const historicalSource = "supabase/migrations/20260827191649_restore_suburban_starbase_ichika_worldcup_vogue_history.sql";
export function historicalSoccerRow() {
  // Test-only parse of the original archived SQL record. No migration is run.
  const sql = readFileSync(historicalSource, "utf8");
  const start = sql.indexOf(soccerTitle);
  assert.ok(start >= 0);
  const bodyStart = sql.indexOf("jsonb_build_object(", start);
  const bodyEnd = sql.indexOf("),array['2026 World Cup Texas'", start);
  assert.ok(bodyEnd > bodyStart);
  const part = sql.slice(bodyStart, bodyEnd + 1);
  const quoted = text => [...text.matchAll(/'((?:''|[^'])*)'/g)].map(m => m[1].replace(/''/g,"'"));
  const intro = quoted(part.slice(part.indexOf("'intro'"),part.indexOf("'sections'"))).slice(1);
  const sections = [];
  const chunk = part.slice(part.indexOf("'sections'"),part.indexOf("'faq'"));
  for (const m of chunk.matchAll(/jsonb_build_object\('heading','((?:''|[^'])*)','paragraphs',jsonb_build_array\(([\s\S]*?)\)\)/g)) {
    sections.push({heading:m[1].replace(/''/g,"'"), paragraphs:quoted(m[2]), bullets:[]});
  }
  const sourceParts = quoted(part.slice(part.indexOf("'sources'"),part.indexOf("'keyTakeaways'")));
  const sources=[];
  for(let i=1;i<sourceParts.length;i+=4)sources.push({label:sourceParts[i+1],url:sourceParts[i+3]});
  assert.equal(intro.length,2);assert.deepEqual(sections.map(s=>s.paragraphs.length),[2,2,2,1]);assert.equal(sources.length,4);
  const body = {updated:"2026-08-27T19:16:49Z",intro,sections,sources,faq:[]};
  // Exact previously verified current archive metadata; no DB query.
  return {
    slug:soccerSlug, title:soccerTitle, category:"Sports", kind:"sports-general",
    source_url:sources[0].url, source_name:"Texas Standard", author:"Keep TX Red Newsroom",
    dek:"World Cup matches and fan activity in Texas highlighted a soccer culture that already ran through North Texas and Houston, while FC Dallas reported a post-tournament rise in youth participation.",
    published_at:"2026-07-10T14:00:00Z",updated_at:"2026-09-17T22:41:53.489547+00:00",
    quality_flags:["adsense_scope_quarantine","legacy_thin_content","legacy_url_restored","representative_image_attributed","seo_noindex","seo_off_topic","site_boundary_violation","source_refreshed","sports_taxonomy_auto_locked","taxonomy_locked"],
    body_json:body,seo_headline:"How the 2026 World Cup Deepened Texas Soccer’s Footprint",
    image_url:null,featured_image_url:null,image_alt_text:null,image_category:null,keywords:[],seo_keywords:[],headline_variants:null,ctr_score:null,discover_category:"Sports"
  };
}
