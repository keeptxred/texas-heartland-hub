import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
const pub="https://keeptxred.com",c={
  "path": "/bills",
  "title": "Texas Bill Lookup & Legislature Bill Search | KeepTXRed",
  "description": "Look up and search Texas Legislature bills by bill number, subject, chamber, session and status. Review sponsors, committees, actions, documents and bill history.",
  "h1": "Texas Bill Lookup and Legislature Bill Search",
  "schema": [
    "CollectionPage"
  ],
  "kind": "bills",
  "markers": [
    "Bill identifiers are tied to a legislative session",
    "Records may lag the official source",
    "Recently updated Texas bills"
  ],
  "links": [
    "https://capitol.texas.gov/billlookup/billnumber.aspx",
    "https://keeptxred.com/texas-government/reference/how-to-read-a-texas-bill",
    "https://keeptxred.com/texas-government/reference/texas-bill-fiscal-notes"
  ]
};
const self=process.argv.includes("--self-test");
const require=createRequire(import.meta.url),{chromium}=require("playwright-core"),axePath=require.resolve("axe-core/axe.min.js");
const normalize=value=>{const u=new URL(value,pub);u.hash="";if(u.pathname!=="/")u.pathname=u.pathname.replace(/\/$/,"");return u.href;};
function check(d){
 assert.equal(d.main,1);assert.equal(d.lang,"en");assert.deepEqual(d.title,[c.title]);assert.deepEqual(d.h1,[c.h1]);assert.deepEqual(d.canonical,[pub+c.path]);assert.deepEqual(d.description,[c.description]);assert.ok(d.robots.every(x=>!String(x).toLowerCase().includes("noindex")));
 for(const m of c.markers)assert.ok(d.text.toLowerCase().includes(m.toLowerCase()),m);
 for(const l of c.links)assert.ok(d.links.map(normalize).includes(normalize(l)),l);
 assert.ok(d.schema.some(x=>x["@type"]==="CollectionPage"));assert.equal(d.billCards.length,24);assert.equal(new Set(d.billCards.map(x=>x.id+" "+x.session)).size,24);
 for(const b of d.billCards){assert.match(b.id,/^(HB|SB)\s*\d+$/);assert.match(b.session,/\d+\((?:R|\d+)\)/);assert.ok(b.caption.trim());}
 assert.ok(Number(d.billCount.replace(/[^0-9]/g,""))>=24);assert.equal(d.page,"1");assert.deepEqual(d.searchInputs,[""]);assert.ok(d.searchButton);
 assert.deepEqual(d.disabled,[{tag:"span",text:"Previous",href:null,tabindex:null,muted:true,foreground:true,opacity:false}]);
}
function parity(d){return {title:d.title,h1:d.h1,canonical:d.canonical,description:d.description,cards:d.billCards,count:d.billCount,page:d.page,disabled:d.disabled};}
function measure(selector){
 const el=document.querySelector(selector),st=getComputedStyle(el),canvas=document.createElement("canvas");canvas.width=canvas.height=1;const ctx=canvas.getContext("2d",{willReadFrequently:true});
 const rgb=col=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=col;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data);};
 let base=el;while(base&&rgb(getComputedStyle(base).backgroundColor)[3]===0)base=base.parentElement;
 const bg=rgb(getComputedStyle(base??document.body).backgroundColor).slice(0,3),fg=rgb(st.color).slice(0,3),opacity=Number(st.opacity);
 const mix=fg.map((x,i)=>opacity*x+(1-opacity)*bg[i]);const lum=a=>a.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);const l1=lum(mix),l2=lum(bg);
 return {ratio:(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05),foreground:st.color,background:getComputedStyle(base??document.body).backgroundColor,opacity,tag:el.tagName.toLowerCase(),href:el.getAttribute("href"),tabIndex:el.tabIndex,disabled:el.getAttribute("aria-disabled")};
}
function snapshot(raw){
 const d=raw?new DOMParser().parseFromString(raw,"text/html"):document, a=s=>[...d.querySelectorAll(s)],txt=x=>x.textContent.trim().replace(/\s+/g," "),main=d.querySelector("main")||d.body;
 const billHeading=[...main.querySelectorAll("h2")].find(x=>txt(x)==="Recently updated Texas bills");
 const billCards=[...main.querySelectorAll('article button[aria-controls="bill-detail"]')].map(b=>{const card=b.closest("article");return {id:txt(b),caption:txt(card.querySelector("p")),session:[...card.querySelectorAll("span")].map(txt).find(x=>/\d+\((?:R|\d+)\)/.test(x))??""};});
 return {main:a("main").length,lang:d.documentElement.lang,title:a("title").map(txt),h1:a("h1").map(txt),canonical:a("link[rel=canonical]").map(x=>x.getAttribute("href")),description:a("meta[name=description]").map(x=>x.content),robots:a("meta[name=robots]").map(x=>x.content),text:txt(main),width:raw?null:innerWidth,scroll:raw?null:d.documentElement.scrollWidth,body:raw?null:d.body.scrollWidth,
 links:[...new Set([...main.querySelectorAll("a[href]")].map(x=>{try{return new URL(x.getAttribute("href"),"https://keeptxred.com").href;}catch{return "";}}).filter(Boolean))],
 schema:a('script[type="application/ld+json"]').flatMap(x=>{const j=JSON.parse(x.textContent);return j["@graph"]??(Array.isArray(j)?j:[j]);}),
 price:a("main div[aria-live=polite]").map(txt).find(x=>x.startsWith("$"))??"",option:a("main p").map(txt).find(x=>x.startsWith("Selected option:"))??"",optionRows:[...main.querySelectorAll('section[aria-labelledby="buying-guide"] tbody tr')].map(r=>[...r.cells].map(txt)),billCards,billCount:billHeading?.parentElement.querySelector("p")?txt(billHeading.parentElement.querySelector("p")):"",page:main.querySelector('nav[aria-label="Bill results pages"] [aria-current="page"]')?txt(main.querySelector('nav[aria-label="Bill results pages"] [aria-current="page"]')):"",searchInputs:[...main.querySelectorAll('input[name="q"]')].map(x=>x.value),searchButton:[...main.querySelectorAll("form button")].some(b=>b.type==="submit"&&txt(b)==="Search bills"),disabled:[...main.querySelectorAll('nav[aria-label="Bill results pages"] [aria-disabled="true"]')].map(x=>({tag:x.tagName.toLowerCase(),text:txt(x),href:x.getAttribute("href"),tabindex:x.getAttribute("tabindex"),muted:x.classList.contains("bg-muted"),foreground:x.classList.contains("text-foreground"),opacity:x.classList.contains("opacity-50")}))};
}

