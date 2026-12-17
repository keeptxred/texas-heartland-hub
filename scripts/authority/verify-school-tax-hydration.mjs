import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.SCHOOL_TAX_BROWSER_ORIGIN;
assert.ok(origin, "SCHOOL_TAX_BROWSER_ORIGIN is required");
const target = new URL("/news/isd-tax-burdens", origin);
const browser = await chromium.launch({ headless: true });
try {
  for (const [name, viewport] of [
    ["mobile", { width: 390, height: 844 }],
    ["desktop", { width: 1440, height: 900 }],
  ]) {
    const context = await browser.newContext({ viewport, serviceWorkers: "block" });
    const page = await context.newPage();
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    let paused = 0;
    let firstPaused;
    const observedBlockedEntry = new Promise(resolve => { firstPaused = resolve; });
    try {
      await page.route("**/*", async (route) => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin !== target.origin) return route.abort();
        if (url.pathname.endsWith(".js")) {
          paused += 1;
          firstPaused(url.pathname);
          await gate;
        }
        return route.continue({ headers: { ...request.headers(), "x-forwarded-host": "keeptxred.com", "x-forwarded-proto": "https" } });
      });
      const response = await page.goto(target.href, { waitUntil: "commit" });
      assert.equal(response.status(), 200, name);
      assert.equal(page.url(), target.href, name + " must remain on the compiled loopback Worker");
      const section = page.getByRole("region", { name: "Estimate your school property-tax bill" });
      const taxable = section.getByRole("radio", { name: "Certified school-taxable value after exemptions", exact: true });
      const taxableAmount = section.getByLabel("Certified school-taxable value ($)", { exact: true });
      const result = section.locator("[aria-live=polite]");
      await result.filter({ hasText: "$1,943.34" }).waitFor({ state: "visible" });
      let timer;
      const ready = await Promise.race([observedBlockedEntry, new Promise(resolve => { timer = setTimeout(() => resolve(null), 10_000); })]);
      clearTimeout(timer);
      assert.ok(ready, name + " must delay an actual first-party client JS request");
      assert.equal(await taxable.isEnabled(), true, name + " baseline offers inactive inputs");
      await taxable.check();
      assert.equal(await taxable.evaluate((input) => input.checked), true, name + " browser accepted intent");
      assert.equal(await taxableAmount.count(), 0, name + " before hydration no React state update");
      release();
      await page.waitForLoadState("load");
      const menu = page.getByRole("button", { name: "Politics & Government", exact: true });
      if (await menu.count()) {
        await menu.click();
        assert.equal(await menu.getAttribute("aria-expanded"), "true", name + " actual app hydration");
      }
      assert.equal(await taxableAmount.count(), 0, name + " selection was not replayed after loading client JS");
      console.log("SCHOOL_TAX_HYDRATION_REPRO " + JSON.stringify({ name, paused, earlyNativeChecked: true, changedReactFields: false }));
    } finally {
      release();
      await context.close();
    }
  }
} finally {
  await browser.close();
}
