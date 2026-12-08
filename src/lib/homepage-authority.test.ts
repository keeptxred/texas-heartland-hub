import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { homepageDisplayHeadline, HOMEPAGE_BEATS, homepageBeatStories } from "./homepage-editorial";
import { matchesNewsSearch, normalizeHomeSearch, matchesHomeSearch, billSearchSession } from "./homepage-search";
import { briefingRss } from "./briefing-rss";
import { getTexasCasePosition } from "@/data/texas-case-all";
import { getTexasCaseFacts } from "@/data/texas-case-facts";

describe("homepage authority and engagement", () => {
  it("matches real subjects, bounded inputs, and avoids cross-beat misclassification", () => {
    const article = { kind: "news", source_url: "https://capitol.texas.gov/tlodocs/90R/billtext/html/SB00487I.htm", title: "Texas bill proposes adding UTRGV School of Podiatric Medicine to medical program", category: "Border", dek: "", slug: "utrgv", published_at: "2026-12-07T00:00:00Z" };
    expect(homepageDisplayHeadline(article)).toBe("Texas bill would add UTRGV School of Podiatric Medicine to medical program");
    expect(matchesNewsSearch("Education", article)).toBe(true);
    expect(matchesNewsSearch("Border security", article)).toBe(false);
    expect(matchesNewsSearch("SB 487", article)).toBe(true);
    expect(matchesNewsSearch("SB487", article)).toBe(true);
    expect(matchesNewsSearch("HB 487", article)).toBe(false);
    expect(matchesNewsSearch("SB 487", { ...article, source_url: "https://example.com/SB00487I.htm" })).toBe(false);
    expect(billSearchSession(90, "R")).toBe("Legislature 90 · regular session");
    expect(billSearchSession(89, "2")).toBe("Legislature 89 · called session 2");
    expect(matchesHomeSearch("UTRGV medical", article.title)).toBe(true);
    expect(normalizeHomeSearch(" a ".repeat(200)).length).toBeLessThanOrEqual(100);
    expect(homepageBeatStories([article], new Set([article.slug])).every(beat => !beat.story)).toBe(true);
    expect(homepageBeatStories([article], new Set()).find(beat => beat.label === "Education")?.story).toBe(article);
  });
  it("links real editorial positions and factual companions", () => {
    for (const beat of HOMEPAGE_BEATS) {
      expect(getTexasCasePosition(beat.caseSlug)).toBeTruthy();
      expect(getTexasCaseFacts(beat.caseSlug)).toBeTruthy();
    }
  });
  it("escapes the RSS payload, preserves dates and links, and rejects unsafe slugs", () => {
    const rss = briefingRss([{ slug:"actual", title: "A & B < C", dek: '"quoted"', published_at:"2026-12-07T00:00:00Z" }, { slug:"<script>", title:"bad", dek:"",published_at:"2026-12-07T00:00:00Z" }]);
    expect(rss).toContain("A &amp; B &lt; C");
    expect(rss).toContain("https://keeptxred.com/news/actual");
    expect(rss).toContain("Mon, 07 Dec 2026 00:00:00 GMT");
    expect(rss).not.toContain("<script>");
  });
  it("uses responsive contextual assets, branded social card, skip link and no false email promise", () => {
    const source = readFileSync("src/routes/index.tsx", "utf8");
    for (const subject of ["senate-2025","house-2025","utrgv"]) for (const size of [640,960]) expect(existsSync(`public/images/news/editorial/context/magazine-${subject}-${size}.webp`)).toBe(true);
    expect(existsSync("public/og/ktr-homepage.jpg")).toBe(true);
    expect(source).toContain("srcSet=");
    expect(source).not.toContain("organizationJsonLd()");
    expect(source).toContain("email delivery is not available yet");
    expect(readFileSync("src/routes/__root.tsx","utf8")).toContain('href="#main-content"');
    expect(source).toContain("/briefing.xml");
    expect(source.match(/\{article\.cardDek \?\? article\.dek\}/g)).toHaveLength(2);
    expect(readFileSync("src/routes/briefing.tsx", "utf8")).toContain("{article.cardDek ?? article.dek}");
  });
});
