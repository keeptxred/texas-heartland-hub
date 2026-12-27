import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
export const REPO = "keeptxred/texas-heartland-hub";
export const MARKER = ".github/ktr-readonly-release-intent.json";
export const BOOTSTRAP_PARENT = "72e6fc6a4fe72fff64da7c0a258dc4cdbe27ae62";
export const BOOTSTRAP_PATHS = {
  ".github/workflows/deploy-cloudflare-after-verify.yml": {
    "old": "bbbb476abbe80892b04009cff9830625655787bd",
    "mode": "100644",
    "status": "M"
  },
  ".github/workflows/live-newsroom-smoke.yml": {
    "old": "0f9e31e5117844a424ccfb6ee320d564b1c8c69d",
    "mode": "100644",
    "status": "M"
  },
  ".github/workflows/research-newsroom-evidence.yml": {
    "old": "e54701ae89bfcf05f7dc9fc7b71c28572c2dd69f",
    "mode": "100644",
    "status": "M"
  },
  ".github/workflows/ensure-cloudflare-production-current.yml": {
    "old": "aa7c136557e6475dcbb77256f335a0fc88d755ca",
    "mode": "100644",
    "status": "M"
  },
  "src/routes/api/public/hooks/ingest-feeds.ts": {
    "old": "9c8ccc2a1b745d5e9c215b19bd1a65d3679f9889",
    "mode": "100644",
    "status": "M"
  },
  "scripts/news/smoke-live-newsroom.mjs": {
    "old": "3b8cbd4d43c87fa0e98d7e879de349ea8e9f8504",
    "mode": "100644",
    "status": "M"
  },
  "scripts/news/ingestion-selection-identity.check.mjs": {
    "old": "4d046cf475c19ef75ebc049d05490bcd2c01e28a",
    "mode": "100644",
    "status": "M"
  },
  "src/routeTree.gen.ts": {
    "old": "26ea937895a08f6310814bc9a2a2cb244987fda4",
    "mode": "100644",
    "status": "M"
  },
  "scripts/news/live-newsroom-smoke-deploy-order.test.mjs": {
    "old": "5f00ab217575ba8cf1f01f2bea18ad3a92906c91",
    "mode": "100644",
    "status": "M"
  },
  "src/lib/verified-deploy-dedup-contract.test.ts": {
    "old": "4196683f02f569fe45dfbad7fecf9ab883618aa2",
    "mode": "100644",
    "status": "M"
  },
  ".github/ktr-readonly-release-intent.json": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "scripts/news/read-only-release-policy.mjs": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "scripts/news/read-only-release-policy.test.mjs": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "scripts/news/source-read-only-receipt.mjs": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "scripts/news/source-read-only-receipt.test.mjs": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "src/routes/api/public/hooks/inspect-feed-sources.ts": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  "src/lib/ingest-read-only-contract.test.ts": {
    "old": null,
    "mode": "100644",
    "status": "A"
  },
  ".github/workflows/publication-writers.yml": {
    "old": "17980d110991d64dc1e957e2b50529fbdb32711a",
    "mode": "100644",
    "status": "M"
  },
  ".github/workflows/editorial-acceptance.yml": {
    "old": "5e0f419b064fac2502207593c29592957ea37be4",
    "mode": "100644",
    "status": "M"
  }
};
export const READER_SCOPES = {
  "reader-stage-1": {
    "src/lib/authority-relationships-cache.test.ts": {
      "old": null,
      "post": "f02bc52895bec573a4ad4eb37811f7db67a5d920",
      "status": "A",
      "mode": "100644"
    },
    "src/lib/authority-relationships.ts": {
      "old": "ac596ae1a36c23118a24a2707de0332eba1e939a",
      "post": "97f9b75f32b14e943ca44bc3607d90c25ef5ca6c",
      "status": "M",
      "mode": "100644"
    }
  },
  "reader-stage-2": {
    "scripts/seo/validate.mjs": {
      "old": "5c75c607d005c73ccab81353cc490aacb4617123",
      "post": "c96692a021eeb751b4c02e247f96c3a37cda7f25",
      "status": "M",
      "mode": "100644"
    },
    "src/lib/google-discover-image-contract.test.ts": {
      "old": "d74133a218d436d8fa47513340dd5620e4562df7",
      "post": "55ea2bbf69a2a66c0797da83ae88ac3a8fe479bd",
      "status": "M",
      "mode": "100644"
    },
    "src/lib/google-news-pipeline-contract.test.ts": {
      "old": "d00c95a0506c3800a04fa858401c1824aad7d90b",
      "post": "5ab25079aa0289e4019ee8c08055367d29ed182f",
      "status": "M",
      "mode": "100644"
    },
    "src/lib/news-article-search-metadata.test.ts": {
      "old": null,
      "post": "fecc02e9e7c6e5f0bccd759eb3a3a8a9a8a3ee2a",
      "status": "A",
      "mode": "100644"
    },
    "src/lib/news-article-search-metadata.ts": {
      "old": null,
      "post": "f38fcca44f5a67a8b2ca19845488369796c74288",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/news.$slug.tsx": {
      "old": "f99c4e4b972f88a5551b65c856808fcf19dae3ce",
      "post": "3a977872501232c66a600b9e780ef5cac8c68f93",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/news.aeo-contract.test.ts": {
      "old": "29f06f2497f1a69fd0c79148a7aef86bf43ddba3",
      "post": "6e7f772cbdce9555ef5f5be2710d9ff20fa7d824",
      "status": "M",
      "mode": "100644"
    },
    "src/routes/texas-border-security.tsx": {
      "old": "b3f833749d629b97f999652f611d36359591f490",
      "post": "2460d08859bcba18dc91c46f11cf16b7d067e2f3",
      "status": "M",
      "mode": "100644"
    }
  },
  "reader-stage-3": {
    "src/routes/texas-legislature.committees.index.test.ts": {
      "old": null,
      "post": "3d96620ccfcc3a997043c2e7ea9ee81abf3d56b7",
      "status": "A",
      "mode": "100644"
    },
    "src/routes/texas-legislature.committees.index.tsx": {
      "old": "2076a6ee0a4b1b913300a9dad6ac947aa45523cd",
      "post": "f9fae6aa9d8895af9128322f3eb0a6920f8036d7",
      "status": "M",
      "mode": "100644"
    }
  }
};
const SHA = /^[0-9a-f]{40}$/;
const INT = /^[1-9][0-9]*$/;
export function need(ok, message) { if (!ok) throw new Error(message); }
export function changedIntent(diff) { return diff.some(x => x.path === MARKER || x.previousPath === MARKER); }
export function authorizeReviewedDiff(facts, manifest) {
  if (!changedIntent(facts.diff)) return "ordinary";
  const { sha,parent,diff,pr,tree,current,repository } = facts;
  need(repository===REPO && SHA.test(sha) && sha===current && SHA.test(tree) && SHA.test(parent),"Exact current main required");
  need(manifest&&pr?.number===manifest.reviewedPr && pr.merged===true && pr.repository===REPO && pr.base==="main" && pr.mergeSha===sha &&
    pr.baseSha===parent && pr.headTree===tree && pr.checkedHead===pr.headSha && pr.checkSuccess===true,"Exact merged, checked PR tree required");
  return authorizeExactScope(parent,diff,manifest);
}
function authorizeExactScope(parent,diff,manifest) {
  need(manifest && Object.keys(manifest).sort().join(",")==="files,intent,parent,reviewedPr,schema" && manifest.schema===1 &&
    manifest.parent===parent && Number.isSafeInteger(manifest.reviewedPr) && manifest.reviewedPr>0 && Array.isArray(manifest.files) && manifest.files.length>0,
    "Invalid explicit release manifest");
  const bootstrap=manifest.intent==="one-shot-bootstrap", scope=bootstrap?BOOTSTRAP_PATHS:READER_SCOPES[manifest.intent];
  need(scope && (bootstrap?parent===BOOTSTRAP_PARENT:parent!==BOOTSTRAP_PARENT) &&
    diff.length===Object.keys(scope).length+(bootstrap?0:1) && manifest.files.length===diff.length-1,"Unreviewed release intention or scope");
  const seen=new Set();
  for(const row of diff) {
    if(row.path===MARKER&&!bootstrap) {
      need(!seen.has(row.path)&&!row.previousPath&&row.status==="M"&&SHA.test(row.old??"")&&row.mode==="100644"&&SHA.test(row.post??""),"Invalid reader intent transition");
      seen.add(row.path);continue;
    }
    const proof=scope[row.path];
    need(proof&&!seen.has(row.path)&&!row.previousPath&&row.status===proof.status&&row.old===proof.old&&row.mode===proof.mode&&
      SHA.test(row.post??"")&&(bootstrap||row.post===proof.post),"Unexpected exact reviewed diff");
    seen.add(row.path);
    if(row.path!==MARKER) {
      const matches=manifest.files.filter(x=>x.path===row.path);
      need(matches.length===1&&["path","old","post","mode","status"].every(key=>matches[0][key]===row[key]),"Reviewed blob mismatch");
    }
  }
  return "read-only";
}
export function authorizeMode(facts, manifest) {
  const mode=authorizeReviewedDiff(facts,manifest);
  if(mode==="ordinary")return mode;
  const v=facts.verification;
  need(v?.sameRepo===true&&v.branch==="main"&&v.success===true&&v.attempt===1&&facts.noOlderRelease===true&&
    ["push","workflow_dispatch"].includes(v.event)&&v.sha===facts.sha,"Exact protected current main verification required");
  return mode;
}
export function authorizeEditorial(facts,manifest,event) {
  const mode=authorizeReviewedDiff(facts,manifest);
  if(mode==="ordinary")return mode;
  need(event?.name==="push"&&event.attempt==="1"&&event.ref==="refs/heads/main"&&event.repository===REPO&&event.after===facts.sha,
    "Exact authenticated marked push required to skip editorial mutation");
  return mode;
}
const run=(command,args)=>execFileSync(command,args,{encoding:"utf8",timeout:35000,maxBuffer:4000000,env:{...process.env,GH_PAGER:"cat",NO_COLOR:"1"}});
const git=(...args)=>run("git",args).trim();
const api=path=>JSON.parse(run("gh",["api","repos/"+REPO+"/"+path]));
export const currentMain=()=>api("git/ref/heads/main").object.sha;
const rawDiff=(parent,sha)=>{
  const raw=run("git",["diff-tree","--no-commit-id","-r","--raw","--no-renames","-z",parent,sha]).split("\0"),diff=[];
  for(let i=0;i<raw.length-1;i+=2){
    const m=/^:(\d{6}) (\d{6}) ([0-9a-f]{40}) ([0-9a-f]{40}) ([A-Z])$/.exec(raw[i]);
    need(m&&raw[i+1],"Malformed exact git diff");
    diff.push({path:raw[i+1],old:m[5]==="A"?null:m[3],post:m[5]==="D"?null:m[4],status:m[5],mode:m[2]});
  }
  return diff;
};
const baseFacts=sha=>{
  need(SHA.test(sha)&&git("rev-parse","HEAD")===sha,"Checked-out source is not exact");
  const parents=git("rev-list","--parents","-n","1",sha).split(" ");
  need(parents.length>=2&&parents[0]===sha&&SHA.test(parents[1]),"Missing exact parent");
  const parent=parents[1],tree=git("rev-parse",sha+"^{tree}");
  const diff=rawDiff(parent,sha);
  if(changedIntent(diff))need(parents.length===2,"Expected exact one-parent read-only squash");
  return {sha,parent,tree,diff};
};
function verifyRun(id,sha) {
  need(INT.test(String(id)),"Missing exact protected verification run");
  const r=api("actions/runs/"+id);
  need(r.id===Number(id)&&r.head_sha===sha&&r.workflow_id===327505496&&r.path===".github/workflows/shared-vitest.yml"&&r.head_repository?.full_name===REPO&&
    r.head_branch==="main"&&r.run_attempt===1&&r.status==="completed"&&r.conclusion==="success"&&["push","workflow_dispatch"].includes(r.event),"Unverified exact upstream source");
  return {sha,sameRepo:true,branch:"main",success:true,attempt:1,event:r.event};
}
function reviewedPR(sha,parent,tree,manifest) {
  const links=api("commits/"+sha+"/pulls?per_page=100");
  need(Array.isArray(links)&&links.filter(x=>x.number===manifest.reviewedPr).length===1,"No exact merged PR association");
  const p=api("pulls/"+manifest.reviewedPr);
  need(p.merged===true&&p.merge_commit_sha===sha&&p.base.ref==="main"&&p.base.sha===parent&&p.head.repo.full_name===REPO,"Wrong exact protected PR");
  const head=api("git/commits/"+p.head.sha);
  need(head.tree.sha===tree,"Merged tree not identical to checked PR head");
  const runs=api("actions/workflows/shared-vitest.yml/runs?head_sha="+p.head.sha+"&event=pull_request&per_page=100");
  const valid=runs.workflow_runs.filter(x=>x.head_sha===p.head.sha&&x.head_repository?.full_name===REPO&&x.conclusion==="success"&&x.status==="completed"&&x.event==="pull_request"&&x.workflow_id===327505496&&x.run_attempt===1);
  need(valid.length>=1,"Exact PR health did not pass");
  return {number:p.number,merged:true,repository:REPO,base:"main",baseSha:parent,mergeSha:sha,headTree:head.tree.sha,headSha:p.head.sha,checkedHead:p.head.sha,checkSuccess:true};
}
const OLD_RELEASE_PATHS=new Set([".github/workflows/deploy-cloudflare-after-verify.yml",".github/workflows/deploy-cloudflare-production.yml",
  ".github/workflows/ensure-cloudflare-production-current.yml",".github/workflows/editorial-acceptance.yml"]);
