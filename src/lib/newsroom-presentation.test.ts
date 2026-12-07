import { describe, expect, it } from "vitest";
import {
  isReserveDeskExplainer,
  isNewsroomReport,
  isEligiblePreviousReport,
  verifiedNewsroomImage,
  homepageNewsReports,
  newsroomPublicationDate,
} from "@/lib/newsroom-presentation";

describe("newsroom presentation classification", () => {
  it("never passes fallback explainers off as current reporting", () => {
    const reserve = { kind: "ingested", source_name: "Keep TX Red Reserve Desk" };
    expect(isReserveDeskExplainer(reserve)).toBe(true);
    expect(isNewsroomReport(reserve)).toBe(false);
    expect(isEligiblePreviousReport(reserve)).toBe(false);
  });

  it("keeps real, approved newsroom reports in the reporting lane", () => {
    const report = { kind: "news", source_name: "Texas Comptroller of Public Accounts" };
    expect(isNewsroomReport(report)).toBe(true);
    expect(isEligiblePreviousReport(report)).toBe(true);
  });

  it("excludes historical restorations from the previous reporting rail", () => {
    for (const flag of ["legacy_url_restored", "historical_archive", "historical_reconstruction"]) {
      expect(isEligiblePreviousReport({
        kind: "news", source_name: "Official filing", quality_flags: [flag],
      })).toBe(false);
    }
  });

  it("never promotes previously flagged low-value or unsafe news to archive discovery", () => {
    for (const flag of ["seo_noindex", "seo_low_value_commodity", "source_integrity_failure", "internal_repetition"]) {
      expect(isEligiblePreviousReport({
        kind: "news", source_name: "Publisher", quality_flags: [flag],
      })).toBe(false);
    }
  });

  it("does not promote an unclassified ingested article to reporting", () => {
    expect(isNewsroomReport({ kind: "ingested", source_name: "Publisher" })).toBe(false);
  });
});

describe("newsroom hero and homepage display", () => {
  it("never substitutes a brand asset or a failed or missing feature", () => {
    for (const article of [
      { featured_image_url: null, image_generation_status: "failed" },
      { featured_image_url: "/news/photo.jpg", image_generation_status: "pending" },
      { featured_image_url: "/assets/hero-flag-DkGGgYLd.jpg", image_generation_status: "ready" },
      { featured_image_url: "https://keeptxred.com/og/default.jpg?x=1", image_generation_status: "ready" },
      { featured_image_url: " ", image_generation_status: "ready" },
    ]) {
      expect(verifiedNewsroomImage(article)).toBeNull();
    }
    expect(verifiedNewsroomImage({ featured_image_url: "/news/approved.jpg", image_generation_status: "ready" })).toBe("/news/approved.jpg");
  });

  it("keeps text-first reports in the homepage rail and excludes explainers", () => {
    const newer = { slug: "newer", title: "Filed bill", kind: "news", source_name: "TLO", published_at: "2026-12-05T15:00:00Z" };
    const older = { ...newer, slug: "older", published_at: "2026-12-04T15:00:00Z" };
    const reserve = { ...newer, slug: "reserve", source_name: "Keep TX Red Reserve Desk" };
    const invalid = { ...newer, slug: "invalid", published_at: "invalid" };
    expect(homepageNewsReports([older, reserve, invalid, newer]).map((row) => row.slug)).toEqual(["newer", "older"]);
    expect(homepageNewsReports(Array.from({ length: 12 }, (_, i) => ({ ...newer, slug: String(i) })))).toHaveLength(9);
  });

  it("shows publication dates in Texas time rather than a misleading relative date", () => {
    expect(newsroomPublicationDate("2026-12-05T01:00:00Z")).toBe("Dec 4, 2026");
    expect(newsroomPublicationDate("invalid")).toBe("Date unavailable");
  });
});
