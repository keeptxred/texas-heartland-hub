import { createClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { boundBillDirectoryRequest } from "./bill-directory-transport";

const clientWith = (fetch: typeof globalThis.fetch) => createClient("https://fixture.invalid", "isolated-test-key", {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch },
});

describe("directory request transport: disposable SDK fixtures", () => {
  it("preserves exact counts on success", async () => {
    const fetch = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      expect(new Headers(init?.headers).get("prefer")).toContain("count=exact");
      return new Response('[{"id":"fixture"}]', { status: 206, headers: { "content-type": "application/json", "content-range": "0-0/27" } });
    });
    const query = clientWith(fetch).from("bills").select("id", { count: "exact" }).range(0, 0);
    const result = await boundBillDirectoryRequest(query, 1_000);
    expect(result.count).toBe(27);
    expect(result.error).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each([503, 520, 500])("does not replay a required HTTP %s failure", async status => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({ code: "57014", message: "disposable timeout" }), { status }));
    const result = await boundBillDirectoryRequest(clientWith(fetch).from("bills").select("id", {count:"exact"}), 1_000);
    expect(result.status).toBe(status);
    expect(result.error).toMatchObject({ code: "57014" });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each(["required", "optional"])("propagates the deadline into the %s SDK fetch", async phase => {
    let observed: AbortSignal | null | undefined;
    const fetch = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      observed = init?.signal;
      return new Promise<Response>((_resolve, reject) => {
        if (observed?.aborted) reject(observed.reason);
        else observed?.addEventListener("abort", () => reject(observed?.reason), { once:true });
      });
    });
    const client = clientWith(fetch);
    const result = phase === "required"
      ? await boundBillDirectoryRequest(client.from("bills").select("id", {count:"exact"}), 20)
      : await boundBillDirectoryRequest(client.rpc("list_active_bill_filter_options"), 20);
    expect(observed?.aborted).toBe(true);
    expect(result.error).not.toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
