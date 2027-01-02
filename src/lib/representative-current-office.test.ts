import { describe, expect, it } from "vitest";
import { STATE_LEADERSHIP, findRepresentativeBySlug } from "@/data/representatives";

describe("January 2027 statewide incumbency and historical profile continuity", () => {
  it("uses the sworn-in January 1 officeholders and preserves the outgoing occupants as historical", () => {
    const expected = [
      ["Comptroller", "Sarah Eckhardt", "D"],
      ["Attorney General", "Nathan Johnson", "D"],
      ["Agriculture Commissioner", "Clayton Tucker", "D"],
      ["Land Commissioner", "Benjamin Flores", "D"],
    ] as const;
    for (const [office, name, party] of expected) {
      expect(STATE_LEADERSHIP.find(rep => rep.office === office)).toMatchObject({ name, party });
    }
    for (const slug of ["don-huffines", "ken-paxton", "sid-miller", "dawn-buckingham", "kelly-hancock"]) {
      expect(findRepresentativeBySlug(slug)?.status, slug).toBe("former");
      expect(STATE_LEADERSHIP.some(rep => rep.name.toLowerCase().replaceAll(" ", "-") === slug)).toBe(false);
    }
  });
  it("does not prematurely replace governor or lieutenant governor before the January 19 inauguration", () => {
    expect(STATE_LEADERSHIP.find(rep => rep.office === "Governor")?.name).toBe("Greg Abbott");
    expect(STATE_LEADERSHIP.find(rep => rep.office === "Lieutenant Governor")?.name).toBe("Dan Patrick");
  });
});