if(self){
 const route=readFileSync(new URL("../../src/routes/bills/index.tsx",import.meta.url),"utf8"),css=readFileSync(new URL("../../src/styles.css",import.meta.url),"utf8");
 const fixed='aria-disabled="true" className="rounded-md border bg-muted px-4 py-2 text-foreground cursor-not-allowed"';
 assert.equal(route.split(fixed).length-1,2);assert.ok(route.includes(fixed+">Previous</span>")&&route.includes(fixed+">Next</span>"));assert.ok(!route.includes('className="rounded-md border px-4 py-2 opacity-50"'));
 const token=name=>{const re=new RegExp("--"+name+":\\s*(oklch\\([^;]+\\))");const value=css.match(re)?.[1];assert.ok(value,name);return value;};
 const cream=token("tx-cream"),ink=token("tx-ink"),muted=token("muted");
 const browser=await chromium.launch({headless:true});
 try{const page=await browser.newPage({viewport:{width:390,height:900}});
  for(const fixedMode of [false,true]){
   const styles='<style>body{background:'+cream+';color:'+ink+';font:16px sans-serif;}span{display:inline-block;padding:8px 16px;border:1px solid #ccc;}span.leg{opacity:.5}span.fixed{background:'+muted+';color:'+ink+';cursor:not-allowed}</style>';
   await page.setContent('<html lang="en"><head><title>Pagination contrast fixture</title>'+styles+'</head><body><main><h1>Bills</h1><nav aria-label="Bill results pages"><span class="'+(fixedMode?'fixed" aria-disabled="true':'leg')+'" id="previous">Previous</span><span class="'+(fixedMode?'fixed" aria-disabled="true':'leg')+'" id="next">Next</span></nav></main></body></html>');
   await page.addScriptTag({path:axePath});
   const audit=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:"rule",values:["color-contrast"]}}));
   const nodes=audit.violations.flatMap(v=>v.nodes.flatMap(n=>n.target.flat(Infinity)));
   for(const id of ["previous","next"]){
    const proof=await page.evaluate(measure,"#"+id);
    assert.equal(proof.tag,"span");assert.equal(proof.href,null);assert.equal(proof.tabIndex,-1);
    if(fixedMode){assert.ok(proof.ratio>=4.5,JSON.stringify(proof));assert.equal(proof.opacity,1);assert.equal(proof.disabled,"true");assert.ok(!nodes.includes("#"+id));}
    else{assert.ok(proof.ratio<4.5,JSON.stringify(proof));assert.ok(nodes.includes("#"+id),"old disabled text must fail actual axe at "+id);}
   }
  }
 }finally{await browser.close();}
 console.log("Actual prior-opacity two-span axe failure, actual readable fixed ratio >=4.5 and noninteractive semantics passed");
}else{
 const worker=process.env.KTR_EXPECTED_WORKER_VERSION, account=process.env.CLOUDFLARE_ACCOUNT_ID, token=process.env.CLOUDFLARE_API_TOKEN;
 assert.match(worker??"",/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??"",/^[0-9a-f]{32}$/);assert.ok(token);
 const current=async()=>{
  const r=await fetch("https://api.cloudflare.com/client/v4/accounts/"+account+"/workers/scripts/keeptxred-site/deployments",{headers:{Authorization:"Bearer "+token,Accept:"application/json"},signal:AbortSignal.timeout(15000)});
  assert.equal(r.status,200);const j=await r.json();assert.equal(j.success,true);const d=j.result?.deployments?.[0];
  assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);
  return {id:d.id,worker};
 };

 const opening=await current(),out=resolve("artifacts/ktr-bills-final-contrast");await mkdir(out,{recursive:true});
 const browser=await chromium.launch({headless:true}),row={origin:pub,path:"/bills",width:390,pass:false};let closing=null;
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:900},serviceWorkers:"block"});let navigations=0;
  await ctx.route("**/*",r=>{const q=r.request(),u=new URL(q.url());if(q.isNavigationRequest()&&u.pathname==="/bills")navigations++;return q.method()==="GET"&&u.origin===pub&&(!q.isNavigationRequest()||u.pathname==="/bills")?r.continue():r.abort();});
  const page=await ctx.newPage(),errors=[];page.on("pageerror",()=>errors.push(true));const url=pub+"/bills";
  const res=await page.goto(url,{waitUntil:"domcontentloaded",timeout:30000});assert.equal(res?.status(),200);assert.equal(page.url(),url);assert.equal(navigations,1);
  const raw=await page.evaluate(snapshot,await res.text());check(raw);
  const q=page.getByRole("textbox",{name:"Search Texas bills"});await q.waitFor({state:"visible",timeout:5000});await q.focus();assert.equal(await q.inputValue(),"");assert.ok(await q.evaluate(el=>document.activeElement===el));row.searchFocus=true;
  const shown=await page.evaluate(snapshot,null);check(shown);assert.deepEqual(parity(shown),parity(raw));
  const disabled='nav[aria-label="Bill results pages"] span[aria-disabled="true"]',item=page.locator(disabled);assert.equal(await item.count(),1);assert.ok(await item.isVisible());
  const proof=await page.evaluate(measure,disabled);assert.ok(proof.ratio>=4.5&&proof.opacity===1&&proof.tag==="span"&&proof.tabIndex===-1&&proof.href===null&&proof.disabled==="true",JSON.stringify(proof));row.contrast=proof;
  await page.addScriptTag({path:axePath});const audit=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));assert.equal(shown.width,390);assert.ok(shown.scroll<=390&&shown.body<=390);assert.ok(audit.passes.length>0);assert.deepEqual(audit.violations.map(x=>x.id),[]);assert.equal(errors.length,0);assert.equal(navigations,1);
  row.axe={passes:audit.passes.length,violations:audit.violations.map(x=>x.id),incomplete:audit.incomplete.map(x=>x.id)};row.receipt=parity(shown);row.navigations=navigations;await item.scrollIntoViewIfNeeded();await page.screenshot({path:resolve(out,"public-bills-390.png"),animations:"disabled"});row.screenshot="public-bills-390.png";row.pass=true;
  await ctx.close();closing=await current();assert.deepEqual(closing,opening);
 }catch(e){row.error=String(e.message).slice(0,900);}
 finally{await browser.close();await writeFile(resolve(out,"report.json"),JSON.stringify({worker,opening,closing,rows:[row],verificationOnly:true,deepBillQuery:false,filterSubmitted:false},null,2)+"\n");}
 assert.ok(row.pass&&closing,JSON.stringify(row));
}
