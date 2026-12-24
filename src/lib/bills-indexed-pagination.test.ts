import { beforeEach, describe, expect, it, vi } from "vitest";

const { fromMock, rpcMock } = vi.hoisted(() => ({ fromMock: vi.fn(), rpcMock: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: fromMock, rpc: rpcMock } }));

import { listBills, getBillFilterOptions, getRepresentativeLegislation } from "./bills";
import { clearPublicBillCache } from "./public-bill-cache";

type QueryResult = { data: unknown[] | null; count?: number | null; error?: Error | null };
type Call = { method: string; args: unknown[] };

function mockQuery(result: QueryResult) {
  const calls: Call[] = [];
  const builder: Record<string, any> = {};
  for (const method of ["select", "eq", "order", "range", "in", "or", "limit", "retry", "abortSignal"]) {
    builder[method] = (...args: unknown[]) => {
      calls.push({ method, args });
      return builder;
    };
  }
  builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject);
  return { builder, calls };
}

describe("bill directory pagination under the public API timeout", () => {

  it("retries a transient bill-sponsor directory timeout once, then hydrates only limited IDs", async () => {
    const sponsorQuery = mockQuery({ data: null });
    const hydration = mockQuery({ data: [{ id: "b1", bill_identifier: "HB 1", legislature_number: 89 }] });
    let attempts = 0;
    sponsorQuery.builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
      Promise.resolve(attempts++ === 0
        ? { data: null, error: Object.assign(new Error("statement timeout"), { code: "57014" }) }
        : { data: [{
            id: "s1", bill_id: "b1", sponsor_name: "Example Maker",
            sponsor_slug: "example-maker", sponsor_role: "author", chamber: "house",
          }], error: null }).then(resolve, reject);
    fromMock.mockReturnValueOnce(sponsorQuery.builder).mockReturnValueOnce(hydration.builder);
    const result = await getRepresentativeLegislation("example-maker");
    expect(result.bills).toEqual([{ id: "b1", bill_identifier: "HB 1", legislature_number: 89 }]);
    expect(attempts).toBe(2);
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(sponsorQuery.calls.find((call) => call.method === "select")?.args[0]).not.toContain("bills(");
    expect(sponsorQuery.calls).toContainEqual({ method: "limit", args: [100] });
    expect(hydration.calls).toContainEqual({ method: "in", args: ["id", ["b1"]] });
  });

  it("preserves sponsor date ordering even when bill hydration returns rows out of order", async () => {
    const sponsors = mockQuery({ data: [
      { id: "s2", bill_id: "b2", sponsor_name: "Example Maker", sponsor_slug: "example-maker" },
      { id: "s1", bill_id: "b1", sponsor_name: "Example Maker", sponsor_slug: "example-maker" },
    ] });
    const hydration = mockQuery({ data: [
      { id: "b1", bill_identifier: "HB 1" }, { id: "b2", bill_identifier: "HB 2" },
    ] });
    fromMock.mockReturnValueOnce(sponsors.builder).mockReturnValueOnce(hydration.builder);
    expect((await getRepresentativeLegislation("example-maker")).bills.map((bill: any) => bill.id)).toEqual(["b2", "b1"]);
    expect(hydration.calls).toContainEqual({ method: "in", args: ["id", ["b2", "b1"]] });
  });

  it("retries a transient sponsor bill-hydration timeout once", async () => {
    const sponsors = mockQuery({ data: [
      { id: "s1", bill_id: "b1", sponsor_name: "Example Maker", sponsor_slug: "example-maker" },
    ] });
    const hydration = mockQuery({ data: null });
    let attempts = 0;
    hydration.builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
      Promise.resolve(attempts++ === 0
        ? { data: null, error: Object.assign(new Error("statement timeout"), { code: "57014" }) }
        : { data: [{ id: "b1", bill_identifier: "HB 1" }], error: null }).then(resolve, reject);
    fromMock.mockReturnValueOnce(sponsors.builder).mockReturnValueOnce(hydration.builder);
    expect((await getRepresentativeLegislation("example-maker")).bills).toEqual([{ id: "b1", bill_identifier: "HB 1" }]);
    expect(attempts).toBe(2);
    expect(fromMock).toHaveBeenCalledTimes(2);
  });

  it("coalesces only the complete default substantive landing page for sixty seconds", async () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(2_000_000);
    try {
      const rows = Array.from({ length: 24 }, (_, i) => ({ id: String(i) }));
      const first = mockQuery({ data: rows, count: 10521 });
      fromMock.mockReturnValueOnce(first.builder);
      const filters = { kind: "substantive" as const, limit: 24, offset: 0 };
      const [a, b] = await Promise.all([listBills(filters), listBills(filters)]);
      expect(a).toEqual({ bills: rows, count: 10521 });
      expect(b).toEqual(a);
      expect(await listBills(filters)).toEqual(a);
      expect(fromMock).toHaveBeenCalledTimes(1);
      expect(first.calls.find(call => call.method === "select")?.args[1]).toEqual({ count: "exact" });
      const filtered = mockQuery({ data: [{ id: "filtered" }], count: 1 });
      fromMock.mockReturnValueOnce(filtered.builder);
      expect(await listBills({ ...filters, chamber: "senate" })).toEqual({ bills: [{ id: "filtered" }], count: 1 });
      now.mockReturnValue(2_060_001);
      const next = mockQuery({ data: rows, count: 10522 });
      fromMock.mockReturnValueOnce(next.builder);
      expect((await listBills(filters)).count).toBe(10522);
      expect(fromMock).toHaveBeenCalledTimes(3);
    } finally {
      now.mockRestore();
    }
  });

  it("rejects incomplete default results without caching or replaying canceled listing statements", async () => {
    const filters = { kind: "substantive" as const };
    const timeout = Object.assign(new Error("statement timeout"), { code: "57014" });
    fromMock.mockReturnValueOnce(mockQuery({ data: null, error: timeout }).builder);
    await expect(listBills(filters)).rejects.toThrow("statement timeout");
    expect(fromMock).toHaveBeenCalledTimes(1);
    fromMock.mockReturnValueOnce(mockQuery({ data: [], count: 10521 }).builder);
    await expect(listBills(filters)).rejects.toThrow("Default Bills exact result incomplete");
    expect(fromMock).toHaveBeenCalledTimes(2);
    fromMock.mockReturnValueOnce(mockQuery({ data: [{ id: "uncounted" }], count: null }).builder);
    await expect(listBills(filters)).rejects.toThrow("Default Bills exact result incomplete");
    expect(fromMock).toHaveBeenCalledTimes(3);
    // A valid zero is honest and remains uncached, unlike a missing count.
    fromMock.mockReturnValueOnce(mockQuery({ data: [], count: 0 }).builder);
    expect(await listBills(filters)).toEqual({ bills: [], count: 0 });
    expect(fromMock).toHaveBeenCalledTimes(4);
    fromMock.mockReturnValueOnce(mockQuery({ data: [{ id: "fresh" }], count: 1 }).builder);
    expect(await listBills(filters)).toEqual({ bills: [{ id: "fresh" }], count: 1 });
    expect(fromMock).toHaveBeenCalledTimes(5);
  });

  it("does not amplify a timed-out bill listing request", async () => {
    const timeout = Object.assign(new Error("statement timeout"), { code: "57014" });
    const query = mockQuery({ data: null, error: timeout });
    fromMock.mockReturnValueOnce(query.builder);
    await expect(listBills({ chamber: "senate", limit: 24, offset: 0 })).rejects.toThrow("statement timeout");
    expect(fromMock).toHaveBeenCalledTimes(1);
  });

  it("coalesces and briefly caches stable bill filter-option RPCs", async () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000_000);
    try {
      const firstRequest = mockQuery({
        data: [{ legislature_number: 89, session_code: "R", bill_type: "hb", chamber: "house" }],
        error: null,
      });
      rpcMock.mockReturnValue(firstRequest.builder);
      const [first, second] = await Promise.all([getBillFilterOptions(), getBillFilterOptions()]);
      expect(first).toEqual({
        legislatures: [{ value: 89, label: "89th Legislature · R" }],
        billTypes: ["hb"], chambers: ["house"], sessions: ["R"],
      });
      expect(second).toEqual(first);
      expect(await getBillFilterOptions()).toEqual(first);
      expect(rpcMock).toHaveBeenCalledTimes(1);

      now.mockReturnValue(1_300_001);
      const newRequest = mockQuery({
        data: [{ legislature_number: 90, session_code: "R", bill_type: "sb", chamber: "senate" }],
        error: null,
      });
      rpcMock.mockReturnValueOnce(newRequest.builder);
      expect((await getBillFilterOptions()).legislatures[0].value).toBe(90);
      for (const request of [firstRequest, newRequest]) {
        expect(request.calls).toContainEqual({ method:"retry", args:[false] });
        expect(request.calls).toContainEqual({ method:"abortSignal", args:[expect.any(AbortSignal)] });
      }
      expect(rpcMock).toHaveBeenCalledTimes(2);
    } finally {
      now.mockRestore();
    }
  });
  beforeEach(() => { fromMock.mockReset(); rpcMock.mockReset(); clearPublicBillCache(); });


  it("queries sponsor and subject with an exact server-side total", async () => {
    const request = mockQuery({
      data: [{ bill: { id: "89-2-hb-4", bill_identifier: "HB 4", session_code: "2" }, total_count: 33 }],
      error: null,
    });
    rpcMock.mockReturnValueOnce(request.builder);
    const result = await listBills({
      search: "property tax", sponsor: "Bettencourt", sessionCode: "2",
      legislature: 89, limit: 24, offset: 0,
    });
    expect(result.count).toBe(33);
    expect(result.bills).toHaveLength(1);
    expect(fromMock).not.toHaveBeenCalled();
    expect(rpcMock).toHaveBeenCalledWith("ktr_bill_search_page", expect.objectContaining({
      p_query: "property tax", p_sponsor: "Bettencourt", p_session: "2", p_legislature: 89,
    }));
    expect(request.calls).toEqual([
      { method: "retry", args: [false] },
      { method: "abortSignal", args: [expect.any(AbortSignal)] },
    ]);
  });

  it.each(["57014", "500", "503", "520"])("fails closed and never replays a failed required search RPC (%s)", async code => {
    const request = mockQuery({
      data: [{ bill: { id: "partial" }, total_count: 99 }],
      error: Object.assign(new Error("required search RPC failed"), { code }),
    });
    rpcMock.mockReturnValueOnce(request.builder);
    await expect(listBills({ search: "water" })).rejects.toThrow("required search RPC failed");
    expect(rpcMock).toHaveBeenCalledTimes(1);
    expect(fromMock).not.toHaveBeenCalled();
    expect(request.calls).toEqual([
      { method: "retry", args: [false] },
      { method: "abortSignal", args: [expect.any(AbortSignal)] },
    ]);
  });

  it("rejects a nominally successful search result delivered after the deadline", async () => {
    const controller = new AbortController();
    const clock = vi.spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
    const request = mockQuery({ data: null });
    request.builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
      Promise.resolve().then(() => {
        controller.abort(new Error("search deadline"));
        return { data: [{ bill: { id: "late" }, total_count: 99 }], error: null };
      }).then(resolve, reject);
    rpcMock.mockReturnValueOnce(request.builder);
    try {
      await expect(listBills({ search: "water" })).rejects.toThrow("search deadline");
      expect(rpcMock).toHaveBeenCalledTimes(1);
      expect(fromMock).not.toHaveBeenCalled();
      expect(clock).toHaveBeenCalledTimes(1);
      expect(clock).toHaveBeenCalledWith(10_000);
      expect(request.calls).toEqual([
        { method: "retry", args: [false] },
        { method: "abortSignal", args: [controller.signal] },
      ]);
    } finally {
      clock.mockRestore();
    }
  });

  it("keeps first-page requests as one query with exact totals", async () => {
    const first = mockQuery({ data: [{ id: "a", caption: "First bill" }], count: 12786 });
    fromMock.mockReturnValueOnce(first.builder);
    const result = await listBills({ limit: 24, offset: 0 });
    expect(result).toEqual({ bills: [{ id: "a", caption: "First bill" }], count: 12786 });
    expect(fromMock).toHaveBeenCalledTimes(1);
    expect(first.calls.find((call) => call.method === "select")?.args[0]).toContain("caption");
    expect(first.calls.find((call) => call.method === "select")?.args[1]).toEqual({ count: "exact" });
  });

  it("uses the indexed IDs before hydrating deep Senate pages and restores stable sorting", async () => {
    const first = mockQuery({ data: [{ id: "b" }, { id: "a" }], count: 4260 });
    const second = mockQuery({ data: [{ id: "a", caption: "Alpha" }, { id: "b", caption: "Bravo" }] });
    fromMock.mockReturnValueOnce(first.builder).mockReturnValueOnce(second.builder);
    const result = await listBills({ chamber: "senate", limit: 24, offset: 3936 });
    expect(result).toEqual({
      bills: [{ id: "b", caption: "Bravo" }, { id: "a", caption: "Alpha" }],
      count: 4260,
    });
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(first.calls.find((call) => call.method === "select")?.args).toEqual(["id", { count: "exact" }]);
    expect(first.calls.find((call) => call.method === "range")?.args).toEqual([3936, 3959]);
    expect(first.calls).toContainEqual({ method: "eq", args: ["is_active", true] });
    expect(first.calls).toContainEqual({ method: "eq", args: ["chamber", "senate"] });
    expect(second.calls.find((call) => call.method === "select")?.args[0]).toContain("caption");
    expect(second.calls).toContainEqual({ method: "in", args: ["id", ["b", "a"]] });
  });

  it("hydrates deep Legislature 89 results via indexed IDs without losing pagination count or order", async () => {
    const first = mockQuery({ data: [{ id: "b" }, { id: "a" }], count: 12786 });
    const hydration = mockQuery({ data: [{ id: "a", caption: "A" }, { id: "b", caption: "B" }] });
    fromMock.mockReturnValueOnce(first.builder).mockReturnValueOnce(hydration.builder);
    const result = await listBills({ legislature: 89, limit: 24, offset: 12336 });
    expect(result).toEqual({ bills: [{ id: "b", caption: "B" }, { id: "a", caption: "A" }], count: 12786 });
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(first.calls.find((call) => call.method === "select")?.args).toEqual(["id", { count: "exact" }]);
    expect(first.calls).toContainEqual({ method: "eq", args: ["legislature_number", 89] });
    expect(first.calls).toContainEqual({ method: "range", args: [12336, 12359] });
    expect(hydration.calls).toContainEqual({ method: "in", args: ["id", ["b", "a"]] });
  });

  it("hydrates deep House committee-status results using existing status and chamber indexes", async () => {
    const first = mockQuery({ data: [{ id: "z" }, { id: "y" }], count: 5285 });
    const hydration = mockQuery({ data: [{ id: "y", caption: "Y" }, { id: "z", caption: "Z" }] });
    fromMock.mockReturnValueOnce(first.builder).mockReturnValueOnce(hydration.builder);
    const result = await listBills({ chamber: "house", status: "in-committee", limit: 24, offset: 4944 });
    expect(result).toEqual({ bills: [{ id: "z", caption: "Z" }, { id: "y", caption: "Y" }], count: 5285 });
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(first.calls.find((call) => call.method === "select")?.args).toEqual(["id", { count: "exact" }]);
    expect(first.calls).toContainEqual({ method: "eq", args: ["chamber", "house"] });
    expect(first.calls).toContainEqual({ method: "in", args: [
      "current_status_code", ["in-committee", "referred-to-committee", "scheduled-for-hearing", "reported-from-committee"],
    ] });
    expect(first.calls).toContainEqual({ method: "range", args: [4944, 4967] });
    expect(hydration.calls).toContainEqual({ method: "in", args: ["id", ["z", "y"]] });
  });

  it("uses the status index for deep status-only pages and preserves order, count and mapped status codes", async () => {
    const first = mockQuery({ data: [{ id: "b" }, { id: "a" }], count: 7458 });
    const hydration = mockQuery({ data: [{ id: "a", caption: "A" }, { id: "b", caption: "B" }] });
    fromMock.mockReturnValueOnce(first.builder).mockReturnValueOnce(hydration.builder);
    const result = await listBills({ status: "in-committee", limit: 24, offset: 6912 });
    expect(result).toEqual({ bills: [{ id: "b", caption: "B" }, { id: "a", caption: "A" }], count: 7458 });
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(first.calls.find((call) => call.method === "select")?.args).toEqual(["id", { count: "exact" }]);
    expect(first.calls).toContainEqual({ method: "in", args: [
      "current_status_code", ["in-committee", "referred-to-committee", "scheduled-for-hearing", "reported-from-committee"],
    ] });
    expect(first.calls).toContainEqual({ method: "range", args: [6912, 6935] });
    expect(hydration.calls).toContainEqual({ method: "in", args: ["id", ["b", "a"]] });
  });

  it("hydrates deep default substantive committee pages from IDs before full bill rows", async () => {
    const first = mockQuery({ data: [{ id: "b" }, { id: "a" }], count: 8000 });
    const hydration = mockQuery({ data: [{ id: "a", caption: "Alpha" }, { id: "b", caption: "Bravo" }] });
    fromMock.mockReturnValueOnce(first.builder).mockReturnValueOnce(hydration.builder);
    const result = await listBills({ kind: "substantive", status: "in-committee", legislature: 89, offset: 7536, limit: 24 });
    expect(result).toEqual({ bills: [{ id: "b", caption: "Bravo" }, { id: "a", caption: "Alpha" }], count: 8000 });
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(first.calls.find((call) => call.method === "select")?.args).toEqual(["id", { count: "exact" }]);
    expect(first.calls).toContainEqual({ method: "in", args: ["bill_type", ["hb", "sb"]] });
    expect(first.calls).toContainEqual({ method: "eq", args: ["legislature_number", 89] });
    expect(first.calls).toContainEqual({ method: "range", args: [7536, 7559] });
    expect(hydration.calls).toContainEqual({ method: "in", args: ["id", ["b", "a"]] });
  });

  it("filters substantive statutes separately from nonstatutory measures", async () => {
    const query = mockQuery({ data: [{ id: "statute" }], count: 1 });
    fromMock.mockReturnValueOnce(query.builder);
    expect((await listBills({ kind: "substantive" })).count).toBe(1);
    expect(query.calls).toContainEqual({ method: "in", args: ["bill_type", ["hb", "sb"]] });
    expect(query.calls.find(call => call.method === "select")?.args[1]).toEqual({ count: "exact" });
    fromMock.mockReset();
    const resolutions = mockQuery({ data: [{ id: "resolution" }], count: 1 });
    fromMock.mockReturnValueOnce(resolutions.builder);
    await listBills({ kind: "resolutions", status: "adopted" });
    expect(resolutions.calls).toContainEqual({ method: "in", args: ["bill_type", ["hcr", "scr", "hr", "sr", "hjr", "sjr"]] });
    expect(resolutions.calls).toContainEqual({ method: "in", args: ["current_status_code", ["adopted", "signed-resolution", "proposed-amendment"]] });
  });

  it("keeps short status-only pages as a single query", async () => {
    const first = mockQuery({ data: [{ id: "x", caption: "X" }], count: 7458 });
    fromMock.mockReturnValueOnce(first.builder);
    expect(await listBills({ status: "in-committee", offset: 24 })).toEqual({
      bills: [{ id: "x", caption: "X" }], count: 7458,
    });
    expect(fromMock).toHaveBeenCalledTimes(1);
    expect(first.calls.find((call) => call.method === "select")?.args[0]).toContain("caption");
  });

  it("keeps unprofiled combined and bill-type filters as one query", async () => {
    for (const filters of [{ chamber: "house", billType: "hb" }, { legislature: 89, chamber: "senate" },
      { status: "in-committee", legislature: 89 }, { status: "signed", billType: "hb" }]) {
      fromMock.mockReset();
      const first = mockQuery({ data: [{ id: "original" }], count: 1 });
      fromMock.mockReturnValueOnce(first.builder);
      const result = await listBills({ ...filters, offset: 800 });
      expect(result).toEqual({ bills: [{ id: "original" }], count: 1 });
      expect(fromMock).toHaveBeenCalledTimes(1);
      expect(first.calls.find((call) => call.method === "select")?.args[0]).toContain("caption");
    }
  });

  it("recovers a PostgREST unsatisfiable deep Senate range without masking other errors", async () => {
    const query = mockQuery({ data: null });
    let requests = 0;
    query.builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
      Promise.resolve(requests++ === 0
        ? { data: null, error: Object.assign(new Error("Requested range not satisfiable"), { code: "PGRST103" }) }
        : { data: [{ id: "first-senate-bill" }], count: 3202, error: null }).then(resolve, reject);
    fromMock.mockReturnValueOnce(query.builder);
    expect(await listBills({ chamber: "senate", kind: "substantive", offset: 3936 })).toEqual({
      bills: [], count: 3202,
    });
    expect(fromMock).toHaveBeenCalledTimes(1);
    expect(query.calls.filter(call => call.method === "range")).toEqual([
      { method: "range", args: [3936, 3959] },
      { method: "range", args: [0, 0] },
    ]);
    expect(query.calls).toContainEqual({ method: "in", args: ["bill_type", ["hb", "sb"]] });
  });

  it("does not issue a hydration query for an out-of-range deep page", async () => {
    const first = mockQuery({ data: [], count: 4260 });
    fromMock.mockReturnValueOnce(first.builder);
    expect(await listBills({ offset: 999999, chamber: "senate" })).toEqual({ bills: [], count: 4260 });
    expect(fromMock).toHaveBeenCalledTimes(1);
  });

  it("preserves exact counts for deep filtered searches with a single RLS RPC", async () => {
    const request = mockQuery({
      data: [{ bill: { id: "match" }, total_count: 1 }],
      error: null,
    });
    rpcMock.mockReturnValueOnce(request.builder);
    expect(await listBills({ offset: 800, search: "water" })).toEqual({ bills: [{ id: "match" }], count: 1 });
    expect(fromMock).not.toHaveBeenCalled();
    expect(rpcMock).toHaveBeenCalledWith("ktr_bill_search_page", expect.objectContaining({
      p_query: "water", p_offset: 800,
    }));
    expect(request.calls).toEqual([
      { method: "retry", args: [false] },
      { method: "abortSignal", args: [expect.any(AbortSignal)] },
    ]);
  });

  it("surfaces failures from either stage instead of inventing a partial bill list", async () => {
    const failingIndex = mockQuery({ data: null, error: new Error("index lookup failed") });
    fromMock.mockReturnValueOnce(failingIndex.builder);
    await expect(listBills({ offset: 999 })).rejects.toThrow("index lookup failed");
    expect(fromMock).toHaveBeenCalledTimes(1);

    fromMock.mockReset();
    const first = mockQuery({ data: [{ id: "a" }], count: 1 });
    const failingHydration = mockQuery({ data: null, error: new Error("hydration failed") });
    fromMock.mockReturnValueOnce(first.builder).mockReturnValueOnce(failingHydration.builder);
    await expect(listBills({ offset: 999 })).rejects.toThrow("hydration failed");
  });
});

