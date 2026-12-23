import { expect, test } from "@playwright/test";

test("deployed Texas legal navigation and source links have 44px mobile touch targets", async ({ page }) => {
  await page.goto("/laws/topic/landlord-tenant-rentals-law", { waitUntil: "domcontentloaded" });
  const tocLinks = page.getByRole("navigation", { name: "On this page" }).getByRole("link");
  expect(await tocLinks.count()).toBe(7);
  for (let i = 0; i < await tocLinks.count(); i++) {
    const rect = await tocLinks.nth(i).boundingBox();
    expect(rect?.height, `law topic contents link ${i} target height`).toBeGreaterThanOrEqual(44);
  }
  // Breadcrumbs, official statutory references and related navigation are
  // clickable legal resources, not exempt tiny inline text.
  for (const label of ["Breadcrumb", "Related Texas law resources"]) {
    const links = page.getByRole("navigation", { name: label }).getByRole("link");
    expect(await links.count(), `${label} link count`).toBeGreaterThan(0);
    for (let i = 0; i < await links.count(); i++) {
      const rect = await links.nth(i).boundingBox();
      expect(rect?.height, `${label} link ${i} target height`).toBeGreaterThanOrEqual(44);
    }
  }
  const statuteSources = page.locator("#law-sources").getByRole("link");
  expect(await statuteSources.count()).toBeGreaterThan(0);
  for (let i = 0; i < await statuteSources.count(); i++) {
    const rect = await statuteSources.nth(i).boundingBox();
    expect(rect?.height, `official statute source link ${i} target height`).toBeGreaterThanOrEqual(44);
  }

  await page.goto("/laws/topics", { waitUntil: "domcontentloaded" });
  const directoryBreadcrumbs = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link");
  expect(await directoryBreadcrumbs.count()).toBe(2);
  for (let i = 0; i < await directoryBreadcrumbs.count(); i++) {
    const rect = await directoryBreadcrumbs.nth(i).boundingBox();
    expect(rect?.height, `directory breadcrumb ${i} target height`).toBeGreaterThanOrEqual(44);
  }
  const officialCodes = page.getByRole("link", { name: /Official Texas codes and statutes/ });
  expect((await officialCodes.boundingBox())?.height).toBeGreaterThanOrEqual(44);

  // The shared /guides/:slug template must preserve accessible legal guide
  // breadcrumbs and reciprocal links to its controlling authority framework.
  await page.goto("/guides/texas-child-support-guidelines-law", { waitUntil: "domcontentloaded" });
  for (const name of ["Breadcrumb", "Parent Texas law framework"]) {
    const links = page.getByRole("navigation", { name }).getByRole("link");
    expect(await links.count(), `supporting guide ${name} links`).toBeGreaterThan(0);
    for (let i = 0; i < await links.count(); i++) {
      expect((await links.nth(i).boundingBox())?.height, `supporting guide ${name} link ${i}`).toBeGreaterThanOrEqual(44);
    }
  }

  await page.goto("/laws", { waitUntil: "domcontentloaded" });
  const headlineLinks = page.getByRole("navigation", { name: "Latest headlines" }).getByRole("link");
  const checkHeadlineTargets = async (phase: string) => {
    // The server-rendered /news fallback can be replaced by the queried
    // headlines between separate count(), ElementHandle and boundingBox()
    // RPCs. Measure every accessible target in one synchronous DOM snapshot.
    const targets = await headlineLinks.evaluateAll((links) => links.map((link) => {
      const rect = link.getBoundingClientRect();
      const style = getComputedStyle(link);
      return { href: link.getAttribute("href"), connected: link.isConnected,
        width: rect.width, height: rect.height, display: style.display, visibility: style.visibility, tabIndex: (link as HTMLElement).tabIndex };
    }));
    expect(targets.length, `${phase} latest-headline link count`).toBeGreaterThan(0);
    for (const target of targets) {
      expect(target.href, `${phase} latest-headline href`).toMatch(/^\/news(?:\/[^/?#]+)?$/);
      expect(target.connected, `${phase} ${target.href} connected`).toBe(true);
      expect(target.display, `${phase} ${target.href} display`).not.toBe("none");
      expect(target.visibility, `${phase} ${target.href} visibility`).toBe("visible");
      expect(target.tabIndex, `${phase} ${target.href} keyboard focusability`).toBeGreaterThanOrEqual(0);
      expect(target.width, `${phase} ${target.href} width`).toBeGreaterThan(0);
      expect(target.height, `${phase} ${target.href} target height`).toBeGreaterThanOrEqual(44);
    }
    console.log(`latest-headline targets ${phase}: ${JSON.stringify(targets)}`);
  };
  await checkHeadlineTargets("DOM ready");
  await page.waitForLoadState("load");
  await checkHeadlineTargets("loaded");
  for (const name of [
    /Browse full Texas law-topic library/i,
    /Texas property tax law/i,
    /Official Texas statutes/i,
    /Official elections and ballot notices/i,
  ]) {
    const link = page.getByRole("navigation").getByRole("link", { name }).first();
    const rect = await link.boundingBox();
    expect(rect?.height, `law hub resource ${name} target height`).toBeGreaterThanOrEqual(44);
  }
  await checkHeadlineTargets("after law resource checks");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "mobile law hub horizontal overflow").toBeLessThanOrEqual(1);
});

test("indexable Texas laws pages still schedule both advertising providers in a real browser", async ({ page }) => {
  // Script injection proves continued eligibility/scheduling, not actual
  // impressions, consent acceptance, paid fill, or revenue.
  for (const route of ["/laws", "/laws/topics", "/laws/topic/landlord-tenant-rentals-law"]) {
    await page.goto(route, { waitUntil: "load" });
    await expect(page.locator('script[data-adsense-gated="true"]'), route + " AdSense bootstrap").toHaveCount(1, { timeout: 15000 });
    await expect(page.locator('script[data-infolinks-gated="true"]'), route + " Infolinks bootstrap").toHaveCount(1, { timeout: 15000 });
    const providers = await page.evaluate(() => ({
      adsense: document.querySelector<HTMLScriptElement>('script[data-adsense-gated="true"]')?.src ?? "",
      infolinks: document.querySelector<HTMLScriptElement>('script[data-infolinks-gated="true"]')?.src ?? "",
    }));
    expect(providers.adsense).toContain("pagead2.googlesyndication.com/pagead/js/adsbygoogle.js");
    expect(providers.infolinks).toBe("https://resources.infolinks.com/js/infolinks_main.js");
  }
});
