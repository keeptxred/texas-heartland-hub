import { describe, expect, it } from "vitest";
import { getCivicActionLinks } from "./civic-action-links";
import { isRetiredElectionCentralPath } from "./retired-election-central";

describe("Get Involved public navigation", () => {
  it("links only to evergreen routes while Election Central is retired", () => {
    const links = getCivicActionLinks(false);
    expect(links.map((link) => link.to)).toEqual([
      "/register-to-vote",
      "/find-representative",
      "/contact-legislators",
      "/county-elections",
      "/civic-tools",
    ]);
    expect(links.every((link) => !isRetiredElectionCentralPath(link.to, false))).toBe(true);
    expect(links.find((link) => link.to === "/county-elections")?.desc).toContain("voting dates");
  });

  it("restores the seasonal voting link without replacing evergreen county offices", () => {
    const links = getCivicActionLinks(true);
    expect(links.map((link) => link.to)).toContain("/elections/voting");
    expect(links.map((link) => link.to)).toContain("/county-elections");
    expect(new Set(links.map((link) => link.to)).size).toBe(links.length);
    expect(links.every((link) => !isRetiredElectionCentralPath(link.to, true))).toBe(true);
  });
});
