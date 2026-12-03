import { describe, expect, it } from "vitest";
import { MIGRATED_PRACTICAL_GUIDE_CANONICALS } from "./migrated-practical-guide-canonical";
import { MIGRATED_TOOL_CANONICALS } from "./migrated-tool-canonical";
import {
  canonicalInternalRedirectHref,
  resolveInternalRedirectDestination,
  canonicalizeInternalRedirectMarkdownLinks,
} from "./canonical-internal-redirects";

const legacyWwwHost = ["www", "keeptxred", "com"].join(".");

const mappings = [
  ["/about-keep-texas-red", "/about"],
  ["/candidate-guides", "/texas-politics"],
  ["/laws-to-know", "/laws"],
  ["/legislative-updates", "/bills"],
  ["/texas-laws", "/laws"],
  ["/texas-law-policy", "/laws"],
  ["/texas-news", "/news"],
  ["/elections", "/texas-politics"],
  ["/voting-locations", "/county-elections"],
  ["/texas/no-state-income-tax-2026", "/news/why-texas-has-no-income-tax"],
  ["/news/2026-06-30-texas-election-audits-and-ballot-security-a-comprehensive-guide", "/laws/topic/election-law"],
  ["/news/live-2026-07-12-texas-gov-abbott-deploys-disaster-resources-as-severe-storms-and-flash-i9vy2e", "/news/live-2026-07-12-governor-abbott-deploys-tactical-emergency-resources-as-flash-flood-th-dslu6i"],
  ["/news/live-2026-07-06-johnson-county-violence-final-defendants-sentenced-in-deadly-prairiela-h93nhn", "/news/live-2026-07-06-final-defendant-sentenced-in-prairieland-ice-facility-terror-plot-inve-nrcdz6"],
  ["/news/2026-07-10-breaking-texas-age-verification-law-impacts-app-store-access-for-families", "/news/2026-07-11-breaking-texas-officials-respond-to-supreme-court-win-for-app-age-verification"],
  ["/news/live-2026-07-07-u-s-supreme-court-refuses-to-block-texas-digital-safety-law-requiring--z7nwtb", "/news/2026-07-11-breaking-texas-officials-respond-to-supreme-court-win-for-app-age-verification"],
  ["/news/2026-07-07-school-choice-explained-what-this-actually-means-for-texas-families", "/news/school-choice-esa-guide"],
  ["/news/2026-07-05-early-voting-in-texas-explained-simply-what-this-means-for-texans", "/news/texas-election-laws-explained"],
  ["/news/2026-07-12-what-we-know-about-the-pasture-mealybug-outbreak-in-texas-today", "/news/2026-07-11-experts-warn-of-pasture-mealybug-outbreak-impacting-texas-agriculture"],
  ["/news/live-2026-07-02-secretary-of-state-releases-july-2026-texas-register-detailing-new-age-div1nf", "/news/live-2026-07-02-secretary-of-state-releases-july-3-texas-register-detailing-new-state--m0th5w"],
  ["/news/2026-07-07-what-we-know-about-the-cdc-intestinal-illness-warning-affecting-texas", "/news/live-2026-07-06-cyclosporiasis-alert-texas-health-officials-monitor-rising-parasite-in-si03mw"],
  ["/news/live-2026-07-10-federal-oversight-questioned-after-fatal-enforcement-operation-in-hous-hblfxu", "/news/live-2026-07-07-houston-enforcement-operation-ends-in-fatal-officer-involved-shooting-m0aja3"],
  ["/news/2026-07-09-breaking-investigation-into-houston-ice-shooting-impacts-texas-residents", "/news/live-2026-07-07-houston-enforcement-operation-ends-in-fatal-officer-involved-shooting-m0aja3"],
  ["/news/2026-07-12-breaking-houston-residents-react-to-fatal-ice-shooting-in-east-end", "/news/2026-07-11-breaking-fatal-ice-shooting-in-houston-sparks-community-reaction"],
  ["/news/2026-07-12-report-sparks-reaction-across-texas-regarding-rogue-district-attorneys", "/news/2026-07-11-report-some-texas-district-attorneys-refuse-to-enforce-state-laws"],
  ["/news/live-2026-07-02-central-texas-flood-safety-and-infrastructure-evaluation-one-year-afte-1suarf", "/news/live-2026-07-02-kerr-county-installs-new-emergency-warning-sirens-following-devastatin-d8gp34"],
  ["/news/2026-07-01-energy-hub-how-the-permian-basin-powers-texas-and-the-united-states", "/news/texas-energy-economy-overview"],
  ["/news/2026-06-30-texas-energy-profile-integrating-wind-and-solar-with-oil-and-gas", "/news/texas-energy-economy-overview"],
  ["/news/2026-06-27-powering-the-nation-how-the-texas-permian-basin-drives-american-energy", "/news/texas-energy-economy-overview"],
  ["/news/2026-07-10-texas-ban-on-in-state-tuition-for-illegal-immigrants-upheld-by-court", "/news/live-2026-07-10-fifth-circuit-court-sustains-current-rules-for-non-resident-tuition-st-mlg35f"],
  ["/news/2026-07-06-texas-dps-at-the-border-the-real-reason-behind-operation-lone-star-enforcement", "/issues/texas-border-security-operation-lone-star"],
  ["/news/2026-07-06-the-real-reason-behind-texas-grid-management-ercot-explained-simply", "/news/texas-grid-ercot-explained"],
  ["/news/2026-06-29-understanding-ercot-how-the-texas-power-grid-works", "/news/texas-grid-ercot-explained"],
  ["/news/2026-06-29-texas-power-grid-explained-how-ercot-works-and-future-challenges", "/news/texas-grid-ercot-explained"],
  ["/news/2026-07-05-the-real-reason-the-texas-lieutenant-governor-is-so-powerful", "/texas-government/lieutenant-governor"],
  ["/news/texas-constitutional-amendments-guide", "/laws/constitutional-amendments"],
  [
    "/texas-government/texas-court-of-criminal-appeals-history",
    "/texas-government/court-of-criminal-appeals-history",
  ],
  ["/find-my-dmv", "https://texasdefined.com/find-my-dmv"],
  ["/dmv", "https://texasdefined.com/texas-dmv"],
  ["/vehicles/registration", "https://texasdefined.com/texas-vehicle-registration"],
  ["/vehicles/renewal", "https://texasdefined.com/texas-vehicle-registration-renewal"],
  ["/vehicles/registration-fees-taxes", "https://texasdefined.com/texas-vehicle-registration-fees-taxes"],
  ["/texas-property-tax-protest-guide", "https://texasdefined.com/do/property-tax-protest"],
  ["/living-in-texas", "https://texasdefined.com/texas-living"],
  ["/moving-to-texas", "https://texasdefined.com/moving-to-texas"],
  ["/texas-living", "https://texasdefined.com/texas-living"],
  ["/texas-sports", "https://texasdefined.com/sports"],
  ["/explore", "https://texasdefined.com/explore"],
  ["/tax-calculator", "https://texasdefined.com/decide/property-taxes"],
] as const;

