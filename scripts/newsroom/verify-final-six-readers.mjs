import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
const pub="https://keeptxred.com",direct="https://keeptxred-site.freddy-coppola.workers.dev";
const cases=[
  {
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
  },
  {
    "path": "/terms-of-service",
    "title": "Terms of Service | Keep TX Red",
    "description": "Terms governing use of KeepTXRed.com, its editorial content, calculators, shop, checkout, and made-to-order merchandise.",
    "h1": "Terms of Service",
    "schema": [],
    "kind": "terms",
    "markers": [
      "provided for general informational purposes",
      "not legal, tax, financial",
      "applicable charge will be refunded",
      "does not receive or store your complete card number",
      "without limiting consumer rights"
    ],
    "links": [
      "https://keeptxred.com/privacy",
      "https://keeptxred.com/contact",
      "https://keeptxred.com/shipping-policy",
      "https://keeptxred.com/return-refund-policy",
      "https://keeptxred.com/shop"
    ]
  },
  {
    "path": "/news/texas-gun-laws-explained",
    "title": "Texas Gun Laws: Carry, Ownership & Limits | Keep TX Red",
    "description": "Current Texas firearm law: state and federal restrictions, the 2022 age-related ruling, private-property notices, licensing and safe storage.",
    "h1": "Texas Gun Laws Explained: What Every Texas Resident Should Know",
    "schema": [
      "NewsArticle",
      "BreadcrumbList",
      "FAQPage"
    ],
    "kind": "article",
    "modified": "2026-11-25",
    "published": "2026-07-15",
    "markers": [
      "August 25, 2022 federal district court opinion",
      "No. 4:21-cv-1245-P",
      "broader November 25 review date unchanged",
      "not individualized legal advice"
    ],
    "links": [
      "https://www.govinfo.gov/app/details/USCOURTS-txnd-4_21-cv-01245/USCOURTS-txnd-4_21-cv-01245-0",
      "https://www.govinfo.gov/content/pkg/USCOURTS-txnd-4_21-cv-01245/pdf/USCOURTS-txnd-4_21-cv-01245-0.pdf",
      "https://sll.texas.gov/faqs/permitless-carry-guns",
      "https://www.dps.texas.gov/section/handgun-licensing/faq/eligibility-faqs",
      "https://capitol.texas.gov/BillLookup/History.aspx?LegSess=87R&Bill=HB1927",
      "https://keeptxred.com/laws/topic/gun-carry-law",
      "https://keeptxred.com/news/constitutional-carry-one-year-later"
    ]
  },
  {
    "path": "/news/texas-border-policy-full-guide",
    "title": "Texas Border Policy: Lone Star & SB 4 | Keep TX Red",
    "description": "A source-based guide to state and federal responsibilities, Operation Lone Star, 2026 reimbursement approval, SB 4 litigation and official spending records.",
    "h1": "Texas Border Policy: Operation Lone Star, SB 4 and State Spending",
    "schema": [
      "NewsArticle",
      "BreadcrumbList",
      "FAQPage"
    ],
    "kind": "article",
    "modified": "2026-12-24",
    "published": "2026-06-27",
    "markers": [
      "approval should not be represented as cash already received",
      "procedural decision was not a final merits determination",
      "Article IX §7.10",
      "competent legal advice for a specific matter"
    ],
    "links": [
      "https://www.govinfo.gov/app/details/USCOURTS-ca5-24-50149/USCOURTS-ca5-24-50149-2",
      "https://www.tmcec.com/wp-content/uploads/2026/05/26-50418_documents.pdf",
      "https://www.cornyn.senate.gov/wp-content/uploads/2026/12/Border-Reimbursement-Letter-Final.pdf",
      "https://www.govinfo.gov/content/pkg/PLAW-119publ21/html/PLAW-119publ21.htm",
      "https://www.lbb.texas.gov/Documents/Appropriations_Bills/89/Final/General_Appropriations_Act_2026_2027.pdf",
      "https://keeptxred.com/data/border-security",
      "https://keeptxred.com/policy/border-security",
      "https://comptroller.texas.gov/about/media-center/news/20260921-texas-comptroller-huffines-announces-75-billion-border-reimbursement-calls-it-step-one-in-repaying-texas-1789754054460"
    ]
  },
  {
    "path": "/shop/6a45407bf91b2ba6ea0c1afc",
    "title": "Keep Texas Red Embroidered Texas Cap | Keep Texas Red Shop",
    "description": "Low-profile, unstructured cap with Texas outline embroidery, cotton twill construction, reinforced inside seams and adjustable hook-and-loop closure.",
    "h1": "Keep Texas Red Embroidered Texas Cap",
    "schema": [
      "Product",
      "BreadcrumbList"
    ],
    "kind": "cap",
    "markers": [
      "One size is not a measured head-circumference range",
      "Buying advice compares the published product specifications",
      "Available options and prices",
      "Made to order"
    ],
    "links": [
      "https://keeptxred.com/contact",
      "https://keeptxred.com/shipping-policy",
      "https://keeptxred.com/return-refund-policy",
      "https://keeptxred.com/shop/6a442df46ffc0e3b360ce6bd"
    ]
  },
  {
    "path": "/news/constitutional-carry-one-year-later",
    "title": "Texas Constitutional Carry: Law & Limits | Keep TX Red",
    "description": "Understand Texas permitless handgun carry under HB 1927, the later age-related court ruling and limits that remain under state and federal law.",
    "h1": "Constitutional Carry in Texas: What the Law Actually Says",
    "schema": [
      "NewsArticle",
      "BreadcrumbList",
      "FAQPage"
    ],
    "kind": "article",
    "modified": "2026-11-25",
    "published": "2026-06-12",
    "markers": [
      "August 25, 2022 federal district court opinion",
      "No. 4:21-cv-1245-P",
      "broader November 25 review date unchanged",
      "not individualized legal advice"
    ],
    "links": [
      "https://www.govinfo.gov/app/details/USCOURTS-txnd-4_21-cv-01245/USCOURTS-txnd-4_21-cv-01245-0",
      "https://www.govinfo.gov/content/pkg/USCOURTS-txnd-4_21-cv-01245/pdf/USCOURTS-txnd-4_21-cv-01245-0.pdf",
      "https://sll.texas.gov/faqs/permitless-carry-guns",
      "https://www.dps.texas.gov/section/handgun-licensing/faq/eligibility-faqs",
      "https://capitol.texas.gov/BillLookup/History.aspx?LegSess=87R&Bill=HB1927",
      "https://keeptxred.com/laws/topic/gun-carry-law",
      "https://keeptxred.com/news/texas-gun-laws-explained"
    ]
  }
];
const capCopy="Low-profile, unstructured cap with Texas outline embroidery, cotton twill construction, reinforced inside seams and adjustable hook-and-loop closure. Spot clean with warm water and dish soap; use a soft-bristled brush for stubborn marks. Do not soak the entire cap.";
const self=process.argv.includes("--self-test");
const normalized=value=>{const u=new URL(value,pub);u.hash="";if(u.pathname!=="/")u.pathname=u.pathname.replace(/\/$/,"");return u.href;};
function check(d,c){
 assert.equal(d.main,1);assert.equal(d.lang,"en");assert.deepEqual(d.title,[c.title]);assert.deepEqual(d.h1,[c.h1]);assert.deepEqual(d.canonical,[pub+c.path]);assert.deepEqual(d.description,[c.description]);assert.ok(d.robots.every(x=>!String(x).toLowerCase().includes("noindex")));
 for(const m of c.markers)assert.ok(d.text.toLowerCase().includes(m.toLowerCase()),"missing visible reader marker: "+m);
 for(const v of c.links)assert.ok(d.links.map(normalized).includes(normalized(v)),"missing exact source/related link: "+v);
 for(const type of c.schema)assert.ok(d.schema.some(x=>x["@type"]===type),type);
 if(c.kind==="article"){
  const news=d.schema.filter(x=>x["@type"]==="NewsArticle");assert.equal(news.length,1);
  assert.ok(String(news[0].datePublished).startsWith(c.published));assert.ok(String(news[0].dateModified).startsWith(c.modified));
  assert.equal(d.schema.filter(x=>x["@type"]==="FAQPage").length,1);
 }
 if(c.kind==="cap"){
  const p=d.schema.filter(x=>x["@type"]==="Product");assert.equal(p.length,1);assert.equal(p[0].url,pub+c.path);assert.equal(p[0].description,capCopy);
  assert.equal(p[0].offers?.priceCurrency,"USD");assert.match(p[0].offers?.price,/^\d+\.\d\d$/);assert.match(d.price,/^\$[\d,]+\.\d{2}$/);assert.equal(Number(d.price.replace(/[^0-9.]/g,"")),Number(p[0].offers.price));
  assert.match(d.option,/^Selected option:\s*\S/i);assert.ok(d.optionRows.length>0);for(const row of d.optionRows){assert.equal(row.length,3);assert.ok(row.every(x=>x.trim()));assert.match(row[2],/^\$[\d,]+\.\d{2}(?: – \$[\d,]+\.\d{2})?$/);}
  assert.ok(d.text.includes(capCopy));
 }
 if(c.kind==="bills"){
  assert.equal(d.billCards.length,24);assert.equal(new Set(d.billCards.map(x=>x.id+" "+x.session)).size,24);for(const b of d.billCards){assert.match(b.id,/^(HB|SB)\s*\d+$/);assert.match(b.session,/\d+\((?:R|\d+)\)/);assert.ok(b.caption.trim());}
  assert.ok(Number(d.billCount.replace(/[^0-9]/g,""))>=24);assert.equal(d.page,"1");assert.deepEqual(d.searchInputs,[""]);assert.ok(d.searchButton);
 }
}
function responsive(d,w,a){assert.equal(d.width,w);assert.ok(d.scroll<=w&&d.body<=w,"horizontal overflow");assert.ok(a.passes.length>0);assert.deepEqual(a.violations.map(x=>({id:x.id,targets:x.nodes?.map(n=>n.target)})),[]);}
function snapshot(raw){
 const d=raw?new DOMParser().parseFromString(raw,"text/html"):document, a=s=>[...d.querySelectorAll(s)],txt=x=>x.textContent.trim().replace(/\s+/g," "),main=d.querySelector("main")||d.body;
 const billHeading=[...main.querySelectorAll("h2")].find(x=>txt(x)==="Recently updated Texas bills");
 const billCards=[...main.querySelectorAll('article button[aria-controls="bill-detail"]')].map(b=>{const card=b.closest("article");return {id:txt(b),caption:txt(card.querySelector("p")),session:[...card.querySelectorAll("span")].map(txt).find(x=>/\d+\((?:R|\d+)\)/.test(x))??""};});
 return {main:a("main").length,lang:d.documentElement.lang,title:a("title").map(txt),h1:a("h1").map(txt),canonical:a("link[rel=canonical]").map(x=>x.getAttribute("href")),description:a("meta[name=description]").map(x=>x.content),robots:a("meta[name=robots]").map(x=>x.content),text:txt(main),width:raw?null:innerWidth,scroll:raw?null:d.documentElement.scrollWidth,body:raw?null:d.body.scrollWidth,
 links:[...new Set([...main.querySelectorAll("a[href]")].map(x=>{try{return new URL(x.getAttribute("href"),"https://keeptxred.com").href;}catch{return "";}}).filter(Boolean))],
 schema:a('script[type="application/ld+json"]').flatMap(x=>{const j=JSON.parse(x.textContent);return j["@graph"]??(Array.isArray(j)?j:[j]);}),
 price:a("main div[aria-live=polite]").map(txt).find(x=>x.startsWith("$"))??"",option:a("main p").map(txt).find(x=>x.startsWith("Selected option:"))??"",optionRows:[...main.querySelectorAll('section[aria-labelledby="buying-guide"] tbody tr')].map(r=>[...r.cells].map(txt)),billCards,billCount:billHeading?.parentElement.querySelector("p")?txt(billHeading.parentElement.querySelector("p")):"",page:main.querySelector('nav[aria-label="Bill results pages"] [aria-current="page"]')?txt(main.querySelector('nav[aria-label="Bill results pages"] [aria-current="page"]')):"",searchInputs:[...main.querySelectorAll('input[name="q"]')].map(x=>x.value),searchButton:[...main.querySelectorAll("form button")].some(b=>b.type==="submit"&&txt(b)==="Search bills")};
}
function parity(d,c){return {title:d.title,h1:d.h1,canonical:d.canonical,description:d.description,article:d.schema.filter(x=>x["@type"]==="NewsArticle").map(x=>[x.datePublished,x.dateModified]),cap:c.kind==="cap"?{price:d.price,option:d.option,optionRows:d.optionRows,offer:d.schema.find(x=>x["@type"]==="Product")?.offers}:null,bills:c.kind==="bills"?{cards:d.billCards,count:d.billCount,page:d.page}:null};}
if(self){
 for(const c of cases){
  const schema=c.schema.map(t=>t==="NewsArticle"?{"@type":t,datePublished:c.published,dateModified:c.modified}:t==="Product"?{"@type":t,url:pub+c.path,description:capCopy,offers:{priceCurrency:"USD",price:"12.34"}}:{"@type":t});
  const d={main:1,lang:"en",title:[c.title],h1:[c.h1],canonical:[pub+c.path],description:[c.description],robots:["index,follow"],text:c.markers.join(" ")+(c.kind==="cap"?" "+capCopy:""),links:c.links,schema,width:390,scroll:390,body:390,price:"$12.34",option:"Selected option: fixture",optionRows:[["White","One size","$12.34"]],billCards:Array.from({length:24},(_,i)=>({id:"HB "+(i+1),session:"90(R)",caption:"Sample bill"})),billCount:"24 bills",page:"1",searchInputs:[""],searchButton:true};
  check(d,c);responsive(d,390,{passes:[{}],violations:[]});
  for(const bad of [{main:0},{title:[]},{h1:[]},{canonical:[pub]},{description:[""]},{text:""},{links:[]},{robots:["noindex"]}])assert.throws(()=>check({...d,...bad},c));
  for(const bad of [{scroll:391},{body:391}])assert.throws(()=>responsive({...d,...bad},390,{passes:[{}],violations:[]}));
  assert.throws(()=>responsive(d,390,{passes:[{}],violations:[{id:"contrast"}]}));
  if(c.kind==="bills")for(const bad of [{billCards:d.billCards.slice(0,23)},{billCards:Array(24).fill(d.billCards[0])},{page:"2"},{searchInputs:["advanced"]}])assert.throws(()=>check({...d,...bad},c));
  if(c.kind==="article")assert.throws(()=>check({...d,schema:d.schema.map(x=>x["@type"]==="NewsArticle"?{...x,dateModified:"2099-01-01"}:x)},c));
  if(c.kind==="cap")assert.throws(()=>check({...d,price:"$99.99"},c));
 }
 console.log("Six exact reader controls and 74 negative controls passed");
}else{
 const worker=process.env.KTR_EXPECTED_WORKER_VERSION, account=process.env.CLOUDFLARE_ACCOUNT_ID, token=process.env.CLOUDFLARE_API_TOKEN;
 assert.match(worker??"",/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??"",/^[0-9a-f]{32}$/);assert.ok(token);
 const current=async()=>{
  const r=await fetch("https://api.cloudflare.com/client/v4/accounts/"+account+"/workers/scripts/keeptxred-site/deployments",{headers:{Authorization:"Bearer "+token,Accept:"application/json"},signal:AbortSignal.timeout(15000)});
  assert.equal(r.status,200);const j=await r.json();assert.equal(j.success,true);const d=j.result?.deployments?.[0];
  assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);
  return {id:d.id,worker};
 };
 const opening=await current(),out=resolve("artifacts/ktr-final-six-readers");await mkdir(out,{recursive:true});
 const require=createRequire(import.meta.url),{chromium}=require("playwright-core"),axePath=require.resolve("axe-core/axe.min.js");
 const browser=await chromium.launch({headless:true}),rows=[];
 async function visit(origin,c,w){
  const row={origin,path:c.path,width:w,pass:false};rows.push(row);
  const ctx=await browser.newContext({viewport:{width:w,height:900},serviceWorkers:"block",extraHTTPHeaders:origin===direct?{"x-keeptxred-deployment-smoke":"canonical"}:{}});
  try{
   let billNavigations=0;
   await ctx.route("**/*",r=>{const q=r.request(),u=new URL(q.url());if(q.isNavigationRequest()&&u.pathname==="/bills")billNavigations++;return q.method()==="GET"&&[origin,pub].includes(u.origin)&&(!q.isNavigationRequest()||u.pathname===c.path)?r.continue():r.abort();});
   const page=await ctx.newPage(),errors=[];page.on("pageerror",()=>errors.push(true));
   const url=origin+c.path+(c.kind==="bills"?"":"?protected-verification="+worker),res=await page.goto(url,{waitUntil:"domcontentloaded",timeout:30000});assert.equal(res?.status(),200);assert.equal(page.url(),url);
   const raw=await page.evaluate(snapshot,await res.text());check(raw,c);
   if(c.kind==="cap")await page.locator('button[data-cart-ready="true"]:not([disabled])').waitFor({state:"visible",timeout:20000});
   if(c.kind==="bills"){
    const q=page.getByRole("textbox",{name:"Search Texas bills"});await q.waitFor({state:"visible",timeout:5000});await q.focus();assert.ok(await q.evaluate(el=>document.activeElement===el));assert.equal(await q.inputValue(),"");row.searchFocus=true;assert.equal(billNavigations,1);
   }
   const observed=await page.evaluate(snapshot,null);check(observed,c);assert.deepEqual(parity(observed,c),parity(raw,c));
   if(c.kind==="article"||c.kind==="terms"){for(const v of c.links){const found=await page.locator("main a[href]").evaluateAll((as,v)=>{const norm=x=>{const u=new URL(x,"https://keeptxred.com");u.hash="";if(u.pathname!=="/")u.pathname=u.pathname.replace(/\/$/,"");return u.href;};return as.some(a=>norm(a.getAttribute("href"))===norm(v)&&a.getClientRects().length>0);},v);assert.ok(found,"visible expected link "+v);}}
   await page.addScriptTag({path:axePath});const audit=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));responsive(observed,w,audit);assert.equal(errors.length,0);
   row.receipt=parity(observed,c);row.markers=c.markers;row.links=c.links;row.axe={passes:audit.passes.length,violations:audit.violations.map(x=>x.id),incomplete:audit.incomplete.map(x=>x.id)};
   const f=(origin===pub?"public":"direct")+"-"+c.path.replace(/[^a-z0-9]+/g,"-")+"-"+w+".png";await page.screenshot({path:resolve(out,f),animations:"disabled"});row.screenshot=f;row.pass=true;
  }catch(e){row.error=String(e.message).slice(0,700);}finally{await ctx.close();}
 }
 let closing=null;
 try{
 for(const c of cases){if(c.kind==="bills"){await visit(pub,c,390);continue;}for(const origin of [pub,direct])for(const w of (c.kind==="cap"?[320,390,1440]:[390,1440]))await visit(origin,c,w);}
 closing=await current();assert.deepEqual(closing,opening);
 }finally{await browser.close();await writeFile(resolve(out,"report.json"),JSON.stringify({worker,opening,closing,rows,verificationOnly:true,deepBillQuery:false,purchaseAttempted:false},null,2)+"\n");}
 assert.equal(rows.length,23);assert.ok(rows.every(x=>x.pass),JSON.stringify(rows.filter(x=>!x.pass)));
}
