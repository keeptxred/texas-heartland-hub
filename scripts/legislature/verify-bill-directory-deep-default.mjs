import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const upstream="http://127.0.0.1:4186", worker="http://127.0.0.1:4185", key="sb_publishable_bills_local_fixture";
const edge={"x-forwarded-host":"keeptxred.com","x-forwarded-proto":"https"};
for (const name of ["SUPABASE_URL","VITE_SUPABASE_URL"]) assert.equal(process.env[name],upstream);
for (const name of ["SUPABASE_PUBLISHABLE_KEY","VITE_SUPABASE_PUBLISHABLE_KEY"]) assert.equal(process.env[name],key);
let mode="",seen=[];
const statusOnly=()=>mode.startsWith("status-");
const otherFilter=()=>mode==="other-healthy";
const defaultFirst=()=>mode==="page1"||mode.startsWith("page1-");
const chamberOnly=()=>mode.startsWith("chamber-");
const scenario=()=>statusOnly()?mode.slice("status-".length):chamberOnly()?mode.slice("chamber-".length):otherFilter()?"healthy":mode.startsWith("page1-")?mode.slice("page1-".length):mode;
const deepOffset=()=>chamberOnly()?7056:statusOnly()||otherFilter()?6912:10632;
const total=()=>deepOffset()+24;
const shallow=()=>defaultFirst()||scenario()==="page1";
const bills=Array.from({length:24},(_,i)=>({id:"default-fixture-"+i,legislature_number:89,session_code:"R",bill_type:"hb",bill_number:i+1001,bill_identifier:"HB "+(i+1001),chamber:"house",caption:"Deep default fixture row "+i,current_status_code:"filed",current_status_label:"Filed",last_action_date:"2026-01-01",last_synced_at:"2026-01-01T07:00:00Z",became_law:false}));
const json=(body,options)=>Response.json(body,options);
const fixture=Bun.serve({hostname:"127.0.0.1",port:4186,idleTimeout:25,async fetch(req){
  const u=new URL(req.url), q=u.searchParams;
  if(req.headers.get("apikey")!==key||req.headers.has("authorization"))return json({message:"Fixture authentication refused"},{status:403});
  if(req.method==="POST"&&u.pathname==="/rest/v1/rpc/list_active_bill_filter_options"&&!u.search){
    seen.push("facet");
    if(scenario()==="facet500")return json({code:"57014",message:"statement timeout"},{status:500});
    if(shallow())return json([{legislature_number:89,session_code:"R",bill_type:"hb",chamber:"house"}]);
    return json([{legislature_number:89,session_code:"R",bill_type:"hb",chamber:"house"}]);
  }
  if(req.method==="GET"&&u.pathname==="/rest/v1/bills"){
    const exact=q.get("is_active")==="eq.true"&&q.get("bill_type")==="in.(hb,sb)"&&q.get("current_status_code")===(statusOnly()||otherFilter()?"in.(filed,introduced,received-by-secretary-of-senate)":null)&&q.get("chamber")===(otherFilter()||chamberOnly()?"eq.house":null)&&q.get("order")==="last_action_date.desc.nullslast,id.asc"&&req.headers.get("prefer")?.includes("count=exact");
    if(exact&&q.get("offset")===String(deepOffset())&&q.get("limit")==="24"&&q.get("select")==="id"){
      seen.push("id-start");
      await Bun.sleep(150);
      seen.push("id-finish");
      if(scenario()==="required500")return json({code:"57014",message:"statement timeout"},{status:500});
      if(scenario()==="out-of-range")return json({code:"PGRST103",message:"Requested range not satisfiable"},{status:416});
      return json(bills.map(row=>({id:row.id})),{status:206,headers:{"content-range":`${deepOffset()}-${total()-1}/${total()}`}});
    }
    if(exact&&q.get("offset")==="0"&&q.get("limit")==="1"&&q.get("select")==="id"&&scenario()==="out-of-range"){
      seen.push("count");return json([{id:bills[0].id}],{status:206,headers:{"content-range":`0-0/${deepOffset()}`}});
    }
    if(exact&&q.get("offset")==="0"&&q.get("limit")==="24"&&q.get("select")?.includes("bill_identifier")&&shallow()){
      seen.push("first-start");await Bun.sleep(350);seen.push("first-finish");
      if(scenario()==="required500")return json({code:"57014",message:"statement timeout"},{status:500});
      if(scenario()==="null-count")return json(bills,{status:206,headers:{"content-range":"0-23/*"}});
      if(scenario()==="partial")return json(bills.slice(0,1),{status:206,headers:{"content-range":"0-0/27"}});
      if(scenario()==="zero")return json([],{status:200,headers:{"content-range":"*/0"}});
      return json(bills,{status:206,headers:{"content-range":"0-23/27"}});
    }
    if(q.get("id")==="in.("+bills.map(row=>row.id).join(",")+")"&&q.get("select")?.includes("bill_identifier")){
      seen.push("hydrate-start");await Bun.sleep(150);seen.push("hydrate-finish");
      if(scenario()==="hydrate500")return json({code:"57014",message:"statement timeout"},{status:500});
      return json([...bills].reverse());
    }
  }
  return json({message:"Fixture denied unmodeled request"},{status:403});
}});
const browser=await chromium.launch();
try{
  for(mode of ["required500","hydrate500","out-of-range","healthy","facet500","page1","page1-required500","page1-facet500","page1-null-count","page1-partial","page1-zero","status-required500","status-hydrate500","status-out-of-range","status-healthy","status-facet500","status-page1","other-healthy","chamber-required500","chamber-hydrate500","chamber-out-of-range","chamber-healthy","chamber-facet500","chamber-page1"]){
    seen=[];
    const proc=Bun.spawn(["bunx","wrangler","dev","--config","dist/server/wrangler.json","--local","--ip","127.0.0.1","--port","4185","--compatibility-date","2026-08-11","--var","SUPABASE_URL:"+upstream,"--var","SUPABASE_PUBLISHABLE_KEY:"+key],{stdout:"inherit",stderr:"inherit"});
    const ctx=await browser.newContext({serviceWorkers:"block",timezoneId:"America/Los_Angeles",locale:"fr-FR"});
    try{
      for(let i=0;i<45;i++){
        const ok=await fetch(worker+"/editorial-standards",{headers:edge,signal:AbortSignal.timeout(1100)}).then(r=>r.ok).catch(()=>false);
        if(ok)break;
        assert.ok(i<44&&proc.exitCode===null,"compiled local Worker did not start");await Bun.sleep(500);
      }
      await ctx.route("**/*",r=>new URL(r.request().url()).origin===worker?r.continue({headers:{...r.request().headers(),...edge}}):r.abort());
      const page=await ctx.newPage();
      const path=otherFilter()?"/bills?page=289&status=filed&chamber=house":chamberOnly()?(shallow()?"/bills?chamber=house":"/bills?page=295&chamber=house"):statusOnly()?(shallow()?"/bills?status=filed":"/bills?page=289&status=filed"):(shallow()?"/bills":"/bills?page=444");
      const res=await fetch(worker+path,{headers:{...edge,"cache-control":"no-cache"},signal:AbortSignal.timeout(17_000)});
      const html=await res.text();
      if(["required500","hydrate500","null-count","partial"].includes(scenario())){
        assert.ok(res.status>=500&&res.status<600,mode);assert.ok(html.includes("Texas bills are temporarily unavailable"));assert.ok(!html.includes("Deep default fixture row"));
        const expect=defaultFirst()?["first-start","first-finish"]:scenario()==="required500"?["id-start","id-finish"]:["id-start","id-finish","hydrate-start","hydrate-finish"];
        assert.deepEqual(seen,expect,mode+" must not start optional facets or replay");
      }else if(scenario()==="out-of-range"){
        assert.equal(res.status,404);assert.deepEqual(seen,["id-start","id-finish","count"]);
      }else if(scenario()==="zero"){
        assert.equal(res.status,200,mode);assert.ok(!html.includes("Deep default fixture row"));
        assert.deepEqual(seen,["first-start","first-finish","facet"],"valid zero remains honest and allows optional facets");
      }else{
        assert.equal(res.status,200,mode);
        const results=await page.evaluate(({markup,filtered})=>{
          const doc=new DOMParser().parseFromString(markup,"text/html");
          const headings=[...doc.querySelectorAll("main h2")].filter(n=>n.textContent.trim()===(filtered?"Matching Texas bills":"Recently updated Texas bills"));
          const rows=[...doc.querySelectorAll("main p,main h3,main h4")].map(n=>n.textContent.trim()).filter(x=>/^Deep default fixture row [0-9]+$/.test(x));
          return {count:headings.length===1?headings[0].nextElementSibling?.textContent.trim():null,rows};
        },{markup:html,filtered:statusOnly()||otherFilter()||chamberOnly()});
        assert.equal(results.count,shallow()?"27 bills":total().toLocaleString("en-US")+" bills");
        assert.deepEqual(results.rows,bills.map(row=>row.caption));
        if(defaultFirst()){
          assert.deepEqual(seen,["first-start","first-finish","facet"],"canonical cold required first, then optional facets");
        }else if(shallow()){
          assert.deepEqual([...seen].sort(),["facet","first-finish","first-start"].sort());
          assert.ok(seen.indexOf("facet")<seen.indexOf("first-finish"),"other shallow retains overlapping retrieval");
        }else if(otherFilter()){
          assert.deepEqual([...seen].sort(),["id-start","id-finish","hydrate-start","hydrate-finish","facet"].sort());
          assert.ok(seen.indexOf("facet")<seen.indexOf("hydrate-finish"),"other filtered deep retrieval retains overlap");
        }else assert.deepEqual(seen,["id-start","id-finish","hydrate-start","hydrate-finish","facet"],"deep selected cohort facets start only after exact hydration");
      }
      if(mode==="page1"){
        const expectedSync="Synced 1/1/2026 (CT)";
        const expectedAction="Last official action 1/1/2026";
        const raw=await page.evaluate(markup=>{
          const doc=new DOMParser().parseFromString(markup,"text/html");
          return [...doc.querySelectorAll('main span[title="Last record synchronization"]')].map(x=>[x.textContent.trim(),x.nextElementSibling?.textContent.trim()]);
        },html);
        assert.equal(raw.length,24);assert.ok(raw.every(([sync,action])=>sync===expectedSync&&action===expectedAction),"SSR dates use explicit CT sync and civil official date");
        const hydrationErrors=[];
        page.on("pageerror",err=>hydrationErrors.push(err.message));
        page.on("console",msg=>{if(msg.type()==="error"&&/hydration|Minified React error #418/i.test(msg.text()))hydrationErrors.push(msg.text());});
        const browserResponse=await page.goto(worker+path,{waitUntil:"networkidle"});
        assert.equal(browserResponse.status(),200);
        const hydrated=await page.locator('main span[title="Last record synchronization"]').evaluateAll(rows=>rows.map(x=>[x.textContent.trim(),x.nextElementSibling?.textContent.trim()]));
        assert.deepEqual(hydrated,raw,"SSR and hydrated dates must agree under different browser time zone/locale");
        assert.deepEqual(hydrationErrors,[],"no actual browser hydration error");
        console.log("PASS canonical first-page actual cross-time-zone hydration");
      }
      console.log("PASS compiled deep default order:",mode,seen.join(","));
    }finally{await ctx.close();proc.kill();await proc.exited;await Bun.sleep(500);}
  }
}finally{await browser.close();fixture.stop(true);}
