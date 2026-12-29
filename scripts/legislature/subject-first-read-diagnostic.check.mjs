import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { subjectFirstReadFailure, subjectFirstReadTransportFailure } from "./subject-first-read-diagnostic.mjs";

const prefix = "stage=subject_bill_identity_first_page";
test("recognized upstream codes only; no body, URL, statusText, or auth disclosure", async () => {
  for (const [status, code] of [[500,"57014"],[503,"53300"],[503,"PGRST003"],[401,"PGRST301"],[500,"08006"]]) {
    const response = new Response(JSON.stringify({code,message:"https://example.invalid/secret?apikey=abc", details:"Bearer secret"}), {status, statusText:"Secret Provider Text", headers:{"content-type":"application/json; charset=utf-8"}});
    assert.equal((await subjectFirstReadFailure(response)).message,`${prefix} status=${status} code=${code}`);
  }
});
test("exact proxy denial envelope is distinguished without revealing provider body", async () => {
  const json = (body, status = 401, type = "application/json") =>
    new Response(body, {status, headers:{"content-type":type}});
  const exact = '{"error":"Unauthorized GitHub Actions run"}';
  assert.equal((await subjectFirstReadFailure(json(exact))).message, prefix+" status=401 code=proxy_denial_envelope");
  for (const response of [
    json(exact, 403), json(exact, 401, "text/html"),
    json('{"error":"Unauthorized GitHub Actions run","details":"private"}'),
    json('{"error":"Unauthorized GitHub Actions run private"}'),
    json('{"error":"different secret"}'),
    json('["Unauthorized GitHub Actions run"]'),
    json('{"error":"Unauthorized GitHub Actions run","code":"PRIVATE"}'),
  ]) {
    const error = await subjectFirstReadFailure(response);
    assert.match(error.message, /code=unclassified$/);
    assert.doesNotMatch(error.message, /private|Unauthorized GitHub Actions run|secret/i);
  }
  assert.equal((await subjectFirstReadFailure(json('{"code":"PGRST301","error":"Unauthorized GitHub Actions run"}'))).message,
    prefix+" status=401 code=PGRST301");
});

test("unrecognized, malformed, HTML, absent, wrong-typed, and oversized bodies fail closed", async () => {
  for (const [body,type] of [
    ['{"code":"SECRET-TOKEN"}',"application/json"],
    ['{"message":"canceling statement due to statement timeout"}',"application/json"],
    ['{"code":57014}',"application/json"],
    ['{"code":"57014"', "application/json"],
    ['{"code":"57014"}',"text/html"],
    [null,"application/json"],
    [JSON.stringify({code:"57014",padding:"x".repeat(4096)}),"application/json"],
  ]) {
    assert.equal((await subjectFirstReadFailure(new Response(body,{status:500,headers:{"content-type":type}}))).message,`${prefix} status=500 code=unclassified`);
  }
  const locked = new Response('{"code":"57014"}',{status:500,headers:{"content-type":"application/json"}});
  const reader = locked.body.getReader();
  assert.equal((await subjectFirstReadFailure(locked)).message,`${prefix} status=500 code=unclassified`);
  await reader.cancel();
});
test("slow/erroring body has bounded diagnostics; no retry", async () => {
  let cancelled=0, pulls=0;
  const slow = new Response(new ReadableStream({pull(){pulls++;return new Promise(()=>{})},cancel(){cancelled++} }), {status:500,headers:{"content-type":"application/json"}});
  const started=Date.now();
  assert.equal((await subjectFirstReadFailure(slow)).message,`${prefix} status=500 code=unclassified`);
  assert.ok(Date.now()-started<1750);
  assert.equal(cancelled,1);
  assert.equal(pulls,1);
  const errored = new Response(new ReadableStream({start(c){c.error(new Error("Bearer private"))}}),{status:502,headers:{"content-type":"application/json"}});
  assert.equal((await subjectFirstReadFailure(errored)).message,`${prefix} status=502 code=unclassified`);
});
test("transport classification is allow-listed and excludes arbitrary error text", () => {
  for (const [name,kind] of [["TimeoutError","timeout"],["AbortError","aborted"],["TypeError","transport"],["PrivateCredential","transport"]]) {
    const error = Object.assign(new Error("Bearer test-secret; /rest/v1/bills?secret"),{name});
    assert.equal(subjectFirstReadTransportFailure(error).message,`${prefix} status=none code=${kind}`);
  }
});

