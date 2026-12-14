import { chromium } from "@playwright/test";
import { readFile, mkdir, writeFile } from "node:fs/promises";

const { records } = JSON.parse(await readFile(new URL("./indexed-authority-inventory.json", import.meta.url), "utf8"));
const { checks } = JSON.parse(await readFile(new URL("./indexed-authority-content-evidence.json", import.meta.url), "utf8"));
if (records.length !== 92 || checks.length !== 75 || new Set(checks.map(x => x.id)).size !== checks.length ||
    checks.some(x => records[x.id - 1]?.url !== x.url || new URL(x.url).origin !== "https://keeptxred.com")) {
  throw Error("Expected exact retained cohort");
}
const agencySlugs = ["", "texas-education-agency", "texas-department-public-safety", "public-utility-commission", "ercot", "texas-department-transportation", "texas-commission-environmental-quality", "health-human-services-commission", "railroad-commission", "texas-water-development-board"];
const targets = [...checks.map(x => ({id:x.id,url:x.url}))];
const expanded=JSON.parse(await readFile(new URL("./indexed-authority-snapshot-2026-12-10.json",import.meta.url),"utf8"));
if(expanded.records.length!==82||expanded.records.filter(r=>r.observedDisposition==="canonical-indexable").length!==76)throw Error("Expanded cohort mismatch");
for(const r of expanded.records.filter(r=>r.observedDisposition==="canonical-indexable")){
  if(new URL(r.url).origin!=="https://keeptxred.com")throw Error("Unexpected expanded URL");
  if(!targets.some(x=>x.url===r.url))targets.push({id:r.historicalId,url:r.url});
}
for (const slug of agencySlugs) {
  const url = "https://keeptxred.com/texas-government/agencies" + (slug ? "/" + slug : "");
  if (!targets.some(x => x.url === url)) targets.push({id:null,url});
}
const results = [];
const browser = await chromium.launch({headless:true});
try {
  // Single sequential browser worker. Diagnostic only: this is not full WCAG or editorial certification.
  const context = await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,userAgent:"Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36 KeepTXRed-Authority-smoke"});
  for (const target of targets) {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => { if (errors.length < 10) errors.push(String(e).slice(0,400)); });
    let row;
    try {
      const response = await page.goto(target.url,{waitUntil:"domcontentloaded",timeout:25000});
      await page.locator("h1").first().waitFor({state:"visible",timeout:10000});
      const facts = await page.evaluate(() => {
        const root = document.querySelector("main") || document.body;
        const visible = el => !!(el.getClientRects().length && getComputedStyle(el).visibility !== "hidden");
        const name = el => (el.getAttribute("aria-label") || (el.getAttribute("aria-labelledby") || "").split(/\s+/).map(id=>document.getElementById(id)?.textContent||"").join(" ").trim() || el.labels?.[0]?.textContent || el.textContent || el.getAttribute("title") || [...el.querySelectorAll("img[alt]")].map(i=>i.alt).join(" ") || "").trim();
        const links = [...root.querySelectorAll("a[href]")].filter(visible);
        const schema = [...document.querySelectorAll('script[type="application/ld+json"]')].map(el=>{try{JSON.parse(el.textContent);return true}catch{return false}});
        return {title:document.title,headings:[...root.querySelectorAll("h1")].filter(visible).map(el=>el.textContent.trim()),mainCount:document.querySelectorAll("main:not([hidden])").length,lang:document.documentElement.lang,viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,missingImageAlt:[...root.querySelectorAll("img:not([alt])")].filter(visible).length,unnamedControls:[...root.querySelectorAll("button,a[href],input:not([type=hidden]),select,textarea")].filter(visible).filter(el=>!name(el)).slice(0,20).map(el=>({tag:el.tagName,role:el.getAttribute("role"),href:el.getAttribute("href"),type:el.getAttribute("type")})),invalidJsonLd:schema.filter(v=>!v).length,jsonLdCount:schema.length,links:[...new Set(links.map(el=>el.href))].filter(h=>{try { const u = new URL(h); return u.protocol === "https:" && ["keeptxred.com","texasdefined.com"].includes(u.hostname.replace(/^www\./,"")); } catch { return false; }})};
      });
      row = {...target,status:response?.status(),finalUrl:page.url(),...facts,errors};
    } catch (e) { row = {...target,error:String(e),errors}; }
    finally { await page.close(); }
    results.push(row);
    console.log("COHORT_BROWSER_ROW "+JSON.stringify({...row,links:row.links?.length}));
  }
  await context.close();
} finally { await browser.close(); }
const hosts = new Set(["keeptxred.com","www.keeptxred.com","texasdefined.com","www.texasdefined.com"]);
const links = new Map();
for (const row of results) for (const href of row.links ?? []) {
  const u = new URL(href); u.hash = "";
  if (!links.has(u.href)) links.set(u.href,new Set());
  links.get(u.href).add(row.url);
}
const linkResults = [];
async function probe(url,from) {
  let current=url;
  const hops=[];
  try {
    for(let i=0;i<7;i++){
      const u=new URL(current);
      if(u.protocol!=="https:"||!hosts.has(u.hostname)) return {url,from,hops,externalRedirect:current};
      const response=await fetch(current,{redirect:"manual",signal:AbortSignal.timeout(12000),headers:{"user-agent":"KeepTXRed-Authority-smoke/1.0","cache-control":"no-cache"}});
      const status=response.status,location=response.headers.get("location");
      await response.body?.cancel();
      hops.push({url:current,status});
      if([301,302,303,307,308].includes(status)&&location){current=new URL(location,current).href;continue;}
      return {url,from,hops,status,finalUrl:current};
    }
    return {url,from,hops,error:"Redirect limit"};
  } catch(e){return {url,from,hops,error:String(e)};}
}
const unique=[...links.entries()];
for(let i=0;i<Math.min(unique.length,1500);i+=8){
  linkResults.push(...await Promise.all(unique.slice(i,i+8).map(([url,from])=>probe(url,[...from]))));
}
const flagged=results.filter(x=>x.error||x.status!==200||x.headings?.length!==1||x.mainCount!==1||!x.lang||x.scrollWidth>x.viewport+2||x.missingImageAlt||x.unnamedControls?.length||x.invalidJsonLd||x.errors?.length);
const badLinks=linkResults.filter(x=>x.error||x.externalRedirect||x.status>=400||!x.status);
const summary={targets:targets.length,rendered:results.filter(x=>x.status===200&&!x.error).length,flagged:flagged.length,uniqueLinks:unique.length,probed:linkResults.length,unprobed:Math.max(0,unique.length-linkResults.length),linkFlags:badLinks.length};
await mkdir("artifacts",{recursive:true});
await writeFile("artifacts/indexed-cohort-browser.json",JSON.stringify({checkedAt:new Date().toISOString(),revision:process.env.GITHUB_SHA,summary,results,linkResults},null,2)+"\n");
console.log("COHORT_BROWSER_SUMMARY "+JSON.stringify(summary));
for(const row of badLinks) console.log("COHORT_LINK_FLAG "+JSON.stringify(row));
if(results.length!==targets.length||results.some(x=>x.error||x.status!==200)||summary.unprobed) process.exitCode=1;
