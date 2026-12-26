import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const pub="https://keeptxred.com", direct="https://keeptxred-site.freddy-coppola.workers.dev";
const cases=[
  {
    "id": "6a500b2ff2038250b80cad63",
    "path": "/shop/6a500b2ff2038250b80cad63",
    "title": "Keep Texas Red Longhorn Skull Tee",
    "copy": "A lightweight 4.3 oz cotton crew-neck tee with a vintage Keep Texas Red longhorn skull design. Ribbed collar, shoulder tape and side seams help retain shape. Machine wash cold, tumble dry low, do not bleach or dry-clean, and iron on low heat.",
    "snippet": "A lightweight 4.3 oz cotton crew-neck tee with a vintage Keep Texas Red longhorn skull design.",
    "choice": "The longhorn skull and vintage typography are the central design features. The published 4.3 oz fabric is this tee’s own specification. For a relaxed garment-dyed alternative, compare the outline-and-star design; its exact current fabric weight is not reconfirmed.",
    "check": "Compare the selected size against a tee you already wear comfortably before ordering. Fabric weight does not establish the garment's measurements or guarantee a particular fit.",
    "compare": "/shop/6a442df46ffc0e3b360ce6bd",
    "label": "Garment-dyed outline-and-star tee"
  },
  {
    "id": "6a550682b08986747003b066",
    "path": "/shop/6a550682b08986747003b066",
    "title": "Keep Texas Red Retro Texas Sunset T-Shirt",
    "copy": "Lightweight softstyle crew-neck tee with a retro Texas sunset and Keep Texas Red lettering. Ring-spun cotton content varies by color blend. Tubular knit, ribbed collar and shoulder tape. Wash cold with similar colors, tumble dry low, do not bleach or dry-clean, and iron on low heat.",
    "snippet": "Lightweight softstyle crew-neck tee with a retro Texas sunset and Keep Texas Red lettering.",
    "choice": "The retro sunset lettering, rather than a plain Texas outline, is the main visual difference. Choose this softstyle construction for a lightweight tee, or compare the outline-and-star design for a relaxed garment-dyed alternative; its exact current fabric weight is not reconfirmed.",
    "check": "Different colors can have different fiber blends. Choose the specific color first, then check its available sizes and price; do not assume every color combination has the same composition or cost.",
    "compare": "/shop/6a442df46ffc0e3b360ce6bd",
    "label": "Garment-dyed outline-and-star tee"
  },
  {
    "id": "6a466888b706a0bfc50e0a2e",
    "path": "/shop/6a466888b706a0bfc50e0a2e",
    "title": "Keep TX Red Texas Flag Outline T-Shirt",
    "copy": "Lightweight ring-spun cotton tee with the Texas flag outline, steer skull and Keep TX Red lettering. The published fabric weight is 153 g/m². Tubular knit, ribbed collar and shoulder tape. Machine wash cold with similar colors, tumble dry low, do not bleach or dry-clean, and iron on low heat.",
    "snippet": "Lightweight ring-spun cotton tee with the Texas flag outline, steer skull and Keep TX Red lettering.",
    "choice": "This tee combines the flag-shaped state outline, steer skull and lettering in one graphic. Its own published 153 g/m² fabric weight is about 4.5 oz/yd². Compare the garment-dyed state-outline design for a different graphic and cut; its exact current fabric weight is not reconfirmed.",
    "check": "Fabric weight is not a measure of print durability or fit. Review the chosen color's image for contrast with the flag design and check the available size before buying.",
    "compare": "/shop/6a442df46ffc0e3b360ce6bd",
    "label": "Garment-dyed outline-and-star tee"
  },
  {
    "id": "6a442df46ffc0e3b360ce6bd",
    "path": "/shop/6a442df46ffc0e3b360ce6bd",
    "title": "Keep Texas Red Texas Outline & Star T-Shirt",
    "copy": "Heavyweight garment-dyed tee with relaxed fit, Texas outline, star and brushstroke lettering. The current shortened listing reports a sewn-in label and double-needle seams.",
    "snippet": "Heavyweight garment-dyed tee with relaxed fit, Texas outline, star and brushstroke lettering. The current shortened listing reports a sewn-in label and double-needle seams.",
    "choice": "The December 8 supplier-source review recorded 6.1 oz ring-spun US cotton for this exact product. The current shortened description does not reconfirm the precise weight, fiber content or care instructions; ask customer support if those details matter.",
    "check": "Select an actual enabled color and size below and compare the price. The relaxed-cut description is not a measured size chart and does not guarantee fit.",
    "compare": "/shop/6a466888b706a0bfc50e0a2e",
    "label": "Texas flag-outline tee — an alternative graphic"
  }
];
const self=process.argv.includes("--self-test");
function check(d,c){
 assert.equal(d.main,1);assert.equal(d.lang,"en");assert.deepEqual(d.title,[c.title+" | Keep Texas Red Shop"]);
 assert.deepEqual(d.canonical,[pub+c.path]); assert.deepEqual(d.h1,[c.title]);
 assert.deepEqual(d.description,[c.snippet]);assert.ok(c.snippet.length<=175&&/[.!?]$/.test(c.snippet));
 assert.ok(d.robots.every(value=>!String(value).toLowerCase().includes("noindex")));
 assert.equal(d.products.length,1);const [p]=d.products;assert.equal(p.url,pub+c.path);assert.equal(p.description,c.copy);
 assert.equal(p.offers?.["@type"],"Offer");assert.equal(p.offers.url,pub+c.path);assert.equal(p.offers.priceCurrency,"USD");
 assert.match(p.offers.price,/^\d+\.\d\d$/);assert.match(d.price,/^\$[\d,]+\.\d{2}$/);
 assert.equal(Number(d.price.replace(/[^0-9.]/g,"")),Number(p.offers.price));
 assert.match(d.option,/^Selected option:\s*\S/i);assert.ok(d.madeToOrder);
 for(const link of [c.compare,"/shipping-policy","/return-refund-policy","/contact"])assert.ok(d.links.includes(link),link);
 assert.ok(d.mainText.includes(c.copy));assert.ok(d.mainText.includes("Is this the right item for you?"));assert.ok(d.mainText.includes("Available options and prices"));
 assert.ok(d.guide.includes(c.choice)&&d.guide.includes(c.check)&&d.guide.some(x=>x.includes(c.label)));
 assert.ok(d.guide.some(x=>x.includes("it is not a claim of hands-on testing")));
 assert.ok(!/The design reads from across a room and|Vacuum insulated body with clear push-|locks in temperatures/.test(d.mainText));
 if(c.path!=="/shop/6a442df46ffc0e3b360ce6bd")assert.ok(!/6\.1 oz|heavier garment|lighter than our/i.test(d.guide.join(" ")));
 assert.ok(d.optionRows.length>0);for(const row of d.optionRows){assert.equal(row.length,3);assert.ok(row[0].trim()&&row[1].trim());assert.match(row[2],/^\$[\d,]+\.\d{2}(?: – \$[\d,]+\.\d{2})?$/);}
}
function parity(d){return {title:d.title,h1:d.h1,canonical:d.canonical,description:d.description,guide:d.guide,optionRows:d.optionRows,price:d.price,option:d.option,products:d.products};}
function responsive(d,width,audit){assert.equal(d.width,width);assert.ok(d.scroll<=width&&d.body<=width,"horizontal overflow");assert.ok(audit.passes.length>0);assert.deepEqual(audit.violations.map(x=>({id:x.id,targets:x.nodes?.map(n=>n.target)})),[]);}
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
 guide:[...main.querySelectorAll('section[aria-labelledby="buying-guide"] p')].map(txt),
 optionRows:[...main.querySelectorAll('section[aria-labelledby="buying-guide"] tbody tr')].map(r=>[...r.cells].map(txt)),
 mainText:main.textContent.replace(/\s+/g," ").trim(),
 cartOpener:a('button[aria-label^="Open bag,"]').map(e=>({ready:e.getAttribute('data-cart-ready'),disabled:e.hasAttribute('disabled'),type:e.getAttribute('type')})),
 links:[...new Set([...main.querySelectorAll("a[href]")].flatMap(x=>{
  try{const u=new URL(x.getAttribute("href"),"https://keeptxred.com");return u.origin==="https://keeptxred.com"?[u.pathname]:[];}catch{return [];}
 }))]};
}

