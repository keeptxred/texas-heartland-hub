#!/usr/bin/env node
// Exact Recovery 3 static references rows18 and27. No external form submission or broad crawl.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url),{chromium}=require('playwright-core'),axePath=require.resolve('axe-core/axe.min.js');
const publicOrigin='https://keeptxred.com',directOrigin='https://keeptxred-site.freddy-coppola.workers.dev',widths=[320,390,1440],date='2026-12-21';
const directory='https://www.sos.texas.gov/elections/election-officials-and-officeholders',calendar='https://www.sos.texas.gov/election-advisories/may-1-2027-election';
const countySource=readFileSync(new URL('../../src/data/counties.ts',import.meta.url),'utf8');
const sourceMatch=countySource.match(/export const COUNTIES:County\[\]=(\[[\s\S]*?\]);\nexport function getCountyBySlug/);assert.ok(sourceMatch,'exact county inventory shape');
const counties=JSON.parse(sourceMatch[1]).map(({name,slug})=>({name,slug}));assert.equal(counties.length,254);assert.equal(new Set(counties.map(x=>x.name)).size,254);assert.equal(new Set(counties.map(x=>x.slug)).size,254);
const countyHref=name=>directory+'?'+new URLSearchParams({county:name.replace(/\s+County$/i,'')});
const countyLinks=counties.map(x=>({name:x.name,href:countyHref(x.name)}));
const expected={
 '/about':{row:18,title:'About: Texas News & Editorial Standards | Keep TX Red',description:'Learn who publishes Keep TX Red, its conservative editorial perspective, source and AI disclosures, corrections process, shop and contact options.',h1:'ABOUT KEEP TX RED',type:'AboutPage',claims:['has a conservative editorial perspective','distinct from the factual record','Desk bylines identify the publication and its subject area','not evidence of an individual author’s credentials, a separate staff member, or a personal review of each article','Automated validation is not represented as human editorial review','A signature date and an effective date answer different questions','Card payments at checkout are processed through Stripe; do not email payment-card details','Editorial transparency and reader guidance updated December 21, 2026'],links:['/keep-texas-red','/authors','/sources','/editorial-standards#verify-an-effective-date','/contact','/shop','/privacy','https://texasdefined.com/'],inbound:['/contact']},
 '/county-elections':{row:27,title:'Texas County Election Offices & Ballot Resources | Keep TX Red',description:'Find Texas county election resources, official ballot links, county election offices, registration resources, and district information.',h1:'TEXAS COUNTY ELECTION RESOURCES',type:'CollectionPage',claims:['state early-voting FAQ for general voting procedures','The FAQ may still display dates for a prior election, not an upcoming election','official election calendar and the administering election office for the dates, locations and hours that apply to your election','does not establish that a particular election is being held at your address','odd-numbered-year May date permits county-ordered elections','April 1, 2027 is the registration or effective address-change deadline','designated runoff date is June 12, 2027','does not establish that every county holds an election','select the county and relevant role manually','Focused review of the May 2027 calendar: December 21, 2026. General county directory source review remains December 8, 2026.'],links:[directory,calendar,'https://www.sos.texas.gov/elections/important-election-dates','https://teamrv-mvp.sos.texas.gov/MVP/mvp.do','https://www.votetexas.gov/faq/early-voting','https://www.sos.texas.gov/elections/conduct-an-election/elections-roles-and-responsibilities','/register-to-vote','/news/beginners-guide-texas-elections','/issues/texas-election-law','/districts'],inbound:['/register-to-vote','/news/beginners-guide-texas-elections']}
};
const absolute=x=>new URL(x,publicOrigin).href;
const norm=x=>String(x??'').replace(/\s+/g,' ').trim();
function verify(data,path,width,raw=false){
 const e=expected[path];assert.ok(e);assert.equal(data.main,1);assert.deepEqual(data.h1,[e.h1]);assert.equal(data.lang,'en');assert.ok(data.skip&&data.skipTarget);
 assert.deepEqual(data.title,[e.title]);assert.deepEqual(data.description,[e.description]);assert.deepEqual(data.canonical,[publicOrigin+path]);assert.equal(data.robots.length,1);assert.match(data.robots[0],/\bindex\b/i);assert.match(data.robots[0],/\bfollow\b/i);assert.doesNotMatch(data.robots[0],/noindex|nofollow/i);
 for(const phrase of e.claims)assert.ok(data.text.includes(phrase),'missing source-specific text '+phrase);
 for(const link of e.links)assert.ok(data.links.includes(absolute(link)),'missing exact href '+link);
 const schema=data.schemas.filter(x=>x['@type']===e.type);assert.equal(schema.length,1);assert.equal(schema[0].url,publicOrigin+path);assert.equal(schema[0].dateModified,date);
 assert.equal(data.schemas.filter(x=>x['@id']===publicOrigin+'/#organization').length,1,'exact one global publisher identity');
 assert.ok(!data.schemas.some(x=>['NewsArticle','Article','FAQPage'].includes(x['@type'])),'static service/reference must not masquerade as news');
 if(path==='/about'){assert.deepEqual(data.modDates,[date]);assert.equal(schema[0].about?.name,'Keep TX Red');assert.equal(data.countyLinks.length,0,"about contains no county directory cards");}
 else{assert.equal(data.schemas.filter(x=>x['@type']==='BreadcrumbList').length,1);for(const u of e.links.filter(x=>x.startsWith('https://')))assert.ok(schema[0].isBasedOn?.includes(u),'missing official schema source '+u);assert.deepEqual(data.countyLinks,countyLinks);assert.equal(data.countyCount,'254 of 254 counties');assert.equal(data.filterLabel,'Find a county by name');}
 assert.equal(data.missingAlt,0,"main image missing alt count");
 if(!raw){assert.equal(data.width,width);assert.ok(data.scroll<=width&&data.body<=width,'horizontal overflow');assert.equal(data.unnamed,0,"main unnamed link/button count");}
}
async function inspect(page,raw=null){
 return page.evaluate(raw=>{
  const doc=raw?new DOMParser().parseFromString(raw,'text/html'):document,main=doc.querySelector('main')??doc;
  const norm=x=>String(x??'').replace(/\s+/g,' ').trim(),all=(s,root=doc)=>[...root.querySelectorAll(s)],vals=(s,a)=>all(s).map(x=>a?x.getAttribute(a):norm(x.textContent));
  const abs=x=>new URL(x,'https://keeptxred.com').href;
  const countyLinks=all('article a[aria-label^="Official election directory for "]',main).map(a=>({name:norm(a.closest('article')?.querySelector('h3')?.textContent),href:abs(a.getAttribute('href'))}));
  const schemas=all('script[type="application/ld+json"]').flatMap(x=>{const o=JSON.parse(x.textContent);return o['@graph']??[o]});
  return {main:all('main').length,h1:vals('h1'),lang:doc.documentElement.lang,skip:!!doc.querySelector('a[href="#main-content"]'),skipTarget:!!doc.getElementById('main-content'),title:vals('title'),description:vals('meta[name=description]','content'),canonical:vals('link[rel=canonical]','href'),robots:vals('meta[name=robots]','content'),text:norm(raw?main.textContent:main.innerText),links:all('a[href]',main).map(x=>abs(x.getAttribute('href'))),schemas,modDates:all('time[datetime]',main).map(x=>x.getAttribute('datetime')),countyLinks,countyCount:norm(all('[aria-live=polite]',main).map(x=>x.textContent).find(x=>/of 254 counties/.test(x))??''),filterLabel:norm(doc.querySelector('label[for=county-filter]')?.textContent),missingAlt:all('img:not([alt])',main).length,width:innerWidth,scroll:doc.documentElement.scrollWidth,body:doc.body.scrollWidth,unnamed:raw?0:all('a[href],button',main).filter(x=>!norm(x.textContent)&&!x.getAttribute('aria-label')&&!x.getAttribute('aria-labelledby')&&!x.querySelector('img[alt]')&&!x.getAttribute('title')).length};
 },raw);
}
async function filterCounty(page){
 const initialUrl=page.url();let navigations=0;const onNavigation=frame=>{if(frame===page.mainFrame())navigations++;};page.on('framenavigated',onNavigation);
 const input=page.getByRole('searchbox',{name:'Find a county by name'});await input.focus();await input.pressSequentially('Travis County');
 await page.getByText('1 of 254 counties',{exact:true}).waitFor({state:'visible',timeout:10000});
 assert.equal(await input.inputValue(),'Travis County','Travis filter input value');let selected=await page.locator('main article a[aria-label^="Official election directory for "]').all();assert.equal(selected.length,1,'Travis filter card count');assert.equal(await selected[0].getAttribute('href'),countyHref('Travis County'),'Travis official directory href');
 const clear=async(label)=>{await input.press('ControlOrMeta+A');await input.press('Backspace');await page.getByText('254 of 254 counties',{exact:true}).waitFor({state:'visible',timeout:10000});assert.equal(await input.inputValue(),'',label+' reset input value');assert.equal(await page.locator('main article a[aria-label^="Official election directory for "]').count(),254,label+' restored card count');};
 await clear('after Travis');await input.pressSequentially('zzzzzz');await page.getByText('0 of 254 counties',{exact:true}).waitFor({state:'visible',timeout:10000});assert.equal(await page.locator('main article a[aria-label^="Official election directory for "]').count(),0,'unmatched filter card count');await page.getByText('No matching county. Try a shorter name.',{exact:true}).waitFor({state:'visible',timeout:10000});await clear('after unmatched query');page.off('framenavigated',onNavigation);assert.equal(page.url(),initialUrl,'county filter must preserve URL');assert.equal(navigations,0,'county filter main-frame navigation count');return {travis:1,empty:0,restored:254,href:countyHref('Travis County'),mainFrameNavigations:navigations};
}

