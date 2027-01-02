import { describe, expect, it } from "vitest";
import { findRepresentativeBySlug } from "@/data/representatives";
import { getRepresentativeAuthority } from "@/data/representative-authority";
import { applyPilotEditorial, certifyRepresentative, EDITORIAL_REVIEWS, pilotResearchFor } from "@/lib/representative-quality-gates";

const staged = [{"slug":"mike-schofield","district":132,"url":"https://house.texas.gov/members/3095","bill":"HB1445"},{"slug":"ann-johnson","district":134,"url":"https://house.texas.gov/members/3985","bill":"HB1481"},{"slug":"jon-rosenthal","district":135,"url":"https://house.texas.gov/members/3635","bill":"HB367"},{"slug":"john-bucy","district":136,"url":"https://house.texas.gov/members/3595","bill":"HB2421"},{"slug":"gene-wu","district":137,"url":"https://house.texas.gov/members/2865","bill":"HB107"},{"slug":"lacey-hull","district":138,"url":"https://house.texas.gov/members/3975","bill":"HB138"},{"slug":"charlene-ward-johnson","district":139,"url":"https://house.texas.gov/members/4785","bill":"HB1105"},{"slug":"armando-walle","district":140,"url":"https://house.texas.gov/members/4930","bill":"HB1532"}];
describe("source-staged House District 132, 134–140, before any index promotion", () => {
  it("delivers distinct official evidence while retaining individual noindex holds", () => {
    for (const spec of staged) {
      const member = findRepresentativeBySlug(spec.slug);
      expect(member).toMatchObject({ office: "Texas House", district: "House District " + spec.district, website: spec.url });
      expect(EDITORIAL_REVIEWS[spec.slug]).toBeUndefined();
      const base = getRepresentativeAuthority(spec.slug)!;
      const preview = applyPilotEditorial(spec.slug, base)!;
      expect(preview.biography.length, spec.slug).toBeGreaterThan(300);
      expect(preview.biography, spec.slug).not.toBe(base.biography);
      expect(preview.sources.some(src => src.url === spec.url), spec.slug).toBe(true);
      expect(preview.sources.some(src => src.url.includes("capitol.texas.gov/BillLookup/History.aspx") && src.url.includes("Bill=" + spec.bill)), spec.slug).toBe(true);
      const rows = pilotResearchFor(spec.slug);
      expect(rows.length, spec.slug).toBeGreaterThanOrEqual(16);
      expect(new Set(rows.map(x => x.sponsor_role)).size).toBeGreaterThanOrEqual(2);
      expect(new Set(rows.map(x => x.current_status_label)).size).toBeGreaterThanOrEqual(2);
      const result = certifyRepresentative({slug:spec.slug,representative:member,authority:preview});
      expect(result.state, spec.slug).toBe("NOT_READY");
      expect(result.gates.A).toBe(false);
    }
  });
});
