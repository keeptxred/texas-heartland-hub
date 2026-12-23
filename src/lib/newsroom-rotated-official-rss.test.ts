import { describe, expect, it } from "vitest";
import { ROTATED_OFFICIAL_RSS_SOURCES, rotatedOfficialRssDate, rotatedOfficialRssSource } from "./newsroom-rotated-official-rss";
import { selectRotatedSourceWindow } from "./ingest-source-window";

const [ut, library] = ROTATED_OFFICIAL_RSS_SOURCES;
const now = new Date("2026-12-23T21:32:47.264Z");
const utLink = "https://news.utexas.edu/2026/12/18/the-work-of-three-ut-professors-through-the-lens-of-dune/";
const utDate = "Fri, 18 Dec 2026 15:33:08 +0000";
const libraryLink = "https://www.tsl.texas.gov/ld/librarydevelopments/2026/12/01/carnegie-history-centers-digilab/";
const libraryDate = "Tue, 01 Dec 2026 13:54:26 +0000";

describe("bounded first-party RSS coverage", () => {
  it("accepts exact publisher timestamps and canonical dated URLs from the Dec23 original feeds", () => {
    expect(rotatedOfficialRssDate(ut.name, utLink, utDate, now)).toBe("2026-12-18T15:33:08.000Z");
    expect(rotatedOfficialRssDate(library.name, libraryLink, libraryDate, now)).toBe("2026-12-01T13:54:26.000Z");
    expect(rotatedOfficialRssDate(ut.name, "https://news.utexas.edu/2026/12/18/night-publication/", "Sat, 19 Dec 2026 00:30:00 +0000", now)).toBe("2026-12-19T00:30:00.000Z");
  });
  it("preserves unrelated feed parsing semantics, never rewrites source dates for these feeds", () => {
    expect(rotatedOfficialRssDate("Existing publisher", "https://example.com/", "", now)).toBeUndefined();
    expect(rotatedOfficialRssDate("constructor", utLink, utDate, now)).toBeUndefined();
    for (const raw of ["", "2026-12-18", "Thu, 18 Dec 2026 15:33:08 +0000", "Mon, 30 Feb 2026 15:33:08 +0000", "Fri, 18 Dec 2026 15:33:08 -0600"]) {
      expect(rotatedOfficialRssDate(ut.name, utLink, raw, now)).toBeNull();
    }
    expect(rotatedOfficialRssDate(ut.name, "https://news.utexas.edu/2026/12/24/future/", "Thu, 24 Dec 2026 15:33:08 +0000", now)).toBeNull();
    expect(rotatedOfficialRssDate(ut.name, "https://news.utexas.edu/2026/10/01/stale/", "Thu, 01 Oct 2026 15:33:08 +0000", now)).toBeNull();
    expect(rotatedOfficialRssDate(ut.name, utLink.replace("/18/", "/17/"), utDate, now)).toBeNull();
  });
  it("fails closed on cross-publisher links, even campus-affiliate redirects listed in UT RSS", () => {
    for (const url of [
      "https://moody.utexas.edu/news/when-i-talk-i-stutter-takes-flight",
      "https://newsletter.jsg.utexas.edu/2026/the-geo-ai-era/",
      "https://ic2.utexas.edu/news/bureau-of-business-research-celebrates-100-years-heads-into-second-century-with-new-mission/",
      "https://news.utexas.edu.example/2026/12/18/wrong/",
      utLink.replace("https:", "http:"), utLink + "?ref=affiliate", utLink + "#x",
      utLink.replace("https://", "https://user@"), utLink.replace(".edu/", ".edu:8443/"),
      libraryLink,
    ]) expect(rotatedOfficialRssDate(ut.name, url, utDate, now)).toBeNull();
    expect(rotatedOfficialRssDate(library.name, utLink, utDate, now)).toBeNull();
  });
  it("recognizes only the exact fixed RSS registrations and deduplicates trailing slash alias", () => {
    expect(rotatedOfficialRssSource(ut.url)).toBe(ut);
    expect(rotatedOfficialRssSource(library.url.slice(0, -1))).toBe(library);
    expect(rotatedOfficialRssSource(ut.url.replace("news.", "moody."))).toBeUndefined();
    expect(rotatedOfficialRssSource(library.url + "?other=1")).toBeUndefined();
  });
  it("retains all existing source identities, six windows and the 47 direct + 10 Google source-attempt ceiling", () => {
    // Actual signed run configured 98 direct (47 selected): 35 core + 63
    // supplemental. Both additions occupy existing supplemental slots.
    const core = Array.from({length:35}, (_,i) => ({url:`https://core-${i}.example/feed`}));
    const original = Array.from({length:63}, (_,i) => ({url:`https://rotated-${i}.example/feed`}));
    const configured = [...core, ...original, ...ROTATED_OFFICIAL_RSS_SOURCES];
    const coreUrls = new Set(core.map((source) => source.url));
    const seen = new Set<string>();
    for (let slot = 0; slot < 6; slot++) {
      const next = selectRotatedSourceWindow(configured, coreUrls, 12, slot);
      expect(next.windows).toBe(6);
      expect(next.selected.length + 10).toBeLessThanOrEqual(57);
      expect(next.selected.slice(0, core.length)).toEqual(core);
      for (const source of next.selected.slice(core.length)) {
        expect(seen.has(source.url)).toBe(false);
        seen.add(source.url);
      }
    }
    expect(seen).toEqual(new Set([...original, ...ROTATED_OFFICIAL_RSS_SOURCES].map((source) => source.url)));
  });
});
