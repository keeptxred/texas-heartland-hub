import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("Reviewed article discovery", () => {
  it("connects individually reviewed reporting and explainers to relevant authority pages", () => {
    const policy = read("src/data/policy-trackers.ts");
    const education = policy.slice(policy.indexOf('slug: "public-education"'), policy.indexOf('slug: "school-choice"'));
    const immigration = policy.slice(policy.indexOf('slug: "immigration"'), policy.indexOf('slug: "gun-rights"'));
    expect(education).toContain('/news/2026-08-14-texas-school-districts-show-improvement-in-tea-a-f-ratings-gbezru');
    expect(immigration).toContain('/news/2026-10-14-san-antonio-files-federal-suit-over-ice-facility-environmental-review');
    expect(read("src/data/texas-political-history-authority.ts")).toContain('/news/texas-redistricting-explained-history-2026-map');
    expect(read("src/routes/laws_.effective-dates.tsx")).toContain('/news/texas-gold-silver-legal-tender-hb-1056');
  });

});
