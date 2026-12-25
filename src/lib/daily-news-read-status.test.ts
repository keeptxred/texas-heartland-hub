import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const fixture = vi.hoisted(() => ({ regular: false, breaking: false }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => ({ handler: (fn: unknown) => fn }) }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: () => {
      let breaking = false;
      const query = {
        select: () => query,
        eq: (key: string) => { if (key === "is_breaking") breaking = true; return query; },
        gte: () => query,
        order: () => query,
        range: async () => ({ data: [], error: fixture.regular ? new Error("read failed") : null }),
        limit: async () => ({ data: [], error: breaking && fixture.breaking ? new Error("read failed") : null }),
      };
      return query;
    },
  }),
}));
import { getDailyArticles } from "./daily-news.functions";
describe("daily newsroom server read status", () => {
  beforeEach(() => {
    fixture.regular = false;
    fixture.breaking = false;
    vi.stubEnv("SUPABASE_URL", "https://test.invalid");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "test-key");
  });
  afterEach(() => vi.unstubAllEnvs());
  it("reports successful empty separately from errors in each actual read", async () => {
    for (const [regular, breaking, expected] of [
      [false, false, "complete"],
      [true, false, "partial"],
      [false, true, "partial"],
      [true, true, "unavailable"],
    ] as const) {
      fixture.regular = regular;
      fixture.breaking = breaking;
      const result = await getDailyArticles();
      expect(result.articles).toEqual([]);
      expect(result.readStatus).toBe(expected);
      expect(Number.isFinite(Date.parse(result.checkedAt))).toBe(true);
    }
  });
  it("reports missing read configuration as unavailable rather than no news", async () => {
    vi.stubEnv("SUPABASE_URL", "");
    expect((await getDailyArticles()).readStatus).toBe("unavailable");
  });
});
