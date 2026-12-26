import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const upstream = "http://127.0.0.1:4186";
const worker = "http://127.0.0.1:4185";
const key = "sb_publishable_bills_local_fixture";
const edge = {"x-forwarded-host":"keeptxred.com","x-forwarded-proto":"https"};
for (const name of ["SUPABASE_URL","VITE_SUPABASE_URL"]) assert.equal(process.env[name],upstream);
for (const name of ["SUPABASE_PUBLISHABLE_KEY","VITE_SUPABASE_PUBLISHABLE_KEY"]) assert.equal(process.env[name],key);

const votes = [
 {id:"vote-1",bill_id:"fixture-a",committee_name:"Fixture committee",vote_date:"2026-12-20",action_description:"Recorded committee vote",source_url:"https://capitol.texas.gov/",legislative_committees:{committee_slug:"fixture-committee"}},
 {id:"vote-2",bill_id:"fixture-a",committee_name:"Fixture committee",vote_date:"2026-12-19",action_description:"Recorded committee vote",source_url:"https://capitol.texas.gov/"},
 {id:"vote-3",bill_id:"fixture-b",committee_name:"Fixture committee",vote_date:"2026-12-18",action_description:"Recorded committee vote",source_url:"https://capitol.texas.gov/"}
];
const bills = [
 {id:"fixture-b",bill_identifier:"SB 1002",legislature_number:89,session_code:"R",bill_type:"sb",bill_number:1002,caption:"Fixture second bill",current_status_label:"Filed"},
 {id:"fixture-a",bill_identifier:"HB 1001",legislature_number:89,session_code:"R",bill_type:"hb",bill_number:1001,caption:"Fixture first bill",current_status_label:"Filed"}
];
let mode = "success";
const seen = [], unexpected = [], auxiliary = [];
const fixture = Bun.serve({hostname:"127.0.0.1",port:4186,idleTimeout:25,async fetch(req){
 const url = new URL(req.url), q = url.searchParams;
 // Existing site header reads these two separate news lists. Keep their fixture
 // auth refusal, but never mistake them for vote queries. All other calls fail.
 const newsSelect="slug,category,title,dek,author,source_name,source_url,image_url,image_hash,image_category,image_generation_status,featured_image_url,image_alt_text,seo_headline,discover_category,seo_keywords,ctr_score,headline_variants,published_at,kind,score,is_breaking,body_json,quality_flags,content_quality_score";
 if(req.method==="GET" && url.pathname==="/rest/v1/daily_articles" &&
    req.headers.get("apikey")===key && req.headers.get("authorization")==="Bearer "+key &&
    q.get("select")===newsSelect && q.get("order")==="published_at.desc,slug.asc" &&
    /^gte\.\d{4}-\d{2}-\d{2}T/.test(q.get("published_at")||"")){
   const keys=[...q.keys()].sort().join(",");
   const list=keys==="limit,offset,order,published_at,select"&&q.get("offset")==="0"&&q.get("limit")==="80"?"daily":
     keys==="is_breaking,limit,order,published_at,select"&&q.get("is_breaking")==="eq.true"&&q.get("limit")==="12"?"breaking":null;
   if(list&&!auxiliary.includes(list)){
     auxiliary.push(list);return Response.json({message:"Fixture authentication refused"},{status:403});
   }
 }
 if(req.headers.get("apikey") !== key || req.headers.has("authorization")) {unexpected.push("auth:"+req.method+" "+url.pathname);return Response.json({message:"Fixture authentication refused"},{status:403});}
 if(req.method==="GET" && url.pathname==="/rest/v1/bill_committee_history"){
  seen.push("votes");
  assert.deepEqual([...q.keys()].sort(),["limit","order","select","vote_date"]);
  assert.equal(q.get("select"),"id,bill_id,committee_name,action_description,action_type,vote_date,source_url,legislative_committees(committee_name,committee_slug)");
  assert.equal(q.get("vote_date"),"not.is.null"); assert.equal(q.get("order"),"vote_date.desc"); assert.equal(q.get("limit"),"250");
  if(mode==="vote-error") return Response.json({code:"57014",message:"fixture statement timeout"},{status:500});
  if(mode==="vote-late") await Bun.sleep(6_000);
  if(mode==="shared") await Bun.sleep(2_600);
  return Response.json(mode==="empty"?[]:mode==="null"?null:votes);
 }
 if(req.method==="GET" && url.pathname==="/rest/v1/bills"){
  seen.push("bills");
  assert.deepEqual([...q.keys()].sort(),["id","select"]);
  assert.equal(q.get("id"),"in.(fixture-a,fixture-b)");
  assert.equal(q.get("select"),"id,bill_identifier,legislature_number,session_code,bill_type,bill_number,caption,current_status_label");
  if(mode==="bill-error") return Response.json({code:"57014",message:"fixture statement timeout"},{status:500});
  if(mode==="shared") await Bun.sleep(3_200);
  return Response.json(mode==="bill-null"?null:bills);
 }
 unexpected.push(req.method+" "+url.pathname); return Response.json({message:"Fixture denied unmodeled request"},{status:403});
}});
const browser = await chromium.launch();
const proc = Bun.spawn(["bunx","wrangler","dev","--config","dist/server/wrangler.json","--local","--ip","127.0.0.1","--port","4185","--compatibility-date","2026-08-11","--var","SUPABASE_URL:"+upstream,"--var","SUPABASE_PUBLISHABLE_KEY:"+key],{stdout:"inherit",stderr:"inherit"});
async function check(modeName, javascript, expected, counts) {
 mode=modeName; seen.length=0; unexpected.length=0; auxiliary.length=0;
 const ctx=await browser.newContext({javaScriptEnabled:javascript,serviceWorkers:"block",viewport:{width:390,height:844}});
 await ctx.route("**/*",r=>new URL(r.request().url()).origin===worker?r.continue({headers:{...r.request().headers(),...edge}}):r.abort());
 const page=await ctx.newPage();
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 try{
   const start=performance.now();
   const response=await page.goto(worker+"/texas-legislature/votes",{waitUntil:"domcontentloaded"});
   const elapsed=performance.now()-start;
   assert.equal(response.status(),200);
   await page.getByRole("heading",{level:1,name:"Texas Legislative Committee Vote Records"}).waitFor();
   if(javascript) await page.waitForLoadState("networkidle");
   const f=await page.evaluate(()=>({
     h1:[...document.querySelectorAll("main h1")].map(x=>x.textContent.trim()),
     canonical:[...document.head.querySelectorAll('link[rel="canonical"]')].map(x=>x.href),
     robots:[...document.head.querySelectorAll('meta[name="robots"]')].map(x=>x.content),
     title:document.title, text:document.querySelector("main").innerText,
     rows:[...document.querySelectorAll("main section article")].map(x=>x.innerText),
     links:[...document.querySelectorAll("main a")].map(x=>x.getAttribute("href")),
     overflow:document.documentElement.scrollWidth>innerWidth
   }));
   assert.deepEqual(f.h1,["Texas Legislative Committee Vote Records"]);
   assert.deepEqual(f.canonical,["https://keeptxred.com/texas-legislature/votes"]);
   assert.equal(f.robots.length,1);assert.match(f.robots[0],/^index,\s*follow/);
   assert.match(f.title,/Texas Legislative Committee Vote Records/);
   assert.ok(f.links.includes("https://capitol.texas.gov/"));
   assert.ok(f.links.includes("/texas-legislature"));
   assert.equal(f.overflow,false);
   assert.deepEqual(seen,counts,modeName+" exact query order/count");
   assert.deepEqual(unexpected,[],modeName+" unexpected fixture calls");
   assert.ok(auxiliary.length<=2&&new Set(auxiliary).size===auxiliary.length&&auxiliary.every(x=>x==="daily"||x==="breaking"),modeName+" at most the two known header-only refusals");
   assert.deepEqual(errors,[],modeName+" browser runtime errors");
   if(expected==="results"){
     assert.equal(f.rows.length,3);
     assert.ok(f.rows[0].includes("HB 1001: Fixture first bill"));
     assert.ok(f.rows[1].includes("HB 1001: Fixture first bill"));
     assert.ok(f.rows[2].includes("SB 1002: Fixture second bill"));
     assert.ok(f.links.includes("/texas-legislature/committees/fixture-committee"));
     assert.ok(!f.text.includes("could not be loaded"));
   }else if(expected==="empty"){
     assert.equal(f.rows.length,0);
     assert.ok(f.text.includes("No committee vote dates are currently available"));
     assert.ok(!f.text.includes("could not be loaded"));
   }else{
     assert.equal(f.rows.length,0);
     assert.ok(f.text.includes("Live normalized vote records are temporarily unavailable"));
     assert.ok(f.text.includes("No current record count can be confirmed"));
     assert.ok(!f.text.includes("No committee vote dates are currently available"));
     assert.ok(!f.text.includes("Fixture first bill"));
     if(modeName==="vote-late"||modeName==="shared") assert.ok(elapsed>=4_500&&elapsed<8_000,modeName+" one deadline: "+elapsed+"ms");
   }
   console.log(modeName, javascript?"hydrated":"SSR", elapsed.toFixed(0)+"ms", counts.join(","));
 } finally {await ctx.close();}
}
try{
 for(let i=0;i<45;i++){
  const ok=await fetch(worker+"/editorial-standards",{headers:edge,signal:AbortSignal.timeout(1100)}).then(r=>r.ok).catch(()=>false);
  if(ok)break;
  assert.ok(i<44&&proc.exitCode===null,"compiled local Worker did not start");await Bun.sleep(500);
 }
 await check("success",false,"results",["votes","bills"]);
 await check("success",true,"results",["votes","bills"]);
 await check("empty",true,"empty",["votes"]);
 await check("vote-error",true,"unavailable",["votes"]);
 await check("bill-error",true,"unavailable",["votes","bills"]);
 await check("null",true,"unavailable",["votes"]);
 await check("bill-null",true,"unavailable",["votes","bills"]);
 await check("vote-late",true,"unavailable",["votes"]);
 await check("shared",true,"unavailable",["votes","bills"]);
}finally{
 await browser.close();proc.kill();await proc.exited;fixture.stop(true);
}
console.log("Committee vote history: exact valid records and one shared deadline, with zero replay.");
