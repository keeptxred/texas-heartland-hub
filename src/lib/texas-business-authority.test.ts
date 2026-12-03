import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TEXAS_BUSINESS_PRIMARY_SOURCES, TEXAS_BUSINESS_SOURCE_REVIEWED_AT } from "../data/texas-business-authority";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("Texas business authority hub", () => {
  it("provides five distinct source groups and ten primary source links", () => {
    expect(TEXAS_BUSINESS_PRIMARY_SOURCES).toHaveLength(5);
    const urls = TEXAS_BUSINESS_PRIMARY_SOURCES.flatMap<string>((group) => group.sources.map((source) => source.url));
    expect(new Set(urls).size).toBe(10);
    expect(urls.every((url) => url.startsWith("https://"))).toBe(true);
    expect(TEXAS_BUSINESS_SOURCE_REVIEWED_AT).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("uses an editorial review date in both the hub and sitemap", () => {
    const view = read("../components/texas-business-view.tsx");
    expect(view).toContain("dateTime={TEXAS_BUSINESS_SOURCE_REVIEWED_AT}");
    expect(view).not.toContain("new Date().toLocaleDateString");
    expect(view).toContain("{!topic && (");
    expect(view).toContain("TEXAS_BUSINESS_PRIMARY_SOURCES.map");
    expect(read("../routes/sitemap-pages[.]xml.ts")).toContain('"/texas-business": toIsoDate(TEXAS_BUSINESS_SOURCE_REVIEWED_AT)');
  });

  it("preserves the root canonical and noindex topic variants", () => {
    const route = read("../routes/texas-business.tsx");
    expect(route).toContain('path: "/texas-business"');
    expect(route).toContain("noindex: Boolean(topic.trim())");
    expect(route).toContain("Texas Business, Regulation & Economic Policy");
  });
});
