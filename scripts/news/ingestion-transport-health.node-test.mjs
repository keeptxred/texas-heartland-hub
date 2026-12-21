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
