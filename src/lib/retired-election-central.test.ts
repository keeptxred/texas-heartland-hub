import { describe, expect, it } from "vitest";
import { getPublicElectionDirectoryLink, isRetiredElectionCentralPath } from "./retired-election-central";
import { ELECTION_FEATURE_FLAGS } from "./elections/featureFlags";

describe("seasonal public Election Central availability", () => {
  it.each([
    "/elections",
    "/elections/",
    "/elections/2026",
    "/elections/candidates/example",
    "/elections/races/example",
    "/elections/reference.json",
    "/election-central",
    "/texas-elections",
    "/elections-2026",
    "/candidate-guides",
    "/texas-news/elections",
  ])("retires %s", (path) => {
    expect(isRetiredElectionCentralPath(path)).toBe(!ELECTION_FEATURE_FLAGS.homepagePromotion);
  });

  it.each([
    "/",
    "/news/texas-election-coverage",
    "/texas-politics",
    "/county-elections",
    "/admin/elections",
    "/api/elections/district-lookup",
    "/register-to-vote",
    "/voting-locations",
    "/elections-results",
  ])("preserves non-central route %s", (path) => {
    expect(isRetiredElectionCentralPath(path)).toBe(false);
  });
});

describe("public election directory navigation", () => {
  it("routes evergreen navigation to active county election offices off-season", () => {
    expect(getPublicElectionDirectoryLink(false)).toEqual({ href: "/county-elections", label: "County election offices" });
    expect(isRetiredElectionCentralPath(getPublicElectionDirectoryLink(false).href, false)).toBe(false);
  });
  it("restores Election Central when enabled", () => {
    expect(getPublicElectionDirectoryLink(true)).toEqual({ href: "/elections/2026", label: "Election Central" });
    expect(isRetiredElectionCentralPath(getPublicElectionDirectoryLink(true).href, true)).toBe(false);
  });
});
