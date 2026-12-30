import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ts from "typescript";
const worker=readFileSync(new URL("../routes/api/public/hooks/ingest-feeds.ts",import.meta.url),"utf8");
const inspector=readFileSync(new URL("../routes/api/public/hooks/inspect-feed-sources.ts",import.meta.url),"utf8");
const strip=(s:string)=>ts.transpile(s,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext});
const handlerBody=worker.slice(worker.indexOf("async function runFeedDiscovery("),worker.indexOf("async function handler()"))
 .replace('const { supabaseAdmin } = await import("@/integrations/supabase/client.server");','const supabaseAdmin = db;');
const deps=["db","loadSources","isGoogleNewsDiscoveryTransport","rotateGoogleSources","selectRotatedSourceWindow","DIRECT_CORE_URLS","SUPPLEMENTAL_DIRECT_FEEDS_PER_RUN","GOOGLE_FEEDS_PER_RUN","mapWithConcurrency","fetchSource","isRegionalListingNoise","isTexasRelevant","partitionFeedLinkLookups","readExistingLinkBatchAdaptive","INGEST_UPSERT_BATCH_SIZE","upsertFeedRowsAdaptive","ATTRIBUTION_BACKFILL_BATCH_SIZE","backfillTrendSourceAdaptive","buildIngestionSelectionIdentity"];
async function run(mode:string){
 const calls:string[]=[];const mark=(s:string)=>{calls.push(s);if(mode==="read-only"&&/^(write|feed-read):/.test(s))throw Error("read-only tried "+s);};
 const s1={url:"https://official.example/rss",mode:"rss",name:"official"},s2={url:"https://google.example/rss",mode:"rss",name:"google"};
 function chain(data:unknown){const obj={select(){return obj;},in(){return obj;},is(){return obj;},eq(){return obj;},then(r:(x:unknown)=>void){r({data});}};return obj;}
 const db={from(table:string){if(table!=="texas_news_feed")throw Error(table);return {select(){mark("feed-read:body");return chain([{link:"old"}]);},update(){mark("write:body");return chain([{id:"id"}]);}};}};
 const args=[db,async(complete:boolean)=>{calls.push("config:"+complete);return {sources:[s1,s2],skippedLegacyYoutube:0};},
 (u:string)=>u.includes("google"),(r:unknown[])=>({selected:r,slot:1}),(r:unknown[])=>({selected:r,deferred:0,windows:1}),[],12,10,
 async(rows:unknown[],_limit:number,fn:(x:unknown)=>unknown)=>Promise.all(rows.map(fn)),
 async(s:typeof s1)=>{mark("source:"+s.name);return {source:s.name,url:s.url,status:200,attempts:1,items:s===s1?[{link:"old",source:s.name,extracted_body:"body"},{link:"new",source:s.name}]:[{link:"new",source:s.name}]};},
 ()=>false,()=>true,(links:string[])=>[{links,offset:0}],async()=>{mark("feed-read:existing");return {rows:[{link:"old",trend_source:null}]};},
 20,async()=>{mark("write:upsert");return {inserted:1,splits:0};},20,async()=>{mark("write:attribution");return {splits:0,retries:0};},async()=>({receipt:"same-fixture"})];
 const h=new Function(...deps,strip(handlerBody)+"\nreturn runFeedDiscovery;")(...args) as (mode:string)=>Promise<Response>;
 return {calls,payload:await (await h(mode)).json()};
}
describe("actual source handler mode, not a different feed algorithm",()=>{
 it("executes identical selection, fetch, dedup and matrix; all three ingest writes remain ordinary-only",async()=>{
  const a=await run("ingest"),b=await run("read-only");
  for(const key of ["fetched","sourceCount","sourcesChecked","directSources","directSourcesConfigured","directSourcesChecked","directSourcesDeferred","directSourceWindows","googleNewsSourcesConfigured","googleNewsSourcesChecked","healthySources","quietSources","failedSources","diag","selectionIdentity","nativeMinted","aiCalls"])expect(a.payload[key]).toEqual(b.payload[key]);
  expect(a.calls).toEqual(["config:false","source:official","source:google","feed-read:existing","feed-read:body","write:body","write:upsert","write:attribution"]);
  expect(b.calls).toEqual(["config:true","source:official","source:google"]);expect(a.payload.inserted).toBe(1);expect(a.payload.rssBodiesRecovered).toBe(1);
  expect(b.payload.inserted).toBe(0);expect(b.payload.rssBodiesRecovered).toBe(0);expect(b.payload.attributionBatches).toBe(0);
  expect(b.payload.mode).toBe("source-read-only-v1");expect(b.payload.databaseWritesAttempted).toBe(0);expect(a.payload.mode).toBeUndefined();
  await expect(run("invalid")).rejects.toThrow();
 });
 it("fails read-only on configured source error while preserving ordinary fallback",async()=>{
  const method=worker.slice(worker.indexOf("async function loadSources("),worker.indexOf("function isRegionalListingNoise("))
   .replace('const { supabaseAdmin } = await import("@/integrations/supabase/client.server");','const supabaseAdmin = db;');
  const db={from(){return {select(){return {eq(){return {not(){return Promise.resolve({data:null,error:{message:"fixture"}});}};}};}};}};
  const load=new Function("db","DIRECT_SOURCES","normalizeDbSource",strip(method)+"\nreturn loadSources;")(db,[{mode:"rss",url:"https://fixture.example",name:"fixture"}],()=>null) as (complete:boolean)=>Promise<unknown>;
  await expect(load(true)).rejects.toThrow("Complete configured source read required");await expect(load(false)).resolves.toBeDefined();
 });
 it("requires exact new route signed workflow, SHA, run and attempt before discovery",async()=>{
  const body=inspector.slice(inspector.indexOf("const REPOSITORY"),inspector.indexOf("export const Route"))
   .replace("export async function signedInspectFeedSources","async function signedInspectFeedSources").replace('const { inspectFeedSources } = await import("./ingest-feeds");','const inspectFeedSources = inspect;');
  const sha="a".repeat(40),workflow=".github/workflows/deploy-cloudflare-after-verify.yml";let calls=0;
  const inspect=async()=>{calls++;return Response.json({ok:true});};
  const verify=async(options:{audience:string;repository:string;workflowPath:string;allowedEventNames:string[]})=>{
   expect(options).toMatchObject({audience:"keeptxred-source-readonly-v1",repository:"keeptxred/texas-heartland-hub",workflowPath:workflow,allowedEventNames:["workflow_run"]});return {sha,run_id:"123",run_attempt:"1"};
  };
  const get=(verifyFn:unknown)=>new Function("verifyGitHubActionsOidc","inspect",strip(body)+"\nreturn signedInspectFeedSources;")(verifyFn,inspect) as (req:Request)=>Promise<Response>;
  const req=(headers:Record<string,string>)=>new Request("https://example.test/api/public/hooks/inspect-feed-sources",{method:"POST",headers});
  const headers={authorization:"Bearer fixture","x-ktr-release-source-sha":sha,"x-ktr-release-source-workflow":workflow,"x-ktr-release-source-run":"123"};
  expect((await get(verify)(req(headers))).status).toBe(200);expect((await get(verify)(req({...headers,authorization:""}))).status).toBe(401);
  for(const [k,v] of Object.entries({"x-ktr-release-source-workflow":"unknown","x-ktr-release-source-sha":"b".repeat(40),"x-ktr-release-source-run":"1234"}))expect((await get(verify)(req({...headers,[k]:v}))).status).toBe(403);
  expect((await get(async()=>({sha,run_id:"123",run_attempt:"2"}))(req(headers))).status).toBe(403);
  expect((await get(async()=>{throw Error("invalid signature");})(req(headers))).status).toBe(403);
  expect(calls).toBe(1);expect(inspector).toContain("handlers: { POST:");expect(inspector).not.toContain("GET: ");
 });
});
