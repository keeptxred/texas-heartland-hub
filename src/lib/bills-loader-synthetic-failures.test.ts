import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/bills/index";

const billRequests = vi.hoisted(() => ({
  listBills: vi.fn(),
  getBillFilterOptions: vi.fn(),
}));
vi.mock("@/lib/bills", () => ({ ...billRequests, SITE_URL: "https://keeptxred.com" }));
vi.mock("@/components/bills/BillDetailPanel", () => ({ BillDetailPanel: () => null }));

type Phase = "required-page" | "optional-facets";
type Observation = { phase: Phase; elapsedMs: number; status: 200 | 500; sqlstate: "57014" | null };
const emptyOptions = { legislatures: [], billTypes: [], chambers: [] };
const validOptions = { legislatures: [{ value: 89, label: "89th" }], billTypes: ["hb"], chambers: ["house"] };
const billPage = { bills: [{ id: "fixture-bill" }], count: 27 };
const deps = { q: "", status: "", legislature: 0, chamber: "", billType: "", session: "", sponsor: "", sort: "latest", kind: "substantive", page: 1 };
const runLoader = () => {
  const loader = Route.options.loader;
  if (typeof loader !== "function") throw new Error("Expected the real Bills functional route loader");
  return loader({ deps } as never);
};

// Only the test transport observes metadata. Neither live requests nor an actual
// database are involved, and no error bodies/keys/addresses are retained.
function transport<T>(observations: Observation[], phase: Phase, elapsedMs: number, value: T, failed = false) {
  const timeout = Object.assign(new Error("fixture timeout"), { status: 500, code: "57014" });
  return {
    timeout,
    load: async () => {
      // Deterministic synthetic transport duration; not a gateway or database benchmark.
      await Promise.resolve();
      observations.push({ phase, elapsedMs, status: failed ? 500 : 200, sqlstate: failed ? "57014" : null });
      if (failed) throw timeout;
      return value;
    },
  };
}

beforeEach(() => {
  billRequests.listBills.mockReset();
  billRequests.getBillFilterOptions.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("Bills loader, isolated synthetic timeout controls", () => {
  it("permits one exact page and degrades only the independently failed optional facets", async () => {
    const observations: Observation[] = [];
    billRequests.listBills.mockImplementationOnce(transport(observations, "required-page", 18, billPage).load);
    billRequests.getBillFilterOptions.mockImplementationOnce(transport(observations, "optional-facets", 3100, validOptions, true).load);
    expect(await runLoader()).toEqual({ ...billPage, options: emptyOptions, search: deps });
    expect(billRequests.listBills).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ limit: 24, offset: 0, kind: "substantive" }));
    expect(billRequests.getBillFilterOptions).toHaveBeenCalledTimes(1);
    expect(observations).toEqual([
      { phase: "required-page", elapsedMs: 18, status: 200, sqlstate: null },
      { phase: "optional-facets", elapsedMs: 3100, status: 500, sqlstate: "57014" },
    ]);
  });

  it.each([false, true])("never substitutes results when the required page fails (optional failure %s)", async (optionalFailed) => {
    const observations: Observation[] = [];
    const required = transport(observations, "required-page", 3250, billPage, true);
    billRequests.listBills.mockImplementationOnce(required.load);
    billRequests.getBillFilterOptions.mockImplementationOnce(transport(observations, "optional-facets", 3100, validOptions, optionalFailed).load);
    await expect(runLoader()).rejects.toBe(required.timeout);
    expect(billRequests.listBills).toHaveBeenCalledTimes(1);
    expect(billRequests.getBillFilterOptions).toHaveBeenCalledTimes(1);
    expect(observations).toEqual([
      { phase: "required-page", elapsedMs: 3250, status: 500, sqlstate: "57014" },
      { phase: "optional-facets", elapsedMs: 3100, status: optionalFailed ? 500 : 200, sqlstate: optionalFailed ? "57014" : null },
    ]);
  });
});
