import { describe, expect, it } from "vitest";
import { selectLrlSessionParty as select } from "./select-lrl-session-party.mjs";

describe("LRL party affiliation by chamber and legislature", () => {
  it("selects an ordinary single-session party", () => {
    expect(select("H", "89th - 89th", "R", "house", 89)).toBe("R");
  });
  it("selects the 89th House tenure instead of a future Senate entry (Ashby)", () => {
    expect(select("S\nH", "90th - 89th\n83rd - 89th", "R\nR", "house", 89)).toBe("R");
  });
  it("selects the current affiliation instead of a former party (Guillen)", () => {
    expect(select("H\nH", "88th - 89th\n78th - 87th", "R\nD", "house", 89)).toBe("R");
  });
  it("handles repeated nonconsecutive service (Bryant)", () => {
    expect(select("H\nH", "88th - 89th\n63rd - 67th", "D\nD", "house", 89)).toBe("D");
  });
  it("fails closed for conflicting affiliations, different chambers, and misaligned cells", () => {
    expect(select("H\nH", "88th - 89th\n89th", "R\nD", "house", 89)).toBeNull();
    expect(select("S", "89th", "D", "house", 89)).toBeNull();
    expect(select("H\nH", "89th", "D\nR", "house", 89)).toBeNull();
    expect(select("H", "90th - 89th", "R", "house", 89)).toBeNull();
    expect(select("H", "89th", "", "house", 89)).toBeNull();
  });
});
