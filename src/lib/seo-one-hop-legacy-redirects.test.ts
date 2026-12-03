import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync("src/start.ts", "utf8");

describe("legacy redirect chains", () => {
  it("keeps the Search Console external legacy mappings explicit", () => {
    const expected = [
      '["/tax-calculator", "https://texasdefined.com/decide/property-taxes"]',
      '["/texas-property-tax-protest-guide", "https://texasdefined.com/do/property-tax-protest"]',
      '["/texas-financial-tools", "https://texasdefined.com/decide/financial-tools"]',
      '["/living-in-texas", "https://texasdefined.com/texas-living"]',
    ];

    for (const mapping of expected) expect(source).toContain(mapping);
  });

  it("keeps candidate-guides in server canonicalization for one-hop www/http cleanup", () => {
    expect(source).toContain('["/candidate-guides", "/elections/2026"]');
  });

  it("shares seasonal voting and income-tax legacy destinations with route fallbacks", () => {
    const voting = readFileSync("src/routes/voting-locations.tsx", "utf8");
    const texas = readFileSync("src/routes/texas.tsx", "utf8");
    expect(source).toContain('lower === "/voting-locations" || lower === "/texas/no-state-income-tax-2026"');
    expect(source).toContain("resolveInternalRedirectDestination(lower)");
    expect(voting).toContain('resolveInternalRedirectDestination("/voting-locations")');
    expect(texas).toContain('resolveInternalRedirectDestination("/texas/no-state-income-tax-2026")');
    expect(texas.indexOf('resolveInternalRedirectDestination("/texas/no-state-income-tax-2026")')).toBeLessThan(texas.indexOf('https://texasdefined.com'));
  });

  it("maps only verified historical guides and same-event aliases to matching references", () => {
    const mappings = [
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
    ];
    for (const [alias, destination] of mappings) {
      expect(source).toContain(`["${alias}", "${destination}"]`);
    }
    expect(source).not.toContain('["/news/school-board-elections",');
  });

  it("resolves external legacy destinations before KTR host/protocol normalization", () => {
    const externalLookup = source.indexOf("const externalTarget = EXTERNAL_LEGACY_REDIRECTS.get");
    const externalReturn = source.indexOf("location: finalUrl.toString()", externalLookup);
    const hostNormalization = source.indexOf('const hostChanged = requestHost !== "keeptxred.com"', externalLookup);
    const protocolNormalization = source.indexOf('const protocolChanged = requestProto !== "https"', externalLookup);

    expect(externalLookup).toBeGreaterThan(-1);
    expect(externalReturn).toBeGreaterThan(externalLookup);
    expect(hostNormalization).toBeGreaterThan(externalReturn);
    expect(protocolNormalization).toBeGreaterThan(externalReturn);
  });

  it("keeps external migrations permanent and preserves non-tracking query state", () => {
    const externalLookup = source.indexOf("const externalTarget = EXTERNAL_LEGACY_REDIRECTS.get");
    const hostNormalization = source.indexOf('const hostChanged = requestHost !== "keeptxred.com"', externalLookup);
    const block = source.slice(externalLookup, hostNormalization);

    expect(block).toContain("target.searchParams.forEach");
    expect(block).toContain("status: 301");
    expect(block).toContain('"cache-control": "public, max-age=86400"');
  });
});