describe("deep substantive committee exact snapshot", () => {
  const opts = { status: "in-committee", chamber: "house", kind: "substantive" as const, offset: 3528 };
  beforeEach(() => { fromMock.mockReset(); rpcMock.mockReset(); clearPublicBillCache(); });
  const rows = Array.from({ length: 24 }, (_, i) => ({ id: "deep-" + i }));
  const response = (data: unknown, error: Error | null = null) =>
    mockQuery({ data: data as any, error });
  it("uses one exact no-replay RPC and returns ordered rows and total", async () => {
    const q = response({ count: 5970, bills: rows });
    rpcMock.mockReturnValueOnce(q.builder);
    expect(await listBills(opts)).toEqual({ count: 5970, bills: rows });
    expect(rpcMock).toHaveBeenCalledWith("ktr_bill_deep_committee_page", { p_chamber: "house", p_offset: 3528 });
    expect(rpcMock).toHaveBeenCalledTimes(1);
    expect(fromMock).not.toHaveBeenCalled();
    expect(q.calls).toEqual([{ method: "retry", args: [false] }, { method: "abortSignal", args: [expect.any(AbortSignal)] }]);
  });
  it("retains exact total on an exhausted page", async () => {
    rpcMock.mockReturnValueOnce(response({ count: 2233, bills: [] }).builder);
    expect(await listBills({ ...opts, chamber: "senate" })).toEqual({ count: 2233, bills: [] });
    expect(fromMock).not.toHaveBeenCalled();
  });
  it.each([null, { count: 5970, bills: [] }, { count: NaN, bills: [] }, { count: 5970, bills: rows.map(() => ({id:"same"})) }])("rejects malformed or partial success %#", async data => {
    rpcMock.mockReturnValueOnce(response(data).builder);
    await expect(listBills(opts)).rejects.toThrow("Invalid exact deep committee page response");
    expect(rpcMock).toHaveBeenCalledTimes(1);
    expect(fromMock).not.toHaveBeenCalled();
  });
  it("does not replay statement timeouts or return partial payloads", async () => {
    rpcMock.mockReturnValueOnce(response({ count: 5970, bills: rows }, Object.assign(new Error("statement timeout"), {code:"57014"})).builder);
    await expect(listBills(opts)).rejects.toThrow("statement timeout");
    expect(rpcMock).toHaveBeenCalledTimes(1);
    expect(fromMock).not.toHaveBeenCalled();
  });
  it("rejects late nominal success with the same deadline", async () => {
    const controller = new AbortController();
    const clock = vi.spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
    try {
      const q = response(null);
      q.builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
        Promise.resolve().then(() => {
          controller.abort(new Error("directory deadline"));
          return { data: { count: 5970, bills: rows } as any, error: null };
        }).then(resolve, reject);
      rpcMock.mockReturnValueOnce(q.builder);
      await expect(listBills(opts)).rejects.toThrow("directory deadline");
      expect(clock).toHaveBeenCalledTimes(1);
      expect(clock).toHaveBeenCalledWith(10000);
      expect(rpcMock).toHaveBeenCalledTimes(1);
      expect(fromMock).not.toHaveBeenCalled();
    } finally { clock.mockRestore(); }
  });
});

