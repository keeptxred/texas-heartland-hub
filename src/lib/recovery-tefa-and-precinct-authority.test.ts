import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
import { SEARCH_RECOVERY_AUTHORITY_GUIDES } from "@/data/search-recovery-authority";

describe("TEFA and precinct-chair dated authority", () => {
  it("distinguishes the new TEFA amount, prior award, and still-separate budget decision", () => {
    const body = ARTICLE_BODIES["school-choice-esa-guide"];
    expect(body.updated).toBe("2026-12-17");
    const copy = JSON.stringify(body);
    expect(copy).not.toMatch(/not yet determined/);
    for (const term of ["$10,673", "$10,474", "$199", "1.90%", "$1,327", "$1,526", "not an appropriation", "as checked December 17, 2026", "other eligible nonpublic students generally fall under the separate $2,000", "not an automatic $30,000", "March 4, 2027", "https://educationfreedom.texas.gov/families/"]) expect(copy).toContain(term);
    expect(10673 - 10474).toBe(199);
    expect(((10673 - 10474) / 10474 * 100).toFixed(2)).toBe("1.90");
    expect([12000 - 10673, 12000 - 10474]).toEqual([1327, 1526]);
  });
  it("distinguishes committee participation, party quorum and voting rule from a public vacancy", () => {
    const g = SEARCH_RECOVERY_AUTHORITY_GUIDES["texas-precinct-chairs-county-parties"];
    expect([g.verified, g.updated]).toEqual(["2026-12-08", "2026-12-17"]);
    for (const term of ["§171.024", "majority of the committee membership must participate", "party’s rule sets the quorum percentage", "majority of the members who vote", "not a procedure for filling public office"]) expect(JSON.stringify(g.sections)).toContain(term);
    expect(g.sources.some(x => x.url.endsWith("Value=171.024"))).toBe(true);
  });
});
