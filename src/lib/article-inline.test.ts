import { describe, expect, it } from "vitest";
import { articleInlinePlainText, articleInlineTokens } from "./article-inline";

describe("inline article evidence rendering", () => {
  it("supports the bold dates and linked FAQ answers used on indexed guides", () => {
    const text = "Use **March 3, 2026** and the [county election office](/county-elections).";
    expect(articleInlineTokens(text)).toEqual([
      { kind: "text", text: "Use " },
      { kind: "strong", text: "March 3, 2026" },
      { kind: "text", text: " and the " },
      { kind: "link", text: "county election office", href: "/county-elections" },
      { kind: "text", text: "." },
    ]);
    expect(articleInlinePlainText(text)).toBe("Use March 3, 2026 and the county election office.");
  });
  it("preserves an official citation and does not create non-web or protocol-relative links", () => {
    expect(articleInlineTokens("[statute](https://tcss.legis.texas.gov/resources/EL/htm/EL.13.htm)")).toEqual([
      { kind: "link", text: "statute", href: "https://tcss.legis.texas.gov/resources/EL/htm/EL.13.htm" },
    ]);
    expect(articleInlineTokens("[unsafe](javascript:alert) [also unsafe](//example.com)")).toEqual([
      { kind: "text", text: "unsafe" }, { kind: "text", text: " " }, { kind: "text", text: "also unsafe" },
    ]);
  });
});