describe("public committee/chamber short coalescing", () => {
  const opts = { status: "in-committee", chamber: "house", kind: "substantive" as const, offset: 144 };
  beforeEach(() => { clearPublicBillCache(); fromMock.mockReset(); });
  it("shares one bounded exact-count request and retains filter and order arguments", async () => {
    const exact = mockQuery({ data: [{ id: "last" }], count: 145 });
    fromMock.mockReturnValueOnce(exact.builder);
    const pair = await Promise.all([listBills(opts), listBills(opts)]);
    expect(pair).toEqual([{ bills: [{ id: "last" }], count: 145 }, { bills: [{ id: "last" }], count: 145 }]);
    expect(fromMock).toHaveBeenCalledTimes(1);
    expect(exact.calls).toContainEqual({ method: "range", args: [144, 167] });
    expect(exact.calls).toContainEqual({ method: "eq", args: ["chamber", "house"] });
    expect(exact.calls).toContainEqual({ method: "in", args: ["bill_type", ["hb", "sb"]] });
    expect(exact.calls).toContainEqual({ method: "in", args: ["current_status_code", ["in-committee", "referred-to-committee", "scheduled-for-hearing", "reported-from-committee"]] });
    expect(exact.calls).toContainEqual({ method: "retry", args: [false] });
    expect(exact.calls.find(x => x.method === "select")?.args[1]).toEqual({ count: "exact" });
  });
  it("separates chamber and offset; after expiry an error does not replay or return old data", async () => {
    const time = vi.spyOn(Date, "now").mockReturnValue(0);
    try {
      const hit = mockQuery({ data: [{ id: "last" }], count: 145 });
      const other = mockQuery({ data: [], count: 130 });
      const first = mockQuery({ data: [{ id: "first" }], count: 1 });
      const err = mockQuery({ data: null, error: new Error("gateway failure") });
      fromMock.mockReturnValueOnce(hit.builder).mockReturnValueOnce(other.builder).mockReturnValueOnce(first.builder).mockReturnValueOnce(err.builder);
      expect((await listBills(opts)).count).toBe(145);
      expect((await listBills({ ...opts, chamber: "senate" })).count).toBe(130);
      expect((await listBills({ ...opts, offset: 0 })).count).toBe(1);
      time.mockReturnValue(15_001);
      await expect(listBills(opts)).rejects.toThrow("gateway failure");
      expect(fromMock).toHaveBeenCalledTimes(4);
      expect(err.calls.filter(x => x.method === "retry")).toEqual([{ method: "retry", args: [false] }]);
    } finally { time.mockRestore(); }
  });
});

