#!/usr/bin/env node
// Exact release #4426 reader surfaces only. No checkout, admin actions, source replay or mutations.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const apex='https://keeptxred.com',direct='https://keeptxred-site.freddy-coppola.workers.dev',width=390;
const sticker='/shop/6a45389b4a06e00a2f00683c';
const cases={
 '/texas-politics':{row:5,title:'Texas Politics, Elections & Political History | Keep TX Red',desc:'Explore Texas politics from statehood and redistricting to present-day elections, political geography, voting rights and government accountability.',h1:'Texas Politics & Government',claims:['Plan C2193','Plan C2333','April 27, 2026','May 29, 2026','December 21, 2026','December 24, 2026','not an election forecast'],links:['/register-to-vote','/texas-politics/texas-redistricting-history','https://redistricting.capitol.texas.gov/current-districts','https://www.supremecourt.gov/docket/docketfiles/html/public/25-845.html']},
 '/register-to-vote':{row:29,title:'Register to Vote in Texas: Eligibility, Deadlines & Status',desc:'Texas voter registration requirements, how to apply, update a registration, check your status and find official election deadlines.',h1:'REGISTER TO VOTE',claims:['10th day','receipt, not merely a postmark','last four digits','Do not send identification numbers','December 24, 2026'],links:['/texas-politics','/county-elections','https://tcss.legis.texas.gov/resources/EL/htm/EL.13.htm','https://www.sos.texas.gov/sites/default/files/form-library/documents/21-27f.pdf']},
 '/happening-now':{row:78,title:'Happening Now — Latest Texas News | Keep TX Red',desc:'Happening Now on Keep TX Red: the newest publish-ready Texas politics, elections, government, law, business, and economic-policy stories in one rolling feed.',h1:'Latest Texas News',claims:['Verified Texas news reporting published within the past seven days','A quiet feed is not evidence that no government action occurred'],links:['https://capitol.texas.gov/billlookup/History.aspx?Bill=HB2&LegSess=89R']},
 '/shop':{row:20,title:'Texas Patriotic Shirts, Hats & Conservative Apparel | Keep Texas Red',desc:'Shop Texas patriotic shirts, conservative apparel, hats, hoodies, stickers, tote bags and gifts for proud Texans. Compare available sizes and colors, with card checkout.',h1:'Texas Patriotic Apparel, Hats & Gifts',claims:[],links:['/shop/6a52eef61e7f67c4f10b959a']},
 '/privacy':{row:15,title:'Privacy Policy | Keep TX Red',desc:'How KeepTXRed.com collects, uses, shares, and protects information from readers, tool users, and shop customers.',h1:'Privacy Policy',claims:['Representative Lookup and Browser Storage','Census Bureau privacy information','does not create a stored address record'],links:['/find-representative','https://www.census.gov/about/policies/privacy.html']},
 [sticker]:{row:13,title:'Keep Texas Red Texas Flag Vinyl Sticker | Keep Texas Red Shop',desc:'Glossy kiss-cut vinyl sticker with a distressed red, white and blue Texas outline.',h1:'Keep Texas Red Texas Flag Vinyl Sticker',claims:['does not establish outdoor suitability','actual enabled backing','Texas flag outline tee'],links:['/shop/6a466888b706a0bfc50e0a2e']}
};
const paths=Object.keys(cases),absolute=x=>new URL(x,apex).href;
const normalize=x=>String(x??'').replace(/\s+/g,' ').trim();
const privacyTargets={'Privacy choices and requests':'privacy-choices','Cookies and advertising':'privacy-cookies','Address lookup and browser storage':'privacy-address-lookup','Google Customer Reviews':'privacy-google-reviews','Contact us':'privacy-contact'};
function verify(d,path,raw=false){
 const e=cases[path];assert.ok(e);assert.equal(d.main,1);assert.deepEqual(d.h1,[e.h1]);assert.equal(d.lang,'en');
 assert.deepEqual(d.title,[e.title]);assert.deepEqual(d.desc,[e.desc]);assert.deepEqual(d.canonical,[apex+path]);assert.equal(d.robots.length,1);assert.match(d.robots[0],/\bindex\b/i);assert.match(d.robots[0],/\bfollow\b/i);assert.doesNotMatch(d.robots[0],/noindex|nofollow/i);
 assert.equal(d.invalidJsonld,0);assert.ok(d.jsonldCount>0);
 for(const claim of e.claims)assert.ok(d.text.includes(claim),'Missing exact claim: '+claim);
 for(const link of e.links)assert.ok(d.links.includes(absolute(link)),'Missing exact link: '+link);
 if(path==='/happening-now'){
  // A live failure is honest when explicitly labelled; never manufacture a success or trigger a failure.
  const partial=d.text.includes('The latest-news feed is incomplete because part of the read did not succeed');
  const unavailable=d.text.includes('The latest-news feed is temporarily unavailable');
  const complete=/\b\d+ current stories\b/.test(d.text)||d.text.includes('No newly verified reports are available in the past seven days.');
  assert.equal(Number(partial)+Number(unavailable)+Number(complete),1,'one explicit read state');
  if(!unavailable)assert.ok(d.text.includes('Feed read completed at')&&d.text.includes('not a new report’s publication time'),'separate receipt timestamp');
  if(partial||unavailable)assert.ok(!complete,'failure not represented as complete');
 }
 if(path==='/privacy')assert.deepEqual(d.privacyTargets,Object.values(privacyTargets));
 if(path==='/shop')assert.ok(d.previewCount>0&&d.nestedControls===0,'separate product links and preview controls');
 if(!raw){assert.equal(d.width,width);assert.ok(d.scroll<=width&&d.body<=width,'horizontal overflow');assert.equal(d.unnamed,0,'unnamed main controls');assert.equal(d.missingAlt,0,'main images need alt text');}
}
function fixture(path){const e=cases[path];return {main:1,h1:[e.h1],lang:'en',title:[e.title],desc:[e.desc],canonical:[apex+path],robots:['index,follow'],invalidJsonld:0,jsonldCount:1,text:e.claims.join(' ')+(path==='/happening-now'?' 7 current stories. Feed read completed at now. This is the response time, not a new report’s publication time.':''),links:e.links.map(absolute),privacyTargets:path==='/privacy'?Object.values(privacyTargets):[],previewCount:path==='/shop'?2:0,nestedControls:0,width,scroll:width,body:width,unnamed:0,missingAlt:0};}
let negatives=0;
for(const path of paths){const d=fixture(path);verify(d,path);for(const mutation of [{canonical:[direct+path]},{h1:[]},{robots:['noindex,follow']},{desc:['wrong']},{invalidJsonld:1},{scroll:391},{unnamed:1},{missingAlt:1},...(cases[path].claims.length?[{text:d.text.replace(cases[path].claims[0],'missing')}]:[]),{links:d.links.slice(1)}]){assert.throws(()=>verify({...d,...mutation},path));negatives++;}}
for(const [path,mutation] of [['/privacy',{privacyTargets:['wrong']}],['/shop',{nestedControls:1}],['/happening-now',{text:fixture('/happening-now').text+' The latest-news feed is temporarily unavailable'}],['/happening-now',{text:cases['/happening-now'].claims.join(' ')}]]){assert.throws(()=>verify({...fixture(path),...mutation},path));negatives++;}
assert.equal(paths.length,6);
if(process.argv[2]==='--logic-test'){assert.equal(process.argv.length,3);console.log('Exact 6-row logic controls passed; '+negatives+' mutations rejected');process.exit(0);}
const self=process.argv.length===3&&process.argv[2]==='--self-test';assert.ok(self||process.argv.length===2);
const require=createRequire(import.meta.url),{chromium}=require('playwright-core'),axePath=require.resolve('axe-core/axe.min.js');
const worker=process.env.KTR_EXPECTED_WORKER_VERSION,account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
async function currentWorker(){const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/keeptxred-site/deployments',{headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(15000)});assert.equal(res.status,200);const j=await res.json();assert.equal(j.success,true);const d=j.result?.deployments?.[0];assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);return {id:d.id,worker};}
async function inspect(page,raw=null){return page.evaluate(raw=>{
  const doc=raw?new DOMParser().parseFromString(raw,'text/html'):document,main=doc.querySelector('main')??doc,all=(s,r=doc)=>[...r.querySelectorAll(s)],norm=x=>String(x??'').replace(/\s+/g,' ').trim();
  const vals=(s,a)=>all(s).map(x=>a?x.getAttribute(a):norm(x.textContent));
  const headings=all('h1').map(x=>{if(!raw)return norm(x.innerText);const copy=x.cloneNode(true);for(const br of copy.querySelectorAll('br'))br.replaceWith(doc.createTextNode(' '));return norm(copy.textContent);});
  const schemas=all('script[type="application/ld+json"]');const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
  const named=e=>norm(e.getAttribute('aria-label')||(e.getAttribute('aria-labelledby')||'').split(/\s+/).map(id=>doc.getElementById(id)?.textContent||'').join(' ')||e.textContent||e.getAttribute('title')||[...e.querySelectorAll('img[alt]')].map(x=>x.alt).join(' '));
  const privacyTargets=all('nav[aria-label="Privacy policy sections"] a[href^="#"]',main).map(x=>x.getAttribute('href').slice(1));
  return {main:all('main').length,h1:headings,lang:doc.documentElement.lang,title:vals('title'),desc:vals('meta[name=description]','content'),canonical:vals('link[rel=canonical]','href'),robots:vals('meta[name=robots]','content'),invalidJsonld:schemas.filter(x=>{try{JSON.parse(x.textContent);return false}catch{return true}}).length,jsonldCount:schemas.length,text:norm(raw?main.textContent:main.innerText),links:all('a[href]',main).map(x=>new URL(x.getAttribute('href'),'https://keeptxred.com').href),privacyTargets,previewCount:all('button[aria-pressed]',main).length,nestedControls:all('a button,a input,button a',main).length,width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth,unnamed:raw?0:all('a[href],button',main).filter(visible).filter(e=>!named(e)).length,missingAlt:all('img:not([alt])',main).length};
 },raw);}
async function privacyKeyboard(page){
 const results=[];for(const [label,id] of Object.entries(privacyTargets)){const a=page.getByRole('link',{name:label,exact:true});assert.equal(await a.getAttribute('href'),'#'+id);await a.focus();await page.keyboard.press('Enter');const r=await page.evaluate(()=>({id:document.activeElement?.id,tag:document.activeElement?.tagName,hash:location.hash}));assert.deepEqual(r,{id,tag:'H2',hash:'#'+id});results.push(id);}return results;
}
async function shopKeyboard(page){
 const btn=page.getByRole('button',{name:'Preview White color for Keep Texas Red Cowboy Bull Rider T-Shirt Rodeo Western Graphic Tee, Conservative Texas Republican Tee, Patriotic Gift for Men and Women',exact:true});
 await page.waitForLoadState('load',{timeout:15000});await btn.waitFor({state:'visible',timeout:15000});assert.equal(await btn.count(),1);assert.ok(await btn.isEnabled());
 const start=page.url();let nav=0;const onNav=f=>{if(f===page.mainFrame())nav++};page.on('framenavigated',onNav);
 const snap=()=>btn.evaluate(e=>{const a=e.closest('article');return {pressed:e.getAttribute('aria-pressed'),img:a.querySelector('img')?.src,href:a.querySelector('a')?.getAttribute('href'),price:a.innerText.match(/\$[0-9.]+/)?.[0],focused:document.activeElement===e};});
 // Target the exact observed accessible button, not a detached broad selector. Capture only key/click categories to distinguish readiness/focus from UI behavior.
 await btn.evaluate(e=>{e.dataset.ktrProbeEvents='';for(const type of ['keydown','keyup','click'])e.addEventListener(type,event=>{const k=event.type==='click'?'click':event.key==='Enter'?'enter':event.key===' '?'space':'other';e.dataset.ktrProbeEvents=(e.dataset.ktrProbeEvents||'')+event.type+':'+k+';';});});
 const before=await snap();assert.equal(before.pressed,'false');assert.ok(before.img&&before.href&&before.price);
 const evidence=async()=>({state:await snap(),events:await btn.getAttribute('data-ktr-probe-events'),readyState:await page.evaluate(()=>document.readyState),mainFrameNavigations:nav});
 // Each activation is attempted exactly once with the locators' own keyboard focus.
 await btn.press('Enter');let on;try{await page.waitForFunction(()=>[...document.querySelectorAll('button[aria-pressed]')].some(e=>e.getAttribute('aria-label')==='Preview White color for Keep Texas Red Cowboy Bull Rider T-Shirt Rodeo Western Graphic Tee, Conservative Texas Republican Tee, Patriotic Gift for Men and Women'&&e.getAttribute('aria-pressed')==='true'),null,{timeout:10000});on=await snap();}catch(e){throw new Error('Enter did not toggle exact hydrated preview: '+JSON.stringify(await evidence()));}
 assert.equal(on.focused,true);assert.notEqual(on.img,before.img);assert.equal(on.href,before.href);assert.equal(on.price,before.price);
 await btn.press('Space');try{await page.waitForFunction(()=>[...document.querySelectorAll('button[aria-pressed]')].some(e=>e.getAttribute('aria-label')==='Preview White color for Keep Texas Red Cowboy Bull Rider T-Shirt Rodeo Western Graphic Tee, Conservative Texas Republican Tee, Patriotic Gift for Men and Women'&&e.getAttribute('aria-pressed')==='false'),null,{timeout:10000});}catch(e){throw new Error('Space did not reset exact hydrated preview: '+JSON.stringify(await evidence()));}
 const after=await snap();assert.equal(after.focused,true);assert.deepEqual({...after,focused:before.focused},before);page.off('framenavigated',onNav);assert.equal(page.url(),start);assert.equal(nav,0);return {toggled:true,reset:true,priceStable:true,hrefStable:true,noNavigation:true,events:await btn.getAttribute('data-ktr-probe-events')};
}
async function axe(page){await page.addScriptTag({path:axePath});const a=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));return {passes:a.passes.length,violations:a.violations.map(x=>({id:x.id,nodes:x.nodes.slice(0,12).map(n=>n.target),total:x.nodes.length})),incomplete:a.incomplete.map(x=>({id:x.id,nodes:x.nodes.slice(0,12).map(n=>n.target),total:x.nodes.length}))};}
const out=resolve('artifacts/ktr-4426-responsive');
if(!self){assert.match(worker??'',/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??'',/^[a-f0-9]{32}$/);assert.ok(token);await mkdir(out,{recursive:true});}
const browser=await chromium.launch({headless:true});
try{
 if(self){
  const p=await browser.newPage({viewport:{width,height:900}});
  for(const path of paths){const d=fixture(path),e=cases[path];const sample=path==='/privacy'?'<nav aria-label="Privacy policy sections">'+Object.entries(privacyTargets).map(([name,id])=>'<a href="#'+id+'">'+name+'</a>').join('')+'</nav>'+Object.values(privacyTargets).map(id=>'<h2 id="'+id+'" tabindex="-1">'+id+'</h2>').join(''):path==='/shop'?'<article><a href="/shop/6a52eef61e7f67c4f10b959a">Product<img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E" alt="Sample shirt">$38.25</a><button aria-pressed="false" type="button" aria-label="Preview White color for Keep Texas Red Cowboy Bull Rider T-Shirt Rodeo Western Graphic Tee, Conservative Texas Republican Tee, Patriotic Gift for Men and Women">Preview</button></article>':'';
   await p.setContent('<html lang="en"><head><title>'+e.title+'</title><meta name="description" content="'+e.desc+'"><meta name="robots" content="index,follow"><link rel="canonical" href="'+apex+path+'"><script type="application/ld+json">{"@type":"WebPage"}</script></head><body><main><h1>'+(path==='/happening-now'?'Latest<br><span>Texas News</span>':e.h1)+'</h1><p>'+d.text+'</p>'+e.links.map((x,i)=>'<a href="'+x+'">Link '+i+'</a>').join(' ')+sample+'</main></body></html>');
   verify(await inspect(p),path);verify(await inspect(p,await p.content()),path,true);if(path==='/happening-now'){const broken=(await p.content()).replace('Latest<br>','Latest');assert.throws(()=>verify({ ...fixture(path),h1:['LatestTexas News']},path,true));await assert.rejects(async()=>verify(await inspect(p,broken),path,true));}if(path==='/privacy')assert.deepEqual(await privacyKeyboard(p),Object.values(privacyTargets));if(path==='/shop'){await p.evaluate(()=>{const b=document.querySelector('main button'),img=b.closest('article').querySelector('img'),base=img.src;b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',String(!on));img.src=on?base:base+'#white';});});assert.ok((await shopKeyboard(p)).reset);}const a=await axe(p);assert.ok(a.passes>0);assert.deepEqual(a.violations,[]);
  }
  await p.setContent('<html lang="en"><head><title>negative fixture</title></head><body><main><h1>Fixture</h1><button></button></main></body></html>');const a=await axe(p);assert.ok(a.violations.some(x=>x.id==='button-name'),'unnamed button must fail real axe');await p.close();console.log('6 Chromium/axe fixtures and '+negatives+' semantic mutations passed; real unnamed-button negative rejected');
 }else{
  const opening=await currentWorker(),rows=[];
  for(const origin of [apex,direct])for(const path of paths){
   const row={origin,path,row:cases[path].row,width};rows.push(row);
   const c=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block',extraHTTPHeaders:origin===direct?{'x-keeptxred-deployment-smoke':'canonical'}:{}});
   let stage='navigation';try{const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const url=origin+path+'?protected-verification='+worker,res=await p.goto(url,{waitUntil:'domcontentloaded',timeout:25000});assert.equal(res?.status(),200);assert.equal(p.url(),url);assert.doesNotMatch(res.headers()['x-robots-tag']??'',/noindex|nofollow/i);
    stage='raw';verify(await inspect(p,await res.text()),path,true);stage='visible';await p.locator('main h1').waitFor({state:'visible',timeout:15000});await p.keyboard.press('Tab');await p.keyboard.press('Escape');const d=await inspect(p);verify(d,path);row.data={h1:d.h1,title:d.title,desc:d.desc,canonical:d.canonical,robots:d.robots,exactClaims:cases[path].claims.length,links:cases[path].links,layout:{width:d.width,scroll:d.scroll,body:d.body}};
    if(path==='/privacy'){stage='privacy-keyboard';row.keyboard=await privacyKeyboard(p);}
    if(path==='/shop'){stage='shop-keyboard';row.keyboard=await shopKeyboard(p);}
    stage='axe';row.axe=await axe(p);assert.ok(row.axe.passes>0);assert.deepEqual(row.axe.violations,[]);assert.deepEqual(errors,[]);
    stage='screenshot';await p.evaluate(()=>window.scrollTo(0,0));row.png=new URL(origin).hostname+'-row'+row.row+'-390.png';await p.screenshot({path:resolve(out,row.png),fullPage:false});row.pass=true;
   }catch(e){row.pass=false;row.failedStage=stage;row.error=String(e.message).slice(0,1000);}finally{await c.close();}
  }
  let closing=null,closingError=null;try{closing=await currentWorker();assert.deepEqual(closing,opening);}catch(e){closingError=String(e.message).slice(0,1000);}
  await writeFile(resolve(out,'report.json'),JSON.stringify({worker,opening,closing,closingError,rows,verificationOnly:true,googleIndexingClaimed:false,manualWcagClaimed:false,externalFormsSubmitted:false,fullPageScreenshots:false},null,2)+'\n');
  assert.equal(closingError,null);assert.equal(rows.filter(x=>x.pass).length,12,JSON.stringify(rows.filter(x=>!x.pass)));
 }
}finally{await browser.close();}
