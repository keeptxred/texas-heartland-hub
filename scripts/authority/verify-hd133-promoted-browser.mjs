import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
const pub="https://keeptxred.com",direct="https://keeptxred-site.freddy-coppola.workers.dev";
const stage=JSON.parse(await readFile(new URL("./pending-hd133-staged-authority.json",import.meta.url),"utf8"));
const promotion=JSON.parse(await readFile(new URL("../newsroom/pending-hd133-promotion.json",import.meta.url),"utf8"));
assert.equal(promotion.parent,"fdd181258ba589380cbd4fb6d6a0546b51895681");assert.equal(promotion.stagedArtifact,17911563974);assert.equal(promotion.stagedDigest,"6050a49b6ba8c6e65757f70694c2b8279ea529200090d8f6afec8aa09e6e8d5c");assert.equal(promotion.slug,"mano-deayala");assert.equal(promotion.currentState,"AUTHORITY_READY");
const pin={...stage,scope:"representative-hd133-promoted",noindex:false,textMarkers:stage.textMarkers.map(t=>t==="This page is being reviewed for completeness and source verification."?"Source-backed historical Texas legislative research is available below.":t)};
assert.equal(pin.slug,"mano-deayala");assert.equal(pin.rows.length,32);assert.equal(pin.rows.filter(r=>r.law).length,17);assert.equal(pin.sourceUrls.length,24);assert.equal(new Set(pin.sourceUrls).size,24);
function snapshot(raw){
  const d=raw?new DOMParser().parseFromString(raw,"text/html"):document,a=s=>[...d.querySelectorAll(s)],txt=x=>x?.textContent?.trim().replace(/\s+/g," ")??"";
  const rows=a("#activity ol li[data-research-bill]").map(x=>({bill:txt(x.querySelector("strong")),key:x.dataset.researchBill,session:x.dataset.researchSession,role:x.dataset.researchRole,date:x.dataset.researchLastAction,legislature:Number(x.dataset.researchLegislature),law:x.dataset.researchLaw==="true",roleText:txt(x.querySelector("[data-research-role-label]")),status:txt(x.querySelector("[data-research-status]")),links:[...x.querySelectorAll("a[href]")].map(n=>n.getAttribute("href"))}));
  const schema=a('script[type="application/ld+json"]').flatMap(x=>{const j=JSON.parse(x.textContent);return j["@graph"]??(Array.isArray(j)?j:[j]);});
  return {main:a("main").length,text:txt(d.querySelector("main")),h1:a("main h1").map(txt),headings:a("main h2").map(txt),canonical:a("link[rel=canonical]").map(x=>x.getAttribute("href")),robots:a("meta[name=robots]").map(x=>x.content),title:a("title").map(txt),description:a("meta[name=description]").map(x=>x.content),links:a("main a[href]").map(x=>x.getAttribute("href")),sourceLinks:a("#sources a[href]").map(x=>x.getAttribute("href")),images:a("main img").length,review:a('#activity [data-research-review]').map(x=>x.getAttribute("data-research-review")),schema:schema.map(x=>x["@type"]),person:schema.filter(x=>x["@type"]==="Person").map(x=>({name:x.name,sameAs:x.sameAs,description:x.description,alumniOf:x.alumniOf})),rows,width:raw?null:innerWidth,scroll:raw?null:d.documentElement.scrollWidth,body:raw?null:d.body.scrollWidth};
}
function validate(d){
  assert.equal(d.main,1);assert.deepEqual(d.h1,[pin.name]);assert.deepEqual(d.canonical,[pin.canonical]);
  assert.equal(d.robots.length,1);assert.match(d.robots[0],/^index,follow(?:,|$)/);
  assert.equal(d.title.length,1);assert.ok(d.title[0].includes(pin.name)&&d.title[0].includes("House District 133")&&d.title[0].length<=70);
  assert.deepEqual(d.description,[pin.meta]);assert.equal(d.images,0);assert.deepEqual(d.review,["matched"]);
  for(const name of ["WebPage","Person","BreadcrumbList"])assert.equal(d.schema.filter(x=>x===name).length,1);
  assert.ok(!d.schema.includes("ProfilePage"));
  assert.deepEqual(d.person,[{name:pin.name,sameAs:pin.identityUrls,description:pin.textMarkers[0],alumniOf:[{"@type":"EducationalOrganization",name:"University of Texas at Austin"},{"@type":"EducationalOrganization",name:"Southern Methodist University"}]}]);
  assert.deepEqual(d.sourceLinks,pin.sourceUrls);
  for(const link of [...pin.sourceUrls,pin.financeUrl,"/districts/texas-house-133","/representatives"])assert.ok(d.links.includes(link),link);
  for(const t of pin.textMarkers)assert.ok(d.text.includes(t),t);
  assert.ok(d.text.includes("Profile source review recorded "+pin.sourceReviewed));
  assert.ok(d.text.split(/\s+/).length>=1200);
  for(const h of ["Biography","Career","Committee assignments and governing role","Election history","District information","Primary sources"])assert.ok(d.headings.includes(h),h);
  assert.deepEqual(d.rows,pin.rows);assert.equal(d.rows.filter(r=>r.law).length,17);
}
if(process.argv.includes("--self-test")){
  const d={main:1,text:pin.textMarkers.join(" ")+" Profile source review recorded "+pin.sourceReviewed+" "+"sample ".repeat(1800),h1:[pin.name],headings:["Biography","Career","Committee assignments and governing role","Election history","District information","Primary sources"],canonical:[pin.canonical],robots:["index,follow"],title:["Mano DeAyala — House District 133 | KeepTXRed"],description:[pin.meta],images:0,review:["matched"],schema:["WebPage","Person","BreadcrumbList"],person:[{name:pin.name,sameAs:pin.identityUrls,description:pin.textMarkers[0],alumniOf:[{"@type":"EducationalOrganization",name:"University of Texas at Austin"},{"@type":"EducationalOrganization",name:"Southern Methodist University"}]}],sourceLinks:pin.sourceUrls,links:[...pin.sourceUrls,pin.financeUrl,"/districts/texas-house-133","/representatives"],rows:pin.rows};
  validate(d);
  for(const patch of [{robots:["noindex,follow"]},{canonical:[pub]},{images:1},{sourceLinks:pin.sourceUrls.slice(1)},{review:["mismatch"]},{description:["wrong"]},{text:"thin"},{headings:[]},{person:[{...d.person[0],sameAs:pin.sourceUrls}]},{person:[{...d.person[0],alumniOf:[{"@type":"EducationalOrganization",name:"Wrong"}]}]},{schema:["ProfilePage"]},{links:[]},{rows:pin.rows.slice(1)},{rows:[{...pin.rows[0],status:"Passed"},...pin.rows.slice(1)]},{rows:[{...pin.rows[0],roleText:"Author only"},...pin.rows.slice(1)]},{rows:[{...pin.rows[0],law:!pin.rows[0].law},...pin.rows.slice(1)]}])assert.throws(()=>validate({...d,...patch}));
  console.log("HD133 promoted exact 32 rows / 17 law flags / 24 sources, 16 adversarial visible-reader controls passed");
}else{
  const worker=process.env.KTR_EXPECTED_WORKER_VERSION,account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN,sha=process.env.KTR_EXPECTED_SHA,gh=process.env.GH_TOKEN;
  assert.match(worker??"",/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??"",/^[0-9a-f]{32}$/);assert.match(sha??"",/^[0-9a-f]{40}$/);assert.ok(token&&gh);
  async function current(){
    const a=await fetch("https://api.github.com/repos/keeptxred/texas-heartland-hub/git/ref/heads/main",{headers:{Authorization:"Bearer "+gh,Accept:"application/vnd.github+json"},signal:AbortSignal.timeout(15000)});assert.equal(a.status,200);assert.equal((await a.json()).object.sha,sha);
    const r=await fetch("https://api.cloudflare.com/client/v4/accounts/"+account+"/workers/scripts/keeptxred-site/deployments",{headers:{Authorization:"Bearer "+token,Accept:"application/json"},signal:AbortSignal.timeout(15000)});
    assert.equal(r.status,200);const j=await r.json(),d=j.result?.deployments?.[0];assert.equal(j.success,true);assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);
    return {sha,worker,id:d.id};
  }
  const require=createRequire(import.meta.url),{chromium}=require("playwright-core"),axePath=require.resolve("axe-core/axe.min.js");
  const hash=async p=>createHash("sha256").update(await readFile(p)).digest("hex");
  const rosterHash=await hash("src/data/texas-legislators.generated.ts"),inventoryHash=await hash("docs/operations/representative-authority-inventory.json"),markerHash=await hash("scripts/newsroom/pending-hd133-promotion.json"),stageHash=await hash("scripts/authority/pending-hd133-staged-authority.json");
  const run={id:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,ordinaryDeployRun:process.env.KTR_DEPLOY_RUN};assert.match(run.id??"",/^\d+$/);assert.match(run.attempt??"",/^\d+$/);assert.match(run.ordinaryDeployRun??"",/^\d+$/);
  const out=resolve("artifacts/ktr-hd133-promoted");await mkdir(out,{recursive:true});
  const browser=await chromium.launch({headless:true}),rows=[];let opening=null,closing=null,stop=false;
  try{
    opening=await current();
    for(const origin of [pub,direct]){
      const row={origin,pass:false,viewports:[],reciprocal:[]};rows.push(row);
      const headers=origin===direct?{"x-keeptxred-deployment-smoke":"canonical"}:{};
      const ctx=await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:"block",extraHTTPHeaders:headers});
      try{
        const path="/representatives/"+pin.slug;let navs=0;
        await ctx.route("**/*",r=>{const q=r.request(),u=new URL(q.url());if(q.isNavigationRequest()&&u.pathname===path)navs++;return q.method()==="GET"&&[pub,origin].includes(u.origin)&&(!q.isNavigationRequest()||u.pathname===path)?r.continue():r.abort();});
        const page=await ctx.newPage(),errors=[];page.on("pageerror",()=>errors.push(true));
        const url=origin+path+"?protected-verification="+worker;
        const res=await page.goto(url,{waitUntil:"domcontentloaded",timeout:30000});
        assert.equal(res?.status(),200);assert.equal(page.url(),url);row.http=res.status();
        row.raw=await page.evaluate(snapshot,await res.text());validate(row.raw);
        await page.locator('#activity[data-research-hydrated="true"]').waitFor({state:"visible",timeout:20000});
        row.rendered=await page.evaluate(snapshot,null);validate(row.rendered);assert.deepEqual(row.raw.rows,row.rendered.rows);
        const input=page.locator('#activity input[type="search"]');
        await input.focus();assert.ok(await input.evaluate(e=>e===document.activeElement));
        await input.fill("SJR 1");await page.getByText("Failed adoption in House",{exact:true}).last().waitFor({state:"visible",timeout:5000});
        await page.waitForFunction(()=>document.querySelectorAll("#activity ol li").length===1);assert.equal(await page.locator("#activity ol li").count(),1);
        await input.fill("");await page.waitForFunction(()=>document.querySelectorAll("#activity ol li").length===32);assert.equal(navs,1);
        await page.addScriptTag({path:axePath});
        for(const width of [1366,390,320]){
          await page.setViewportSize({width,height:900});const d=await page.evaluate(snapshot,null);validate(d);assert.equal(d.width,width);assert.ok(d.scroll<=width&&d.body<=width);
          const axe=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));assert.ok(axe.passes.length>0);
          await page.getByRole("heading",{level:1,name:pin.name,exact:true}).scrollIntoViewIfNeeded();const file=(origin===pub?"public":"direct")+"-"+width+".png";await page.screenshot({path:resolve(out,file),animations:"disabled"});
          row.viewports.push({width,scroll:d.scroll,body:d.body,screenshot:file,axe:{passes:axe.passes.length,violations:axe.violations.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)})),incomplete:axe.incomplete.map(x=>x.id)}});
        }
        for(const p of pin.reciprocal){
          const rr=await fetch(origin+p+"?protected-verification="+worker,{headers,signal:AbortSignal.timeout(15000),redirect:"error"});assert.equal(rr.status,200);
          const data=await page.evaluate(({raw,path})=>{const d=new DOMParser().parseFromString(raw,"text/html");return {canonical:[...d.querySelectorAll('link[rel="canonical"]')].map(x=>x.getAttribute("href")),links:[...d.querySelectorAll('main a[href]')].filter(x=>x.getAttribute("href")===path).map(x=>x.textContent.trim())};},{raw:await rr.text(),path});assert.deepEqual(data.canonical,[pub+p]);assert.ok(data.links.length>0);row.reciprocal.push({path:p,http:rr.status,...data});
        }
        const sitemap=await fetch(origin+"/sitemap-representatives.xml",{headers,signal:AbortSignal.timeout(15000),redirect:"error"});assert.equal(sitemap.status,200);
        const locs=[...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);assert.equal(locs.filter(x=>x===pin.canonical).length,1);assert.equal(locs.length,147);const manifest=JSON.parse(await readFile("docs/operations/representative-authority-inventory.json","utf8"));const expected=manifest.currentProfiles.filter(r=>r.qualifiedForRepresentativeSitemap).map(r=>r.canonicalUrl).sort();assert.equal(expected.length,147);assert.deepEqual([...locs].sort(),expected);row.sitemap={entries:locs.length,exactProfile:1,exactInventory:true};row.navigations=navs;
        assert.equal(errors.length,0);assert.ok(row.viewports.every(v=>!v.axe.violations.length));row.pass=true;
      }catch(e){row.error=String(e.message).slice(0,1000);stop=true;}finally{await ctx.close();}
      if(stop)break;
    }
    closing=await current();assert.deepEqual(closing,opening);
  }finally{await browser.close();await writeFile(resolve(out,"report.json"),JSON.stringify({scope:pin.scope,sha,worker,opening,closing,rows,stop,run,rosterHash,inventoryHash,markerHash,stageHash,verificationOnly:true},null,2)+"\n");}
  assert.equal(stop,false);assert.equal(rows.length,2);assert.ok(rows.every(r=>r.pass));
}
