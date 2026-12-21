import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const pub="https://keeptxred.com", direct="https://keeptxred-site.freddy-coppola.workers.dev";
const path="/shop/6a500b2ff2038250b80cad63", compare="/shop/6a442df46ffc0e3b360ce6bd", inbound="/shop/6a52e202fd678250810a14fd";
const links=[compare,"/shipping-policy","/return-refund-policy","/contact"];
const self=process.argv.includes("--self-test");
function check(d){
 assert.equal(d.main,1);assert.equal(d.lang,"en");
 assert.deepEqual(d.title,["Keep Texas Red Longhorn Skull Tee | Keep Texas Red Shop"]);
 assert.deepEqual(d.canonical,[pub+path]); assert.equal(d.h1.length,1); assert.match(d.h1[0],/longhorn skull tee/i);
 assert.equal(d.description.length,1); assert.ok(d.description[0].trim()&&d.description[0].length<=160);
 assert.ok(d.robots.every(value=>!String(value).toLowerCase().includes("noindex")));
 assert.equal(d.products.length,1);const [p]=d.products;assert.equal(p.url,pub+path);
 assert.match(p.description,/4\.3 oz/i);
 assert.equal(p.offers?.["@type"],"Offer");assert.equal(p.offers.url,pub+path);assert.equal(p.offers.priceCurrency,"USD");
 assert.equal(typeof p.offers.price,"string");assert.match(p.offers.price,/^\d+\.\d\d$/);assert.match(d.price,/^\$[\d,]+\.\d{2}$/);
 assert.equal(Number(d.price.replace(/[^0-9.]/g,"")),Number(p.offers.price));
 assert.match(d.option,/^Selected option:\s*\S/i);assert.ok(d.madeToOrder);
 for(const link of links)assert.ok(d.links.includes(link),link);
}
function initialState(d){
 const p=d.products[0];return {canonical:d.canonical,option:d.option,price:d.price,offer:p.offers};
}
function checkParity(raw,hydrated){assert.deepEqual(initialState(hydrated),initialState(raw));}
function checkResponsive(d,width,audit){
 assert.equal(d.width,width);assert.ok(d.scroll<=width&&d.body<=width,"horizontal overflow");
 assert.ok(audit.passes.length>0);assert.deepEqual(audit.violations.map(x=>x.id),[]);
}
function checkInbound(data){assert.deepEqual(data.canonical,[pub+inbound]);assert.ok(data.links.includes(path));}
function snapshot(raw){
 const d=raw ? new DOMParser().parseFromString(raw,"text/html") : document;
 const a=s=>[...d.querySelectorAll(s)], txt=x=>x.textContent.trim();
 const main=d.querySelector("main")||d.body;
 return {main:a("main").length,lang:d.documentElement.lang,title:a("title").map(txt),
 width:raw?null:innerWidth,scroll:raw?null:d.documentElement.scrollWidth,body:raw?null:d.body.scrollWidth,
 canonical:a("link[rel=canonical]").map(x=>x.getAttribute("href")),h1:a("h1").map(txt),
 description:a("meta[name=description]").map(x=>x.content),robots:a("meta[name=robots]").map(x=>x.content),
 products:a('script[type="application/ld+json"]').flatMap(x=>{const j=JSON.parse(x.textContent);return j["@graph"]??(Array.isArray(j)?j:[j]);}).filter(x=>x["@type"]==="Product"),
 price:a("main div[aria-live=polite]").map(txt).find(x=>x.startsWith("$"))??"",
 option:a("main p").map(txt).find(x=>x.startsWith("Selected option:"))??"",
 madeToOrder:/made to order/i.test(main.textContent),
 links:[...new Set([...main.querySelectorAll("a[href]")].flatMap(x=>{
  try{const u=new URL(x.getAttribute("href"),"https://keeptxred.com");return u.origin==="https://keeptxred.com"?[u.pathname]:[];}catch{return [];}
 }))]};
}
if(self){
 const d={main:1,lang:"en",title:["Keep Texas Red Longhorn Skull Tee | Keep Texas Red Shop"],width:390,scroll:390,body:390,canonical:[pub+path],h1:["Keep Texas Red Longhorn Skull Tee"],description:["A sample listing."],robots:[],price:"$19.10",option:"Selected option: test variation",madeToOrder:true,links,products:[{url:pub+path,description:"4.3 oz sample",offers:{"@type":"Offer",url:pub+path,priceCurrency:"USD",price:"19.10"}}]};
 check(d); checkParity(d,d);const goodAxe={passes:[{}],violations:[]};checkResponsive(d,390,goodAxe);
 for(const modified of [{main:0},{main:2},{lang:""},{lang:"es"},{title:[]},{title:["one","two"]},{products:[{...d.products[0],offers:{...d.products[0].offers,price:19.10}}]}])assert.throws(()=>check({...d,...modified}));
 for(const modified of [{width:389},{scroll:391},{body:391}])assert.throws(()=>checkResponsive({...d,...modified},390,goodAxe));
 assert.throws(()=>checkResponsive(d,390,{passes:[],violations:[]}));
 assert.throws(()=>checkResponsive(d,390,{passes:[{}],violations:[{id:"fixture"}]}));
 for(const modified of [{canonical:[pub+compare]},{option:"Selected option: other"},{price:"$20.10"},{products:[{...d.products[0],offers:{...d.products[0].offers,price:"20.10"}}]}])assert.throws(()=>checkParity(d,{...d,...modified}));
 checkInbound({canonical:[pub+inbound],links:[path]});
 for(const bad of [{canonical:[]},{canonical:[pub+compare]},{option:"Selected option:"},{price:"$29.10"},{products:[]},{description:[""]},{robots:["noindex"]},{madeToOrder:false},...links.map(link=>({links:links.filter(x=>x!==link)}))])assert.throws(()=>check({...d,...bad}));
 assert.throws(()=>checkInbound({canonical:[pub+inbound],links:[]}));assert.throws(()=>checkInbound({canonical:[pub+compare],links:[path]}));
 console.log("PASS scoped Row 11 offer, canonical, shipping/refund, comparison and reciprocal fixture");
} else {
 const worker=process.env.KTR_EXPECTED_WORKER_VERSION, account=process.env.CLOUDFLARE_ACCOUNT_ID, token=process.env.CLOUDFLARE_API_TOKEN;
 assert.match(worker??"",/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??"",/^[0-9a-f]{32}$/);assert.ok(token);
 const current=async()=>{
  const r=await fetch("https://api.cloudflare.com/client/v4/accounts/"+account+"/workers/scripts/keeptxred-site/deployments",{headers:{Authorization:"Bearer "+token,Accept:"application/json"},signal:AbortSignal.timeout(15000)});
  assert.equal(r.status,200);const j=await r.json();assert.equal(j.success,true);const d=j.result?.deployments?.[0];
  assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);
  return {id:d.id,worker};
 };
 const opening=await current(), out=resolve("artifacts/ktr-row11-shop-responsive");
 await mkdir(out,{recursive:true});
 const require=createRequire(import.meta.url), {chromium}=require("playwright-core"), axePath=require.resolve("axe-core/axe.min.js");
 const browser=await chromium.launch({headless:true});
 const rows=[];
 async function visit(origin,route,width,verify){
  const row={origin,route,width,pass:false}; rows.push(row);
  const ctx=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",extraHTTPHeaders:origin===direct?{"x-keeptxred-deployment-smoke":"canonical"}:{}});
  try{
   await ctx.route("**/*",r=>{
    const q=r.request(),u=new URL(q.url());
    return q.method()==="GET" && [origin,pub].includes(u.origin) && (!q.isNavigationRequest()||u.pathname===route) ? r.continue():r.abort();
   });
   const page=await ctx.newPage(), errors=[];page.on("pageerror",()=>errors.push(true));
   const url=origin+route+"?protected-verification="+worker, res=await page.goto(url,{waitUntil:"domcontentloaded",timeout:20000});
   assert.equal(res?.status(),200);assert.equal(page.url(),url);
   const raw=await page.evaluate(snapshot,await res.text());verify(raw);
   if(route===path)await page.getByText(/^Selected option:/).waitFor({timeout:5000});
   const hydrated=await page.evaluate(snapshot,null);verify(hydrated);
   if(route===path){
    checkParity(raw,hydrated);
    await page.addScriptTag({path:axePath});
    const audit=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));
    checkResponsive(hydrated,width,audit);
    row.axe={passes:audit.passes.length,violations:audit.violations.map(x=>x.id),incomplete:audit.incomplete.map(x=>x.id)};
   }
   assert.equal(errors.length,0);
   const file=(origin===pub?"public":"direct")+"-"+(route===inbound?"inbound":width)+".png";
   await page.screenshot({path:resolve(out,file),animations:"disabled"});row.screenshot=file;row.pass=true;
  }catch(e){row.error=String(e.message).slice(0,300);}finally{await ctx.close();}
 }
 let closing=null;
 try {
  for (const origin of [pub,direct]) for(const width of [320,390,1440])await visit(origin,path,width,check);
  await visit(pub,inbound,390,checkInbound);closing=await current();assert.deepEqual(closing,opening);
 } finally {
  await browser.close();
  await writeFile(resolve(out,"report.json"),JSON.stringify({worker,opening,closing,rows,verificationOnly:true,purchaseAttempted:false},null,2)+"\n");
 }
 assert.equal(rows.length,7);assert.ok(rows.every(x=>x.pass),JSON.stringify(rows.filter(x=>!x.pass)));
}
