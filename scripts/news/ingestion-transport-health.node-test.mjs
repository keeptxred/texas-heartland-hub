import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { runInNewContext } from "node:vm";
import { assessIngestionTransport } from "./ingestion-transport-health.mjs";

const full = [
  ...[403,0,403,0,...Array(43).fill(200)].map((status,i)=>({source:"direct "+i,sourceKey:"rss:https://fixture.test/direct/"+i,transportClass:"direct",status,count:status===200?1:0,attempts:1,error:status===0?"TimeoutError: fixture":undefined})),
  ...[503,503,503,503,503,503,0,0,429,0].map((status,i)=>({source:"google "+i,sourceKey:"rss:https://fixture.test/google/"+i,transportClass:"google",status,count:0,attempts:1,error:status===429?"HTTP 429":undefined})),
];
function fixture() {
  return {sourceCount:131,sourcesChecked:57,directSources:47,directSourcesConfigured:98,directSourcesChecked:47,directSourcesDeferred:51,
    googleNewsSourcesConfigured:33,googleNewsSourcesChecked:10,healthySources:43,quietSources:0,failedSources:14,diag:structuredClone(full)};
}
describe("live ingestion attempted-source gate",()=>{
  it("uses 57 exact attempted sources, never 131 configured feeds",()=>{
    const r=assessIngestionTransport(fixture());
    assert.equal(r.failureRatio, 14/57);
    assert.ok((r.failureRatio) > (.10));
    assert.ok((r.countsText).includes("configured=131 checked=57 failed=14"));
    assert.ok((r.countsText).includes("direct=47/98 directFailed=4 google=10/33 googleFailed=10"));
    assert.ok((r.detail).includes("no HTTP response"));
    assert.ok((r.detail).includes("HTTP 429"));
  });
  it("keeps the exact 10% threshold and rejects unknown/duplicated/diluted matrices",()=>{
    const f=fixture();
    for (const mutate of [
      x=>x.diag.pop(),
      x=>x.diag[1].sourceKey=x.diag[0].sourceKey,
      x=>x.diag[1].sourceKey=x.diag[0].sourceKey.toUpperCase(),
      x=>x.sourcesChecked=x.sourceCount,
      x=>x.directSourcesDeferred=0,
      x=>x.failedSources=13,
      x=>x.diag[0].status=200,
      x=>x.diag[0].transportClass="google",
      x=>x.diag[0].attempts=0,
      x=>x.healthySources=42,
    ]) {const clone=structuredClone(f);mutate(clone);assert.throws(()=>assessIngestionTransport(clone));}
    const boundary={...f,sourceCount:10,sourcesChecked:10,directSources:10,directSourcesConfigured:10,directSourcesChecked:10,directSourcesDeferred:0,
      googleNewsSourcesConfigured:0,googleNewsSourcesChecked:0,healthySources:9,failedSources:1,diag:full.slice(4,14).map(x=>({...x}))};
    boundary.diag[0].status=429; boundary.diag[0].count=0;
    assert.equal(assessIngestionTransport(boundary).failureRatio, .10);
    boundary.diag[1].status=503;boundary.diag[1].count=0;boundary.healthySources=8;boundary.failedSources=2;
    assert.ok((assessIngestionTransport(boundary).failureRatio) > (.10));
  });
});
const worker=readFileSync("src/routes/api/public/hooks/ingest-feeds.ts","utf8");
const source=worker.slice(worker.indexOf("async function fetchText("),worker.indexOf("async function mapWithConcurrency"));
const transient=worker.match(/^const TRANSIENT_STATUS = .*;$/m)[0];
function workerFetch(responses) {
  let calls=0;
  const fetch=async()=>{const x=responses[calls++];if(x instanceof Error)throw x;return new Response("fixture",{status:x})};
  const call=runInNewContext(stripTypeScriptTypes(transient+"\n"+source)+"\nfetchText",{
    fetch,Response,AbortSignal,Date,Math,Error,SOURCE_FETCH_TOTAL_BUDGET_MS:30000,sleep:async()=>{},
  });
  return {call,calls:()=>calls};
}
describe("source denial and transport response policy",()=>{
  it("never retries 403 or 429 at Worker",async()=>{
    for(const status of [403,429]){
      const f=workerFetch([status,200]);const result=await f.call("https://fixture.test/feed","application/rss+xml",2,1000);
      assert.equal(f.calls(), 1);assert.equal(result.status, status);assert.equal(result.attempts, 1);assert.equal(result.text, null);
    }
  });
  it("reports timeout after earlier 503 as no HTTP response, preserving bounded genuine recovery",async()=>{
    const f=workerFetch([503,new Error("timeout fixture",{cause:{code:"ETIMEDOUT"}})]);let result=await f.call("https://fixture.test/feed","application/rss+xml",2,1000);
    assert.equal(f.calls(), 2);assert.equal(result.status, 0);assert.ok((result.error).includes("ETIMEDOUT"));
    const g=workerFetch([503,200]);result=await g.call("https://fixture.test/feed","application/rss+xml",2,1000);
    assert.equal(g.calls(), 2);assert.equal(result.status, 200);assert.equal(result.text, "fixture");
  });
  it("ensures fixed alternative routes cannot hide or bypass a denial",()=>{
    assert.ok((worker).includes('&& canFailoverTrustedRssStatus(resolved.status)'));
    assert.ok((worker).includes('!finalResult.text && canFailoverTrustedRssStatus(finalResult.status) && source.name === "Texas Standard"'));
    assert.ok((worker).includes('attempts: finalResult.attempts + localFallback.attempts'));
    assert.ok((worker).includes('relay=${localFallback.error ?? localFallback.status}'));
  });
  it("priority relay propagates 403/429 in one request, with no external traffic",async()=>{
    const edge=readFileSync("supabase/functions/ktr-rss-relay-priority/index.ts","utf8").replace(/^import .+;\n/m,"");
    for(const status of [403,429]){
      let calls=0,handler;
      runInNewContext(stripTypeScriptTypes(edge),{Deno:{serve:f=>handler=f},Response,URL,AbortSignal,Error,
        fetch:async()=>{calls++;return new Response("fixture",{status})},setTimeout});
      const result=await handler({method:"GET",url:"https://fixture.test/?feed=google-higher-education"});
      assert.equal(calls, 1);assert.equal(result.status, status);assert.equal(result.headers.get("cache-control"), "no-store");
    }
  });
});

