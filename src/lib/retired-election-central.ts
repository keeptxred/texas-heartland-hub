import { ELECTION_FEATURE_FLAGS } from "./elections/featureFlags";

/** Public Election Central is retired; back-office election data remains intact. */
const LEGACY_ELECTION_CENTRAL_PATHS = new Set([
  "/election",
  "/election-central",
  "/texas-elections",
  "/elections-2026",
  "/candidate-guides",
  "/texas-news/elections",
]);

export function isRetiredElectionCentralPath(pathname: string, enabled = ELECTION_FEATURE_FLAGS.homepagePromotion): boolean {
  const normalized = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  if (enabled) return false;
  return normalized === "/elections"
    || normalized.startsWith("/elections/")
    || LEGACY_ELECTION_CENTRAL_PATHS.has(normalized);
}

/** Keep evergreen navigation useful while cycle-specific pages are unavailable. */
export function getPublicElectionDirectoryLink(enabled = ELECTION_FEATURE_FLAGS.homepagePromotion) {
  return enabled
    ? { href: "/elections/2026", label: "Election Central" }
    : { href: "/county-elections", label: "County election offices" };
}
