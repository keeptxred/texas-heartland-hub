import { describe, expect, it } from "vitest";
import { canonicalHostRedirect } from "../server";

const wwwHost = ["www", "keeptxred.com"].join(".");
const httpsWww = `https://${wwwHost}`;
const httpWww = `http://${wwwHost}`;

const aliases = [
  "/news/live-2026-07-06-johnson-county-violence-final-defendants-sentenced-in-deadly-prairiela-h93nhn",
  "/news/2026-07-07-school-choice-explained-what-this-actually-means-for-texas-families",
  "/news/2026-07-05-early-voting-in-texas-explained-simply-what-this-means-for-texans",
  "/news/2026-07-12-what-we-know-about-the-pasture-mealybug-outbreak-in-texas-today",
  "/news/live-2026-07-02-secretary-of-state-releases-july-2026-texas-register-detailing-new-age-div1nf",
  "/news/2026-07-07-what-we-know-about-the-cdc-intestinal-illness-warning-affecting-texas",
  "/news/live-2026-07-10-federal-oversight-questioned-after-fatal-enforcement-operation-in-hous-hblfxu",
  "/news/2026-07-09-breaking-investigation-into-houston-ice-shooting-impacts-texas-residents",
  "/news/2026-07-12-breaking-houston-residents-react-to-fatal-ice-shooting-in-east-end",
  "/news/2026-07-12-report-sparks-reaction-across-texas-regarding-rogue-district-attorneys",
  "/news/live-2026-07-02-central-texas-flood-safety-and-infrastructure-evaluation-one-year-afte-1suarf",
  "/news/2026-07-01-energy-hub-how-the-permian-basin-powers-texas-and-the-united-states",
  "/news/2026-06-30-texas-energy-profile-integrating-wind-and-solar-with-oil-and-gas",
  "/news/2026-06-27-powering-the-nation-how-the-texas-permian-basin-drives-american-energy",
  "/news/2026-07-10-texas-ban-on-in-state-tuition-for-illegal-immigrants-upheld-by-court",
  "/news/2026-07-06-texas-dps-at-the-border-the-real-reason-behind-operation-lone-star-enforcement",
  "/news/2026-06-29-understanding-ercot-how-the-texas-power-grid-works",
];

describe("dated historical aliases bypass the hostname-only wrapper", () => {
  it("passes only governed same-origin dated aliases through to one-hop app cleanup", () => {
    for (const alias of aliases) {
      for (const origin of [httpsWww, "http://keeptxred.com", httpWww]) {
        for (const method of ["GET", "HEAD"]) {
          expect(canonicalHostRedirect(new Request(`${origin}${alias}/?utm_source=test&keep=1`, { method }))).toBeNull();
        }
      }
    }
  });

  it("preserves host and protocol cleanup for unknown paths and non-GET methods", () => {
    for (const path of ["/", "/about", "/news/2026-07-06-unknown-example", "/news/texas-constitutional-amendments-guide"]) {
      const response = canonicalHostRedirect(new Request(httpsWww + path));
      expect(response?.status).toBe(308);
      expect(response?.headers.get("location")).toBe("https://keeptxred.com" + path);
    }
    const response = canonicalHostRedirect(new Request(httpsWww + aliases[0], { method: "POST" }));
    expect(response?.status).toBe(308);
    expect(response?.headers.get("location")).toBe("https://keeptxred.com" + aliases[0]);
    expect(canonicalHostRedirect(new Request(httpsWww + "/ads.txt"))).toBeNull();
  });
});
