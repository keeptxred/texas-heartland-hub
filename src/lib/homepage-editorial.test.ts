import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { homepageLeadVisual, legislativeRecordContext, splitHomepageNews } from "./homepage-editorial";

const introduced = (bill: string) => ({
  kind: "news",
  source_url: `https://capitol.texas.gov/tlodocs/90R/billtext/html/${bill}I.htm`,
});

describe("homepage editorial presentation", () => {
  it("identifies introduced official bill text without implying passage", () => {
    expect(legislativeRecordContext(introduced("SB00487"))).toMatchObject({ chamber: "Senate", bill: "SB 487" });
    expect(legislativeRecordContext(introduced("HJ00082"))).toMatchObject({ chamber: "House", bill: "HJR 82" });
    expect(legislativeRecordContext(introduced("SJ00001"))).toMatchObject({ chamber: "Senate", bill: "SJR 1" });
  });

  it("refuses unrelated, deceptive, non-introduced and non-news records", () => {
    for (const source_url of [
      "https://gov.texas.gov/news/post/emergency-preparation",
      "https://capitol.texas.gov.evil.example/tlodocs/90R/billtext/html/SB00487I.htm",
      "https://evil.example/?u=https://capitol.texas.gov/tlodocs/90R/billtext/html/SB00487I.htm",
      "http://capitol.texas.gov/tlodocs/90R/billtext/html/SB00487I.htm",
      "https://capitol.texas.gov/tlodocs/90R/billtext/html/SB00487E.htm",
      "not a URL",
    ]) {
      expect(legislativeRecordContext({ kind: "news", source_url })).toBeNull();
      expect(homepageLeadVisual({ kind: "news", source_url })).toBeNull();
    }
    expect(homepageLeadVisual({ ...introduced("SB00487"), kind: "guide" })).toBeNull();
  });

  it("uses only attributable real chamber context and prefers approved article images", () => {
    for (const bill of ["SB00487", "HB01309"]) {
      const visual = homepageLeadVisual(introduced(bill));
      expect(visual?.kind).toBe("archive");
      if (visual?.kind !== "archive") throw new Error("Expected archive photograph");
      expect(visual.alt).toContain("archive photograph");
      expect(visual.creditUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(existsSync(`public${visual.src}`)).toBe(true);
    }
    expect(homepageLeadVisual({ ...introduced("SB00487"), featured_image_url: "/news/actual.webp", image_generation_status: "ready", image_alt_text: "An actual photograph" }))
      .toEqual({ kind: "article", src: "/news/actual.webp", alt: "An actual photograph" });
    expect(homepageLeadVisual({ ...introduced("SB00487"), featured_image_url: "/og/default.jpg", image_generation_status: "ready" })?.kind).toBe("archive");
  });

  it("preserves every story in order, handling empty and single-story feeds", () => {
    expect(splitHomepageNews([])).toEqual({ lead: undefined, headlines: [], more: [] });
    expect(splitHomepageNews([1])).toEqual({ lead: 1, headlines: [], more: [] });
    expect(splitHomepageNews([1, 2, 3, 4, 5, 6, 7])).toEqual({ lead: 1, headlines: [2, 3, 4, 5], more: [6, 7] });
  });
});
