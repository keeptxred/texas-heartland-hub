
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { verifyQuarterlyPushReadiness as verify } from "./verify-quarterly-push-production-current.mjs";
const sha="a".repeat(40), newer="b".repeat(40);
const exactURL="https://github.com/keeptxred/texas-heartland-hub/actions/runs/123";
const targetContext="keeptxred-production-current";
const env={GITHUB_EVENT_NAME:"push",GITHUB_REPOSITORY:"keeptxred/texas-heartland-hub",GITHUB_REF:"refs/heads/main",GITHUB_SHA:sha,GH_TOKEN:"synthetic-secret"};
const main=(value=sha)=>Response.json({sha:value});
const state=(value,url=exactURL,context=targetContext,ref=sha)=>Response.json({sha:ref,statuses:value===null?[]:[{state:value,context,target_url:url}]});
function harness(answers, options={}){
 const calls=[],waits=[],messages=[];
 const task=verify({ env:{...env,...options.env},checkOnly:options.checkOnly,
  request:async (url,options)=>{
   calls.push(url);
   assert.match(url,/^https:\/\/api\.github\.com\/repos\/keeptxred\/texas-heartland-hub\/commits\//);
   assert.equal(options.headers.authorization,"Bearer synthetic-secret");
   assert.equal(options.cache,"no-store"); assert.equal(options.redirect,"error");
   assert.ok(options.signal instanceof AbortSignal);
   assert.ok(answers.length,"must not retry unexpected GitHub response");
   return answers.shift();
  },wait:async ms=>{waits.push(ms);},report:x=>messages.push(x)});
 return {task,calls,waits,messages};
}
let x=harness([main(),state(null),main(),state("pending"),main(),state("success"),main()]);
await x.task;
assert.deepEqual(x.waits,[60_000,60_000]);
assert.equal(x.calls[1],"https://api.github.com/repos/keeptxred/texas-heartland-hub/commits/"+sha+"/status");
assert.match(x.messages.at(-1),/\/actions\/runs\/123$/);
assert.ok(!JSON.stringify(x.messages).includes("synthetic-secret"));
for(const status of [401,403,429,500]){
 x=harness([main(),new Response(null,{status})]);
 await assert.rejects(x.task,/no retries/);assert.equal(x.calls.length,2);assert.equal(x.waits.length,0);
}
x=harness([main(newer)]);await assert.rejects(x.task,/no longer current/);assert.equal(x.calls.length,1);
x=harness([main(),state("success"),main(newer)]);await assert.rejects(x.task,/no longer current/);assert.equal(x.calls.length,3);
x=harness([main(),state("success","https://other.invalid/actions/runs/1")]);await assert.rejects(x.task,/trusted GitHub deployment run URL/);
x=harness([main(),state("success",exactURL,targetContext,newer)]);await assert.rejects(x.task,/nonmatching status/);
for(const terminal of ["failure","error","unexpected"]){
 x=harness([main(),state(terminal)]);await assert.rejects(x.task,/failed or returned an unknown state/);assert.equal(x.waits.length,0);
}
x=harness([main(),state("success",exactURL,"unrelated-verified")],{checkOnly:true});
await assert.rejects(x.task,/allowed wait/);assert.equal(x.waits.length,0);
x=harness([main(),state("pending")],{checkOnly:true});
await assert.rejects(x.task,/allowed wait/);assert.equal(x.waits.length,0);
x=harness([main(),state("success"),main()],{checkOnly:true});await x.task;assert.equal(x.waits.length,0);
x=harness(Array.from({length:20},()=>[main(),state("pending")]).flat());
await assert.rejects(x.task,/allowed wait/);assert.equal(x.calls.length,40);assert.equal(x.waits.length,19);
for(const rejected of [{GITHUB_EVENT_NAME:"schedule"},{GITHUB_EVENT_NAME:"workflow_dispatch"},{GITHUB_REF:"refs/heads/topic"},{GITHUB_REPOSITORY:"other/repo"},{GH_TOKEN:""}]){
 x=harness([],{env:rejected});await assert.rejects(x.task,/exact authenticated main push context/);assert.equal(x.calls.length,0);
}
const workflow=readFileSync(new URL("../../.github/workflows/quarterly-texas-legislation.yml",import.meta.url),"utf8");
assert.match(workflow,/workflow_dispatch:/);
assert.match(workflow,/- cron: '35 15 1 1,4,7,10 \*'/);
assert.ok(!workflow.includes("workflow_run:"));
assert.equal((workflow.match(/if: github\.event_name == 'push'/g)||[]).length,2);
assert.ok(workflow.indexOf("verify-quarterly-push-production-current.mjs")<workflow.indexOf("Verify official Texas Legislature FTP reachability"));
assert.ok(workflow.indexOf("--check-only")<workflow.indexOf("bun run legislature:sync --"));
console.log("PASS quarterly push-only exact deploy readiness, bounded wait, deny/supersession, no-wait job gate and preserved scheduled/manual contract");
