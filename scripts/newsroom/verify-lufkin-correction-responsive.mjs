#!/usr/bin/env node
// Read-only production acceptance; exact signed Worker and two routes only.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import { GOVERNMENT_HISTORY_AUTHORITY_PAGES } from '../../src/data/texas-government-history-authority.ts';
import { TEXAS_LOCAL_GOVERNMENT_AUTHORITY_PAGES } from '../../src/data/texas-local-government-authority.ts';
import { TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES } from '../../src/data/texas-municipal-government-authority.ts';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright-core');
const axePath=require.resolve('axe-core/axe.min.js');
const publicOrigin='https://keeptxred.com',directOrigin='https://keeptxred-site.freddy-coppola.workers.dev';
const article='/news/2026-12-17-lufkin-city-council-rejects-zoning-change-for-47-home-affordable-housing-project';
const guide='/texas-government/mayor-city-council-history';
const video='https://www.youtube.com/watch?v=oCcgfzqyUYo&t=1786s';
const archive='https://www.cityoflufkin.com/government/council_webcasts.php';
const ktre='https://www.ktre.com/2026/12/16/lufkin-city-council-votes-against-zoning-change-47-home-affordable-housing-proposal/';
const the936='https://the936.com/local-government/lufkin-council-denies-rezoning-for-47-home-development-approves-12-million-street-plan';
const titles={ [article]:'Lufkin denies 47-home rezoning request | Keep TX Red',[guide]:'Texas Mayors and City Council Powers | Keep TX Red'};
const descriptions={ [article]:"Lufkin City Council denied the 47-home project's rezoning request 4–3 on December 15, 2026. The property retains its Residential Medium zoning.", [guide]:'How Texas mayors and city councils share authority over ordinances, budgets and appointments, and how charters and city managers shape their powers.'};
const h1s={ [article]:'Lufkin denies 47-home rezoning request',[guide]:'Texas Mayors and City Councils: History, Powers and Accountability'};
const widths=[320,390,1440];
const stateSlugs=new Set(['texas-government-history','texas-legislature-history','governor-history','lieutenant-governor-history','speaker-of-the-house-history']);
const governmentPages=[...GOVERNMENT_HISTORY_AUTHORITY_PAGES.filter(p=>stateSlugs.has(p.slug)),...TEXAS_LOCAL_GOVERNMENT_AUTHORITY_PAGES,...TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES];
const guideByPath=new Map(governmentPages.map(p=>['/texas-government/'+p.slug,p]));
assert.equal(governmentPages.length,21);assert.equal(guideByPath.size,21);assert.ok(guideByPath.has(guide));
const otherGuides=[...guideByPath.keys()].filter(p=>p!==guide);
assert.equal(otherGuides.length,20);
const cases=[...[publicOrigin,directOrigin].flatMap(origin=>widths.flatMap(width=>[article,guide].map(path=>({origin,width,path})))),...widths.flatMap(width=>otherGuides.map(path=>({origin:publicOrigin,width,path})))];
assert.equal(cases.length,72);
const retiredElectionPath=href=>{const u=new URL(href,publicOrigin),p=u.pathname.replace(/\/+$/,'').toLowerCase();return u.origin===publicOrigin&&(p==='/elections'||p.startsWith('/elections/')||['/election','/election-central','/texas-elections','/elections-2026','/candidate-guides','/texas-news/elections'].includes(p));};
const self=process.argv.length===3&&process.argv[2]==='--self-test';assert.ok(self||process.argv.length===2);
const out=resolve(process.env.KTR_LUFKIN_REPORT_DIR??'artifacts/ktr-lufkin-responsive');
const worker=process.env.KTR_EXPECTED_WORKER_VERSION,account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
const contextHeaders=origin=>origin===directOrigin?{'x-keeptxred-deployment-smoke':'canonical'}:{};
async function currentWorker(){
 const r=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/keeptxred-site/deployments',{headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200);const j=await r.json();assert.equal(j.success,true);const d=j.result?.deployments?.[0];assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);return {id:d.id,worker};
}
async function directRedirect(path){
 const r=await fetch(directOrigin+path,{redirect:'manual',signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,301,'unmarked direct origin must redirect');assert.equal(r.headers.get('location'),publicOrigin+path);await r.body?.cancel();
}
const norm=x=>x.replace(/\s+/g,' ').trim();
function verify(data,path,width){
 assert.equal(data.width,width);
 assert.ok(data.scroll<=width&&data.bodyScroll<=width,'page horizontally overflows: '+JSON.stringify({width,scroll:data.scroll,bodyScroll:data.bodyScroll,overflow:data.overflow}));
 assert.deepEqual(data.h1,[h1s[path]]);
 assert.deepEqual(data.canonical,[publicOrigin+path]);assert.deepEqual(data.title,[titles[path]]);assert.deepEqual(data.description,[descriptions[path]]);
 assert.ok(data.title[0].length<=60&&data.description[0].length<=160);
 assert.equal(data.robots.length,1);assert.match(data.robots[0],/\bfollow\b/);
 assert.ok(data.main===1&&data.skip&&data.skipTarget&&data.lang&&data.unnamed===0,'landmark/accessibility failure');
 assert.ok(!data.links.some(x=>x.href.includes('galvestontx.gov/CivicAlerts.aspx?aid=2114')),'unrelated source link resurfaced');
 if(path===article){
  assert.match(data.robots[0],/\bnoindex\b/);
  assert.equal(data.schemas.filter(x=>['NewsArticle','FAQPage'].includes(x['@type'])).length,0,'quarantine schema changed');
  assert.match(data.mainText,/LOCAL GOVERNMENT/i);
  assert.match(data.mainText,/Correction — source attribution/);assert.match(data.mainText,/That notice is unrelated and has been removed/);
  assert.match(data.mainText,/29:46–29:50/);assert.match(data.mainText,/Residential Medium/);
  assert.ok(data.links.some(x=>x.path===guide&&/municipal authority/.test(x.text)));
  assert.ok(data.links.some(x=>x.path==='/sources'));
  assert.ok(data.links.some(x=>x.href===video)&&data.links.some(x=>x.href===ktre)&&data.links.some(x=>x.href===the936)&&data.links.some(x=>x.href===archive));
  assert.match(data.panelText,/4 sources\s+2 independent\s+1 primary record/i);
  assert.deepEqual(data.panelRows.map(x=>x.href),[video,ktre,the936,archive]);
  for(const x of data.panelRows){
   if(x.href===video){assert.match(x.text,/PRIMARY RECORD/);assert.doesNotMatch(x.text,/\bINDEPENDENT\b/);}
   else if(x.href===archive){assert.match(x.text,/Official record locator \(not independent reporting\)/);assert.doesNotMatch(x.text,/\bINDEPENDENT\b|\bPRIMARY RECORD\b/);}
   else{assert.match(x.text,/\bINDEPENDENT\b/);assert.doesNotMatch(x.text,/\bPRIMARY RECORD\b/);}
  }
  assert.equal(data.relatedWrongTaxLinks,0,'unrelated prior category links resurfaced');
 }else{
  assert.match(data.robots[0],/\bindex\b/);assert.doesNotMatch(data.robots[0],/noindex|nofollow/);
  assert.match(data.example,/December 15, 2026.*47-home development at 614 Abney Avenue.*5:45.*29:12.*4–3 denial at 29:46–29:50.*not a uniform voting rule/);
  assert.equal(data.links.filter(x=>x.path===article&&/Lufkin: how a recorded rezoning vote/.test(x.text)).length,1);
  assert.ok(data.links.some(x=>x.href===video)&&data.links.some(x=>x.href===archive));
  const schema=data.schemas.filter(x=>x['@type']==='Article');assert.equal(schema.length,1);assert.equal(schema[0].url,publicOrigin+path);
  assert.ok(schema[0].citation.some(x=>x.url===video)&&schema[0].citation.some(x=>x.url===archive));
  const faq=data.schemas.filter(x=>x['@type']==='FAQPage');assert.equal(faq.length,1);assert.equal(faq[0].mainEntity.length,3);
  for(const q of faq[0].mainEntity){assert.ok(data.mainText.includes(norm(q.name)));assert.ok(data.mainText.includes(norm(q.acceptedAnswer.text)));}
 }
}
function verifyAdditionalGovernmentGuide(data,path,width){
 const page=guideByPath.get(path);assert.ok(page,'unknown scoped government route');
 assert.equal(data.width,width);assert.ok(data.scroll<=width&&data.bodyScroll<=width,'page horizontal overflow: '+JSON.stringify(data.overflow));
 assert.equal(data.main,1);assert.ok(data.skip&&data.skipTarget&&data.lang&&data.unnamed===0,'basic accessibility failure');
 assert.deepEqual(data.h1,[page.title]);assert.deepEqual(data.title,[page.seoTitle]);assert.deepEqual(data.description,[page.description]);assert.deepEqual(data.canonical,[publicOrigin+path]);
 assert.equal(data.robots.length,1);assert.match(data.robots[0],/\bindex\b.*\bfollow\b/);assert.doesNotMatch(data.robots[0],/noindex|nofollow/);
 for(const paragraph of [page.intro,page.shortAnswer,...page.sections.flatMap(s=>s.paragraphs)])assert.ok(data.mainText.includes(norm(paragraph)),'missing exact published paragraph');
 for(const q of page.faqs){assert.ok(data.mainText.includes(norm(q.question)));assert.ok(data.mainText.includes(norm(q.answer)));}
 for(const source of page.sources)assert.ok(data.links.some(l=>l.href===new URL(source.href).href),'missing exact source: '+source.href);
 for(const link of page.relatedLinks.filter(l=>!retiredElectionPath(l.href))){
  assert.ok(data.links.some(l=>l.href===new URL(link.href,publicOrigin).href),'missing related link: '+link.href);
 }
 const schema=data.schemas.filter(x=>x['@type']==='Article');assert.equal(schema.length,1);assert.equal(schema[0].url,publicOrigin+path);
 assert.equal(schema[0].dateModified,page.reviewed);assert.deepEqual(schema[0].citation.map(x=>x.url),page.sources.map(x=>x.href));
 const faq=data.schemas.filter(x=>x['@type']==='FAQPage');assert.equal(faq.length,1);assert.deepEqual(faq[0].mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),page.faqs.map(q=>[q.question,q.answer]));
 assert.ok(data.title[0].length<=60&&data.description[0].length<=160,'guide metadata exceeds approved lengths');
 return {titleLength:data.title[0].length,descriptionLength:data.description[0].length};
}
function verifyEditorialLinkEvidence(evidence){
 assert.ok(evidence.underlined,'editorial standards link needs a non-color cue before hover or focus');
 assert.ok(evidence.focused&&evidence.focusVisible,'editorial standards is not visibly keyboard-focusable');
 assert.ok(evidence.outlineWidth>=2&&evidence.outlineStyle==='solid'&&evidence.outlineColor===evidence.color,'editorial standards link needs a visible outline');
}
async function inspectEditorialLink(page){
 const link=page.locator('main a[href="/editorial-standards"]').filter({hasText:/^editorial standards$/i});
 await link.waitFor({state:'visible'});
 assert.equal(await link.count(),1);
 await page.mouse.move(0,0);
 const underlined=await link.evaluate(node=>getComputedStyle(node).textDecorationLine.split(' ').includes('underline'));
 await page.keyboard.press('Tab'); // switch the browser to keyboard input modality
 await link.focus();
 const evidence=await link.evaluate(node=>{
  const css=getComputedStyle(node);
  return {focused:document.activeElement===node,focusVisible:node.matches(':focus-visible'),outlineWidth:parseFloat(css.outlineWidth),outlineStyle:css.outlineStyle,outlineColor:css.outlineColor,color:css.color};
 });
 return {...evidence,underlined};
}
async function verifyTimelineKeyboard(page){
 const timeline=page.getByRole('region',{name:'Key timeline table',exact:true});
 assert.equal(await timeline.count(),1,'exact named region for timeline table');
 assert.equal(await timeline.getAttribute('tabindex'),'0','timeline must have a sequential keyboard stop');
 assert.equal(await timeline.getByRole('table').count(),1,'timeline must keep native table semantics');
 await page.keyboard.press('Tab');
 await timeline.focus();
 const focused=await timeline.evaluate(el=>({active:document.activeElement===el,visible:el.matches(':focus-visible'),style:getComputedStyle(el).outlineStyle,width:parseFloat(getComputedStyle(el).outlineWidth)}));
 assert.ok(focused.active&&focused.visible,'timeline must receive visible keyboard focus');
 assert.ok(focused.style==='solid'&&focused.width>=2,'timeline needs a visible solid focus outline');
 return timeline;
}
async function inspect(page){
 return page.evaluate(()=>{
  const all=(s,c=document)=>[...c.querySelectorAll(s)],values=(s,a)=>all(s).map(x=>a?x.getAttribute(a):x.innerText??x.textContent);
  const m=document.querySelector('main'),panel=document.querySelector('[aria-labelledby="article-source-transparency-heading"]');
  const links=all('a[href]',m).map(a=>({href:a.href,path:new URL(a.href).pathname,text:a.innerText.replace(/\s+/g,' ').trim()}));
  const panelRows=panel?all('li',panel).map(x=>({href:x.querySelector('a')?.href,text:x.innerText})):[]; 
  const related=all('h2',m).find(x=>x.innerText==='Related Articles')?.parentElement;
  const clipped=x=>{for(let p=x.parentElement;p&&p!==document.body;p=p.parentElement){if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX))return true;}return false;};
  const overflow=all('main *').filter(x=>x.getBoundingClientRect().right>innerWidth+1&&!clipped(x)).map(x=>({tag:x.tagName,right:Math.round(x.getBoundingClientRect().right),text:x.innerText?.slice(0,90)})).slice(0,12);
  const schemas=all('script[type="application/ld+json"]').flatMap(x=>{const j=JSON.parse(x.textContent);return j['@graph']??[j]});
  return {width:innerWidth,scroll:document.documentElement.scrollWidth,bodyScroll:document.body.scrollWidth,overflow,h1:values('h1'),canonical:values('link[rel=canonical]','href'),title:[document.title],description:values('meta[name=description]','content'),robots:values('meta[name=robots]','content'),main:all('main').length,skip:!!document.querySelector('a[href="#main-content"]'),skipTarget:!!document.getElementById('main-content'),lang:document.documentElement.lang,unnamed:all('a[href],button',m).filter(a=>!a.textContent.trim()&&!a.getAttribute('aria-label')&&!a.querySelector('img[alt]')).length,links,mainText:m.innerText.replace(/\s+/g,' '),schemas,panelText:panel?.innerText??'',panelRows,relatedWrongTaxLinks:related?all('a[href]',related).filter(x=>/texas-property-tax-laws-explained|why-texas-has-no-income-tax|how-texas-counties-spend/.test(x.href)).length:0,example:all('p',m).find(x=>x.innerText.startsWith('Documented example:'))?.innerText.replace(/\s+/g,' ')??''};
 });
}
function fixture(path){
 const common={width:390,scroll:390,bodyScroll:390,overflow:[],h1:[h1s[path]],canonical:[publicOrigin+path],title:[titles[path]],description:[descriptions[path]],main:1,skip:true,skipTarget:true,lang:'en',unnamed:0,relatedWrongTaxLinks:0};
 if(path===article)return {...common,robots:['noindex,follow'],schemas:[],mainText:'LOCAL GOVERNMENT Correction — source attribution That notice is unrelated and has been removed 29:46–29:50 Residential Medium',links:[{href:publicOrigin+guide,path:guide,text:'municipal authority'},{href:publicOrigin+'/sources',path:'/sources'},...([video,ktre,the936,archive].map(href=>({href})))],panelText:'4 sources\n2 independent\n1 primary record',panelRows:[{href:video,text:'PRIMARY RECORD'},{href:ktre,text:'INDEPENDENT'},{href:the936,text:'INDEPENDENT'},{href:archive,text:'Official record locator (not independent reporting)'}]};
 const mainEntity=Array.from({length:3},(_,i)=>({name:'Question '+i,acceptedAnswer:{text:'Answer '+i}}));
 return {...common,robots:['index,follow'],mainText:mainEntity.map(q=>q.name+' '+q.acceptedAnswer.text).join(' '),links:[{href:publicOrigin+article,path:article,text:'Lufkin: how a recorded rezoning vote'}, {href:video},{href:archive}],example:'Documented example: December 15, 2026 47-home development at 614 Abney Avenue 5:45 29:12 4–3 denial at 29:46–29:50 not a uniform voting rule',schemas:[{'@type':'Article',url:publicOrigin+guide,citation:[{url:video},{url:archive}]},{'@type':'FAQPage',mainEntity}]};
}
function testFixtures(){
 for(const path of [article,guide]){
  const r=fixture(path);verify(r,path,390);
  for(const wrong of [{...r,title:['clipped']},{...r,description:['clipped']},{...r,canonical:[directOrigin+path]},{...r,scroll:391},{...r,links:r.links.slice(1)}])assert.throws(()=>verify(wrong,path,390));
 }
 const a=fixture(article),g=fixture(guide);
 assert.throws(()=>verify({...a,robots:['index,follow']},article,390));
 assert.throws(()=>verify({...a,panelText:'4 sources 4 independent 0 primary record'},article,390));
 assert.throws(()=>verify({...a,panelRows:a.panelRows.map(x=>x.href===archive?{...x,text:x.text+' INDEPENDENT'}:x)},article,390));
 assert.throws(()=>verify({...g,example:g.example.replace('4–3 denial','4–3 approval')},guide,390));
 assert.throws(()=>verify({...g,robots:['noindex,follow']},guide,390));
 assert.deepEqual(contextHeaders(publicOrigin),{});assert.deepEqual(contextHeaders(directOrigin),{'x-keeptxred-deployment-smoke':'canonical'});
}
testFixtures();
const editorialEvidence={underlined:true,focused:true,focusVisible:true,outlineWidth:2,outlineStyle:'solid',outlineColor:'rgb(20, 20, 20)',color:'rgb(20, 20, 20)'};
verifyEditorialLinkEvidence(editorialEvidence);
for(const wrong of [{underlined:false},{focused:false},{focusVisible:false},{outlineWidth:0},{outlineStyle:'none'},{outlineColor:'transparent'}]){
 assert.throws(()=>verifyEditorialLinkEvidence({...editorialEvidence,...wrong}));
}
function testAdditionalFixture(){
 const path=otherGuides[0],p=guideByPath.get(path);
 const data={width:390,scroll:390,bodyScroll:390,overflow:[],main:1,skip:true,skipTarget:true,lang:'en',unnamed:0,h1:[p.title],title:[p.seoTitle],description:[p.description],canonical:[publicOrigin+path],robots:['index, follow'],mainText:[p.intro,p.shortAnswer,...p.sections.flatMap(s=>s.paragraphs),...p.faqs.flatMap(q=>[q.question,q.answer])].map(norm).join(' '),links:[...p.sources,...p.relatedLinks.filter(l=>!retiredElectionPath(l.href))].map(x=>({href:new URL(x.href,publicOrigin).href})),schemas:[{'@type':'Article',url:publicOrigin+path,dateModified:p.reviewed,citation:p.sources.map(x=>({url:x.href}))},{'@type':'FAQPage',mainEntity:p.faqs.map(q=>({name:q.question,acceptedAnswer:{text:q.answer}}))}]};
 const metadata=verifyAdditionalGovernmentGuide(data,path,390);assert.equal(metadata.titleLength,p.seoTitle.length);
 for(const wrong of [{...data,main:2},{...data,scroll:391},{...data,title:['truncated']},{...data,links:data.links.slice(1)},{...data,mainText:'missing'},{...data,robots:['noindex,follow']}])assert.throws(()=>verifyAdditionalGovernmentGuide(wrong,path,390));
}
testAdditionalFixture();
if(!self){assert.match(worker??'',/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??'',/^[a-f0-9]{32}$/);assert.ok(token);await mkdir(out,{recursive:true});}
const browser=await chromium.launch({headless:true});
try{
 if(self){
  const c=await browser.newContext({viewport:{width:390,height:900}});const page=await c.newPage();
  await page.setContent('<html lang="en"><title>Fixture</title><a href="#main-content">Skip to main</a><main id="main-content"><h1>Fixture</h1><p>Documented example: native browser fixture</p></main></html>');
  const editorialFixture=styles=>'<html lang="en"><title>Editorial link fixture</title><style>a{color:#17191e;text-decoration:none}'+styles+'</style><main><h1>Fixture</h1><p>Read our <a href="/editorial-standards">editorial standards</a> for more information.</p></main></html>';
  await page.setContent(editorialFixture('a:hover{text-decoration:underline}'));
  await page.addScriptTag({path:axePath});
  const editorialAxe=()=>page.evaluate(async()=>await window.axe.run({runOnly:{type:'rule',values:['link-in-text-block']}}));
  const failingEditorialAxe=await editorialAxe();
  assert.ok(failingEditorialAxe.violations.some(v=>v.id==='link-in-text-block'),'axe must reject link differentiated only by color');
  const oldEditorial=await inspectEditorialLink(page);
  assert.throws(()=>verifyEditorialLinkEvidence(oldEditorial),/non-color cue/);
  await page.setContent(editorialFixture('a{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:2px}a:focus-visible{outline:2px solid currentColor;outline-offset:2px}'));
  await page.addScriptTag({path:axePath});
  const passingEditorialAxe=await editorialAxe();
  assert.deepEqual(passingEditorialAxe.violations,[]);
  verifyEditorialLinkEvidence(await inspectEditorialLink(page));
  for(const width of [320,390]){
    await page.setViewportSize({width,height:800});
  await page.setContent('<html lang="en"><title>Timeline fixture</title><style>[role=region]:focus-visible{outline:2px solid #234;outline-offset:2px}</style><main><h1>Timeline fixture</h1><div role="region" aria-label="Key timeline table" tabindex="0" style="overflow-x:auto;width:220px"><table style="width:760px"><thead><tr><th>Year</th></tr></thead><tbody><tr><td>1876</td></tr></tbody></table></div></main></html>');
    await page.addScriptTag({path:axePath});
    const axeScroll=()=>page.evaluate(async()=>await window.axe.run({runOnly:{type:'rule',values:['scrollable-region-focusable']}}));
    const timeline=await verifyTimelineKeyboard(page);
    assert.equal(await timeline.evaluate(el=>el.scrollWidth>el.clientWidth),true,'fixture must actually scroll');
    const passing=await axeScroll();
    assert.ok(passing.passes.some(v=>v.id==='scrollable-region-focusable'));
    assert.deepEqual(passing.violations,[]);
    await timeline.evaluate(el=>el.setAttribute('tabindex','-1'));
    await assert.rejects(verifyTimelineKeyboard(page),/sequential keyboard stop/);
    const failing=await axeScroll();
    assert.ok(failing.violations.some(v=>v.id==='scrollable-region-focusable'),'axe must reject a deliberately non-tabbable scrolling table');
    await timeline.evaluate(el=>{el.setAttribute('tabindex','0');el.removeAttribute('aria-label');});
    await assert.rejects(verifyTimelineKeyboard(page),/exact named region/);
    await page.locator('main [role="region"]').evaluate(el=>el.setAttribute('aria-label','Key timeline table'));
    await verifyTimelineKeyboard(page);
  }
  await page.setViewportSize({width:390,height:900});
  await page.setContent('<html lang="en"><title>Fixture</title><a href="#main-content">Skip to main</a><main id="main-content"><h1>Fixture</h1><p>Documented example: native browser fixture</p></main></html>');
  await page.addScriptTag({path:axePath});const audit=await page.evaluate(async()=>await window.axe.run());
  assert.ok(audit.passes.length>0);assert.equal((await inspect(page)).width,390);await c.close();
  console.log('Chromium/axe fixture and scoped role, link, title, robots, result and overflow negative controls PASS');
 }else{
  const opening=await currentWorker();for(const path of [article,guide])await directRedirect(path);
  const rows=[];
  for(const {origin,width,path} of cases){
   const row={origin,width,path};rows.push(row);
   const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,serviceWorkers:'block',extraHTTPHeaders:contextHeaders(origin)});
   try{
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const response=await page.goto(origin+path+'?protected-verification='+worker,{waitUntil:'domcontentloaded',timeout:20000});
    assert.equal(response?.status(),200);assert.equal(page.url(),origin+path+'?protected-verification='+worker);
    const raw=(await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
    if(path===article)assert.match(raw,/Correction — source attribution/);
    else if(path===guide)assert.match(raw,/Documented example: On December 15, 2026/);
    else assert.ok(raw.includes(guideByPath.get(path).title.replaceAll('&','&amp;'))||raw.includes(guideByPath.get(path).title),'SSR guide H1 missing');
    if(path===article)await page.locator('[aria-labelledby="article-source-transparency-heading"]').waitFor({state:'visible',timeout:15000});
    const data=await inspect(page);row.data={title:data.title,description:data.description,canonical:data.canonical,robots:data.robots,h1:data.h1,width:data.width,scroll:data.scroll,bodyScroll:data.bodyScroll,overflow:data.overflow,panelText:data.panelText,panelRows:data.panelRows,example:data.example};
    const header=response.headers()['x-robots-tag']??'';if(path!==article)assert.doesNotMatch(header,/noindex|nofollow/i);
    if(path===article){
     row.editorialLink=await inspectEditorialLink(page);
     verifyEditorialLinkEvidence(row.editorialLink);
    }
    if(path===article||path===guide)verify(data,path,width);
    else row.metadata=verifyAdditionalGovernmentGuide(data,path,width);
    const skip=page.locator('a[href="#main-content"]').first();await skip.focus();assert.equal(await skip.evaluate(x=>document.activeElement===x),true);await skip.press('Enter');assert.equal(await page.evaluate(()=>location.hash),'#main-content');
    if(path!==article)await verifyTimelineKeyboard(page);
    await page.addScriptTag({path:axePath});const axe=await page.evaluate(async()=>await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
    row.axe=axe.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}));row.axePasses=axe.passes.length;assert.ok(row.axePasses>0);assert.deepEqual(row.axe,[]);assert.deepEqual(errors,[]);
    const imageName=new URL(origin).hostname+'-'+(path===article?'article':path.split('/').at(-1))+'-'+width+'.png';
    // Full screenshots for the original twelve focused article/mayor cases.
    // Other routes retain exact DOM/axe/readback evidence with one screenshot
    // each at desktop; no duplicate high-volume images across all widths.
    if(path===article||path===guide||width===1440)await page.screenshot({path:resolve(out,imageName),fullPage:true});
    row.pass=true;
   }catch(e){row.pass=false;row.error=String(e.message).slice(0,1600);}
   finally{await context.close();}
  }
  for(const path of [article,guide])await directRedirect(path);const closing=await currentWorker();assert.deepEqual(closing,opening);
  await writeFile(resolve(out,'report.json'),JSON.stringify({worker,opening,closing,rows,verificationOnly:true,googleIndexingClaimed:false,manualWcagClaimed:false},null,2)+'\n');
  assert.equal(rows.filter(x=>x.pass).length,72,JSON.stringify(rows.filter(x=>!x.pass).map(x=>({path:x.path,origin:x.origin,width:x.width,error:x.error}))));
  console.log('PASS exact signed Worker, 72 scoped browser cases, 21 guide landmarks, exact concise metadata and Lufkin reciprocal source roles/axe.');
 }
}finally{await browser.close();}
