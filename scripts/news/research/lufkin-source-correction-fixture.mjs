import assert from "node:assert/strict";
const slug="2026-12-17-lufkin-city-council-rejects-zoning-change-for-47-home-affordable-housing-project";
const bad="https://www.galvestontx.gov/CivicAlerts.aspx?aid=2114";
const oldName="Galveston Municipal News — CivicEngage";
const path="/2026/12/16/lufkin-city-council-votes-against-zoning-change-47-home-affordable-housing-proposal/";
const ktre="https://www.ktre.com"+path, kltv="https://www.kltv.com"+path;
const published={url:ktre,label:"KTRE — Mellie Valencia (published reporting)"};
function plan(input){
 const {article,feed}=input;
 const src=article.body_json?.sources;
 if(article.slug!==slug || article.source_url!==bad || article.source_name!==oldName ||
    feed.id!==7418089 || feed.link!==bad || feed.internal_slug!==slug ||
    !Array.isArray(src) || src.length!==3 ||
    src.filter(s=>s.url===bad&&s.label===oldName+" — primary / official source").length!==1 ||
    src.filter(s=>s.url===ktre).length!==1 || src.filter(s=>s.url===kltv).length!==1)
   throw Error("Unexpected provenance state: stop");
 // This is a plan, never an update transport. Unknown nested metadata must be audited separately.
 return {article:{...article,source_name:"KTRE",source_url:ktre,body_json:{...article.body_json,sources:[published]}},
  feed:{...feed,internal_slug:null},authorityAuditRequired:true,restore:structuredClone(input)};
}
const fixture = {article:{slug,source_name:oldName,source_url:bad,published_at:"fixture-original",
body_json:{sources:[{url:bad,label:oldName+" — primary / official source"},{url:ktre,label:"published source"},{url:kltv,label:"published source"}]}},
feed:{id:7418089,link:bad,internal_slug:slug}};
const change=plan(fixture);
assert.equal(change.article.source_url,ktre);
assert.deepEqual(change.article.body_json.sources,[published]);
assert.equal(change.article.published_at,"fixture-original");
assert.equal(change.feed.internal_slug,null);
assert.equal(change.feed.link,bad);
assert.equal(change.authorityAuditRequired,true);
assert.deepEqual(change.restore,fixture);
assert.throws(()=>plan(change),/stop/);
assert.throws(()=>plan({...fixture, feed:{...fixture.feed,internal_slug:"another-story"}}),/stop/);
assert.throws(()=>plan({...fixture, article:{...fixture.article, body_json:{sources:fixture.article.body_json.sources.slice(1)}}}),/stop/);
console.log("PASS: exact provenance, retained date/raw source, single original report, reversible snapshot, mismatch/idempotent fail-closed");
