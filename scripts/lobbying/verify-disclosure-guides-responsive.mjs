#!/usr/bin/env node
// Read-only postflight. Run after exact protected Worker evidence is available.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright-core');
const axePath=require.resolve('axe-core/axe.min.js');
const publicOrigin='https://keeptxred.com';
const directOrigin='https://keeptxred-site.freddy-coppola.workers.dev';
const hub='/texas-government';
const slugs=['texas-lobbying-2026','texas-campaign-finance-2026'];
const urlFor=s=>hub+'/reference/'+s;
const band2026='https://www.ethics.texas.gov/wp-content/uploads/2025/07/HowToImportClientsAndAssistants.pdf#page=13';
const band2027='https://www.ethics.texas.gov/wp-content/uploads/2026/11/LobbyRegistration-2027.pdf#page=1';
const clerk='https://votetravis.gov/candidates-office-holders/campaign-finance/';
const expenditure='https://www.ethics.texas.gov/data/search/lobby/LobbyExpendituresByCategory.pdf';
const widths=[390,1440];
const selfTest=process.argv.length===3&&process.argv[2]==='--self-test';
assert.ok(selfTest||process.argv.length===2,'Unknown argument');
const out=resolve(process.env.KTR_DISCLOSURE_REPORT_DIR??'artifacts/ktr-disclosure-responsive');
const sourceBytes=readFileSync(new URL('../../src/data/lobbying-2026-source-status.json',import.meta.url));
const sourceStatus=JSON.parse(sourceBytes);
const sourceStatusBlob=createHash('sha1').update('blob '+sourceBytes.length+'\0').update(sourceBytes).digest('hex');
if(!selfTest)assert.equal(sourceStatusBlob,process.env.KTR_SIGNED_TEC_STATUS_BLOB,'browser source status is not the authenticated signed receipt');
const sourceLabel=new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(sourceStatus.checkedAt));
const worker=process.env.KTR_EXPECTED_WORKER_VERSION;
// Probe the official read-only Cloudflare deployment API before and after all
// cases. The app may not expose a Worker header; if configured, require it too.
const versionHeader=process.env.KTR_WORKER_VERSION_HEADER;
const account=process.env.CLOUDFLARE_ACCOUNT_ID;
const apiToken=process.env.CLOUDFLARE_API_TOKEN;
if(!selfTest){assert.match(worker??'',/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i);if(versionHeader)assert.match(versionHeader,/^[a-z0-9-]+$/);assert.match(account??'',/^[a-f0-9]{32}$/i);assert.ok(apiToken,'protected Worker read token required');await mkdir(out,{recursive:true});}
async function currentWorker(label){
 const url='https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/keeptxred-site/deployments';
 const r=await fetch(url,{headers:{Authorization:'Bearer '+apiToken,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200,label+' Cloudflare deployment read failed');
 const j=await r.json();assert.equal(j.success,true);
 const current=j.result?.deployments?.[0];
 assert.ok(current?.id,label+' missing active deployment');
 assert.equal(current.versions?.length,1,label+' unexpected traffic split');
 assert.equal(current.versions[0].percentage,100,label+' Worker not fully active');
 assert.equal(current.versions[0].version_id,worker,label+' wrong active Worker');
 return {id:current.id,worker};
}
function verifyFaq(r,slug){
 assert.equal(r.faq.length,1);
 assert.equal(r.faq[0].mainEntity.length,slug===slugs[0]?6:4,'exact guide FAQ count');
 for(const q of r.faq[0].mainEntity){
  assert.ok(r.visibleHeading.includes(q.name),q.name+' not a visible FAQ heading');
  assert.ok(r.mainText.includes(q.acceptedAnswer.text),q.name+' answer not visible');
 }
}
function verifySpending(r){
 for(const value of ['$1,413,219.22','$52,041.38','$2,368,973.44']) assert.ok(r.spendText.includes(value),value+' not in correct partial snapshot');
 assert.ok(!r.spendText.includes('$19,032,037.39'),'2025 comparison incorrectly placed inside 2026 table');
 assert.match(r.spendComparisonText,/same dated report lists \$19,032,037\.39 for 2025/);
 assert.match(r.spendComparisonText,/2025 and 2026 rows represent different reporting periods/);
}
const contextHeaders=origin=>origin===directOrigin?{'x-keeptxred-deployment-smoke':'canonical'}:{};
async function verifyDirectRedirect(slug){
 const r=await fetch(directOrigin+urlFor(slug),{redirect:'manual',signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,301,'unmarked direct origin must still redirect');
 assert.equal(r.headers.get('location'),publicOrigin+urlFor(slug),'unmarked direct origin canonical redirect');
 await r.body?.cancel();
}
function verifyDec21VisibleReceipt(r,reportDate,metadataLabel){
 assert.ok(r.mainText.includes(reportDate),'current signed expenditure report print date missing');
 assert.ok(r.mainText.includes('Latest published TEC source fingerprint snapshot: '+metadataLabel),'current signed source fingerprint date missing');
 assert.match(r.mainText,/Last verified:\s*December 3, 2026/,'historical whole-guide review date must be retained');
 assert.match(r.mainText,/PDF printed December 21, 2026\./);
 assert.match(r.mainText,/match the filer ID under the specific client name, then compare the displayed start and end dates, classification and code/);
 assert.match(r.mainText,/59\.7% of the \$2,368,973\.44 reported in the partial 2026 row/);
 assert.match(r.mainText,/lobbyist count of 1,621 for that row/);
 for(const [label,amount] of [['Transportation','$232,887.65'],['Food and beverages','$1,413,219.22'],['Entertainment','$256,878.06'],['Gifts','$52,041.38'],['Awards','$11,693.68'],['Events','$58,000.00'],['Media','$344,253.45'],['Dated 2026 partial total','$2,368,973.44']]){
  assert.ok(r.spendText.replace(/\s+/g,' ').includes(label+' '+amount),label+' current signed table amount missing or misplaced');
 }
}
function verify(r,{slug,width}){
 initial(r,slug,width);
 const website=publicOrigin+urlFor(slug);
 assert.deepEqual(r.canonical,[website],'one public canonical on both origins');
 assert.equal(r.article.length,1);assert.equal(r.article[0].mainEntityOfPage?.['@id']??r.article[0].mainEntityOfPage,website,'Article source identity');
 assert.equal(r.breadcrumb.length,1);
 const breadcrumbTail=r.breadcrumb[0].itemListElement.at(-1);
 assert.equal(breadcrumbTail.item?.['@id']??breadcrumbTail.item,website);
 verifyFaq(r,slug);
 assert.ok(r.paths.includes(hub));
 assert.ok(r.paths.includes(urlFor(slugs.find(s=>s!==slug))),'missing reciprocal disclosure link');
 if(slug===slugs[0]){
  assert.match(r.mainText,/Worked example: read the compensation code for the activity year/);
  assert.doesNotMatch(r.mainText,/Worked example: read the compensation code for the filing year/);
  assert.match(r.example,/\$23,000.*LOBBCOMP02.*\$22,890.*LOBBCOMP01.*\$23,500/);
  assert.match(r.mainText,/even if you file, amend or look up the record in another year/);
  assert.deepEqual(r.exampleLinks,[band2026,band2027]);
  assert.ok(r.sourceLinks.includes(expenditure));
  verifyDec21VisibleReceipt(r,sourceStatus.expenditures.reportPrintedAt,sourceLabel);
  verifySpending(r);
  assert.match(r.mainText,/partial snapshot, not complete 2026 annual spending/);
  assert.equal(r.scopedTables,3);
 }else{
  assert.match(r.example,/Travis County office.*November 11, 2021 – Present.*county document number.*state-office.*does not establish that it was not filed/);
  assert.deepEqual(r.exampleLinks,[clerk]);
  assert.ok(r.sourceLinks.some(x=>/^https:\/\/www\.ethics\.texas\.gov\//.test(x)));
 }
}

const scrollRegionLabels=['Example client–lobbyist registrations, scroll horizontally','2026 client compensation code ranges, scroll horizontally','2026 reported activity spending, scroll horizontally'];
async function verifyDisclosureTableKeyboard(page,width){
 const regions=page.locator('main [role="region"][aria-label$=", scroll horizontally"]');
 assert.equal(await regions.count(),3,'exact named disclosure table scrolling regions');
 let overflowing=0;
 for(let i=0;i<scrollRegionLabels.length;i++){
  const r=regions.nth(i);
  assert.equal(await r.getAttribute('aria-label'),scrollRegionLabels[i]);
  assert.equal(await r.getAttribute('tabindex'),'0','table scrolling region is not a keyboard tab stop');
  assert.equal(await r.locator(':scope > table > caption').count(),1,'scrolling region lost its captioned table');
  await r.focus();
  assert.ok(await r.evaluate(el=>document.activeElement===el),'table region did not receive keyboard focus');
  await r.press('ArrowRight');
  const geometry=await r.evaluate(el=>({overflow:el.scrollWidth>el.clientWidth+1,outline:getComputedStyle(el).outlineStyle,outlineWidth:parseFloat(getComputedStyle(el).outlineWidth)}));
  assert.ok(geometry.outline!=='none'&&geometry.outlineWidth>=2,'table scrolling region has no visible focus outline');
  if(geometry.overflow){
   overflowing++;
   await page.waitForFunction(el=>el.scrollLeft>0,await r.elementHandle(),{timeout:3000});
  }
 }
 if(width===390)assert.ok(overflowing>0,'mobile keyboard scroll fixture did not exercise overflow');
 return {regions:3,overflowing};
}

function testScopedOracles(){
 for(const slug of slugs){
  const n=slug===slugs[0]?6:4;
  const mainEntity=Array.from({length:n},(_,i)=>({name:'Question '+i,acceptedAnswer:{text:'Answer '+i}}));
  const r={faq:[{mainEntity}],visibleHeading:mainEntity.map(q=>q.name),mainText:mainEntity.map(q=>q.acceptedAnswer.text).join(' ')};
  verifyFaq(r,slug);
  assert.throws(()=>verifyFaq({...r,faq:[{mainEntity:mainEntity.slice(1)}]},slug),/exact guide FAQ count/);
  assert.throws(()=>verifyFaq({...r,faq:[{mainEntity:[...mainEntity,mainEntity[0]]}]},slug),/exact guide FAQ count/);
  assert.throws(()=>verifyFaq({...r,visibleHeading:[]},slug),/not a visible FAQ heading/);
 }
 const r={spendText:'$1,413,219.22 $52,041.38 $2,368,973.44',spendComparisonText:'The same dated report lists $19,032,037.39 for 2025. The 2025 and 2026 rows represent different reporting periods.'};
 verifySpending(r);
 assert.throws(()=>verifySpending({...r,spendText:r.spendText+' $19,032,037.39'}),/incorrectly placed/);
 assert.throws(()=>verifySpending({...r,spendComparisonText:''}),/same dated report/);
 assert.throws(()=>verifySpending({...r,spendText:'$1,413,219.22 $52,041.38'}),/not in correct partial snapshot/);
 const receipt={mainText:'Last verified: December 3, 2026. Latest published TEC source fingerprint snapshot: Dec 22, 2026. December 22, 2026 3:00:32 AM. PDF printed December 21, 2026. match the filer ID under the specific client name, then compare the displayed start and end dates, classification and code. 59.7% of the $2,368,973.44 reported in the partial 2026 row. lobbyist count of 1,621 for that row',spendText:'Transportation $232,887.65 Food and beverages $1,413,219.22 Entertainment $256,878.06 Gifts $52,041.38 Awards $11,693.68 Events $58,000.00 Media $344,253.45 Dated 2026 partial total $2,368,973.44'};
 const currentDate='December 22, 2026 3:00:32 AM',currentLabel='Dec 22, 2026';
 verifyDec21VisibleReceipt(receipt,currentDate,currentLabel);
 for(const [expected,wrong] of [[currentDate,'December 20, 2026 3:00:47 AM'],[currentLabel,'Dec 21, 2026'],['Last verified: December 3, 2026','Last verified: December 22, 2026'],['PDF printed December 21, 2026','PDF printed December 20, 2026'],['specific client name','lobbyist name alone'],['59.7%','60%'],['1,621','1,619']])assert.throws(()=>verifyDec21VisibleReceipt({...receipt,mainText:receipt.mainText.replace(expected,wrong)},currentDate,currentLabel));
 assert.throws(()=>verifyDec21VisibleReceipt({...receipt,spendText:receipt.spendText.replace('$232,887.65','$1')},currentDate,currentLabel));
 assert.deepEqual(contextHeaders(publicOrigin),{});
 assert.deepEqual(contextHeaders(directOrigin),{'x-keeptxred-deployment-smoke':'canonical'});
}
function initial(r,slug,width){
 assert.equal(r.w,width);
 assert.ok(r.scrollWidth<=width&&r.bodyScroll<=width,'page horizontally overflows: '+JSON.stringify({document:r.scrollWidth,body:r.bodyScroll,elements:r.overflowElements}));
 assert.equal(r.main,1);assert.equal(r.h1.length,1);assert.match(r.h1[0],slug.includes('lobbying')?/Texas Lobbyists in 2026/:/Texas Campaign Finance 2026/);
 assert.ok(r.skip&&r.skipTarget&&r.lang&&r.missingNames===0,'basic accessibility failure');
 assert.equal(r.title.length,1);assert.ok(r.title[0].length>=28&&r.title[0].length<=75);
 assert.equal(r.description.length,1);assert.ok(r.description[0].length>=85&&r.description[0].length<=160);
 assert.equal(r.robots.length,1);assert.match(r.robots[0],/\bindex\b.*\bfollow\b/);assert.doesNotMatch(r.robots[0],/noindex|nofollow/);
 assert.ok(r.schemaInert);
}
async function inspect(page){
 return page.evaluate(()=>{
  const all=(s,context=document)=>[...context.querySelectorAll(s)];
  const vals=(s,attr)=>all(s).map(x=>attr?x.getAttribute(attr):x.textContent.trim());
  const m=document.querySelector('main');
  const s=all('script[type="application/ld+json"]');
  const graph=s.flatMap(x=>{const n=JSON.parse(x.textContent);return n['@graph']??[n]});
  const examples=all('p',m).filter(x=>/hypothetical \$23,000|Worked example: for a 2026 candidate/.test(x.innerText));
  if(examples.length!==1)throw Error('Expected one rendered example');
  const tables=all('table',m);
  const spend=tables.find(t=>/TEC 2026 lobbying expenditure categories/.test(t.querySelector('caption')?.textContent??''));
  const spendComparison=spend?.parentElement?.nextElementSibling;
  return {w:innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyScroll:document.body.scrollWidth,
   overflowElements:[...document.querySelectorAll('main *')].filter(x=>x.getBoundingClientRect().right>innerWidth+1).map(x=>({tag:x.tagName,text:x.textContent.trim().slice(0,85),right:Math.round(x.getBoundingClientRect().right)})).sort((a,b)=>b.right-a.right).slice(0,8),
   main:all('main').length,h1:vals('main h1'),canonical:vals('link[rel=canonical]','href'),robots:vals('meta[name=robots]','content'),
   description:vals('meta[name=description]','content'),title:vals('title'),lang:document.documentElement.lang,
   schemaInert:s.length>=3&&s.every(x=>!x.src&&x.type==='application/ld+json'),
   article:graph.filter(x=>x['@type']==='Article'),faq:graph.filter(x=>x['@type']==='FAQPage'),breadcrumb:graph.filter(x=>x['@type']==='BreadcrumbList'),
   visibleHeading:all('h2,h3',m).filter(x=>x.getClientRects().length).map(x=>x.innerText),
   mainText:m.innerText.replace(/\s+/g,' '),example:examples[0].innerText.replace(/\s+/g,' '),exampleLinks:all('a',examples[0]).map(x=>x.href),
   sourceLinks:all('a[href]',m).filter(a=>a.origin!==location.origin).map(a=>a.href),paths:all('a[href]',m).filter(a=>a.origin===location.origin).map(a=>a.pathname),
   scopedTables:tables.filter(t=>t.querySelector('caption')&&t.querySelectorAll('th').length>0).length,spendText:spend?.innerText??'',spendComparisonText:spendComparison?.matches('p')?spendComparison.innerText.replace(/\s+/g,' '):'',
   skip:!!document.querySelector('a[href="#main-content"]'),skipTarget:!!document.getElementById('main-content'),
   missingNames:all('a[href],button',m).filter(a=>!a.textContent.trim()&&!a.getAttribute('aria-label')&&!a.querySelector('img[alt]')).length};
 });
}
const browser=await chromium.launch({headless:true,executablePath:process.env.KTR_CHROMIUM_PATH});
const rows=[];
try{
 if(selfTest){
  const context=await browser.newContext({viewport:{width:390,height:800}});
  const page=await context.newPage();
  await page.setContent('<html lang="en"><title>Texas Lobbyists in 2026 source fixture</title><meta name="description" content="'+'.'.repeat(100)+'"><meta name="robots" content="index,follow"><a href="#main-content">Skip to main content</a><main id="main-content"><h1>Texas Lobbyists in 2026</h1><p>A hypothetical $23,000 with source.</p></main></html>');
  await page.addScriptTag({path:axePath});
  const axe=await page.evaluate(async()=>await window.axe.run());
  assert.ok(Array.isArray(axe.violations),'real Chromium axe execution');
  const r=await inspect(page);
  testScopedOracles();
  await page.locator('main').evaluate(m=>{
   m.insertAdjacentHTML('beforeend','<div><table><caption>TEC 2026 lobbying expenditure categories</caption><tbody><tr><th scope="row">2026</th><td>$1,413,219.22</td><td>$52,041.38</td><td>$2,368,973.44</td></tr></tbody></table></div><p>The same dated report lists <strong>$19,032,037.39</strong> for 2025. The 2025 and 2026 rows represent different reporting periods.</p>');
  });
  verifySpending(await inspect(page));
  await page.locator('main table tbody tr').evaluate(tr=>tr.insertAdjacentHTML('beforeend','<td>$19,032,037.39</td>'));
  const wrongSpending=await inspect(page);
  assert.throws(()=>verifySpending(wrongSpending),/incorrectly placed/);
  assert.equal(r.w,390);assert.match(r.example,/hypothetical/);
  r.schemaInert=true;initial(r,slugs[0],390);
  assert.throws(()=>initial({...r,bodyScroll:410},slugs[0],390),/overflows/);
  assert.throws(()=>initial({...r,robots:['noindex,follow']},slugs[0],390),/index/);
  assert.throws(()=>verify(r,{slug:slugs[0],width:390}),/canonical/);
  await page.locator('main').evaluate((m,labels)=>{
   m.insertAdjacentHTML('beforeend','<style>.table-scroll{overflow-x:auto;width:100%;max-width:330px}.table-scroll:focus-visible{outline:2px solid #234;outline-offset:2px}.table-scroll table{min-width:680px}</style>'+labels.map(label=>'<div class="table-scroll" role="region" aria-label="'+label+'" tabindex="0"><table><caption>'+label+'</caption><tbody><tr><th scope="row">Code</th><td>Illustrative data</td></tr></tbody></table></div>').join(''));
  },scrollRegionLabels);
  assert.deepEqual(await verifyDisclosureTableKeyboard(page,390),{regions:3,overflowing:3});
  const scrollAxe=await page.evaluate(async()=>await window.axe.run({runOnly:['scrollable-region-focusable']}));
  assert.equal(scrollAxe.violations.length,0,'scroll region fixture axe failure');
  const firstRegion=page.locator('main .table-scroll').first();
  await firstRegion.evaluate(el=>el.removeAttribute('tabindex'));
  await assert.rejects(verifyDisclosureTableKeyboard(page,390),/not a keyboard tab stop/);
  await firstRegion.evaluate(el=>{el.tabIndex=0;el.setAttribute('aria-label','Wrong region, scroll horizontally')});
  await assert.rejects(verifyDisclosureTableKeyboard(page,390),/Expected values to be strictly equal/);
  await firstRegion.evaluate((el,label)=>el.setAttribute('aria-label',label),scrollRegionLabels[0]);
  await firstRegion.evaluate(el=>el.style.setProperty('outline','none','important'));
  await assert.rejects(verifyDisclosureTableKeyboard(page,390),/no visible focus outline/);
  await context.close();
  console.log('Chromium/axe fixture self-test PASS; rejects wrong canonical, overflow and noindex');
 }else{
  const openingIdentity=await currentWorker('opening');
  const guarded=(headers,label)=>{if(versionHeader)assert.equal(headers[versionHeader],worker,label+': exact signed Worker header absent or inconsistent');assert.doesNotMatch(headers['x-robots-tag']??'',/noindex|nofollow/i);};
  const opening=await browser.newContext({viewport:{width:1440,height:900}});
  try{const p=await opening.newPage();const response=await p.goto(publicOrigin+hub,{waitUntil:'domcontentloaded',timeout:20000});
   assert.equal(response?.status(),200);guarded(response.headers(),'opening hub');
   const links=await p.locator('main a[href]').evaluateAll(as=>as.map(a=>a.pathname));
   for(const slug of slugs)assert.ok(links.includes(urlFor(slug)),slug+' missing inbound hub link');
  }finally{await opening.close();}
  for(const slug of slugs)await verifyDirectRedirect(slug);
  for(const origin of [publicOrigin,directOrigin])for(const width of widths)for(const slug of slugs){
   const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,serviceWorkers:'block',extraHTTPHeaders:contextHeaders(origin)});
   const row={origin,width,slug};rows.push(row);
   try{
    const p=await context.newPage(),pageErrors=[];
    p.on('pageerror',e=>pageErrors.push(e.message));
    const response=await p.goto(origin+urlFor(slug),{waitUntil:'domcontentloaded',timeout:20000});
    assert.equal(response?.status(),200);guarded(response.headers(),slug);
    assert.equal(p.url(),origin+urlFor(slug),'wrong document received');
    const html=await response.text();
    const raw=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
    assert.match(raw,slug===slugs[0]?/A hypothetical \$23,000/:/Worked example: for a 2026 candidate for a Travis County office/,'worked example missing from SSR HTML');
    await p.locator('main h1').waitFor({state:'visible',timeout:10000});
    const data=await inspect(p);verify(data,{slug,width});
    const skip=p.locator('a[href="#main-content"]');
    await skip.focus();
    assert.equal(await skip.evaluate(x=>document.activeElement===x),true,'skip link not keyboard focusable');
    await skip.press('Enter');
    assert.equal(await p.evaluate(()=>location.hash),'#main-content');
    if(slug===slugs[0])row.tableKeyboard=await verifyDisclosureTableKeyboard(p,width);
    await p.addScriptTag({path:axePath});
    const audit=await p.evaluate(async()=>await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
    row.axe=audit.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}));
    assert.equal(row.axe.length,0,'axe route violations: '+JSON.stringify(row.axe));
    assert.deepEqual(pageErrors,[]);
    row.workerHeader=versionHeader?response.headers()[versionHeader]:null;row.accessibilityChecks=audit.passes.length;
    assert.ok(row.accessibilityChecks>0,'axe did not run');
    row.pass=true;
    await p.screenshot({path:resolve(out,new URL(origin).hostname+'-'+slug+'-'+width+'.png'),fullPage:true});
   }catch(e){row.pass=false;row.error=String(e.message).slice(0,1000);}
   finally{await context.close();}
  }
  for(const origin of [publicOrigin,directOrigin]){
   const closing=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block',extraHTTPHeaders:contextHeaders(origin)});
   try{const page=await closing.newPage();
    const r=await page.goto(origin+urlFor(slugs[0]),{waitUntil:'domcontentloaded',timeout:20000});
    assert.equal(r?.status(),200);guarded(r.headers(),'closing '+origin);
    assert.equal(page.url(),origin+urlFor(slugs[0]),'closing wrong document received');
   }finally{await closing.close();}
  }
  for(const slug of slugs)await verifyDirectRedirect(slug);
  const closingIdentity=await currentWorker('closing');
  assert.deepEqual(closingIdentity,openingIdentity,'Worker changed while acceptance ran');
  await writeFile(resolve(out,'report.json'),JSON.stringify({worker,openingIdentity,closingIdentity,sourceStatusBlob,sourceCheckedAt:sourceStatus.checkedAt,reportPrintedAt:sourceStatus.expenditures.reportPrintedAt,verificationOnly:true,googleIndexingClaimed:false,manualWcagClaimed:false,rows},null,2)+'\n');
  assert.equal(rows.filter(x=>x.pass).length,8,JSON.stringify(rows.filter(x=>!x.pass)));
  console.log('KTR disclosure responsive PASS: exact signed Worker, eight live cases, primary sources/reciprocity/axe verified.');
 }
}finally{await browser.close();}
