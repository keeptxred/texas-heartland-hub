import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { verifyPoliticalHistoryHeads } from "./verify-political-geography-head.mjs";

const origin = process.env.HEAD_TEST_ORIGIN || "http://127.0.0.1:4175";
const publisherId = "https://keeptxred.com/#organization";
const officialOrigin = "https://keeptxred.com";
const officePaths = ["/texas-government/land-commissioner", "/texas-government/comptroller"];
const legislatureHubPath = "/texas-legislature";
const sentinelPath = "/editorial-standards";
const fixtureOrigin = process.env.HEAD_TEST_FIXTURE_ORIGIN;
if (fixtureOrigin) assert.equal(fixtureOrigin, "http://127.0.0.1:4176");
const fixtureHealth = async () => {
  const response = await fetch(fixtureOrigin + "/__fixture-health", { signal: AbortSignal.timeout(3000) });
  assert.equal(response.status, 200, "authority fixture health");
  const facts = await response.json();
  assert.equal(facts.unexpected, 0, "no unexpected server-side PostgREST fixture traffic");
  return facts.landCalls;
};
const startingLandCalls = fixtureOrigin ? await fixtureHealth() : 0;
const browser = await chromium.launch({ headless: true });
const newContext = async javascript => {
  const context = await browser.newContext({
    javaScriptEnabled: javascript,
    viewport: { width: 390, height: 844 },
  });
  // Model the production proxy on loopback only. Without these trusted-edge
  // values, canonical middleware sends the browser to production instead of the fixture.
  await context.route("**/*", route => {
    const requestUrl = new URL(route.request().url());
    if (requestUrl.origin === "https://www.googletagmanager.com" && requestUrl.pathname === "/gtm.js") {
      // Keep the production bootstrap active and emulate its early child insertion.
      // No analytics, advertising, or fixture traffic leaves the isolated browser.
      return route.fulfill({
        contentType: "text/javascript",
        body: "(() => { window.__headTestGtmFixture = true; const marker = document.createElement('script'); marker.src = 'https://www.googletagmanager.com/gtag/js?id=synthetic-head-test'; marker.async = true; marker.dataset.headTestSentinel = 'gtm-child'; document.head.insertBefore(marker, document.head.querySelector('script')); const adChild = document.createElement('script'); adChild.src = 'https://pagead2.googlesyndication.com/pagead/managed/js/adsense/synthetic-head-test.js'; adChild.setAttribute('fetchpriority', 'high'); adChild.dataset.headTestSentinel = 'ads-child'; document.head.insertBefore(adChild, document.head.querySelector('script')); })();",
      });
    }
    if (requestUrl.origin === "https://www.googletagmanager.com" && requestUrl.pathname === "/gtag/js") {
      return route.fulfill({ contentType: "text/javascript", body: "" });
    }
    if (requestUrl.origin === "https://pagead2.googlesyndication.com" &&
      requestUrl.pathname === "/pagead/managed/js/adsense/synthetic-head-test.js") {
      return route.fulfill({ contentType: "text/javascript", body: "window.__headTestAdsFixture = true;" });
    }
    if (requestUrl.origin !== origin) return route.abort();
    return route.continue({
      headers: {
        ...route.request().headers(),
        "x-forwarded-host": "keeptxred.com",
        "x-forwarded-proto": "https",
      },
    });
  });
  return context;
};
const getHead = page => page.evaluate(() => ({
  schemas: [...document.querySelectorAll('script[type="application/ld+json"]')]
    .map(node => {
      try { return JSON.parse(node.textContent); }
      catch { return { invalidDataScript: true, isAdBootstrap: node.textContent.includes("window.navigator") }; }
    }),
  ownedType: [...document.querySelectorAll('body script[id="site-organization-jsonld"], body script[id="government-entity-jsonld"], body script[id="legislature-hub-jsonld"]')]
    .map(node => node.type),
  executableOfficeData: [...document.scripts].filter(node =>
    node.type !== "application/ld+json" && node.textContent.includes('"@type":"GovernmentOrganization"') &&
    node.textContent.trimStart().startsWith("{")).length,
  canonical: [...document.head.querySelectorAll('link[rel="canonical"]')].map(el => el.href),
  robots: [...document.head.querySelectorAll('meta[name="robots"]')].map(el => el.content),
  viewport: [...document.head.querySelectorAll('meta[name="viewport"]')].map(el => el.content),
  verification: [...document.head.querySelectorAll('meta[name="google-site-verification"]')].map(el => el.content),
  trackingFallback: !!document.querySelector('noscript iframe[title="Google Tag Manager"]') ||
    document.querySelector("noscript")?.textContent.includes("GTM-PFLVR74X"),
}));
const check = (facts, path, phase) => {
  const label = phase + " " + path;
  const legislatureHub = path === legislatureHubPath;
  assert.deepEqual(facts.ownedType, ["application/ld+json", ...(path === sentinelPath ? [] : ["application/ld+json"])],
    label + " both data owners must keep their inert type and client cleanup");
  console.log(label, JSON.stringify({
    publisher: facts.schemas.filter(value => value["@id"] === publisherId).length,
    graphCount: facts.schemas.filter(value => Array.isArray(value["@graph"])).length,
    invalidDataScripts: facts.schemas.filter(value => value.invalidDataScript),
    executableOfficeData: facts.executableOfficeData,
  }));
  assert.equal(facts.schemas.filter(value => value.invalidDataScript).length, 0, label + " invalid data script");
  assert.equal(facts.executableOfficeData, 0, label + " office data must never become executable");
  const publisher = facts.schemas.filter(value => value["@id"] === publisherId);
  assert.equal(publisher.length, 1, label + " must preserve one publisher entity");
  assert.ok(publisher[0]["@type"].includes("NewsMediaOrganization"), label);
  const graphCount = path === sentinelPath ? 0 : 1;
  const graphs = facts.schemas.filter(value => Array.isArray(value["@graph"]));
  assert.equal(graphs.length, graphCount, label + " route graph count");
  assert.equal(facts.schemas.length, 1 + graphCount, label + " unexpected data script count");
  if (graphCount) {
    const nodeId = officialOrigin + path;
    const graph = graphs[0]["@graph"];
    assert.equal(graph.filter(node => node["@id"] === nodeId + "#webpage").length, 1, label);
    if (legislatureHub) {
      assert.deepEqual(graph.map(node => node["@type"]), ["CollectionPage", "BreadcrumbList"], label);
    } else {
      assert.equal(graph.filter(node => node["@id"] === nodeId + "#entity").length, 1, label);
      assert.equal(graph.filter(node => node["@type"] === "FAQPage").length, 1, label);
    }
  }
  assert.deepEqual(facts.canonical, [officialOrigin + path], label + " canonical");
  assert.equal(facts.robots.length, 1, label + " robots");
  assert.match(facts.robots[0], /^index,follow\b/, label);
  assert.deepEqual(facts.viewport, ["width=device-width, initial-scale=1"], label + " viewport");
  assert.equal(facts.verification.length, 1, label + " untouched verification marker");
  assert.ok(facts.trackingFallback, label + " untouched tracking fallback");
};
try {
  const raw = await newContext(false);
  const client = await newContext(true);
  const ssr = await raw.newPage();
  const hydrated = await client.newPage();
  hydrated.on("pageerror", error => console.error("Browser page error:", error.message));
  hydrated.on("console", message => {
    if (message.type() === "error") console.error("Browser console error:", message.text());
  });
  for (const path of [...officePaths, legislatureHubPath, sentinelPath]) {
    assert.equal((await ssr.goto(origin + path, { waitUntil: "domcontentloaded" })).status(), 200);
    assert.equal(ssr.url(), origin + path, "SSR must stay on the candidate's loopback server");
    assert.equal(await ssr.locator('body script[id="site-organization-jsonld"][type="application/ld+json"]').count(), 1,
      "SSR must render the candidate's one explicit organization script");
    const ssrHead = await getHead(ssr);
    check(ssrHead, path, "SSR");
    if (fixtureOrigin && path === officePaths[0]) {
      assert.equal(await ssr.locator("main").getByRole("heading", { level: 1, name: "Texas General Land Office", exact: true }).isVisible(), true, "Land Commissioner SSR visible main");
      assert.ok(await fixtureHealth() > startingLandCalls, "real compiled Land Commissioner SSR used the exact optional loopback RPC");
      console.log("Verified Land Commissioner SSR main, metadata, and loopback RPC canary");
    }
    assert.equal((await hydrated.goto(origin + path, { waitUntil: "load" })).status(), 200);
    assert.equal(hydrated.url(), origin + path, "Hydration must stay on the candidate's loopback server");
    const openMenu = hydrated.getByRole("button", { name: "Open menu", exact: true });
    const closeMenu = hydrated.getByRole("button", { name: "Close menu", exact: true });
    // An SSR button can be visible before the application attaches event handlers.
    // Require a genuine client response, with one bounded retry for early input.
    await openMenu.click();
    try {
      await closeMenu.waitFor({ timeout: 5_000 });
    } catch (error) {
      if (!(await openMenu.isVisible())) throw error;
      await openMenu.click();
      await closeMenu.waitFor({ timeout: 15_000 });
    }
    await closeMenu.click();
    await openMenu.waitFor();
    assert.equal(await hydrated.evaluate(() => window.__headTestGtmFixture === true), true,
      path + " must exercise the enabled instrumentation path");
    assert.equal(await hydrated.evaluate(() => window.__headTestAdsFixture === true), true,
      path + " must exercise the observed implicitly async injected script");
    const clientHead = await getHead(hydrated);
    check(clientHead, path, "hydrated Chromium");
    assert.deepEqual(clientHead, ssrHead, path + " head should not mutate across hydration");
    if (path === sentinelPath) continue;
    // The footer uses TanStack Link. A retained DOM node proves this is client
    // navigation rather than a fresh request that would hide a cleanup defect.
    await hydrated.evaluate(() => { window.__headTestDocument = document.documentElement; });
    await hydrated.locator('footer a[href="/editorial-standards"]').first().click();
    await hydrated.waitForURL(origin + sentinelPath);
    await hydrated.getByRole("heading", { level: 1, name: "Editorial Standards", exact: true }).waitFor();
    assert.equal(await hydrated.evaluate(() => window.__headTestDocument === document.documentElement), true);
    check(await getHead(hydrated), sentinelPath, "client navigation");
    await hydrated.goBack();
    await hydrated.waitForURL(origin + path);
    await hydrated.getByRole("heading", {
      level: 1,
      name: path === legislatureHubPath ? "Texas Legislature" : path.endsWith("/comptroller") ? "Texas Comptroller of Public Accounts" : "Texas General Land Office",
      exact: true,
    }).waitFor();
    check(await getHead(hydrated), path, "client history");
    assert.equal(await hydrated.evaluate(() => window.__headTestDocument === document.documentElement), true);
  }
  const taxPath = "/issues/texas-property-tax-relief";
  const taxFacts = async page => {
    const facts = await page.evaluate(() => ({
      sections: Array.from(document.querySelectorAll("main h2"), el => el.textContent.trim()),
      sources: document.querySelectorAll('main a[href*="HB00009F.HTM"]').length,
      handoff: document.querySelectorAll('main a[href="https://texasdefined.com/learn/property-taxes"]').length,
      review: [...document.querySelectorAll("main time")].map(x => x.dateTime),
      owned: [...document.querySelectorAll('body script[id^="property-policy-"]')].map(x => [x.id, x.type]),
      executable: [...document.scripts].filter(x => x.type !== "application/ld+json" && x.textContent.trimStart().startsWith("{") && x.textContent.includes('"@context"')).length,
    }));
    for (const name of ["Proposition 9 changed a business property tax base, not the rate", "KTR covers policy; TexasDefined covers homeowner tasks", "The bill starts with an appraisal but ends with several taxing units"]) {
      assert.equal(facts.sections.filter(x => x === name).length, 1, name);
    }
    assert.equal(facts.sources, 1, "one exact official HB 9 link");
    assert.equal(facts.handoff, 1, "preserve TexasDefined handoff");
    assert.ok(facts.review.includes("2026-12-17"));
    assert.deepEqual(facts.owned, [["property-policy-article-jsonld", "application/ld+json"], ["property-policy-breadcrumb-jsonld", "application/ld+json"]]);
    assert.equal(facts.executable, 0);
    const head = await getHead(page);
    assert.deepEqual(head.canonical, [officialOrigin + taxPath]);
    assert.equal(head.schemas.filter(x => x["@id"] === publisherId).length, 1);
    assert.deepEqual(head.schemas.filter(x => x["@id"] !== publisherId).map(x => x["@type"]), ["Article", "BreadcrumbList"]);
    return facts;
  };
  assert.equal((await ssr.goto(origin + taxPath, {waitUntil: "domcontentloaded"})).status(), 200);
  const rawTax = await taxFacts(ssr);
  assert.equal((await hydrated.goto(origin + taxPath, {waitUntil: "load"})).status(), 200);
  await hydrated.getByRole("button", {name: "Open menu", exact: true}).click();
  await hydrated.getByRole("button", {name: "Close menu", exact: true}).waitFor();
  assert.deepEqual(await taxFacts(hydrated), rawTax, "property SSR and hydrated guide remain identical");
  console.log("Property-tax policy SSR and settled Chromium retain identical single sections and sources.");
  for (const [path, title, expectedOwners, expectedTypes] of [
    ["/texas-economy", "Texas Economy & Small Business", ["economy-hub-jsonld"], ["CollectionPage", "BreadcrumbList"]],
    ["/data", "Texas Data Center", ["data-collection-jsonld", "data-item-list-jsonld"], ["CollectionPage", "ItemList"]],
    ["/texas-government", "Texas Government: Offices, Leaders, Powers and Elections", ["government-hub-jsonld"], ["CollectionPage", "ItemList", "BreadcrumbList"]],
    ["/glossary", "Texas Political Glossary", ["glossary-termset-jsonld"], ["DefinedTermSet"]],
    ["/houston", "Houston News, Government & Public Records", ["houston-collection-jsonld", "houston-breadcrumb-jsonld"], ["CollectionPage", "BreadcrumbList"]],
    ["/find-representative", "FIND YOUR DISTRICTS", [], []],
    ["/authors", "Editorial Bylines & Desks", [], []],
    ["/contact-legislators", "CONTACT YOUR LEGISLATORS", ["contact-legislators-jsonld"], ["WebPage"]],
    ["/texas-government/reference/texas-precinct-chairs-county-parties", "Texas Precinct Chairs and County Parties Explained: What They Do and How They’re Chosen", ["precinct-chair-article-jsonld", "precinct-chair-faq-jsonld", "precinct-chair-breadcrumb-jsonld"], ["Article", "FAQPage", "BreadcrumbList"]],
    ["/policy", "Texas Policy Trackers", ["policy-hub-collection-jsonld", "policy-hub-list-jsonld"], ["CollectionPage", "ItemList"]],
    ["/representatives", /TEXAS\s*REPRESENTATIVES/i, ["representative-directory-jsonld"], ["CollectionPage"]],
    ["/texas-government/reference/texas-lobbying-2026", "Texas Lobbyists in 2026: Clients, Disclosures, Compensation and Spending", ["lobbying-disclosure-article-jsonld","lobbying-disclosure-faq-jsonld","lobbying-disclosure-breadcrumb-jsonld"], ["Article","FAQPage","BreadcrumbList"]],
    ["/texas-government/reference/texas-campaign-finance-2026", "Texas Campaign Finance 2026: How to Find Who Is Funding Candidates and PACs", ["campaign-finance-disclosure-article-jsonld","campaign-finance-disclosure-faq-jsonld","campaign-finance-disclosure-breadcrumb-jsonld"], ["Article","FAQPage","BreadcrumbList"]],
    ["/policy/border-security", "Texas Border Security Policy Tracker", ["border-policy-article-jsonld", "border-policy-breadcrumb-jsonld"], ["Article", "BreadcrumbList"]],
    ["/data/border-security", "Texas Border Security Spending & Accountability Tracker", ["border-spending-article-jsonld", "border-spending-source-collection-jsonld", "border-spending-dataset-jsonld", "border-spending-breadcrumb-jsonld"], ["Article", "CollectionPage", "Dataset", "BreadcrumbList"]],
  ]) {
    async function hubFacts(page) {
      const ids = await page.evaluate(() => ({
        owners: [...document.querySelectorAll('body script[id="economy-hub-jsonld"], body script[id^="data-"][id$="-jsonld"], body script[id="government-hub-jsonld"], body script[id="glossary-termset-jsonld"], body script[id="houston-collection-jsonld"], body script[id="houston-breadcrumb-jsonld"], body script[id="contact-legislators-jsonld"], body script[id^="precinct-chair-"][id$="-jsonld"], body script[id^="lobbying-disclosure-"][id$="-jsonld"], body script[id^="campaign-finance-disclosure-"][id$="-jsonld"], body script[id^="border-policy-"][id$="-jsonld"], body script[id^="border-spending-"][id$="-jsonld"], body script[id="representative-directory-jsonld"], body script[id^="policy-hub-"][id$="-jsonld"]')].map(x => [x.id, x.type]),
        executable: [...document.scripts].filter(x => x.type !== "application/ld+json" && x.textContent.trimStart().startsWith("{") && x.textContent.includes('"@context"')).length,
      }));
      assert.deepEqual(ids.owners, expectedOwners.map(id => [id, "application/ld+json"]), path);
      assert.equal(ids.executable, 0, path);
      const head = await getHead(page);
      assert.deepEqual(head.canonical, [officialOrigin + path]);
      assert.equal(head.schemas.filter(x => x["@id"] === publisherId).length, 1);
      const types = head.schemas.filter(x => x["@id"] !== publisherId).flatMap(x => x["@graph"]?.map(y => y["@type"]) ?? [x["@type"]]);
      assert.deepEqual(types, expectedTypes, path);
      if (path.endsWith("/border-security")) {
        assert.equal(head.schemas.find(x => x["@type"] === "Article")?.dateModified, "2026-12-14", path);
        if (path.startsWith("/data/")) {
          assert.ok(head.schemas.find(x => x["@type"] === "Dataset")?.license, path + " dataset license");
        }
      }
      assert.match(head.robots[0], /^index,\s*follow\b/);
      assert.ok(head.trackingFallback);
      return [head, ids];
    }
    assert.equal((await ssr.goto(origin + path, {waitUntil: "domcontentloaded"})).status(), 200);
    const rawHub = await hubFacts(ssr);
    async function disclosureFacts(page) {
      if (path.endsWith("/texas-lobbying-2026") || path.endsWith("/texas-campaign-finance-2026")) {
        assert.equal(page.url(), origin + path, "disclosure content must come from the intended route");
      }
      if (path.endsWith("/texas-lobbying-2026")) {
        assert.match(await page.locator("main").innerText(), /hypothetical \$23,000 falls in LOBBCOMP02.*same amount falls in LOBBCOMP01/s);
        assert.equal(await page.getByRole("link", {name:"TEC 2026 code table", exact:true}).getAttribute("href"),
          "https://www.ethics.texas.gov/wp-content/uploads/2025/07/HowToImportClientsAndAssistants.pdf#page=13");
        assert.equal(await page.getByRole("link", {name:"TEC 2027 renewal code table", exact:true}).getAttribute("href"),
          "https://www.ethics.texas.gov/wp-content/uploads/2026/11/LobbyRegistration-2027.pdf#page=1");
      }
      if (path.endsWith("/texas-campaign-finance-2026")) {
        assert.match(await page.locator("main").innerText(), /November 11, 2021 – Present.*does not establish that it was not filed/s);
        assert.equal(await page.getByRole("link", {name:"Travis County Clerk’s campaign-finance page", exact:true}).getAttribute("href"),
          "https://votetravis.gov/candidates-office-holders/campaign-finance/");
      }
    }
    await disclosureFacts(ssr);
    if (path === "/policy") {
      const rawSearch = ssr.getByRole("searchbox", { name: /Find a policy tracker/i });
      assert.equal(await rawSearch.isEnabled(), false, "SSR must not accept search input without wired handlers");
      assert.equal(await rawSearch.getAttribute("aria-describedby"), "policy-search-startup");
      assert.equal(await ssr.getByText("Search is available when JavaScript loads. Browse all policy trackers below.").isVisible(), true);
      assert.equal(await ssr.getByText(/^Showing (\d+) of \1 trackers$/).isVisible(), true);
    }
    if (path.endsWith("/texas-lobbying-2026") || path.endsWith("/texas-campaign-finance-2026")) {
      await assert.rejects(() => disclosureFacts(hydrated), /disclosure content must come from the intended route/);
    }
    assert.equal((await hydrated.goto(origin + path, {waitUntil: "load"})).status(), 200);
    if (path === "/find-representative") {
      // The form unlocks only after its client handlers mount. Exercise that
      // exact readiness boundary without sending an address upstream.
      const field = hydrated.getByRole("textbox", {name: "Texas Street Address", exact: true});
      await field.fill("5300 Caroline St, Houston, TX 77004");
      assert.equal(await field.inputValue(), "5300 Caroline St, Houston, TX 77004");
      assert.equal(await hydrated.getByRole("button", {name: /Find My Representatives/}).isEnabled(), true);
    } else {
      await hydrated.getByRole("button", {name: "Open menu", exact: true}).click();
      await hydrated.getByRole("button", {name: "Close menu", exact: true}).waitFor();
      await hydrated.getByRole("button", {name: "Close menu", exact: true}).click();
    }
    assert.deepEqual(await hubFacts(hydrated), rawHub, path + " preserves exact SSR graph through hydration");
    await disclosureFacts(hydrated);
    if (path === "/policy") {
      const section = hydrated.getByRole("region", { name: "Worked example: authorization, purchase and holdings are different" });
      assert.match(await section.innerText(), /\$10 million.*\$5 million.*50%/s);
      assert.equal(await section.getByRole("link", {name: "enrolled SB 21"}).getAttribute("href"),
        "https://capitol.texas.gov/tlodocs/89R/billtext/html/SB00021F.HTM");
      const search = hydrated.getByRole("searchbox", {name: /Find a policy tracker/i});
      await search.fill("bitcoin reserve");
      assert.equal(await search.getAttribute("aria-describedby"), null, "no stale startup message after hydration");
      await hydrated.getByText(/^Showing 1 of \d+ trackers$/).waitFor();
      await hydrated.getByRole("button", {name: "Clear", exact: true}).click();
      await hydrated.getByText(/^Showing \d+ of \d+ trackers$/).waitFor();
      assert.deepEqual(await hubFacts(hydrated), rawHub, path + " filters cards without changing Collection or ItemList ownership");
    }
    if (path === "/representatives") {
      const profile = "/representatives/david-cook";
      const assertMainLandmark = async page => {
        assert.equal(await page.getByRole("main").count(), 1, "page has one exposed main landmark");
        assert.equal(await page.locator("main#main-content").count(), 1, "site shell owns the main landmark");
        assert.equal(await page.locator("main main, main [role=main]").count(), 0, "no nested main landmarks");
        assert.equal(await page.locator("main h1").count(), 1, "profile heading remains inside main");
        assert.equal(await page.getByRole("link", {name: "Skip to main content", exact: true}).getAttribute("href"), "#main-content");
      };
      const assertProfile = async (page, candidate = profile) => {
        await assertMainLandmark(page);
        const state = await getHead(page);
        assert.deepEqual(state.canonical, [officialOrigin + candidate], "detail retains its own canonical");
        assert.equal(state.schemas.filter(x => x["@id"] === publisherId).length, 1);
        assert.equal(state.schemas.some(x => x["@type"] === "CollectionPage" && x.url === officialOrigin + path), false,
          "the directory schema must not be inherited by the detail profile");
        assert.equal(await page.locator("#representative-directory-jsonld").count(), 0);
      };
      await assertMainLandmark(ssr);
      await assertMainLandmark(hydrated);
      for (const slug of ["david-cook", "molly-cook", "dustin-burrows", "al-green", "ted-cruz"]) {
        const candidate = "/representatives/" + slug;
        assert.equal((await ssr.goto(origin + candidate, {waitUntil: "domcontentloaded"})).status(), 200);
        await assertProfile(ssr, candidate);
        assert.equal((await getHead(ssr)).schemas.some(x => x["@graph"]?.some(y => y["@id"] === officialOrigin + candidate + "#person")), true,
          candidate + " keeps its own raw Person graph");
        const official = ssr.getByRole("link", {name: "Official office website", exact: true});
        const officialHref = await official.getAttribute("href");
        const expectedDistrict = slug === "ted-cruz" ? null : slug === "al-green" ? "https://www.house.gov/representatives/find-your-representative" : "https://wrm.capitol.texas.gov/";
        const assertDistrict = async page => {
          const links = page.getByRole("link", {name: /^(?:View )?official district information/i});
          if (!expectedDistrict) return assert.equal(await links.count(), 0);
          assert.ok(await links.count() > 0);
          assert.deepEqual(await links.evaluateAll(nodes => [...new Set(nodes.map(node => node.getAttribute("href")))]), [expectedDistrict]);
        };
        await assertDistrict(ssr);
        const stateRefs = {"david-cook":"/districts/texas-senate-22","molly-cook":"/districts/texas-senate-15","dustin-burrows":"/districts/texas-house-83"};
        const assertDistrictReference = async page => {
          const link = page.getByRole("link", {name:"Read the district reference →", exact:true});
          if (!stateRefs[slug]) return assert.equal(await link.count(), 0);
          assert.equal(await link.getAttribute("href"), stateRefs[slug]);
        };
        await assertDistrictReference(ssr);
        assert.match(officialHref, /^https:\/\//, candidate + " preserves its official office link");
        const keyboardPage = await client.newPage();
        try {
          assert.equal((await keyboardPage.goto(origin + candidate, {waitUntil: "load"})).status(), 200);
          const skip = keyboardPage.getByRole("link", {name: "Skip to main content", exact: true});
          await keyboardPage.keyboard.press("Tab");
          assert.equal(await skip.evaluate(node => node === document.activeElement), true, candidate + " first tab is the skip link");
          await keyboardPage.keyboard.press("Enter");
          assert.equal(await keyboardPage.locator("main#main-content").evaluate(node => node === document.activeElement), true,
            candidate + " keyboard skip moves actual focus to the one main landmark");
          await keyboardPage.keyboard.press("Tab");
          assert.equal(await keyboardPage.locator("main#main-content").evaluate(node => node.contains(document.activeElement) && node !== document.activeElement), true,
            candidate + " the next focus target is inside main");
          await assertProfile(keyboardPage, candidate);
          await assertDistrict(keyboardPage);
          await assertDistrictReference(keyboardPage);
          assert.equal(await keyboardPage.getByRole("link", {name: "Official office website", exact: true}).getAttribute("href"), officialHref);
        } finally { await keyboardPage.close(); }
        console.log("Representative main/skip/keyboard settled: " + candidate);
      }
      const search = hydrated.getByRole("searchbox", { name: "Search by name, office or district" });
      await search.fill("David Cook");
      await hydrated.getByText(/^1 current officeholders match/).waitFor();
      const source = hydrated.getByRole("region", {name: "Worked example: verify the chamber, district and date"});
      const sourceText = await source.innerText();
      assert.match(sourceText, /December 7, 2026.*official Senate member page identifies Senate District 22.*House biography for District 96/s);
      assert.doesNotMatch(sourceText, /Senate District 9\b/);
      assert.equal(await source.getByRole("link", {name: "official Senate member page identifies Senate District 22"}).getAttribute("href"),
        "https://senate.texas.gov/member.php?d=22");
      assert.match(await hydrated.locator("#representative-results").innerText(), /David Cook.*Senate District 22/is);
      assert.equal(await source.getByRole("link", {name: "Texas Senate’s recorded oath of office"}).getAttribute("href"),
        "https://www.senate.texas.gov/videoplayer.php?lang=en&vid=22910");
      await hydrated.locator("#representative-results").getByRole("link", {name: /View authority profile/}).click();
      await hydrated.waitForURL(origin + profile);
      await hydrated.getByRole("heading", {level: 1, name: /David Cook/i}).waitFor();
      await assertProfile(hydrated);
      await hydrated.goBack();
      await hydrated.getByRole("heading", {level: 1, name: title, exact: true}).waitFor();
      assert.deepEqual(await hubFacts(hydrated), rawHub, "directory graph restores after profile/back");
      await assertMainLandmark(hydrated);
    }
    await hydrated.evaluate(() => { window.__hubTestDocument = document.documentElement; });
    await hydrated.locator('footer a[href="/editorial-standards"]').first().click();
    await hydrated.waitForURL(origin + sentinelPath);
    await hydrated.getByRole("heading", {level: 1, name: "Editorial Standards", exact: true}).waitFor();
    check(await getHead(hydrated), sentinelPath, "hub away");
    assert.equal(await hydrated.evaluate(() => window.__hubTestDocument === document.documentElement), true);
    assert.equal(await hydrated.locator('body script[id="economy-hub-jsonld"], body script[id^="data-"][id$="-jsonld"], body script[id="government-hub-jsonld"], body script[id="glossary-termset-jsonld"], body script[id="houston-collection-jsonld"], body script[id="houston-breadcrumb-jsonld"], body script[id="contact-legislators-jsonld"], body script[id^="precinct-chair-"][id$="-jsonld"], body script[id^="lobbying-disclosure-"][id$="-jsonld"], body script[id^="campaign-finance-disclosure-"][id$="-jsonld"], body script[id^="border-policy-"][id$="-jsonld"], body script[id^="border-spending-"][id$="-jsonld"], body script[id="representative-directory-jsonld"], body script[id^="policy-hub-"][id$="-jsonld"]').count(), 0);
    await hydrated.goBack();
    await hydrated.getByRole("heading", {level: 1, name: title, exact: true}).waitFor();
    assert.deepEqual(await hubFacts(hydrated), rawHub, path + " restores exact graph after SPA back");
    console.log("Settled owned collection schema: " + path);
  }
  await verifyPoliticalHistoryHeads({ ssr, hydrated, origin });
  console.log("Publisher entity, office and Legislature graphs, and unrelated head tags passed SSR, hydration and client navigation.");
  if (fixtureOrigin) await fixtureHealth();
} finally {
  await browser.close();
}
