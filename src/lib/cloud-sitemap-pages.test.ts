import { describe, expect, it, vi } from "vitest";
import { readCompleteCloudSitemapRows } from "./cloud-sitemap-pages";
import { cloudSitemapUnavailableResponse } from "./sitemap-shared";

describe("cloud sitemap source availability", () => {
  it("does not return partial rows or retry after a later PostgREST timeout", async () => {
    const read = vi.fn()
      .mockResolvedValueOnce({ data: ["new-a", "new-b"], error: null })
      .mockResolvedValueOnce({ data: null, error: { code: "57014" } });
    expect(await readCompleteCloudSitemapRows(read, 2, 100)).toEqual({ complete: false, rows: [] });
    expect(read.mock.calls).toEqual([[0, 1], [2, 3]]);
    const response = cloudSitemapUnavailableResponse();
    expect(response.status).toBe(503);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(await response.text()).not.toContain("<urlset");
  });

  it("keeps genuine empty results distinct and a fresh request recovers", async () => {
    const read = vi.fn()
      .mockRejectedValueOnce(new Error("transport"))
      .mockResolvedValueOnce({ data: [], error: null })
      .mockResolvedValueOnce({ data: ["eligible"], error: null });
    expect(await readCompleteCloudSitemapRows(read, 2, 100)).toEqual({ complete: false, rows: [] });
    expect(await readCompleteCloudSitemapRows(read, 2, 100)).toEqual({ complete: true, rows: [] });
    expect(await readCompleteCloudSitemapRows(read, 2, 100)).toEqual({ complete: true, rows: ["eligible"] });
    expect(read.mock.calls).toEqual([[0, 1], [0, 1], [0, 1]]);
  });

  it("preserves order and distinguishes exact ceiling from one extra row", async () => {
    const read = vi.fn()
      .mockResolvedValueOnce({ data: ["new-a", "new-b"], error: null })
      .mockResolvedValueOnce({ data: ["old-a", "old-b"], error: null });
    expect(await readCompleteCloudSitemapRows(read, 2, 4)).toEqual({
      complete: true, rows: ["new-a", "new-b", "old-a", "old-b"],
    });
    expect(read.mock.calls).toEqual([[0, 1], [2, 4]]);
    const overflow = vi.fn()
      .mockResolvedValueOnce({ data: ["new-a", "new-b"], error: null })
      .mockResolvedValueOnce({ data: ["old-a", "old-b", "older"], error: null });
    expect(await readCompleteCloudSitemapRows(overflow, 2, 4)).toEqual({ complete: false, rows: [] });
    expect(overflow.mock.calls).toEqual([[0, 1], [2, 4]]);
  });
});
