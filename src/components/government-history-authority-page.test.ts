import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { getGovernmentHistoryRelatedLinks, GovernmentHistoryAuthorityPage } from "./government-history-authority-page";
import { GOVERNMENT_HISTORY_AUTHORITY_PAGES } from "@/data/texas-government-history-authority";
import { TEXAS_LOCAL_GOVERNMENT_AUTHORITY_PAGES } from "@/data/texas-local-government-authority";
import { TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES } from "@/data/texas-municipal-government-authority";
import {
  TEXAS_COUNTY_GOVERNMENT_HISTORY,
  TEXAS_COUNTY_SHERIFF_HISTORY,
  TEXAS_JP_CONSTABLE_HISTORY,
} from "@/data/texas-local-government-authority";
import { TEXAS_MUNICIPAL_GOVERNMENT_HISTORY } from "@/data/texas-municipal-government-authority";

const POLICING_HREF = "/news/texas-policing-agencies-compared";

describe("government history policing relationships", () => {
  it.each([
    TEXAS_COUNTY_GOVERNMENT_HISTORY,
    TEXAS_COUNTY_SHERIFF_HISTORY,
    TEXAS_JP_CONSTABLE_HISTORY,
    TEXAS_MUNICIPAL_GOVERNMENT_HISTORY,
  ])("adds the policing comparison to $slug", (page) => {
    expect(getGovernmentHistoryRelatedLinks(page).map((link) => link.href)).toContain(POLICING_HREF);
  });
});

describe("shared government-history landmark ownership", () => {
  const stateSlugs = new Set(["texas-government-history", "texas-legislature-history", "governor-history", "lieutenant-governor-history", "speaker-of-the-house-history"]);
  const pages = [
    ...GOVERNMENT_HISTORY_AUTHORITY_PAGES.filter(p=>stateSlugs.has(p.slug)),
    ...TEXAS_LOCAL_GOVERNMENT_AUTHORITY_PAGES,
    ...TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES,
  ];
  it("uses the root main and skip target rather than creating nested landmarks", () => {
    const root=readFileSync(new URL("../routes/__root.tsx",import.meta.url),"utf8");
    expect(root.match(/<main\b/g)).toHaveLength(1);
    expect(root).toContain('<main id="main-content" tabIndex={-1}');
    expect(root).toContain('<a href="#main-content"');
    expect(pages).toHaveLength(21);
    expect(new Set(pages.map(p=>p.slug)).size).toBe(21);
    expect(new Set(pages.map(p=>p.seoTitle)).size).toBe(21);
    expect(new Set(pages.map(p=>p.description)).size).toBe(21);
    for(const page of pages){
      expect(page.seoTitle.length,page.slug).toBeLessThanOrEqual(60);
      expect(page.description.length,page.slug).toBeLessThanOrEqual(160);
      expect(page.seoTitle,page.slug).toMatch(/ \| Keep TX Red$/);
    }
  });
  it.each(pages)("renders only the root landmark with unchanged visible layout for $slug",(page)=>{
    const html=renderToStaticMarkup(createElement("main",{id:"main-content",tabIndex:-1},createElement(GovernmentHistoryAuthorityPage,{page})));
    expect(html.match(/<main\b/g)).toHaveLength(1);
    expect(html).not.toMatch(/role=["']main["']/); 
    expect(html).toMatch(/<div role="region" aria-label="Key timeline table" tabindex="0"[^>]*>\s*<table\b/);
    expect(html).toContain("focus-visible:outline-primary");
    expect(html).toContain('<div class="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">');
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain(page.slug+"-short-answer");
    expect(html).toContain(page.slug+"-timeline");
    expect(html).toContain(page.slug+"-related");
    expect(html).toContain(page.slug+"-faq");
    expect(html).toContain(page.slug+"-sources");
  });
});