export function hasOlderReleaseWork(runs,sha) {
  need(Array.isArray(runs),"Incomplete older release inventory");
  return runs.some(r=>{
    const path=String(r.path??"").split("@")[0];
    need(r.head_sha&&SHA.test(r.head_sha)&&path&&r.event,"Unidentified active workflow");
    if(r.head_sha===sha)return false;
    return OLD_RELEASE_PATHS.has(path)||
      ([".github/workflows/live-newsroom-smoke.yml",".github/workflows/research-newsroom-evidence.yml"].includes(path)&&r.event==="workflow_run")||
      (path===".github/workflows/run-daily-news-now.yml"&&r.event==="workflow_dispatch");
  });
}
const ACTIVE_STATES=["queued","in_progress","requested","waiting","pending"];
const RECOVERY_PAGE_SIZE=2, MAX_RECOVERY_TOTAL=20;
const KNOWN_RUN_EVENTS=new Set(["branch_protection_rule","check_run","check_suite","create","delete","deployment","deployment_status","discussion","discussion_comment","fork","gollum","issue_comment","issues","label","merge_group","milestone","page_build","project","project_card","project_column","public","pull_request","pull_request_comment","pull_request_review","pull_request_review_comment","pull_request_target","push","registry_package","release","repository_dispatch","schedule","status","watch","workflow_call","workflow_dispatch","workflow_run"]);
const equalKeys=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function inventoryResponse(data,state,phase,page,onInventory) {
  const total=Number.isSafeInteger(data?.total_count)?data.total_count:null, rows=Array.isArray(data?.workflow_runs)?data.workflow_runs:null;
  if(onInventory)onInventory(state,total,rows?.length??null,phase,page);
  need(total!==null&&total>=0&&total<=100&&rows&&rows.length<=total,"Invalid bounded active workflow inventory");
  return {total,rows};
}
function strictInventoryRow(row,state) {
  need(Number.isSafeInteger(row?.id)&&row.id>0&&Number.isSafeInteger(row.run_attempt)&&row.run_attempt>0&&
    Number.isSafeInteger(row.workflow_id)&&row.workflow_id>0&&row.status===state&&row.repository?.full_name===REPO&&
    typeof row.head_repository?.full_name==="string"&&/^[^/]+\/[^/]+$/.test(row.head_repository.full_name)&&
    typeof row.path==="string"&&/^\.github\/workflows\/[A-Za-z0-9_.-]+\.ya?ml(?:@\S+)?$/.test(row.path)&&
    SHA.test(row.head_sha??"")&&typeof row.head_branch==="string"&&row.head_branch.length>0&&KNOWN_RUN_EVENTS.has(row.event),
    "Unknown or inconsistent active run metadata");
  return [row.id,row.run_attempt,row.workflow_id,row.status,row.repository.full_name,row.head_repository.full_name,row.path,row.head_sha,row.head_branch,row.event];
}
function canonicalInventory(entries) {
  const keys=[],seen=new Set();
  for(const [state,result] of entries)for(const row of result.rows) {
    const key=strictInventoryRow(row,state);
    need(!seen.has(row.id),"Duplicate or changed active run identity");
    seen.add(row.id);keys.push(key);
  }
  return keys.sort((a,b)=>a[0]-b[0]);
}
function inventoryPage(load,state,total,phase,onInventory) {
  need(total>0&&total<=MAX_RECOVERY_TOTAL,"Active pagination recovery exceeds exact bounded scope");
  const rows=[];
  for(let page=1;page<=Math.ceil(total/RECOVERY_PAGE_SIZE);page++) {
    const result=inventoryResponse(load("actions/runs?per_page="+RECOVERY_PAGE_SIZE+"&page="+page+"&status="+state),state,phase,page,onInventory);
    need(result.total===total&&result.rows.length===Math.min(RECOVERY_PAGE_SIZE,total-(page-1)*RECOVERY_PAGE_SIZE),"Incomplete or changing active pagination");
    rows.push(...result.rows);
  }
  canonicalInventory([[state,{total,rows}]]);
  return {total,rows};
}
export function noOlderReleaseWork(sha,load=api,onInventory) {
  const opening=ACTIVE_STATES.map(state=>[state,inventoryResponse(load("actions/runs?per_page=100&status="+state),state,"opening",1,onInventory)]);
  const incomplete=opening.filter(([,r])=>r.total!==r.rows.length);
  if(incomplete.length===0)return !hasOlderReleaseWork(opening.flatMap(([,r])=>r.rows),sha);
  need(incomplete.length===1,"Multiple incomplete active workflow inventories");
  // A single bounded alternate page traversal, not a narrower workflow/event filter.
  // Reconcile every visible initial row and require a complete independent closing snapshot.
  canonicalInventory(opening);
  if(hasOlderReleaseWork(opening.flatMap(([,r])=>r.rows),sha))return false;
  const [target,initial]=incomplete[0];
  const recovered=inventoryPage(load,target,initial.total,"recovery",onInventory);
  const recoveredKeys=canonicalInventory([[target,recovered]]);
  for(const row of initial.rows)need(recoveredKeys.some(key=>equalKeys(key,strictInventoryRow(row,target))),"Initial active run omitted or changed during pagination");
  const complete=opening.map(([state,result])=>[state,state===target?recovered:result]);
  const openingKeys=canonicalInventory(complete);
  if(hasOlderReleaseWork(complete.flatMap(([,r])=>r.rows),sha))return false;
  const closing=ACTIVE_STATES.map(state=>{
    if(state===target)return [state,inventoryPage(load,state,initial.total,"closing",onInventory)];
    const result=inventoryResponse(load("actions/runs?per_page=100&status="+state),state,"closing",1,onInventory);
    need(result.total===result.rows.length,"Incomplete closing active workflow inventory");
    return [state,result];
  });
  need(equalKeys(openingKeys,canonicalInventory(closing)),"Active workflow inventory changed during bounded recovery");
  return !hasOlderReleaseWork(closing.flatMap(([,r])=>r.rows),sha);
}
export function authorizePRPreflight(facts,manifest,inventoryCheck) {
  if(!changedIntent(facts.diff))return "ordinary";
  const {head,base,merge,parents,tree,headTree,current,repository,event,number}=facts;
  need(repository===REPO&&event?.name==="pull_request"&&event.attempt==="1"&&event.ref==="refs/pull/"+number+"/merge"&&
    Number.isSafeInteger(number)&&number>0&&SHA.test(head)&&SHA.test(base)&&SHA.test(merge)&&head!==base&&merge!==head&&merge!==base&&
    Array.isArray(parents)&&parents.length===3&&parents[0]===merge&&parents[1]===base&&parents[2]===head&&
    SHA.test(tree)&&tree===headTree&&current===base&&event.headRepo===REPO&&event.baseRepo===REPO&&event.baseRef==="main"&&event.headSha===head&&event.baseSha===base&&event.number===number,
    "Exact current protected PR merge tree required");
  need(manifest?.reviewedPr===number,"Wrong marked PR identity");
  authorizeExactScope(base,facts.diff,manifest);
  need(inventoryCheck(head)===true,"Older release workflow work remains or inventory unavailable");
  return "read-only-premerge";
}
export function resolvePRPreflight() {
  const e=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8")),pr=e.pull_request;
  const merge=git("rev-parse","HEAD"),parents=git("rev-list","--parents","-n","1",merge).split(" ");
  need(SHA.test(merge)&&parents.length===3&&parents[0]===merge&&SHA.test(parents[1])&&SHA.test(parents[2]),"Missing exact PR preflight merge parents");
  const diff=rawDiff(parents[1],merge);
  if(!changedIntent(diff))return "ordinary";
  need(merge===process.env.GITHUB_SHA,"Checked-out merge is not exact PR event SHA");
  const facts={head:parents[2],base:parents[1],merge,parents,tree:git("rev-parse",merge+"^{tree}"),
    headTree:git("rev-parse",parents[2]+"^{tree}"),current:currentMain(),repository:process.env.GITHUB_REPOSITORY,number:e.number,diff,
    event:{name:process.env.GITHUB_EVENT_NAME,attempt:process.env.GITHUB_RUN_ATTEMPT,ref:process.env.GITHUB_REF,headRepo:pr?.head?.repo?.full_name,
      baseRepo:pr?.base?.repo?.full_name,baseRef:pr?.base?.ref,headSha:pr?.head?.sha,baseSha:pr?.base?.sha,number:pr?.number}};
  return authorizePRPreflight(facts,manifestOf(),head=>{
    console.log(`Protected PR inventory head=${head} base=${facts.base} number=${facts.number}`);
    return noOlderReleaseWork(head,api,(state,total,returned,phase,page)=>console.log(`Active workflow inventory ${phase} ${state} page=${page}: total=${total} returned=${returned}`));
  });
}
function manifestOf(){return JSON.parse(readFileSync(MARKER,"utf8"));}
function reviewedFacts(facts,manifest){return {...facts,current:currentMain(),repository:REPO,pr:reviewedPR(facts.sha,facts.parent,facts.tree,manifest)};}
export function resolveForDeploy(sha,event,verifyID) {
  const facts=baseFacts(sha);if(!changedIntent(facts.diff))return "ordinary";
  need(event==="workflow_run","Explicit read-only release requires protected upstream verification");
  const manifest=manifestOf(),verification=verifyRun(verifyID,sha);
  return authorizeMode({...reviewedFacts(facts,manifest),verification,noOlderRelease:noOlderReleaseWork(sha)},manifest);
}
export function resolveIntent(sha){return changedIntent(baseFacts(sha).diff)?"read-only-intent":"ordinary";}
export function resolveEditorial(sha) {
  const facts=baseFacts(sha);if(!changedIntent(facts.diff))return "ordinary";
  const manifest=manifestOf(),e=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8"));
  return authorizeEditorial(reviewedFacts(facts,manifest),manifest,{name:process.env.GITHUB_EVENT_NAME,attempt:process.env.GITHUB_RUN_ATTEMPT,
    ref:e.ref,repository:e.repository?.full_name,after:e.after});
}
export function exactDeployRun(run,sha) {
  need(run?.workflow_id===334803970&&run.path===".github/workflows/deploy-cloudflare-after-verify.yml"&&run.head_sha===sha&&run.head_repository?.full_name===REPO&&run.head_branch==="main"&&run.event==="workflow_run"&&run.run_attempt===1&&run.status==="completed"&&run.conclusion==="success","Wrong successful exact ordinary deployment");
}
export function resolveDownstream(sha,runID) {
  const facts=baseFacts(sha);if(!changedIntent(facts.diff))return "ordinary";
  need(INT.test(String(runID))&&currentMain()===sha,"Stale explicit read-only downstream run");
  const manifest=manifestOf();authorizeReviewedDiff(reviewedFacts(facts,manifest),manifest);
  const run=api("actions/runs/"+runID);exactDeployRun(run,sha);return "read-only";
}
function cli(args){const [action,sha,a,b]=args;let mode;
  if(action==="deploy")mode=resolveForDeploy(sha,a,b);
  else if(action==="intent")mode=resolveIntent(sha);
  else if(action==="downstream")mode=resolveDownstream(sha,a);
  else if(action==="editorial")mode=resolveEditorial(sha);
  else if(action==="pr-preflight")mode=resolvePRPreflight();
  else throw new Error("Unknown release policy command");
  process.stdout.write(mode+"\n");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{cli(process.argv.slice(2));}catch{console.error("Protected read-only release policy refused");process.exitCode=1;}}
