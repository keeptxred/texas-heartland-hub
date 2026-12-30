import {execFileSync} from "node:child_process";
import {appendFileSync} from "node:fs";
import {proveNaturalSource,proveDeployment,proveCloudflareContinuity,classifyContentOnly,REPOSITORY,NATURAL_WORKFLOW} from "./postdeploy-source-receipt.mjs";
const api=path=>JSON.parse(execFileSync("gh",["api",path],{encoding:"utf8",maxBuffer:32*1024*1024,timeout:60_000}));
const raw=path=>execFileSync("gh",["api",path],{encoding:"utf8",maxBuffer:32*1024*1024,timeout:60_000});
const gh=path=>"repos/"+REPOSITORY+"/"+path;
const fail=(ok,msg)=>{if(!ok)throw Error("content-only deployment: "+msg)};
const exact=(rows,label)=>{fail(rows.length===1,label);return rows[0]};
const clean=s=>s.replace(/\x1b\[[0-9;]*m/g,"");
const runAt=id=>api(gh("actions/runs/"+id));
const jobs=(run)=>api(gh("actions/runs/"+run.id+"/attempts/"+run.run_attempt+"/jobs?per_page=100")).jobs;
const jobLog=job=>raw(gh("actions/jobs/"+job.id+"/logs"));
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
function classify(sourceSha,targetSha){
 const commit=api(gh("commits/"+targetSha));
 fail(!/\[run-image-backlog\]|\[run-openai-article-image\]|Run Phase 13 AI shadow canary/i.test(commit.commit?.message||""),"content-only target has a write/paid incident sentinel");
 const compare=api(gh("compare/"+sourceSha+"..."+targetSha));
 const blobs=Object.fromEntries((compare.files??[]).map(x=>[x.filename,x.sha]));
 const p="scripts/news/smoke-live-newsroom.mjs",w=".github/workflows/live-newsroom-smoke.yml";
 return classifyContentOnly({sourceSha,targetSha,compare,blobs,sourceSmokeBefore:text(sourceSha,p),sourceSmokeAfter:text(targetSha,p),readOnlySmoke:text(targetSha,"scripts/news/smoke-readonly-newsroom.mjs"),sourceWorkflowBefore:text(sourceSha,w),sourceWorkflowAfter:text(targetSha,w)});
}
const mode=process.argv[2],targetSha=process.argv[3],ordinaryRun=Number(process.argv[4]||0);
fail(["preflight","postdeploy"].includes(mode)&&/^[0-9a-f]{40}$/.test(targetSha),"explicit phase and exact SHA required");
checkMain(targetSha);
if(mode==="preflight"){
 const {receipt}=natural();
 const source=ordinary(receipt.sourceSha).proof;
 const classification=classify(receipt.sourceSha,targetSha);
 const continuity=proveCloudflareContinuity({source,receipt,deployments:await deployments()});
 const proof={...receipt,...classification,sourceVersion:continuity.sourceVersion};
 console.log("CONTENT_ONLY_PREDEPLOY_SOURCE_RECEIPT "+JSON.stringify(proof));
 fail(process.env.GITHUB_OUTPUT,"missing protected deploy step output");
 appendFileSync(process.env.GITHUB_OUTPUT,"release_class=verified-content-only\n");
}else{
 fail(Number.isSafeInteger(ordinaryRun)&&ordinaryRun>0,"missing exact triggering ordinary run");
 const target=ordinary(targetSha,ordinaryRun);
 const line=exact(clean(target.log).split(/\r?\n/).filter(x=>/Z CONTENT_ONLY_PREDEPLOY_SOURCE_RECEIPT \{/.test(x)),"missing original preflight source proof");
 const bound=JSON.parse(line.split("CONTENT_ONLY_PREDEPLOY_SOURCE_RECEIPT ")[1]);
 const {receipt}=natural(bound.sourceRun);
 const source=ordinary(receipt.sourceSha).proof;
 const classification=classify(receipt.sourceSha,targetSha);
 fail(bound.targetSha===targetSha&&bound.sourceSha===receipt.sourceSha&&bound.sourceRun===receipt.sourceRun&&bound.sourceJob===receipt.sourceJob&&bound.proofSha256===receipt.proofSha256&&bound.logSha256===receipt.logSha256&&bound.sourceVersion===source.version&&JSON.stringify(bound.paths)===JSON.stringify(classification.paths),"preflight natural proof does not match independently verified original");
 const continuity=proveCloudflareContinuity({source,receipt,deployments:await deployments(),target:target.proof});
 const proof={...receipt,...classification,...continuity,targetOrdinaryRun:ordinaryRun};
 console.log("CONTENT_ONLY_POSTDEPLOY_SOURCE_RECEIPT "+JSON.stringify(proof));
 checkMain(targetSha);
 const {runReadOnlySmoke}=await import("./smoke-readonly-newsroom.mjs");
 await runReadOnlySmoke(proof);
 checkMain(targetSha);
 proveCloudflareContinuity({source,receipt,deployments:await deployments(),target:target.proof});
}
