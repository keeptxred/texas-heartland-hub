import { expect, test } from "@playwright/test";

test("public border policy and spending trackers render current source-backed content on mobile", async ({ page }) => {
  for (const route of ["/policy/border-security", "/data/border-security"]) {
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status(), route).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://keeptxred.com" + route);
    await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute("content", /noindex/i);
    await expect(page.locator("body")).toContainText("2026-12-14", { timeout: 15000 }).catch(async () => {
      await expect(page.locator("body")).toContainText("December 14, 2026");
    });
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), route + " page overflow").toBeLessThanOrEqual(2);
    if (route.startsWith("/policy")) {
      await expect(page.getByRole("heading", { name: "SB 8: sheriff obligations and December 1 deadline" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "October 2026 border-sector comparison" })).toBeVisible();
      await expect(page.locator("#policy-context")).toContainText("89 FY2026 grants");
      await expect(page.locator("#policy-context a[href*='comptroller.texas.gov/economy/development/grants/sb8/awards.php']")).toBeVisible();
      const nav = page.getByRole("navigation", { name: "On this page" });
      for (const link of await nav.getByRole("link").all()) {
        expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      }
      await expect(page.locator('a[href="/data/border-security"]').first()).toBeVisible();
    } else {
      const cards = page.locator('[aria-label="Agency appropriations comparison"]');
      await expect(cards).toBeVisible();
      await expect(cards.getByRole("heading", { level: 3 })).toHaveCount(14);
      await expect(page.locator("#agency-funding table")).toBeHidden();
      await expect(page.locator('#agency-funding a[download]')).toBeVisible();
      await expect(page.locator('a[href="/policy/border-security"]').first()).toBeVisible();
      const dataset = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes => nodes.map(node => JSON.parse(node.textContent || "{}")).find(value => value["@type"] === "Dataset"));
      expect(dataset?.dateModified).toBe("2026-12-10");
      expect(dataset?.license?.url).toBe("https://keeptxred.com/data/border-security#dataset-use");
      await page.setViewportSize({ width: 1280, height: 900 });
      await expect(cards).toBeHidden();
      await expect(page.locator("#agency-funding table")).toBeVisible();
      await expect(page.locator("#agency-funding table tbody tr")).toHaveCount(13);
    }
  }
});
