#!/usr/bin/env node
// Exact Recovery 3 row53 only: no email sends, forms, broad scans, or indexing claims.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright-core');
const axePath=require.resolve('axe-core/axe.min.js');
const publicOrigin='https://keeptxred.com',directOrigin='https://keeptxred-site.freddy-coppola.workers.dev';
const path='/contact', widths=[320,390,1440];
const description='Contact Keep TX Red for shop order support, news tips, corrections, story ideas, privacy requests, or general feedback.';
const title='Contact: Newsroom & Order Support | Keep TX Red';
const claims=['report the problem within 30 days after delivery','cannot guarantee changes after production begins','Refund or replacement is subject to the policy and the available shipping evidence','Do not email a full payment card number, security code, or account password','access, correction, deletion, an applicable opt-out, or review of a denied request','Do not send a password, full card details or identity documents in ordinary email','Ordinary email is not presented as a secure or anonymous submission system','Keep TX Red is a publication, not a government constituent-services office','Response times for ordinary inquiries vary','Any applicable statutory privacy-request response deadlines take precedence over ordinary response estimates','Privacy requests are subject to any applicable legal deadlines','explains statutory response deadlines and appeal procedures where the law applies'];
const faqs=['Can I request confidentiality?','Do you pay for tips?','How long until I hear back?','Can I send large files or recordings?','Do you cover federal stories?'];
const relations=['/return-refund-policy','/shipping-policy','/about','/editorial-standards','/privacy','/terms-of-service','/contact-legislators','/register-to-vote'];
const reciprocal=['/return-refund-policy','/privacy','/editorial-standards'];
const mail=['mailto:admin@keeptxred.com','mailto:tips@keeptxred.com','mailto:corrections@keeptxred.com','mailto:admin@keeptxred.com?subject=Keep%20TX%20Red%20Order%20Support','mailto:admin@keeptxred.com?subject=Keep%20TX%20Red%20Privacy%20Request'];
const official='https://comptroller.texas.gov/taxes/property-tax/county-directory/';
const privacyOfficial='https://www.texasattorneygeneral.gov/consumer-protection/file-consumer-complaint/consumer-privacy-rights/texas-data-privacy-and-security-act';
const norm=s=>String(s??'').replace(/\s+/g,' ').trim();
function verify(data,width,raw){
 assert.equal(data.main,1);assert.deepEqual(data.h1,['Contact Keep TX Red']);
 assert.deepEqual(data.title,[title]);assert.deepEqual(data.description,[description]);assert.deepEqual(data.canonical,[publicOrigin+path]);
 assert.equal(data.robots.length,1);assert.match(data.robots[0],/\bindex\b/i);assert.match(data.robots[0],/\bfollow\b/i);assert.doesNotMatch(data.robots[0],/noindex|nofollow/i);
 assert.equal(data.lang,'en');assert.ok(data.skip&&data.skipTarget);assert.equal(data.forms,0);
 for(const claim of claims)assert.ok(data.text.includes(claim),'missing exact contact claim '+claim);
 assert.deepEqual(data.faqs,faqs);
 for(const url of [...relations.map(p=>publicOrigin+p),...mail,official,privacyOfficial])assert.ok(data.links.includes(url),'missing exact main link '+url);
 assert.ok(data.schemas.every(x=>!['NewsArticle','Article','FAQPage'].includes(x['@type'])),'contact utility must not falsely present as a news article or FAQ rich result');
 if(!raw){assert.equal(data.width,width);assert.ok(data.scroll<=width&&data.body<=width,'horizontal overflow');assert.equal(data.unnamed,0);}
}
async function inspect(page,raw=null){
 return page.evaluate(raw=>{
  const doc=raw?new DOMParser().parseFromString(raw,'text/html'):document;
  const norm=x=>String(x??'').replace(/\s+/g,' ').trim(), all=(s,base=doc)=>[...base.querySelectorAll(s)], main=doc.querySelector('main')??doc;
  const vals=(s,attr)=>all(s).map(x=>attr?x.getAttribute(attr):norm(x.textContent));
  const base='https://keeptxred.com';
  return {main:all('main').length,h1:vals('h1'),title:vals('title'),description:vals('meta[name=description]','content'),canonical:vals('link[rel=canonical]','href'),robots:vals('meta[name=robots]','content'),lang:doc.documentElement.lang,skip:!!doc.querySelector('a[href="#main-content"]'),skipTarget:!!doc.getElementById('main-content'),forms:all('form',main).length,text:norm(raw?main.textContent:main.innerText),faqs:all('dl dt',main).map(x=>norm(x.textContent)),links:all('a[href]',main).map(x=>new URL(x.getAttribute('href'),base).href),schemas:all('script[type="application/ld+json"]').flatMap(x=>{const j=JSON.parse(x.textContent);return j['@graph']??[j]}),width:innerWidth,scroll:doc.documentElement.scrollWidth,body:doc.body.scrollWidth,unnamed:raw?0:all('a[href],button',main).filter(x=>!norm(x.textContent)&&!x.getAttribute('aria-label')&&!x.getAttribute('aria-labelledby')&&!x.querySelector('img[alt]')&&!x.getAttribute('title')).length};
 },raw);
}
async function linkAccessibilityFixture(page){
 const styles=readFileSync(new URL('../../src/styles.css',import.meta.url),'utf8');
 const source=readFileSync(new URL('../../src/routes/contact.tsx',import.meta.url),'utf8');
 const token=(name)=>{const matches=[...styles.matchAll(new RegExp('--'+name+':\\s*([^;]+);','g'))];assert.equal(matches.length,1,'expected exact theme token '+name);return matches[0][1];};
 const ink=token('tx-ink'),cream=token('tx-cream'),red=token('tx-red'),navy=token('tx-navy'),muted=token('muted-foreground');
 const repaired=source.match(/const ACCESSIBLE_CONTACT_LINK = "([^"]+)";/);assert.ok(repaired);
 for(const part of ['text-foreground','underline','underline-offset-4','hover:decoration-2','focus-visible:outline','focus-visible:outline-2','focus-visible:outline-offset-2','focus-visible:outline-foreground'])assert.ok(repaired[1].split(' ').includes(part),'missing accessible link class '+part);
 assert.equal([...source.matchAll(/className=\{ACCESSIBLE_CONTACT_LINK\}/g)].length,8);
 const panel=source.slice(source.indexOf('<section className="mb-10 rounded-xl border border-border bg-secondary/40 p-6">'),source.indexOf('</section>',source.indexOf('bg-secondary/40')));
 const aside=source.slice(source.indexOf('<aside className='),source.indexOf('</aside>'));
 assert.equal([...panel.matchAll(/className=\{ACCESSIBLE_CONTACT_LINK\}/g)].length,5);
 assert.equal([...aside.matchAll(/className=\{ACCESSIBLE_CONTACT_LINK\}/g)].length,3);
 const shell='<html lang="en"><head><title>Contact link fixture</title><style>body{background:'+cream+';color:'+ink+'} .order{background:color-mix(in oklab,'+navy+' 40%,transparent)} .old-order{color:'+red+';text-decoration:underline} .contact-aside{font-size:14px;color:'+ink+'}.contact-aside h2{font-size:12px;margin:0 0 8px;text-transform:uppercase;color:'+red+'}.contact-aside>div+div{margin-top:24px}.old-mail{color:'+muted+';text-decoration:none}.old-mail:hover{color:'+red+'}.fixed{color:'+ink+';text-decoration:underline;text-underline-offset:4px}.fixed:hover{text-decoration-thickness:2px}.fixed:focus-visible{outline:2px solid '+ink+';outline-offset:2px}</style></head><body><main><h1>Contact fixture</h1>';
 const end='</main></body></html>';
 async function audit(markup){await page.setContent(shell+markup+end);await page.addScriptTag({path:axePath});return await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'rule',values:['color-contrast','link-in-text-block']}}));}
 const oldOrder=await audit('<section class="order"><p>Help: <a id="sample" class="old-order" href="#sample">Order support</a></p></section>');assert.ok(oldOrder.violations.some(x=>x.id==='color-contrast'&&x.nodes.length),'old order-link contrast must fail');
 // The real aside is a block with an ink-colored parent, a red heading
 // and an unmarked muted mailto anchor: a same-color synthetic paragraph
 // does not reproduce axe's surrounding-text contrast comparison.
 const asidePairs=[...aside.matchAll(/<h2[^>]*>([^<]+)<\/h2>\s*<a href="(mailto:[^"]+)" className=\{ACCESSIBLE_CONTACT_LINK\}>([^<]+)<\/a>/g)];
 assert.equal(asidePairs.length,3);
 const fixtureAside=className=>'<aside class="contact-aside">'+asidePairs.map(([,heading,href,email],i)=>
   '<div><h2>'+heading+'</h2><a id="fixture-aside-mail-'+i+'" class="'+className+'" href="'+href+'">'+email+'</a></div>').join("")+'</aside>';
 await page.mouse.move(0,0);
 const oldMail=await audit(fixtureAside('old-mail'));
 assert.ok(oldMail.violations.some(x=>x.id==='link-in-text-block'&&x.nodes.some(n=>n.target.includes('#fixture-aside-mail-0'))),'old unmarked actual aside mail link must fail');
 const fixed=await audit('<section class="order"><p>Help: <a id="sample" class="fixed" href="#sample">Order support</a></p></section>'+fixtureAside('fixed'));assert.deepEqual(fixed.violations,[]);assert.deepEqual(fixed.incomplete,[]);assert.ok(fixed.passes.some(x=>x.id==='color-contrast'));
 await page.keyboard.press('Tab');const focus=await page.locator('#sample').evaluate(el=>{const s=getComputedStyle(el);return {focused:document.activeElement===el,underline:s.textDecorationLine,outline:s.outlineStyle,width:s.outlineWidth,offset:s.outlineOffset};});
 assert.equal(focus.focused,true);assert.match(focus.underline,/underline/);assert.equal(focus.outline,'solid');assert.equal(focus.width,'2px');assert.equal(focus.offset,'2px');
 console.log('Source-derived theme old order-link and unmarked mail-link negatives rejected; fixed links contrast and keyboard focus PASS');
}
async function verifiedRepairLinks(page){
 const selector='a[class*="focus-visible:outline-foreground"][class*="hover:decoration-2"]';
 const panel=page.locator('main section').filter({has:page.getByRole('heading',{name:'Shop Order Support',exact:true})}).locator(selector),aside=page.locator('main aside').locator(selector);
 assert.equal(await panel.count(),5);assert.equal(await aside.count(),3);
 const sample=[];
 for(const group of [panel,aside]){
  for(const link of await group.all()){
   const d=await link.evaluate(el=>{const s=getComputedStyle(el);return {href:el.getAttribute('href'),color:s.color,underline:s.textDecorationLine,offset:s.textUnderlineOffset};});
   assert.match(d.underline,/underline/);assert.equal(d.offset,'4px');sample.push(d);
  }
  const link=group.first(),base=await link.evaluate(el=>getComputedStyle(el).color);
  await link.hover();const hover=await link.evaluate(el=>{const s=getComputedStyle(el);return {color:s.color,underline:s.textDecorationLine,thickness:s.textDecorationThickness};});
  assert.equal(hover.color,base);assert.match(hover.underline,/underline/);assert.equal(hover.thickness,'2px');
  await page.keyboard.press('Tab');await link.focus();
  const focus=await link.evaluate(el=>{const s=getComputedStyle(el);return {focused:document.activeElement===el,visible:el.matches(':focus-visible'),outline:s.outlineStyle,width:s.outlineWidth,offset:s.outlineOffset,color:s.outlineColor};});
  assert.equal(focus.focused,true);assert.equal(focus.visible,true);assert.equal(focus.outline,'solid');assert.equal(focus.width,'2px');assert.equal(focus.offset,'2px');assert.equal(focus.color,base);
 }
 assert.equal(sample.length,8);assert.equal(new Set(sample.map(x=>x.color)).size,1);
 return {count:sample.length,links:sample,hoverFocus:true};
}
const self=process.argv.length===3&&process.argv[2]==='--self-test';assert.ok(self||process.argv.length===2);
const worker=process.env.KTR_EXPECTED_WORKER_VERSION,account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
async function currentWorker(){
 const r=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/keeptxred-site/deployments',{headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200);const j=await r.json();assert.equal(j.success,true);const d=j.result?.deployments?.[0];assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);return {id:d.id,worker};
}
const out=resolve('artifacts/ktr-contact-responsive');
if(!self){assert.match(worker??'',/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??'',/^[a-f0-9]{32}$/);assert.ok(token);await mkdir(out,{recursive:true});}
const expected={main:1,h1:['Contact Keep TX Red'],title:[title],description:[description],canonical:[publicOrigin+path],robots:['index,follow'],lang:'en',skip:true,skipTarget:true,forms:0,text:claims.join(' '),faqs,links:[...relations.map(p=>publicOrigin+p),...mail,official,privacyOfficial],schemas:[],width:390,scroll:390,body:390,unnamed:0};
verify(expected,390,false);
for(const bad of [{main:2},{h1:['Wrong']},{canonical:[directOrigin+path]},{robots:['noindex,follow']},{forms:1},{text:expected.text.replace(claims[0],'wrong')},{text:expected.text.replace(claims[9],'wrong')},{text:expected.text.replace(claims[10],'wrong')},{text:expected.text.replace(claims[11],'wrong')},{links:expected.links.filter(x=>x!==privacyOfficial)},{faqs:faqs.slice(1)},{links:expected.links.filter(x=>!x.includes('Privacy%20Request'))},{links:expected.links.filter(x=>x!==publicOrigin+'/privacy')},{schemas:[{'@type':'NewsArticle'}]},{scroll:391},{unnamed:1}])assert.throws(()=>verify({...expected,...bad},390,false));
const browser=await chromium.launch({headless:true});
try{
 if(self){
  const page=await browser.newPage({viewport:{width:390,height:900}});
  await page.setContent('<html lang="en"><head><title>'+title+'</title><meta name="description" content="'+description+'"><meta name="robots" content="index,follow"><link rel="canonical" href="'+publicOrigin+path+'"></head><body><a href="#main-content">Skip to main content</a><main id="main-content"><h1>Contact Keep TX Red</h1><p>'+claims.join(' ')+'</p><dl>'+faqs.map(q=>'<dt>'+q+'</dt><dd>Fixture response.</dd>').join('')+'</dl>'+expected.links.map((u,i)=>'<a href="'+u+'">Test link '+i+'</a>').join(' ')+'</main></body></html>');
  verify(await inspect(page),390,false);await page.addScriptTag({path:axePath});const audit=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));assert.deepEqual(audit.violations,[]);
  await linkAccessibilityFixture(page);
  await page.close();console.log('Exact contact fixture and 16 negative controls PASS');
 }else{
  const opening=await currentWorker(),rows=[],inbound=[];
  for(const origin of [publicOrigin,directOrigin])for(const width of widths){
   const row={origin,width,path};rows.push(row);
   const c=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,serviceWorkers:'block',extraHTTPHeaders:origin===directOrigin?{'x-keeptxred-deployment-smoke':'canonical'}:{}});
   try{
    const page=await c.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));const url=origin+path+'?protected-verification='+worker;
    const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});assert.equal(response?.status(),200);assert.equal(page.url(),url);assert.doesNotMatch(response.headers()['x-robots-tag']??'',/noindex|nofollow/i);
    verify(await inspect(page,await response.text()),width,true);
    await page.locator('main h1').waitFor({state:'visible',timeout:15000});await page.keyboard.press('Tab');await page.keyboard.press('Escape');
    const data=await inspect(page);verify(data,width,false);row.linkAccessibility=await verifiedRepairLinks(page);await page.addScriptTag({path:axePath});const audit=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));assert.deepEqual(audit.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)})),[]);assert.deepEqual(errors,[]);
    row.data=data;row.axePasses=audit.passes.length;row.axeIncomplete=audit.incomplete.map(x=>x.id);assert.ok(row.axePasses>0);row.png=new URL(origin).hostname+'-contact-'+width+'.png';await page.screenshot({path:resolve(out,row.png),fullPage:true});row.pass=true;
   }catch(e){row.pass=false;row.error=String(e.message).slice(0,1600);}finally{await c.close();}
  }
  for(const route of reciprocal){
   const row={route};inbound.push(row);
   const c=await browser.newContext({viewport:{width:390,height:900},serviceWorkers:'block'});
   try{const page=await c.newPage();const url=publicOrigin+route+'?protected-verification='+worker;const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});assert.equal(res?.status(),200);assert.equal(page.url(),url);const raw=await res.text();assert.ok(await page.evaluate(raw=>[...new DOMParser().parseFromString(raw,'text/html').querySelectorAll('main a[href]')].some(x=>x.getAttribute('href')==='/contact'||x.getAttribute('href')==='https://keeptxred.com/contact'),raw));row.pass=await page.locator('main a[href="/contact"],main a[href="https://keeptxred.com/contact"]').count()>0;assert.ok(row.pass);}catch(e){row.pass=false;row.error=String(e.message).slice(0,1000);}finally{await c.close();}
  }
  let closing=null,closingError=null;try{closing=await currentWorker();assert.deepEqual(closing,opening);}catch(e){closingError=String(e.message).slice(0,1000);}
  await writeFile(resolve(out,'report.json'),JSON.stringify({worker,opening,closing,closingError,rows,inbound,verificationOnly:true,googleIndexingClaimed:false,manualWcagClaimed:false,emailSent:false},null,2)+'\n');
  assert.equal(closingError,null);assert.equal(rows.filter(x=>x.pass).length,6,JSON.stringify(rows.filter(x=>!x.pass)));assert.equal(inbound.filter(x=>x.pass).length,3,JSON.stringify(inbound.filter(x=>!x.pass)));
 }
}finally{await browser.close();}
