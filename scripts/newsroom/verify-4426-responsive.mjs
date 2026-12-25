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
  // Classify only the actual dedicated count span, live status and read timestamp elements.
  assert.equal(d.news.counts.length,1,'one Newest Stories count');const match=/^(\d+) (current|retrieved) stories$/.exec(d.news.counts[0]);assert.ok(match,'exact count label');const n=Number(match[1]);assert.ok(Number.isSafeInteger(n)&&n>=0);
  const partial=d.news.statuses.filter(t=>t.startsWith('The latest-news feed is incomplete because part of the read did not succeed'));
  const unavailable=d.news.statuses.filter(t=>t.startsWith('The latest-news feed is temporarily unavailable'));
  const quiet=d.news.statuses.filter(t=>t.startsWith('No newly verified reports are available in the past seven days.'));
  if(match[2]==='current'){assert.equal(partial.length+unavailable.length,0);assert.equal(quiet.length,n===0?1:0);}
  else{assert.equal(quiet.length,0);assert.equal(partial.length+unavailable.length,1,'retrieved count requires explicit failure status');if(unavailable.length)assert.equal(n,0);}
  assert.ok(d.news.receipts.length<=1);if(!unavailable.length)assert.equal(d.news.receipts.length,1);
  for(const x of d.news.receipts){assert.ok(x.text.startsWith('Feed read completed at')&&x.text.includes('not a new report’s publication time.'));assert.equal(x.times.length,1);assert.ok(Number.isFinite(Date.parse(x.times[0])));}
 }
 if(path==='/privacy')assert.deepEqual(d.privacyTargets,Object.values(privacyTargets));
 if(path==='/shop')assert.ok(d.previewCount>0&&d.nestedControls===0,'separate product links and preview controls');
 if(!raw){assert.equal(d.width,width);assert.ok(d.scroll<=width&&d.body<=width,'horizontal overflow');assert.equal(d.unnamed,0,'unnamed main controls');assert.equal(d.missingAlt,0,'main images need alt text');}
}
function fixture(path){const e=cases[path];return {main:1,h1:[e.h1],lang:'en',title:[e.title],desc:[e.desc],canonical:[apex+path],robots:['index,follow'],invalidJsonld:0,jsonldCount:1,text:e.claims.join(' ')+(path==='/happening-now'?' 7 current stories. Feed read completed at now. This is the response time, not a new report’s publication time.':''),links:e.links.map(absolute),news:path==='/happening-now'?{counts:['7 current stories'],statuses:[],receipts:[{text:'Feed read completed at now. This is the response time, not a new report’s publication time.',times:['2026-12-25T20:41:49Z']}]}:null,privacyTargets:path==='/privacy'?Object.values(privacyTargets):[],previewCount:path==='/shop'?2:0,nestedControls:0,width,scroll:width,body:width,unnamed:0,missingAlt:0};}
let negatives=0;
for(const path of paths){const d=fixture(path);verify(d,path);for(const mutation of [{canonical:[direct+path]},{h1:[]},{robots:['noindex,follow']},{desc:['wrong']},{invalidJsonld:1},{scroll:391},{unnamed:1},{missingAlt:1},...(cases[path].claims.length?[{text:d.text.replace(cases[path].claims[0],'missing')}]:[]),{links:d.links.slice(1)}]){assert.throws(()=>verify({...d,...mutation},path));negatives++;}}
for(const [path,mutation] of [['/privacy',{privacyTargets:['wrong']}],['/shop',{nestedControls:1}],['/happening-now',{news:{...fixture('/happening-now').news,statuses:['The latest-news feed is temporarily unavailable']}}],['/happening-now',{news:{...fixture('/happening-now').news,counts:[]}}]]){assert.throws(()=>verify({...fixture(path),...mutation},path));negatives++;}
assert.equal(paths.length,6);
for(const news of [{counts:['0 current stories'],statuses:['No newly verified reports are available in the past seven days.'],receipts:fixture('/happening-now').news.receipts},{counts:['2 retrieved stories'],statuses:['The latest-news feed is incomplete because part of the read did not succeed. Other verified reports may be unavailable.'],receipts:fixture('/happening-now').news.receipts},{counts:['0 retrieved stories'],statuses:['The latest-news feed is temporarily unavailable. We cannot establish whether new verified reports are available.'],receipts:[]}])verify({...fixture('/happening-now'),news},'/happening-now');
for(const news of [{counts:['0 current stories'],statuses:[],receipts:fixture('/happening-now').news.receipts},{counts:['1 retrieved stories'],statuses:['The latest-news feed is temporarily unavailable'],receipts:[]},{counts:['2 retrieved stories'],statuses:[],receipts:[]},{counts:['7 current stories'],statuses:[],receipts:[]}]){assert.throws(()=>verify({...fixture('/happening-now'),news},'/happening-now'));negatives++;}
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
  const readerText=e=>norm(raw?e.textContent:e.innerText),storyHeadings=all('h2',main).filter(e=>readerText(e)==='Newest Stories');
  const sections=storyHeadings.map(e=>e.parentElement?.parentElement).filter(Boolean),countSpans=storyHeadings.flatMap(e=>all('span',e.parentElement)).map(readerText),statusNodes=sections.flatMap(e=>all('[role=status]',e)).map(readerText).filter(t=>/^(The latest-news feed|No newly verified reports)/.test(t));
  const receipts=sections.flatMap(e=>all('p',e)).filter(e=>readerText(e).startsWith('Feed read completed at')).map(e=>({text:readerText(e),times:all('time[datetime]',e).map(t=>t.getAttribute('datetime'))}));
  return {main:all('main').length,h1:headings,lang:doc.documentElement.lang,title:vals('title'),desc:vals('meta[name=description]','content'),canonical:vals('link[rel=canonical]','href'),robots:vals('meta[name=robots]','content'),invalidJsonld:schemas.filter(x=>{try{JSON.parse(x.textContent);return false}catch{return true}}).length,jsonldCount:schemas.length,text:norm(raw?main.textContent:main.innerText),links:all('a[href]',main).map(x=>new URL(x.getAttribute('href'),'https://keeptxred.com').href),news:{counts:countSpans,statuses:statusNodes,receipts},privacyTargets,previewCount:all('button[aria-pressed]',main).length,nestedControls:all('a button,a input,button a',main).length,width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth,unnamed:raw?0:all('a[href],button',main).filter(visible).filter(e=>!named(e)).length,missingAlt:all('img:not([alt])',main).length};
 },raw);}
