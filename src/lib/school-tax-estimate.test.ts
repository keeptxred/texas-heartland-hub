import { describe, expect, it } from "vitest";
import { estimateSchoolTax } from "./school-tax-estimate";

describe("school tax estimate", () => {
  it("matches the worked example without deducting a certified exemption twice", () => {
    const gross = estimateSchoolTax("appraised", "350000", "140000", "0.7254", "0.20");
    const net = estimateSchoolTax("taxable", "210000", "140000", "0.7254", "0.20");
    expect(gross?.taxable).toBe(210000);
    expect(gross?.total).toBeCloseTo(1943.34, 2);
    expect(net).toEqual(gross);
  });
  it("ignores the unused exemption field in certified-value mode", () => {
    expect(estimateSchoolTax("taxable", "210000", "", "0.7254", "0.20")?.total).toBeCloseTo(1943.34, 2);
  });
  it("floors negative taxable value at zero, and accepts a valid zero rate", () => {
    expect(estimateSchoolTax("appraised", "100000", "140000", "0.7", "0.2")?.total).toBe(0);
    expect(estimateSchoolTax("taxable", "210000", "", "0", "0")?.total).toBe(0);
  });
  it("rejects missing, negative, nonfinite, excessive rates and overflowing results", () => {
    for (const input of ["", "-1", "Infinity", "NaN"]) {
      expect(estimateSchoolTax("taxable", input, "", "0.7", "0.2")).toBeNull();
      expect(estimateSchoolTax("appraised", "350000", input, "0.7", "0.2")).toBeNull();
    }
    expect(estimateSchoolTax("taxable", "210000", "", "5.01", "0.2")).toBeNull();
    expect(estimateSchoolTax("taxable", "1e308", "", "5", "5")).toBeNull();
  });
});
