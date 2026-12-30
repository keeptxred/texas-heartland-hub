import { createHash } from "node:crypto";
import { verifyLoggedSelectionIdentity } from "../news/ingestion-selection-identity.mjs";

const SHA=/^[0-9a-f]{40}$/, UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const REPOSITORY="keeptxred/texas-heartland-hub";
export const NATURAL_WORKFLOW=327943395;
export const ORDINARY_WORKFLOW=334803970;
const STRICT_STEP="Check live ingestion and both publication sites";
const MAX_AGE_MS=30*60*60*1000;
const fail=(ok,label)=>{if(!ok)throw Error("content-only release source proof: "+label)};
const ms=x=>Date.parse(x);
const clean=s=>String(s||"").replace(/\x1b\[[0-9;]*m/g,"");
const logLines=s=>clean(s).split(/\r?\n/);
const exactOne=(rows,label)=>{fail(rows.length===1,label);return rows[0]};
const repoOK=r=>r?.repository?.full_name===REPOSITORY&&r?.head_repository?.full_name===REPOSITORY;

export function proveNaturalSource({run,job,sourceLog,now=Date.now()}){
  fail(Number.isSafeInteger(run?.id)&&run.id>0&&run?.workflow_id===NATURAL_WORKFLOW&&run.path===".github/workflows/live-newsroom-smoke.yml"&&repoOK(run),"wrong source workflow/repository");
  fail(run.event==="schedule"&&run.run_attempt===1&&run.head_branch==="main"&&run.status==="completed"&&run.conclusion==="success"&&SHA.test(run.head_sha),"not a completed successful attempt-one natural main run");
  fail(Number.isFinite(ms(run.run_started_at))&&Number.isFinite(ms(run.updated_at))&&ms(run.updated_at)<=now&&now-ms(run.updated_at)<=MAX_AGE_MS,"natural source receipt stale or future");
  fail(Number.isSafeInteger(job?.id)&&job.id>0&&job?.run_id===run.id&&job.run_attempt===1&&job.head_sha===run.head_sha&&job.name==="smoke-live-newsroom"&&job.conclusion==="success"&&job.status==="completed","wrong source job identity");
  const step=exactOne(job.steps.filter(x=>x.name===STRICT_STEP),"exact strict-source job step missing");
  fail(step.conclusion==="success"&&step.status==="completed"&&Number.isFinite(ms(step.started_at))&&Number.isFinite(ms(step.completed_at))&&ms(step.started_at)>=ms(run.run_started_at)-1000&&ms(step.completed_at)<=ms(run.updated_at)+1000&&ms(step.completed_at)>=ms(step.started_at),"strict source job failed or has no chronology");
  const lines=logLines(sourceLog);
  const marker=exactOne(lines.filter(x=>/Z INFO strict-ingest-source-identity-v1 \{/.test(x)),"missing or duplicate original source identity");
  const identity=verifyLoggedSelectionIdentity(JSON.parse(marker.split("INFO strict-ingest-source-identity-v1 ")[1]));
  fail(identity.startedAt>=ms(step.started_at)-1000&&identity.endedAt<=ms(step.completed_at)+1000,"source identity outside strict source step");
  const ok=exactOne(lines.filter(x=>/Z OK ingest-feeds elapsed=\d+s fetched=\d+ inserted=\d+ healthySources=\d+ quietSources=\d+ failedSources=\d+$/.test(x)),"missing or duplicate successful source count line");
  const counts=ok.match(/elapsed=(\d+)s fetched=(\d+) inserted=(\d+) healthySources=(\d+) quietSources=(\d+) failedSources=(\d+)$/).slice(1).map(Number);
  fail(counts[1]>0&&counts[2]>=0&&counts[3]===identity.counts.healthy&&counts[4]===identity.counts.quiet&&counts[5]===identity.counts.failed&&identity.counts.checked>0&&identity.counts.failed/identity.counts.checked<=0.10,"strict source count/transport gate mismatch");
  fail(!lines.some(x=>/Z FAIL feed ingestion:/.test(x))&&lines.some(x=>/Z Live newsroom smoke check passed for https:\/\/keeptxred-site\.freddy-coppola\.workers\.dev and https:\/\/texasdefined\.com$/.test(x)),"natural strict source or publication smoke failed");
  return {sourceRun:run.id,sourceJob:job.id,sourceSha:run.head_sha,attempt:1,startedAt:identity.startedAt,endedAt:identity.endedAt,fetched:counts[1],inserted:counts[2],checked:identity.counts.checked,failed:identity.counts.failed,proofSha256:identity.proofSha256,logSha256:createHash("sha256").update(sourceLog).digest("hex")};
}
export function proveDeployment({sha,status,run,job,log}){
  fail(SHA.test(sha)&&status?.context==="keeptxred-production-current"&&status.state==="success","missing exact production-current status");
  fail(run?.workflow_id===ORDINARY_WORKFLOW&&run.path===".github/workflows/deploy-cloudflare-after-verify.yml"&&repoOK(run)&&run.head_branch==="main"&&run.run_attempt>=1,"wrong ordinary deployment workflow/repository");
  fail(status.target_url===`https://github.com/${REPOSITORY}/actions/runs/${run.id}`,"status deployment identity mismatch");
  fail(job?.run_id===run.id&&job.name==="deploy"&&job.run_attempt===run.run_attempt&&job.status==="completed"&&job.conclusion==="success","deployment job not successful");
  const lines=logLines(log);
  fail(lines.some(x=>x.endsWith("Z Verified revision is current main: "+sha))&&lines.some(x=>x.endsWith("Z Published verified production-current status for exact main "+sha+".")),"ordinary job did not prove exact source");
  const version=exactOne(lines.flatMap(x=>{const m=x.match(/Z Current Version ID: ([0-9a-f-]{36})$/i);return m?[m[1]]:[]}),"missing or duplicate ordinary Worker ID");
  fail(UUID.test(version),"Worker ID invalid");
  return{sha,run:run.id,job:job.id,version,startedAt:ms(job.started_at),completedAt:ms(job.completed_at)};
}
function oneWorker(deployment){const v=deployment?.versions;fail(Array.isArray(v)&&v.length===1&&v[0].percentage===100&&UUID.test(v[0].version_id),"not a single active 100% Worker");return v[0].version_id}
export function proveCloudflareContinuity({source,receipt,deployments,target=null}){
  fail(source?.sha===receipt.sourceSha,"source deployment SHA differs from authenticated receipt");
  fail(Array.isArray(deployments)&&deployments.length>0,"missing Cloudflare deployment history");
  const sorted=[...deployments].sort((a,b)=>ms(b.created_on)-ms(a.created_on));
  const before=sorted.find(d=>ms(d.created_on)<=receipt.startedAt);
  fail(before&&oneWorker(before)===source.version&&ms(before.created_on)>=source.startedAt-1000&&ms(before.created_on)<=source.completedAt+1000,"source receipt not tied to exact active ordinary Worker");
  fail(!sorted.some(d=>ms(d.created_on)>receipt.startedAt&&ms(d.created_on)<=receipt.endedAt),"Worker changed during scheduled source request");
  if(!target)fail(oneWorker(sorted[0])===source.version,"predeploy active Worker differs from source proof");
  else{
    fail(oneWorker(sorted[0])===target.version&&ms(sorted[0].created_on)>=target.startedAt-1000&&ms(sorted[0].created_on)<=target.completedAt+1000,"postdeploy active Worker not the exact signed target");
    const intervening=sorted.filter(d=>ms(d.created_on)>receipt.endedAt);
    fail(intervening.length===1&&oneWorker(intervening[0])===target.version,"unverified intervening Worker deployment");
  }
  return{sourceVersion:source.version,targetVersion:target?.version??null};
}

// Exact reviewed sensitive bytes from #4483. Unknown shared middleware,
// source-system paths, mixed changes, and new publication logic are never
// classified as content-only by a path prefix. The one bootstrap change set
// is checked against the exact structural source-stability predicate below.
const CATALOG_PINS = {
  "src/lib/original-value-holds.ts":"e9a12e2f0c41707fb2baf82b84e74307c0cdd06d",
  "src/lib/seo.ts":"e2b48be56847aeedc80058915bbd994aed4be0c4",
  "src/lib/sitemap-shared.ts":"adcfd65fa2df2f4235ac780c70cd4eb0fe822782",
  "src/routes/sitemap-news[.]xml.ts":"3bd99ad549fc5f4ce5e5d0f917b721074d3c038f",
  "src/start.ts":"4c44a23a6c3a6e0d8651f07134d3c87dcc03ac6d",
  "src/routes/shop.$productId.tsx":"12d5e7de7839192d2dbb3d71c3720d04d6719ef2",
  "src/lib/truncated-indexed-product-copy.ts":"c2e03511399a85799502a63b706759725a9efe01",
  "src/lib/original-value-holds.test.ts":"b972339a4cb7c25f93e45b49f98f07aac19ef982",
  "src/lib/truncated-indexed-product-copy.test.ts":"4ec0d4e2fc6814533ee4794c1ab3b32d01f5ab95",
};
const BOOTSTRAP_PATHS=new Set([
 ".github/workflows/deploy-cloudflare-after-verify.yml",".github/workflows/live-newsroom-smoke.yml",
 "scripts/news/smoke-readonly-newsroom.mjs","scripts/news/postdeploy-source-receipt.mjs","scripts/news/postdeploy-source-receipt.test.mjs",
 "scripts/news/postdeploy-content-smoke.mjs", ".github/workflows/research-newsroom-evidence.yml",
 ".github/workflows/ensure-cloudflare-production-current.yml",
 "src/lib/verified-deploy-dedup-contract.test.ts","scripts/news/live-newsroom-smoke-deploy-order.test.mjs","src/lib/newsroom-post-deploy-oidc-allowlist.test.ts"
]);
export function expectedReadOnlySmoke(original){
  const start=original.indexOf("async function checkIngestion()");
  const finish=original.indexOf("\n\n\nconst failures = []",start);
  fail(start>=0&&finish>start,"original source smoke structure changed");
  let s=original.slice(0,start)+original.slice(finish);
  s=s.replace('import { assessIngestionTransport } from "./ingestion-transport-health.mjs";\n','')
    .replace('import { buildLoggedSelectionIdentity } from "./ingestion-selection-identity.mjs";\n','')
    .replace("const failures = [];","export async function runReadOnlySmoke(sourceProof) {\nif (!sourceProof || sourceProof.class !== 'verified-content-only' || !sourceProof.proofSha256) throw Error('Authenticated natural source proof required');\nconst failures = [];")
    .replace('["feed ingestion", checkIngestion],','["natural scheduled source receipt", () => { console.log("Verified natural source receipt: " + JSON.stringify(sourceProof)); }],')
    .replace('console.log(`Live newsroom smoke check passed for ${baseUrl} and ${texasDefinedUrl}`);','console.log(`Read-only postdeploy newsroom smoke passed for ${baseUrl} and ${texasDefinedUrl}; no ingestion was invoked.`);')+'\n}\n';
  fail(!/method:\s*["']POST["']/.test(s)&&!s.includes("checkIngestion"),"read-only derivative unexpectedly has writer");
  return s;
}
export function classifyContentOnly({sourceSha,targetSha,compare,blobs,sourceSmokeBefore,sourceSmokeAfter,readOnlySmoke,sourceWorkflowBefore,sourceWorkflowAfter}){
  fail(SHA.test(sourceSha)&&SHA.test(targetSha)&&sourceSha!==targetSha,"invalid or identical source/target");
  fail(compare?.status==="ahead"&&compare.behind_by===0&&compare.merge_base_commit?.sha===sourceSha&&Array.isArray(compare.files)&&compare.files.length>0&&compare.files.length<=32,"not an exact bounded source-descendant diff");
  const names=compare.files.map(x=>x.filename);
  fail(new Set(names).size===names.length&&compare.files.every(x=>["added","modified"].includes(x.status)),"unknown/deleted/renamed paths");
  const hasBootstrap=names.some(x=>BOOTSTRAP_PATHS.has(x));
  for(const path of names){
    if(BOOTSTRAP_PATHS.has(path))continue;
    fail(Object.hasOwn(CATALOG_PINS,path)&&blobs[path]===CATALOG_PINS[path],"mixed or unapproved content path "+path);
  }
  // The original strict source script is byte-identical on every recognized
  // content-only release. The read-only sibling must remain its exact derivative.
  fail(typeof sourceSmokeBefore==="string" && sourceSmokeBefore===sourceSmokeAfter,"natural source smoke changed");
  fail(readOnlySmoke===expectedReadOnlySmoke(sourceSmokeBefore),"read-only smoke is not the exact original check derivative");
  if(hasBootstrap){
    fail([...BOOTSTRAP_PATHS].every(x=>names.includes(x)),"partial workflow/source split bootstrap");
    const naturalStep=text=>text.slice(text.indexOf("      - name: Check live ingestion and both publication sites"),text.indexOf("      - name: Close exact scheduled composite source receipt"));
    const expectedNatural=naturalStep(sourceWorkflowBefore).replace("        id: strict_source\n","        id: strict_source\n        if: github.event_name != 'workflow_run'\n");
    fail(naturalStep(sourceWorkflowAfter).startsWith(expectedNatural),"natural strict-source step changed unexpectedly");
    fail(sourceWorkflowBefore.includes("cron: '17 13 * * *'")&&sourceWorkflowAfter.includes("cron: '17 13 * * *'"),"natural schedule changed");

  }
  return{class:"verified-content-only",paths:names.sort(),sourceSha,targetSha};
}
