import {execFileSync} from "node:child_process";
import {appendFileSync} from "node:fs";
import {proveNaturalSource,proveDeployment,proveCloudflareContinuity,classifyContentOnly,readContentReceipt,verifyBoundContentReceipt,proveSignedContentReceipt,CONTENT_PLAN_PATH,REPOSITORY,NATURAL_WORKFLOW,FAILED_BOOTSTRAP_SHA,safeJobLogArgs,proveUndeployedBootstrap} from "./postdeploy-source-receipt.mjs";
const api=path=>JSON.parse(execFileSync("gh",["api",path],{encoding:"utf8",maxBuffer:32*1024*1024,timeout:60_000}));
const gh=path=>"repos/"+REPOSITORY+"/"+path;
const fail=(ok,msg)=>{if(!ok)throw Error("content-only deployment: "+msg)};
const exact=(rows,label)=>{fail(rows.length===1,label);return rows[0]};
const clean=s=>s.replace(/\x1b\[[0-9;]*m/g,"");
const runAt=id=>api(gh("actions/runs/"+id));
const jobs=(run)=>api(gh("actions/runs/"+run.id+"/attempts/"+run.run_attempt+"/jobs?per_page=100")).jobs;
const jobLog=job=>execFileSync("gh",safeJobLogArgs(job.id),{encoding:"utf8",maxBuffer:32*1024*1024,timeout:60_000});
const blob=(sha,path)=>api(gh("contents/"+path.split("/").map(encodeURIComponent).join("/")+"?ref="+sha));
const text=(sha,path)=>Buffer.from(blob(sha,path).content,"base64").toString("utf8");
const checkMain=sha=>fail(api(gh("git/ref/heads/main")).object.sha===sha,"target no longer current main");
async function deployments(){
 const account=process.env.CLOUDFLARE_ACCOUNT_ID, token=process.env.CLOUDFLARE_API_TOKEN;
 fail(account&&token,"Cloudflare read credentials unavailable");
 const r=await fetch("https://api.cloudflare.com/client/v4/accounts/"+account+"/workers/scripts/keeptxred-site/deployments",{headers:{Authorization:"Bearer "+token},signal:AbortSignal.timeout(20_000)});
 fail(r.ok,"Cloudflare deployment history unavailable");
 const j=await r.json();fail(j.success===true,"Cloudflare deployment history not verified");
 return j.result.deployments??j.result;
}
function natural(id){
 const run=id?runAt(id):api(gh("actions/workflows/"+NATURAL_WORKFLOW+"/runs?event=schedule&branch=main&per_page=1")).workflow_runs[0];
 fail(run,"no latest natural source run");const job=exact(jobs(run).filter(x=>x.name==="smoke-live-newsroom"),"missing exact natural smoke job");
 return {run,receipt:proveNaturalSource({run,job,sourceLog:jobLog(job)})};
}
function ordinary(sha,expectedRun){
 const status=exact(api(gh("commits/"+sha+"/status")).statuses.filter(x=>x.context==="keeptxred-production-current"),"missing or duplicate production-current status");
 const m=String(status.target_url).match(/\/actions\/runs\/(\d+)$/);
 fail(m&&(!expectedRun||Number(m[1])===expectedRun),"wrong production-current run");
 const run=runAt(Number(m[1]));const job=exact(jobs(run).filter(x=>x.name==="deploy"),"missing exact ordinary deploy job");
 const log=jobLog(job);return {run,job,log,proof:proveDeployment({sha,status,run,job,log})};
}
function maybeBlob(sha,path){
 try{return blob(sha,path)}catch(e){const msg=String(e.stderr||e.message||"");fail(/HTTP 404|404 Not Found/.test(msg),"unable to read exact prior/target blob "+path);return null;}
}
const maybeText=(sha,path)=>{const b=maybeBlob(sha,path);return b?Buffer.from(b.content,"base64").toString("utf8"):null;};
const parent=sha=>{const ps=api(gh("commits/"+sha)).parents;fail(ps?.length===1,"release requires exactly one protected squash parent");return ps[0].sha;};
function deploymentParent(sha){
 const direct=parent(sha);
 if(direct!==FAILED_BOOTSTRAP_SHA)return direct;
 const run=runAt(52883478258),job=exact(jobs(run).filter(x=>x.id===163717642898),"exact failed bootstrap deploy job missing");
 const failedStatuses=api(gh("commits/"+direct+"/status")).statuses;
 return proveUndeployedBootstrap({failedParent:parent(direct),failedStatuses,run,job,log:jobLog(job),compare:api(gh("compare/"+direct+"..."+sha))});
}
function classify(sourceSha,targetSha){
 const commit=api(gh("commits/"+targetSha));
 fail(!/\[run-image-backlog\]|\[run-openai-article-image\]|Run Phase 13 AI shadow canary/i.test(commit.commit?.message||""),"content-only target has a write/paid incident sentinel");
 fail(deploymentParent(targetSha)===sourceSha,"release must be a single exact protected squash descendant");
 const compare=api(gh("compare/"+sourceSha+"..."+targetSha));
 const blobs=Object.fromEntries((compare.files??[]).map(x=>[x.filename,x.sha]));
 const p="scripts/news/smoke-live-newsroom.mjs",w=".github/workflows/live-newsroom-smoke.yml";
 const priorPlan=maybeText(sourceSha,CONTENT_PLAN_PATH),targetPlan=maybeText(targetSha,CONTENT_PLAN_PATH);
 let priorPlanBaseSha=null,beforeBlobs={},sourceOwners=[],targetStaticData={};
 if(priorPlan!==null&&priorPlan===targetPlan){
   const prior=parent(sourceSha),priorDiff=api(gh("compare/"+prior+"..."+sourceSha));
   fail(priorDiff.files?.length===1&&priorDiff.files[0].filename===CONTENT_PLAN_PATH,"previous main is not an independent plan-only commit");
   priorPlanBaseSha=prior;
 }
 const planJson=targetPlan!==null?JSON.parse(targetPlan):null;
 if(planJson?.entries){
   fail(Array.isArray(planJson.entries)&&planJson.entries.length<=30,"unbounded content plan");
   if(planJson.entries.some(e=>Object.hasOwn(e,"ownerPath"))){
     const registry=JSON.parse(text(sourceSha,"scripts/authority/indexed-reference-review.json"));
     fail(Array.isArray(registry.records),"trusted current source-owner registry unavailable");
     sourceOwners=registry.records;
   }
   for(const e of planJson.entries){
     fail(typeof e.path==="string"&&e.path.length<300&&!e.path.includes(".."),"malformed plan path");
     beforeBlobs[e.path]=maybeBlob(sourceSha,e.path)?.sha??null;
     if(priorPlan===targetPlan&&typeof e.ownerPath==="string"&&e.path.endsWith(".json"))targetStaticData[e.path]=text(targetSha,e.path);
   }
 }
 return classifyContentOnly({sourceSha,targetSha,compare,blobs,beforeBlobs,sourceOwners,targetStaticData,priorPlan,targetPlan,priorPlanBaseSha,bootstrapAllowed:sourceSha==="bea059a391baea7e359ed533d9a0c348ba64f5da",sourceSmokeBefore:text(sourceSha,p),sourceSmokeAfter:text(targetSha,p),readOnlySmoke:text(targetSha,"scripts/news/smoke-readonly-newsroom.mjs"),sourceWorkflowBefore:text(sourceSha,w),sourceWorkflowAfter:text(targetSha,w)});
}
function signedHistory(receipt,source,targetParent){
 const rev=[];let cursor=targetParent;
 while(cursor!==source.sha){fail(rev.length<20,"unbounded intervening release chain");rev.push(cursor);cursor=deploymentParent(cursor);}
 const history=[];let previous=source;
 for(const sha of rev.reverse()){
   const release=ordinary(sha),classification=classify(previous.sha,sha),run=release.run;
   const status=exact(api(gh("commits/"+sha+"/status")).statuses.filter(x=>x.context==="keeptxred-content-only-source"),"previous content-only receipt unavailable");
   const smoke=exact(jobs(run).filter(x=>x.name==="Post-deploy newsroom smoke"),"missing prior exact read-only job");
   const entry=proveSignedContentReceipt({run,status,deployLog:release.log,smokeJob:smoke,smokeLog:jobLog(smoke),receipt,classification,source,previous,proof:release.proof});history.push(entry);previous=entry;
 }
 return{history,previous};
}
const mode=process.argv[2],targetSha=process.argv[3],ordinaryRun=Number(process.argv[4]||0);
fail(["preflight","postdeploy"].includes(mode)&&/^[0-9a-f]{40}$/.test(targetSha),"explicit phase and exact SHA required");
checkMain(targetSha);
if(mode==="preflight"){
 const {receipt}=natural();
 const source=ordinary(receipt.sourceSha).proof;
 const {history,previous}=signedHistory(receipt,source,deploymentParent(targetSha));
 const classification=classify(previous.sha,targetSha);
 const continuity=proveCloudflareContinuity({source,receipt,deployments:await deployments(),verifiedHistory:history});
 const proof={...receipt,...classification,naturalSourceSha:receipt.sourceSha,sourceVersion:continuity.sourceVersion,previousVersion:continuity.previousVersion};
 console.log("CONTENT_ONLY_PREDEPLOY_SOURCE_RECEIPT "+JSON.stringify(proof));
 fail(process.env.GITHUB_OUTPUT,"missing protected deploy step output");
 appendFileSync(process.env.GITHUB_OUTPUT,"release_class=verified-content-only\n");
}else{
 fail(Number.isSafeInteger(ordinaryRun)&&ordinaryRun>0,"missing exact triggering ordinary run");
 const target=ordinary(targetSha,ordinaryRun);
 const bound=readContentReceipt(target.log,"CONTENT_ONLY_PREDEPLOY_SOURCE_RECEIPT");
 const {receipt}=natural(bound.sourceRun);
 const source=ordinary(receipt.sourceSha).proof;
 const {history,previous}=signedHistory(receipt,source,deploymentParent(targetSha));
 const classification=classify(previous.sha,targetSha);
 verifyBoundContentReceipt(bound,receipt,classification,source,previous);
 const targetProof={...target.proof,previousSha:previous.sha};
 const continuity=proveCloudflareContinuity({source,receipt,deployments:await deployments(),verifiedHistory:history,target:targetProof});
 const proof={...receipt,...classification,...continuity,naturalSourceSha:receipt.sourceSha,targetOrdinaryRun:ordinaryRun};
 console.log("CONTENT_ONLY_POSTDEPLOY_SOURCE_RECEIPT "+JSON.stringify(proof));
 checkMain(targetSha);
 const {runReadOnlySmoke}=await import("./smoke-readonly-newsroom.mjs");
 await runReadOnlySmoke(proof);
 checkMain(targetSha);
 proveCloudflareContinuity({source,receipt,deployments:await deployments(),verifiedHistory:history,target:targetProof});
}
