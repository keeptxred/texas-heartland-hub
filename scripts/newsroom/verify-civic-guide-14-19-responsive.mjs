#!/usr/bin/env node
// Two fixed #4164 rows only; no deployment, scraping, source downloads, or retries.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright-core');
const axePath=require.resolve('axe-core/axe.min.js');
const publicOrigin='https://keeptxred.com',directOrigin='https://keeptxred-site.freddy-coppola.workers.dev';
const expected={
  "/news/texas-voter-registration-guide": {
    "row": 14,
    "title": "Texas Voter Registration: Deadlines & ID | Keep TX Red",
    "description": "Check Texas voter eligibility, registration deadlines, mail and DPS application routes, address changes, accepted ID and official registration status.",
    "h1": "The Texas Voter Registration Guide: Deadlines, ID Rules, and FAQs",
    "claims": [
      "If the ordinary 30-day deadline falls on a Saturday, Sunday, or legal holiday, Texas law can extend it to the next regular business day. As a concrete example, the deadline for the November 3, 2026 general election was Monday, October 5, 2026, because the 30th day fell on Sunday. That date is historical, not the deadline for every future election. Use the Secretary of State's election calendars for the next contest. A later dated example is the Secretary of State's May 1, 2027 election calendar, issued November 24, 2026: April 1, 2027 is the registration or effective address-change deadline for elections held on that uniform date. Local election schedules vary.",
      "Under Election Code Chapter 112, a limited ballot may be available when three conditions hold: the person would have qualified to vote in the former county if still residing there, was registered there when offering to vote or applying in the new county, and does not have an effective new-county registration by Election Day. In-person limited ballots are restricted to the main early voting polling place during early voting; mail also requires Chapter 82 eligibility. These ballots include statewide offices and measures and those for territorial units shared by the former and new residence, not every local contest. Section 112.003 separately permits regular voting in certain multi-county political subdivisions when the person remains in the same election precinct and the former registration is effective. County election officials can determine which procedure applies.",
      "An otherwise eligible registered voter who lacks and cannot reasonably obtain one of the seven photo IDs may present qualifying supporting identification with a signed Reasonable Impediment Declaration. Election Code §63.0101(b) requires the voter's name and an address on a government document (including a voter-registration certificate), current utility bill, bank statement, government check or paycheck. A certified domestic birth certificate or another court-admissible document establishing birth and identity is a separate category. Under §63.001(c-1), the address need not match the voter registration address. The declaration must be truthful; it is not a universal substitute for photo ID."
    ],
    "editorNote": "Reviewed December 8, 2026 against the Texas Election Code and Secretary of State guidance. Clarified age on Election Day, early-voting registration effectiveness, the fax follow-up rule and limited-ballot options. Registration and voter-ID rules are separate; verify the applicable election calendar and county registrar before acting. Targeted December 21, 2026 check of limited-ballot conditions, supporting identification and the May 2027 advisory; the earlier full review remains dated December 8.",
    "faq": [
      [
        "Can I register entirely online in Texas?",
        "The ordinary first-time form must generally be printed, signed, and mailed or delivered. Eligible DPS driver-license/state-ID online transactions can include a voter-registration option; registered voters can update their existing name or address through Texas.gov."
      ],
      [
        "Does my mailed application have to arrive 30 days before Election Day?",
        "Not necessarily. Election Code §13.143 generally treats a properly addressed, postage-paid mailed application as submitted on the date it was mailed, with postmark evidence. Weekend or holiday deadline extensions may apply. Check the election-specific Secretary of State calendar."
      ],
      [
        "If I moved to another Texas county, can I update an existing registration online?",
        "Yes. Texas.gov allows qualifying already-registered voters to update their address across county lines. The old county registration is canceled and the new county registration must become effective; verify the new record and ask about a limited ballot if the move happened close to an election."
      ],
      [
        "Is a voter-registration card one of the seven photo IDs?",
        "No. A voter-registration certificate is supporting identification, not photo ID. It may accompany a Reasonable Impediment Declaration when the voter does not have and cannot reasonably obtain an accepted photo ID. The certificate must show the voter's name and an address; that address does not have to match the registration list."
      ],
      [
        "Can someone with a past felony conviction register?",
        "Texas law provides for restoration of voting eligibility after a fully discharged sentence, including supervision or probation, or a qualifying pardon or release. Individual cases may be complex, so confirm the particular record with the registrar or appropriate legal adviser."
      ],
      [
        "Where should I check whether I am registered?",
        "Use the Texas Secretary of State's Am I Registered? portal to verify the record, then contact the county voter registrar if anything is missing or incorrect."
      ]
    ],
    "sourceUrls": [
      "https://tcss.legis.texas.gov/resources/EL/htm/EL.13.htm",
      "https://www.votetexas.gov/register-to-vote/",
      "https://www.votetexas.gov/register-to-vote/update-voter-registration",
      "https://www.texas.gov/living-in-texas/texas-voter-registration/",
      "https://www.votetexas.gov/voting/need-id",
      "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-21",
      "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2025-16",
      "https://tcss.legis.texas.gov/resources/EL/htm/EL.11.htm",
      "https://tcss.legis.texas.gov/resources/EL/htm/EL.112.htm",
      "https://tcss.legis.texas.gov/resources/EL/htm/EL.63.htm",
      "https://www.sos.texas.gov/elections/forms/pol-sub/7-62.pdf",
      "https://www.sos.texas.gov/election-advisories/may-1-2027-election",
      "https://www.sos.texas.gov/elections/important-election-dates"
    ],
    "related": [
      "/news/primary-vs-general-election",
      "/news/beginners-guide-texas-elections",
      "/news/texas-voting-guide-2026"
    ],
    "cta": "https://www.votetexas.gov/register-to-vote/"
  },
  "/news/beginners-guide-texas-elections": {
    "row": 19,
    "title": "A Beginner's Guide to Texas Elections | Keep TX Red",
    "description": "A source-backed guide to Texas election types, local government ballots, sample ballots, district maps, propositions, and dates that differ by jurisdiction.",
    "h1": "A Beginner's Guide to Texas Elections: Ballots, Districts, and Local Dates",
    "claims": [
      "Texas generally schedules party primaries in even-numbered years, with a later primary runoff if needed. The Election Code also specifies uniform May and November dates for many ordinary general and special elections, subject to exceptions. Many cities, school districts and water districts use a uniform local election date; it is not accurate to claim that all local elections occur in May or that an authority chose May to suppress turnout. The May uniform date in an even-numbered year is generally restricted for elections ordered by a county authority under §41.001(d); the Secretary of State's 2026 May calendar explains this restriction and exceptions. It does not impose the same blanket restriction on cities, school districts or other local subdivisions.",
      "Election-night figures and a completed legal canvass are not equivalent records. Under Election Code Chapter 67, local returns are generally canvassed by the commissioners court for elections ordered by the governor or a county authority, and by the governing body for elections ordered by another political subdivision. The local canvass determines the official result when there is no state-level canvass, subject to the law governing elections with multiple local canvassing authorities. The November 3, 2026 federal, state and county canvass advisory specified a November 21–December 7 state canvass window; the separate local subdivision advisory set a November 6–17 local canvass window, subject to statutory counting conditions. Those dates describe one past election, not a permanent schedule.",
      "A documented distinction appears in the December 4, 2026 Governor Statement of Canvass, page 1, which certifies the attached November 3 state and district tabulations. Its same-date addendum, page 2 records a recount petition for Texas House District 61 and states that the certificate of election for that office would be withheld until the recount was completed. The addendum demonstrates why a signed canvass and a certificate of election should not be treated as identical; it does not establish whether the recount has since concluded. For this particular office, a later official record would be required to establish subsequent status."
    ],
    "editorNote": "Evergreen guide verified against Texas Secretary of State election calendars, Texas Election Code Chapter 41 and Texas Legislative Council map resources on November 5, 2026. Local election timing and ballot contents differ by jurisdiction and should be verified for each election. Targeted December 21, 2026 check of the county-election date restriction and official canvass and recount records; the earlier full review remains dated November 5.",
    "faq": [
      [
        "Are Texas school-board elections always in May?",
        "No. Texas local election dates and applicable exceptions depend on the subdivision and its election order. Many use May or November uniform dates. Check the ISD and county election office for the particular contest."
      ],
      [
        "Does every odd-numbered November have a constitutional amendment ballot?",
        "No. Constitutional amendments appear when lawfully proposed and submitted to voters. Check the specific election's Secretary of State ballot notices and the Texas constitutional amendment process."
      ],
      [
        "Is the primary runoff the same date as a city runoff?",
        "Not necessarily. In 2026, the party primary runoff was May 26, the May 2 local uniform-date runoff was June 13, and the November 3 local uniform-date runoff was December 12."
      ],
      [
        "Why does my neighbor have a different ballot?",
        "Differences can arise from residence-based district and precinct boundaries or the election authority. Verify the exact addresses and official sample ballots before concluding an error occurred."
      ],
      [
        "Where can I find my actual Texas sample ballot?",
        "Begin with the election-specific page of your county election office, using your registration record and precinct. For smaller local subdivisions, also check the subdivision's posted notice of election."
      ],
      [
        "Does a signed election canvass always establish that the certificate of election has been issued?",
        "No. The December 4, 2026 statement of canvass included a separate recount addendum noting that a certificate for Texas House District 61 would be withheld until recount completion. The dated statement alone does not establish later recount status."
      ]
    ],
    "sourceUrls": [
      "https://www.sos.texas.gov/elections",
      "https://www.sos.texas.gov/elections/important-election-dates",
      "https://tcss.legis.texas.gov/resources/EL/htm/EL.41.htm",
      "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-02",
      "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-21",
      "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-27",
      "https://tlc.texas.gov/redistricting",
      "https://www.sos.texas.gov/elections/candidates-guide-for-local-political-subdivisions",
      "https://tcss.legis.texas.gov/resources/EL/htm/EL.67.htm",
      "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-28",
      "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-29",
      "https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf",
      "https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=1",
      "https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=2"
    ],
    "related": [
      "/news/primary-vs-general-election",
      "/news/texas-voter-registration-guide",
      "/news/texas-school-board-powers"
    ],
    "cta": "https://www.sos.texas.gov/elections/important-election-dates"
  }
};
const paths=Object.keys(expected),widths=[320,390,1440],origins=[publicOrigin,directOrigin];
const cases=origins.flatMap(origin=>widths.flatMap(width=>paths.map(path=>({origin,width,path}))));
assert.equal(cases.length,12);
const norm=x=>String(x??'').replace(/\s+/g,' ').trim();
const self=process.argv.length===3&&process.argv[2]==='--self-test';assert.ok(self||process.argv.length===2);
const out=resolve('artifacts/ktr-civic-14-19-responsive');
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
 for(const url of [...e.sourceUrls,...e.related,e.cta])assert.ok(data.links.includes(new URL(url,publicOrigin).href),'missing precise href '+url);
 const schema=data.schemas.filter(x=>x['@type']==='NewsArticle');assert.equal(schema.length,1);
 const faq=data.schemas.filter(x=>x['@type']==='FAQPage');assert.equal(faq.length,1);
 assert.equal(data.schemas.filter(x=>x['@type']==='BreadcrumbList').length,1);
 assert.deepEqual(faq[0].mainEntity.map(q=>[norm(q.name),norm(q.acceptedAnswer.text)]),e.faq.map(q=>q.map(norm)));
 for(const qa of e.faq)for(const x of qa)assert.ok(data.mainText.includes(norm(x)),'FAQ text not visible');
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
  return {width:innerWidth,scroll:doc.documentElement.scrollWidth,bodyScroll:doc.body.scrollWidth,main:mains.length,lang:doc.documentElement.lang,skip:!!doc.querySelector('a[href="#main-content"]'),skipTarget:!!doc.getElementById('main-content'),h1:vals('h1'),title:vals('title'),description:vals('meta[name=description]','content'),canonical:vals('link[rel=canonical]','href'),robots:vals('meta[name=robots]','content'),mainText,links,schemas,
  unnamed:raw?0:all('a[href],button',main).filter(x=>!x.textContent.trim()&&!x.getAttribute('aria-label')&&!x.getAttribute('aria-labelledby')&&!x.querySelector('img[alt]')).length};
 },raw);
}
function fixtures(){
 for(const path of paths){
  const e=expected[path],fixture={h1:[e.h1],main:1,title:[e.title],description:[e.description],canonical:[publicOrigin+path],robots:['index,follow'],lang:'en',skip:true,skipTarget:true,width:390,scroll:390,bodyScroll:390,unnamed:0,mainText:[...e.claims,e.editorNote,...e.faq.flat()].join(' '),links:[...e.sourceUrls,...e.related,e.cta].map(x=>new URL(x,publicOrigin).href),schemas:[{'@type':'NewsArticle'},{'@type':'BreadcrumbList'},{'@type':'FAQPage',mainEntity:e.faq.map(([name,text])=>({name,acceptedAnswer:{text}}))}]};
  verify(fixture,path,390);
  for(const bad of [{scroll:391},{main:2},{robots:['noindex,follow']},{canonical:[directOrigin+path]},{description:['clipped']},{mainText:fixture.mainText.replace(e.claims[0],'wrong claim')},{links:fixture.links.slice(1)},{links:fixture.links.filter(u=>!u.includes(e.related[1]))},{schemas:fixture.schemas.slice(0,2)},{unnamed:1}])assert.throws(()=>verify({...fixture,...bad},path,390));
 }
}
fixtures();
async function verifyEditorNoteContrastFixture(browser){
 // Read exact current source tokens and label class; independently prove the
 // reproduced old gold-on-pale-note defect and the new ink label in real axe.
 const paletteSource=readFileSync(new URL('../../src/styles.css',import.meta.url),'utf8');
 const jsx=readFileSync(new URL('../../src/routes/news.$slug.tsx',import.meta.url),'utf8');
 const palette=paletteSource.match(/:root\s*\{([^}]+)\}/)?.[1];
 assert.ok(palette?.includes('--accent: var(--tx-gold)')&&palette.includes('--foreground: var(--tx-ink)'),'exact source palette changed; review contrast fixture');
 const labels=[...jsx.matchAll(/<strong className="([^"]+)">Editor's Note<\/strong>/g)];
 assert.equal(labels.length,1,'one actual shared note label');
 const actualClass=labels[0][1];
 assert.ok(actualClass.split(/\s+/).includes('text-foreground'));
 assert.ok(!actualClass.split(/\s+/).includes('text-accent'));
 const formerClass=actualClass.replace('text-foreground','text-accent');
 const page=await browser.newPage({viewport:{width:320,height:800}});
 try{
  for(const [className,former] of [[formerClass,true],[actualClass,false]]){
   await page.setContent('<html lang="en"><head><title>Source-derived note contrast fixture</title><style>:root{'+palette+'}body{background:var(--background);color:var(--foreground)}.note{background:color-mix(in oklab,var(--accent) 10%,transparent);color:color-mix(in oklab,var(--foreground) 80%,transparent);border-left:4px solid var(--accent);padding:12px 16px;font-size:14px;font-style:italic}.not-italic{font-style:normal;font-size:10px;font-weight:600;display:block;text-transform:uppercase}.text-accent{color:var(--accent)}.text-foreground{color:var(--foreground)}</style></head><body><main><h1>Editorial note contrast</h1><p class="note"><strong class="'+className+'">Editor&#39;s Note</strong>Verified historical editorial review.</p></main></body></html>');
   const label=page.locator('main strong.not-italic');assert.equal(await label.count(),1);
   const style=await label.evaluate(el=>({fg:getComputedStyle(el).color,bg:getComputedStyle(el.parentElement).backgroundColor,size:getComputedStyle(el).fontSize}));
   assert.equal(style.size,'10px');
   await page.addScriptTag({path:axePath});const result=await page.evaluate(()=>window.axe.run({runOnly:{type:'rule',values:['color-contrast']}}));
   if(former)assert.ok(result.violations.some(v=>v.id==='color-contrast'&&v.nodes.some(n=>n.html?.includes('not-italic')&&n.html?.includes('Editor'))),'axe must reject the former gold editorial label');
   else{assert.ok(result.passes.some(v=>v.id==='color-contrast'));assert.deepEqual(result.violations,[],'new source-derived normal-sized label must meet contrast');}
  }
 }finally{await page.close();}
}
if(!self){assert.match(worker??'',/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);assert.match(account??'',/^[a-f0-9]{32}$/);assert.ok(token);await mkdir(out,{recursive:true});}
const browser=await chromium.launch({headless:true});
try{
 if(self){
  await verifyEditorNoteContrastFixture(browser);
  const page=await browser.newPage({viewport:{width:390,height:900}});
  await page.setContent('<html lang="en"><head><title>Offline keyboard fixture</title><style>a:focus-visible{outline:2px solid currentColor}</style></head><body><a href="#main-content">Skip to main</a><main id="main-content"><h1>Fixture</h1><a href="#main-content">Return</a></main></body></html>');
  await page.addScriptTag({path:axePath});
  const skip=page.locator('a[href="#main-content"]').first();
  await page.keyboard.press('Tab');assert.equal(await skip.evaluate(x=>document.activeElement===x&&x.matches(':focus-visible')),true);
  const audit=await page.evaluate(()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
  assert.ok(audit.passes.length);assert.deepEqual(audit.violations,[]);
  await page.locator('h1').evaluate(x=>{x.style.width='900px';});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  await page.close();console.log('Two-route data controls and real Chromium keyboard, axe and overflow fixture PASS');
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
    row.data={title:data.title,description:data.description,canonical:data.canonical,robots:data.robots,h1:data.h1,width:data.width,scroll:data.scroll,bodyScroll:data.bodyScroll,exactClaims:expected[path].claims.length,faqCount:expected[path].faq.length,preciseSourceCount:expected[path].sourceUrls.length,related:expected[path].related};
    const skip=page.locator('a[href="#main-content"]').first();
    await page.keyboard.press('Tab');await skip.focus();assert.equal(await skip.evaluate(x=>document.activeElement===x&&x.matches(':focus-visible')),true);
    await skip.press('Enter');assert.equal(await page.evaluate(()=>location.hash),'#main-content');
    const editorial=page.locator('main a[href="/editorial-standards"]').filter({hasText:/^editorial standards$/i});assert.equal(await editorial.count(),1);await page.mouse.move(0,0);
    assert.equal(await editorial.evaluate(x=>getComputedStyle(x).textDecorationLine.split(' ').includes('underline')),true);
    await page.keyboard.press('Tab');await editorial.focus();
    assert.equal(await editorial.evaluate(x=>{const css=getComputedStyle(x);return document.activeElement===x&&x.matches(':focus-visible')&&css.outlineStyle==='solid'&&parseFloat(css.outlineWidth)>=2}),true);
    const note=page.locator('main strong.not-italic').filter({hasText:/^Editor's Note$/});
    assert.equal(await note.count(),1);await note.waitFor({state:'visible'});
    row.editorNote=await note.evaluate(el=>({text:el.textContent.trim(),className:el.className,fg:getComputedStyle(el).color,bg:getComputedStyle(el.parentElement).backgroundColor,size:getComputedStyle(el).fontSize}));
    assert.ok(row.editorNote.className.split(/\s+/).includes('text-foreground'),'actual repaired note label missing');
    assert.ok(!row.editorNote.className.split(/\s+/).includes('text-accent'),'old low-contrast label resurfaced');
    await page.addScriptTag({path:axePath});
    const axe=await page.evaluate(()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
    row.axe=axe.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target),failureSummary:v.nodes.map(n=>n.failureSummary??'').filter(Boolean)}));row.axePasses=axe.passes.length;assert.ok(row.axePasses>0);assert.deepEqual(row.axe,[]);assert.deepEqual(errors,[]);
    await page.screenshot({path:resolve(out,new URL(origin).hostname+'-row'+expected[path].row+'-'+width+'.png'),fullPage:true});
    row.pass=true;
   }catch(e){row.pass=false;row.error=String(e.message).slice(0,1600);}
   finally{await c.close();}
  }
  for(const p of paths)await directRedirect(p);const closing=await currentWorker();assert.deepEqual(closing,opening);
  await writeFile(resolve(out,'report.json'),JSON.stringify({worker,opening,closing,rows,verificationOnly:true,googleIndexingClaimed:false,manualWcagClaimed:false},null,2)+'\n');
  assert.equal(rows.filter(x=>x.pass).length,12,JSON.stringify(rows.filter(x=>!x.pass)));
  console.log('PASS exact signed Worker, two civic articles, six viewports on each route, strict SSR/DOM/axe and keyboard');
 }
}finally{await browser.close();}
