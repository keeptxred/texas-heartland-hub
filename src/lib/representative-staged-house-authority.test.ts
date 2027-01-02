import { describe, expect, it } from "vitest";
import { findRepresentativeBySlug } from "@/data/representatives";
import { getRepresentativeAuthority } from "@/data/representative-authority";
import { applyPilotEditorial, certifyRepresentative, EDITORIAL_REVIEWS, pilotResearchFor } from "@/lib/representative-quality-gates";

const staged = [{"slug":"mike-schofield","district":132,"url":"https://house.texas.gov/members/3095","bill":"HB1445"},{"slug":"ann-johnson","district":134,"url":"https://house.texas.gov/members/3985","bill":"HB1481"},{"slug":"jon-rosenthal","district":135,"url":"https://house.texas.gov/members/3635","bill":"HB367"},{"slug":"john-bucy","district":136,"url":"https://house.texas.gov/members/3595","bill":"HB2421"},{"slug":"gene-wu","district":137,"url":"https://house.texas.gov/members/2865","bill":"HB107"},{"slug":"lacey-hull","district":138,"url":"https://house.texas.gov/members/3975","bill":"HB138"},{"slug":"charlene-ward-johnson","district":139,"url":"https://house.texas.gov/members/4785","bill":"HB1105"},{"slug":"armando-walle","district":140,"url":"https://house.texas.gov/members/4930","bill":"HB1532"}];
const additionalStaged = [
  { slug: "a-j-louderback", district: 30, member: "https://house.texas.gov/members/4620", bill: "HB20", outcome: "Effective" },
  { slug: "jeff-barry", district: 29, member: "https://house.texas.gov/members/4405", bill: "HB20", outcome: "Effective" },
  { slug: "mike-olcott", district: 60, member: "https://house.texas.gov/members/4705", bill: "HB186", outcome: "In committee" },
  { slug: "pat-curry", district: 56, member: "https://house.texas.gov/members/4415", bill: "HB194", outcome: "In committee" },
  { slug: "wes-virdell", district: 53, member: "https://house.texas.gov/members/4775", bill: "HB164", outcome: "In committee" },
] as const;

const furtherVerified = [{"slug":"ana-hernandez","district":143,"member":"https://house.texas.gov/members/3155","bill":"HB1445","session":"89R","outcome":"Effective"},{"slug":"christian-manuel","district":22,"member":"https://house.texas.gov/members/4255","bill":"HB1193","session":"89R","outcome":"Effective"},{"slug":"christina-morales","district":145,"member":"https://house.texas.gov/members/3910","bill":"HB2492","session":"89R","outcome":"Effective"},{"slug":"dade-phelan","district":21,"member":"https://house.texas.gov/members/2905","bill":"HB2854","session":"89R","outcome":"Effective"},{"slug":"harold-dutton","district":142,"member":"https://house.texas.gov/members/2650","bill":"HB100","session":"89R","outcome":"Effective"},{"slug":"helen-kerwin","district":58,"member":"https://house.texas.gov/members/4575","bill":"HB160","session":"892","outcome":"Filed"},{"slug":"hubert-vo","district":149,"member":"https://house.texas.gov/members/4900","bill":"HB1052","session":"89R","outcome":"Effective"},{"slug":"j-m-lozano","district":43,"member":"https://house.texas.gov/members/2065","bill":"HB2193","session":"89R","outcome":"Effective"},{"slug":"jo-jones","district":147,"member":"https://house.texas.gov/members/4105","bill":"HB109","session":"89R","outcome":"Effective"},{"slug":"lauren-simmons","district":146,"member":"https://house.texas.gov/members/4765","bill":"HB107","session":"89R","outcome":"Effective"},{"slug":"mary-ann-perez","district":144,"member":"https://house.texas.gov/members/2535","bill":"HB201","session":"89R","outcome":"Effective"},{"slug":"penny-morales-shaw","district":148,"member":"https://house.texas.gov/members/4035","bill":"HB1875","session":"89R","outcome":"Effective"},{"slug":"senfronia-thompson","district":141,"member":"https://house.texas.gov/members/4630","bill":"HB109","session":"89R","outcome":"Effective"},{"slug":"valoree-swanson","district":150,"member":"https://house.texas.gov/members/3425","bill":"HB18","session":"892","outcome":"Effective"}];
describe("remaining 14 Texas House official research previews, strict noindex until individual A–F certification", () => {
  it("includes unique current member biographies, exact 89th bill-session URLs, author roles and cited outcomes", () => {
    const textUniqueness = new Set<string>();
    for (const entry of furtherVerified) {
      const member = findRepresentativeBySlug(entry.slug);
      expect(member).toMatchObject({office:"Texas House",district:"House District " + entry.district,website:entry.member});
      expect(EDITORIAL_REVIEWS[entry.slug]).toBeUndefined();
      const base = getRepresentativeAuthority(entry.slug)!;
      const preview = applyPilotEditorial(entry.slug,base)!;
      expect(preview.biography.length, entry.slug).toBeGreaterThan(380);
      expect(preview.biography, entry.slug).not.toBe(base.biography);
      expect(preview.sources.some(src => src.url === entry.member),entry.slug).toBe(true);
      const history = "https://capitol.texas.gov/BillLookup/History.aspx?LegSess=" + entry.session + "&Bill=" + entry.bill;
      expect(preview.sources.some(src => src.url === history && src.label.includes("author")),entry.slug).toBe(true);
      const exact = pilotResearchFor(entry.slug).find(row => row.source_url === history && row.sponsor_role === "author");
      expect(exact,entry.slug + " official bill source role").toBeDefined();
      expect(exact?.current_status_label,entry.slug).toBe(entry.outcome);
      const cert = certifyRepresentative({slug:entry.slug,representative:member,authority:preview});
      expect(cert.state,entry.slug).toBe("NOT_READY");
      expect(cert.gates.A,entry.slug).toBe(false);
      expect(textUniqueness.has(preview.biography),entry.slug).toBe(false);
      textUniqueness.add(preview.biography);
    }
  });
});

describe("five additional individually source-checked House special-session records, held noindex", () => {
  it("shows official member-specific research and distinguishes 89(2) outcomes without certifying readiness", () => {
    for (const item of additionalStaged) {
      const member = findRepresentativeBySlug(item.slug);
      expect(member).toMatchObject({ office: "Texas House", district: "House District " + item.district, website: item.member });
      expect(EDITORIAL_REVIEWS[item.slug]).toBeUndefined();
      const base = getRepresentativeAuthority(item.slug)!;
      const preview = applyPilotEditorial(item.slug, base)!;
      expect(preview.biography.length, item.slug).toBeGreaterThan(500);
      expect(preview.biography, item.slug).not.toBe(base.biography);
      expect(preview.sources.some(x => x.url === item.member), item.slug).toBe(true);
      const direct = "https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=" + item.bill;
      expect(preview.sources.some(x => x.url === direct && x.label.includes("author")), item.slug).toBe(true);
      const rows = pilotResearchFor(item.slug);
      const matching = rows.find(x => x.sponsor_role === "author" && x.bill_identifier.replace(/\s+/g, "") === item.bill && x.source_url === direct);
      expect(matching, item.slug + " sourced special-session bill").toBeDefined();
      expect(matching?.current_status_label, item.slug).toBe(item.outcome);
      const cert = certifyRepresentative({ slug: item.slug, representative: member, authority: preview });
      expect(cert.state).toBe("NOT_READY");
      expect(cert.gates.A).toBe(false);
    }
  });
});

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
