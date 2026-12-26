import { createHash } from "node:crypto";
const HASH=/^[0-9a-f]{64}$/;
const digest=value=>createHash("sha256").update(value,"utf8").digest("hex");
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const exact=(obj,keys)=>obj&&typeof obj==="object"&&!Array.isArray(obj)&&Object.keys(obj).sort().join("|")===[...keys].sort().join("|");
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const check=(ok,label)=>{if(!ok)throw Error("strict source identity: "+label);};
export function verifyLoggedSelectionIdentity(receipt) {
  check(exact(receipt,["schema","algorithm","slotMillis","directSlot","googleSlot","supplementalPerRun","googlePerRun","startedAt","endedAt","manifest","manifestSha256","selected","counts","proofSha256"]),"receipt shape");
  const {proofSha256,...unsigned}=receipt;
  check(HASH.test(proofSha256)||false,"receipt hash shape");
  check(digest(JSON.stringify(unsigned))===proofSha256,"receipt hash mismatch");
  const {schema,algorithm,slotMillis,directSlot,googleSlot,supplementalPerRun,googlePerRun,startedAt,endedAt,manifest,manifestSha256,selected,counts}=receipt;
  check(schema===1&&algorithm==="rotated-direct-v1/google-loaded-order-v1"&&slotMillis===1800000&&supplementalPerRun===12&&googlePerRun===10,"source algorithm changed");
  check(integer(startedAt)&&integer(endedAt)&&endedAt>=startedAt&&endedAt-startedAt<=180000,"source request chronology");
  const lo=Math.floor(startedAt/slotMillis),hi=Math.floor(endedAt/slotMillis);
  check(integer(directSlot)&&directSlot>=lo&&directSlot<=hi,"direct slot outside actual source request");
  check(exact(manifest,["directCore","directSupplemental","google"])&&[manifest.directCore,manifest.directSupplemental,manifest.google].every(xs=>Array.isArray(xs)&&xs.every(x=>typeof x==="string"&&HASH.test(x))),"configuration keys");
  const all=[...manifest.directCore,...manifest.directSupplemental,...manifest.google];
  check(all.length>0&&all.length<=500&&new Set(all).size===all.length,"duplicate or excessive configured source identities");
  check(HASH.test(manifestSha256)&&digest(JSON.stringify(manifest))===manifestSha256,"configuration digest mismatch");
  const windows=Math.max(1,Math.ceil(manifest.directSupplemental.length/supplementalPerRun)),start=(directSlot%windows)*supplementalPerRun;
  const direct=[...manifest.directCore,...manifest.directSupplemental.slice(start,start+supplementalPerRun)];
  let google;
  if(manifest.google.length<=googlePerRun){check(googleSlot===null,"nonrotating Google slot");google=manifest.google;}
  else {
    check(integer(googleSlot)&&googleSlot>=lo&&googleSlot<=directSlot&&directSlot-googleSlot<=1,"Google slot outside request");
    const start=(googleSlot*googlePerRun)%manifest.google.length;
    google=Array.from({length:googlePerRun},(_,i)=>manifest.google[(start+i)%manifest.google.length]);
  }
  check(Array.isArray(selected)&&selected.length===direct.length+google.length,"selected matrix incomplete");
  const expect=[...direct.map(key=>({key,class:"direct"})),...google.map(key=>({key,class:"google"}))];
  for(let i=0;i<expect.length;i++){
    const x=selected[i],y=expect[i];
    check(exact(x,["key","class","status","count","attempts"])&&x.key===y.key&&x.class===y.class,"selected identity/class/order drift");
    check(integer(x.status)&&(x.status===0||(x.status>=100&&x.status<=599))&&integer(x.count)&&integer(x.attempts)&&x.attempts>=1,"selected status/count/attempt invalid");
  }
  check(new Set(selected.map(x=>x.key)).size===selected.length,"duplicate selected key");
  const success=x=>x.status>=200&&x.status<300;
  const expected={configured:all.length,checked:selected.length,directConfigured:manifest.directCore.length+manifest.directSupplemental.length,
    directChecked:direct.length,directDeferred:manifest.directSupplemental.length-(direct.length-manifest.directCore.length),directWindows:windows,
    googleConfigured:manifest.google.length,googleChecked:google.length,healthy:selected.filter(x=>success(x)&&x.count>0).length,
    quiet:selected.filter(x=>success(x)&&x.count===0).length,failed:selected.filter(x=>!success(x)).length};
  check(exact(counts,Object.keys(expected))&&Object.keys(expected).every(k=>counts[k]===expected[k]),"source counts or status denominator mismatch");
  return receipt;
}
export function buildLoggedSelectionIdentity(payload,startedAt,endedAt) {
  const id=payload.selectionIdentity;
  check(exact(id,["schema","algorithm","slotMillis","directSlot","googleSlot","supplementalPerRun","googlePerRun","manifest","manifestSha256","selected"]),"missing exact endpoint identity");
  check(exact(id.selected,["direct","google"])&&Array.isArray(id.selected.direct)&&Array.isArray(id.selected.google),"missing selected identity");
  check(Array.isArray(payload.diag),"missing actual selected diagnostics");
  const selected=payload.diag.map(x=>({key:digest(x.sourceKey),class:x.transportClass,status:x.status,count:x.count,attempts:x.attempts}));
  check(same(selected.filter(x=>x.class==="direct").map(x=>x.key),id.selected.direct)&&same(selected.filter(x=>x.class==="google").map(x=>x.key),id.selected.google),"endpoint selected/actual matrix mismatch");
  const counts={configured:payload.sourceCount,checked:payload.sourcesChecked,directConfigured:payload.directSourcesConfigured,
    directChecked:payload.directSourcesChecked,directDeferred:payload.directSourcesDeferred,directWindows:payload.directSourceWindows,
    googleConfigured:payload.googleNewsSourcesConfigured,googleChecked:payload.googleNewsSourcesChecked,healthy:payload.healthySources,quiet:payload.quietSources,failed:payload.failedSources};
  const unsigned={schema:id.schema,algorithm:id.algorithm,slotMillis:id.slotMillis,directSlot:id.directSlot,googleSlot:id.googleSlot,
    supplementalPerRun:id.supplementalPerRun,googlePerRun:id.googlePerRun,startedAt,endedAt,manifest:id.manifest,manifestSha256:id.manifestSha256,selected,counts};
  return verifyLoggedSelectionIdentity({...unsigned,proofSha256:digest(JSON.stringify(unsigned))});
}
// Compatibility is an exact configuration+algorithm identity, not same count or same source keys per window.
export function compatibleSelectionIdentities(original,natural) {
  verifyLoggedSelectionIdentity(original);verifyLoggedSelectionIdentity(natural);
  check(original.schema===natural.schema&&original.algorithm===natural.algorithm&&original.slotMillis===natural.slotMillis
    &&original.supplementalPerRun===natural.supplementalPerRun&&original.googlePerRun===natural.googlePerRun
    &&original.manifestSha256===natural.manifestSha256&&same(original.manifest,natural.manifest),"configured source identity changed");
  check(original.counts.checked>0&&natural.counts.checked>0&&original.counts.failed/original.counts.checked>.10
    &&natural.counts.failed/natural.counts.checked<=.10,"strict source failure/success policy");
  return true;
}
