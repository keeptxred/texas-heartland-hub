import { describe, expect, it } from "vitest";
import {readFileSync} from "node:fs";
import {selectRotatedSourceWindow} from "../../src/lib/ingest-source-window.ts";
import {buildIngestionSelectionIdentity} from "../../src/lib/ingest-selection-identity.ts";
import {buildLoggedSelectionIdentity} from "./ingestion-selection-identity.mjs";
import {proveNaturalSource,proveDeployment,proveCloudflareContinuity,proveSignedContentReceipt,classifyContentOnly,CONTENT_PLAN_PATH,expectedReadOnlySmoke,REPOSITORY,NATURAL_WORKFLOW,ORDINARY_WORKFLOW} from "./postdeploy-source-receipt.mjs";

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
 it("actual workflow source leaves natural ingestion, scheduled publisher and research unchanged; no content-only postdeploy writers or legacy fallback",()=>{
  const read=p=>readFileSync(p,"utf8"),ordinary=read(".github/workflows/deploy-cloudflare-after-verify.yml"),live=read(".github/workflows/live-newsroom-smoke.yml"),research=read(".github/workflows/research-newsroom-evidence.yml"),ensure=read(".github/workflows/ensure-cloudflare-production-current.yml"),publisher=read(".github/workflows/run-daily-news-now.yml"),smoke=read("scripts/news/smoke-live-newsroom.mjs");
  expect(ordinary).toContain('node scripts/news/postdeploy-content-smoke.mjs preflight "$VERIFIED_SHA"');
  expect(ordinary).toContain("needs.deploy.outputs.release_class == 'explicitly-authorized-newsroom-write'");
  expect(ordinary).toContain("keeptxred-content-only-source");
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
  expect(cli).toContain("parent(targetSha)===sourceSha");
  expect(cli).toContain("release_class=verified-content-only");
  expect(cli).not.toContain("release_class=explicitly-authorized-newsroom-write");
  expect(ordinary).toContain("test \"$RELEASE_CLASS\" = verified-content-only");
  expect(cli).not.toContain("SKIP_INGEST");
  expect(readOnly).toContain('no ingestion was invoked.');
 });
});