describe("canonical internal redirect links", () => {
  it.each(mappings)("maps %s directly to %s", (alias, canonical) => {
    expect(canonicalInternalRedirectHref(alias)).toBe(canonical);
  });

  it("preserves all current public election routes when the next cycle is switched on", () => {
    for (const path of ["/elections/2026", "/elections/races", "/elections/candidates", "/elections/voting"]) {
      expect(resolveInternalRedirectDestination(path, true)).toBeUndefined();
    }
    expect(resolveInternalRedirectDestination("/elections", true)).toBe("/elections/2026");
    expect(resolveInternalRedirectDestination("/candidate-guides", true)).toBe("/elections/2026");
    expect(resolveInternalRedirectDestination("/voting-locations", true)).toBe("/elections/voting");
    expect(resolveInternalRedirectDestination("/elections/races", false)).toBe("/texas-politics");
    expect(resolveInternalRedirectDestination("/voting-locations", false)).toBe("/county-elections");
  });

  it("maps every migrated practical guide directly to its TexasDefined owner", () => {
    for (const [alias, canonical] of Object.entries(MIGRATED_PRACTICAL_GUIDE_CANONICALS)) {
      expect(canonicalInternalRedirectHref(alias)).toBe(canonical);
    }
  });

  it("maps every migrated homeowner tool directly to its TexasDefined owner", () => {
    for (const [alias, canonical] of Object.entries(MIGRATED_TOOL_CANONICALS)) {
      expect(canonicalInternalRedirectHref(alias)).toBe(canonical);
    }
  });

  it("preserves query and hash state while removing the redirect hop", () => {
    expect(canonicalInternalRedirectHref("/elections/?cycle=2026#top")).toBe(
      "/texas-politics?cycle=2026#top",
    );
    expect(canonicalInternalRedirectHref("/news/texas-constitutional-amendments-guide?year=2026#process")).toBe(
      "/laws/constitutional-amendments?year=2026#process",
    );
    expect(canonicalInternalRedirectHref("/moving-to-texas?county=Travis#checklist")).toBe(
      "https://texasdefined.com/moving-to-texas?county=Travis#checklist",
    );
    expect(canonicalInternalRedirectHref("/find-my-dmv?county=Harris#offices")).toBe(
      "https://texasdefined.com/find-my-dmv?county=Harris#offices",
    );
    expect(canonicalInternalRedirectHref("/dmv?task=registration#start")).toBe(
      "https://texasdefined.com/texas-dmv?task=registration#start",
    );
    expect(canonicalInternalRedirectHref("/vehicles/registration?county=Harris#fees")).toBe(
      "https://texasdefined.com/texas-vehicle-registration?county=Harris#fees",
    );
    expect(canonicalInternalRedirectHref("/vehicles/renewal?county=Harris#online")).toBe(
      "https://texasdefined.com/texas-vehicle-registration-renewal?county=Harris#online",
    );
    expect(canonicalInternalRedirectHref("/vehicles/registration-fees-taxes?vehicle=ev#fees")).toBe(
      "https://texasdefined.com/texas-vehicle-registration-fees-taxes?vehicle=ev#fees",
    );
    expect(canonicalInternalRedirectHref("/texas-sports?league=nfl#teams")).toBe(
      "https://texasdefined.com/sports?league=nfl#teams",
    );
    expect(canonicalInternalRedirectHref("/news/moving-to-texas-guide?county=Travis#checklist")).toBe(
      "https://texasdefined.com/article/moving-to-texas-what-nobody-tells-you?county=Travis#checklist",
    );
    expect(canonicalInternalRedirectHref("/texas-mortgage-calculator?price=350000#payment")).toBe(
      "https://texasdefined.com/texas-mortgage-calculator?price=350000#payment",
    );
  });

  it("canonicalizes absolute KeepTXRed aliases and leaves unrelated URLs alone", () => {
    expect(canonicalInternalRedirectHref(`https://${legacyWwwHost}/texas-law-policy#guide`)).toBe(
      "https://keeptxred.com/laws#guide",
    );
    expect(canonicalInternalRedirectHref("/elections/races")).toBe("/texas-politics");
    expect(canonicalInternalRedirectHref("https://example.com/elections")).toBe(
      "https://example.com/elections",
    );
  });

  it("rewrites markdown destinations without changing anchor text", () => {
    expect(
      canonicalizeInternalRedirectMarkdownLinks(
        "Read [Election Central](/elections), [amendment process](/news/texas-constitutional-amendments-guide), [DMV guide](/dmv), [vehicle registration](/vehicles/registration), [registration renewal](/vehicles/renewal), [vehicle fees](/vehicles/registration-fees-taxes), [DMV offices](/find-my-dmv), [Texas sports](/texas-sports), and [Moving to Texas](/moving-to-texas).",
      ),
    ).toBe(
      "Read [Election Central](/texas-politics), [amendment process](/laws/constitutional-amendments), [DMV guide](https://texasdefined.com/texas-dmv), [vehicle registration](https://texasdefined.com/texas-vehicle-registration), [registration renewal](https://texasdefined.com/texas-vehicle-registration-renewal), [vehicle fees](https://texasdefined.com/texas-vehicle-registration-fees-taxes), [DMV offices](https://texasdefined.com/find-my-dmv), [Texas sports](https://texasdefined.com/sports), and [Moving to Texas](https://texasdefined.com/moving-to-texas).",
    );
  });
});
