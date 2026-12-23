import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PageHero } from "@/components/page-hero";
import { INDEXED_RECOVERY_LASTMOD } from "./indexed-recovery-lastmod";
import { historicalNewsReferenceContext } from "./historical-news-reference-context";
import { renderUrlset, BASE_URL } from "./sitemap-shared";

const read = (file: string) => readFileSync(new URL("../../" + file, import.meta.url), "utf8");
type Snapshot = {
  records: { historicalId: number; url: string; googleLastCrawled: string; observedDisposition: string }[];
  absentFromSnapshot: { id: number; url: string; disposition: string }[];
};
const snapshot: Snapshot = JSON.parse(read("scripts/authority/indexed-authority-snapshot-2026-12-07.json"));

describe("December 7 indexed-URL recovery", () => {
  it("preserves the exact 77-row report and reconciles all 92 historical URLs", () => {
    const old = JSON.parse(read("scripts/authority/indexed-authority-inventory.json")).records;
    const review = new Set(JSON.parse(read("scripts/authority/indexed-reference-review.json")).records.map((r: { path: string }) => r.path));
    expect(snapshot.records).toHaveLength(77);
    expect(snapshot.absentFromSnapshot).toHaveLength(15);
    expect(new Set([...snapshot.records, ...snapshot.absentFromSnapshot].map(r => r.url)).size).toBe(92);
    for (const row of snapshot.records) {
      expect(old[row.historicalId - 1].url).toBe(row.url);
      expect(row.googleLastCrawled).toMatch(/^2026-(10|11|12)-\d{2}$/);
      if (row.observedDisposition === "canonical-indexable") expect(review.has(new URL(row.url).pathname)).toBe(true);
    }
    expect(snapshot.records.filter(r => r.observedDisposition === "canonical-indexable")).toHaveLength(69);
    expect(snapshot.records.filter(r => r.observedDisposition === "seasonal-404")).toHaveLength(7);
    expect(snapshot.records.filter(r => r.observedDisposition === "canonical-www-alias")).toHaveLength(1);
    expect(snapshot.absentFromSnapshot.filter(r => r.disposition === "retained-indexable")).toHaveLength(6);
  });

  it("fails the released audit when the expanded 82-record cohort has a technical or reachability regression", () => {
    const audit = read("scripts/authority/audit-indexed-authority-inventory.mjs");
    const enforcement = audit.split("\n").find(line => line.includes('process.argv.includes("--enforce-released")'));
    expect(enforcement).toContain("expandedSnapshotRecovery.unreachable.length");
    expect(enforcement).toContain("expandedSnapshotRecovery.technicalMismatches.length");
    expect(enforcement).toContain("snapshotRecovery.technicalMismatches.length");
    expect(enforcement).toContain("evidenceSummary.releasedMissing");
    expect(enforcement).toContain("process.exitCode=1");
    expect(audit).toContain('allResults.some(r=>["transport-error","unexpected-http"].includes(r.disposition))');
  });

  it("keeps split page headings separated in the server-rendered text", () => {
    const markup = renderToStaticMarkup(createElement(PageHero, { eyebrow: "Reference", title: "Texas Political", highlight: "Glossary" }));
    const h1 = markup.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1] ?? "";
    expect(h1.replace(/<[^>]*>/g, "")).toBe("Texas Political Glossary");
  });

  it("keeps the July 2026 comptroller appointment, acting service, and elected term distinct", () => {
    const slug = "live-2026-07-02-governor-abbott-selects-don-huffines-to-serve-as-new-texas-comptroller-whlu3f";
    const context = historicalNewsReferenceContext(slug)!;
    expect(context.heading).toBe("Follow the office's official fiscal records");
    expect(context.paragraphs).toHaveLength(4);
    const body = context.paragraphs.join(" ");
    const required = [
      "Article IV, Sections 2, 12 and 23",
      "four-year term",
      "subject to the applicable appointment rules",
      "Government Code Section 601.003",
      "January 1, 2027",
      "qualification and assumption of duties",
      "July 8, 2026 local sales tax allocation release",
      "six calendar days after the appointment announcement",
      "still identified Kelly Hancock as acting comptroller",
      "without inferring an exact end date for Hancock's service",
      "does not establish a new elected term",
      "https://tcss.legis.texas.gov/resources/CN/htm/CN.4.htm",
      "https://tcss.legis.texas.gov/resources/GV/htm/GV.601.htm",
      "https://comptroller.texas.gov/about/media-center/news/20260708-acting-comptroller-kelly-hancock-distributes-12-billion-in-monthly-sales-tax-revenue-to-local-governments-1783529054575",
      "](/texas-government/comptroller)",
      "](/texas-government/reference/texas-bill-fiscal-notes)",
      "without representing a historical appointment as breaking news",
    ];
    const accepts = (candidate: string) => required.every(marker => candidate.includes(marker))
      && !/\b(?:won the election|Senate confirmed Huffines|sworn in on July 2)\b/i.test(candidate);
    expect(accepts(body)).toBe(true);
    for (const [original, mutation] of [
      ["January 1, 2027", "January 20, 2027"],
      ["six calendar days", "five calendar days"],
      ["without inferring an exact end date", "confirmed an exact end date"],
      ["does not establish a new elected term", "establishes a new elected term"],
      ["CN.4.htm", "CN.5.htm"],
      ["subject to the applicable appointment rules", "without Senate procedures"],
      ["still identified Kelly Hancock as acting comptroller", "already identified Huffines as comptroller"],
    ]) {
      expect(body).toContain(original);
      expect(accepts(body.replace(original, mutation))).toBe(false);
    }
    expect(accepts(body + " Huffines won the election.")).toBe(false);
    expect(historicalNewsReferenceContext("unrecognized-historical-article")).toBeUndefined();
    expect(historicalNewsReferenceContext("live-2026-07-07-governor-abbott-orders-prompt-investigation-into-birth-tourism-package-wf40tc")?.heading).toBe("Trace the regulatory process and the July 29 follow-up");
    expect(historicalNewsReferenceContext("live-2026-06-28-governor-abbott-announces-axiom-space-redomiciles-in-texas-gcfyg")?.heading).toBe("Distinguish corporate filings from economic outcomes");
    expect(read("src/data/statewide-office-records.ts")).toContain(`href: "/news/${slug}"`);
  });

  it("records the same substantive modification dates in the sitemap renderer", () => {
    expect(Object.keys(INDEXED_RECOVERY_LASTMOD).sort()).toEqual(["/", "/about", "/glossary", "/happening-now", "/houston", "/news", "/texas-business", "/texas-case", "/texas-economy", "/texas-energy"]);
    for (const path of Object.keys(INDEXED_RECOVERY_LASTMOD)) {
      const xml = renderUrlset([{ loc: BASE_URL + path, lastmod: INDEXED_RECOVERY_LASTMOD[path] }]);
      expect(xml).toContain(`<lastmod>${INDEXED_RECOVERY_LASTMOD[path]}T00:00:00.000Z</lastmod>`);
    }
    for (const file of ["src/routes/sitemap-pages[.]xml.ts", "src/routes/sitemap-priority[.]xml.ts"]) {
      expect(read(file)).toContain("INDEXED_RECOVERY_LASTMOD");
    }
  });
});
