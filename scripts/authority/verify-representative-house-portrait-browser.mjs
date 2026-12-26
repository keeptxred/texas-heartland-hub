import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {createHash} from "node:crypto";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
const pub="https://keeptxred.com",direct="https://keeptxred-site.freddy-coppola.workers.dev";
const ledger=JSON.parse(await readFile(new URL("./representative-house-portrait-ledger.json",import.meta.url),"utf8"));
const house=ledger.cohort;
assert.equal(house.length,146);assert.equal(new Set(house.map(r=>r.url)).size,146);assert.equal(house.filter(r=>r.baselineSitemap).length,119);
const directoryOnly=process.argv.includes("--directory-only");
const cases=[{path:"/representatives",kind:"directory",name:"TEXAS REPRESENTATIVES"},...["brent-money","mano-deayala"].map(slug=>{const row=house.find(r=>r.slug===slug);assert.ok(row);return {...row,path:"/representatives/"+slug,kind:"profile"};})];
const forbidden=value=>{try{const u=new URL(value);return u.protocol==="https:"&&["house.texas.gov","www.house.texas.gov"].includes(u.hostname)&&new RegExp("^/images/members/[0-9]+[.]jpg$").test(u.pathname);}catch{return false;}};
function snapshot(raw){
 const d=raw?new DOMParser().parseFromString(raw,"text/html"):document,a=s=>[...d.querySelectorAll(s)],txt=x=>x?.textContent?.trim().replace(/\s+/g," ")??"";
 const media=a("img,source,meta[property],meta[name],link[as=image],link[rel=image_src]").flatMap(n=>{
   const tag=n.tagName.toLowerCase(),out=[];
   if(tag==="meta"){const type=(n.getAttribute("property")||n.getAttribute("name")||"").toLowerCase();if(type.startsWith("og:image")||type.startsWith("twitter:image"))out.push(n.getAttribute("content"));}
   else{out.push(n.getAttribute(tag==="link"?"href":"src"));for(const token of (n.getAttribute(tag==="link"?"imagesrcset":"srcset")||"").split(","))if(token.trim())out.push(token.trim().split(/\s+/)[0]);}
   return out.filter(Boolean);
 });
 const schema=a('script[type="application/ld+json"]').flatMap(x=>{const j=JSON.parse(x.textContent);return j["@graph"]??(Array.isArray(j)?j:[j]);});
 const cards=a('#representative-results a[href^="/representatives/"]').map(x=>{const card=x.closest("div.border-2");return {path:x.getAttribute("href"),name:txt(card?.querySelector("h3")),links:[...card?.querySelectorAll("a[href]")??[]].map(n=>n.getAttribute("href")),images:[...card?.querySelectorAll("img")??[]].map(n=>n.getAttribute("src"))};});
 const lists=a("#representative-results dl"),invalidLists=lists.filter(x=>!x.children.length||[...x.children].some(n=>n.tagName!=="DIV"||n.children.length!==2||n.children[0]?.tagName!=="DT"||n.children[1]?.tagName!=="DD")).length;
 const officialLinks=a("#representative-results a[target=_blank]").filter(x=>txt(x).toLowerCase()==="official office →");
 const h=raw?null:d.querySelector("main h1 span"),range=h?d.createRange():null;if(range)range.selectNodeContents(h);
 const headingLayout=h?{text:txt(h),font:parseFloat(getComputedStyle(h).fontSize),overflow:getComputedStyle(h).overflow,textOverflow:getComputedStyle(h).textOverflow,rects:[...range.getClientRects()].map(r=>({left:r.left,right:r.right,width:r.width}))}:null;
 return {headingLayout,contactStructure:{lists:lists.length,invalidLists,officialLinks:officialLinks.length,phonePairs:lists.reduce((n,x)=>n+x.children.length,0),officialInsideLists:officialLinks.filter(x=>x.closest("dl")).length},main:a("main").length,h1:a("main h1").map(txt),title:a("title").map(txt),description:a("meta[name=description]").map(n=>n.content),canonical:a("link[rel=canonical]").map(n=>n.getAttribute("href")),robots:a("meta[name=robots]").map(n=>n.content),links:a("main a[href]").map(n=>n.getAttribute("href")),media,cards,schema,text:txt(d.querySelector("main")),width:raw?null:innerWidth,scroll:raw?null:d.documentElement.scrollWidth,body:raw?null:d.body.scrollWidth};
}
function validateDirectoryHeading(h,width){assert.ok(h&&h.text==="REPRESENTATIVES"&&h.font>=30&&h.overflow==="visible"&&h.textOverflow!=="ellipsis"&&h.rects.length>0&&h.rects.every(r=>r.width>0&&r.left>=0&&r.right<=width),"Directory hero word clipped or too small");}
function validate(d,c){
 assert.equal(d.main,1);assert.deepEqual(d.h1,[c.name]);assert.deepEqual(d.canonical,[pub+c.path]);assert.equal(d.title.length,1);assert.equal(d.description.length,1);assert.ok(d.description[0].length>=70);assert.ok(d.media.every(v=>!forbidden(v)),"Prohibited exact House portrait rendered");
 if(c.kind==="directory"){
   assert.equal(d.title[0],"Texas Representatives — Keep TX Red");assert.ok(d.robots.every(x=>!x.includes("noindex")));assert.equal(d.cards.length,222);assert.equal(d.contactStructure.invalidLists,0);assert.equal(d.contactStructure.officialLinks,222);assert.equal(d.contactStructure.officialInsideLists,0);assert.ok(d.contactStructure.lists>0&&d.contactStructure.phonePairs>=d.contactStructure.lists);
   for(const r of house){const cards=d.cards.filter(x=>x.path==="/representatives/"+r.slug);assert.equal(cards.length,1,r.slug);assert.equal(cards[0].name,r.name);assert.ok(cards[0].links.includes(r.official));assert.deepEqual(cards[0].images,[]);}
   assert.ok(d.cards.some(r=>r.images.length>0),"Unrelated Senate/federal portrait behavior lost");
   const schema=d.schema.find(x=>x["@type"]==="CollectionPage"&&x.url===pub+c.path);assert.ok(schema);assert.equal(schema.mainEntity.numberOfItems,222);
   for(const link of ["/find-representative","https://wrm.capitol.texas.gov/home/","/contact-legislators","/texas-legislature/house","/texas-legislature/senate"])assert.ok(d.links.includes(link),link);
   assert.ok(d.text.includes("Who represents my Texas address?")&&d.text.includes("Vacancies are listed separately below."));
 }else{
   assert.ok(d.title[0].includes(c.name)&&d.description[0].includes(c.name));
   assert.equal(d.robots.length,1);assert.equal(d.robots[0].includes("noindex"),!c.baselineSitemap);
   assert.ok(d.links.includes(c.official)&&d.links.includes("/districts/texas-house-"+c.district));
   assert.ok(d.schema.some(x=>x["@type"]==="Person"&&x.name===c.name));
   assert.ok(d.text.includes("Public government research record")&&d.text.includes("89th Legislature: official bill-role research"));
 }
}
if(process.argv.includes("--self-test")){
 const c=cases[1],d={main:1,h1:[c.name],canonical:[pub+c.path],title:[c.name],description:[c.name+" exact government record for the office with primary official sources and coverage"],robots:["index,follow"],media:[],links:[c.official,"/districts/texas-house-"+c.district],schema:[{"@type":"Person",name:c.name}],text:"Public government research record 89th Legislature: official bill-role research"};validate(d,c);
 for(const bad of [{media:[c.url]},{media:[c.url.replace("house.texas.gov","www.house.texas.gov")]},{h1:[]},{canonical:[pub]},{robots:["noindex,follow"]},{links:[]},{schema:[]},{text:""}])assert.throws(()=>validate({...d,...bad},c));
 for(const url of ["https://senate.texas.gov/members/d02/img/headshot.jpg","https://house.gov/images/members/1234.jpg","https://house.texas.gov/images/not-members/1234.jpg"])assert.equal(forbidden(url),false);
 const directory=cases[0],cards=house.map(r=>({path:"/representatives/"+r.slug,name:r.name,links:[r.official],images:[]}));
 for(let i=0;i<76;i++)cards.push({path:"/representatives/unrelated-"+i,name:"Other "+i,links:[],images:i===0?["https://senate.texas.gov/members/d02/img/headshot.jpg"]:[]});
 const dir={contactStructure:{lists:30,invalidLists:0,officialLinks:222,phonePairs:32,officialInsideLists:0},main:1,h1:[directory.name],canonical:[pub+directory.path],title:["Texas Representatives — Keep TX Red"],description:["Find current Texas representatives, senators and official district contacts. Search the directory or use the official address lookup to confirm your district."],robots:["index,follow"],media:[],cards,schema:[{"@type":"CollectionPage",url:pub+directory.path,mainEntity:{numberOfItems:222}}],links:["/find-representative","https://wrm.capitol.texas.gov/home/","/contact-legislators","/texas-legislature/house","/texas-legislature/senate"],text:"Who represents my Texas address? Vacancies are listed separately below."};validate(dir,directory);
 for(const bad of [{contactStructure:{...dir.contactStructure,invalidLists:1}},{contactStructure:{...dir.contactStructure,officialInsideLists:1}},{contactStructure:{...dir.contactStructure,officialLinks:221}},{contactStructure:{...dir.contactStructure,lists:0}},{contactStructure:{...dir.contactStructure,phonePairs:29}},{cards:cards.slice(1)},{cards:[cards[0],...cards.slice(0,-1)]},{cards:cards.map((x,i)=>i===0?{...x,links:[]}:x)},{cards:cards.map((x,i)=>i===0?{...x,images:[house[0].url]}:x)},{cards:cards.map(x=>({...x,images:[]}))},{media:[house[0].url]},{robots:["noindex,follow"]},{schema:[{"@type":"CollectionPage",url:pub+directory.path,mainEntity:{numberOfItems:221}}]}])assert.throws(()=>validate({...dir,...bad},directory));
 const heading={text:"REPRESENTATIVES",font:30,overflow:"visible",textOverflow:"clip",rects:[{left:16,right:290,width:274}]};validateDirectoryHeading(heading,320);
 for(const bad of [{text:"REPRESENTATIV..."},{font:28},{overflow:"hidden"},{textOverflow:"ellipsis"},{rects:[{left:16,right:455,width:439}]},{rects:[]}])assert.throws(()=>validateDirectoryHeading({...heading,...bad},320));
 console.log("Exact 146 ledger, three positives, 27 reader/heading negatives and three unrelated URL controls passed");
}else{
 const worker=process.env.KTR_EXPECTED_WORKER_VERSION,account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN,sha=process.env.KTR_EXPECTED_SHA,gh=process.env.GH_TOKEN;
 assert.match(worker??"",/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??"",/^[0-9a-f]{32}$/);assert.match(sha??"",/^[0-9a-f]{40}$/);assert.ok(token&&gh);
 async function current(){
   const a=await fetch("https://api.github.com/repos/keeptxred/texas-heartland-hub/git/ref/heads/main",{headers:{Authorization:"Bearer "+gh,Accept:"application/vnd.github+json"},signal:AbortSignal.timeout(15000)});assert.equal(a.status,200);assert.equal((await a.json()).object.sha,sha);
   const r=await fetch("https://api.cloudflare.com/client/v4/accounts/"+account+"/workers/scripts/keeptxred-site/deployments",{headers:{Authorization:"Bearer "+token,Accept:"application/json"},signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);const j=await r.json(),d=j.result?.deployments?.[0];assert.equal(j.success,true);assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);
   return {sha,worker,id:d.id};
 }
 const opening=await current(),out=resolve(directoryOnly?"artifacts/ktr-house-rights-directory":"artifacts/ktr-house-portrait-rights");await mkdir(out,{recursive:true});
 const rosterHash=createHash("sha256").update(await readFile("src/data/texas-legislators.generated.ts")).digest("hex");
 const ledgerHash=createHash("sha256").update(await readFile(new URL("./representative-house-portrait-ledger.json",import.meta.url))).digest("hex");
 const require=createRequire(import.meta.url),{chromium}=require("playwright-core"),axePath=require.resolve("axe-core/axe.min.js");
 const browser=await chromium.launch({headless:true}),rows=[];
 let closing=null,stop=false;
 try{
 for(const c of (directoryOnly?cases.slice(0,1):cases)){
   for(const origin of [pub,direct]){
     const row={path:c.path,origin,pass:false,viewports:[]};rows.push(row);
     const ctx=await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:"block",extraHTTPHeaders:origin===direct?{"x-keeptxred-deployment-smoke":"canonical"}:{}});
     try{
       let nav=0;
       await ctx.route("**/*",r=>{const q=r.request(),u=new URL(q.url());if(q.isNavigationRequest()&&u.pathname===c.path)nav++;return q.method()==="GET"&&[pub,origin].includes(u.origin)&&(!q.isNavigationRequest()||u.pathname===c.path)?r.continue():r.abort();});
       const page=await ctx.newPage(),errors=[];page.on("pageerror",()=>errors.push(true));
       const url=origin+c.path+"?protected-verification="+worker,res=await page.goto(url,{waitUntil:"domcontentloaded",timeout:30000});
       if(!res||res.status()!==200){stop=true;throw Error("Unexpected HTTP or transport "+res?.status());}
       assert.equal(page.url(),url);row.http=res.status();row.robotsHeader=res.headers()["x-robots-tag"]??null;
       row.raw=await page.evaluate(snapshot,await res.text());validate(row.raw,c);
       if(c.kind==="directory"){
         await page.waitForLoadState("networkidle",{timeout:20000});
         const input=page.locator("#representative-search"),select=page.locator("#representative-chamber");
         await input.focus();assert.ok(await input.evaluate(x=>document.activeElement===x));await input.fill("Mano DeAyala");
         await page.waitForFunction(()=>document.querySelectorAll('#representative-results a[href^="/representatives/"]').length===1);
         assert.equal(await page.locator('#representative-results a[href="/representatives/mano-deayala"]').count(),1);
         await input.fill("");await select.selectOption("texas-house");
         await page.waitForFunction(()=>document.querySelectorAll('#representative-results a[href^="/representatives/"]').length===146);
         assert.equal(await page.locator("#representative-results img").count(),0);
         await select.selectOption("all");
         await page.waitForFunction(()=>document.querySelectorAll('#representative-results a[href^="/representatives/"]').length===222);
         row.directoryInteraction={search:true,chamber:true,all222:true,house146:true};
       }else await page.locator('#activity[data-research-hydrated="true"]').waitFor({state:"visible",timeout:20000});
       const d=await page.evaluate(snapshot,null);validate(d,c);assert.deepEqual(d.h1,row.raw.h1);assert.deepEqual(d.cards,row.raw.cards);assert.equal(nav,1);
       await page.addScriptTag({path:axePath});
       for(const width of [1366,390,320]){
         await page.setViewportSize({width,height:900});
         const current=await page.evaluate(snapshot,null);validate(current,c);assert.equal(current.width,width);assert.ok(current.scroll<=width&&current.body<=width,`Actual ${width}px overflow: document=${current.scroll}, body=${current.body}`);if(c.kind==="directory")validateDirectoryHeading(current.headingLayout,width);
         const axe=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));
         if(c.kind==="directory")await page.getByRole("heading",{name:"Texas House — Current Members",exact:true}).scrollIntoViewIfNeeded();
         else await page.getByRole("heading",{level:1,name:c.name,exact:true}).scrollIntoViewIfNeeded();
         const f=(origin===pub?"public":"direct")+"-"+c.path.replace(/[^a-z0-9]+/g,"-")+"-"+width+".png";
         await page.screenshot({path:resolve(out,f),animations:"disabled"});
         row.viewports.push({width,scroll:current.scroll,body:current.body,headingLayout:current.headingLayout,axe:{passes:axe.passes.length,violations:axe.violations.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)})),incomplete:axe.incomplete.map(x=>x.id)},screenshot:f});
         assert.ok(axe.passes.length>0);
       }
       row.navigations=nav;row.rendered=d;assert.equal(errors.length,0);assert.ok(row.viewports.every(v=>v.axe.violations.length===0),"Actual axe violation");row.pass=true;
     }catch(e){row.error=String(e.message).slice(0,800);if(/timeout|net::|Unexpected HTTP or transport/i.test(row.error))stop=true;}
     finally{await ctx.close();}
     if(stop)break;
   }if(stop)break;
 }
 closing=await current();assert.deepEqual(closing,opening);
 }finally{await browser.close();await writeFile(resolve(out,"report.json"),JSON.stringify({sha,worker,opening,closing,rosterHash,ledgerHash,rows,run:{id:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,ordinaryDeployRun:process.env.KTR_DEPLOY_RUN},verificationOnly:true,externalPortraitRequestsBlocked:true,directoryOnly},null,2)+"\n");}
 assert.equal(rows.length,directoryOnly?2:6);assert.ok(rows.every(r=>r.pass));
}