test("exact subject script wiring preserves one fetch, query shape, success, and non-initial failure semantics", async () => {
  const script=readFileSync(new URL("./sync-bill-subjects.mjs",import.meta.url),"utf8");
  const requestCode=script.slice(script.indexOf("async function request("),script.indexOf("async function transferText("));
  const loadCode=script.slice(script.indexOf("async function loadBills("),script.indexOf("async function loadSourceRecords("));
  const make=fetch=>new Function("fetch","subjectFirstReadFailure","subjectFirstReadTransportFailure","SUPABASE_URL","headers","sessionParts","billKey",requestCode+loadCode+"return {request,rest,loadBills};")(fetch,subjectFirstReadFailure,subjectFirstReadTransportFailure,"https://example.invalid/legislation",{apikey:"private"},()=>({legislature_number:89,session_code:"R"}),row=>row.id);
  const wanted="/rest/v1/bills?legislature_number=eq.89&session_code=eq.R&is_active=eq.true&select=id,legislature_number,session_code,bill_type,bill_number&order=id.asc&offset=0&limit=1000";
  let calls=[];
  const failed=make(async (url,init)=>{calls.push({url,init});return new Response('{"code":"57014","message":"private"}',{status:500,headers:{"content-type":"application/json"}})});
  await assert.rejects(failed.loadBills("89R"),e=>e.message===prefix+" status=500 code=57014");
  assert.equal(calls.length,1);assert.ok(calls[0].url.endsWith(wanted));
  assert.equal(calls[0].init.headers.apikey,"private");
  calls=[];
  const healthy=make(async (url,init)=>{calls.push({url,init});return Response.json([{id:"exact"}])});
  assert.deepEqual([...await healthy.loadBills("89R")],[["exact",{id:"exact"}]]);
  assert.equal(calls.length,1);assert.ok(calls[0].url.endsWith(wanted));
  calls=[];
  const later=make(async (url,init)=>{
    calls.push({url,init});
    return calls.length===1?Response.json(Array.from({length:1000},(_,i)=>({id:i}))):new Response("unchanged",{status:500,statusText:"existing"});
  });
  await assert.rejects(later.loadBills("89R"),e=>e.message.startsWith("500 existing: https://example.invalid/")&&e.message.includes("offset=1000"));
  assert.equal(calls.length,2);
  const transport=make(async()=>{throw Object.assign(new Error("private"),{name:"AbortError"})});
  await assert.rejects(transport.loadBills("89R"),e=>e.message===prefix+" status=none code=aborted");
});

test("workflow pushes/PRs validate only; existing recovery requires successful test and trusted main schedule/manual", () => {
  const workflow=readFileSync(new URL("../../.github/workflows/recover-texas-bill-subjects.yml",import.meta.url),"utf8");
  assert.match(workflow,/cron: '45 6,18 \* \* \*'/);
  assert.match(workflow,/^  push:\n    branches: \[main\]/m);
  assert.match(workflow,/^  pull_request:\n    branches: \[main\]/m);
  const validate=workflow.split("  validate-subject-contract:\n")[1].split("  repair-subjects:\n")[0];
  const repair=workflow.split("  repair-subjects:\n")[1];
  assert.match(validate,/node --test scripts\/legislature\/session-identity\.check\.mjs scripts\/legislature\/subject-first-read-diagnostic\.check\.mjs/);
  assert.match(validate,/persist-credentials: false/);
  assert.doesNotMatch(validate,/SUPABASE_|secrets\.|github\.token|ftp:\/\/|curl\s|scripts\/legislature\/sync-bill-subjects\.mjs|actions: write|contents: write/);
  assert.match(repair,/needs: validate-subject-contract/);
  assert.match(repair,/concurrency:\n      group: texas-legislation-imports\n      cancel-in-progress: false/);
  assert.match(repair,/timeout-minutes: 30/);
  assert.match(repair,/Plan regular and known called sessions/);
  assert.match(repair,/Verify official Texas Legislature FTP reachability/);
  assert.match(repair,/node scripts\/legislature\/sync-bill-subjects\.mjs --sessions=/);
  assert.match(repair,/Verify reporting scope\n        if: always\(\)/);
  const gate=repair.match(/^    if: \$\{\{ (.+) \}\}$/m)?.[1];
  assert.equal(gate,"(github.event_name == 'schedule' || github.event_name == 'workflow_dispatch') && github.ref == 'refs/heads/main' && github.repository == 'keeptxred/texas-heartland-hub'");
  const evaluate=new Function("github","return "+gate);
  let count=0;
  for(const event_name of ["push","pull_request","pull_request_target","workflow_run","schedule","workflow_dispatch","repository_dispatch"])
  for(const ref of ["refs/heads/main","refs/heads/test","refs/pull/10/merge"])
  for(const repository of ["keeptxred/texas-heartland-hub","other/fork"]){
    const expected=["schedule","workflow_dispatch"].includes(event_name)&&ref==="refs/heads/main"&&repository==="keeptxred/texas-heartland-hub";
    assert.equal(Boolean(evaluate({event_name,ref,repository})),expected);
    count++;
  }
  assert.equal(count,42);
});
