import { describe, expect, it } from "vitest";
import {readFileSync} from "node:fs";
import {selectRotatedSourceWindow} from "../../src/lib/ingest-source-window.ts";
import {buildIngestionSelectionIdentity} from "../../src/lib/ingest-selection-identity.ts";
import {buildLoggedSelectionIdentity} from "./ingestion-selection-identity.mjs";
import {proveNaturalSource,proveDeployment,proveCloudflareContinuity,classifyContentOnly,expectedReadOnlySmoke,REPOSITORY,NATURAL_WORKFLOW,ORDINARY_WORKFLOW} from "./postdeploy-source-receipt.mjs";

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
  expect(proveCloudflareContinuity({source,receipt,deployments:[targetCF,...cf],target:newDeploy}).targetVersion).toBe(next);
  expect(()=>proveCloudflareContinuity({source,receipt,deployments:[targetCF,...cf]})).toThrow();
  expect(()=>proveCloudflareContinuity({source:{...source,sha:target},receipt,deployments:cf})).toThrow();
  expect(()=>proveCloudflareContinuity({source,receipt,deployments:[targetCF,{created_on:iso(time+2000),versions:[{version_id:next,percentage:100}]},...cf],target:newDeploy})).toThrow();
  const d=deployFixture();expect(()=>proveDeployment({...d,status:{...d.status,target_url:"https://github.com/"+REPOSITORY+"/actions/runs/99"}})).toThrow();
  expect(()=>proveDeployment({...d,log:d.log.replace(worker,next)+d.log})).toThrow();
 });
 it("exact reviewed content-only catalog pin passes; mixed, unknown, changed central bytes and incomplete bootstrap fail closed",()=>{
  const path="src/lib/original-value-holds.ts",compare={status:"ahead",behind_by:0,merge_base_commit:{sha:old},files:[{filename:path,status:"added"}]},natural=readFileSync("scripts/news/smoke-live-newsroom.mjs","utf8"),readOnly=readFileSync("scripts/news/smoke-readonly-newsroom.mjs","utf8"),base={sourceSha:old,targetSha:target,compare,blobs:{[path]:"e9a12e2f0c41707fb2baf82b84e74307c0cdd06d"},sourceSmokeBefore:natural,sourceSmokeAfter:natural,readOnlySmoke:readOnly};
  expect(classifyContentOnly(base).class).toBe("verified-content-only");
  expect(()=>classifyContentOnly({...base,blobs:{[path]:"0".repeat(40)}})).toThrow();
  for(const filename of ["src/routes/api/public/hooks/ingest-feeds.ts","src/lib/new-source.ts",".github/reconcile-news-history-once",".github/workflows/live-newsroom-smoke.yml"])expect(()=>classifyContentOnly({...base,compare:{...compare,files:[...compare.files,{filename,status:"modified"}]}})).toThrow();
  expect(()=>classifyContentOnly({...base,compare:{...compare,status:"diverged",behind_by:1}})).toThrow();
  expect(()=>classifyContentOnly({...base,targetSha:old})).toThrow();
  expect(()=>classifyContentOnly({...base,readOnlySmoke:readOnly+" altered"})).toThrow();
  expect(()=>classifyContentOnly({...base,sourceSmokeAfter:natural+" altered"})).toThrow();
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
  expect(cli).toContain("preflight natural proof does not match independently verified original");
  expect(cli).not.toContain("SKIP_INGEST");
  expect(readOnly).toContain('no ingestion was invoked.');
 });
});
