import { describe, expect, it } from "vitest";
import {readFileSync} from "node:fs";
import {selectRotatedSourceWindow} from "../../src/lib/ingest-source-window.ts";
import {buildIngestionSelectionIdentity} from "../../src/lib/ingest-selection-identity.ts";
import {buildLoggedSelectionIdentity} from "./ingestion-selection-identity.mjs";
import {proveNaturalSource,proveDeployment,proveCloudflareContinuity,proveSignedContentReceipt,classifyContentOnly,CONTENT_PLAN_PATH,expectedReadOnlySmoke,REPOSITORY,NATURAL_WORKFLOW,ORDINARY_WORKFLOW,FAILED_BOOTSTRAP_SHA,BOOTSTRAP_SOURCE_SHA,FAILED_BOOTSTRAP_RUN,FAILED_BOOTSTRAP_JOB,safeJobLogArgs,proveUndeployedBootstrap} from "./postdeploy-source-receipt.mjs";

const old="a".repeat(40),target="b".repeat(40),worker="11111111-1111-1111-1111-111111111111",next="22222222-2222-2222-2222-222222222222";
const time=Date.UTC(2026,11,30,13,17,0),iso=t=>new Date(t).toISOString();
const repo={full_name:REPOSITORY};
async function naturalFixture(failed=2){
 const direct=Array.from({length:98},(_,i)=>({mode:"rss",url:"https://direct.example/"+String(i).padStart(3,"0")}));
 const google=Array.from({length:33},(_,i)=>({mode:"rss",url:"https://google.example/"+String(i).padStart(3,"0")}));
 const core=new Set(direct.slice(0,35).map(x=>x.url)),slot=Math.floor(time/1800000),d=selectRotatedSourceWindow(direct,core,12,slot),start=slot*10%google.length,g=Array.from({length:10},(_,i)=>google[(start+i)%google.length]);
 const id=await buildIngestionSelectionIdentity({configuredDirect:direct,configuredGoogle:google,directCoreUrls:core,directSelected:d.selected,googleSelected:g,directSlot:slot,googleSlot:slot,supplementalPerRun:12,googlePerRun:10});
 const diag=[...d.selected,...g].map((x,i)=>({sourceKey:x.mode+":"+x.url.toLowerCase(),source:"Fixture",transportClass:i<d.selected.length?"direct":"google",status:i<failed?503:200,count:i<failed?0:1,attempts:1}));
 const payload={selectionIdentity:id,diag,sourceCount:131,sourcesChecked:diag.length,directSources:d.selected.length,directSourcesConfigured:98,directSourcesChecked:d.selected.length,directSourcesDeferred:d.deferred,directSourceWindows:d.windows,googleNewsSourcesConfigured:33,googleNewsSourcesChecked:10,healthySources:diag.length-failed,quietSources:0,failedSources:failed};
 const identity=buildLoggedSelectionIdentity(payload,time+1000,time+2500);
 const run={id:100,workflow_id:NATURAL_WORKFLOW,path:".github/workflows/live-newsroom-smoke.yml",repository:repo,head_repository:repo,event:"schedule",run_attempt:1,head_branch:"main",head_sha:old,status:"completed",conclusion:"success",run_started_at:iso(time-5000),updated_at:iso(time+4000)};
 const job={id:101,run_id:100,run_attempt:1,head_sha:old,name:"smoke-live-newsroom",status:"completed",conclusion:"success",steps:[{name:"Check live ingestion and both publication sites",status:"completed",conclusion:"success",started_at:iso(time),completed_at:iso(time+3500)}]};
 const sourceLog=[iso(time+2501)+" INFO strict-ingest-source-identity-v1 "+JSON.stringify(identity),iso(time+2502)+" OK ingest-feeds elapsed=2s fetched=10 inserted=1 healthySources="+payload.healthySources+" quietSources=0 failedSources="+failed,iso(time+3500)+" Live newsroom smoke check passed for https://keeptxred-site.freddy-coppola.workers.dev and https://texasdefined.com"].join("\n");
 return{run,job,sourceLog,now:time+5000};
}
function deployFixture(sha=old,version=worker,id=10,at=time-100000){
 return{sha,status:{context:"keeptxred-production-current",state:"success",target_url:"https://github.com/"+REPOSITORY+"/actions/runs/"+id},run:{id,workflow_id:ORDINARY_WORKFLOW,path:".github/workflows/deploy-cloudflare-after-verify.yml",repository:repo,head_repository:repo,head_branch:"main",run_attempt:1},job:{id:id+1,run_id:id,run_attempt:1,name:"deploy",status:"completed",conclusion:"success",started_at:iso(at-1000),completed_at:iso(at+1000)},log:[iso(at-900)+" Verified revision is current main: "+sha,iso(at)+" Current Version ID: "+version,iso(at+800)+" Published verified production-current status for exact main "+sha+"."].join("\n")};
}
describe("authenticated natural source receipt and exact release class",()=>{
 it("accepts only one real natural attempt, receipt and exact strict count; rejects stale/replayed/mutated proof",async()=>{
  const f=await naturalFixture();const good=proveNaturalSource(f);expect(good.failed).toBe(2);
  for(const x of [
   {...f,run:{...f.run,event:"workflow_dispatch"}},{...f,run:{...f.run,run_attempt:2}},
   {...f,run:{...f.run,head_sha:target}},{...f,now:time+31*60*60*1000},
   {...f,job:{...f.job,steps:[{...f.job.steps[0],conclusion:"failure"}]}},
   {...f,sourceLog:f.sourceLog.replace("fetched=10","fetched=0")},
   {...f,sourceLog:f.sourceLog.replace("failedSources=2","failedSources=3")},
   {...f,sourceLog:f.sourceLog+"\n"+f.sourceLog},
   {...f,sourceLog:f.sourceLog.replace("INFO strict-ingest-source-identity-v1","INFO invalid")},
   await naturalFixture(8),
  ])expect(()=>proveNaturalSource(x)).toThrow();
 });
 it("binds source and target signed ordinary deployments and rejects unexpected Worker changes",async()=>{
  const source=proveDeployment(deployFixture()),receipt=proveNaturalSource(await naturalFixture()),newDeploy=proveDeployment(deployFixture(target,next,20,time+100000));
  const cf=[{created_on:iso(time-100000),versions:[{version_id:worker,percentage:100}]}];
  expect(proveCloudflareContinuity({source,receipt,deployments:cf}).sourceVersion).toBe(worker);
  const targetCF={created_on:iso(time+100000),versions:[{version_id:next,percentage:100}]};
  expect(proveCloudflareContinuity({source,receipt,deployments:[targetCF,...cf],target:{...newDeploy,previousSha:old}}).targetVersion).toBe(next);
  expect(()=>proveCloudflareContinuity({source,receipt,deployments:[targetCF,...cf]})).toThrow();
  expect(()=>proveCloudflareContinuity({source:{...source,sha:target},receipt,deployments:cf})).toThrow();
  expect(()=>proveCloudflareContinuity({source,receipt,deployments:[targetCF,{created_on:iso(time+2000),versions:[{version_id:next,percentage:100}]},...cf],target:{...newDeploy,previousSha:old}})).toThrow();
  const d=deployFixture();expect(()=>proveDeployment({...d,status:{...d.status,target_url:"https://github.com/"+REPOSITORY+"/actions/runs/99"}})).toThrow();
  expect(()=>proveDeployment({...d,log:d.log.replace(worker,next)+d.log})).toThrow();
 });
 it("requires a separate exact plan and permits later hold/restoration with fresh source evidence",()=>{
  const path="src/lib/original-value-holds.ts",before="c".repeat(40),after="d".repeat(40),planSha="e".repeat(40);
  const natural=readFileSync("scripts/news/smoke-live-newsroom.mjs","utf8"),readOnly=readFileSync("scripts/news/smoke-readonly-newsroom.mjs","utf8");
  const plan=JSON.stringify({schema:1,baseSha:old,entries:[{path,before,after}]});
  const compare=(source,files)=>({status:"ahead",behind_by:0,merge_base_commit:{sha:source},files});
  const generic={sourceSmokeBefore:natural,sourceSmokeAfter:natural,readOnlySmoke:readOnly};
  const planArgs={...generic,sourceSha:old,targetSha:planSha,compare:compare(old,[{filename:CONTENT_PLAN_PATH,status:"added"}]),blobs:{[CONTENT_PLAN_PATH]:"f".repeat(40)},beforeBlobs:{[path]:before},targetPlan:plan};
  expect(classifyContentOnly(planArgs).phase).toBe("plan");
  const content={...generic,sourceSha:planSha,targetSha:target,compare:compare(planSha,[{filename:path,status:"modified"}]),blobs:{[path]:after},beforeBlobs:{[path]:before},priorPlan:plan,targetPlan:plan,priorPlanBaseSha:old};
  expect(classifyContentOnly(content).phase).toBe("content");
  expect(()=>classifyContentOnly({...content,priorPlan:null})).toThrow();
  expect(()=>classifyContentOnly({...content,priorPlanBaseSha:target})).toThrow();
  expect(()=>classifyContentOnly({...content,blobs:{[path]:"0".repeat(40)}})).toThrow();
  expect(()=>classifyContentOnly({...content,beforeBlobs:{[path]:"0".repeat(40)}})).toThrow();
  expect(()=>classifyContentOnly({...content,readOnlySmoke:readOnly+" altered"})).toThrow();
  expect(()=>classifyContentOnly({...content,sourceSmokeAfter:natural+" altered"})).toThrow();
  expect(()=>classifyContentOnly({...content,compare:compare(planSha,[{filename:path,status:"modified"},{filename:CONTENT_PLAN_PATH,status:"modified"}])})).toThrow();
  for(const path of ["src/routes/api/public/hooks/ingest-feeds.ts","src/lib/new-source.ts",".github/workflows/live-newsroom-smoke.yml","scripts/news/postdeploy-source-receipt.mjs","src/lib/newsroom-research-rescue.ts"]){
    const malicious=JSON.stringify({schema:1,baseSha:old,entries:[{path,before,after}]});
    expect(()=>classifyContentOnly({...planArgs,targetPlan:malicious,beforeBlobs:{[path]:before}})).toThrow();
  }
  const restorePlan=JSON.stringify({schema:1,baseSha:target,entries:[{path,before:after,after:before}]});
  expect(classifyContentOnly({...planArgs,sourceSha:target,targetSha:"0".repeat(40),compare:compare(target,[{filename:CONTENT_PLAN_PATH,status:"modified"}]),beforeBlobs:{[path]:after},priorPlan:plan,targetPlan:restorePlan}).phase).toBe("plan");
  expect(()=>classifyContentOnly({...content,compare:{...content.compare,status:"diverged",behind_by:1}})).toThrow();
  expect(()=>classifyContentOnly({...content,targetSha:planSha})).toThrow();
 });
 it("authenticates a second content-only deployment against actual exact ordered Worker-chain evidence",async()=>{
  const source=proveDeployment(deployFixture()),receipt=proveNaturalSource(await naturalFixture()),second="c".repeat(40),last="33333333-3333-3333-3333-333333333333";
  const first={...proveDeployment(deployFixture(target,next,20,time+100000)),previousSha:old};
  const nextTarget={...proveDeployment(deployFixture(second,last,30,time+200000)),previousSha:target};
  const cf=[{created_on:iso(time+200000),versions:[{version_id:last,percentage:100}]},{created_on:iso(time+100000),versions:[{version_id:next,percentage:100}]},{created_on:iso(time-100000),versions:[{version_id:worker,percentage:100}]}];
  expect(proveCloudflareContinuity({source,receipt,deployments:cf,verifiedHistory:[first],target:nextTarget}).targetVersion).toBe(last);
  expect(()=>proveCloudflareContinuity({source,receipt,deployments:cf,verifiedHistory:[],target:nextTarget})).toThrow();
  expect(()=>proveCloudflareContinuity({source,receipt,deployments:cf,verifiedHistory:[{...first,previousSha:second}],target:nextTarget})).toThrow();
  expect(()=>proveCloudflareContinuity({source,receipt,deployments:[...cf,{created_on:iso(time+150000),versions:[{version_id:next,percentage:100}]}],verifiedHistory:[first],target:nextTarget})).toThrow();
 });
 it("rejects forged, stale, failed or alternate-job intermediate reader receipts",async()=>{
  const receipt=proveNaturalSource(await naturalFixture()),source=proveDeployment(deployFixture()),proof=proveDeployment(deployFixture(target,next,20,time+100000));
  const classification={sourceSha:old,targetSha:target,phase:"content",paths:["src/lib/original-value-holds.ts"]};
  const pre={...receipt,...classification,naturalSourceSha:receipt.sourceSha,sourceVersion:source.version,previousVersion:source.version};
  const post={...pre,targetVersion:next,targetOrdinaryRun:20};
  const f=deployFixture(target,next,20,time+100000);
  const run={...f.run,status:"completed",conclusion:"success"};
  const status={context:"keeptxred-content-only-source",state:"success",target_url:"https://github.com/"+REPOSITORY+"/actions/runs/20"};
  const smokeJob={name:"Post-deploy newsroom smoke",conclusion:"success",status:"completed",run_id:20,run_attempt:1};
  const deployLog=iso(time+1)+" CONTENT_ONLY_PREDEPLOY_SOURCE_RECEIPT "+JSON.stringify(pre);
  const smokeLog=iso(time+200000)+" CONTENT_ONLY_POSTDEPLOY_SOURCE_RECEIPT "+JSON.stringify(post);
  const args={run,status,deployLog,smokeJob,smokeLog,receipt,classification,source,previous:source,proof};
  expect(proveSignedContentReceipt(args).previousSha).toBe(old);
  for(const x of [
    {...args,status:{...status,state:"pending"}},{...args,status:{...status,target_url:status.target_url+"0"}},
    {...args,run:{...run,conclusion:"failure"}},{...args,smokeJob:{...smokeJob,conclusion:"failure"}},
    {...args,smokeJob:{...smokeJob,run_attempt:2}},{...args,smokeLog:smokeLog.replace(next,worker)},
    {...args,smokeLog:smokeLog.replace(receipt.proofSha256,"0".repeat(64))},
    {...args,deployLog:deployLog+"\n"+deployLog},{...args,receipt:{...receipt,sourceRun:999}},
    {...args,classification:{...classification,paths:[]}},
  ])expect(()=>proveSignedContentReceipt(x)).toThrow();
 });
 it("admits all exact reviewed pending reader families without admitting protected deployment or source plumbing",()=>{
  const natural=readFileSync("scripts/news/smoke-live-newsroom.mjs","utf8"),readOnly=readFileSync("scripts/news/smoke-readonly-newsroom.mjs","utf8"),g={sourceSmokeBefore:natural,sourceSmokeAfter:natural,readOnlySmoke:readOnly},before="c".repeat(40),after="d".repeat(40);
  const paths=["src/routes/laws.index.tsx","src/lib/texas-law-research-paths.ts","src/lib/texas-law-research-paths.test.ts","scripts/authority/review-indexed-reference.mjs","src/routes/shop.index.tsx","src/routes/shipping-policy.tsx","src/lib/shop-product-offers.test.ts","src/data/article-bodies.ts","src/data/texas-border-policy-authority.test.ts","scripts/authority/indexed-authority-content-evidence.json","src/routes/civic-tools.tsx","src/routes/civic-tools.bill-finder.tsx","src/routes/civic-tools.compare-legislators.tsx","src/lib/civic-tools-original-value.test.ts","src/routes/texas-legislature.committees.index.tsx","src/routes/texas-legislature.committees.$committeeSlug.tsx","src/lib/committee-directory-reader.ts","src/lib/committee-directory-reader.test.ts","src/components/authority/CitationCollectionTrustRouter.tsx","scripts/authority/main-section-refresh.json","scripts/authority/review-main-sections.mjs","scripts/ci/original-value-audit.mjs","scripts/ci/original-value-audit.test.mjs","scripts/authority/original-value-known-inventory.json","scripts/ci/audit-sitemap-page-indexability.mjs"];
  const planArgs=entries=>({...g,sourceSha:old,targetSha:target,compare:{status:"ahead",behind_by:0,merge_base_commit:{sha:old},files:[{filename:CONTENT_PLAN_PATH,status:"added"}]},beforeBlobs:Object.fromEntries(entries.map(x=>[x.path,x.before])),targetPlan:JSON.stringify({schema:1,baseSha:old,entries})});
  expect(classifyContentOnly(planArgs(paths.map(path=>({path,before,after})))).phase).toBe("plan");
  const audit={path:".github/workflows/audit-sitemap-page-indexability.yml",before:"8563d1e94b208bf26a1dcd3fbde04d2330676899",after:"e4d2b36d17e7cb40bfb3531791fcefb4f61b52ff"};
  expect(classifyContentOnly(planArgs([audit])).phase).toBe("plan");
  expect(()=>classifyContentOnly(planArgs([{...audit,after}]))).toThrow();
  const representatives=[
    {path:"src/lib/representative-quality-gates.ts",before:"8d7acc315b31b059d86c38f0d456dea5010237d5",after:"deb57a7842cb33f5e7ba92180bda388997b33822"},
    {path:"src/lib/representative-profile-fact-reconciliation.ts",before:null,after:"d184c7f9a0b5aea384965aa9c27ec4ecef7d8b01"},
    {path:"src/lib/representative-profile-fact-reconciliation.test.ts",before:null,after:"4a1c7797cc9d1719626c5163f6069d38028f2da4"},
  ];
  expect(classifyContentOnly(planArgs(representatives)).phase).toBe("plan");
  expect(()=>classifyContentOnly(planArgs(representatives.slice(0,1)))).toThrow();
  expect(()=>classifyContentOnly(planArgs([{...representatives[0],after},...representatives.slice(1)]))).toThrow();
  for(const path of ["src/start.ts","src/lib/seo.ts","src/lib/sitemap-shared.ts","src/routes/api.public.hooks.ingest-feeds.ts","src/lib/checkout.functions.ts",".github/workflows/deploy-cloudflare-after-verify.yml","scripts/news/postdeploy-content-smoke.mjs","package.json","src/routeTree.gen.ts","src/lib/unreviewed.ts"])expect(()=>classifyContentOnly(planArgs([{path,before,after}]))).toThrow();
 });
 it("future owner-backed static reader route and JSON data are exact prior-owner scoped, reject executable or unknown mutations",()=>{
  const natural=readFileSync("scripts/news/smoke-live-newsroom.mjs","utf8"),readOnly=readFileSync("scripts/news/smoke-readonly-newsroom.mjs","utf8"),g={sourceSmokeBefore:natural,sourceSmokeAfter:natural,readOnlySmoke:readOnly};
  const before="c".repeat(40),after="d".repeat(40),planSha="e".repeat(40),ownerPath="/find-representative",sourceOwners=[{path:ownerPath,reviewDays:30,sources:["https://wrm.capitol.texas.gov/"]}];
  const route="src/routes/find-representative.tsx",data="src/data/find-representative.json",entries=[{path:route,before,after,ownerPath},{path:data,before:null,after,ownerPath}],manifest=JSON.stringify({schema:1,baseSha:old,entries});
  const plan={...g,sourceOwners,sourceSha:old,targetSha:planSha,compare:{status:"ahead",behind_by:0,merge_base_commit:{sha:old},files:[{filename:CONTENT_PLAN_PATH,status:"added"}]},beforeBlobs:{[route]:before,[data]:null},targetPlan:manifest};
  expect(classifyContentOnly(plan).phase).toBe("plan");
  expect(()=>classifyContentOnly({...plan,sourceOwners:[]})).toThrow();
  expect(()=>classifyContentOnly({...plan,sourceOwners:[{...sourceOwners[0],sources:["https://keeptxred.com/"]}]})).toThrow();
  const patch="@@ -1,1 +1,1 @@\n-<p>Old factual prose</p>\n+<p>Current factual prose</p>";
  const content={...g,sourceOwners,sourceSha:planSha,targetSha:target,compare:{status:"ahead",behind_by:0,merge_base_commit:{sha:planSha},files:[{filename:route,status:"modified",patch},{filename:data,status:"added"}]},beforeBlobs:plan.beforeBlobs,blobs:{[route]:after,[data]:after},targetStaticData:{[data]:'{"source":"official"}'},priorPlan:manifest,targetPlan:manifest,priorPlanBaseSha:old};
  expect(classifyContentOnly(content).phase).toBe("content");
  for(const p of ["@@ -1 +1 @@\n-fetch(url)\n+fetch(url,{method:'POST'})","@@ -1 +1 @@\n-<p>Old</p>\n+<p>{writeDb()}</p>","@@ -1 +1 @@\n-<p>Old</p>\n+<p onClick=\"run()\">New</p>", ""])expect(()=>classifyContentOnly({...content,compare:{...content.compare,files:[{filename:route,status:"modified",patch:p},{filename:data,status:"added"}]}})).toThrow();
  expect(()=>classifyContentOnly({...content,targetStaticData:{[data]:"export const unsafe=fetch(url)"}})).toThrow();
  for(const path of ["src/lib/find-representative.ts","src/routes/other.tsx","src/routes/api.public.tsx","src/start.ts"]){
    const bad={...entries[0],path};
    expect(()=>classifyContentOnly({...plan,targetPlan:JSON.stringify({schema:1,baseSha:old,entries:[bad]}),beforeBlobs:{[path]:before}})).toThrow();
  }
 });
 it("actual workflow source leaves natural ingestion, scheduled publisher and research unchanged; no content-only postdeploy writers or legacy fallback",()=>{
  const read=p=>readFileSync(p,"utf8"),ordinary=read(".github/workflows/deploy-cloudflare-after-verify.yml"),live=read(".github/workflows/live-newsroom-smoke.yml"),research=read(".github/workflows/research-newsroom-evidence.yml"),ensure=read(".github/workflows/ensure-cloudflare-production-current.yml"),publisher=read(".github/workflows/run-daily-news-now.yml"),smoke=read("scripts/news/smoke-live-newsroom.mjs");
  expect(ordinary).toContain('node scripts/news/postdeploy-content-smoke.mjs preflight "$VERIFIED_SHA"');
  expect(ordinary).toContain("needs.deploy.outputs.release_class == 'explicitly-authorized-newsroom-write'");
  expect(ordinary).toContain("keeptxred-content-only-source");
  expect(ordinary.indexOf("name: Set up Node for exact pre-build source proof") < ordinary.indexOf("id: content_preflight")).toBe(true);
  expect(ordinary.indexOf("id: content_preflight") < ordinary.indexOf("name: Install dependencies")).toBe(true);
  expect(ordinary.indexOf("id: content_preflight") < ordinary.indexOf("name: Build and validate Worker package")).toBe(true);
  expect(ordinary).toContain('test "$(git rev-parse HEAD)" = "$VERIFIED_SHA"');
  expect(ordinary).toContain('test "$parent_count" = 1');
  expect(ordinary).toContain('test "$(git hash-object "$protected")" = "$expected"');
  expect(ordinary).toContain("Protected verifier drift");
  expect(ordinary.indexOf("Protected verifier drift") < ordinary.indexOf('node scripts/news/postdeploy-content-smoke.mjs preflight "$VERIFIED_SHA"')).toBe(true);
  expect(live).toContain("id: strict_source\n        if: github.event_name != 'workflow_run'");
  expect(live).toContain("cron: '17 13 * * *'");
  expect(live).toContain('scripts/news/postdeploy-content-smoke.mjs postdeploy "$DEPLOY_SHA" "$DEPLOY_RUN"');
  expect(research).toContain("cron: \"35 */4 * * *\"");
  expect(research).toContain("Collect event-specific primary evidence without publishing\n        if: github.event_name != 'workflow_run'");
  expect(publisher).toContain('cron: "15 */4 * * *"');
  expect(ensure).toContain('gh workflow run deploy-cloudflare-after-verify.yml');
  expect(ensure).not.toContain('gh workflow run deploy-cloudflare-production.yml');
  expect(ensure).toContain('no legacy bypass or unbounded automatic retry');
  expect(smoke).toContain('method: "POST"');
  expect(smoke).toContain('["feed ingestion", checkIngestion]');
  const readOnly=read("scripts/news/smoke-readonly-newsroom.mjs");
  expect(readOnly).toBe(expectedReadOnlySmoke(smoke));
  expect(readOnly).not.toContain('method: "POST"');
  expect(readOnly).not.toContain("checkIngestion");
  const cli=read("scripts/news/postdeploy-content-smoke.mjs");
  expect(cli).toContain("checkMain(targetSha)");
  expect(cli).toContain("proveCloudflareContinuity");
  expect(read("scripts/news/postdeploy-source-receipt.mjs")).toContain("preflight natural proof does not match independently verified original");
  expect(cli).toContain("previous main is not an independent plan-only commit");
  expect(cli).toContain("proveSignedContentReceipt");
  expect(cli).toContain("deploymentParent(targetSha)===sourceSha");
  expect(cli).toContain("if(direct!==FAILED_BOOTSTRAP_SHA)return direct;");
  expect(cli).toContain("return proveUndeployedBootstrap({failedParent:parent(direct),failedStatuses,run,job,log:jobLog(job),compare:api(gh(");
  expect(cli).toContain("cursor=deploymentParent(cursor)");
  expect(cli).not.toContain("cursor=parent(cursor)");
  expect(cli).toContain("release_class=verified-content-only");
  expect(cli).not.toContain("release_class=explicitly-authorized-newsroom-write");
  expect(ordinary).toContain("test \"$RELEASE_CLASS\" = verified-content-only");
  expect(cli).not.toContain("SKIP_INGEST");
  expect(readOnly).toContain('no ingestion was invoked.');
 });
});

