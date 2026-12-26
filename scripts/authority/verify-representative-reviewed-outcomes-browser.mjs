import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
const pub="https://keeptxred.com",direct="https://keeptxred-site.freddy-coppola.workers.dev";
const ledger=JSON.parse(await readFile(new URL("./representative-reviewed-outcomes-ledger.json",import.meta.url),"utf8"));
// Current-only HD133 editorial promotion after signed stage: preserve immutable historical ledger.
const hd133Stage=JSON.parse(await readFile(new URL("./pending-hd133-staged-authority.json",import.meta.url),"utf8"));
const hd133Promotion=JSON.parse(await readFile(new URL("../newsroom/pending-hd133-promotion.json",import.meta.url),"utf8"));
assert.equal(hd133Promotion.slug,"mano-deayala");assert.equal(hd133Promotion.currentState,"AUTHORITY_READY");
const prior=ledger.routes.find(c=>c.slug==="mano-deayala");assert.equal(prior.baselineSitemap,false);assert.equal(prior.baselineCertification,"NOT_READY");
const hd131Stage=JSON.parse(await readFile(new URL("./pending-hd131-staged-authority.json",import.meta.url),"utf8"));
const hd131Promotion=JSON.parse(await readFile(new URL("../newsroom/pending-hd131-promotion.json",import.meta.url),"utf8"));
assert.equal(hd131Promotion.slug,"alma-allen");assert.equal(hd131Promotion.currentState,"AUTHORITY_READY");
const prior131=ledger.routes.find(c=>c.slug==="alma-allen");assert.equal(prior131.baselineSitemap,false);assert.equal(prior131.baselineCertification,"NOT_READY");
const cases=ledger.routes.map(c=>["mano-deayala","alma-allen"].includes(c.slug)?{...c,baselineExpectedRobots:"index,follow",baselineSitemap:true}:c);
const capriglioneOnly=process.argv.includes("--capriglione-only");
const scopeCases=capriglioneOnly?cases.filter(x=>x.slug==="giovanni-capriglione"):cases;
assert.equal(scopeCases.length,capriglioneOnly?1:111);
assert.equal(cases.length,111);assert.equal(new Set(cases.map(x=>x.slug)).size,111);assert.equal(cases.reduce((n,r)=>n+r.affected.length,0),255);
const expectedRelated=new Map(ledger.exactStatusMap.map(e=>["/bills#bill="+e.legislature+"-"+e.session.toLowerCase()+"-"+e.number.toLowerCase().replace(/ +/g,"-"),e.number]));
function relatedEvidence(d){
  const {relatedCandidates,...rest}=d;
  const relatedCards=(relatedCandidates??[]).filter(c=>typeof c.status==="string"&&c.status.length>0&&expectedRelated.has(c.href)&&c.title.startsWith(expectedRelated.get(c.href)+":")).map(c=>({title:c.title,status:c.status,href:c.href}));
  return {...rest,relatedCards};
}
const hist=values=>Object.fromEntries([...new Set(values)].sort().map(v=>[v,values.filter(x=>x===v).length]));
function snapshot(raw){
  const d=raw?new DOMParser().parseFromString(raw,"text/html"):document, a=s=>[...d.querySelectorAll(s)],txt=x=>x?.textContent?.trim().replace(/\s+/g," ")??"";
  const rows=a("#activity ol li[data-research-bill]").map(x=>({bill:txt(x.querySelector("strong")),key:x.dataset.researchBill,session:x.dataset.researchSession,role:x.dataset.researchRole,date:x.dataset.researchLastAction,legislature:Number(x.dataset.researchLegislature),law:x.dataset.researchLaw==="true",roleText:txt(x.querySelector("[data-research-role-label]")),status:txt(x.querySelector("[data-research-status]")),links:[...x.querySelectorAll("a[href]")].map(n=>n.getAttribute("href"))}));
  const relatedCandidates=a('section[aria-labelledby="related-authority-heading"] a[href]').filter(n=>raw||n.getClientRects().length>0).map(n=>{const p=[...n.querySelectorAll("p")];return {title:txt(n.querySelector("h3")),status:p.length===2?txt(p[0]):null,href:n.getAttribute("href")};});
  const schema=a('script[type="application/ld+json"]').flatMap(x=>{const j=JSON.parse(x.textContent);return j["@graph"]??(Array.isArray(j)?j:[j]);});
  const historical=a("[data-historical-district-context]");
  const historicalContext=historical.length?{count:historical.length,slug:historical[0].getAttribute("data-historical-district-context"),heading:txt(historical[0].querySelector("h3")),text:txt(historical[0]),links:[...historical[0].querySelectorAll("a[href]")].map(n=>({href:n.getAttribute("href"),label:txt(n),marked:n.getAttribute("data-historical-district-link")}))}:null;
  return {historicalContext,relatedCandidates,schema:schema.map(x=>x["@type"]),main:a("main").length,h1:a("main h1").map(txt),canonical:a("link[rel=canonical]").map(x=>x.getAttribute("href")),robots:a("meta[name=robots]").map(x=>x.content),title:a("title").map(txt),description:a("meta[name=description]").map(x=>x.content),links:a("main a[href]").map(x=>x.getAttribute("href")),rows,width:raw?null:innerWidth,scroll:raw?null:d.documentElement.scrollWidth,body:raw?null:d.body.scrollWidth};
}
function validateHistoricalContext(h,slug){
  if(slug!=="giovanni-capriglione"){assert.ok(!h,"historical context leaked to another profile");return;}
  assert.ok(h&&h.count===1&&h.slug===slug&&h.heading==="Former district context — House District 98");
  assert.ok(h.text.includes("service ending November 19, 2026")&&h.text.includes("does not identify him as the current officeholder")&&h.text.includes("current contact information"));
  assert.deepEqual(h.links,[{href:"/districts/texas-house-98",label:"Former district — current House District 98 guide",marked:"true"},{href:"https://lrl.texas.gov/legeLeaders/members/memberDisplay.cfm?memberID=5750",label:"Legislative Reference Library service record",marked:null},{href:"https://house.texas.gov/members/98",label:"Official current House District 98 record",marked:null}]);
}
function validate(d,c){
  validateHistoricalContext(d.historicalContext,c.slug);
  assert.equal(d.main,1);assert.deepEqual(d.h1,[c.name]);assert.deepEqual(d.canonical,[c.canonical]);
  assert.equal(d.robots.length,1);assert.ok(d.robots[0].startsWith(c.baselineExpectedRobots));
  assert.equal(d.robots[0].includes("noindex"),!c.baselineSitemap);
  assert.ok(d.schema.includes("WebPage")&&d.schema.includes("Person")&&d.schema.includes("BreadcrumbList")&&!d.schema.includes("ProfilePage"));
  assert.equal(d.title.length,1);assert.ok(d.title[0].includes(c.name));
  assert.equal(d.description.length,1);assert.ok(d.description[0].includes(c.name));
  assert.ok(d.links.includes(c.officialMember));
  const district=/^(House|Senate) District (\d+)$/.exec(c.district);
  if(district)assert.ok(d.links.includes("/districts/texas-"+district[1].toLowerCase()+"-"+district[2]));
  assert.equal(d.rows.length,c.recordCount);
  assert.deepEqual(hist(d.rows.map(x=>x.role)),c.roles);
  const roleText={author:"Author",coauthor:"Coauthor",sponsor:"Sponsor in receiving chamber",cosponsor:"Cosponsor"};
  if(c.slug==="mano-deayala"){
    assert.deepEqual(d.rows,hd133Stage.rows);
    const resolved=new Set(["HR 114","HR 115","HR 116","HR 117","HR 118","HR 119","HR 128"]);
    assert.deepEqual(hist(d.rows.map(x=>resolved.has(x.bill)&&x.status==="Adopted (House resolution; not a law)"?"Adopted":x.status)),c.afterOutcome);
    assert.equal(d.rows.filter(x=>x.roleText.startsWith("Joint ")).length,7);
  }else if(c.slug==="alma-allen"){
    assert.deepEqual(d.rows,hd131Stage.rows);
    const original={"HR 1322":"Reported enrolled: Jun 1 2025 8:55PM","HR 1323":"Reported enrolled: Jun 1 2025 6:34PM","HR 1347":"Reported enrolled: Jun 1 2025 6:33PM","HR 1488":"Reported enrolled: Jun 3 2025 10:00AM"};
    assert.deepEqual(hist(d.rows.map(x=>Object.hasOwn(original,x.bill)&&x.status==="Adopted (House resolution; not a law)"?original[x.bill]:x.status)),c.afterOutcome);
    assert.equal(d.rows.filter(x=>x.roleText.startsWith("Joint ")).length,4);
  }else{
    for(const r of d.rows)assert.equal(r.roleText,roleText[r.role]);
    assert.deepEqual(hist(d.rows.map(x=>x.status)),c.afterOutcome);
  }
  assert.equal(d.rows.filter(x=>x.law).length,c.becameLawCount);
  for(const e of c.affected){
    const matched=d.rows.filter(x=>x.bill===e.bill&&x.key===e.bill&&x.session===e.session&&x.role===e.role&&x.date===e.lastActionDate&&x.legislature===e.legislature&&x.law===e.becameLaw&&x.links.length===1&&x.links[0]===e.source);
    assert.equal(matched.length,1,c.slug+" missing exact row "+e.bill);assert.equal(matched[0].status,e.expected);
  }
}
if(process.argv.includes("--self-test")){
  const c=cases[0], first=c.affected[0], row={bill:first.bill,key:first.bill,session:first.session,role:first.role,roleText:({author:"Author",coauthor:"Coauthor",sponsor:"Sponsor in receiving chamber",cosponsor:"Cosponsor"})[first.role],date:first.lastActionDate,legislature:first.legislature,law:first.becameLaw,status:first.expected,links:[first.source]};
  const tiny={...c,recordCount:1,becameLawCount:0,roles:{[row.role]:1},afterOutcome:{[row.status]:1},affected:[first]};
  const d={schema:["WebPage","Person","BreadcrumbList"],main:1,h1:[c.name],canonical:[c.canonical],robots:[c.baselineExpectedRobots],title:[c.name],description:[c.name],links:[c.officialMember,"/districts/texas-house-30"],rows:[row]};
  validate(d,tiny);
  const hd=cases.find(x=>x.slug==="mano-deayala");
  const hdDoc={...d,h1:[hd.name],canonical:[hd.canonical],robots:["index,follow"],title:[hd.name],description:[hd.name],links:[hd.officialMember,"/districts/texas-house-133"],rows:hd133Stage.rows};
  validate(hdDoc,hd);
  for(const bad of [{robots:["noindex,follow"]},{rows:hd133Stage.rows.slice(1)},{rows:[{...hd133Stage.rows[0],roleText:"Author"},...hd133Stage.rows.slice(1)]},{rows:[...hd133Stage.rows.slice(0,2),{...hd133Stage.rows[2],status:"Adopted"},...hd133Stage.rows.slice(3)]}])assert.throws(()=>validate({...hdDoc,...bad},hd));
  const hd131=cases.find(x=>x.slug==="alma-allen");
  const hd131Doc={...d,h1:[hd131.name],canonical:[hd131.canonical],robots:["index,follow"],title:[hd131.name],description:[hd131.name],links:[hd131.officialMember,"/districts/texas-house-131"],rows:hd131Stage.rows};
  validate(hd131Doc,hd131);
  for(const bad of [{robots:["noindex,follow"]},{rows:hd131Stage.rows.slice(1)},{rows:[{...hd131Stage.rows[0],roleText:"Author"},...hd131Stage.rows.slice(1)]},{rows:[...hd131Stage.rows.slice(0,4),{...hd131Stage.rows[4],status:"Reported enrolled: Jun 1 2025 8:55PM"},...hd131Stage.rows.slice(5)]}])assert.throws(()=>validate({...hd131Doc,...bad},hd131));
  for(const bad of [{bill:"HB 999"},{key:"HB 999"},{session:"R"},{role:"other"},{roleText:"Misleading role"},{date:"2026-01-01"},{legislature:88},{law:true},{status:"Passed"},{links:["https://invalid.example"]}])assert.throws(()=>validate({...d,rows:[{...row,...bad}]},tiny));
  for(const bad of [{robots:["index,follow"]},{canonical:[pub]},{rows:[]},{h1:[]},{schema:["ProfilePage"]},{links:[]}])assert.throws(()=>validate({...d,...bad},tiny));
  assert.equal(expectedRelated.size,10);
  for(const [href,bill] of expectedRelated){
    const correct={title:bill+": Official-source caption",status:"Passed",href};
    assert.deepEqual(relatedEvidence({relatedCandidates:[correct]}).relatedCards,[correct]);
    for(const wrong of [{...correct,title:"HB 999: Different"},{...correct,href:href.replace("-89","-90").replace("89-","90-")},{...correct,href:"https://example.com"+href},{...correct,status:null},{...correct,status:""}]){
      assert.deepEqual(relatedEvidence({relatedCandidates:[wrong]}).relatedCards,[]);
    }
  }
  const h={count:1,slug:"giovanni-capriglione",heading:"Former district context — House District 98",text:"service ending November 19, 2026; does not identify him as the current officeholder; current contact information",links:[{href:"/districts/texas-house-98",label:"Former district — current House District 98 guide",marked:"true"},{href:"https://lrl.texas.gov/legeLeaders/members/memberDisplay.cfm?memberID=5750",label:"Legislative Reference Library service record",marked:null},{href:"https://house.texas.gov/members/98",label:"Official current House District 98 record",marked:null}]};
  validateHistoricalContext(h,"giovanni-capriglione");validateHistoricalContext(null,c.slug);
  for(const bad of [null,{...h,count:2},{...h,slug:"other"},{...h,text:"Current officeholder"},{...h,heading:"Current district"},{...h,links:h.links.slice(1)},{...h,links:[{...h.links[0],label:"Current member profile"},...h.links.slice(1)]}])assert.throws(()=>validateHistoricalContext(bad,"giovanni-capriglione"));
  assert.throws(()=>validateHistoricalContext(h,c.slug));
  console.log("Exact 111 ledger, strict historical context and active negative; 24 negative reader controls passed; ten related evidence matches and 50 unconfirmed candidates excluded");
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
  const rosterHash=createHash("sha256").update(await readFile("src/data/texas-legislators.generated.ts")).digest("hex");
  const inventoryHash=createHash("sha256").update(await readFile("docs/operations/representative-authority-inventory.json")).digest("hex");
  const ledgerHash=createHash("sha256").update(await readFile(new URL("./representative-reviewed-outcomes-ledger.json",import.meta.url))).digest("hex");
  const run={id:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,job:process.env.GITHUB_JOB,ordinaryDeployRun:process.env.KTR_DEPLOY_RUN};
  assert.match(run.id??"",/^\d+$/);assert.match(run.attempt??"",/^\d+$/);assert.match(run.ordinaryDeployRun??"",/^\d+$/);
  const browser=await chromium.launch({headless:true});
  let stop=false,globalFailures=0,navs=0;const sitemap={};
  try{
    // One existing exact sitemap GET per origin, no link fanout.
    for(const origin of [pub,direct]){
      const r=await fetch(origin+"/sitemap-representatives.xml",{headers:origin===direct?{"x-keeptxred-deployment-smoke":"canonical"}:{},signal:AbortSignal.timeout(15000),redirect:"error"});assert.equal(r.status,200);
      const xml=await r.text(),urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
      for(const c of scopeCases)assert.equal(urls.filter(x=>x===c.canonical).length,c.baselineSitemap?1:0);
      sitemap[origin]={urls:urls.length,expectedSiteCases:scopeCases.length};
    }
    for(const [index,start,end] of (capriglioneOnly?[[1,0,1]]:[[1,0,24],[2,24,48],[3,48,72],[4,72,96],[5,96,111]])){
      const out=resolve(capriglioneOnly?"artifacts/ktr-representative-capriglione":"artifacts/ktr-representative-outcomes/group-"+index);await mkdir(out,{recursive:true});
      const rows=[];let opening=null,closing=null;
      try{
        opening=await current();
        for(const c of scopeCases.slice(start,end)){
          for(const origin of [pub,direct]){
            const row={slug:c.slug,origin,pass:false,viewports:[]};rows.push(row);
            const ctx=await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:"block",extraHTTPHeaders:origin===direct?{"x-keeptxred-deployment-smoke":"canonical"}:{}});
            try{
              const path="/representatives/"+c.slug;
              let navigations=0;
              await ctx.route("**/*",r=>{const q=r.request(),u=new URL(q.url());if(q.isNavigationRequest()&&u.pathname===path)navigations++;return q.method()==="GET"&&[pub,origin].includes(u.origin)&&(!q.isNavigationRequest()||u.pathname===path)?r.continue():r.abort();});
              const page=await ctx.newPage(),errors=[];page.on("pageerror",()=>errors.push(true));
              const url=origin+path+"?protected-verification="+worker;
              const res=await page.goto(url,{waitUntil:"domcontentloaded",timeout:30000});navs++;
              if(!res||res.status()!==200){stop=true;throw Error("Transport or unexpected HTTP "+res?.status());}
              assert.equal(page.url(),url);
              row.http=res.status();row.robotsHeader=res.headers()["x-robots-tag"]??null;
              if(row.robotsHeader){const tokens=row.robotsHeader.toLowerCase().split(/[\s,;:]+/);assert.equal(tokens.includes("noindex"),!c.baselineSitemap);}
              row.raw=relatedEvidence(await page.evaluate(snapshot,await res.text()));validate(row.raw,c);
              await page.locator('#activity[data-research-hydrated="true"]').waitFor({state:"visible",timeout:20000});
              const rendered=relatedEvidence(await page.evaluate(snapshot,null));validate(rendered,c);
              assert.deepEqual(rendered.rows,row.raw.rows);
              const input=page.locator('#activity input[type="search"]');
              await input.focus();assert.ok(await input.evaluate(e=>e===document.activeElement));
              await input.fill(c.affected[0].bill);
              await page.getByText(c.affected[0].expected,{exact:true}).last().waitFor({state:"visible",timeout:5000});
              await page.waitForFunction(n=>document.querySelectorAll("#activity ol li").length<n,c.recordCount);
              const filtered=await page.evaluate(snapshot,null);assert.ok(filtered.rows.some(x=>x.key===c.affected[0].bill&&x.status===c.affected[0].expected));
              await input.fill("");await page.waitForFunction(n=>document.querySelectorAll("#activity ol li").length===n,c.recordCount);
              assert.equal(await page.locator("#activity ol li").count(),c.recordCount);assert.equal(navigations,1);
              await page.addScriptTag({path:axePath});
              for(const width of [1366,390,320]){
                await page.setViewportSize({width,height:900});
                const d=relatedEvidence(await page.evaluate(snapshot,null));validate(d,c);assert.equal(d.width,width);assert.ok(d.scroll<=width&&d.body<=width);
                const axe=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));
                const exactRow=page.locator("#activity ol li").filter({has:page.getByText(c.affected[0].bill,{exact:true})}).filter({has:page.getByText(c.affected[0].expected,{exact:true})});
                assert.equal(await exactRow.count(),1);assert.ok(await exactRow.isVisible());
                await page.getByRole("heading",{level:1,name:c.name,exact:true}).scrollIntoViewIfNeeded();
                const f=(origin===pub?"public":"direct")+"-"+c.slug+"-"+width+".png";
                await page.screenshot({path:resolve(out,f),animations:"disabled"});
                row.viewports.push({width,scroll:d.scroll,body:d.body,axe:{passes:axe.passes.length,violations:axe.violations.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)})),incomplete:axe.incomplete.map(x=>x.id)},screenshot:f});
                assert.ok(axe.passes.length>0);
              }
              row.rendered=rendered;row.navigations=navigations;assert.equal(errors.length,0);
              assert.ok(row.viewports.every(v=>v.axe.violations.length===0),"Actual accessibility violations");
              row.pass=true;
            }catch(e){row.error=String(e.message).slice(0,800);globalFailures++;if(/timeout|net::|Transport or unexpected HTTP/i.test(row.error))stop=true;}
            finally{await ctx.close();}
            if(stop)break;
          }
          if(stop)break;
        }
        closing=await current();assert.deepEqual(closing,opening);
      }finally{await writeFile(resolve(out,"report.json"),JSON.stringify({group:index,capriglioneOnly,sha,worker,opening,closing,rows,sitemap,stop,relatedCardsEvidenceOnly:true,rosterHash,inventoryHash,ledgerHash,run,verificationOnly:true},null,2)+"\n");}
      if(stop)break;
    }
  }finally{await browser.close();}
  assert.equal(navs,scopeCases.length*2);assert.equal(globalFailures,0);assert.equal(stop,false);
}
