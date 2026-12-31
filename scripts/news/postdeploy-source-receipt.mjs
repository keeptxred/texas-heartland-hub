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
export function readContentReceipt(log,marker){
 const row=exactOne(logLines(log).filter(x=>x.includes("Z "+marker+" {")),"missing or duplicate "+marker);
 return JSON.parse(row.split(marker+" ")[1]);
}
export function verifyBoundContentReceipt(bound,receipt,classification,source,previous){
 fail(bound?.targetSha===classification.targetSha&&bound.sourceSha===classification.sourceSha&&bound.naturalSourceSha===receipt.sourceSha&&bound.sourceRun===receipt.sourceRun&&bound.sourceJob===receipt.sourceJob&&bound.proofSha256===receipt.proofSha256&&bound.logSha256===receipt.logSha256&&bound.sourceVersion===source.version&&bound.previousVersion===previous.version&&bound.phase===classification.phase&&JSON.stringify(bound.paths)===JSON.stringify(classification.paths),"preflight natural proof does not match independently verified original");
}
export function proveSignedContentReceipt({run,status,deployLog,smokeJob,smokeLog,receipt,classification,source,previous,proof}){
 fail(run?.status==="completed"&&run.conclusion==="success"&&run.workflow_id===ORDINARY_WORKFLOW&&repoOK(run)&&Number.isSafeInteger(run.id)&&run.id===proof.run,"previous exact deployment did not complete successfully");
 fail(status?.context==="keeptxred-content-only-source"&&status.state==="success"&&status.target_url==="https://github.com/"+REPOSITORY+"/actions/runs/"+run.id,"previous content-only status not signed by exact ordinary run");
 fail(smokeJob?.name==="Post-deploy newsroom smoke"&&smokeJob.conclusion==="success"&&smokeJob.status==="completed"&&smokeJob.run_id===run.id&&smokeJob.run_attempt===run.run_attempt,"prior exact read-only job did not pass");
 const bound=readContentReceipt(deployLog,"CONTENT_ONLY_PREDEPLOY_SOURCE_RECEIPT"),post=readContentReceipt(smokeLog,"CONTENT_ONLY_POSTDEPLOY_SOURCE_RECEIPT");
 verifyBoundContentReceipt(bound,receipt,classification,source,previous);verifyBoundContentReceipt(post,receipt,classification,source,previous);
 fail(post.targetVersion===proof.version&&post.targetOrdinaryRun===run.id&&proof.sha===classification.targetSha,"previous reader proof not bound to exact Worker/run");
 return{...proof,previousSha:previous.sha};
}
function oneWorker(deployment){const v=deployment?.versions;fail(Array.isArray(v)&&v.length===1&&v[0].percentage===100&&UUID.test(v[0].version_id),"not a single active 100% Worker");return v[0].version_id}
export function proveCloudflareContinuity({source,receipt,deployments,target=null,verifiedHistory=[]}){
  fail(source?.sha===receipt.sourceSha,"source deployment SHA differs from authenticated receipt");
  fail(Array.isArray(deployments)&&deployments.length>0,"missing Cloudflare deployment history");
  const sorted=[...deployments].sort((a,b)=>ms(b.created_on)-ms(a.created_on));
  const before=sorted.find(d=>ms(d.created_on)<=receipt.startedAt);
  fail(before&&oneWorker(before)===source.version&&ms(before.created_on)>=source.startedAt-1000&&ms(before.created_on)<=source.completedAt+1000,"source receipt not tied to exact active ordinary Worker");
  fail(!sorted.some(d=>ms(d.created_on)>receipt.startedAt&&ms(d.created_on)<=receipt.endedAt),"Worker changed during scheduled source request");
  fail(Array.isArray(verifiedHistory)&&verifiedHistory.length<=20,"invalid or excessive verified content-only chain");
  const chain=[...verifiedHistory,...(target?[target]:[])];
  const intervening=sorted.filter(d=>ms(d.created_on)>receipt.endedAt).reverse();
  fail(intervening.length===chain.length,"unverified intervening Worker deployment");
  let prior=source;
  for(let i=0;i<chain.length;i++){
    const entry=chain[i],cf=intervening[i];
    fail(entry.previousSha===prior.sha&&entry.version!==prior.version&&oneWorker(cf)===entry.version&&ms(cf.created_on)>=entry.startedAt-1000&&ms(cf.created_on)<=entry.completedAt+1000&&entry.startedAt>=prior.completedAt,"signed content-only deployment chain does not match Worker history");
    prior=entry;
  }
  fail(oneWorker(sorted[0])===prior.version,"active Worker differs from exact proof chain");
  return{sourceVersion:source.version,targetVersion:target?.version??null,previousVersion:verifiedHistory.at(-1)?.version??source.version,verifiedHistory:verifiedHistory.map(x=>({sha:x.sha,version:x.version,run:x.run}))};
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
export const CONTENT_PLAN_PATH="ops/authority/content-only-release-plan.json";
const STATIC_READER_PATHS=new Set([
  "src/lib/original-value-holds.ts","src/lib/original-value-holds.test.ts","src/lib/truncated-indexed-product-copy.ts","src/lib/truncated-indexed-product-copy.test.ts","src/routes/shop.$productId.tsx",
  "src/routes/laws_.constitutional-amendments.tsx","src/lib/constitutional-amendment-history.ts","src/lib/constitutional-amendment-history.test.ts",
  "src/routes/laws.index.tsx","src/lib/texas-law-research-paths.ts","src/lib/texas-law-research-paths.test.ts",
  "src/routes/shop.index.tsx","src/routes/shipping-policy.tsx","src/lib/shop-product-offers.test.ts",
  "src/data/article-bodies.ts","src/data/texas-border-policy-authority.test.ts","scripts/authority/indexed-authority-content-evidence.json",
  "src/routes/civic-tools.tsx","src/routes/civic-tools.bill-finder.tsx","src/routes/civic-tools.compare-legislators.tsx","src/lib/civic-tools-original-value.test.ts",
  "src/routes/texas-legislature.committees.index.tsx","src/routes/texas-legislature.committees.$committeeSlug.tsx","src/lib/committee-directory-reader.ts","src/lib/committee-directory-reader.test.ts",
  "src/components/authority/CitationCollectionTrustRouter.tsx",
  "scripts/authority/indexed-reference-review.json","scripts/authority/review-indexed-reference.mjs","scripts/authority/main-section-refresh.json","scripts/authority/review-main-sections.mjs",
  "scripts/ci/original-value-audit.mjs","scripts/ci/original-value-audit.test.mjs","scripts/authority/original-value-known-inventory.json","scripts/ci/audit-sitemap-page-indexability.mjs",
  "src/data/laws-outdoors-batch22.ts",
]);
const AUDIT_WORKFLOW=".github/workflows/audit-sitemap-page-indexability.yml";
const AUDIT_WORKFLOW_BEFORE="8563d1e94b208bf26a1dcd3fbde04d2330676899",AUDIT_WORKFLOW_AFTER="e4d2b36d17e7cb40bfb3531791fcefb4f61b52ff";
const REP_EXACT={
  "src/lib/representative-quality-gates.ts":["8d7acc315b31b059d86c38f0d456dea5010237d5","deb57a7842cb33f5e7ba92180bda388997b33822"],
  "src/lib/representative-profile-fact-reconciliation.ts":[null,"d184c7f9a0b5aea384965aa9c27ec4ecef7d8b01"],
  "src/lib/representative-profile-fact-reconciliation.test.ts":[null,"4a1c7797cc9d1719626c5163f6069d38028f2da4"],
};
const forbiddenPath=path=>path.includes("..")||path.startsWith(".github/")||path.startsWith("src/routes/api/")||path.startsWith("scripts/news/")||/ingest|newsroom|publisher|research-rescue|supabase|worker|wrangler|package\.json|lockfile|routeTree\.gen|checkout|payment|webhook|authenticate|session|stripe|middleware|(?:^|[./_-])(?:api|admin|private|internal|auth|account|settings|server|root)(?:[./_-]|$)/i.test(path);
function validOwner(owner,sourceOwners){
  if(typeof owner!=="string"||!/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(owner)||forbiddenPath(owner)||/^\/(?:election|elections|preview|draft)(?:[/-]|$)/i.test(owner))return false;
  return Array.isArray(sourceOwners)&&sourceOwners.some(r=>r?.path===owner&&Number.isInteger(r.reviewDays)&&r.reviewDays>0&&Array.isArray(r.sources)&&r.sources.some(u=>typeof u==="string"&&/^https:\/\//.test(u)&&!/^https:\/\/(?:www\.)?keeptxred\.com(?:\/|$)/i.test(u)));
}
function allowedPlannedPath(e,sourceOwners){
  const path=e.path;
  if(path===AUDIT_WORKFLOW)return e.before===AUDIT_WORKFLOW_BEFORE&&e.after===AUDIT_WORKFLOW_AFTER&&!Object.hasOwn(e,"ownerPath");
  // The reviewed representative edit changes only an editorial projection;
  // all A–F and indexing gate bytes stay unchanged. Never generalize it.
  if(Object.hasOwn(REP_EXACT,path))return e.before===REP_EXACT[path][0]&&e.after===REP_EXACT[path][1]&&!Object.hasOwn(e,"ownerPath");
  if(forbiddenPath(path))return false;
  if(STATIC_READER_PATHS.has(path)||/^src\/data\/laws-[a-z-]+-batch\d+\.ts$/.test(path)||/^src\/data\/law-guides\/[a-z0-9-]+\.mdx$/.test(path))return !Object.hasOwn(e,"ownerPath");
  // Future reader families must bind a genuine existing source-owner record
  // from the prior independently protected main, not from the candidate.
  // Exact existing public route files or plain JSON data only; no broad
  // executable library/component/workflow/server/module prefixes.
  if(!validOwner(e.ownerPath,sourceOwners))return false;
  const route=e.ownerPath.slice(1).replaceAll("/",".");
  const data=e.ownerPath.slice(1).replaceAll("/","-");
  return (e.before!==null&&[`src/routes/${route}.tsx`,`src/routes/${route}.index.tsx`].includes(path))||path===`src/data/${data}.json`;
}
export function proveStaticReaderPatch(patch){
  fail(typeof patch==="string"&&patch.length>0&&patch.length<=50000,"future reader patch unavailable or unbounded");
  const lines=patch.split(/\r?\n/).filter(x=>/^[+-]/.test(x)&&!/^\+\+\+|^---/.test(x));
  fail(lines.length>0,"future reader route has no checked markup changes");
  // Only complete static JSX reader markup lines are extensible under the
  // generic owner-backed lane. Dynamic expressions, imported/server code,
  // events, arbitrary attributes and partial/unavailable diff are rejected.
  const staticMarkup=/^\s*<(p|h[1-6]|li|span|strong|em|small|summary|dt|dd)(?:\s+(?:className|id|aria-label|title)="[a-zA-Z0-9 _:#.;,!?/()&%+\-]*")*\s*>[^<>{}`]*<\/\1>\s*$/;
  fail(lines.every(x=>staticMarkup.test(x.slice(1))&&!/javascript:|data:|<script|on[a-z]+\s*=|dangerouslySetInnerHTML/i.test(x)),"future reader route changes are not independently bounded static prose");
  return true;
}
function parsedPlan(raw,sourceOwners){
  let plan;try{plan=JSON.parse(raw)}catch{throw Error("content-only release source proof: malformed release plan");}
  fail(plan&&Object.keys(plan).sort().join(",")==="baseSha,entries,schema"&&plan.schema===1&&SHA.test(plan.baseSha)&&Array.isArray(plan.entries)&&plan.entries.length>0&&plan.entries.length<=30,"invalid exact release plan");
  const seen=new Set();
  for(const e of plan.entries){
    const keys=e&&Object.keys(e).sort().join(",");
    fail(e&&["after,before,path","after,before,ownerPath,path"].includes(keys)&&typeof e.path==="string"&&allowedPlannedPath(e,sourceOwners)&&!seen.has(e.path)&&(e.before===null||SHA.test(e.before))&&SHA.test(e.after)&&e.before!==e.after,"unapproved, duplicate or invalid planned path");
    seen.add(e.path);
  }
  if(plan.entries.some(e=>Object.hasOwn(REP_EXACT,e.path)))fail(Object.keys(REP_EXACT).every(path=>seen.has(path)),"representative exact reviewed projection requires the complete three-file cohort");
  return plan;
}
export function classifyContentOnly({sourceSha,targetSha,compare,blobs,beforeBlobs={},sourceSmokeBefore,sourceSmokeAfter,readOnlySmoke,sourceWorkflowBefore,sourceWorkflowAfter,priorPlan=null,targetPlan=null,priorPlanBaseSha=null,bootstrapAllowed=false,sourceOwners=[],targetStaticData={}}){
  fail(SHA.test(sourceSha)&&SHA.test(targetSha)&&sourceSha!==targetSha,"invalid or identical source/target");
  fail(compare?.status==="ahead"&&compare.behind_by===0&&compare.merge_base_commit?.sha===sourceSha&&Array.isArray(compare.files)&&compare.files.length>0&&compare.files.length<=32,"not an exact bounded source-descendant diff");
  const names=compare.files.map(x=>x.filename);
  fail(new Set(names).size===names.length&&compare.files.every(x=>["added","modified"].includes(x.status)),"unknown/deleted/renamed paths");
  const hasBootstrap=names.some(x=>BOOTSTRAP_PATHS.has(x));
  const hasPlan=names.includes(CONTENT_PLAN_PATH);
  if(hasBootstrap){
    fail(bootstrapAllowed&&sourceSha==="bea059a391baea7e359ed533d9a0c348ba64f5da","bootstrap paths are permanently excluded beyond exact reviewed starting main");
    fail(names.length===BOOTSTRAP_PATHS.size+Object.keys(CATALOG_PINS).length&&Object.keys(CATALOG_PINS).every(x=>names.includes(x)),"bootstrap must include exact original reviewed catalog cohort");
    for(const path of names)if(!BOOTSTRAP_PATHS.has(path))fail(Object.hasOwn(CATALOG_PINS,path)&&blobs[path]===CATALOG_PINS[path],"mixed or unapproved bootstrap catalog path "+path);
  }else if(hasPlan){
    fail(names.length===1&&typeof targetPlan==="string"&&priorPlan!==targetPlan,"release plan cannot authorize co-committed content or source changes");
    const plan=parsedPlan(targetPlan,sourceOwners);
    fail(plan.baseSha===sourceSha,"release plan must bind exact preceding signed main");
    for(const e of plan.entries)fail(beforeBlobs[e.path]===e.before,"planned before pin differs for "+e.path);
  }else{
    fail(typeof priorPlan==="string"&&priorPlan===targetPlan&&SHA.test(priorPlanBaseSha),"prior independently committed exact release plan required");
    const plan=parsedPlan(priorPlan,sourceOwners);
    fail(plan.baseSha===priorPlanBaseSha&&plan.entries.length===names.length,"plan does not bind immediately preceding plan-only release");
    for(const e of plan.entries){
      fail(names.includes(e.path)&&beforeBlobs[e.path]===e.before&&blobs[e.path]===e.after,"exact approved path/pre/post pin mismatch "+e.path);
      if(e.ownerPath&&e.path.endsWith(".tsx"))proveStaticReaderPatch(compare.files.find(x=>x.filename===e.path)?.patch);
      if(e.ownerPath&&e.path.endsWith(".json")){
        let data;try{data=JSON.parse(targetStaticData[e.path]);}catch{throw Error("content-only release source proof: future static source file is not JSON");}
        fail(data!==null&&typeof data==="object","future static source data must be a JSON object or array");
      }
    }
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
  return{class:"verified-content-only",phase:hasBootstrap?"bootstrap":hasPlan?"plan":"content",paths:names.sort(),sourceSha,targetSha};
}

/** One witnessed bootstrap failure, before build or Worker mutation. No generic
 * failed-main skip, no missing status accepted except production-current for this
 * exact failed run, and no receipt substituted for the original source log. */
export const FAILED_BOOTSTRAP_SHA="557267e9fbd3ce046cac988f284754b149bb2966";
export const BOOTSTRAP_SOURCE_SHA="bea059a391baea7e359ed533d9a0c348ba64f5da";
export const FAILED_BOOTSTRAP_RUN=52883478258, FAILED_BOOTSTRAP_JOB=163717642898;
const CORRECTIVE_PATHS=[
 ".github/workflows/deploy-cloudflare-after-verify.yml",
 "scripts/news/postdeploy-content-smoke.mjs",
 "scripts/news/postdeploy-source-receipt.mjs",
 "scripts/news/postdeploy-source-receipt.test.mjs"
].sort();
export function safeJobLogArgs(id){
 fail(Number.isSafeInteger(id)&&id>0,"unsafe exact log job identity");
 // Raw bytes captured only in a pipe, never printed to a terminal. The original
 // verifier removes ANSI color only for parsing and hashes the original log.
 return ["api","--allow-escape-sequences","repos/"+REPOSITORY+"/actions/jobs/"+id+"/logs"];
}
export function proveUndeployedBootstrap({failedParent,failedStatuses,run,job,log,compare}){
 fail(failedParent===BOOTSTRAP_SOURCE_SHA,"failed bootstrap parent mismatch");
 fail(run?.id===FAILED_BOOTSTRAP_RUN&&run.workflow_id===ORDINARY_WORKFLOW&&repoOK(run)&&run.path===".github/workflows/deploy-cloudflare-after-verify.yml"&&run.head_sha===FAILED_BOOTSTRAP_SHA&&run.head_branch==="main"&&run.event==="workflow_run"&&run.run_attempt===1&&run.status==="completed"&&run.conclusion==="failure","wrong failed bootstrap run");
 const status=exactOne(failedStatuses.filter(x=>x.context==="keeptxred-content-only-source"),"failed bootstrap status missing or duplicated");
 fail(status.state==="failure"&&status.target_url==="https://github.com/"+REPOSITORY+"/actions/runs/"+FAILED_BOOTSTRAP_RUN&&!failedStatuses.some(x=>x.context==="keeptxred-production-current"),"failed bootstrap has unexpected production status");
 fail(job?.id===FAILED_BOOTSTRAP_JOB&&job.run_id===run.id&&job.run_attempt===1&&job.head_sha===FAILED_BOOTSTRAP_SHA&&job.name==="deploy"&&job.status==="completed"&&job.conclusion==="failure","wrong failed bootstrap job");
 const step=name=>exactOne(job.steps.filter(x=>x.name===name),"failed bootstrap step missing or duplicated: "+name);
 fail(step("Verify exact content-only release and recent natural source proof").conclusion==="failure"&&["Install dependencies","Build and validate Worker package","Deploy verified revision","Record verified production-current status for deployment reconciliation"].every(name=>step(name).conclusion==="skipped"),"failed bootstrap reached build/deploy");
 const lines=logLines(log);
 fail(lines.some(x=>x.endsWith("Error: Command failed: gh api repos/"+REPOSITORY+"/actions/jobs/163543017197/logs"))&&lines.some(x=>x.endsWith("the response contains terminal escape sequences; pass --allow-escape-sequences to output it anyway"))&&!lines.some(x=>/Z Current Version ID: |Z Published verified production-current status for exact main /.test(x)),"failed bootstrap native cause or no-write proof mismatch");
 fail(compare?.status==="ahead"&&compare.behind_by===0&&compare.merge_base_commit?.sha===FAILED_BOOTSTRAP_SHA&&compare.files?.every(x=>x.status==="modified")&&JSON.stringify(compare.files.map(x=>x.filename).sort())===JSON.stringify(CORRECTIVE_PATHS),"corrective bootstrap changed paths outside exact repair");
 return BOOTSTRAP_SOURCE_SHA;
}
