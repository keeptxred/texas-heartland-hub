import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TEXAS_BUSINESS_FY26_RELEASE, TEXAS_BUSINESS_FY26_REVENUE, TEXAS_BUSINESS_SOURCE_REVIEWED_AT } from "../data/texas-business-authority";
import { INDEXED_RECOVERY_LASTMOD } from "./indexed-recovery-lastmod";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("Recovery 3 energy and business worked examples", () => {
  it("compares October hourly ERCOT peaks, identifies provisional data and links both underlying records", () => {
    const route = read("../routes/texas-energy.tsx");
    const inputs = route.match(/october2025: (\d+), october2026: (\d+)/);
    expect(inputs?.slice(1)).toEqual(["75904", "81487"]);
    const prior = Number(inputs?.[1]);
    const current = Number(inputs?.[2]);
    expect(current - prior).toBe(5583);
    expect(((current - prior) / prior * 100).toFixed(1)).toBe("7.4");
    expect(route).toContain("LOAD_RISE_MW / OCTOBER_LOAD_MW.october2025");
    expect(route).toContain("maximum net system hourly load");
    expect(route).toContain("a preliminary figure in that report");
    expect(route).toContain("/ERCOT-Monthly-Operational-Overview-October-2026.pdf#page=7");
    expect(route).toContain("/peak-demand-home.htm");
    expect(route).toContain("not statewide electricity use, total monthly generation or evidence of an outage");
    expect(INDEXED_RECOVERY_LASTMOD["/texas-energy"]).toBe("2026-12-17");
  });

  it("uses All Funds tax collections rather than All Funds revenue and preserves broad review provenance", () => {
    expect(TEXAS_BUSINESS_FY26_REVENUE).toEqual({ salesTaxBillions: 52.24, allFundsTaxBillions: 88.23, allFundsRevenueBillions: 188.89 });
    expect((TEXAS_BUSINESS_FY26_REVENUE.salesTaxBillions / TEXAS_BUSINESS_FY26_REVENUE.allFundsTaxBillions * 100).toFixed(1)).toBe("59.2");
    const view = read("../components/texas-business-view.tsx");
    expect(view).toContain("salesTaxBillions / TEXAS_BUSINESS_FY26_REVENUE.allFundsTaxBillions");
    expect(view).toContain("not the ${TEXAS_BUSINESS_FY26_REVENUE.allFundsRevenueBillions.toFixed(2)}");
    expect(view).toContain("not the share of state spending, local sales-tax receipts");
    expect(view).toContain("href={TEXAS_BUSINESS_FY26_RELEASE}");
    expect(TEXAS_BUSINESS_FY26_RELEASE).toContain("/20260911-");
    expect(TEXAS_BUSINESS_SOURCE_REVIEWED_AT).toBe("2026-12-03");
    expect(INDEXED_RECOVERY_LASTMOD["/texas-business"]).toBe("2026-12-17");
  });
});
