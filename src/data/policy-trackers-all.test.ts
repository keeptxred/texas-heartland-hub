import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALL_POLICY_TRACKERS } from "@/data/policy-trackers-all";
import { isPolicyTrackerIndexable } from "@/lib/policy-tracker-indexability";
import { BORDER_SECURITY_POLICY_REVIEWED_AT } from "@/data/border-security-spending";
import { POLICY_TRACKERS } from "@/data/policy-trackers";
import { POLICY_TRACKERS_WAVE2 } from "@/data/policy-trackers-wave2";
import { POLICY_TRACKERS_WAVE3 } from "@/data/policy-trackers-wave3";
import { POLICY_TRACKERS_WAVE4 } from "@/data/policy-trackers-wave4";
import { POLICY_TRACKERS_WAVE5 } from "@/data/policy-trackers-wave5";
import { POLICY_TRACKERS_WAVE6 } from "@/data/policy-trackers-wave6";
import { POLICY_TRACKERS_WAVE7 } from "@/data/policy-trackers-wave7";
import { POLICY_TRACKERS_WAVE8 } from "@/data/policy-trackers-wave8";
import { POLICY_TRACKERS_WAVE9 } from "@/data/policy-trackers-wave9";
import { POLICY_TRACKERS_WAVE10 } from "@/data/policy-trackers-wave10";
import { POLICY_TRACKERS_WAVE11 } from "@/data/policy-trackers-wave11";
import { POLICY_TRACKERS_WAVE12 } from "@/data/policy-trackers-wave12";
import { POLICY_TRACKERS_WAVE13 } from "@/data/policy-trackers-wave13";
import { POLICY_TRACKERS_WAVE14 } from "@/data/policy-trackers-wave14";
import { POLICY_TRACKERS_WAVE15 } from "@/data/policy-trackers-wave15";
import { POLICY_TRACKERS_WAVE16 } from "@/data/policy-trackers-wave16";
import { POLICY_TRACKERS_WAVE17 } from "@/data/policy-trackers-wave17";

const expectedCount = [
  POLICY_TRACKERS,
  POLICY_TRACKERS_WAVE2,
  POLICY_TRACKERS_WAVE3,
  POLICY_TRACKERS_WAVE4,
  POLICY_TRACKERS_WAVE5,
  POLICY_TRACKERS_WAVE6,
  POLICY_TRACKERS_WAVE7,
  POLICY_TRACKERS_WAVE8,
  POLICY_TRACKERS_WAVE9,
  POLICY_TRACKERS_WAVE10,
  POLICY_TRACKERS_WAVE11,
  POLICY_TRACKERS_WAVE12,
  POLICY_TRACKERS_WAVE13,
  POLICY_TRACKERS_WAVE14,
  POLICY_TRACKERS_WAVE15,
  POLICY_TRACKERS_WAVE16,
  POLICY_TRACKERS_WAVE17,
].reduce((sum, wave) => sum + wave.length, 0);

describe("unified policy tracker registry", () => {
  it("retains a reviewed indexable border policy tracker and correct financial companion", () => {
    const tracker = ALL_POLICY_TRACKERS.find(item => item.slug === "border-security");
    expect(tracker?.updated).toBe(BORDER_SECURITY_POLICY_REVIEWED_AT);
    expect(tracker?.keyFacts.some(fact => fact.includes("December 1, 2026") && fact.includes("753.051"))).toBe(true);
    expect(tracker?.context.some(paragraph => paragraph.includes("89 FY2026 grants") && paragraph.includes("$7.42 million"))).toBe(true);
    expect(tracker?.context.some(paragraph => paragraph.includes("3,726 events") && paragraph.includes("partial regional total"))).toBe(true);
    expect(isPolicyTrackerIndexable(tracker)).toBe(true);
    expect(tracker?.related.some(item => item.href === "/data/border-security")).toBe(true);
    expect(tracker?.sources.some(source => source.primary && source.url.includes("24-50149-CV2.pdf"))).toBe(true);
    expect(tracker?.sources.some(source => source.primary && source.url.includes("gov.uscourts.ca5.230230.50.1.pdf"))).toBe(true);
    expect(readFileSync(new URL("../routes/api/reference-freshness.ts", import.meta.url), "utf8")).toContain("...ALL_POLICY_TRACKERS.map");
  });

  it("contains every tracker exactly once", () => {
    expect(ALL_POLICY_TRACKERS).toHaveLength(expectedCount);
    const slugs = ALL_POLICY_TRACKERS.map((tracker) => tracker.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("is the source of truth for readiness-filtered hub, sitemap, and text-manifest discovery", () => {
    const hubSource = readFileSync(new URL("../routes/policy.index.tsx", import.meta.url), "utf8");
    const sitemapSource = readFileSync(new URL("../routes/sitemap-pages[.]xml.ts", import.meta.url), "utf8");
    const manifestSource = readFileSync(new URL("../routes/policy-trackers[.]txt.ts", import.meta.url), "utf8");

    expect(hubSource).toContain('import { ALL_POLICY_TRACKERS } from "@/data/policy-trackers-all"');
    expect(hubSource).toContain("const INDEXABLE_POLICY_TRACKERS = ALL_POLICY_TRACKERS.filter(isPolicyTrackerIndexable)");
    expect(sitemapSource).toContain('import { ALL_POLICY_TRACKERS } from "@/data/policy-trackers-all"');
    expect(sitemapSource).toContain("const INDEXABLE_POLICY_TRACKERS = ALL_POLICY_TRACKERS.filter(isPolicyTrackerIndexable)");
    expect(sitemapSource).toContain("...INDEXABLE_POLICY_TRACKERS.map((tracker)=>`/policy/${tracker.slug}`)");
    expect(manifestSource).toContain('import { ALL_POLICY_TRACKERS } from "@/data/policy-trackers-all"');
    expect(manifestSource).toContain("const INDEXABLE_POLICY_TRACKERS = ALL_POLICY_TRACKERS.filter(isPolicyTrackerIndexable)");
    expect(manifestSource).toContain("...INDEXABLE_POLICY_TRACKERS.map((tracker) =>");
    expect(manifestSource).not.toContain("...ALL_POLICY_TRACKERS.map((tracker) =>");
  });
});