const storeHrefs=['/shop','mailto:admin@keeptxred.com','/shipping-policy','/return-refund-policy','/terms-of-service','/privacy','/contact'];
async function verifyStoreLinks(page){
 const panel=page.locator('#store-business-information');assert.equal(await panel.count(),1,'exact About store panel');
 const label=panel.locator(':scope > span'),links=panel.locator('a[href]');
 assert.equal(await label.count(),1);assert.equal(await links.count(),7,'exact seven store links');
 const ink=await panel.evaluate(el=>getComputedStyle(el).color),sample=[];
 assert.equal(await label.evaluate(el=>getComputedStyle(el).color),ink,'store label foreground');
 for(const link of await links.all()){
  const d=await link.evaluate(el=>{const s=getComputedStyle(el);return {href:el.getAttribute('href'),color:s.color,underline:s.textDecorationLine,offset:s.textUnderlineOffset};});
  assert.equal(d.color,ink,'store link foreground '+d.href);assert.match(d.underline,/underline/,'store link underline '+d.href);assert.equal(d.offset,'4px');sample.push(d);
 }
 assert.deepEqual(sample.map(x=>x.href),storeHrefs);
 for(const link of [links.first(),links.nth(1),links.nth(2)]){
  await link.hover();const hover=await link.evaluate(el=>{const s=getComputedStyle(el);return {color:s.color,underline:s.textDecorationLine,thickness:s.textDecorationThickness};});
  assert.equal(hover.color,ink);assert.match(hover.underline,/underline/);assert.equal(hover.thickness,'2px');
  await page.keyboard.press('Tab');await link.focus();const focus=await link.evaluate(el=>{const s=getComputedStyle(el);return {focused:document.activeElement===el,visible:el.matches(':focus-visible'),style:s.outlineStyle,width:s.outlineWidth,offset:s.outlineOffset,color:s.outlineColor};});
  assert.deepEqual(focus,{focused:true,visible:true,style:'solid',width:'2px',offset:'2px',color:ink});
 }
 return {labelForeground:ink,links:sample,hoverFocus:true};
}
async function storeAccessibilityFixture(page){
 const styles=readFileSync(new URL('../../src/styles.css',import.meta.url),'utf8'),source=readFileSync(new URL('../../src/routes/about.tsx',import.meta.url),'utf8');
 const token=name=>{const matches=[...styles.matchAll(new RegExp('--'+name+':\\s*([^;]+);','g'))];assert.equal(matches.length,1);return matches[0][1];};
 const ink=token('tx-ink'),cream=token('tx-cream'),red=token('tx-red'),navy=token('tx-navy');
 const repaired=source.match(/const ACCESSIBLE_STORE_LINK = "([^"]+)";/);assert.ok(repaired);
 for(const part of ['text-foreground','underline','underline-offset-4','hover:decoration-2','focus-visible:outline','focus-visible:outline-2','focus-visible:outline-offset-2','focus-visible:outline-foreground'])assert.ok(repaired[1].split(' ').includes(part),'missing scoped class '+part);
 const panel=source.slice(source.indexOf('<section id="store-business-information"'),source.indexOf('</section>',source.indexOf('<section id="store-business-information"')));
 assert.equal([...panel.matchAll(/ACCESSIBLE_STORE_LINK/g)].length,7);assert.equal([...source.matchAll(/ACCESSIBLE_STORE_LINK/g)].length,8);assert.match(panel,/text-foreground">Store &amp; Business Information/);
 assert.deepEqual([...panel.matchAll(/<a href="([^"]+)"/g)].map(x=>x[1]),storeHrefs);
 const shell='<html lang="en"><head><title>About store fixture</title><style>body{background:'+cream+';color:'+ink+'}#store-business-information{background:color-mix(in oklab,'+navy+' 30%,transparent)}.old{color:'+red+';text-decoration:underline}.fixed{color:'+ink+';text-decoration:underline;text-underline-offset:4px}.fixed:hover{text-decoration-thickness:2px}.fixed:focus-visible{outline:2px solid '+ink+';outline-offset:2px}.label{font-size:10px;font-weight:bold;color:'+ink+'}.label.old{color:'+red+'}.broken{text-decoration:none}</style></head><body><main><h1>About fixture</h1>';
 const markup=(label,link)=>shell+'<section id="store-business-information"><span id="store-label" class="label '+label+'">Store &amp; Business Information</span><p>Shop links '+storeHrefs.map((href,i)=>'<a id="store-link-'+i+'" href="'+href+'" class="'+link+'">Link '+i+'</a>').join(' ')+'</p></section></main></body></html>';
 async function audit(label,link){await page.setContent(markup(label,link));await page.addScriptTag({path:axePath});return page.evaluate(()=>window.axe.run(document,{runOnly:{type:'rule',values:['color-contrast','link-in-text-block']}}));}
 const old=await audit('old','old');assert.ok(old.violations.some(x=>x.id==='color-contrast'&&x.nodes.some(n=>n.target.includes('#store-label'))&&x.nodes.some(n=>n.target.includes('#store-link-0'))),'old label and link contrast fail');
 const next=await audit('','fixed');assert.deepEqual(next.violations,[]);assert.deepEqual(next.incomplete,[]);await verifyStoreLinks(page);
 await page.locator('#store-link-3').evaluate(el=>el.className='fixed broken');await assert.rejects(()=>verifyStoreLinks(page),/store link underline/);
 console.log('Source-derived About store label/link contrast, seven foreground/underline controls and three keyboard/hover checks PASS; old contrast and missing underline rejected');
}

function fixture(path){const e=expected[path],schema={'@type':e.type,url:publicOrigin+path,dateModified:date,...(path==='/about'?{about:{name:'Keep TX Red'}}:{isBasedOn:e.links.filter(x=>x.startsWith('https://'))})};
 return {main:1,h1:[e.h1],lang:'en',skip:true,skipTarget:true,title:[e.title],description:[e.description],canonical:[publicOrigin+path],robots:['index,follow'],text:e.claims.join(' '),links:e.links.map(absolute),schemas:[schema,{'@type':'NewsMediaOrganization','@id':publicOrigin+'/#organization'},...(path==='/county-elections'?[{'@type':'BreadcrumbList'}]:[])],modDates:path==='/about'?[date]:[],countyLinks:path==='/county-elections'?countyLinks:[],countyCount:'254 of 254 counties',filterLabel:'Find a county by name',missingAlt:0,width:390,scroll:390,body:390,unnamed:0};
}
for(const path of Object.keys(expected)){
 const d=fixture(path);verify(d,path,390);
 for(const bad of [{canonical:[directOrigin+path]},{main:2},{robots:['noindex,follow']},{description:['clipped']},{text:d.text.replace(expected[path].claims[0],'bad')},{links:d.links.slice(1)},{schemas:d.schemas.slice(1)},{schemas:d.schemas.map((x,i)=>i===0?{...x,dateModified:'2026-12-08'}:x)},{missingAlt:1},{scroll:391},{unnamed:1}])assert.throws(()=>verify({...d,...bad},path,390));
 if(path==='/county-elections'){for(const bad of [{countyLinks:d.countyLinks.slice(1)},{countyLinks:[...d.countyLinks.slice(1),d.countyLinks[1]]},{countyLinks:d.countyLinks.map((x,i)=>i===1?{...x,href:countyHref('Travis County')}:x)},{filterLabel:'Wrong'}])assert.throws(()=>verify({...d,...bad},path,390));}
}
const self=process.argv.length===3&&process.argv[2]==='--self-test';assert.ok(self||process.argv.length===2);
const worker=process.env.KTR_EXPECTED_WORKER_VERSION,account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
async function currentWorker(){const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/keeptxred-site/deployments',{headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(15000)});assert.equal(res.status,200);const j=await res.json();assert.equal(j.success,true);const d=j.result?.deployments?.[0];assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);return {id:d.id,worker};}
const out=resolve('artifacts/ktr-reference-18-27-responsive');
if(!self){assert.match(worker??'',/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??'',/^[a-f0-9]{32}$/);assert.ok(token);await mkdir(out,{recursive:true});}
const browser=await chromium.launch({headless:true});
try{
 if(self){
  const page=await browser.newPage({viewport:{width:390,height:900}});
  for(const path of Object.keys(expected)){
   const d=fixture(path);const countyMarkup=path==='/county-elections'?'<label for="county-filter">Find a county by name</label><input type="search" id="county-filter"><p aria-live="polite">254 of 254 counties</p><p id="empty" hidden>No matching county. Try a shorter name.</p><div id="counties">'+countyLinks.map(c=>'<article><h3>'+c.name+'</h3><a aria-label="Official election directory for '+c.name+'" href="'+c.href+'">County officials</a></article>').join('')+'</div>':'<time datetime="'+date+'">December 21, 2026</time>';
   await page.setContent('<html lang="en"><head><title>'+d.title[0]+'</title><meta name="description" content="'+d.description[0]+'"><meta name="robots" content="index,follow"><link rel="canonical" href="'+d.canonical[0]+'">'+d.schemas.map(x=>'<script type="application/ld+json">'+JSON.stringify(x)+'</script>').join('')+'</head><body><a href="#main-content">Skip to main content</a><main id="main-content"><h1>'+d.h1[0]+'</h1><p>'+d.text+'</p>'+d.links.map((u,i)=>'<a href="'+u+'">Source '+i+'</a>').join(' ') +countyMarkup+'</main></body></html>');
   verify(await inspect(page),path,390);
   if(path==='/county-elections'){await page.evaluate(()=>{const i=document.getElementById('county-filter'),list=document.getElementById('counties'),all=[...list.querySelectorAll('article')].map(x=>x.cloneNode(true));i.addEventListener('input',()=>{const q=i.value.trim().toLowerCase().replace(/\s+county$/,'');const rows=all.filter(x=>x.querySelector('h3').textContent.toLowerCase().includes(q));list.replaceChildren(...rows.map(x=>x.cloneNode(true)));document.querySelector('[aria-live]').textContent=rows.length+' of 254 counties';document.getElementById('empty').hidden=!!rows.length;});});await filterCounty(page);}
   await page.addScriptTag({path:axePath});const audit=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));assert.deepEqual(audit.violations.map(x=>x.id),[]);
  }
  await storeAccessibilityFixture(page);await page.close();console.log('Exact source-derived county roster, service metadata, keyboard filter and 26 negative controls PASS');
 }else{
  const opening=await currentWorker(),rows=[],inbound=[],sitemaps=[];
  for(const origin of [publicOrigin,directOrigin])for(const width of widths)for(const path of Object.keys(expected)){
   const row={origin,width,path,row:expected[path].row};rows.push(row);
   const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,serviceWorkers:'block',extraHTTPHeaders:origin===directOrigin?{'x-keeptxred-deployment-smoke':'canonical'}:{}});
   let stage='navigation';try{const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));const url=origin+path+'?protected-verification='+worker,res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});assert.equal(res?.status(),200);assert.equal(page.url(),url);assert.doesNotMatch(res.headers()['x-robots-tag']??'',/noindex|nofollow/i);
    stage='raw-source';verify(await inspect(page,await res.text()),path,width,true);stage='visible-hydrated-source';await page.locator('main h1').waitFor({state:'visible',timeout:15000});await page.keyboard.press('Tab');await page.keyboard.press('Escape');const data=await inspect(page);verify(data,path,width,false);
    if(path==='/county-elections'){stage='county-keyboard-filter';row.filter=await filterCounty(page);}else{stage='about-store-links';row.storeLinkAccessibility=await verifyStoreLinks(page);}
    stage='axe-and-runtime';
    await page.addScriptTag({path:axePath});const audit=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));assert.deepEqual(audit.violations.map(x=>({id:x.id,nodes:x.nodes.slice(0,6).map(n=>n.target)})),[]);assert.deepEqual(errors,[]);
    row.data={title:data.title,description:data.description,canonical:data.canonical,h1:data.h1,robots:data.robots,schema:expected[path].type,date,exactClaims:expected[path].claims.length,links:expected[path].links,countyCount:data.countyLinks.length,layout:{width:data.width,scroll:data.scroll,body:data.body}};row.axePasses=audit.passes.length;assert.ok(row.axePasses>0);row.axeIncomplete=audit.incomplete.map(x=>x.id);row.axeIncompleteTargets=audit.incomplete.map(x=>({id:x.id,nodes:x.nodes.slice(0,12).map(n=>({target:n.target})) ,totalNodes:x.nodes.length}));stage='screenshot';await page.evaluate(()=>window.scrollTo(0,0));row.png=new URL(origin).hostname+'-row'+row.row+'-'+width+'.png';await page.screenshot({path:resolve(out,row.png),fullPage:false});row.pass=true;
   }catch(e){row.pass=false;row.failedStage=stage;row.error=String(e.message).slice(0,2000);}finally{await context.close();}
  }
  for(const [path,e] of Object.entries(expected))for(const route of e.inbound){const row={path,route};inbound.push(row);const c=await browser.newContext({viewport:{width:390,height:900},serviceWorkers:'block'});try{const p=await c.newPage(),url=publicOrigin+route+'?protected-verification='+worker,res=await p.goto(url,{waitUntil:'domcontentloaded',timeout:20000});assert.equal(res?.status(),200);assert.equal(p.url(),url);let raw=await res.text();assert.ok(await p.evaluate(({raw,path})=>[...new DOMParser().parseFromString(raw,'text/html').querySelectorAll('main a[href]')].some(a=>new URL(a.getAttribute('href'),'https://keeptxred.com').pathname===path),{raw,path}));assert.ok(await p.locator('main a[href="'+path+'"],main a[href="'+publicOrigin+path+'"]').count()>0);row.pass=true;}catch(e){row.pass=false;row.error=String(e.message).slice(0,1000);}finally{await c.close();}}
  for(const origin of [publicOrigin,directOrigin]){const row={origin};sitemaps.push(row);try{const res=await fetch(origin+'/sitemap-pages.xml?protected-verification='+worker,{headers:origin===directOrigin?{'x-keeptxred-deployment-smoke':'canonical'}:{},signal:AbortSignal.timeout(20000)});assert.equal(res.status,200);const raw=await res.text();const c=await browser.newContext();try{const p=await c.newPage();row.entries=await p.evaluate(({raw,paths})=>{const d=new DOMParser().parseFromString(raw,'application/xml');if(d.querySelector('parsererror'))throw new Error('invalid XML');return paths.map(path=>({path,values:[...d.querySelectorAll('url')].filter(x=>x.querySelector('loc')?.textContent==='https://keeptxred.com'+path).map(x=>x.querySelector('lastmod')?.textContent)}));},{raw,paths:Object.keys(expected)});}finally{await c.close();}for(const x of row.entries){assert.equal(x.values.length,1);assert.ok(x.values[0]?.startsWith(date));}row.pass=true;}catch(e){row.pass=false;row.error=String(e.message).slice(0,1000);}}
  let closing=null,closingError=null;try{closing=await currentWorker();assert.deepEqual(closing,opening);}catch(e){closingError=String(e.message).slice(0,1000);}
  await writeFile(resolve(out,'report.json'),JSON.stringify({worker,opening,closing,closingError,rows,inbound,sitemaps,verificationOnly:true,googleIndexingClaimed:false,manualWcagClaimed:false,externalFormsSubmitted:false,fullPageScreenshots:false},null,2)+'\n');
  assert.equal(closingError,null);assert.equal(rows.filter(x=>x.pass).length,12,JSON.stringify(rows.filter(x=>!x.pass)));assert.equal(inbound.filter(x=>x.pass).length,3,JSON.stringify(inbound.filter(x=>!x.pass)));assert.equal(sitemaps.filter(x=>x.pass).length,2,JSON.stringify(sitemaps.filter(x=>!x.pass)));
 }
}finally{await browser.close();}
