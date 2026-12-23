import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const upstream="http://127.0.0.1:4186", worker="http://127.0.0.1:4185", key="sb_publishable_bills_local_fixture";
const edge={"x-forwarded-host":"keeptxred.com","x-forwarded-proto":"https"};
for (const name of ["SUPABASE_URL","VITE_SUPABASE_URL"]) assert.equal(process.env[name],upstream);
for (const name of ["SUPABASE_PUBLISHABLE_KEY","VITE_SUPABASE_PUBLISHABLE_KEY"]) assert.equal(process.env[name],key);
let mode="",seen=[];
const bills=Array.from({length:24},(_,i)=>({id:"default-fixture-"+i,legislature_number:89,session_code:"R",bill_type:"hb",bill_number:i+1001,bill_identifier:"HB "+(i+1001),chamber:"house",caption:"Deep default fixture row "+i,current_status_code:"filed",current_status_label:"Filed",last_action_date:"2026-01-01",became_law:false}));
const json=(body,options)=>Response.json(body,options);
const fixture=Bun.serve({hostname:"127.0.0.1",port:4186,idleTimeout:25,async fetch(req){
  const u=new URL(req.url), q=u.searchParams;
  if(req.headers.get("apikey")!==key||req.headers.has("authorization"))return json({message:"Fixture authentication refused"},{status:403});
  if(req.method==="POST"&&u.pathname==="/rest/v1/rpc/list_active_bill_filter_options"&&!u.search){
    seen.push("facet");
    if(mode==="page1")return json([{legislature_number:89,session_code:"R",bill_type:"hb",chamber:"house"}]);
    if(mode==="facet500")return json({code:"57014",message:"statement timeout"},{status:500});
    return json([{legislature_number:89,session_code:"R",bill_type:"hb",chamber:"house"}]);
  }
  if(req.method==="GET"&&u.pathname==="/rest/v1/bills"){
    const exact=q.get("is_active")==="eq.true"&&q.get("bill_type")==="in.(hb,sb)"&&q.get("current_status_code")===null&&q.get("chamber")===null&&q.get("order")==="last_action_date.desc.nullslast,id.asc"&&req.headers.get("prefer")?.includes("count=exact");
    if(exact&&q.get("offset")==="10632"&&q.get("limit")==="24"&&q.get("select")==="id"){
      seen.push("id-start");
      await Bun.sleep(150);
      seen.push("id-finish");
      if(mode==="required500")return json({code:"57014",message:"statement timeout"},{status:500});
      if(mode==="out-of-range")return json({code:"PGRST103",message:"Requested range not satisfiable"},{status:416});
      return json(bills.map(row=>({id:row.id})),{status:206,headers:{"content-range":"10632-10655/10656"}});
    }
    if(exact&&q.get("offset")==="0"&&q.get("limit")==="1"&&q.get("select")==="id"&&mode==="out-of-range"){
      seen.push("count");return json([{id:bills[0].id}],{status:206,headers:{"content-range":"0-0/10632"}});
    }
    if(exact&&q.get("offset")==="0"&&q.get("limit")==="24"&&q.get("select")?.includes("bill_identifier")&&mode==="page1"){
      seen.push("first-start");await Bun.sleep(350);seen.push("first-finish");
      return json(bills,{status:206,headers:{"content-range":"0-23/27"}});
    }
    if(q.get("id")==="in.("+bills.map(row=>row.id).join(",")+")"&&q.get("select")?.includes("bill_identifier")){
      seen.push("hydrate-start");await Bun.sleep(150);seen.push("hydrate-finish");
      if(mode==="hydrate500")return json({code:"57014",message:"statement timeout"},{status:500});
      return json([...bills].reverse());
    }
  }
  return json({message:"Fixture denied unmodeled request"},{status:403});
}});
const browser=await chromium.launch();
try{
  for(mode of ["required500","hydrate500","out-of-range","healthy","facet500","page1"]){
    seen=[];
    const proc=Bun.spawn(["bunx","wrangler","dev","--config","dist/server/wrangler.json","--local","--ip","127.0.0.1","--port","4185","--compatibility-date","2026-08-11","--var","SUPABASE_URL:"+upstream,"--var","SUPABASE_PUBLISHABLE_KEY:"+key],{stdout:"inherit",stderr:"inherit"});
    const ctx=await browser.newContext({serviceWorkers:"block"});
    try{
      for(let i=0;i<45;i++){
        const ok=await fetch(worker+"/editorial-standards",{headers:edge,signal:AbortSignal.timeout(1100)}).then(r=>r.ok).catch(()=>false);
        if(ok)break;
        assert.ok(i<44&&proc.exitCode===null,"compiled local Worker did not start");await Bun.sleep(500);
      }
      await ctx.route("**/*",r=>new URL(r.request().url()).origin===worker?r.continue({headers:{...r.request().headers(),...edge}}):r.abort());
      const page=await ctx.newPage();
      const res=await fetch(worker+(mode==="page1"?"/bills":"/bills?page=444"),{headers:{...edge,"cache-control":"no-cache"},signal:AbortSignal.timeout(17_000)});
      const html=await res.text();
      if(mode==="required500"||mode==="hydrate500"){
        assert.ok(res.status>=500&&res.status<600,mode);assert.ok(html.includes("Texas bills are temporarily unavailable"));assert.ok(!html.includes("Deep default fixture row"));
        const expect=mode==="required500"?["id-start","id-finish"]:["id-start","id-finish","hydrate-start","hydrate-finish"];
        assert.deepEqual(seen,expect,mode+" must not start optional facets or replay");
      }else if(mode==="out-of-range"){
        assert.equal(res.status,404);assert.deepEqual(seen,["id-start","id-finish","count"]);
      }else{
        assert.equal(res.status,200,mode);
        const results=await page.evaluate(markup=>{
          const doc=new DOMParser().parseFromString(markup,"text/html");
          const headings=[...doc.querySelectorAll("main h2")].filter(n=>n.textContent.trim()==="Recently updated Texas bills");
          const rows=[...doc.querySelectorAll("main p,main h3,main h4")].map(n=>n.textContent.trim()).filter(x=>/^Deep default fixture row [0-9]+$/.test(x));
          return {count:headings.length===1?headings[0].nextElementSibling?.textContent.trim():null,rows};
        },html);
        assert.equal(results.count,mode==="page1"?"27 bills":"10,656 bills");
        assert.deepEqual(results.rows,bills.map(row=>row.caption));
        if(mode==="page1"){
          assert.deepEqual([...seen].sort(),["facet","first-finish","first-start"].sort());
          assert.ok(seen.indexOf("facet")<seen.indexOf("first-finish"),"shallow retains overlapping retrieval");
        }else assert.deepEqual(seen,["id-start","id-finish","hydrate-start","hydrate-finish","facet"],"deep facets start only after exact hydration");
      }
      console.log("PASS compiled deep default order:",mode,seen.join(","));
    }finally{await ctx.close();proc.kill();await proc.exited;await Bun.sleep(500);}
  }
}finally{await browser.close();fixture.stop(true);}
