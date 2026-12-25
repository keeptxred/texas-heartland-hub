#!/usr/bin/env node
// Exact Recovery 3 rows 1/12; read-only signed browser proof, no publication or DB writes.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const apex='https://keeptxred.com',direct='https://keeptxred-site.freddy-coppola.workers.dev';
const cases={
 '/':{row:12,h1:'Keep Texas Red (Keep TX Red)',title:'Keep TX Red | Texas Politics, Government & Accountability',desc:'Keep Texas Red (Keep TX Red) covers Texas politics, elections, government accountability, legislation, public officials, policy, business, and the economy.',claims:['Keep TX Red examines Texas government decisions','clearly labeled conservative commentary'],links:['/news','/bills','/editorial-standards','/contact']},
 '/news':{row:1,h1:'Texas Political News',title:'Texas Political News | Keep TX Red',desc:'Texas political news, sourced reporting and lasting guides to government, elections, legislation, border policy, energy, education and taxes.',claims:['Latest verified news reporting','Find the record behind a Texas headline'],links:['/happening-now','/texas-government/reference/how-to-read-a-texas-bill','/data','/editorial-standards']}
};
const partial='The latest-news feed is incomplete because part of the read did not succeed. Other verified reports may be unavailable.';
const unavailable='The latest-news feed is temporarily unavailable. We cannot establish whether new verified reports are available.';
const homeQuiet='No verified reports were retrieved for the current-news view in the past seven days.';
const newsQuiet='No newly verified news report in this selection during the past seven days.';
const newsFailed='No current news report was retrieved in this selection.';
const stamp='2026-12-25T21:00:00.000Z';
const paths=Object.keys(cases);
function receipt(d,path){
 assert.equal(d.notices.length,1,'exact one read receipt boundary');
 const n=d.notices[0];assert.match(n.count,/^(0|[1-9]\d*)$/);const count=Number(n.count);assert.ok(Number.isSafeInteger(count)&&count>=0&&count<=30);
 const status=n.status;assert.ok(['complete','partial','unavailable'].includes(status));
 const expected=status==='partial'?partial:status==='unavailable'?unavailable:path==='/'&&count===0?homeQuiet:null;
 assert.deepEqual(n.statuses,expected?[expected]:[]);
 if(status==='unavailable')assert.equal(count,0);
 assert.ok(n.times.length<=1);if(status!=='unavailable')assert.equal(n.times.length,1);
 for(const t of n.times){assert.equal(t.dates.length,1);assert.ok(Number.isFinite(Date.parse(t.dates[0])));assert.match(t.text,/^Feed response received at /);assert.ok(t.text.includes('not a new report’s publication time.'));}
 if(path==='/news'){
  assert.deepEqual(d.countLabels,[String(count)+' '+(status==='complete'?'':'retrieved ')+(count===1?'report':'reports')]);
  assert.equal(d.text.includes(newsQuiet),status==='complete'&&count===0);assert.equal(d.text.includes(newsFailed),status!=='complete'&&count===0);
 }else{assert.equal(d.text.includes(homeQuiet),status==='complete'&&count===0);if(status!=='complete')assert.ok(!d.text.includes('All recent reports shown here are featured.'));}
}
function fixture(path,status,count){
 const e=cases[path],message=status==='partial'?partial:status==='unavailable'?unavailable:path==='/'&&count===0?homeQuiet:null;
 return {notices:[{status,count:String(count),statuses:message?[message]:[],times:status==='unavailable'?[]:[{dates:[stamp],text:'Feed response received at '+stamp+'. This is the response time, not a new report’s publication time.'}]}],countLabels:path==='/news'?[String(count)+' '+(status==='complete'?'':'retrieved ')+(count===1?'report':'reports')]:[],text:[...e.claims,message,path==='/news'&&count===0?(status==='complete'?newsQuiet:newsFailed):null].filter(Boolean).join(' ')};
}
let negatives=0;
for(const path of paths){
 for(const [status,count] of [['complete',0],['complete',2],['partial',0],['partial',1],['unavailable',0]])receipt(fixture(path,status,count),path);
 for(const bad of [
  {...fixture(path,'partial',0),notices:[]},
  {...fixture(path,'partial',0),notices:[{...fixture(path,'partial',0).notices[0],statuses:[]}]},
  {...fixture(path,'complete',2),notices:[{...fixture(path,'complete',2).notices[0],times:[]}]},
  {...fixture(path,'unavailable',0),notices:[{...fixture(path,'unavailable',0).notices[0],count:'1'}]},
  {...fixture(path,'partial',1),text:fixture(path,'partial',1).text+' '+(path==='/'?homeQuiet:newsQuiet)},
  {...fixture(path,'complete',1),notices:[{...fixture(path,'complete',1).notices[0],times:[{dates:[stamp],text:'Published today'}]}]},
 ]){assert.throws(()=>receipt(bad,path));negatives++;}
}
if(process.argv[2]==='--logic-test'){assert.equal(process.argv.length,3);console.log('10 receipt positives, '+negatives+' negatives passed');process.exit(0);}
const self=process.argv[2]==='--self-test';assert.ok(self||process.argv.length===2);
const require=createRequire(import.meta.url),{chromium}=require('playwright-core'),axePath=require.resolve('axe-core/axe.min.js');
const worker=process.env.KTR_EXPECTED_WORKER_VERSION,account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
async function currentWorker(){const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/keeptxred-site/deployments',{headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(15000)});assert.equal(res.status,200);const j=await res.json(),d=j.result?.deployments?.[0];assert.equal(j.success,true);assert.ok(d?.id);assert.equal(d.versions?.length,1);assert.equal(d.versions[0].percentage,100);assert.equal(d.versions[0].version_id,worker);return {id:d.id,worker};}
async function inspect(page,raw=null){return page.evaluate(raw=>{
 const doc=raw?new DOMParser().parseFromString(raw,'text/html'):document,main=doc.querySelector('main')??doc,all=(s,r=doc)=>[...r.querySelectorAll(s)],norm=x=>String(x??'').replace(/\s+/g,' ').trim(),txt=e=>norm(raw?e.textContent:e.innerText);
 const vals=(s,a)=>all(s).map(e=>a?e.getAttribute(a):norm(e.textContent)),schemas=all('script[type="application/ld+json"]');
 return {main:all('main').length,h1:all('h1').map(e=>norm(e.textContent)),lang:doc.documentElement.lang,title:vals('title'),desc:vals('meta[name=description]','content'),canonical:vals('link[rel=canonical]','href'),robots:vals('meta[name=robots]','content'),text:txt(main),links:all('a[href]',main).map(e=>new URL(e.getAttribute('href'),'https://keeptxred.com').href),invalidJsonld:schemas.filter(x=>{try{JSON.parse(x.textContent);return false;}catch{return true;}}).length,jsonldCount:schemas.length,
 notices:all('[data-current-news-read-notice]',main).map(e=>({status:e.getAttribute('data-current-news-read-status'),count:e.getAttribute('data-current-news-read-count'),statuses:all('[role=status]',e).map(txt),times:all('[data-current-news-read-receipt]',e).map(t=>({text:txt(t),dates:all('time[datetime]',t).map(x=>x.getAttribute('datetime'))}))})),countLabels:all('[data-news-current-count]',main).map(txt),width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth};
 },raw);}
function check(d,path,width,raw=false){
 const e=cases[path];assert.equal(d.main,1);assert.deepEqual(d.h1,[e.h1]);assert.equal(d.lang,'en');assert.deepEqual(d.title,[e.title]);assert.deepEqual(d.desc,[e.desc]);assert.deepEqual(d.canonical,[apex+path]);assert.equal(d.robots.length,1);assert.match(d.robots[0],/\bindex\b/i);assert.match(d.robots[0],/\bfollow\b/i);assert.doesNotMatch(d.robots[0],/noindex|nofollow/i);assert.equal(d.invalidJsonld,0);assert.ok(d.jsonldCount>0);for(const claim of e.claims)assert.ok(d.text.includes(claim),'missing exact claim '+claim);for(const link of e.links)assert.ok(d.links.includes(new URL(link,apex).href),'missing expected link '+link);receipt(d,path);if(!raw){assert.equal(d.width,width);assert.ok(d.scroll<=width&&d.body<=width,'horizontal overflow');}
}
async function axe(page){await page.addScriptTag({path:axePath});const a=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));return {passes:a.passes.length,violations:a.violations.map(x=>({id:x.id,total:x.nodes.length,nodes:x.nodes.slice(0,12).map(n=>n.target)})),incomplete:a.incomplete.map(x=>({id:x.id,total:x.nodes.length,nodes:x.nodes.slice(0,12).map(n=>n.target)}))};}
const out=resolve('artifacts/ktr-news-rows1-12-responsive');
if(!self){assert.match(worker??'',/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??'',/^[a-f0-9]{32}$/);assert.ok(token);await mkdir(out,{recursive:true});}
const browser=await chromium.launch({headless:true});
try{
 if(self){
  const page=await browser.newPage({viewport:{width:390,height:844}});
  for(const path of paths)for(const [status,count] of [['complete',0],['complete',2],['partial',0],['partial',1],['unavailable',0]]){
   const f=fixture(path,status,count),e=cases[path],n=f.notices[0];
   await page.setContent('<html lang="en"><head><title>'+e.title+'</title><meta name="description" content="'+e.desc+'"><meta name="robots" content="index,follow"><link rel="canonical" href="'+apex+path+'"><script type="application/ld+json">{"@type":"WebPage"}</script></head><body><main><h1>'+e.h1+'</h1><p>'+e.claims.join(' ')+'</p>'+e.links.map((x,i)=>'<a href="'+x+'">Link '+i+'</a>').join(' ')+'<div data-current-news-read-notice data-current-news-read-status="'+status+'" data-current-news-read-count="'+count+'">'+n.statuses.map(s=>'<p role="status">'+s+'</p>').join('')+n.times.map(t=>'<p data-current-news-read-receipt>Feed response received at <time datetime="'+stamp+'">'+stamp+'</time>. This is the response time, not a new report’s publication time.</p>').join('')+'</div>'+f.countLabels.map(x=>'<p data-news-current-count>'+x+'</p>').join('')+(path==='/news'&&count===0?'<p>'+(status==='complete'?newsQuiet:newsFailed)+'</p>':'')+'</main></body></html>');
   check(await inspect(page),path,390);check(await inspect(page,await page.content()),path,390,true);const a=await axe(page);assert.ok(a.passes>0);assert.deepEqual(a.violations,[]);
  }
  await page.close();console.log('10 exact receipt Chromium/axe fixtures, '+negatives+' semantic negatives passed');
 }else{
  const opening=await currentWorker(),rows=[];
  for(const origin of [apex,direct])for(const path of paths)for(const width of [390,1440]){
   const row={origin,path,row:cases[path].row,width};rows.push(row);
   const c=await browser.newContext({viewport:{width,height:844},...(width===390?{isMobile:true,hasTouch:true,deviceScaleFactor:1}:{}),extraHTTPHeaders:origin===direct?{'x-keeptxred-deployment-smoke':'canonical'}:{}});
   let stage='navigation';try{const p=await c.newPage(),errors=[];p.on('pageerror',e=>{if(errors.length<8)errors.push(e.name==='TypeError'?'TypeError':e.name==='ReferenceError'?'ReferenceError':'Error');});const url=origin+path+'?protected-verification='+worker,res=await p.goto(url,{waitUntil:'domcontentloaded',timeout:25000});assert.equal(res?.status(),200);assert.equal(p.url(),url);assert.doesNotMatch(res.headers()['x-robots-tag']??'',/noindex|nofollow/i);
    stage='raw';const raw=await inspect(p,await res.text());check(raw,path,width,true);stage='visible';await p.locator('main h1').waitFor({state:'visible',timeout:15000});const d=await inspect(p);check(d,path,width);row.data={h1:d.h1,title:d.title,desc:d.desc,canonical:d.canonical,robots:d.robots,notices:d.notices,countLabels:d.countLabels,links:cases[path].links,layout:{width:d.width,scroll:d.scroll,body:d.body}};assert.deepEqual(d.notices,raw.notices,'receipt cannot change during initial hydrate');
    stage='axe';row.axe=await axe(p);assert.ok(row.axe.passes>0);assert.deepEqual(row.axe.violations,[]);assert.deepEqual(errors,[]);stage='screenshot';await p.evaluate(()=>window.scrollTo(0,0));row.png=new URL(origin).hostname+'-row'+row.row+'-'+width+'.png';await p.screenshot({path:resolve(out,row.png),fullPage:false});row.pass=true;
   }catch(e){row.pass=false;row.stage=stage;row.error=String(e.message).slice(0,2200);}finally{await c.close();}
  }
  let closing=null,closingError=null;try{closing=await currentWorker();assert.deepEqual(closing,opening);}catch(e){closingError=String(e.message).slice(0,1000);}
  await writeFile(resolve(out,'report.json'),JSON.stringify({worker,opening,closing,closingError,rows,verificationOnly:true,googleIndexingClaimed:false,manualWcagClaimed:false},null,2)+'\n');
  assert.equal(closingError,null);assert.equal(rows.filter(x=>x.pass).length,8,JSON.stringify(rows.filter(x=>!x.pass)));
 }
}finally{await browser.close();}
