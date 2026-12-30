import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { screenTefaYearOne, EXACT_THRESHOLD_PRIORITY, type TefaYearOneInput } from "./tefa-year-one-screen";
import { buildSeo } from "./seo";

const baseline: TefaYearOneInput = { texasResident: true, lawfulPresence: true, schoolEligible: true, incomeTier: "200to500", disability: false, iep: false, setting: "private" };

describe("TEFA published first-year reader controls", () => {
  it("never forces an exact 500% FPL applicant into a conflicting tier", () => {
    const disabled = screenTefaYearOne({ ...baseline, incomeTier: "at500", disability: true });
    expect(disabled.priority).toBe("Tier 1 — disability and household income at or below 500% FPL");
    const unconfirmed = screenTefaYearOne({ ...baseline, incomeTier: "at500", disability: false });
    expect(unconfirmed.priority).toBe(EXACT_THRESHOLD_PRIORITY);
    expect(unconfirmed.priority).not.toMatch(/^Tier [1-4]/);
  });
  it("retains all other existing first-year priority, funding and eligibility semantics", () => {
    for (const incomeTier of ["under200", "200to500", "over500"] as const) {
      for (const disability of [false, true]) {
        const result = screenTefaYearOne({ ...baseline, incomeTier, disability });
        const tier = disability && incomeTier !== "over500" ? 1 : incomeTier === "under200" ? 2 : incomeTier === "200to500" ? 3 : 4;
        expect(result.priority).toMatch(new RegExp("^Tier " + tier + " —"));
      }
    }
    expect(screenTefaYearOne(baseline).funding).toContain("$10,474");
    expect(screenTefaYearOne({ ...baseline, disability: true, iep: true }).funding).toContain("$30,000");
    expect(screenTefaYearOne({ ...baseline, disability: false, iep: true }).funding).toContain("$10,474");
    for (const setting of ["homeschool", "other"] as const) expect(screenTefaYearOne({ ...baseline, setting }).funding).toContain("$2,000");
    for (const factor of ["texasResident", "lawfulPresence", "schoolEligible"] as const) expect(screenTefaYearOne({ ...baseline, [factor]: false }).basicallyEligible).toBe(false);
  });
  it("uses independent native radio groups and the exact threshold prompt", () => {
    const src = readFileSync(new URL("../routes/civic-tools.education-freedom-account-guide.tsx", import.meta.url), "utf8");
    expect(src).toContain("const group = useId();");
    expect(src).toContain('<input type="radio" name={group} checked={value}');
    expect(src).toContain('<input type="radio" name={group} checked={!value}');
    expect(src).toContain('<option value="at500">Exactly 500%');
    expect(src).toContain("Confirm the applicable program rules");
    expect(src).toContain("2026–27 applications are closed.");
    expect(src).toContain("https://educationfreedom.texas.gov/families/");
    expect(src).toContain("2027–28 parent application guide");
    expect(src).toContain("2027–28 application webinar");
    expect(src).toContain("not 2027–28 estimates");
  });
  it("uses complete metadata and retains the canonical", () => {
    const title = "Texas Education Freedom Account Guide";
    const description = "Explore 2026–27 Texas Education Freedom Account eligibility factors, published priority bands and funding, with official guidance.";
    const seo = buildSeo({ title, description, path: "/civic-tools/education-freedom-account-guide" });
    expect(seo.title).toBe(title + " | Keep TX Red");
    expect(seo.description).toBe(description);
    expect(seo.links).toEqual([{ rel: "canonical", href: "https://keeptxred.com/civic-tools/education-freedom-account-guide" }]);
  });
});
