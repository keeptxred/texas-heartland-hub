import { strict as A } from "node:assert";
import { readFileSync } from "node:fs";

// Exercise the exact sync writer/request code without running top-level sync,
// opening a network connection, contacting a provider or writing a database.
const input = readFileSync(new URL("./sync-texas-legislation.mjs", import.meta.url), "utf8");
const from = input.indexOf("async function actionStatementCancelled");
const to = input.indexOf("async function transferText");
A.ok(from >= 0 && to > from, "expected the narrow transport functions");
const r = input.slice(from,to);
let count=0,response;const dest="https://local.invalid/api/admin/legislation-sync-proxy", url=dest+"/rest/v1/bill_actions?on_conflict=compound";
const request=new Function("fetch","SUPABASE_URL",r + "\nreturn request;")(()=>{count++;return response},dest);
let l=input.slice(input.indexOf("    while (position < urls.length)"),input.indexOf("    if (position >= urls.length)"));
const Async=Object.getPrototypeOf(async function(){}).constructor;
const runLoop=new Async("seed","importBill","messages","checkpointPresent",`let position=0,actionTimeoutPosition=seed,interruptionReason='execution_ceiling',interrupted=false;
 const urls=['lab://b'],context={sourceRecords:new Map()}, recheckBefore=0, args={}, totals={errorCount:0,inserted:0,processed:0},errors=[], session='89R';
 const sourceRecordKeyFor=()=>null,outOfTime=()=>false,console={error:()=>{}};
 let unresolvedActionTimeouts = [], unresolvedActionTimeoutsTotal = 0;
 const checkpoint=()=>messages.push({position,actionTimeoutPosition});
 ${l}
 if(interrupted) checkpoint(); // mirror runner's unchanged checkpoint after branch
 return {position,actionTimeoutPosition,interruptionReason,interrupted,errors,totals,unresolvedActionTimeouts,unresolvedActionTimeoutsTotal};`);
