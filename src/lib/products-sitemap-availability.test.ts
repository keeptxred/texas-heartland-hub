import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const fixture = vi.hoisted(() => ({ from: vi.fn(), select: vi.fn(), eq: vi.fn(), order: vi.fn(), limit: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => ({ handler: (fn: unknown) => fn }) }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => fixture }));
import { getProducts } from "./products.functions";
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("SUPABASE_URL", "https://fixture.example.test");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "fixture");
  for (const chain of [fixture.from, fixture.select, fixture.eq, fixture.order]) chain.mockReturnValue(fixture);
});
afterEach(() => vi.unstubAllEnvs());
describe("live product catalog completeness", () => {
  it("marks only a successful zero-row response as confirmed empty", async () => {
    fixture.limit.mockResolvedValueOnce({ data: [], error: null });
    expect(await getProducts()).toMatchObject({ isFallback: true, catalogEmpty: true });
    for (const result of [{ data: null, error: { message: "timeout" } }, { data: [], error: { message: "error" } }, { data: null, error: null }, {data: {}, error:null}]) {
      fixture.limit.mockResolvedValueOnce(result);
      const unavailable = await getProducts();
      expect(unavailable.isFallback).toBe(true);
      expect(unavailable.catalogEmpty).toBeUndefined();
    }
    fixture.limit.mockRejectedValueOnce(new Error("network"));
    expect((await getProducts()).catalogEmpty).toBeUndefined();
    vi.stubEnv("SUPABASE_URL", "");
    expect((await getProducts()).catalogEmpty).toBeUndefined();
  });
  it("keeps real catalog eligibility query and sync date intact", async () => {
    fixture.limit.mockResolvedValueOnce({ data: [{id:"real",title:"Verified",image_url:"/real.png",price:12,variants:[],synced_at:"2026-12-18"}], error:null });
    expect(await getProducts()).toMatchObject({isFallback:false,products:[{id:"real",syncedAt:"2026-12-18"}]});
    expect(fixture.eq).toHaveBeenCalledExactlyOnceWith("publish_keeptxred", true);
    expect(fixture.limit).toHaveBeenCalledExactlyOnceWith(120);
  });
});