const dpsSource = {
  name: "Texas DPS — Direct Press Releases",
  url: "https://www.dps.texas.gov/news/press-releases",
  mode: "html-links",
  include: "^/news/(?!press-releases(?:/|$)|most-wanted(?:/|$))[a-z0-9][a-z0-9-]+/?$",
};
const recentUrl = "https://www.dps.texas.gov/news";
const firstPath = "/news/dps-increases-traffic-enforcement-holidays";
const secondPath = "/news/dps-crime-lab-receives-fbi-award-efforts-multi-state-capital-murder-investigation";
// Actual public alternate index has featured headings and recent list rows,
// both with first-party anchors followed immediately by dated <time> markup.
const firstAnchor = '<h3><a href="'+firstPath+'" hreflang="en">DPS Increases Traffic Enforcement for Holidays</a></h3><div class="block-date-created"><time datetime="2026-12-18T10:45:36-06:00" class="datetime">December 18, 2026</time></div>';
const secondAnchor = '<div class="views-field views-field-title"><span class="field-content"><a href="'+secondPath+'" hreflang="en">DPS Crime Lab Receives FBI Award for Efforts in Multi-State Capital Murder Investigation</a></span></div><div class="views-field views-field-created"><span class="field-content"><time datetime="2026-12-10T15:48:28-06:00" class="datetime">December 10, 2026</time></span></div>';
const recentHtml = firstAnchor + firstAnchor + secondAnchor
  + '<a href="/news/undated-article">A release missing its verified date</a>'
  + '<a href="/news/stale-article">A stale archive release with a date</a><time>November 01, 2026</time>'
  + '<a href="https://other.example/news/false-article">An unrelated publisher link with a date</a><time>December 20, 2026</time>';