async function privacyKeyboard(page){
 const results=[];for(const [label,id] of Object.entries(privacyTargets)){const a=page.getByRole('link',{name:label,exact:true});assert.equal(await a.getAttribute('href'),'#'+id);await a.focus();await page.keyboard.press('Enter');const r=await page.evaluate(()=>({id:document.activeElement?.id,tag:document.activeElement?.tagName,hash:location.hash}));assert.deepEqual(r,{id,tag:'H2',hash:'#'+id});results.push(id);}return results;
}
const previewName='Preview White color for Keep Texas Red Cowboy Bull Rider T-Shirt Rodeo Western Graphic Tee, Conservative Texas Republican Tee, Patriotic Gift for Men and Women';
async function shopInteraction(page,mode){
 assert.ok(['touch','keyboard'].includes(mode));const btn=page.getByRole('button',{name:previewName,exact:true});
 await page.waitForLoadState('load',{timeout:15000});await btn.waitFor({state:'visible',timeout:15000});assert.equal(await btn.count(),1);assert.ok(await btn.isEnabled());await btn.scrollIntoViewIfNeeded({timeout:10000});assert.ok(await btn.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0;}),'exact preview in visible viewport before activation');
 const start=page.url();let nav=0;const onNav=f=>{if(f===page.mainFrame())nav++};page.on('framenavigated',onNav);
 const snap=()=>btn.evaluate(e=>{const a=e.closest('article');return {pressed:e.getAttribute('aria-pressed'),img:a.querySelector('img')?.src,href:a.querySelector('a')?.getAttribute('href'),price:a.innerText.match(/\$[0-9.]+/)?.[0],focused:document.activeElement===e};});
 await btn.evaluate(e=>{e.dataset.ktrProbeEvents='';for(const type of ['keydown','keyup','click','touchstart','touchend'])e.addEventListener(type,event=>{const k=event.type==='click'?'click':event.type.startsWith('touch')?'touch':event.key==='Enter'?'enter':event.key===' '?'space':'other';e.dataset.ktrProbeEvents=(e.dataset.ktrProbeEvents||'')+event.type+':'+k+';';});});
 const before=await snap();assert.equal(before.pressed,'false');assert.ok(before.img&&before.href&&before.price);
 const evidence=async()=>({state:await snap(),events:await btn.getAttribute('data-ktr-probe-events'),readyState:await page.evaluate(()=>document.readyState),mainFrameNavigations:nav});
 const activate=async(key,pressed)=>{
  if(mode==='touch')await btn.tap();else await btn.press(key);
  try{await page.waitForFunction(({label,pressed})=>[...document.querySelectorAll('button[aria-pressed]')].some(e=>e.getAttribute('aria-label')===label&&e.getAttribute('aria-pressed')===pressed),{label:previewName,pressed},{timeout:10000});}
  catch(e){throw new Error(mode+' '+key+' failed exact preview activation: '+JSON.stringify(await evidence()));}
  return snap();
 };
 const on=await activate('Enter','true');if(mode==='keyboard')assert.equal(on.focused,true);assert.notEqual(on.img,before.img);assert.equal(on.href,before.href);assert.equal(on.price,before.price);
 const after=await activate('Space','false');if(mode==='keyboard')assert.equal(after.focused,true);assert.deepEqual({...after,focused:before.focused},before);page.off('framenavigated',onNav);assert.equal(page.url(),start);assert.equal(nav,0);const events=await btn.getAttribute('data-ktr-probe-events');assert.ok(events?.includes('click:click;'));if(mode==='touch')assert.ok(events.includes('touchstart:touch;'));else assert.ok(events.includes('keydown:enter;')&&events.includes('keydown:space;'));return {mode,toggled:true,reset:true,priceStable:true,hrefStable:true,noNavigation:true,events};
}
const mobileOptions={viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'},keyboardOptions={viewport:{width,height:844},deviceScaleFactor:1,isMobile:false,hasTouch:false,serviceWorkers:'block'};
const shopFixture='<html lang="en"><head><title>Preview fixture</title><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main><h1>Preview fixture</h1><article><a href="/shop/6a52eef61e7f67c4f10b959a">Product<img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E" alt="Sample shirt">$38.25</a><button aria-pressed="false" type="button" aria-label="'+previewName+'">Preview</button></article></main></body></html>';
async function installShopFixture(p){await p.setContent(shopFixture);await p.evaluate(()=>{const b=document.querySelector('main button'),img=b.closest('article').querySelector('img'),base=img.src;b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',String(!on));img.src=on?base:base+'#white';});});}
async function inputFixture(browser){
 const results={};for(const [mode,options] of [['touch',mobileOptions],['keyboard',keyboardOptions]]){const c=await browser.newContext(options);try{const p=await c.newPage();await installShopFixture(p);assert.equal(await p.evaluate(()=>innerWidth),width);results[mode]=await shopInteraction(p,mode);}finally{await c.close();}}
 // Determine whether this exact touch-emulated Chromium delivers synthetic physical key events.
 // A working control is mandatory; if it demonstrably delivers no events, do not confuse that runner limitation with an application event handler.
 const c=await browser.newContext(mobileOptions);try{const p=await c.newPage();await installShopFixture(p);const btn=p.getByRole('button',{name:previewName,exact:true});await btn.evaluate(e=>{e.dataset.ktrKeyProbe='';for(const type of ['keydown','keyup','click'])e.addEventListener(type,()=>e.dataset.ktrKeyProbe+=type+';');});await btn.press('Enter');const r=await btn.evaluate(e=>({events:e.dataset.ktrKeyProbe,pressed:e.getAttribute('aria-pressed'),focused:document.activeElement===e}));assert.equal(r.focused,true);if(r.events){assert.ok(r.events.includes('keydown')&&r.events.includes('click'));assert.equal(r.pressed,'true');results.mobilePhysicalKeyboard='supported';}else{assert.equal(r.pressed,'false');results.mobilePhysicalKeyboard='no synthetic keyboard events in control';}}finally{await c.close();}
 return results;
}
async function axe(page){await page.addScriptTag({path:axePath});const a=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));return {passes:a.passes.length,violations:a.violations.map(x=>({id:x.id,nodes:x.nodes.slice(0,12).map(n=>n.target),total:x.nodes.length})),incomplete:a.incomplete.map(x=>({id:x.id,nodes:x.nodes.slice(0,12).map(n=>n.target),total:x.nodes.length}))};}
const out=resolve('artifacts/ktr-4426-responsive');
if(!self){assert.match(worker??'',/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??'',/^[a-f0-9]{32}$/);assert.ok(token);await mkdir(out,{recursive:true});}
const browser=await chromium.launch({headless:true});
try{
 const inputControls=await inputFixture(browser);console.log('Exact 390px input fixtures: '+JSON.stringify(inputControls));
 if(self){
  const p=await browser.newPage({viewport:{width,height:900}});
  for(const path of paths){const d=fixture(path),e=cases[path];const sample=path==='/happening-now'?'<section><div><h2>Newest Stories</h2><span>7 current stories</span></div><p>Feed read completed at <time datetime="2026-12-25T20:41:49Z">2026-12-25 20:41 UTC</time>. This is the response time, not a new report’s publication time.</p></section>':path==='/privacy'?'<nav aria-label="Privacy policy sections">'+Object.entries(privacyTargets).map(([name,id])=>'<a href="#'+id+'">'+name+'</a>').join('')+'</nav>'+Object.values(privacyTargets).map(id=>'<h2 id="'+id+'" tabindex="-1">'+id+'</h2>').join(''):path==='/shop'?'<article><a href="/shop/6a52eef61e7f67c4f10b959a">Product<img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E" alt="Sample shirt">$38.25</a><button aria-pressed="false" type="button" aria-label="Preview White color for Keep Texas Red Cowboy Bull Rider T-Shirt Rodeo Western Graphic Tee, Conservative Texas Republican Tee, Patriotic Gift for Men and Women">Preview</button></article>':'';
   await p.setContent('<html lang="en"><head><title>'+e.title+'</title><meta name="description" content="'+e.desc+'"><meta name="robots" content="index,follow"><link rel="canonical" href="'+apex+path+'"><script type="application/ld+json">{"@type":"WebPage"}</script></head><body><main><h1>'+(path==='/happening-now'?'Latest<br><span>Texas News</span>':e.h1)+'</h1><p>'+d.text+'</p>'+e.links.map((x,i)=>'<a href="'+x+'">Link '+i+'</a>').join(' ')+sample+'</main></body></html>');
   verify(await inspect(p),path);verify(await inspect(p,await p.content()),path,true);if(path==='/happening-now'){const broken=(await p.content()).replace('Latest<br>','Latest');assert.throws(()=>verify({ ...fixture(path),h1:['LatestTexas News']},path,true));await assert.rejects(async()=>verify(await inspect(p,broken),path,true));}if(path==='/privacy')assert.deepEqual(await privacyKeyboard(p),Object.values(privacyTargets));const a=await axe(p);assert.ok(a.passes>0);assert.deepEqual(a.violations,[]);
  }
  await p.setContent('<html lang="en"><head><title>negative fixture</title></head><body><main><h1>Fixture</h1><button></button></main></body></html>');const a=await axe(p);assert.ok(a.violations.some(x=>x.id==='button-name'),'unnamed button must fail real axe');await p.close();console.log('6 Chromium/axe fixtures and '+negatives+' semantic mutations passed; real unnamed-button negative rejected');
 }else{
  const opening=await currentWorker(),rows=[];
  for(const origin of [apex,direct])for(const path of paths){
   const row={origin,path,row:cases[path].row,width};rows.push(row);
   const extraHTTPHeaders=origin===direct?{'x-keeptxred-deployment-smoke':'canonical'}:{};const c=await browser.newContext({...mobileOptions,extraHTTPHeaders});
   let stage='navigation';try{const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const url=origin+path+'?protected-verification='+worker,res=await p.goto(url,{waitUntil:'domcontentloaded',timeout:25000});assert.equal(res?.status(),200);assert.equal(p.url(),url);assert.doesNotMatch(res.headers()['x-robots-tag']??'',/noindex|nofollow/i);
    stage='raw';verify(await inspect(p,await res.text()),path,true);stage='visible';await p.locator('main h1').waitFor({state:'visible',timeout:15000});await p.keyboard.press('Tab');await p.keyboard.press('Escape');const d=await inspect(p);verify(d,path);row.data={h1:d.h1,title:d.title,desc:d.desc,canonical:d.canonical,robots:d.robots,exactClaims:cases[path].claims.length,links:cases[path].links,news:path==='/happening-now'?d.news:null,layout:{width:d.width,scroll:d.scroll,body:d.body}};
    if(path==='/privacy'){stage='privacy-keyboard';row.keyboard=await privacyKeyboard(p);}
    if(path==='/shop'){
      stage='shop-touch';row.touch=await shopInteraction(p,'touch');
      // The independent 390px keyboard context is mandatory; never treat touch success as keyboard success.
      stage='shop-keyboard-390';const k=await browser.newContext({...keyboardOptions,extraHTTPHeaders});try{const kp=await k.newPage(),kr=await kp.goto(url,{waitUntil:'domcontentloaded',timeout:25000});assert.equal(kr?.status(),200);assert.equal(kp.url(),url);verify(await inspect(kp,await kr.text()),path,true);await kp.locator('main h1').waitFor({state:'visible',timeout:15000});verify(await inspect(kp),path);row.keyboard=await shopInteraction(kp,'keyboard');}finally{await k.close();}
      row.mobilePhysicalKeyboard=inputControls.mobilePhysicalKeyboard;
      if(inputControls.mobilePhysicalKeyboard==='supported'){
       stage='shop-mobile-physical-keyboard';const m=await browser.newContext({...mobileOptions,extraHTTPHeaders});try{const mp=await m.newPage(),mr=await mp.goto(url,{waitUntil:'domcontentloaded',timeout:25000});assert.equal(mr?.status(),200);assert.equal(mp.url(),url);verify(await inspect(mp,await mr.text()),path,true);await mp.locator('main h1').waitFor({state:'visible',timeout:15000});verify(await inspect(mp),path);row.mobileKeyboard=await shopInteraction(mp,'keyboard');}finally{await m.close();}
      }
    }
    stage='axe';row.axe=await axe(p);assert.ok(row.axe.passes>0);assert.deepEqual(row.axe.violations,[]);assert.deepEqual(errors,[]);
    stage='screenshot';await p.evaluate(()=>window.scrollTo(0,0));row.png=new URL(origin).hostname+'-row'+row.row+'-390.png';await p.screenshot({path:resolve(out,row.png),fullPage:false});row.pass=true;
   }catch(e){row.pass=false;row.failedStage=stage;row.error=String(e.message).slice(0,1000);}finally{await c.close();}
  }
  let closing=null,closingError=null;try{closing=await currentWorker();assert.deepEqual(closing,opening);}catch(e){closingError=String(e.message).slice(0,1000);}
  await writeFile(resolve(out,'report.json'),JSON.stringify({worker,opening,closing,closingError,rows,inputControls,verificationOnly:true,googleIndexingClaimed:false,manualWcagClaimed:false,externalFormsSubmitted:false,fullPageScreenshots:false},null,2)+'\n');
  assert.equal(closingError,null);assert.equal(rows.filter(x=>x.pass).length,12,JSON.stringify(rows.filter(x=>!x.pass)));
 }
}finally{await browser.close();}
