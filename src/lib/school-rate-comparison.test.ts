import { describe, it, expect } from "vitest";
import districtRates from "@/data/tea-2026-final-mcr.json";
import { summarizeSchoolRates } from "./school-rate-comparison";

describe("original statewide school compression comparison", () => {
  it("reproduces the official 2026 district dataset distribution and same-value comparison", () => {
    expect(summarizeSchoolRates(districtRates.districts, 250000)).toEqual({
      count: 1013, low: 0.5628, high: 0.6254, lowCount: 118, highCount: 162,
      lowAmount: 1407, highAmount: 1563.5, difference: 156.5,
    });
  });
  it("rejects missing or malformed values rather than showing invented figures", () => {
    expect(() => summarizeSchoolRates([], 250000)).toThrow();
    expect(() => summarizeSchoolRates([{ mcr: "unknown" }], 250000)).toThrow();
    expect(() => summarizeSchoolRates([{ mcr: "0.5628" }], -1)).toThrow();
  });
});
