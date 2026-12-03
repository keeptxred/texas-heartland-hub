import { describe, expect, it } from "vitest";
import { findRepresentativeBySlug, representativeSlug } from "@/data/representatives";
import { POLITICAL_FIGURE_LEGACY_SLUG_REDIRECTS, texasPoliticalFigureBySlug } from "@/data/texas-political-figures-all";
import {
  POLITICAL_FIGURE_REPRESENTATIVE_LINKS,
  currentRepresentativeForPoliticalFigure,
  politicalBiographyForCurrentRepresentative,
} from "./political-figure-representative-links";

describe("political figure and representative identity links", () => {
  it("uses unique, canonical, current identity pairs", () => {
    const pairs = POLITICAL_FIGURE_REPRESENTATIVE_LINKS;
    expect(new Set(pairs.map(([rep]) => rep)).size).toBe(pairs.length);
    expect(new Set(pairs.map(([, figure]) => figure)).size).toBe(pairs.length);
    for (const [repSlug, figureSlug] of pairs) {
      const rep = findRepresentativeBySlug(repSlug);
      const figure = texasPoliticalFigureBySlug(figureSlug);
      expect(rep, repSlug).toBeDefined();
      expect(rep?.status, repSlug).not.toBe("former");
      expect(figure, figureSlug).toBeDefined();
      expect(POLITICAL_FIGURE_LEGACY_SLUG_REDIRECTS[figureSlug]).toBeUndefined();
      expect(representativeSlug(figure!.name)).toBe(repSlug);
      expect(politicalBiographyForCurrentRepresentative(rep)).toBe(figureSlug);
      expect(currentRepresentativeForPoliticalFigure(figure!)).toBe(repSlug);
    }
  });

  it("does not link former, unknown, or mismatched identities", () => {
    expect(politicalBiographyForCurrentRepresentative(undefined)).toBeUndefined();
    expect(politicalBiographyForCurrentRepresentative({ name: "Ted Cruz", status: "former" })).toBeUndefined();
    expect(politicalBiographyForCurrentRepresentative({ name: "Unknown person" })).toBeUndefined();
    expect(currentRepresentativeForPoliticalFigure({ slug: "ted-cruz-texas-senator-profile", name: "John Cornyn" })).toBeUndefined();
    expect(currentRepresentativeForPoliticalFigure({ slug: "unknown-slug", name: "Ted Cruz" })).toBeUndefined();
  });
});
