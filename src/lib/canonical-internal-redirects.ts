import { MIGRATED_PRACTICAL_GUIDE_CANONICALS } from "./migrated-practical-guide-canonical";
import { MIGRATED_TOOL_CANONICALS } from "./migrated-tool-canonical";
import { ELECTION_FEATURE_FLAGS } from "./elections/featureFlags";

const INTERNAL_REDIRECT_CANONICALS: Readonly<Record<string, string>> = {
  "/about-keep-texas-red": "/about",
  // Off-season destinations used only while public Election Central is disabled.
  "/candidate-guides": "/texas-politics",
  "/election": "/texas-politics",
  "/election-central": "/texas-politics",
  "/texas-elections": "/texas-politics",
  "/elections-2026": "/texas-politics",
  "/elections": "/texas-politics",
  "/elections/2026": "/texas-politics",
  "/elections/races": "/texas-politics",
  "/elections/candidates": "/representatives",
  "/elections/districts": "/districts",
  "/elections/legislative": "/texas-legislature",
  "/elections/statewide": "/texas-politics",
  "/elections/polls": "/texas-politics/texas-election-history",
  "/elections/forecast": "/texas-politics",
  "/elections/results": "/texas-politics",
  "/elections/voting": "/county-elections",
  "/elections/methodology": "/editorial-standards",
  "/elections/corrections": "/contact",
  "/laws-to-know": "/laws",
  "/legislative-updates": "/bills",
  "/texas-laws": "/laws",
  "/texas-law-policy": "/laws",
  "/texas-news": "/news",
  "/voting-locations": "/county-elections",
  // Exact historical guide and same-event intents, consolidated into current source-backed references.
  "/news/2026-06-30-texas-election-audits-and-ballot-security-a-comprehensive-guide": "/laws/topic/election-law",
  "/news/live-2026-07-12-texas-gov-abbott-deploys-disaster-resources-as-severe-storms-and-flash-i9vy2e": "/news/live-2026-07-12-governor-abbott-deploys-tactical-emergency-resources-as-flash-flood-th-dslu6i",
  "/news/live-2026-07-06-johnson-county-violence-final-defendants-sentenced-in-deadly-prairiela-h93nhn": "/news/live-2026-07-06-final-defendant-sentenced-in-prairieland-ice-facility-terror-plot-inve-nrcdz6",
  "/news/2026-07-10-breaking-texas-age-verification-law-impacts-app-store-access-for-families": "/news/2026-07-11-breaking-texas-officials-respond-to-supreme-court-win-for-app-age-verification",
  "/news/live-2026-07-07-u-s-supreme-court-refuses-to-block-texas-digital-safety-law-requiring--z7nwtb": "/news/2026-07-11-breaking-texas-officials-respond-to-supreme-court-win-for-app-age-verification",
  "/news/2026-07-07-school-choice-explained-what-this-actually-means-for-texas-families": "/news/school-choice-esa-guide",
  "/news/2026-07-05-early-voting-in-texas-explained-simply-what-this-means-for-texans": "/news/texas-election-laws-explained",
  "/news/2026-07-12-what-we-know-about-the-pasture-mealybug-outbreak-in-texas-today": "/news/2026-07-11-experts-warn-of-pasture-mealybug-outbreak-impacting-texas-agriculture",
  "/news/live-2026-07-02-secretary-of-state-releases-july-2026-texas-register-detailing-new-age-div1nf": "/news/live-2026-07-02-secretary-of-state-releases-july-3-texas-register-detailing-new-state--m0th5w",
  "/news/2026-07-07-what-we-know-about-the-cdc-intestinal-illness-warning-affecting-texas": "/news/live-2026-07-06-cyclosporiasis-alert-texas-health-officials-monitor-rising-parasite-in-si03mw",
  "/news/live-2026-07-10-federal-oversight-questioned-after-fatal-enforcement-operation-in-hous-hblfxu": "/news/live-2026-07-07-houston-enforcement-operation-ends-in-fatal-officer-involved-shooting-m0aja3",
  "/news/2026-07-09-breaking-investigation-into-houston-ice-shooting-impacts-texas-residents": "/news/live-2026-07-07-houston-enforcement-operation-ends-in-fatal-officer-involved-shooting-m0aja3",
  "/news/2026-07-12-breaking-houston-residents-react-to-fatal-ice-shooting-in-east-end": "/news/2026-07-11-breaking-fatal-ice-shooting-in-houston-sparks-community-reaction",
  "/news/2026-07-12-report-sparks-reaction-across-texas-regarding-rogue-district-attorneys": "/news/2026-07-11-report-some-texas-district-attorneys-refuse-to-enforce-state-laws",
  "/news/live-2026-07-02-central-texas-flood-safety-and-infrastructure-evaluation-one-year-afte-1suarf": "/news/live-2026-07-02-kerr-county-installs-new-emergency-warning-sirens-following-devastatin-d8gp34",
  "/news/2026-07-01-energy-hub-how-the-permian-basin-powers-texas-and-the-united-states": "/news/texas-energy-economy-overview",
  "/news/2026-06-30-texas-energy-profile-integrating-wind-and-solar-with-oil-and-gas": "/news/texas-energy-economy-overview",
  "/news/2026-06-27-powering-the-nation-how-the-texas-permian-basin-drives-american-energy": "/news/texas-energy-economy-overview",
  "/news/2026-07-10-texas-ban-on-in-state-tuition-for-illegal-immigrants-upheld-by-court": "/news/live-2026-07-10-fifth-circuit-court-sustains-current-rules-for-non-resident-tuition-st-mlg35f",
  "/news/2026-07-06-texas-dps-at-the-border-the-real-reason-behind-operation-lone-star-enforcement": "/issues/texas-border-security-operation-lone-star",
  "/news/2026-07-06-the-real-reason-behind-texas-grid-management-ercot-explained-simply": "/news/texas-grid-ercot-explained",
  "/news/2026-06-29-understanding-ercot-how-the-texas-power-grid-works": "/news/texas-grid-ercot-explained",
  "/news/2026-06-29-texas-power-grid-explained-how-ercot-works-and-future-challenges": "/news/texas-grid-ercot-explained",
  "/news/2026-07-05-the-real-reason-the-texas-lieutenant-governor-is-so-powerful": "/texas-government/lieutenant-governor",
  "/news/texas-constitutional-amendments-guide": "/laws/constitutional-amendments",
  "/texas-government/texas-court-of-criminal-appeals-history": "/texas-government/court-of-criminal-appeals-history",
  "/find-my-dmv": "https://texasdefined.com/find-my-dmv",
  "/dmv": "https://texasdefined.com/texas-dmv",
  "/vehicles/registration": "https://texasdefined.com/texas-vehicle-registration",
  "/vehicles/new-residents": "https://texasdefined.com/find-my-dmv",
  "/vehicles/renewal": "https://texasdefined.com/texas-vehicle-registration-renewal",
  "/vehicles/registration-fees-taxes": "https://texasdefined.com/texas-vehicle-registration-fees-taxes",
  "/property-taxes": "https://texasdefined.com/learn/property-taxes",
  "/texas/no-state-income-tax-2026": "/news/why-texas-has-no-income-tax",
  "/texas/property-taxes-2026": "https://texasdefined.com/learn/property-taxes",
  "/news/texas-property-tax-guide": "https://texasdefined.com/learn/property-taxes",
  "/news/homestead-exemption-explained": "https://texasdefined.com/do/homestead-exemption",
  "/news/appraisal-protest-playbook": "https://texasdefined.com/do/property-tax-protest",
  "/news/county-appraisal-districts-explained": "https://texasdefined.com/learn/appraisal-districts",
  "/texas-property-tax-protest-guide": "https://texasdefined.com/do/property-tax-protest",
  "/living-in-texas": "https://texasdefined.com/texas-living",
  "/moving-to-texas": "https://texasdefined.com/moving-to-texas",
  "/texas-living": "https://texasdefined.com/texas-living",
  "/texas-sports": "https://texasdefined.com/sports",
  "/explore": "https://texasdefined.com/explore",
  ...MIGRATED_TOOL_CANONICALS,
  ...MIGRATED_PRACTICAL_GUIDE_CANONICALS,
};