const dpsDateSource = readFileSync("src/lib/texas-dps-press-release-date.ts", "utf8").replace(/^export /gm, "");
const lowTitleSource = readFileSync("src/lib/low-value-titles.ts", "utf8").replace(/^export /gm, "");
const egressSource = readFileSync("src/lib/official-rss-egress.ts", "utf8").replace(/^export /gm, "");
const dpsFunctions = [
  worker.slice(worker.indexOf("const TEXAS_LOCATION_RE"), worker.indexOf("function pick(")),
  worker.slice(worker.indexOf("function absoluteUrl("), worker.indexOf("function parseTpwdHtml(")),
  worker.slice(worker.indexOf("function sourceOuterFetchAttempts("), worker.indexOf("async function upsertFeedRowsAdaptive(")),
  dpsDateSource, lowTitleSource, egressSource,
].join("\n");
const cleanDps = {status:200,text:recentHtml,attempts:1};
const timeoutDps = {status:0,text:null,attempts:1,error:"TimeoutError: The operation was aborted due to timeout"};
function dpsFixture(replies) {
  let calls = [];
  class FixedDate extends Date {
    static now() { return Date.parse("2026-12-21T06:00:00Z"); }
    constructor(...args) { super(...(args.length?args:[FixedDate.now()])); }
  }
  const fetchSource = runInNewContext(stripTypeScriptTypes(dpsFunctions)+"\nfetchSource", {
    Date:FixedDate, URL, Set,
    isGoogleNewsDiscoveryTransport:()=>false,
    fetchText:async (url,accept,maxAttempts,timeoutMs)=>{
      calls.push({url,maxAttempts,timeoutMs});
      const row = replies[calls.length-1];
      assert.ok(row, "Unexpected third or otherwise unplanned request");
      return row;
    },
  });
  return {calls,fetchSource};
}
describe("DPS same-agency partial recent-index transport", ()=>{
  it("recovers only dated original distinct links after a no-response timeout and retains the failed full-source status",async ()=>{
    const f=dpsFixture([timeoutDps,cleanDps]);
    const r=await f.fetchSource(dpsSource);
    assert.deepEqual(f.calls,[
      {url:dpsSource.url,maxAttempts:1,timeoutMs:12000},
      {url:recentUrl,maxAttempts:1,timeoutMs:8500}
    ]);
    assert.equal(r.status,0);
    assert.equal(r.coverage,"recent-index-partial");
    assert.equal(r.alternateIndexStatus,200);
    assert.equal(r.alternateIndexUrl,recentUrl);
    assert.equal(r.attempts,2);
    assert.equal(r.relayUsed,false);
    assert.equal(r.url,dpsSource.url);
    assert.equal(r.source,dpsSource.name);
    assert.ok(r.error.includes("full index unavailable"));
    assert.equal(r.items.length,2);
    assert.deepEqual(Array.from(r.items,x=>[x.link,x.pub_date,x.source]),[
      ["https://www.dps.texas.gov"+firstPath,"2026-12-18T12:00:00.000Z",dpsSource.name],
      ["https://www.dps.texas.gov"+secondPath,"2026-12-10T12:00:00.000Z",dpsSource.name],
    ]);
    assert.ok(r.items.every(x=>x.extracted_body===undefined));
    // The original matrix must still count this source once as failed, not
    // inflate checked/healthy counts because its partial listing was readable.
    const original=fixture();
    const baseResult=assessIngestionTransport(original);
    original.diag[1]={...original.diag[1],...r,count:r.items.length};
    const measured=assessIngestionTransport(original);
    assert.equal(measured.failureRatio,baseResult.failureRatio);
    assert.equal(measured.failedSources,baseResult.failedSources);
    assert.equal(measured.sourcesChecked,baseResult.sourcesChecked);
    assert.ok(measured.detail.includes("partial recent index only"));
  });
  it("never tries the recent index or relay on explicit denial, throttling, ordinary HTTP error, or unclassified transport error",async ()=>{
    for(const failure of [
      ...[401,403,404,429,503].map(status=>({status,text:null,attempts:1,error:"HTTP "+status})),
      {status:0,text:null,attempts:1,error:"TypeError: fetch failed [ENOTFOUND]"},
    ]) {
      const f=dpsFixture([failure]);const r=await f.fetchSource(dpsSource);
      assert.equal(f.calls.length,1);assert.equal(r.status,failure.status);
      assert.equal(r.items.length,0);assert.equal(r.coverage,undefined);
    }
  });
  it("never switches to a relay after timeout or after denial of the alternate; successful full primary remains unchanged",async ()=>{
    for(const failure of [{status:403,text:null,attempts:1,error:"HTTP 403"},{status:429,text:null,attempts:1,error:"HTTP 429"},timeoutDps]){
      const f=dpsFixture([timeoutDps,failure]);const r=await f.fetchSource(dpsSource);
      assert.equal(f.calls.length,2);assert.equal(r.status,failure.status);
      assert.equal(r.items.length,0);assert.equal(r.coverage,undefined);
      assert.equal(r.attempts,2);
    }
    const g=dpsFixture([cleanDps]);const r=await g.fetchSource(dpsSource);
    assert.equal(g.calls.length,1);assert.equal(r.status,200);assert.equal(r.coverage,undefined);assert.equal(r.items.length,2);
  });
  it("the pre-existing redirect-loop recent-index path also discloses partial coverage, without concealing the full-source failure",async ()=>{
    const redirectLoop={status:0,text:null,attempts:1,error:"TypeError: too many redirects"};
    const f=dpsFixture([redirectLoop,cleanDps]);const r=await f.fetchSource(dpsSource);
    assert.equal(f.calls.length,2);assert.equal(r.status,0);assert.equal(r.coverage,"recent-index-partial");
    const g=dpsFixture([redirectLoop,{status:429,text:null,attempts:1,error:"HTTP 429"}]);
    const denied=await g.fetchSource(dpsSource);
    assert.equal(g.calls.length,2);assert.equal(denied.status,429);assert.equal(denied.items.length,0);
  });
});
