import { describe, expect, it } from "vitest";
import { TEXAS_LEGISLATIVE_SEATS } from "../../src/data/texas-legislators.generated.ts";
import { officialSenateStartYear, preserveSenateTransition } from "./preserve-senate-transition.mjs";

const prior = TEXAS_LEGISLATIVE_SEATS.find((seat) => seat.slug === "david-cook");
const current = {
  ...prior,
  home: "Granbury, Hood", phone: null, capitolAddress: null,
  imageUrl: "https://senate.texas.gov/members/d22/img/Cook-David-2026-web-v2.jpg",
  authority: { reviewedAt: "2026-12-17", electionHistory: [{ year: "2021", result: "Began service in the Texas Senate." }] },
};
const official = {
  legislativeExperience: "House Member, 2021 - 2026; Senate Member: 2026 - present",
  home: "Mansfield",
  committees: ["No committee assignments to display at this time."],
};

describe("official Senate transition continuity", () => {
  it("retires only the exact old District 16 senator after his verified statewide oath", () => {
    const stale = {
      slug: "nathan-johnson", name: "Nathan Johnson", chamber: "senate",
      district: 16, party: "D", website: "https://senate.texas.gov/member.php?d=16",
      imageUrl: null, officialCode: null, home: null, phone: null,
      capitolAddress: null, districtAddress: null, vacant: false,
      authority: { biography: "Historical Senate authority is preserved separately." },
    };
    expect(preserveSenateTransition(stale, official, []).vacant).toBe(true);
    expect(preserveSenateTransition(stale, official, []).authority).toBeNull();
    expect(preserveSenateTransition(stale, official, []).slug).toBe("texas-senate-district-16-vacant");
    const successor = { ...stale, slug: "future-successor", name: "Future Successor" };
    expect(preserveSenateTransition(successor, official, [])).toBe(successor);
    const differentDistrict = { ...stale, district: 17 };
    expect(preserveSenateTransition(differentDistrict, official, [])).toBe(differentDistrict);
  });

  it("uses the Senate start rather than the earlier House term", () => {
    expect(officialSenateStartYear(official.legislativeExperience)).toBe(2026);
    expect(officialSenateStartYear("Senate Member: 2007 - present")).toBe(2007);
    expect(officialSenateStartYear("House Member, 2021 - 2026")).toBe(0);
  });
  it("keeps sourced service chronology, office contact, and the actual review date on refresh", () => {
    const result = preserveSenateTransition(current, official, [prior]);
    expect(result.home).toBe("Mansfield");
    expect(result.phone).toBe("(512) 463-0122");
    expect(result.capitolAddress).toContain("Austin, TX 78711");
    expect(result.imageUrl).toBe(current.imageUrl);
    expect(result.authority).toEqual(prior.authority);
    expect(result.authority.reviewedAt).toBe("2026-12-08");
    expect(result.authority.electionHistory).toEqual([
      { year: "2021", result: "Began service in the Texas House." },
      { year: "2026", result: "Elected to the Texas Senate in a special election; sworn in on December 7." },
    ]);
  });
  it("does not hide later source-backed committee assignments", () => {
    const updated = preserveSenateTransition(current, { ...official, committees: ["Education"] }, [prior]);
    expect(updated.authority.committees).toEqual(["Education"]);
    expect(updated.authority.biography).not.toContain("currently lists no committee assignments");
  });
  it("does not transfer the transition record to another holder or a vacancy", () => {
    for (const change of [{ name: "Different Senator" }, { vacant: true }, { district: 23 }]) {
      const different = { ...current, ...change };
      expect(preserveSenateTransition(different, official, [prior])).toBe(different);
    }
  });
  it("fails closed if source evidence or the protected baseline disappears", () => {
    expect(() => preserveSenateTransition(current, { ...official, committees: [] }, [prior])).toThrow(/committee section/);
    expect(() => preserveSenateTransition(current, { ...official, legislativeExperience: "" }, [prior])).toThrow(/Senate start/);
    expect(() => preserveSenateTransition(current, official, [])).toThrow(/transition record/);
  });
});
