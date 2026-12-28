import { describe, expect, it } from "vitest";
import { governmentHistoryAuthorityHead } from "./government-history-authority-page";
import { texasSupremeCourtHistoryHead } from "./texas-supreme-court-history-page";
import { texasCourtOfCriminalAppealsHistoryHead } from "./texas-court-of-criminal-appeals-history-page";
import { texasJudicialSelectionHistoryHead } from "./texas-judicial-selection-history-page";
import { GOVERNMENT_HISTORY_AUTHORITY_PAGES } from "@/data/texas-government-history-authority";
import { TEXAS_LOCAL_GOVERNMENT_AUTHORITY_PAGES } from "@/data/texas-local-government-authority";
import { TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES } from "@/data/texas-municipal-government-authority";

const bespoke = new Set(["texas-supreme-court-history", "court-of-criminal-appeals-history", "judicial-selection-elections"]);
const shared = [...GOVERNMENT_HISTORY_AUTHORITY_PAGES, ...TEXAS_LOCAL_GOVERNMENT_AUTHORITY_PAGES, ...TEXAS_MUNICIPAL_GOVERNMENT_AUTHORITY_PAGES].filter(p => !bespoke.has(p.slug));

function check(head: ReturnType<typeof governmentHistoryAuthorityHead>, slug: string, date: string, citations: number) {
  const property = (key: string) => head.meta.find(m => m.name === key || m.property === key)?.content;
  const title = head.meta.find(m => m.title)?.title;
  expect(title).toBeTruthy();
  expect(title!.length).toBeLessThanOrEqual(60);
  expect(property("description")!.length).toBeLessThanOrEqual(160);
  expect(property("twitter:card")).toBe("summary");
  expect(property("twitter:title")).toBe(title);
  expect(property("twitter:description")).toBe(property("description"));
  expect(property("og:title")).toBe(title);
  expect(property("og:description")).toBe(property("description"));
  expect(property("og:image")).toBeUndefined();
  expect(property("twitter:image")).toBeUndefined();
  expect(property("robots")).toBe("index, follow, max-image-preview:large");
  const canonical = "https://keeptxred.com/texas-government/" + slug;
  expect(head.links).toEqual([{ rel: "canonical", href: canonical }]);
  const article = JSON.parse(head.scripts[0].children);
  expect(article["@type"]).toBe("Article");
  expect(article.url).toBe(canonical);
  expect(article.description).toBe(property("description"));
  expect(article.dateModified).toBe(date);
  expect(article.citation).toHaveLength(citations);
  expect(article.image).toBeUndefined();
}
describe("Texas government history truthful social metadata", () => {
  it("uses the 21 exact shared guide records", () => expect(shared).toHaveLength(21));
  for (const p of shared) {
    it(p.slug, () => check(governmentHistoryAuthorityHead(p), p.slug, p.reviewed, p.sources.length));
  }
  it("uses the exact three bespoke court titles, unchanged sources and dates", () => {
    const court = [
      [texasSupremeCourtHistoryHead(), "texas-supreme-court-history", "Texas Supreme Court History | Keep TX Red", 12],
      [texasCourtOfCriminalAppealsHistoryHead(), "court-of-criminal-appeals-history", "Texas Court of Criminal Appeals History | Keep TX Red", 11],
      [texasJudicialSelectionHistoryHead(), "judicial-selection-elections", "Texas Judicial Selection & Elections | Keep TX Red", 11],
    ] as const;
    for (const [head, slug, title, count] of court) {
      expect(head.meta.find(m => m.title)?.title).toBe(title);
      check(head, slug, "2026-09-08", count);
    }
  });
});
