import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { districtCommitteePresentation, districtMemberContext } from "../../src/lib/state-districts.ts";


// Exercise actual presentation helper with all current known placeholders,
// still-valid committee roles, mixed records, and absent committee data.
const sourceBio="First elected in 2007. Currently serves as chairman of a Committee. Represents East Texas.";
for(const sentinel of ["No committee assignments to display at this time.","No current committee assignment is published by the Texas Senate.","No current committee assignment is published by the Texas Senate as of December 8, 2026.","No current committee assignment is published by the Texas House."]){
  assert.deepEqual(districtCommitteePresentation({committees:[sentinel],biography:sourceBio}),{committees:[],biography:"First elected in 2007. Represents East Texas."});
}
for(const list of [["Higher Education","Public Health"],["Committee on Finance — Chair"],["No committee assignments to display at this time.","Transportation — Chair"]]){
  assert.deepEqual(districtCommitteePresentation({committees:list,biography:sourceBio}),{committees:list.filter(x=>!x.startsWith("No committee")),biography:sourceBio});
}
for(const biography of ["First elected in 2007.","","No inference of current committee membership."]){
  assert.deepEqual(districtCommitteePresentation({committees:[],biography}),{committees:[],biography:biography.includes("committee")?"":biography});
}


const examples=[
 {currentMember:"Joanne Shofner",currentMemberSlug:"joanne-shofner",chamber:"house",district:11,biography:"Nacogdoches, Newton, Panola, Rusk, Shelby, and Sabine Counties",electionHistory:[{year:"2025",result:"Began service in the Texas House."}],sources:[{label:"Official Texas House biography",url:"https://house.texas.gov/members/4755/biography"}]},
 {currentMember:"Robert Nichols",currentMemberSlug:"robert-nichols",chamber:"senate",district:3,biography:"represents 18 counties including the greater part of East and Southeast Texas",electionHistory:[{year:"2007",result:"Began service in the Texas Senate."}],sources:[{label:"Official Texas Senate member page and biography",url:"https://senate.texas.gov/member.php?d=3"}]},
];
for(const good of examples){
 assert.ok(districtMemberContext(good).coverage&&districtMemberContext(good).service&&districtMemberContext(good).biographyUrl);
 for(const bad of [{...good,biography:"New source text"}, {...good,currentMemberSlug:"new-member"}, {...good,currentMember:"Different member"}, {...good,district:99}, {...good,sources:[]}, {...good,sources:[{...good.sources[0],url:"https://not-official.example/bio"}]}, {...good,sources:[{...good.sources[0],url:good.sources[0].url.replace("https:","http:")}]}])assert.equal(districtMemberContext(bad).coverage,null);
 assert.equal(districtMemberContext({...good,electionHistory:[{year:"2025–2027",result:"Serving during the 89th Texas Legislature."}]}).service,null);
 assert.equal(districtMemberContext({...good,sources:[{...good.sources[0],url:"https://house.texas.gov.evil.example"}]}).biographyUrl,null);
}

const upstream = "http://127.0.0.1:4186";
const worker = "http://127.0.0.1:4185";
const key = "sb_publishable_bills_local_fixture";
const edge = {"x-forwarded-host":"keeptxred.com","x-forwarded-proto":"https"};
for (const name of ["SUPABASE_URL","VITE_SUPABASE_URL"]) assert.equal(process.env[name],upstream);
for (const name of ["SUPABASE_PUBLISHABLE_KEY","VITE_SUPABASE_PUBLISHABLE_KEY"]) assert.equal(process.env[name],key);

// Build's generated TanStack tree must have a separate index child and a
// detail child under the Outlet-only parent. Never rely on source naming alone.
const tree = readFileSync("src/routeTree.gen.ts","utf8");
assert.ok(tree.includes("from './routes/districts.index'"));
assert.ok(tree.includes("from './routes/districts.$districtSlug'"));
for (const route of ["DistrictsIndexRoute","DistrictsDistrictSlugRoute"]) {
  const definition = tree.match(new RegExp("const "+route+"\\s*=\\s*[\\s\\S]*?\\.update\\(\\{([\\s\\S]*?)\\} as any\\)"))?.[1] || "";
  assert.ok(definition.includes("getParentRoute: () => DistrictsRoute"), route+" must be under districts layout");
}

