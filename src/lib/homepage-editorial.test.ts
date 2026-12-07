import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { homepageLeadVisual, homepageStoryTopic, legislativeRecordContext, selectHomepageStories } from "./homepage-editorial";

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
      expect(visual.license).toBe("CC BY-SA 4.0");
      expect(visual.licenseUrl).toBe("https://creativecommons.org/licenses/by-sa/4.0/");
      expect(visual.creditUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(existsSync(`public${visual.src}`)).toBe(true);
    }
    expect(homepageLeadVisual({ ...introduced("SB00487"), featured_image_url: "/news/actual.webp", image_generation_status: "ready", image_alt_text: "An actual photograph" }))
      .toEqual({ kind: "article", src: "/news/actual.webp", alt: "An actual photograph" });
    expect(homepageLeadVisual({ ...introduced("SB00487"), featured_image_url: "/og/default.jpg", image_generation_status: "ready" })?.kind).toBe("archive");
  });

  const asOf = "2026-12-07T21:15:00Z";
  const report = (slug: string, score: number, published_at: string, extra: Record<string, unknown> = {}) => ({
    slug, score, published_at, title: slug, category: "Government", kind: "news", ...extra,
  });

  it("ranks public editorial significance separately from the entire chronological rail", () => {
    const newest = report("latest", 49, "2026-12-07T21:00:00Z", { ...introduced("HB01390"), category: "Legislature" });
    const school = report("school", 61, "2026-12-05T17:00:00Z", { ...introduced("SB00487"), category: "Border", title: "UTRGV School of Podiatric Medicine joins medical program" });
    const amendment = report("amendment", 62, "2026-12-05T07:00:00Z", { ...introduced("HJ00082"), title: "Constitutional amendments for tax exemptions and redistricting" });
    const leave = report("leave", 70, "2026-12-04T01:00:00Z", { ...introduced("SB00480"), title: "State-administered paid parental leave program" });
    const oldAlert = report("weather", 100, "2026-12-03T23:00:00Z", { title: "Governor activates emergency resources ahead of severe weather threat" });
    const actual = selectHomepageStories([newest, school, amendment, leave, oldAlert], asOf);
    expect(actual.lead.article.slug).toBe("leave");
    expect(actual.supporting.map(x => x.article.slug)).toEqual(["school", "amendment"]);
    expect(actual.latest.map(x => x.slug)).toEqual(["latest", "weather"]);
    const visuals = [actual.lead, ...actual.supporting].flatMap(x => x.visual ? [x.visual] : []);
    expect(visuals).toHaveLength(3);
    expect(new Set(visuals.map(x => x.src)).size).toBe(3);
    expect(visuals.every(x => existsSync(`public${x.src}`))).toBe(true);
    expect(homepageStoryTopic(school)).toBe("Education");
    expect(homepageStoryTopic(amendment)).toBe("Legislature");
  });

  it("prioritizes a genuinely fresh breaking update; never silently drops a headline", () => {
    const standard = report("recent", 72, "2026-12-07T19:00:00Z");
    const breaking = report("breaking", 65, "2026-12-07T20:00:00Z", { is_breaking: true });
    expect(selectHomepageStories([standard, breaking], asOf).lead.article.slug).toBe("breaking");
    expect(selectHomepageStories([], asOf)).toEqual({ lead: undefined, supporting: [], latest: [] });
    const single = selectHomepageStories([standard], asOf);
    expect(single.lead.article).toBe(standard);
    expect(single.supporting).toEqual([]);
    expect(single.latest).toEqual([]);
  });

  it("considers significant reports beyond the nine newest without changing chronological order", () => {
    const many = Array.from({ length: 12 }, (_, i) => report(`recent-${i}`, 30, new Date(Date.parse(asOf) - i * 3_600_000).toISOString()));
    many.push(report("important", 95, "2026-12-06T10:00:00Z"));
    const actual = selectHomepageStories(many, asOf);
    expect(actual.lead.article.slug).toBe("important");
    expect(actual.latest.map(x => x.slug)).toEqual(many.filter(x => !actual.supporting.some(s => s.article.slug === x.slug)).slice(0, 9).map(x => x.slug));
  });

  it("does not repeat contextual or approved photographs", () => {
    const a = { ...introduced("SB00002"), featured_image_url: "/same.webp", image_generation_status: "ready" };
    const b = { ...introduced("SB00003"), featured_image_url: "/same.webp", image_generation_status: "ready" };
    const first = homepageLeadVisual(a);
    const second = homepageLeadVisual(b, new Set([first!.src]));
    expect(second?.kind).toBe("archive");
    expect(homepageLeadVisual(b, new Set([first!.src, second!.src]))).toBeNull();
    const education = { ...introduced("SB00487"), title: "UTRGV School of Podiatric Medicine" };
    const campus = homepageLeadVisual(education);
    expect(campus?.kind).toBe("archive");
    if (campus?.kind === "archive") {
      expect(campus.subject).toContain("Edinburg");
      expect(campus.license).toBe("CC BY-SA 4.0");
      expect(existsSync(`public${campus.src}`)).toBe(true);
    }
    expect(homepageLeadVisual({ ...education, source_url: "https://example.com" })).toBeNull();
  });
});
