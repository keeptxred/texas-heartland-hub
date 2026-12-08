import { describe, expect, it } from "vitest";
import { hasHoustonNewsFocus } from "./houston-news-relevance";
describe("Houston public coverage requires local evidence", () => {
  it("does not promote unrelated statewide reporting based on a geographic tag alone", () => {
    expect(hasHoustonNewsFocus({ title: "Texas bill proposes adding UTRGV School of Podiatric Medicine to medical program", dek: "Senate Bill 487, introduced by Senator Hinojosa of Hidalgo" })).toBe(false);
    expect(hasHoustonNewsFocus({ title: "Governor Abbott Names New Leaders Across Texas", dek: "Governor Abbott announces a slate of appointments to various positions across Texas" })).toBe(false);
  });
  it("retains material location evidence in the title or lead", () => {
    expect(hasHoustonNewsFocus({ title: "Axiom Space Changes Legal Domicile From Delaware to Texas", dek: "Houston-based Axiom Space announced a change of legal domicile." })).toBe(true);
    expect(hasHoustonNewsFocus({ title: "Harris County votes on budget", dek: null })).toBe(true);
    expect(hasHoustonNewsFocus({ title: "Port Houston agenda released", dek: null })).toBe(true);
  });
});