const cases = [
  { path:"/districts/texas-house-11", title:"Texas House District 11", slot:"house", sponsor:"joanne-shofner", member:"Joanne Shofner", type:"hb", number:1001, plan:"PLANH2316", election:"/elections/districts/texas-house-district-11" },
  { path:"/districts/texas-senate-3", title:"Texas Senate District 3", slot:"senate", sponsor:"robert-nichols", member:"Robert Nichols", type:"sb", number:1002, plan:"PLANS2168", election:"/elections/districts/texas-senate-district-3" },
];
const seen = [];
const fixture = Bun.serve({hostname:"127.0.0.1",port:4186,idleTimeout:25,fetch(req){
  const url = new URL(req.url), q = url.searchParams;
  if(req.headers.get("apikey") !== key || req.headers.has("authorization")) return Response.json({message:"Fixture authentication refused"},{status:403});
  if(req.method==="GET" && url.pathname==="/rest/v1/bill_sponsors" && q.get("order")==="date_added.desc" && q.get("limit")==="100"){
    const seat = cases.find(c=>q.get("sponsor_slug")?.startsWith("in.(") && q.get("sponsor_slug").includes(c.sponsor));
    if (seat) {
      seen.push("sponsor-"+seat.slot);
      return Response.json([{id:"fixture-sponsor-"+seat.slot,bill_id:"fixture-bill-"+seat.slot,sponsor_name:"District fixture",sponsor_slug:seat.sponsor,chamber:seat.slot}]);
    }
  }
  if(req.method==="GET" && url.pathname==="/rest/v1/bills"){
    const seat = cases.find(c=>q.get("id")==="in.(fixture-bill-"+c.slot+")");
    if(seat){seen.push("bill-"+seat.slot);return Response.json([{
      id:"fixture-bill-"+seat.slot,legislature_number:89,session_code:"R",bill_type:seat.type,bill_number:seat.number,
      bill_identifier:seat.type.toUpperCase()+" "+seat.number,caption:"District fixture bill "+seat.slot,
      current_status_label:"Filed",last_action_date:"2026-01-01",became_law:false,
    }]);}
  }
  return Response.json({message:"Fixture denied unmodeled request"},{status:403});
}});
const browser = await chromium.launch();
const proc = Bun.spawn(["bunx","wrangler","dev","--config","dist/server/wrangler.json","--local","--ip","127.0.0.1","--port","4185","--compatibility-date","2026-08-11","--var","SUPABASE_URL:"+upstream,"--var","SUPABASE_PUBLISHABLE_KEY:"+key],{stdout:"inherit",stderr:"inherit"});
async function newContext(javaScriptEnabled) {
  const ctx=await browser.newContext({javaScriptEnabled,serviceWorkers:"block",viewport:{width:390,height:844}});
  await ctx.route("**/*",r=>new URL(r.request().url()).origin===worker?r.continue({headers:{...r.request().headers(),...edge}}):r.abort());
  return ctx;
}
async function facts(page) {
  return page.evaluate(() => ({
    title:document.title,
    h1:[...document.querySelectorAll("main h1")].map(x=>x.textContent.trim()),
    mainCount:document.querySelectorAll("main").length,
    mainId:document.querySelector("main")?.id,
    canonical:[...document.head.querySelectorAll('link[rel="canonical"]')].map(x=>x.href),
    robots:[...document.head.querySelectorAll('meta[name="robots"]')].map(x=>x.content),
    graphs:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)),
    text:document.querySelector("main")?.innerText,
    links:[...document.querySelectorAll("main a[href]")].map(x=>x.getAttribute("href")),
  }));
}
async function directory(page) {
  assert.equal((await page.goto(worker+"/districts",{waitUntil:"domcontentloaded"})).status(),200);
  assert.equal(page.url(),worker+"/districts","directory must retain its existing URL");
  const f=await facts(page);
  assert.deepEqual(f.h1,["Texas Legislative Districts"]);assert.match(f.title,/Texas Legislative Districts/);
  assert.equal(f.mainCount,1);assert.equal(f.mainId,"main-content");
  assert.deepEqual(f.canonical,["https://keeptxred.com/districts"]);
  assert.equal(f.robots.length,1);assert.match(f.robots[0],/^index,follow/);
  assert.equal(new Set(f.links.filter(x=>/^\/districts\/texas-(house|senate)-[0-9]+$/.test(x))).size,181);
  for (const c of cases) assert.ok(f.links.includes(c.path));
  assert.equal(f.graphs.filter(x=>x["@type"]==="ItemList"&&x.numberOfItems===181).length,1);
  assert.equal(f.graphs.filter(x=>x["@type"]==="CollectionPage"&&x.url==="https://keeptxred.com/districts").length,1);
  return f;
}
async function detail(page,c,fromDirectory=false) {
  if(fromDirectory) {
    await page.locator('main a[href="'+c.path+'"]').click();
    await page.waitForURL(worker+c.path);
  } else {
    assert.equal((await page.goto(worker+c.path,{waitUntil:"domcontentloaded"})).status(),200);
  }
  await page.getByRole("heading",{level:1,name:c.title,exact:true}).waitFor();
  assert.equal(page.url(),worker+c.path,"detail must retain its existing URL");
  const f=await facts(page);
  assert.deepEqual(f.h1,[c.title]);assert.ok(f.title.includes(c.title));assert.equal(f.mainCount,1);assert.equal(f.mainId,"main-content");
  assert.deepEqual(f.canonical,["https://keeptxred.com"+c.path]);
  assert.equal(f.robots.length,1);assert.match(f.robots[0],/^index,follow/);
  // innerText reflects CSS text-transform: the visible kicker is uppercase.
  // Check the actual authored text and visibility, not the presentation case.
  const kicker=page.locator("main header p").filter({hasText:/^Permanent district authority page$/});
  assert.equal(await kicker.count(),1,c.path+" missing or duplicated detail kicker");
  assert.equal(await kicker.isVisible(),true,c.path+" detail kicker is not visible");
  assert.equal((await kicker.textContent()).trim(),"Permanent district authority page");
  assert.equal((await kicker.innerText()).trim().toUpperCase(),"PERMANENT DISTRICT AUTHORITY PAGE");
  for(const text of [c.member,c.plan,"District fixture bill "+c.slot,"Primary and authority sources","not currently published"])assert.ok(f.text.includes(text),c.path+" missing "+text);
  assert.ok(!f.text.includes("Permanent district identities that stay put"),"detail cannot be the list body");
  if(c.slot==="house"){
    for(const committee of ["Higher Education","Public Health"])assert.ok(f.text.includes(committee),c.path+" missing an actually published committee");
  }else{
    assert.ok(f.text.includes("Current committee assignments are not confirmed in this district record.")&&f.text.includes("This does not mean the officeholder has no assignments."),c.path+" must disclose source gap");
    assert.ok(f.text.includes("The current member's recorded Senate service began in 2007.")&&f.text.includes("18-county constituency in East and Southeast Texas"),c.path+" must preserve individually verified facts in original neutral wording");
    assert.ok(!f.text.includes("No committee assignments to display at this time.")&&!f.text.includes("currently serves as Chairman of the Senate Transportation Committee"),c.path+" must not imply absence or present old biography role as confirmed current");
    assert.equal(await page.getByRole("link",{name:"Check the official member page for the latest information.",exact:true}).getAttribute("href"),"https://senate.texas.gov/member.php?d=3");
  }
  assert.ok(f.links.includes("/districts") && f.links.includes("/representatives/"+c.sponsor) && f.links.includes("/county-elections"));
  assert.equal(await page.locator("main img").count(),0,c.path+" must not embed an unverified official photograph");
  if(c.slot==="house"){
    assert.ok(f.text.includes("The current member's recorded House service began in 2025.")&&f.text.includes("six counties served: Nacogdoches, Newton, Panola, Rusk, Shelby and Sabine"),c.path+" original source-backed district context missing");
    assert.ok(!f.text.includes("deeply held values of faith, family, freedom, and service"),c.path+" copied promotional biography leaked");
    assert.equal(await page.getByRole("link",{name:"Official biography →",exact:true}).getAttribute("href"),"https://house.texas.gov/members/4755/biography");
  }else{
    assert.equal(await page.getByRole("link",{name:"Official member page and biography →",exact:true}).getAttribute("href"),"https://senate.texas.gov/member.php?d=3");
  }
  assert.ok(!f.links.some(x=>{ const u=new URL(x,"https://keeptxred.com");return /^(?:www\.)?keeptxred\.com$/.test(u.hostname)&&/^\/elections(?:\/|$)/.test(u.pathname); }),"retired cycle link leaked");
  assert.equal(f.graphs.filter(x=>x["@type"]==="ItemList"||x["@type"]==="CollectionPage").length,0,"parent directory schema leaked");
  const nodes=f.graphs.flatMap(x=>x["@graph"]||[]);
  assert.equal(nodes.filter(x=>x["@id"]==="https://keeptxred.com"+c.path+"#district"&&x["@type"]==="AdministrativeArea").length,1);
  assert.equal(nodes.filter(x=>x["@id"]==="https://keeptxred.com"+c.path+"#webpage").length,1);
  assert.equal(nodes.filter(x=>x["@type"]==="BreadcrumbList"&&x.itemListElement?.at(-1)?.item==="https://keeptxred.com"+c.path).length,1);
  return f;
}
try{
  for(let i=0;i<45;i++){
    const ok=await fetch(worker+"/editorial-standards",{headers:edge,signal:AbortSignal.timeout(1100)}).then(r=>r.ok).catch(()=>false);
    if(ok)break;
    assert.ok(i<44&&proc.exitCode===null,"compiled local Worker did not start");await Bun.sleep(500);
  }
  const raw=await newContext(false), client=await newContext(true);
  try {
    const ssr=await raw.newPage(), hydrated=await client.newPage();
    // GSC reports these two deliberately retired lifestyle topics as 404s.
    // Retain real 404, helpful error page and noindex; remove root index conflict.
    for (const path of ["/texas-business/real-estate","/texas-business/relocations"]) {
      for (const page of [ssr, hydrated]) {
        const response = await page.goto(worker+path, {waitUntil:"domcontentloaded"});
        assert.equal(response.status(),404,path+" must remain a genuine 404");
        assert.equal((await response.allHeaders())["x-robots-tag"],"noindex, follow");
        await page.getByRole("heading",{level:1,name:"That page moved or no longer exists.",exact:true}).waitFor();
        const f=await facts(page);
        assert.deepEqual(f.robots,["noindex,follow"],path+" must not emit conflicting index directive");
        assert.deepEqual(f.canonical,[],path+" must not claim a canonical for a retired route");
      }
    }
    await directory(ssr);await directory(hydrated);
    for(const c of cases){
      const a=await detail(ssr,c);
      const b=await detail(hydrated,c,true);
      assert.deepEqual(b.canonical,a.canonical);assert.deepEqual(b.h1,a.h1);
      assert.deepEqual(b.graphs,a.graphs,c.path+" stable schema after client load");
      await hydrated.locator('nav[aria-label="Breadcrumb"] a[href="/districts"]').click();
      await hydrated.waitForURL(worker+"/districts");
      await hydrated.getByRole("heading",{level:1,name:"Texas Legislative Districts",exact:true}).waitFor();
      assert.equal(new Set((await facts(hydrated)).links.filter(x=>/^\/districts\/texas-(house|senate)-[0-9]+$/.test(x))).size,181);
      const retired=await fetch(worker+c.election,{headers:edge});
      assert.equal(retired.status,404);assert.equal(retired.headers.get("x-robots-tag"),"noindex, nofollow");
      assert.match(await retired.text(),/temporarily unavailable between election cycles/i);
      assert.ok(seen.includes("sponsor-"+c.slot)&&seen.includes("bill-"+c.slot),"actual detail loader used fake data");
    }
    const outcomeLedger=JSON.parse(readFileSync("scripts/authority/representative-reviewed-outcomes-ledger.json","utf8")).routes;
    async function exactOutcomeRows(page,slug){
      const expected=outcomeLedger.find(x=>x.slug===slug);assert.ok(expected);
      const rows=page.locator("#activity ol li[data-research-bill]");assert.equal(await rows.count(),expected.recordCount);
      const observed=await rows.evaluateAll(nodes=>nodes.map(n=>({bill:n.querySelector("strong")?.textContent,role:n.dataset.researchRole,session:n.dataset.researchSession,date:n.dataset.researchLastAction,legislature:Number(n.dataset.researchLegislature),law:n.dataset.researchLaw==="true",status:n.querySelector("[data-research-status]")?.textContent,source:n.querySelector("a")?.getAttribute("href")})));
      assert.equal(observed.filter(r=>r.law).length,expected.becameLawCount);
      const hist=values=>Object.fromEntries([...new Set(values)].sort().map(value=>[value,values.filter(x=>x===value).length]));
      assert.deepEqual(hist(observed.map(r=>r.role)),expected.roles);
      const hd131Old={"HR 1322":"Reported enrolled: Jun 1 2025 8:55PM","HR 1323":"Reported enrolled: Jun 1 2025 6:34PM","HR 1347":"Reported enrolled: Jun 1 2025 6:33PM","HR 1488":"Reported enrolled: Jun 3 2025 10:00AM"};
      assert.deepEqual(hist(observed.map(r=>slug==="alma-allen"&&r.session==="R"&&r.role==="author"&&r.law===false&&r.status==="Adopted (House resolution; not a law)"&&Object.hasOwn(hd131Old,r.bill)?hd131Old[r.bill]:r.status)),expected.afterOutcome);
      for(const e of expected.affected){
        const matching=observed.filter(r=>r.bill===e.bill&&r.role===e.role&&r.session===e.session&&r.date===e.lastActionDate&&r.legislature===e.legislature&&r.law===e.becameLaw&&r.source===e.source);
        assert.equal(matching.length,1);assert.equal(matching[0].status,e.expected);
      }
    }
    const houseRights=JSON.parse(readFileSync("scripts/authority/representative-house-portrait-ledger.json","utf8")).cohort;
    assert.equal(houseRights.length,146);
    // Exact rights assets also appeared in the representative
    // directory. Verify actual rendered cards and profiles, not data-only logic.
    for(const page of [ssr,hydrated]){
      assert.equal((await page.goto(worker+"/representatives",{waitUntil:"domcontentloaded"})).status(),200);
      assert.equal(await page.locator('main a[href="/representatives/joanne-shofner"]').count(),1);
      assert.equal(await page.locator('main a[href="/representatives/robert-nichols"]').count(),1);
      assert.equal(await page.locator('main img[src*="/4755.jpg"], main img[src*="/d03/img/headshot.jpg"], main img[src*="/3535.jpg"]').count(),0);
      assert.ok(await page.locator("main img").count()>0,"unrelated cards must not lose all portraits");
      assert.equal(await page.locator("main img").evaluateAll(nodes=>nodes.filter(n=>{const u=new URL(n.src);return ["house.texas.gov","www.house.texas.gov"].includes(u.hostname)&&new RegExp("^/images/members/[0-9]+[.]jpg$").test(u.pathname)}).length),0);
      // Measure the existing compiled directory layout before any profile navigation.
      // Keep the exact visible overflow owners in failed native logs for causal repair.
      const directoryLayout=[];
      for(const width of [1366,390,320]){
        await page.setViewportSize({width,height:844});
        const evidence=await page.evaluate(()=>{
          const w=innerWidth;
          const fringe=[...document.querySelectorAll("main *")].map(e=>({tag:e.tagName,cls:typeof e.className==="string"?e.className:"",rect:e.getBoundingClientRect(),scroll:e.scrollWidth,client:e.clientWidth,text:(e.textContent||"").trim().slice(0,70)})).filter(e=>e.rect.width&&e.rect.right>w+1).sort((a,b)=>b.rect.right-a.rect.right).slice(0,12).map(e=>({tag:e.tag,cls:e.cls,right:e.rect.right,width:e.rect.width,scroll:e.scroll,client:e.client,text:e.text}));
          const invalid=[...document.querySelectorAll("#representative-results dl")].filter(d=>!d.children.length||[...d.children].some(n=>n.tagName!=="DIV"||n.children.length!==2||n.children[0]?.tagName!=="DT"||n.children[1]?.tagName!=="DD")).length;
          const h=document.querySelector("main h1"),highlight=h?.querySelector("span"),box=highlight?.getBoundingClientRect();
          const glyph=highlight?document.createRange():null;if(glyph)glyph.selectNodeContents(highlight);
          const glyphRects=glyph?[...glyph.getClientRects()].map(r=>({left:r.left,right:r.right,width:r.width})):[];
          const links=[...document.querySelectorAll("#representative-results a[target=_blank]")].filter(a=>(a.textContent||"").trim().toLowerCase()==="official office →");
          return {width:w,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth,invalid,fringe,official:links.length,officialInsideList:links.filter(a=>a.closest("dl")).length,heading:h?.textContent?.replace(/\s+/g," ").trim(),highlight:highlight?.textContent,highlightRight:box?.right,highlightWidth:box?.width,highlightFont:highlight?parseFloat(getComputedStyle(highlight).fontSize):0,glyphRects,highlightOverflow:highlight?getComputedStyle(highlight).overflow:"",highlightEllipsis:highlight?getComputedStyle(highlight).textOverflow:""};
        });
        directoryLayout.push(evidence);
      }
      await page.setViewportSize({width:390,height:844});
      console.log("Exact representative directory native layout",JSON.stringify(directoryLayout));
      assert.ok(directoryLayout.every(x=>x.invalid===0&&x.official===222&&x.officialInsideList===0&&x.heading==="TEXAS REPRESENTATIVES"&&x.highlight==="REPRESENTATIVES"&&x.highlightRight<=x.width&&x.highlightWidth>0&&x.highlightFont>=30&&x.glyphRects.length>0&&x.glyphRects.every(r=>r.left>=0&&r.right<=x.width&&r.width>0)&&x.highlightOverflow==="visible"&&x.highlightEllipsis!=="ellipsis"&&x.scroll<=x.width&&x.body<=x.width),"Representative directory overflowing or invalid definition groups");
      const directoryFacts=await facts(page);
      assert.ok(!directoryFacts.links.includes("/representatives/giovanni-capriglione"),"historical member must not enter active directory");
      for(const row of houseRights){assert.equal(directoryFacts.links.filter(x=>x==="/representatives/"+row.slug).length,1);assert.ok(directoryFacts.links.includes(row.official));}
      for(const c of cases){
        const profile="/representatives/"+c.sponsor;
        assert.equal((await page.goto(worker+profile,{waitUntil:"domcontentloaded"})).status(),200);
        await page.getByRole("heading",{level:1,name:c.member,exact:true}).waitFor();
        const m=await facts(page);
        assert.deepEqual(m.h1,[c.member]);assert.equal(m.mainCount,1);
        assert.deepEqual(m.canonical,["https://keeptxred.com"+profile]);
        assert.equal(m.robots.length,1);assert.match(m.robots[0],/^index,follow/);
        assert.equal(await page.locator("main img").count(),0,profile+" must not embed held portrait");
        assert.ok(m.links.includes(c.path),"profile district backlink missing");
        assert.ok(m.text.includes(c.slot==="house"?"including Nacogdoches, Newton, Panola, Rusk, Shelby, and Sabine counties":"he has served since 2007, holds an industrial engineering degree from Lamar University"),profile+" original facts missing");
        const official=c.slot==="house"?"https://house.texas.gov/members/4755/biography":"https://senate.texas.gov/member.php?d=3";
        assert.equal(await page.getByRole("link",{name:"Read the official biography →",exact:true}).getAttribute("href"),official);
        const whole=m.text+JSON.stringify(m.graphs);
        assert.ok(!whole.includes("deeply held values of faith, family, freedom, and service")&&!whole.includes("No committee assignments to display at this time.")&&!whole.includes("currently serves as Chairman of the Senate Transportation Committee")&&!whole.includes("lists his roles on Transportation, Finance"),profile+" copied or unconfirmed content leaked");
        await exactOutcomeRows(page,c.sponsor);
        assert.equal(await page.locator("[data-historical-district-context]").count(),0,"active member must not receive historical district context");
        if(c.slot==="house") assert.ok(m.text.includes("Higher Education")&&m.text.includes("Public Health"));
        else assert.ok(m.text.includes("Current committee assignments are not confirmed in this profile.")&&m.text.includes("This does not mean the officeholder has no assignments."));
      }
    }
    // HD130 is now individually reviewed; the exact prior curated content stays reader-visible.
    const hd130=JSON.parse(readFileSync("scripts/authority/pending-hd130-staged-authority.json","utf8"));
    for(const page of [ssr,hydrated]){
      const profile="/representatives/tom-oliverson";
      assert.equal((await page.goto(worker+profile,{waitUntil:"domcontentloaded"})).status(),200);
      await page.getByRole("heading",{level:1,name:"Tom Oliverson",exact:true}).waitFor();
      const m=await facts(page);
      assert.deepEqual(m.h1,["Tom Oliverson"]);
      assert.deepEqual(m.canonical,["https://keeptxred.com"+profile]);
      assert.equal(m.robots.length,1);assert.match(m.robots[0],/^index,follow/);
      assert.equal(await page.locator("main img").count(),0);
      assert.ok(m.links.includes("/districts/texas-house-130"));
      for(const marker of hd130.textMarkers.map(x=>x==="This page is being reviewed for completeness and source verification."?"Source-backed historical Texas legislative research is available below.":x))assert.ok(m.text.replace(/\s+/g," ").includes(marker),marker);
      assert.ok(m.text.includes("Profile source review recorded December 26, 2026"));
      for(const url of [...hd130.sourceUrls,hd130.financeUrl])assert.ok(m.links.includes(url),url);
      const person=await page.locator('script[type="application/ld+json"]').evaluateAll(nodes=>nodes.flatMap(n=>{const j=JSON.parse(n.textContent);return j["@graph"]??[j]}).filter(n=>n["@type"]==="Person"));
      assert.equal(person.length,1);assert.deepEqual(person[0].sameAs,hd130.identityUrls);
      assert.equal(await page.locator('meta[name="description"]').getAttribute("content"),hd130.meta);
      const exact=await page.locator("#activity ol li[data-research-bill]").evaluateAll(nodes=>nodes.map(x=>({bill:x.querySelector("strong").textContent.trim(),key:x.dataset.researchBill,session:x.dataset.researchSession,role:x.dataset.researchRole,roleText:x.querySelector("[data-research-role-label]").textContent.trim(),date:x.dataset.researchLastAction,legislature:Number(x.dataset.researchLegislature),law:x.dataset.researchLaw==="true",status:x.querySelector("[data-research-status]").textContent.trim(),links:[...x.querySelectorAll("a[href]")].map(n=>n.getAttribute("href"))})));
      assert.deepEqual(exact,hd130.rows);
      assert.equal(await page.locator('#activity [data-research-review="matched"]').count(),1);
      assert.equal(await page.locator("#activity ol li").count(),32);
      for(const [bill,label] of [["SB 2595","House postponed; not enacted"],["SB 2703","House failed to pass to third reading; not enacted"],["HR 128","Adopted (House resolution; not a law)"]]){
        const row=page.locator("#activity ol li").filter({has:page.getByText(bill,{exact:true})});
        assert.equal(await row.count(),1);assert.ok((await row.innerText()).includes(label));
      }
      assert.ok(m.text.includes("Author or joint author")&&m.text.includes("Sponsor or joint sponsor in receiving chamber")&&m.text.includes("Second Called Session"));
      if(page===hydrated) {
        await page.locator('#activity[data-research-hydrated="true"]').waitFor();
        await page.locator('#activity input[type="search"]').fill("SB 2703");
        assert.equal(await page.locator("#activity ol li").count(),1);
        assert.match(await page.locator("#activity ol li").innerText(),/House failed to pass to third reading; not enacted/);
      }
    }
    // HD133 is now individually promoted; exact curated source, role, rights and status retain reader evidence.
    const hd133=JSON.parse(readFileSync("scripts/authority/pending-hd133-staged-authority.json","utf8"));
    for(const page of [ssr,hydrated]){
      const profile="/representatives/mano-deayala";
      assert.equal((await page.goto(worker+profile,{waitUntil:"domcontentloaded"})).status(),200);
      await page.getByRole("heading",{level:1,name:"Mano DeAyala",exact:true}).waitFor();
      const m=await facts(page);
      assert.deepEqual(m.h1,["Mano DeAyala"]);
      assert.deepEqual(m.canonical,["https://keeptxred.com"+profile]);
      assert.equal(m.robots.length,1);assert.match(m.robots[0],/^index,follow/);
      assert.equal(await page.locator("main img").count(),0);
      assert.ok(m.links.includes("/districts/texas-house-133"));
      for(const marker of hd133.textMarkers.map(x=>x==="This page is being reviewed for completeness and source verification."?"Source-backed historical Texas legislative research is available below.":x))assert.ok(m.text.replace(/\s+/g," ").includes(marker),marker);
      assert.ok(m.text.includes("Profile source review recorded December 26, 2026"));
      for(const url of [...hd133.sourceUrls,hd133.financeUrl])assert.ok(m.links.includes(url),url);
      const person=await page.locator('script[type="application/ld+json"]').evaluateAll(nodes=>nodes.flatMap(n=>{const j=JSON.parse(n.textContent);return j["@graph"]??[j]}).filter(n=>n["@type"]==="Person"));
      assert.equal(person.length,1);assert.deepEqual(person[0].sameAs,hd133.identityUrls);
      assert.deepEqual(person[0].alumniOf,[{"@type":"EducationalOrganization",name:"University of Texas at Austin"},{"@type":"EducationalOrganization",name:"Southern Methodist University"}]);
      assert.equal(await page.locator('meta[name="description"]').getAttribute("content"),hd133.meta);
      const exact=await page.locator("#activity ol li[data-research-bill]").evaluateAll(nodes=>nodes.map(x=>({bill:x.querySelector("strong").textContent.trim(),key:x.dataset.researchBill,session:x.dataset.researchSession,role:x.dataset.researchRole,roleText:x.querySelector("[data-research-role-label]").textContent.trim(),date:x.dataset.researchLastAction,legislature:Number(x.dataset.researchLegislature),law:x.dataset.researchLaw==="true",status:x.querySelector("[data-research-status]").textContent.trim(),links:[...x.querySelectorAll("a[href]")].map(n=>n.getAttribute("href"))})));
      assert.deepEqual(exact,hd133.rows);
      assert.equal(await page.locator('#activity [data-research-review="matched"]').count(),1);
      assert.equal(await page.locator("#activity ol li").count(),32);
      for(const [bill,label] of [["HB 265","Received by Senate; not enacted"],["HB 3","Senate meeting canceled; not enacted"],["SB 2","Conference committee stage; not enacted"],["SJR 1","Failed adoption in House"],["HR 114","Adopted (House resolution; not a law)"],["HR 128","Adopted (House resolution; not a law)"]]){
        const row=page.locator("#activity ol li").filter({has:page.getByText(bill,{exact:true})});
        assert.equal(await row.count(),1);assert.ok((await row.innerText()).includes(label));
      }
      assert.ok(m.text.includes("Joint author")&&m.text.includes("Joint sponsor in receiving chamber")&&m.text.includes("Second Called Session"));
      if(page===hydrated) {
        await page.locator('#activity[data-research-hydrated="true"]').waitFor();
        await page.locator('#activity input[type="search"]').fill("SJR 1");
        assert.equal(await page.locator("#activity ol li").count(),1);
        assert.match(await page.locator("#activity ol li").innerText(),/Failed adoption in House/);
      }
    }
    // Exact current HD131 and held HD132 complement inherited READY profiles; every one
    // of the ten reviewed bill/session keys is exercised in the compiled Worker.
    for(const page of [ssr,hydrated])for(const slug of ["alma-allen","mike-schofield"]){
      const expected=outcomeLedger.find(r=>r.slug===slug),path="/representatives/"+slug;
      assert.equal((await page.goto(worker+path,{waitUntil:"domcontentloaded"})).status(),200);
      await page.getByRole("heading",{level:1,name:expected.name,exact:true}).waitFor();
      const m=await facts(page);
      assert.deepEqual(m.h1,[expected.name]);assert.deepEqual(m.canonical,["https://keeptxred.com"+path]);
      assert.equal(m.robots.length,1);assert.match(m.robots[0],slug==="alma-allen"?/^index,follow/:/^noindex,follow/);
      assert.equal(await page.locator("main img").count(),0);
      await exactOutcomeRows(page,slug);
      if(slug==="alma-allen"){
        const pin=JSON.parse(readFileSync("scripts/authority/pending-hd131-staged-authority.json","utf8"));
        for(const marker of pin.textMarkers.map(x=>x==="This page is being reviewed for completeness and source verification."?"Source-backed historical Texas legislative research is available below.":x))assert.ok(m.text.replace(/\s+/g," ").includes(marker),marker);
        assert.ok(m.text.includes("Profile source review recorded December 26, 2026"));
        assert.ok(m.links.includes("/districts/texas-house-131"));
        for(const url of [...pin.sourceUrls,pin.financeUrl])assert.ok(m.links.includes(url),url);
        const person=await page.locator('script[type="application/ld+json"]').evaluateAll(nodes=>nodes.flatMap(n=>{const j=JSON.parse(n.textContent);return j["@graph"]??[j]}).filter(n=>n["@type"]==="Person"));
        assert.equal(person.length,1);assert.deepEqual(person[0].sameAs,pin.identityUrls);
        assert.deepEqual(person[0].alumniOf,[{"@type":"EducationalOrganization",name:"Texas Southern University"},{"@type":"EducationalOrganization",name:"University of Houston"}]);
        assert.equal(await page.locator('meta[name="description"]').getAttribute("content"),pin.meta);
        const rows=await page.locator("#activity ol li[data-research-bill]").evaluateAll(nodes=>nodes.map(x=>({bill:x.querySelector("strong").textContent.trim(),key:x.dataset.researchBill,session:x.dataset.researchSession,role:x.dataset.researchRole,roleText:x.querySelector("[data-research-role-label]").textContent.trim(),date:x.dataset.researchLastAction,legislature:Number(x.dataset.researchLegislature),law:x.dataset.researchLaw==="true",status:x.querySelector("[data-research-status]").textContent.trim(),links:[...x.querySelectorAll("a[href]")].map(n=>n.getAttribute("href"))})));
        assert.deepEqual(rows,pin.rows);
      }
      if(page===hydrated){
        await page.locator('#activity[data-research-hydrated="true"]').waitFor();
        const e=expected.affected[0];
        await page.locator('#activity input[type="search"]').fill(e.bill);
        const row=page.locator("#activity ol li").filter({has:page.getByText(e.bill,{exact:true})}).filter({has:page.getByText(e.expected,{exact:true})});
        await row.first().waitFor();assert.ok(await row.count()>0);
      }
    }
    // Exact former HD98 reader context, not a new current officeholder or registry grade.
    for(const page of [ssr,hydrated]){
      const slug="giovanni-capriglione",profile="/representatives/"+slug;
      assert.equal((await page.goto(worker+profile,{waitUntil:"domcontentloaded"})).status(),200);
      await page.getByRole("heading",{level:1,name:"Giovanni Capriglione",exact:true}).waitFor();
      const m=await facts(page);
      assert.deepEqual(m.h1,["Giovanni Capriglione"]);assert.deepEqual(m.canonical,["https://keeptxred.com"+profile]);
      assert.equal(m.robots.length,1);assert.match(m.robots[0],/^noindex,follow/);
      assert.ok(m.text.includes("Former officeholder — not listed as the current representative.")&&m.text.includes("Former Texas House representative"));
      const context=page.locator('[data-historical-district-context="giovanni-capriglione"]');
      assert.equal(await context.count(),1);
      assert.equal(await context.locator("h3").innerText(),"Former district context — House District 98");
      assert.match(await context.innerText(),/service ending November 19, 2026/);
      assert.match(await context.innerText(),/does not identify him as the current officeholder/);
      assert.deepEqual(await context.locator("a").evaluateAll(nodes=>nodes.map(n=>({href:n.getAttribute("href"),label:n.textContent.trim()}))),[
        {href:"/districts/texas-house-98",label:"Former district — current House District 98 guide"},
        {href:"https://lrl.texas.gov/legeLeaders/members/memberDisplay.cfm?memberID=5750",label:"Legislative Reference Library service record"},
        {href:"https://house.texas.gov/members/98",label:"Official current House District 98 record"}
      ]);
      assert.ok(m.links.includes("https://house.texas.gov/members"));
      if(page===hydrated)await page.locator('#activity[data-research-hydrated="true"]').waitFor();
      await exactOutcomeRows(page,slug);
      assert.equal((await page.goto(worker+"/districts/texas-house-98",{waitUntil:"domcontentloaded"})).status(),200);
      const district=await facts(page);
      assert.deepEqual(district.h1,["Texas House District 98"]);
      assert.match(district.text,/currently recorded as vacant/);
      assert.ok(!district.links.includes(profile),"former profile must not be linked as current district member");
      assert.equal(await page.getByRole("link",{name:"Current member profile",exact:true}).count(),0);
    }
    console.log("PASS exact historical Capriglione office/source/district context, corrections, noindex and no false current reverse relationship");
    console.log("PASS all ten exact source outcome keys through compiled SSR and hydrated 390px profiles; ready and held unchanged");
    console.log("PASS exact profile and directory two-portrait rights/source corrections");
    assert.equal((await ssr.goto(worker+"/districts/texas-house-999",{waitUntil:"domcontentloaded"})).status(),404);
    assert.match((await facts(ssr)).text,/That page moved or no longer exists/i);
    assert.ok(!(await facts(ssr)).text.includes("Permanent district identities that stay put"));
    console.log("PASS actual compiled district directory, distinct House/Senate SSR and browser detail, reciprocal links, exact schema/canonicals, retired and unknown true 404");
  }finally{await raw.close();await client.close();}
}finally{await browser.close();proc.kill();await proc.exited;fixture.stop(true);}
