import { describe, expect, it } from "vitest";
import { currentNewsStatusMessage, loadCurrentNewsSnapshot } from "./current-news-snapshot";
const checkedAt = "2026-12-24T07:00:00.000Z";
const select = (items: string[]) => items.filter(v => v !== "not-ready");
describe("current news read receipt", () => {
  it("distinguishes confirmed empty from partial empty and total failure", async () => {
    for (const readStatus of ["complete", "partial", "unavailable"] as const) {
      const result = await loadCurrentNewsSnapshot(async () => ({ articles: [], readStatus, checkedAt }), select);
      expect(result).toEqual({ articles: [], readStatus, checkedAt });
      expect(currentNewsStatusMessage(readStatus, 0)?.startsWith("No newly")).toBe(readStatus === "complete");
    }
  });
  it("keeps only selected currently retrieved rows when either read is partial", async () => {
    const result = await loadCurrentNewsSnapshot(async () => ({ articles: ["current", "not-ready"], readStatus: "partial", checkedAt }), select);
    expect(result.articles).toEqual(["current"]);
    expect(currentNewsStatusMessage(result.readStatus, 1)).toContain("incomplete");
  });
  it("does not reintroduce previous records, even from an unavailable response", async () => {
    const previous = await loadCurrentNewsSnapshot(async () => ({ articles: ["old"], readStatus: "complete", checkedAt }), select);
    expect(previous.articles).toEqual(["old"]);
    const next = await loadCurrentNewsSnapshot(async () => ({ articles: previous.articles, readStatus: "unavailable", checkedAt }), select);
    expect(next.articles).toEqual([]);
  });
  it("fails closed on SSR or refresh rejection without inventing a check timestamp", async () => {
    const next = await loadCurrentNewsSnapshot<string>(async () => { throw new Error("unavailable"); }, select);
    expect(next).toEqual({ articles: [], readStatus: "unavailable", checkedAt: null });
  });
  it("rejects a malformed receipt, including an old payload with no status", async () => {
    const next = await loadCurrentNewsSnapshot(async () => ({ articles: ["stale"], readStatus: "complete", checkedAt: "invalid" }), select);
    expect(next).toEqual({ articles: [], readStatus: "unavailable", checkedAt: null });
    const old = await loadCurrentNewsSnapshot(async () => ({ articles: ["stale"] } as unknown as { articles: string[]; readStatus: "complete"; checkedAt: string }), select);
    expect(old).toEqual({ articles: [], readStatus: "unavailable", checkedAt: null });
  });
  it("recovers on a subsequent complete read without a warning", async () => {
    const result = await loadCurrentNewsSnapshot(async () => ({ articles: ["current"], readStatus: "complete", checkedAt }), select);
    expect(result.articles).toEqual(["current"]);
    expect(currentNewsStatusMessage(result.readStatus, 1)).toBeNull();
  });
});