async function classify(body,status=500,ctype="application/json",target=url,method="POST"){
 response=new Response(body,{status,headers:{"Content-Type":ctype}});
 try {await request(target,{method});throw new Error("unexpected success");}
 catch(err){return !!err.billActionStatementCancelled;}
}
(async()=>{
A.equal(await classify('{"code":"57014"}'),true);
A.equal(await classify('{"code":"57014","message":"'+ "x".repeat(4200)+'"}'),false);
A.equal(await classify('{"code":"57014"}',503),false);
A.equal(await classify('{"code":"57014"}',500,"text/plain"),false);
A.equal(await classify('{"code":"57014"}',500,"application/json",dest+"/rest/v1/bill_sponsors?on_conflict=compound"),false);
A.equal(await classify('{"code":"57014"}',500,"application/json",url,"GET"),false);
A.equal(await classify('{"code":"23505"}'),false);
A.equal(await classify('bad'),false);
let before=performance.now();A.equal(await classify(new ReadableStream({pull(){return new Promise(()=>{})}})),false);A.ok(performance.now()-before<1500);
A.equal(count,9);
const timeout=async()=>{throw Object.assign(new Error("synthetic"),{billActionStatementCancelled:true})};
let traces=[],first=await runLoop(null,timeout,traces);A.equal(first.position,0);A.deepEqual(traces,[{position:0,actionTimeoutPosition:0}]);A.equal(first.interruptionReason,"bill_action_statement_timeout");
traces=[];const second=await runLoop(0,timeout,traces);A.equal(second.position,1);A.equal(second.actionTimeoutPosition,null);A.ok(second.errors.some(e=>e.reason==="bill_action_statement_timeout_after_deferral"));

A.deepEqual(second.unresolvedActionTimeouts,[{reason:"bill_action_statement_timeout_after_deferral",position:0,url:"lab://b"}]);
A.equal(second.unresolvedActionTimeoutsTotal,1);
const recoverStart=input.indexOf("async function recoverAbandonedRuns(");
const recoverEnd=input.indexOf("await syncElectionRelationships();");
A.ok(recoverStart>=0&&recoverEnd>recoverStart);
const recoveryFn = new Function("rest","sessionParts","staleRunMinutes","freshRun",
  input.slice(recoverStart,recoverEnd)+"\nreturn recoverAbandonedRuns;");
const old={status:"failed",cursor_after:{position:20}};
const terminal={status:"completed_with_warnings",cursor_after:{position:100,
  unresolvedActionTimeouts:second.unresolvedActionTimeouts,unresolvedActionTimeoutsTotal:1}};
const zero={status:"failed",cursor_after:{position:0,actionTimeoutPosition:0}};
const completed={status:"completed",cursor_after:{position:100}};
const ordinaryZero={status:"failed",cursor_after:{position:0}};
async function recover(runs,freshRun=false) {
 const fn=recoveryFn(async()=>({json:async()=>runs}),
   ()=>({legislature_number:89,session_code:"R"}),1,freshRun);
 return (await fn("89R")).cursor?.position ?? null;
}
A.equal(await recover([terminal,old]),null,"new true traversal after warning terminal, with receipt retained");
A.equal(await recover([ordinaryZero,terminal,old,completed]),null,"older terminal/cursor cannot shadow latest terminal");
A.equal(await recover([old,terminal]),20,"new interruption above terminal remains resumable");
A.equal(await recover([zero,terminal,old]),0,"position-zero defer survives");
A.equal(await recover([ordinaryZero,old]),20,"ordinary startup zero still falls back before any terminal");
A.equal(await recover([old],true),null,"explicit fresh run remains fresh");
const recovery=await runLoop(0,async()=>({result:"inserted"}),[]);A.equal(recovery.position,1);A.equal(recovery.actionTimeoutPosition,null);
const unrelated=await runLoop(null,async()=>{throw new Error("unclassified transport")},[]);A.equal(unrelated.position,1);
console.log("PASS 9 exact Response controls, checkpoint paths, durable timeout receipt and 6 traversal boundary paths");

response=new Response('{"error":"Unauthorized"}',{status:401,headers:{"Content-Type":"application/json"}});
const denied=await request(url,{method:"POST"}).then(()=>null,error=>error);
A.ok(denied?.legislationProxyDenied);
A.ok(!denied.billActionStatementCancelled);
const beforeDeny=count;
response=new Response("denied",{status:401});
const unrelatedDenied=await request("https://unrelated.invalid/bills",{method:"GET"}).then(()=>null,error=>error);
A.equal(count,beforeDeny+1);
A.equal(unrelatedDenied?.legislationProxyDenied,undefined);
let deniedAttempts=0,denyWrites=[];
await A.rejects(runLoop(null,async()=>{deniedAttempts++;throw denied;},denyWrites),err=>err===denied);
A.equal(deniedAttempts,1);
A.deepEqual(denyWrites,[]);
const h=input.indexOf("    if (error.legislationProxyDenied === true) {",input.indexOf("aborted —"));
const tail=input.indexOf("    throw error;",h);
A.ok(h>=0 && tail>h);
const outer=new Async("error","checkpoint","interruptedPatch","session","console",input.slice(h,tail));
const afterDeny=[],localConsole={error:()=>{}};
await outer(denied,async()=>afterDeny.push(1),()=>({}),"89R",localConsole);
A.deepEqual(afterDeny,[],"known denial must not send another checkpoint write");
await outer(new Error("other"),async()=>afterDeny.push(1),()=>({}),"89R",localConsole);
A.deepEqual(afterDeny,[1],"other errors retain existing guarded checkpoint");
A.ok(input.includes("await upsert('bills', [parsed.bill], 'legislature_number,session_code,bill_type,bill_number')"));
A.ok(input.includes("await upsert('bill_actions', parsed.actions, 'bill_id,action_date,action_sequence,action_text')"));
A.ok(input.includes("resolution=merge-duplicates,return=representation"));
console.log("PASS 401 denial keeps prior durable position without retries or writes; existing idempotent bill/action keys retained");

})().catch(e=>{console.error(e);process.exitCode=1});
