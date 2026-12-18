import assert from "node:assert/strict";

const slugs = [
  "south-texas-rio-grande-valley-political-history",
  "texas-political-geography-history",
  "texas-metro-regional-realignment-history",
  "texas-urban-suburban-rural-politics-history",
  "texas-democratic-party-history",
  "texas-republican-party-history",
  "voting-rights-history",
  "texas-election-history",
  "texas-redistricting-history",
  "texas-white-primary-history",
  "texas-women-suffrage-political-representation-history",
  "texas-constitutional-convention-1875",
  "constitution-of-1869-texas",
  "texas-reconstruction-government",
  "texas-mexican-american-political-organization-history",
];
const root = "https://keeptxred.com";
const publisherId = root + "/#organization";
const dataType = "application/ld+json";
const graphTypes = ["Article", "BreadcrumbList", "FAQPage"];
const sibling = "/texas-politics/texas-constitutional-history";

async function read(page, slug) {
  return page.evaluate(slug => {
    const canonical = [...document.querySelectorAll('head link[rel="canonical"]')].map(x => x.href);
    const relevant = [...document.scripts].flatMap(x => {
      try {
        const value = JSON.parse(x.textContent);
        if (!value || typeof value !== "object" || !value["@context"]) return [];
        return [{ id: x.id, type: x.getAttribute("type"), body: document.body.contains(x), value }];
      } catch {
        return x.type === "application/ld+json" ? [{ id: x.id, malformed: true }] : [];
      }
    });
    const scope = document.getElementById(slug + "-faq")?.closest("section");
    return {
      canonical, relevant,
      h1: [...document.querySelectorAll("h1")].map(x => x.textContent),
      faq: [...(scope?.querySelectorAll("h3 + p") ?? [])].map(p => [p.previousElementSibling.textContent, p.textContent]),
      sources: [...(document.getElementById(slug + "-sources")?.closest("section")?.querySelectorAll("li a") ?? [])].map(x => [x.textContent, x.getAttribute("href")]),
      robots: [...document.querySelectorAll('head meta[name="robots"]')].map(x => x.content),
      tracking: !!document.querySelector('noscript iframe[title="Google Tag Manager"]') || !!document.querySelector("noscript")?.textContent.includes("GTM-PFLVR74X"),
    };
  }, slug);
}

function inspect(facts, slug) {
  const canonical = root + "/texas-politics/" + slug;
  assert.deepEqual(facts.canonical, [canonical], slug + " canonical");
  assert.equal(facts.robots.length, 1, slug + " robots");
  assert.match(facts.robots[0], /^index,\s*follow\b/u);
  assert.ok(facts.tracking, slug + " unchanged tracking fallback");
  assert.equal(facts.relevant.filter(x => x.malformed).length, 0, slug + " malformed");
  assert.equal(facts.relevant.filter(x => x.value?.["@id"] === publisherId && x.type === dataType).length, 1, slug + " publisher");
  const owned = facts.relevant.filter(x => graphTypes.includes(x.value?.["@type"]));
  assert.deepEqual(owned.map(x => x.value["@type"]), graphTypes, slug + " exactly one Article/Breadcrumb/FAQ");
  assert.deepEqual(owned.map((x, i) => [x.id, x.type, x.body]), graphTypes.map((_, i) => [slug + "-owned-jsonld-" + i, dataType, true]), slug + " inert body owner");
  const [article, breadcrumb, faq] = owned.map(x => x.value);
  assert.equal(article.url, canonical);
  assert.deepEqual(facts.h1, [article.headline]);
  assert.ok(article.dateModified);
  assert.deepEqual(article.citation.map(x => [x.name, x.url]), facts.sources);
  assert.equal(breadcrumb.itemListElement.at(-1)?.item, canonical);
  assert.ok(facts.faq.length > 0);
  assert.deepEqual(faq.mainEntity.map(x => [x.name, x.acceptedAnswer.text]), facts.faq);
  return facts;
}

export async function verifyPoliticalHistoryHeads({ ssr, hydrated, origin }) {
  for (const slug of slugs) {
    const path = "/texas-politics/" + slug;
    assert.equal((await ssr.goto(origin + path, { waitUntil: "domcontentloaded" })).status(), 200);
    const raw = inspect(await read(ssr, slug), slug);
    assert.equal((await hydrated.goto(origin + path, { waitUntil: "load" })).status(), 200);
    await hydrated.getByRole("button", { name: "Open menu", exact: true }).click();
    await hydrated.getByRole("button", { name: "Close menu", exact: true }).waitFor();
    await hydrated.getByRole("button", { name: "Close menu", exact: true }).click();
    assert.deepEqual(inspect(await read(hydrated, slug), slug), raw, slug + " exact settled graph");
    assert.deepEqual(await hydrated.evaluate(() => [window.__headTestGtmFixture, window.__headTestAdsFixture]), [true, true], slug + " adversarial insertion fixtures executed");
    // Negative controls: a duplicate FAQ or MIME loss must be rejected by the
    // same checker. Mutations are to in-memory test evidence, not to the DOM.
    const duplicated = structuredClone(raw);
    duplicated.relevant.push(duplicated.relevant.find(x => x.value?.["@type"] === "FAQPage"));
    assert.throws(() => inspect(duplicated, slug), /exactly one Article/u);
    const wrongMime = structuredClone(raw);
    wrongMime.relevant.find(x => x.value?.["@type"] === "Article").type = null;
    assert.throws(() => inspect(wrongMime, slug), /inert body owner/u);
    await hydrated.evaluate(() => { window.__politicalHeadDocument = document.documentElement; });
    await hydrated.locator('footer a[href="/editorial-standards"]').first().click();
    await hydrated.waitForURL(origin + "/editorial-standards");
    // URL changes before the suspense boundary commits the destination DOM.
    await hydrated.getByRole("heading", { level: 1, name: "Editorial Standards", exact: true }).waitFor();
    assert.equal(await hydrated.evaluate(() => window.__politicalHeadDocument === document.documentElement), true);
    assert.equal(await hydrated.locator('script[id*="-owned-jsonld-"]').count(), 0);
    await hydrated.goBack();
    await hydrated.waitForURL(origin + path);
    await hydrated.locator('script[id="' + slug + '-owned-jsonld-0"]').waitFor({ state: "attached" });
    assert.deepEqual(inspect(await read(hydrated, slug), slug), raw, slug + " exact SPA back graph");
    console.log("Verified compiled inert regional political-history graph: " + path);
  }
  assert.equal((await ssr.goto(origin + sibling, { waitUntil: "domcontentloaded" })).status(), 200);
  const control = await read(ssr, "texas-constitutional-history");
  assert.deepEqual(control.relevant.filter(x => graphTypes.includes(x.value?.["@type"])).map(x => [x.value["@type"], x.type, x.body]), graphTypes.map(x => [x, dataType, false]), "shared-template sibling retains existing exact SSR ownership");
  console.log("Shared political-history sibling preserved; only the fifteen individually reproduced routes use route-owned graphs.");
}
