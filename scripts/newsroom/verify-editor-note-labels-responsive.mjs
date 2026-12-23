#!/usr/bin/env node
// One 390px public-origin case per additional known static editorial-note route.
// The two civic guides retain their separate 12-case two-origin gate; no held routes are probed.
import assert from 'node:assert/strict';
import {createRequire,stripTypeScriptTypes} from 'node:module';
import {readFileSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright-core');
const axePath=require.resolve('axe-core/axe.min.js');
const eligible=[
  "2026-07-11-unt-appoints-scholar-focused-on-race-and-neoliberalism-as-interim-provost",
  "beginners-guide-texas-elections",
  "border-security-state-role",
  "constitutional-carry-one-year-later",
  "how-a-bill-becomes-texas-law",
  "how-texas-counties-spend",
  "primary-vs-general-election",
  "school-choice-esa-guide",
  "texas-attorney-general-powers",
  "texas-border-geography-101",
  "texas-border-policy-full-guide",
  "texas-election-laws-explained",
  "texas-energy-economy-overview",
  "texas-energy-policy-guide",
  "texas-governor-powers",
  "texas-grid-ercot-explained",
  "texas-gun-laws-explained",
  "texas-new-laws-2026",
  "texas-open-meetings-public-info",
  "texas-political-terminology",
  "texas-school-board-powers",
  "texas-school-finance-explained",
  "texas-voter-registration-guide",
  "texas-voting-guide-2026",
  "texas-water-rights-explained",
  "what-local-governments-control",
  "why-texas-has-no-income-tax"
];
const held=[
  "2026-07-06-rangers-texas-rangers-prospect-guide-the-next-stars-of-arlington",
  "homestead-exemption-explained",
  "live-2026-06-29-the-history-behind-the-texas-stock-tank-name-bxkvg7",
  "live-2026-07-02-secretary-of-state-releases-july-3-texas-register-detailing-new-state--m0th5w",
  "live-2026-07-07-texas-pitmasters-to-feature-in-new-food-network-competition-series-v3wglp",
  "moving-to-austin-guide",
  "moving-to-dallas-fort-worth-guide",
  "moving-to-el-paso-guide",
  "moving-to-houston-address-checklist",
  "moving-to-san-antonio-guide",
  "renting-vs-buying-in-texas",
  "salary-needed-to-buy-a-house-in-texas",
  "should-you-refinance-texas-mortgage",
  "texas-closing-costs-guide",
  "texas-home-equity-heloc-guide",
  "texas-homeowners-insurance-guide",
  "texas-house-down-payment-guide",
  "texas-mortgage-payment-guide",
  "texas-property-tax-guide",
  "texas-utility-costs-guide",
  "true-cost-of-owning-a-home-in-texas"
];
const alreadyScoped=['beginners-guide-texas-elections','texas-voter-registration-guide'];
const publicOrigin='https://keeptxred.com',width=390;
const self=process.argv.length===3&&process.argv[2]==='--self-test';
assert.ok(self||process.argv.length===2);
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const run=(source,expression,context={})=>runInNewContext(stripTypeScriptTypes(source,{mode:'strip'}).replace(/^export /gm,'')+'\nJSON.stringify('+expression+')',context,{timeout:1000});
const bodySource=read('src/data/article-bodies.ts');
const articleSource=read('src/data/articles.ts').replace(/^import (\w+) from "@\/assets\/[^"]+";$/gm,'const $1="fixture-image";');
const policySource=read('src/lib/static-article-indexability.ts').replace(/^import .*;$/gm,'');
const retiredSource=read('src/lib/retired-static-news.ts');
assert.ok(!/^import /m.test(articleSource)&&!/^import /m.test(bodySource)&&!/^import /m.test(policySource)&&!/^import /m.test(retiredSource),'source import contract changed');
const rawBodies=JSON.parse(run(bodySource,'ARTICLE_BODIES'));
const votingGuideSlug='texas-voting-guide-2026';
const votingUpgradeSource=read('src/lib/static-voting-guide-upgrade.ts');
assert.ok(!/^import /m.test(votingUpgradeSource),'voting guide upgrade import contract changed');
const upgradedVotingBody=JSON.parse(run(votingUpgradeSource,'applyVotingGuide2026Upgrade(rawBody)',{rawBody:rawBodies[votingGuideSlug]}));
assert.equal(upgradedVotingBody.updated,'2026-12-22');
assert.match(upgradedVotingBody.editorNote,/December 22 adds a worked reading of the December 4 signed canvass and dated recount addendum/);
assert.match(upgradedVotingBody.editorNote,/^Historical 2026 election calendar, reviewed December 8, 2026/);
assert.notEqual(upgradedVotingBody.editorNote,rawBodies[votingGuideSlug].editorNote);
const bodies={...rawBodies,[votingGuideSlug]:upgradedVotingBody};
const articles=JSON.parse(run(articleSource,'ARTICLES'));
const now=new Date();
const classified=JSON.parse(run(retiredSource+'\n'+policySource,'ARTICLES.map(a=>({slug:a.slug,eligible:isStaticArticleIndexable(a)}))',{ARTICLES:articles}));
const noteSlugs=Object.keys(bodies).filter(s=>typeof bodies[s].editorNote==='string'&&bodies[s].editorNote.trim()).sort();
function rosterCheck(noteKeys,policyRows){
 assert.equal(new Set(noteKeys).size,noteKeys.length);assert.equal(new Set(policyRows.map(x=>x.slug)).size,policyRows.length);
 assert.deepEqual(noteKeys,[...eligible,...held].sort());
 const active=policyRows.filter(x=>noteKeys.includes(x.slug)&&x.eligible).map(x=>x.slug).sort();
 const inactive=policyRows.filter(x=>noteKeys.includes(x.slug)&&!x.eligible).map(x=>x.slug).sort();
 assert.deepEqual(active,eligible);assert.deepEqual(inactive,held);
 assert.equal(active.length,27);assert.equal(inactive.length,21);
}
assert.equal(articles.length,60);assert.equal(Object.keys(bodies).length,60);
rosterCheck(noteSlugs,classified);
for(const slug of noteSlugs){
 const a=articles.find(x=>x.slug===slug);assert.ok(a);
 assert.ok(!a.publishAt||(Number.isFinite(Date.parse(a.publishAt))&&Date.parse(a.publishAt)<=now.getTime()),'future or invalid static publication '+slug);
}
const slugs=eligible.filter(x=>!alreadyScoped.includes(x));assert.equal(slugs.length,25);assert.equal(new Set(slugs).size,25);
const norm=x=>String(x??'').replace(/\s+/g,' ').trim();
function verifyMarkup(data,slug){
 assert.equal(data.main,1);assert.equal(data.h1,1);assert.equal(data.label.length,1);
 assert.equal(data.label[0],"Editor's Note");
 assert.equal(data.noteText,norm(bodies[slug].editorNote));
 assert.ok(data.classes.split(/\s+/).includes('text-foreground'));assert.ok(!data.classes.split(/\s+/).includes('text-accent'));
 assert.deepEqual(data.canonical,[publicOrigin+'/news/'+slug]);
 assert.equal(data.robots.length,1);assert.match(data.robots[0],/\bindex\b/i);assert.match(data.robots[0],/\bfollow\b/i);assert.doesNotMatch(data.robots[0],/noindex|nofollow/i);
 assert.equal(data.title.length,1);assert.ok(data.title[0].trim());assert.equal(data.description.length,1);assert.ok(data.description[0].trim());
}
async function markup(page,raw=null){
 return page.evaluate(raw=>{
  const doc=raw?new DOMParser().parseFromString(raw,'text/html'):document;
  const norm=s=>String(s??'').replace(/\s+/g,' ').trim();
  const all=(s)=>[...doc.querySelectorAll(s)];
  const note=all('main strong.not-italic').filter(x=>norm(x.textContent)==="Editor's Note");
  return {main:all('main').length,h1:all('h1').length,label:note.map(x=>norm(x.textContent)),noteText:note[0]?norm([...note[0].parentElement.childNodes].filter(n=>n!==note[0]).map(n=>n.textContent).join('')):'',classes:note[0]?.className??'',canonical:all('link[rel=canonical]').map(x=>x.getAttribute('href')),robots:all('meta[name=robots]').map(x=>x.getAttribute('content')),title:all('title').map(x=>x.textContent),description:all('meta[name=description]').map(x=>x.getAttribute('content'))};
 },raw);
}
function contrastPass(result){
 assert.deepEqual(result.violations,[],'editorial label contrast violation');
 assert.deepEqual(result.incomplete,[],'editorial label contrast unresolved');
 const checks=result.passes.filter(x=>x.id==='color-contrast').flatMap(x=>x.nodes.flatMap(n=>n.any??[])).filter(x=>x.id==='color-contrast');
 assert.equal(checks.length,1,'expected one evaluated editorial label contrast check');
 const d=checks[0].data;assert.ok(Number.isFinite(d?.contrastRatio)&&d.contrastRatio>=4.5,'normal-sized editorial label contrast must be at least 4.5:1');return d;
}
async function contrast(page){
 const label=page.locator('main strong.not-italic').filter({hasText:/^Editor's Note$/});
 assert.equal(await label.count(),1);await label.waitFor({state:'visible',timeout:10000});
 const computed=await label.evaluate(el=>({fg:getComputedStyle(el).color,bg:getComputedStyle(el.parentElement).backgroundColor,size:getComputedStyle(el).fontSize,weight:getComputedStyle(el).fontWeight}));
 await page.addScriptTag({path:axePath});
 const audit=await label.evaluate(el=>window.axe.run(el,{runOnly:{type:'rule',values:['color-contrast']}}));
 return {computed,axe:contrastPass(audit)};
}
function sourceControls(){
 assert.equal(Object.keys(bodies).length,Object.keys(rawBodies).length);
 assert.deepEqual(Object.keys(bodies).filter(slug=>bodies[slug]!==rawBodies[slug]),[votingGuideSlug]);
 const votingData={main:1,h1:1,label:["Editor's Note"],noteText:norm(upgradedVotingBody.editorNote),classes:'not-italic text-foreground',canonical:[publicOrigin+'/news/'+votingGuideSlug],robots:['index,follow'],title:['title'],description:['desc']};
 verifyMarkup(votingData,votingGuideSlug);
 assert.throws(()=>verifyMarkup({...votingData,noteText:norm(rawBodies[votingGuideSlug].editorNote)},votingGuideSlug));
 assert.throws(()=>rosterCheck(noteSlugs.slice(1),classified));
 assert.throws(()=>rosterCheck([...noteSlugs,noteSlugs[0]],classified));
 assert.throws(()=>rosterCheck(noteSlugs,classified.map(x=>x.slug===eligible[0]?{...x,eligible:false}:x)));
 assert.throws(()=>rosterCheck(noteSlugs,classified.map(x=>x.slug===held[0]?{...x,eligible:true}:x)));
 const slug=slugs[0],d={main:1,h1:1,label:["Editor's Note"],noteText:norm(bodies[slug].editorNote),classes:'not-italic text-foreground',canonical:[publicOrigin+'/news/'+slug],robots:['index,follow'],title:['title'],description:['desc']};
 verifyMarkup(d,slug);
 for(const bad of [{label:[]},{classes:'not-italic text-accent'},{noteText:'wrong'},{canonical:[publicOrigin+'/news/wrong']},{robots:['noindex,follow']},{main:2},{description:[]}])assert.throws(()=>verifyMarkup({...d,...bad},slug));
}
sourceControls();
const worker=process.env.KTR_EXPECTED_WORKER_VERSION,account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
async function currentWorker(){
 const r=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/keeptxred-site/deployments',{headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200);const j=await r.json();assert.equal(j.success,true);const d=j.result?.deployments?.[0];assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);return {id:d.id,worker};
}
const out=resolve('artifacts/ktr-editor-note-labels-responsive');
if(!self){assert.match(worker??'',/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??'',/^[a-f0-9]{32}$/);assert.ok(token);await mkdir(out,{recursive:true});}
const browser=await chromium.launch({headless:true});
try{
 if(self){
  const page=await browser.newPage({viewport:{width,height:900}});
  for(const [color,pass] of [['#aaa',false],['#111',true]]){
   await page.setContent('<html lang="en"><head><title>Label fixture</title><style>body{background:white;color:#111}.not-italic{color:'+color+';font-size:10px;display:block;font-weight:600}</style></head><body><main><h1>Contrast fixture</h1><p><strong class="not-italic text-foreground">Editor&#39;s Note</strong>Fixture only.</p></main></body></html>');
   if(pass)await contrast(page);else await assert.rejects(()=>contrast(page),/contrast violation/);
  }
  await page.close();console.log('Exact source roster, disposition, markup and actual axe contrast positive/negative controls PASS');
 }else{
  const opening=await currentWorker(),rows=[];
  for(const slug of slugs){
   const row={slug,width,origin:publicOrigin};rows.push(row);
   const c=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,serviceWorkers:'block'});
   try{
    const page=await c.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const url=publicOrigin+'/news/'+slug+'?protected-verification='+worker;
    const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});
    assert.equal(response?.status(),200);assert.equal(page.url(),url);assert.doesNotMatch(response.headers()['x-robots-tag']??'',/noindex|nofollow/i);
    const raw=await response.text();verifyMarkup(await markup(page,raw),slug);
    await page.locator('main h1').waitFor({state:'visible',timeout:15000});
    const data=await markup(page);verifyMarkup(data,slug);
    row.markup={canonical:data.canonical,robots:data.robots,title:data.title,description:data.description,label:data.label,exactNote:true};
    row.contrast=await contrast(page);
    row.layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
    assert.equal(row.layout.width,width);assert.ok(row.layout.scroll<=width&&row.layout.body<=width,'horizontal overflow');assert.deepEqual(errors,[]);
    row.pass=true;
   }catch(e){row.pass=false;row.error=String(e.message).slice(0,1600);}
   finally{await c.close();}
  }
  let closing=null,closingError=null;try{closing=await currentWorker();assert.deepEqual(closing,opening);}catch(e){closingError=String(e.message).slice(0,1000);}
  await writeFile(resolve(out,'report.json'),JSON.stringify({worker,opening,closing,closingError,sourceNoteCount:48,sourceEligible:eligible,sourceHeld:held,alreadyScoped,rows,verificationOnly:true,editorNoteContrastOnly:true,googleIndexingClaimed:false,contentRegradeClaimed:false,manualWcagClaimed:false},null,2)+'\n');
  assert.equal(closingError,null);assert.equal(rows.filter(x=>x.pass).length,25,JSON.stringify(rows.filter(x=>!x.pass)));
 }
}finally{await browser.close();}
