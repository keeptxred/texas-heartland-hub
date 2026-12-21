#!/usr/bin/env node
// One selected #4164 historical row (22 or 25); no deployment, broad crawling, source downloads or retries.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright-core');
const axePath=require.resolve('axe-core/axe.min.js');
const publicOrigin='https://keeptxred.com',directOrigin='https://keeptxred-site.freddy-coppola.workers.dev';
const row22Expected={
  "/news/live-2026-07-02-governor-abbott-selects-don-huffines-to-serve-as-new-texas-comptroller-whlu3f": {
    "row": 22,
    "title": "Abbott Appoints Don Huffines Comptroller | Keep TX Red",
    "description": "A sourced historical account of Don Huffines's July 2026 appointment, August swearing-in and the Texas Comptroller's fiscal responsibilities.",
    "h1": "Abbott Appointed Don Huffines Texas Comptroller in July 2026",
    "published": "2026-07-02T17:00:00.000Z",
    "modified": "2026-12-20",
    "lastmod": "2026-12-20T00:00:00.000Z",
    "claims": [
      "The July appointment and August swearing-in are distinct from an election and a new term. Article IV, Sections 2, 12 and 23 of the Texas Constitution establish statewide election of the comptroller for a four-year term and authorize the governor to fill vacancies, subject to the applicable appointment rules. Under Government Code Section 601.003, the regular elected term following the November 2026 election begins January 1, 2027, with qualification and assumption of duties on or as soon as practicable after that date. The July appointment announcement alone therefore does not establish a new elected term.",
      "The agency's July 8, 2026 local sales tax allocation release still identified Kelly Hancock as acting comptroller, six calendar days after the appointment announcement. That contemporaneous operational record helps distinguish the announcement from the August 1 swearing-in, without inferring an exact end date for Hancock's service.",
      "The comptroller office guide links current officeholder information, official revenue estimates and property-tax records. To examine the fiscal consequences of a proposed bill, consult the fiscal note guide.",
      "A proposed tax change, an enacted law, a revenue forecast and actual collections are separate records. These links provide continuing reference context without representing a historical appointment as breaking news."
    ],
    "editorNote": "This reconstruction preserves an earlier Keep TX Red news address whose original editorial copy is no longer available",
    "sourceUrls": [
      "https://tcss.legis.texas.gov/resources/CN/htm/CN.4.htm",
      "https://tcss.legis.texas.gov/resources/GV/htm/GV.601.htm",
      "https://comptroller.texas.gov/about/media-center/news/20260708-acting-comptroller-kelly-hancock-distributes-12-billion-in-monthly-sales-tax-revenue-to-local-governments-1783529054575",
      "https://gov.texas.gov/es/news/post/governor-abbott-appoints-don-huffines-as-comptroller-of-public-accounts",
      "https://comptroller.texas.gov/about/media-center/news/20260801-don-huffines-sworn-in-as-texas-comptroller-refuses-salary-calls-for-property-tax-relief-1785512488796"
    ],
    "related": [
      "/texas-government/comptroller",
      "/texas-government/reference/texas-bill-fiscal-notes"
    ],
    "heading": "Follow the office's official fiscal records"
  }
};
const row25Expected={
  "/news/live-2026-06-28-governor-abbott-announces-axiom-space-redomiciles-in-texas-gcfyg": {
    "row": 25,
    "title": "Axiom Space Changes Legal Domicile to Texas | Keep TX Red",
    "description": "The June 2026 Axiom Space announcement explained: legal redomiciliation from Delaware to Texas did not establish a move of its Houston operations.",
    "h1": "Axiom Space Changes Legal Domicile From Delaware to Texas",
    "published": "2026-06-28T16:00:00.000Z",
    "modified": "2026-12-20",
    "lastmod": "2026-12-20T00:00:00.000Z",
    "publishedDisplay": "June 28, 2026",
    "claims": [
      "The Texas secretary of state guide explains the role of official business filings. A corporate domicile filing can establish a change in legal jurisdiction but does not itself verify added jobs, investment or a new operational location. The June 23, 2026 releases document the public announcement of the change; neither cited announcement provides the filed instrument or separately establishes its legal effective date. Do not treat the announcement date as an independently verified filing date.",
      "The Texas Space Commission's May 22, 2025 board decision lists Axiom Space of Houston for an award of up to $5.5 million. Its September 9, 2025 notice to the Legislative Budget Board records a grant agreement executed by both parties that day for orbital data centers. The agency's award description explains that eligible project costs are reimbursable and lists a November 30, 2027 termination date. The board approval and executed agreement predate the June 23, 2026 domicile announcement. These records establish the authorized maximum and purpose, not the amount actually paid, new jobs, or whether the grant caused the domicile change.",
      "Separate company financing announcements should also be reconciled rather than added together. Axiom's February 12, 2026 announcement reported $350 million of financing including equity and debt. Its June 4, 2026 final-close announcement reports more than $525 million for that previously reported financing. Do not add the February figure to the final total or treat company financing as Texas public grant spending. Both financing announcements preceded the domicile announcement; neither establishes actual capital spending or a particular number of jobs in Texas.",
      "Use Texas economic records and reporting to evaluate separately documented employment and investment claims. Preserve the June announcement as historical evidence rather than treating its publicity as a current economic measurement."
    ],
    "editorNote": "This article reconstructs a Keep TX Red historical URL first circulated in late June after the original newsroom copy became unavailable",
    "sourceUrls": [
      "https://space.texas.gov/upload/file/TSC-press-release-BOD-meeting-22May25.pdf#page=1",
      "https://space.texas.gov/upload/file/Axiom-LBB-Grant-Award-Notice-Sept2025.pdf#page=1",
      "https://space.texas.gov/news/release/texas-space-commission-awards-grant-to-axiom-space-inc",
      "https://www.axiomspace.com/release/axiom-space-secures-350m-financing-to-accelerate-space-station-spacesuit-development",
      "https://www.axiomspace.com/release/axiom-space-closes-oversubscribed-financing-at-525m",
      "https://gov.texas.gov/news/post/governor-abbottannounces-axiom-space-redomiciles-in-texas",
      "https://www.axiomspace.com/release/axiom-space-redomiciles-to-texas"
    ],
    "related": [
      "/texas-government/secretary-of-state",
      "/texas-economy"
    ],
    "heading": "Distinguish corporate filings from economic outcomes",
    "takeaways": [
      "Axiom Space and the governor publicly announced the Delaware-to-Texas legal-domicile change on June 23, 2026.",
      "Houston was already Axiom's operational headquarters; redomiciliation was not a first-time company relocation.",
      "Axiom's private astronaut missions are distinct from its planned commercial station and from the corporate-law change."
    ],
    "reciprocalRoute": "/texas-economy",
    "reciprocalLabel": "June 2026 Axiom Space legal-domicile case",
    "oldTakeaway": "Axiom Space changed its legal domicile from Delaware to Texas on June 23, 2026."
  }
};
const scope=process.env.KTR_HISTORICAL_ROW??'22';assert.ok(scope==='22'||scope==='25','Unknown historical verification scope');
const expected=scope==='22'?row22Expected:row25Expected;
const paths=Object.keys(expected),widths=[320,390,1440],origins=[publicOrigin,directOrigin];
assert.equal(paths.length,1);
const cases=origins.flatMap(origin=>widths.flatMap(width=>paths.map(path=>({origin,width,path}))));
assert.equal(cases.length,6);
const norm=x=>String(x??'').replace(/\s+/g,' ').trim();
const self=process.argv.length===3&&process.argv[2]==='--self-test';assert.ok(self||process.argv.length===2);
const out=resolve('artifacts/ktr-civic-'+scope+'-responsive');
const worker=process.env.KTR_EXPECTED_WORKER_VERSION,account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
const headers=origin=>origin===directOrigin?{'x-keeptxred-deployment-smoke':'canonical'}:{};
async function currentWorker(){
 const r=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/keeptxred-site/deployments',{headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200);const j=await r.json();assert.equal(j.success,true);const d=j.result?.deployments?.[0];assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);return {id:d.id,worker};
}
async function directRedirect(path){
 const r=await fetch(directOrigin+path,{redirect:'manual',signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,301);assert.equal(r.headers.get('location'),publicOrigin+path);await r.body?.cancel();
}
function verify(data,path,width,raw=false){
 const e=expected[path];
 assert.deepEqual(data.h1,[e.h1]);assert.equal(data.main,1);
 assert.deepEqual(data.title,[e.title]);assert.deepEqual(data.description,[e.description]);assert.deepEqual(data.canonical,[publicOrigin+path]);
 assert.equal(data.robots.length,1);assert.match(data.robots[0],/\bindex\b/);assert.match(data.robots[0],/\bfollow\b/);assert.doesNotMatch(data.robots[0],/noindex|nofollow/i);
 assert.ok(e.title.length<=60&&e.description.length<=160);
 assert.ok(data.lang&&data.skip&&data.skipTarget);
 for(const paragraph of e.claims)assert.ok(data.mainText.includes(norm(paragraph)),'missing exact visible claim: '+paragraph.slice(0,100));
 assert.ok(data.mainText.includes(norm(e.editorNote)),'dated editorial note changed');
 for(const url of [...e.sourceUrls,...e.related])assert.ok(data.links.includes(new URL(url,publicOrigin).href),'missing precise href '+url);
 const schema=data.schemas.filter(x=>x['@type']==='NewsArticle');assert.equal(schema.length,1);
 assert.equal(schema[0].url,publicOrigin+path);assert.equal(schema[0].datePublished,e.published);assert.equal(schema[0].dateModified,e.modified);
 assert.deepEqual(data.publishedMeta,[e.published]);assert.deepEqual(data.modifiedMeta,[e.modified]);
 assert.deepEqual(data.times,[{kind:'Published',date:e.published,text:e.publishedDisplay??'July 2, 2026'},{kind:'Updated',date:e.modified,text:'December 20, 2026'}]);
 assert.ok(data.mainText.includes(e.heading));
 if(e.row===22){assert.doesNotMatch(data.mainText,/\b(?:Huffines won the election|Senate confirmed Huffines|sworn in on July 2|Hancock left office on July 2)\b/i);}
 else{
  assert.deepEqual(data.takeaways,e.takeaways,'exact reader-visible filing-date correction and unaffected two takeaways');
  assert.ok(!data.mainText.includes(e.oldTakeaway),'unsupported exact filing effective-date takeaway resurfaced');
  assert.doesNotMatch(data.mainText,/(?:received the full \$5\.5 million|raised \$875 million|the grant caused the move|the filing took effect on June 23|moved its operational headquarters to Texas)/i);
 }
 const faq=data.schemas.filter(x=>x['@type']==='FAQPage');assert.equal(faq.length,1);
 assert.equal(data.schemas.filter(x=>x['@type']==='BreadcrumbList').length,1);
 assert.ok(faq[0].mainEntity.length>0,'FAQ entity list empty');
 for(const q of faq[0].mainEntity)for(const x of [q.name,q.acceptedAnswer.text])assert.ok(data.mainText.includes(norm(x)),'FAQ text not visible');
 if(!raw){assert.equal(data.width,width);assert.ok(data.scroll<=width&&data.bodyScroll<=width,'horizontal overflow');assert.equal(data.unnamed,0);}
}
async function inspect(page,raw=null){
 return page.evaluate(raw=>{
  const doc=raw?new DOMParser().parseFromString(raw,'text/html'):document;
  const all=(s,c=doc)=>[...c.querySelectorAll(s)];
  const vals=(s,a)=>all(s).map(x=>a?x.getAttribute(a):x.textContent?.replace(/\s+/g,' ').trim());
  const mains=all('main'),main=mains[0];
  const elements=main?[...main.querySelectorAll('p,li,h1,h2,h3,h4,dt,dd,summary')]:[];
  const mainText=(raw?elements.map(x=>x.textContent).join(' '):main?.innerText??'').replace(/\s+/g,' ').trim();
  const links=main?all('a[href]',main).map(x=>new URL(x.getAttribute('href'),'https://keeptxred.com').href):[];
  const schemas=all('script[type="application/ld+json"]').flatMap(x=>{const j=JSON.parse(x.textContent);return j['@graph']??[j]});
  const times=all('main article time').map(x=>({kind:x.parentElement.textContent.trim().match(/^(Published|Updated)\b/)?.[1],date:x.getAttribute('datetime'),text:x.textContent.trim()})).filter(x=>x.kind);
  const heading=all('main aside h2').find(x=>x.textContent.trim()==='Key Takeaways');
  const takeaways=heading?[...heading.parentElement.querySelectorAll('li')].map(x=>x.textContent.replace(/\s+/g,' ').trim()):[];
  return {width:innerWidth,scroll:doc.documentElement.scrollWidth,bodyScroll:doc.body.scrollWidth,main:mains.length,lang:doc.documentElement.lang,skip:!!doc.querySelector('a[href="#main-content"]'),skipTarget:!!doc.getElementById('main-content'),h1:vals('h1'),title:vals('title'),description:vals('meta[name=description]','content'),canonical:vals('link[rel=canonical]','href'),robots:vals('meta[name=robots]','content'),mainText,links,schemas,times,takeaways,publishedMeta:vals('meta[property="article:published_time"]','content'),modifiedMeta:vals('meta[property="article:modified_time"]','content'),
  unnamed:raw?0:all('a[href],button',main).filter(x=>!x.textContent.trim()&&!x.getAttribute('aria-label')&&!x.getAttribute('aria-labelledby')&&!x.querySelector('img[alt]')).length};
 },raw);
}
function verifySitemap(data,path,news){
 assert.equal(data.valid,true);assert.equal(data.root,'urlset');
 assert.deepEqual(data.rows,news?[]:[{url:publicOrigin+path,lastmod:expected[path].lastmod}]);
}
async function sitemapEvidence(browser){
 const evidence=[];
 for(const origin of origins){
  const c=await browser.newContext({serviceWorkers:'block',extraHTTPHeaders:headers(origin)});
  try{
   const page=await c.newPage();
   const path=paths[0];
   for(const [route,news] of [['/sitemap-evergreen.xml',false],['/sitemap-news.xml',true]]){
    const row={origin,route};evidence.push(row);
    try{
     const url=origin+route+'?protected-verification='+worker;
     const response=await c.request.get(url,{timeout:20000,maxRedirects:0});
     assert.equal(response.status(),200);assert.equal(response.url(),url);assert.match(response.headers()['content-type']??'',/application\/xml/);
     const xml=await response.text();
     row.data=await page.evaluate(({xml,canonical})=>{
      const doc=new DOMParser().parseFromString(xml,'application/xml'),ns='http://www.sitemaps.org/schemas/sitemap/0.9';
      return {valid:!doc.querySelector('parsererror')&&doc.documentElement.namespaceURI===ns,root:doc.documentElement.localName,
       rows:[...doc.getElementsByTagNameNS(ns,'url')].map(el=>({url:el.getElementsByTagNameNS(ns,'loc')[0]?.textContent,lastmod:el.getElementsByTagNameNS(ns,'lastmod')[0]?.textContent})).filter(el=>el.url===canonical)};
     },{xml,canonical:publicOrigin+path});
     verifySitemap(row.data,path,news);row.pass=true;
    }catch(e){row.pass=false;row.error=String(e.message).slice(0,1000);}
   }
   // One primary reciprocal-link read, not another page audit.
   if(origin===publicOrigin){
    const row={origin,route:expected[path].reciprocalRoute??'/texas-government/comptroller'};evidence.push(row);
    try{
     const url=origin+row.route+'?protected-verification='+worker;
     const response=await c.request.get(url,{timeout:20000,maxRedirects:0});
     assert.equal(response.status(),200);assert.equal(response.url(),url);
     const raw=await response.text();
     row.reciprocal=await page.evaluate(({raw,canonical})=>{
      const d=new DOMParser().parseFromString(raw,'text/html');
      return [...d.querySelectorAll('main a[href]')].map(a=>({href:new URL(a.getAttribute('href'),'https://keeptxred.com').href,text:a.textContent.trim()})).filter(a=>a.href===canonical);
     },{raw,canonical:publicOrigin+path});
     assert.ok(row.reciprocal.some(a=>expected[path].reciprocalLabel?a.text===expected[path].reciprocalLabel:/July 2026 comptroller appointment and August transition/i.test(a.text)));row.pass=true;
    }catch(e){row.pass=false;row.error=String(e.message).slice(0,1000);}
   }
  }finally{await c.close();}
 }
 return evidence;
}
function fixtures(){
 const path=paths[0],e=expected[path],qa=e.row===22?['Was a July appointment the start of an elected term?','No; the scheduled regular term has a separate legal date.']:['Did the public announcement establish an exact filing date?','No; an independently verified filing is a distinct record.'];
 const fixture={h1:[e.h1],main:1,title:[e.title],description:[e.description],canonical:[publicOrigin+path],robots:['index,follow'],lang:'en',skip:true,skipTarget:true,width:390,scroll:390,bodyScroll:390,unnamed:0,mainText:[...e.claims,e.heading,e.editorNote,...(e.takeaways??[]),...qa].join(' '),takeaways:e.takeaways??[],links:[...e.sourceUrls,...e.related].map(x=>new URL(x,publicOrigin).href),publishedMeta:[e.published],modifiedMeta:[e.modified],times:[{kind:'Published',date:e.published,text:e.publishedDisplay??'July 2, 2026'},{kind:'Updated',date:e.modified,text:'December 20, 2026'}],schemas:[{'@type':'NewsArticle',url:publicOrigin+path,datePublished:e.published,dateModified:e.modified},{'@type':'BreadcrumbList'},{'@type':'FAQPage',mainEntity:[{name:qa[0],acceptedAnswer:{text:qa[1]}}]}]};
 verify(fixture,path,390);
 for(const bad of [{scroll:391},{main:2},{robots:['noindex,follow']},{canonical:[directOrigin+path]},{description:['clipped']},{mainText:fixture.mainText.replace(e.claims[0],'wrong claim')},{links:fixture.links.slice(1)},{links:fixture.links.filter(u=>!u.includes(e.related[1]))},{schemas:fixture.schemas.slice(0,2)},{unnamed:1},...(e.row===22?['Huffines won the election','Senate confirmed Huffines']:['received the full $5.5 million','raised $875 million','the filing took effect on June 23','the grant caused the move']).map(t=>({mainText:fixture.mainText+' '+t})),...(e.row===25?[{takeaways:[e.oldTakeaway,...e.takeaways.slice(1)]},{takeaways:e.takeaways.slice(0,2)},{mainText:fixture.mainText.replace(e.claims[1],e.claims[1].replace('up to $5.5 million','$5.5 million paid'))},{mainText:fixture.mainText.replace(e.claims[2],e.claims[2].replace('previously reported financing','additional financing'))}]:[]),{times:fixture.times.slice(0,1)},{modifiedMeta:['2026-10-14T22:27:55.323Z']},{publishedMeta:['2026-12-20']},{schemas:[{...fixture.schemas[0],dateModified:'2026-10-14T22:27:55.323Z'},...fixture.schemas.slice(1)]}])assert.throws(()=>verify({...fixture,...bad},path,390));
 const xml={valid:true,root:'urlset',rows:[{url:publicOrigin+path,lastmod:e.lastmod}]};
 verifySitemap(xml,path,false);verifySitemap({...xml,rows:[]},path,true);
 for(const bad of [{valid:false},{rows:[]},{rows:[...xml.rows,...xml.rows]},{rows:[{url:publicOrigin+path,lastmod:'2026-10-14T22:27:55.323Z'}]}])assert.throws(()=>verifySitemap({...xml,...bad},path,false));
 assert.throws(()=>verifySitemap(xml,path,true));
}
fixtures();
if(!self){assert.match(worker??'',/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??'',/^[a-f0-9]{32}$/);assert.ok(token);await mkdir(out,{recursive:true});}
const browser=await chromium.launch({headless:true});
try{
 if(self){
  const page=await browser.newPage({viewport:{width:390,height:900}});
  await page.setContent('<html lang="en"><head><title>Offline keyboard fixture</title><style>a:focus-visible{outline:2px solid currentColor}</style></head><body><a href="#main-content">Skip to main</a><main id="main-content"><h1>Fixture</h1><a href="#main-content">Return</a></main></body></html>');
  await page.addScriptTag({path:axePath});
  const skip=page.locator('a[href="#main-content"]').first();
  await page.keyboard.press('Tab');assert.equal(await skip.evaluate(x=>document.activeElement===x&&x.matches(':focus-visible')),true);
  const audit=await page.evaluate(()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
  assert.ok(audit.passes.length);assert.deepEqual(audit.violations,[]);
  await page.locator('h1').evaluate(x=>{x.style.width='900px';});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  await page.close();console.log('One-row date/source/metadata/XML controls and real Chromium keyboard, axe and overflow fixture PASS');
 }else{
  const opening=await currentWorker();for(const p of paths)await directRedirect(p);
  const rows=[];
  for(const {origin,width,path} of cases){
   const row={origin,width,path};rows.push(row);
   const c=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,serviceWorkers:'block',extraHTTPHeaders:headers(origin)});
   try{
    const page=await c.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const url=origin+path+'?protected-verification='+worker;
    const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});
    assert.equal(response?.status(),200);assert.equal(page.url(),url);
    assert.doesNotMatch(response.headers()['x-robots-tag']??'',/noindex|nofollow/i);
    const raw=await response.text();verify(await inspect(page,raw),path,width,true);
    await page.locator('main h1').waitFor({state:'visible',timeout:15000});
    const data=await inspect(page);verify(data,path,width);
    row.data={title:data.title,description:data.description,canonical:data.canonical,robots:data.robots,h1:data.h1,width:data.width,scroll:data.scroll,bodyScroll:data.bodyScroll,exactClaims:expected[path].claims.length,faqCount:data.schemas.find(x=>x['@type']==='FAQPage').mainEntity.length,preciseSourceCount:expected[path].sourceUrls.length,related:expected[path].related,times:data.times,publishedMeta:data.publishedMeta,modifiedMeta:data.modifiedMeta,takeaways:data.takeaways};
    const skip=page.locator('a[href="#main-content"]').first();
    await page.keyboard.press('Tab');await skip.focus();assert.equal(await skip.evaluate(x=>document.activeElement===x&&x.matches(':focus-visible')),true);
    await skip.press('Enter');assert.equal(await page.evaluate(()=>location.hash),'#main-content');
    const editorial=page.locator('main a[href="/editorial-standards"]').filter({hasText:/^editorial standards$/i});assert.equal(await editorial.count(),1);await page.mouse.move(0,0);
    assert.equal(await editorial.evaluate(x=>getComputedStyle(x).textDecorationLine.split(' ').includes('underline')),true);
    await page.keyboard.press('Tab');await editorial.focus();
    assert.equal(await editorial.evaluate(x=>{const css=getComputedStyle(x);return document.activeElement===x&&x.matches(':focus-visible')&&css.outlineStyle==='solid'&&parseFloat(css.outlineWidth)>=2}),true);
    await page.addScriptTag({path:axePath});
    const axe=await page.evaluate(()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
    row.axe=axe.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}));row.axePasses=axe.passes.length;assert.ok(row.axePasses>0);assert.deepEqual(row.axe,[]);assert.deepEqual(errors,[]);
    await page.screenshot({path:resolve(out,new URL(origin).hostname+'-row'+expected[path].row+'-'+width+'.png'),fullPage:true});
    row.pass=true;
   }catch(e){row.pass=false;row.error=String(e.message).slice(0,1600);}
   finally{await c.close();}
  }
  const sitemap=await sitemapEvidence(browser);
  for(const p of paths)await directRedirect(p);const closing=await currentWorker();assert.deepEqual(closing,opening);
  await writeFile(resolve(out,'report.json'),JSON.stringify({worker,opening,closing,rows,sitemap,verificationOnly:true,googleIndexingClaimed:false,manualWcagClaimed:false},null,2)+'\n');
  assert.equal(rows.filter(x=>x.pass).length,6,JSON.stringify(rows.filter(x=>!x.pass)));
  assert.equal(sitemap.filter(x=>x.pass).length,5,JSON.stringify(sitemap.filter(x=>!x.pass)));
  console.log('PASS exact signed Worker, row '+scope+' six responsive cases, unchanged publication + Central updated date, official claims, XML discovery and reciprocal link');
 }
}finally{await browser.close();}
