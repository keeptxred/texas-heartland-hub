import { describe, expect, it } from "vitest";
import { LAW_ENFORCEMENT_SECTIONS } from "./texas-law-enforcement";

describe("Texas law enforcement hub", () => {
  it("features the policing agencies comparison and dated emergency response case study", () => {
    expect(LAW_ENFORCEMENT_SECTIONS).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Texas Policing Agencies Compared",
          href: "/news/texas-policing-agencies-compared",
        }),
        expect.objectContaining({
          title: "July 2026 Emergency Resource Activation",
          href: "/news/live-2026-07-12-governor-abbott-deploys-tactical-emergency-resources-as-flash-flood-th-dslu6i",
          description: expect.stringContaining("Historical case study"),
        }),
      ]),
    );
  });
});
