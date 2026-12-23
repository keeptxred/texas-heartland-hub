import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const origin = "https://keeptxred.com";
const results = [];
const browser = await chromium.launch({headless:true});
async function verify(name, action) {
  try { results.push({name, passed:true, detail:await action()}); }
  catch (error) { results.push({name,passed:false,error:String(error).slice(0,1000)}); }
  console.log("COHORT_INTERACTIVE_ROW "+JSON.stringify(results.at(-1)));
}
async function waitText(locator, text) {
  await locator.filter({hasText:text}).waitFor({state:"visible",timeout:15000});
}
async function navigate(page, path) {
  const response = await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:25000});
  assert.equal(response?.status(),200,path+" must return HTTP 200");
  await page.locator("h1").first().waitFor({state:"visible"});
}
try {
  for (const [label,viewport] of [["mobile",{width:390,height:844}],["desktop",{width:1440,height:900}]]) {
    const context=await browser.newContext({viewport});
    const page=await context.newPage();
    await verify(label+": school-tax calculator and district finder",async()=>{
      await navigate(page,"/news/isd-tax-burdens");
      const section=page.locator("section[aria-labelledby='homeowner-calculator']");
      const result=section.locator("[aria-live='polite']");
      await waitText(result,"$1,943.34");
      await section.getByRole("radio",{name:"Certified school-taxable value after exemptions",exact:true}).check();
      await section.getByLabel("Certified school-taxable value ($)",{exact:true}).waitFor({state:"visible"});
      assert.equal(await section.getByLabel("Applicable school exemptions ($)",{exact:true}).count(),0);
      await waitText(result,"$1,943.34");
      await section.getByLabel("Certified school-taxable value ($)",{exact:true}).fill("100000");
      await waitText(result,"$925.40");
      await section.getByLabel("Certified school-taxable value ($)",{exact:true}).fill("");
      await section.getByRole("alert").waitFor({state:"visible"});
      assert.equal(await result.count(),0);
      await section.getByRole("radio",{name:"Appraised value before exemptions",exact:true}).check();
      await waitText(result,"$1,943.34");
      const finder=page.locator("[aria-labelledby='district-mcr-finder']");
      await finder.getByRole("searchbox").fill("043905");
      await waitText(finder.locator("[aria-live='polite']"),"1 matching districts");
      const row=finder.locator("tbody tr");
      assert.equal(await row.count(),1);
      assert.match(await row.innerText(),/043905/);
      assert.match(await row.innerText(),/0\.6110/);
      await finder.getByRole("searchbox").fill("ZZZ-NO-DISTRICT-RESULT");
      await waitText(finder.locator("[aria-live='polite']"),"0 matching districts");
      assert.equal(await row.count(),0);
      return "Both value bases, changed/empty inputs, exact district ID and empty result";
    });
    await verify(label+": factual and editorial hub navigation",async()=>{
      await navigate(page,"/texas-case/facts");
      assert.equal(await page.locator("main").count(),1);
      const facts=page.getByRole("link",{name:/^Facts and framework:/});
      const opinions=page.getByRole("link",{name:/^Separate editorial:/});
      assert.equal(await facts.count(),18);
      assert.equal(await opinions.count(),18);
      const factPaths=await facts.evaluateAll(links=>links.map(a=>new URL(a.href).pathname));
      const opinionPaths=await opinions.evaluateAll(links=>links.map(a=>new URL(a.href).pathname));
      assert.equal(new Set(factPaths).size,18);
      assert.equal(new Set(opinionPaths).size,18);
      assert.deepEqual(factPaths.map(p=>p.replace("/texas-case/facts/","")).sort(),opinionPaths.map(p=>p.replace("/texas-case/","")).sort());
      const expectedLeaf = new URL(factPaths[0], origin);
      assert.equal(expectedLeaf.origin, origin);
      assert.match(expectedLeaf.pathname, /^\/texas-case\/facts\/[^/]+$/);
      // Reader-ready navigation requires the exact clicked document and visible content,
      // not the window load event for every unrelated external resource.
      const pageErrors = [];
      let leafStatus = null;
      const onError = err => pageErrors.push(String(err).slice(0,300));
      const onResponse = response => {
        if (response.request().isNavigationRequest() && response.url() === expectedLeaf.href) {
          leafStatus = response.status();
        }
      };
      page.on("pageerror",onError);
      page.on("response",onResponse);
      try {
        await Promise.all([
          page.waitForURL(expectedLeaf.href,{waitUntil:"domcontentloaded",timeout:15000}),
          facts.first().click(),
        ]);
        assert.equal(page.url(),expectedLeaf.href);
        await page.getByRole("heading",{name:"Facts first",exact:true}).waitFor({state:"visible",timeout:15000});
        assert.equal(await page.locator("main").count(),1);
        assert.equal(leafStatus,200,"Factual leaf document must return HTTP 200");
        assert.deepEqual(pageErrors,[],"No new page errors during factual navigation");
      } catch (error) {
        console.error("COHORT_FACTUAL_NAVIGATION_FAILURE "+JSON.stringify({
          expected:expectedLeaf.href,actual:page.url().split(/[?#]/)[0],status:leafStatus,
          headings:await page.locator("h1").allTextContents(),
          pageErrors,error:String(error).slice(0,500),
        }));
        throw error;
      } finally {
        page.off("pageerror",onError);
        page.off("response",onResponse);
      }
      return "One main landmark; 18 unique one-to-one destinations; factual leaf navigation";
    });
    await context.close();
  }
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();
  await verify("mobile: representative address validation",async()=>{
    await navigate(page,"/find-representative");
    await page.getByLabel("Texas Street Address").fill("TX");
    await page.locator("form").getByRole("button",{name:/Find My/}).click();
    await waitText(page.getByRole("alert"),"Enter a full Texas street address");
    return "Short address rejected with useful validation";
  });
  await verify("mobile: public civic address district lookup",async()=>{
    // Public government building; never submit a reader's private address.
    await page.getByLabel("Texas Street Address").fill("1100 Congress Ave, Austin, TX 78701");
    const responsePromise=page.waitForResponse(r=>r.url()===origin+"/api/elections/district-lookup"&&r.request().method()==="POST",{timeout:40000});
    await page.locator("form").getByRole("button",{name:/Find My/}).click();
    const response=await responsePromise;
    const payload=await response.json();
    if (!response.ok()) {
      await page.getByRole("alert").waitFor({state:"visible"});
      throw Error("Live government lookup returned HTTP "+response.status()+"; visible fallback present; successful lookup not verified");
    }
    assert.equal(response.status(),200);
    assert.match(response.headers()["cache-control"]??"",/no-store/);
    assert.match(payload.matchedAddress,/AUSTIN/i);
    const offices=page.getByRole("region",{name:"Current officeholders"});
    await offices.waitFor({state:"visible"});
    const fields=[["congressional","U.S. House",38],["texasHouse","Texas House",150],["texasSenate","Texas Senate",31]];
    for(const [key,title,max] of fields) {
      const n=Number(payload.districts[key]);
      assert(Number.isInteger(n)&&n>=1&&n<=max,"Unexpected "+key+" number");
      await waitText(offices.getByRole("article"),title+" District "+n);
    }
    assert.equal(await offices.getByRole("link",{name:"Verify with official chamber"}).count(),3);
    return {districts:payload.districts,note:"Live response and rendering agree; independent boundary/officeholder accuracy not certified by this test"};
  });
  await context.close();
} finally { await browser.close(); }
await mkdir("artifacts",{recursive:true});
await writeFile("artifacts/indexed-cohort-interactive.json",JSON.stringify({checkedAt:new Date().toISOString(),testRevision:process.env.GITHUB_SHA,results},null,2)+"\n");
console.log("COHORT_INTERACTIVE_SUMMARY "+JSON.stringify({total:results.length,passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length}));
if(results.some(r=>!r.passed)||results.length!==6) process.exitCode=1;