describe("exact pre-build bootstrap transport correction",()=>{
  it("allows escaped raw log bytes only for numeric authenticated job endpoint",()=>{
    expect(safeJobLogArgs(163543017197)).toEqual(["api","--allow-escape-sequences","repos/"+REPOSITORY+"/actions/jobs/163543017197/logs"]);
    for(const bad of [0,-1,1.5,NaN,"163543017197","../statuses"])expect(()=>safeJobLogArgs(bad)).toThrow();
  });
  it("permits only the witnessed pre-build failure and exact corrective diff",()=>{
    const run={id:FAILED_BOOTSTRAP_RUN,workflow_id:ORDINARY_WORKFLOW,repository:repo,head_repository:repo,path:".github/workflows/deploy-cloudflare-after-verify.yml",head_sha:FAILED_BOOTSTRAP_SHA,head_branch:"main",event:"workflow_run",run_attempt:1,status:"completed",conclusion:"failure"};
    const job={id:FAILED_BOOTSTRAP_JOB,run_id:run.id,run_attempt:1,head_sha:FAILED_BOOTSTRAP_SHA,name:"deploy",status:"completed",conclusion:"failure",steps:[{name:"Verify exact content-only release and recent natural source proof",conclusion:"failure"},...["Install dependencies","Build and validate Worker package","Deploy verified revision","Record verified production-current status for deployment reconciliation"].map(name=>({name,conclusion:"skipped"}))]};
    const failedStatuses=[{context:"keeptxred-content-only-source",state:"failure",target_url:"https://github.com/"+REPOSITORY+"/actions/runs/"+run.id}];
    const log=iso(time)+" Error: Command failed: gh api repos/"+REPOSITORY+"/actions/jobs/163543017197/logs\n"+iso(time)+" the response contains terminal escape sequences; pass --allow-escape-sequences to output it anyway";
    const compare={status:"ahead",behind_by:0,merge_base_commit:{sha:FAILED_BOOTSTRAP_SHA},files:[".github/workflows/deploy-cloudflare-after-verify.yml","scripts/news/postdeploy-content-smoke.mjs","scripts/news/postdeploy-source-receipt.mjs","scripts/news/postdeploy-source-receipt.test.mjs"].map(filename=>({filename,status:"modified"}))};
    const args={failedParent:BOOTSTRAP_SOURCE_SHA,failedStatuses,run,job,log,compare};
    expect(proveUndeployedBootstrap(args)).toBe(BOOTSTRAP_SOURCE_SHA);
    for(const bad of [{failedParent:old},{run:{...run,run_attempt:2}},{run:{...run,head_sha:old}},{failedStatuses:[...failedStatuses,{context:"keeptxred-production-current",state:"success"}]},{job:{...job,steps:job.steps.map(s=>s.name==="Deploy verified revision"?{...s,conclusion:"success"}:s)}},{log:log+"\n"+iso(time)+" Current Version ID: "+worker},{log:"transport failed"},{compare:{...compare,files:[...compare.files,{filename:"scripts/news/smoke-live-newsroom.mjs",status:"modified"}]}},{compare:{...compare,files:compare.files.slice(1)}}])expect(()=>proveUndeployedBootstrap({...args,...bad})).toThrow();
  });
});
