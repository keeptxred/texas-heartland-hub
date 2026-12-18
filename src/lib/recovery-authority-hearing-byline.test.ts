import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
describe("Recovery 3 hearing and byline examples", () => {
  it("separates the closed historical hearing notice and happened record", () => {
    const route = read("../routes/contact-legislators.tsx");
    for (const marker of ["/schedules/html/C4002025030608001.htm","/minutes/html/C4002025030608001.htm","two minutes per witness","left pending that day","not a current signup link","read its own notice",'lastVerified="December 3, 2026"','id="contact-legislators-jsonld" type="application/ld+json"']) expect(route).toContain(marker);
  });
  it("checks the Energy Desk claim against dated official methodology", () => {
    const route = read("../routes/authors.index.tsx");
    for (const marker of ["texas-grid-ercot-explained","/a-peak-demand/all-time-records.htm","91,155 MW","July 22, 2026","November 6, 2026","still provisional","system load over a full hour","does not endorse the article","EDITORIAL_BYLINE_DISCLOSURE"]) expect(route).toContain(marker);
    const sitemap = read("../routes/sitemap-pages[.]xml.ts");
    for (const path of ["/authors","/contact-legislators"]) expect(sitemap).toContain('"' + path + '": toIsoDate("2026-12-17")');
  });
});
