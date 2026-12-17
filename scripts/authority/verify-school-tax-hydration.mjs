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
      const appraised = section.getByRole("radio", { name: "Appraised value before exemptions", exact: true });
      const appraisedAmount = section.getByLabel("Appraised value before exemptions ($)", { exact: true });
      const finder = page.locator("[aria-labelledby='district-mcr-finder']");
      const search = finder.getByRole("searchbox");
      assert.equal(await taxable.isEnabled(), false, name + " cannot silently discard a pre-hydration selection");
      assert.equal(await appraisedAmount.isEnabled(), false, name + " number field also waits for hydration");
      assert.equal(await search.isEnabled(), false, name + " district lookup also waits for hydration");
      assert.equal(await section.getByText(/Changing the calculator inputs requires JavaScript/).isVisible(), true);
      await taxable.evaluate(input => input.click());
      assert.equal(await taxable.evaluate(input => input.checked), false, name + " disabled control rejects early intent without misleading state");
      release();
      // The normal locator waits for the actual hydrated enabled state; no retries or sleeps.
      await taxable.check();
      await taxableAmount.waitFor({ state: "visible" });
      assert.equal(await section.getByLabel("Applicable school exemptions ($)", { exact: true }).count(), 0);
      await result.filter({ hasText: "$1,943.34" }).waitFor({ state: "visible" });
      await taxableAmount.fill("100000");
      await result.filter({ hasText: "$925.40" }).waitFor({ state: "visible" });
      await taxableAmount.fill("");
      await section.getByRole("alert").waitFor({ state: "visible" });
      await taxable.press("ArrowUp");
      await appraisedAmount.waitFor({ state: "visible" });
      assert.equal(await appraised.evaluate(input => input.checked && input === document.activeElement), true, name + " keyboard restores basis and focus");
      await result.filter({ hasText: "$1,943.34" }).waitFor({ state: "visible" });
      await search.fill("043905");
      await finder.locator("[aria-live=polite]").filter({ hasText: /^1 matching districts\./ }).waitFor();
      const row = finder.locator("tbody tr");
      assert.equal(await row.count(), 1);
      assert.match(await row.innerText(), /043905/);
      assert.match(await row.innerText(), /0\.6110/);
      await search.fill("ZZZ-NO-DISTRICT-RESULT");
      await finder.locator("[aria-live=polite]").filter({ hasText: /^0 matching districts\./ }).waitFor();
      assert.equal(await row.count(), 0);
      console.log("SCHOOL_TAX_HYDRATION_ACCEPT " + JSON.stringify({ name, paused, bothValueBases: true, keyboardFocus: true, districtFilter: true }));
    } finally {
      release();
      await context.close();
    }
  }
} finally {
  await browser.close();
}