describe("bounded public directory selection, range recovery and hydration", () => {
  const page = Array.from({ length: 24 }, (_, i) => ({ id: `b${i}` }));
  const timeout = Object.assign(new Error("statement timeout"), { code: "57014" });
  const rangeError = Object.assign(new Error("Requested range not satisfiable"), { code: "PGRST103" });
  const signals = (mock: ReturnType<typeof mockQuery>) =>
    mock.calls.filter(call => call.method === "abortSignal").map(call => call.args[0]);
  beforeEach(() => { clearPublicBillCache(); fromMock.mockReset(); rpcMock.mockReset(); });

  it("bounds a previously uncached ordinary substantive page without modifying filters, count or sort", async () => {
    const select = mockQuery({ data: page, count: 49 });
    fromMock.mockReturnValueOnce(select.builder);
    expect(await listBills({ kind: "substantive", chamber: "house", offset: 24 }))
      .toEqual({ bills: page, count: 49 });
    expect(fromMock).toHaveBeenCalledTimes(1);
    expect(select.calls).toContainEqual({ method: "retry", args: [false] });
    expect(signals(select)).toEqual([expect.any(AbortSignal)]);
    expect(select.calls).toContainEqual({ method: "range", args: [24, 47] });
    expect(select.calls).toContainEqual({ method: "in", args: ["bill_type", ["hb", "sb"]] });
    expect(select.calls).toContainEqual({ method: "eq", args: ["chamber", "house"] });
    expect(select.calls).toContainEqual({ method: "order", args: ["last_action_date", { ascending: false, nullsFirst: false }] });
    expect(select.calls).toContainEqual({ method: "order", args: ["id", { ascending: true }] });
    expect(select.calls.find(call => call.method === "select")?.args[1]).toEqual({ count: "exact" });
  });

  it("shares one deadline across ordinary deep index selection and ordered hydration", async () => {
    const select = mockQuery({ data: page, count: 505 });
    const hydrate = mockQuery({ data: [...page].reverse() });
    fromMock.mockReturnValueOnce(select.builder).mockReturnValueOnce(hydrate.builder);
    expect(await listBills({ kind: "substantive", offset: 480 })).toEqual({ bills: page, count: 505 });
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(select.calls).toContainEqual({ method: "retry", args: [false] });
    expect(hydrate.calls).toContainEqual({ method: "retry", args: [false] });
    expect(signals(select)).toEqual([expect.any(AbortSignal)]);
    expect(signals(hydrate)).toEqual(signals(select));
    expect(hydrate.calls).toContainEqual({ method: "in", args: ["id", page.map(row => row.id)] });
  });

  it.each([57014, 500, 503, 520])("does not replay an ordinary directory failure (%s)", async code => {
    const failure = Object.assign(new Error("required directory failed"), { code: String(code) });
    const select = mockQuery({ data: null, error: failure });
    fromMock.mockReturnValueOnce(select.builder);
    await expect(listBills({ offset: 24 })).rejects.toThrow("required directory failed");
    expect(fromMock).toHaveBeenCalledTimes(1);
    expect(select.calls.filter(call => call.method === "retry")).toEqual([{ method: "retry", args: [false] }]);
    expect(select.calls.filter(call => call.method === "range")).toEqual([{ method: "range", args: [24, 47] }]);
  });

  it("uses the same no-retry deadline for the only permitted range recovery", async () => {
    const probe = mockQuery({ data: null });
    let requests = 0;
    probe.builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
      Promise.resolve(requests++ === 0 ? { data: null, error: rangeError } : { data: [page[0]], count: 32 }).then(resolve, reject);
    fromMock.mockReturnValueOnce(probe.builder);
    expect(await listBills({ offset: 480 })).toEqual({ bills: [], count: 32 });
    expect(requests).toBe(2);
    expect(fromMock).toHaveBeenCalledTimes(1);
    expect(signals(probe)).toHaveLength(2);
    expect(signals(probe)[0]).toBe(signals(probe)[1]);
    expect(probe.calls.filter(call => call.method === "retry")).toEqual([
      { method: "retry", args: [false] }, { method: "retry", args: [false] },
    ]);
  });

  it.each([null, 700])("does not convert an unproven range count (%s) into a false 404", async count => {
    const probe = mockQuery({ data: null });
    let attempts = 0;
    probe.builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
      Promise.resolve(attempts++ === 0 ? { data: null, error: rangeError } : { data: [page[0]], count }).then(resolve, reject);
    fromMock.mockReturnValueOnce(probe.builder);
    await expect(listBills({ offset: 480 })).rejects.toThrow("Requested range not satisfiable");
    expect(attempts).toBe(2);
  });

  it("does not probe a first-page range error", async () => {
    const select = mockQuery({ data: null, error: rangeError });
    fromMock.mockReturnValueOnce(select.builder);
    await expect(listBills({ offset: 0 })).rejects.toThrow("Requested range not satisfiable");
    expect(select.calls.filter(call => call.method === "range")).toHaveLength(1);
  });

  it("does not return partial data carried alongside a hydration timeout", async () => {
    const select = mockQuery({ data: page, count: 505 });
    const hydrate = mockQuery({ data: [page[0]], error: timeout });
    fromMock.mockReturnValueOnce(select.builder).mockReturnValueOnce(hydrate.builder);
    await expect(listBills({ offset: 480 })).rejects.toThrow("statement timeout");
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(signals(hydrate)).toEqual(signals(select));
  });

  it.each(["selection", "range", "hydration"])("rejects a late nominally successful %s response after the deadline", async phase => {
    const controller = new AbortController();
    const clock = vi.spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
    const select = mockQuery({ data: page, count: 505 });
    const hydrate = mockQuery({ data: [...page].reverse() });
    let requests = 0;
    const late = () => { controller.abort(new Error("directory deadline")); };
    try {
      if (phase === "selection") {
        select.builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
          Promise.resolve().then(() => { late(); return { data: page, count: 505 }; }).then(resolve, reject);
        fromMock.mockReturnValueOnce(select.builder);
      } else if (phase === "range") {
        select.builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
          Promise.resolve().then(() => requests++ === 0
            ? { data: null, error: rangeError }
            : (late(), { data: [page[0]], count: 32 })).then(resolve, reject);
        fromMock.mockReturnValueOnce(select.builder);
      } else {
        hydrate.builder.then = (resolve: (result: QueryResult) => unknown, reject: (error: unknown) => unknown) =>
          Promise.resolve().then(() => { late(); return { data: [...page].reverse() }; }).then(resolve, reject);
        fromMock.mockReturnValueOnce(select.builder).mockReturnValueOnce(hydrate.builder);
      }
      await expect(listBills({ offset: 480 })).rejects.toThrow("directory deadline");
      expect(clock).toHaveBeenCalledTimes(1);
      expect(clock).toHaveBeenCalledWith(10000);
      expect(fromMock).toHaveBeenCalledTimes(phase === "hydration" ? 2 : 1);
      if (phase === "range") expect(requests).toBe(2);
      if (phase === "hydration") expect(signals(hydrate)).toEqual(signals(select));
    } finally { clock.mockRestore(); }
  });
});