if(self){
 for(const c of cases){
 const d={main:1,lang:"en",title:[c.title+" | Keep Texas Red Shop"],canonical:[pub+c.path],h1:[c.title],description:[c.snippet],robots:["index,follow"],products:[{url:pub+c.path,description:c.copy,offers:{"@type":"Offer",url:pub+c.path,priceCurrency:"USD",price:"12.34"}}],price:"$12.34",option:"Selected option: fixture",madeToOrder:true,links:[c.compare,"/shipping-policy","/return-refund-policy","/contact"],guide:[c.choice,c.check,c.label,"it is not a claim of hands-on testing"],mainText:c.copy+" Is this the right item for you? Available options and prices",optionRows:[["Standard option","20 oz","$12.34"]],width:390,scroll:390,body:390};
 check(d,c);responsive(d,390,{passes:[{}],violations:[]});
 for(const bad of [{h1:[]},{description:["truncated…"]},{canonical:[pub]},{robots:["noindex"]},{products:[]},{price:"$90.00"},{option:"Selected option:"},{guide:[]},{optionRows:[]},{links:[]},{mainText:d.mainText+" locks in temperatures"}])assert.throws(()=>check({...d,...bad},c));
 for(const bad of [{scroll:391},{body:391}])assert.throws(()=>responsive({...d,...bad},390,{passes:[{}],violations:[]}));
 assert.throws(()=>responsive(d,390,{passes:[{}],violations:[{id:"contrast"}]}));
 }
 console.log("Four exact product positives and 56 negative source/offer/semantic/responsive controls passed");
}else{
 const worker=process.env.KTR_EXPECTED_WORKER_VERSION, account=process.env.CLOUDFLARE_ACCOUNT_ID, token=process.env.CLOUDFLARE_API_TOKEN;
 assert.match(worker??"",/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??"",/^[0-9a-f]{32}$/);assert.ok(token);
 const current=async()=>{
  const r=await fetch("https://api.cloudflare.com/client/v4/accounts/"+account+"/workers/scripts/keeptxred-site/deployments",{headers:{Authorization:"Bearer "+token,Accept:"application/json"},signal:AbortSignal.timeout(15000)});
  assert.equal(r.status,200);const j=await r.json();assert.equal(j.success,true);const d=j.result?.deployments?.[0];
  assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);
  return {id:d.id,worker};
 };
 const opening=await current(),out=resolve("artifacts/ktr-shop-companions-11-46-51-73");await mkdir(out,{recursive:true});
 const require=createRequire(import.meta.url),{chromium}=require("playwright-core"),axePath=require.resolve("axe-core/axe.min.js");
 const browser=await chromium.launch({headless:true}),rows=[];
 async function visit(origin,c,width){
  const row={origin,route:c.path,width,pass:false};rows.push(row);
  const ctx=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",extraHTTPHeaders:origin===direct?{"x-keeptxred-deployment-smoke":"canonical"}:{}});
  try{
   await ctx.route("**/*",r=>{const q=r.request(),u=new URL(q.url());return q.method()==="GET"&&[origin,pub].includes(u.origin)&&(!q.isNavigationRequest()||u.pathname===c.path)?r.continue():r.abort();});
   const page=await ctx.newPage(),errors=[];page.on("pageerror",()=>errors.push(true));
   const url=origin+c.path+"?protected-verification="+worker,res=await page.goto(url,{waitUntil:"domcontentloaded",timeout:30000});
   assert.equal(res?.status(),200);assert.equal(page.url(),url);
   const raw=await page.evaluate(snapshot,await res.text());check(raw,c);
   await page.locator('button[data-cart-ready="true"]:not([disabled])').waitFor({state:"visible",timeout:20000});
   const rendered=await page.evaluate(snapshot,null);check(rendered,c);assert.deepEqual(parity(rendered),parity(raw));
   const guide=page.getByRole("heading",{name:"Is this the right item for you?"});assert.ok(await guide.isVisible());
   const compare=page.locator('section[aria-labelledby="buying-guide"] a');assert.equal(await compare.count(),1);assert.ok(await compare.isVisible());
   assert.equal(await compare.innerText(),c.label);assert.ok(await page.getByRole("heading",{name:"Available options and prices"}).isVisible());
   await page.addScriptTag({path:axePath});const audit=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));
   responsive(rendered,width,audit);row.axe={passes:audit.passes.length,violations:audit.violations.map(x=>x.id),incomplete:audit.incomplete.map(x=>x.id)};
   assert.equal(errors.length,0);row.receipt=parity(rendered);row.visibleGuide=true;
   const file=(origin===pub?"public":"direct")+"-"+c.id+"-"+width+".png";await guide.scrollIntoViewIfNeeded();await page.screenshot({path:resolve(out,file),animations:"disabled"});row.screenshot=file;row.pass=true;
  }catch(e){row.error=String(e.message).slice(0,500);}finally{await ctx.close();}
 }
 let closing=null;
 try{for(const c of cases)for(const origin of [pub,direct])for(const width of [320,390,1440])await visit(origin,c,width);closing=await current();assert.deepEqual(closing,opening);}
 finally{await browser.close();await writeFile(resolve(out,"report.json"),JSON.stringify({worker,opening,closing,rows,verificationOnly:true,purchaseAttempted:false},null,2)+"\n");}
 assert.equal(rows.length,24);assert.ok(rows.every(x=>x.pass),JSON.stringify(rows.filter(x=>!x.pass)));
}
