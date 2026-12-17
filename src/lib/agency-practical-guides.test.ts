import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getAgencyAuthorityProfile } from "@/data/agency-authority";
import { upgradeAgencyAuthorityProfile } from "@/data/agency-authority-upgrades";
import { getAgencyPracticalGuide } from "@/data/agency-practical-guides";
import { isAgencyAuthorityIndexable } from "@/lib/agency-authority-indexability";

describe("reviewed agency practical authority", () => {
  it.each(["texas-department-public-safety", "health-human-services-commission", "texas-commission-environmental-quality"])("publishes distinct cited service pathways for %s", (slug) => {
    const base = getAgencyAuthorityProfile(slug)!;
    const profile = upgradeAgencyAuthorityProfile(base);
    expect(profile.reviewed).toBe("2026-11-25");
    expect(upgradeAgencyAuthorityProfile(profile)).toEqual(profile);
    expect(isAgencyAuthorityIndexable(profile)).toBe(true);
    const guides = getAgencyPracticalGuide(slug);
    expect(guides.length).toBeGreaterThanOrEqual(5);
    expect(new Set(guides.map(g => g.url)).size).toBe(guides.length);
    for (const guide of guides) {
      expect(profile.sources.some(source => source.url === guide.url && source.primary)).toBe(true);
      expect(guide.explanation.length).toBeGreaterThan(70);
    }
  });
  it("uses the current HHSC chapter and separates appeals from complaints", () => {
    const profile = upgradeAgencyAuthorityProfile(getAgencyAuthorityProfile("health-human-services-commission")!);
    expect(profile.authority).toContain("Chapter 523");
    expect(profile.authority).not.toContain("Chapter 531 and related health statutes");
    expect(profile.sources.some(source => source.url.includes("GV.523.htm"))).toBe(true);
    expect(getAgencyPracticalGuide(profile.slug).some(g => g.url.endsWith("/fair-fraud-hearings"))).toBe(true);
  });
  it("keeps the Texas move’s license and registration-notice records separate", () => {
    const dps = getAgencyPracticalGuide("texas-department-public-safety");
    expect(dps.find(g => g.url.endsWith("/how-change-information-your-driver-license-or-id-card"))?.explanation).toContain("within 30 days after moving");
    expect(dps.find(g => g.url.endsWith("/VTR-146.pdf"))?.explanation).toContain("not a driver-license change or a transfer of vehicle title");
  });
  it("identifies the notice issuer and preserves appeal and continued-benefit cautions", () => {
    const hhsc = getAgencyPracticalGuide("health-human-services-commission");
    const guide = hhsc.find(g => g.url.endsWith("/fair-fraud-hearings-frequently-asked-questions"));
    for (const marker of ["fair-hearing instructions on the state notice", "the plan's appeal instructions", "A general complaint does not file an appeal", "shorter deadline for keeping existing benefits"]) {
      expect(guide?.explanation).toContain(marker);
    }
  });
  it("provides a records fallback without treating a missing map hit as no permit", () => {
    const tceq = getAgencyPracticalGuide("texas-commission-on-environmental-quality");
    expect(tceq.find(g => g.url.endsWith("/airpermit-applications-notices"))?.explanation).toContain("Its Title V Operating Permits section");
    const fallback = tceq.find(g => g.url === "https://www.tceq.texas.gov/agency/data/records-services");
    for (const marker of ["Central File Room Online", "Public Information Request", "do not send a duplicate", "do not assume a records request changes the deadline"]) {
      expect(fallback?.explanation).toContain(marker);
    }
  });
  it("does not relabel other agencies as newly reviewed", () => {
    expect(upgradeAgencyAuthorityProfile(getAgencyAuthorityProfile("texas-education-agency")!).reviewed).toBe("2026-08-20");
    expect(getAgencyPracticalGuide("texas-education-agency")).toEqual([]);
  });
});

// Prevent the directory component from swallowing all nested profile routes.
describe("agency route layout", () => {
  it("uses an outlet-only parent and distinct index and detail routes", () => {
    const read = (name: string) => readFileSync(new URL("../routes/" + name, import.meta.url), "utf8");
    const parent = read("texas-government.agencies.tsx");
    const index = read("texas-government.agencies.index.tsx");
    const detail = read("texas-government.agencies.$agencySlug.tsx");
    expect(parent).toContain("return <Outlet />");
    expect(parent).not.toContain("TexasAgencyDirectory");
    expect(parent).not.toContain("head:");
    expect(index).toContain("createFileRoute('/texas-government/agencies/')");
    expect(index).toContain("component: TexasAgencyDirectory");
    expect(detail).toContain('createFileRoute("/texas-government/agencies/$agencySlug")');
    expect(detail).toContain("component: AgencyAuthorityPage");
  });
});