const ELECTION_CYCLE_ALIASES = new Set([
  "/candidate-guides",
  "/election",
  "/election-central",
  "/texas-elections",
  "/elections-2026",
]);

/**
 * During the off-season, article links are directed to permanent site resources.
 * When Election Central is enabled again, preserve live race/detail URLs rather
 * than permanently rewriting them to the general politics page.
 */
export function resolveInternalRedirectDestination(
  pathname: string,
  electionCentralEnabled = ELECTION_FEATURE_FLAGS.homepagePromotion,
): string | undefined {
  if (electionCentralEnabled) {
    if (pathname === "/elections" || ELECTION_CYCLE_ALIASES.has(pathname)) return "/elections/2026";
    if (pathname === "/voting-locations") return "/elections/voting";
    if (pathname.startsWith("/elections/")) return undefined;
  }
  return INTERNAL_REDIRECT_CANONICALS[pathname];
}

const CANONICAL_HOST = "keeptxred.com";

function normalizedAliasPath(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

function withSuffix(canonical: string, search: string, hash: string, absoluteInput: boolean) {
  if (/^https?:\/\//i.test(canonical)) return `${canonical}${search}${hash}`;
  return `${absoluteInput ? `https://${CANONICAL_HOST}` : ""}${canonical}${search}${hash}`;
}

export function canonicalInternalRedirectHref(href: string) {
  const raw = href.trim();
  if (!raw) return href;

  if (raw.startsWith("/")) {
    const parsed = new URL(raw, `https://${CANONICAL_HOST}`);
    const canonical = resolveInternalRedirectDestination(normalizedAliasPath(parsed.pathname));
    return canonical ? withSuffix(canonical, parsed.search, parsed.hash, false) : href;
  }

  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (host !== CANONICAL_HOST) return href;
    const canonical = resolveInternalRedirectDestination(normalizedAliasPath(parsed.pathname));
    return canonical ? withSuffix(canonical, parsed.search, parsed.hash, true) : href;
  } catch {
    return href;
  }
}

export function canonicalizeInternalRedirectMarkdownLinks(text: string) {
  return text.replace(/\]\(([^)\s]+)\)/g, (match, href: string) => {
    const canonical = canonicalInternalRedirectHref(href);
    return canonical === href ? match : `](${canonical})`;
  });
}
