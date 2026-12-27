import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { assessIngestionTransport } from "./ingestion-transport-health.mjs";
import { buildLoggedSelectionIdentity, verifyLoggedSelectionIdentity } from "./ingestion-selection-identity.mjs";
import { REPO, currentMain, need, exactDeployRun } from "./read-only-release-policy.mjs";
export const digest=value=>createHash("sha256").update(value).digest("hex");
const SHA=/^[0-9a-f]{40}$/,UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/,ID=/^[1-9][0-9]*$/;
export function inspectPayload(payload,startedAt,endedAt){
  need(payload?.ok===true&&payload.mode==="source-read-only-v1"&&payload.verificationOnly===true&&
    Number.isSafeInteger(payload.fetched)&&payload.fetched>0&&payload.databaseWritesAttempted===0&&payload.inserted===0&&payload.candidates===0&&
    payload.rssBodiesRecovered===0&&payload.attributionBatches===0&&payload.attributionSplits===0&&payload.attributionRetries===0&&payload.attributionFailures===0&&payload.nativeMinted===0&&payload.aiCalls===0&&
    Number.isSafeInteger(payload.healthySources)&&payload.healthySources>0,"Invalid explicit read-only source receipt");
  const transport=assessIngestionTransport(payload);
  need(transport.failureRatio<=.10,"Read-only source transport threshold failed");
  const selectionIdentity=buildLoggedSelectionIdentity(payload,startedAt,endedAt);
  return {mode:"source-read-only-v1",verificationOnly:true,databaseWritesAttempted:0,fetched:payload.fetched,inserted:0,
    rssBodiesRecovered:0,attributionBatches:0,aiCalls:0,threshold:.10,selectionIdentity};
}
export function validateSourceEvidence(value){
  need(value?.mode==="source-read-only-v1"&&value.verificationOnly===true&&value.databaseWritesAttempted===0&&
    value.inserted===0&&value.rssBodiesRecovered===0&&value.attributionBatches===0&&value.aiCalls===0&&value.threshold===.10&&Number.isSafeInteger(value.fetched)&&value.fetched>0,
    "Invalid saved read-only evidence");
  const id=verifyLoggedSelectionIdentity(value.selectionIdentity);
  need(id.counts.checked>0&&id.counts.healthy>0&&id.counts.failed/id.counts.checked<=.10,"Invalid saved strict source threshold");return value;
}
export async function currentWorker(expected){
  const account=process.env.CLOUDFLARE_ACCOUNT_ID??"",token=process.env.CLOUDFLARE_API_TOKEN??"";
  need(/^[0-9a-f]{32}$/.test(account)&&token&&UUID.test(expected),"Missing exact Worker identity");
  const response=await fetch("https://api.cloudflare.com/client/v4/accounts/"+account+"/workers/scripts/keeptxred-site/deployments",
    {headers:{Authorization:"Bearer "+token,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(15000)});
  need(response.ok,"Worker identity unavailable");
  const data=await response.json(),d=data.result?.deployments?.[0],versions=d?.versions;
  need(data.success===true&&UUID.test(d?.id??"")&&versions?.length===1&&versions[0].percentage===100&&versions[0].version_id===expected,"Stale or split signed Worker");
  return {deployment:d.id,worker:expected};
}
const identity=env=>({sourceSha:env.KTR_RELEASE_SOURCE_SHA,worker:env.KTR_RELEASE_WORKER,run:env.GITHUB_RUN_ID,attempt:env.GITHUB_RUN_ATTEMPT});
function checkIdentity(x){need(SHA.test(x.sourceSha??"")&&UUID.test(x.worker??"")&&ID.test(x.run??"")&&x.attempt==="1","Invalid exact signed source identity");}
export function bindReceipt(open,close,source,expected){
  checkIdentity(expected);
  need(open?.schema===1&&open.sourceSha===expected.sourceSha&&open.run===expected.run&&open.attempt===expected.attempt&&open.worker===expected.worker&&UUID.test(open.deployment??"")&&close?.worker===open.worker&&close.deployment===open.deployment,
    "Read-only source opening/closing identity changed");
  validateSourceEvidence(source);
  const unsigned={schema:1,releaseMode:"read-only",...expected,deployment:open.deployment,source};
  return {...unsigned,receiptSha256:digest(JSON.stringify(unsigned))};
}
export function verifyReleaseReceipt(receipt,expected){
  checkIdentity(expected);
  const {receiptSha256,...unsigned}=receipt??{};
  need(receiptSha256===digest(JSON.stringify(unsigned))&&unsigned.schema===1&&unsigned.releaseMode==="read-only"&&unsigned.sourceSha===expected.sourceSha&&unsigned.worker===expected.worker&&unsigned.run===expected.run&&unsigned.attempt===expected.attempt&&UUID.test(unsigned.deployment??""),
    "Mismatched protected source release receipt");
  validateSourceEvidence(unsigned.source);return receipt;
}
const gh=(path,binary=false)=>execFileSync("gh",["api","repos/"+REPO+"/"+path],{timeout:35000,maxBuffer:12000000,...(binary?{}:{encoding:"utf8"})});
export function verifiedOriginalArtifact(meta,bytes,expectedName){
  need(meta?.name===expectedName&&meta.expired===false&&Number.isSafeInteger(meta.id)&&meta.size_in_bytes===bytes.length&&meta.digest==="sha256:"+digest(bytes),"Original read-only artifact digest mismatch");
}
async function fetchUpstream(sha,runId,destination){
  need(SHA.test(sha??"")&&ID.test(runId??"")&&currentMain()===sha,"Stale upstream exact current source");
  const run=JSON.parse(gh("actions/runs/"+runId));exactDeployRun(run,sha);need(run.id===Number(runId),"Unexpected upstream run");
  const jobs=JSON.parse(gh("actions/runs/"+runId+"/attempts/1/jobs?per_page=100")).jobs;
  const deploy=jobs.filter(x=>x.name==="deploy"&&x.conclusion==="success"&&x.status==="completed");
  const smoke=jobs.filter(x=>x.name==="Post-deploy newsroom smoke"&&x.conclusion==="success"&&x.status==="completed"&&
    x.steps?.some(t=>t.name==="Run deployed newsroom smoke"&&t.conclusion==="success"));
  need(deploy.length===1&&smoke.length===1,"Missing exact signed ordinary jobs");
  const logs=gh("actions/jobs/"+deploy[0].id+"/logs").replace(/\x1b\[[0-9;]*m/g,"");
  const workers=[...logs.matchAll(/Current Version ID: ([0-9a-f-]{36})/g)].map(x=>x[1]);
  need(workers.length===1&&UUID.test(workers[0]),"Missing unique signed deployed Worker");
  const name="ktr-read-only-strict-source-"+runId+"-1";
  const artifacts=JSON.parse(gh("actions/runs/"+runId+"/artifacts?per_page=100")).artifacts.filter(x=>x.name===name);
  need(artifacts.length===1,"Missing unique original source artifact");
  const artifact=artifacts[0],bytes=gh("actions/artifacts/"+artifact.id+"/zip",true);
  verifiedOriginalArtifact(artifact,bytes,name);
  const decoded=execFileSync("python3",["-c","import io,sys,zipfile; z=zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())); assert z.namelist()==['ktr-read-only-source-receipt.json'] and z.testzip() is None; sys.stdout.buffer.write(z.read(z.namelist()[0]))"],{input:bytes,encoding:"utf8",timeout:10000,maxBuffer:100000});
  const receipt=JSON.parse(decoded),expected={sourceSha:sha,worker:workers[0],run:runId,attempt:"1"};
  verifyReleaseReceipt(receipt,expected);const actual=await currentWorker(expected.worker);
  need(actual.deployment===receipt.deployment&&currentMain()===sha,"Original strict source is not the current signed deployment");
  writeFileSync(destination,JSON.stringify(receipt)+"\n");return expected.worker;
}
async function cli(args){
  const [action,openingPath,sourcePath,output]=args;
  if(action==="upstream"){
    const w=await fetchUpstream(process.env.KTR_RELEASE_SOURCE_SHA,process.env.KTR_RELEASE_PARENT_RUN,openingPath);process.stdout.write(w+"\n");return;
  }
  const expected=identity(process.env);checkIdentity(expected);need(currentMain()===expected.sourceSha,"Main moved before source verification");
  const actual=await currentWorker(expected.worker);
  if(action==="open")writeFileSync(openingPath,JSON.stringify({schema:1,...expected,...actual})+"\n");
  else if(action==="close"){
    const open=JSON.parse(readFileSync(openingPath,"utf8")),source=JSON.parse(readFileSync(sourcePath,"utf8"));
    need(currentMain()===expected.sourceSha,"Main moved after source verification");
    writeFileSync(output,JSON.stringify(bindReceipt(open,actual,source,expected))+"\n");
  }else throw new Error("Unknown source receipt command");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)cli(process.argv.slice(2)).catch(()=>{console.error("Protected source receipt refused");process.exitCode=1;});
