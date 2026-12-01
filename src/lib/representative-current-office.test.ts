import { describe, expect, it } from "vitest";
import { STATE_LEADERSHIP, findRepresentativeBySlug } from "@/data/representatives";

describe("current comptroller directory", () => {
  it("uses the sworn-in incumbent and preserves the former historical lookup", () => {
    expect(STATE_LEADERSHIP.find(rep => rep.office === "Comptroller")?.name).toBe("Don Huffines");
    expect(STATE_LEADERSHIP.some(rep => rep.name === "Kelly Hancock")).toBe(false);
    expect(findRepresentativeBySlug("kelly-hancock")?.status).toBe("former");
  });
});
