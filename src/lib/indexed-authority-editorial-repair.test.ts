import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
import { buildSeo } from "@/lib/seo";
import { INDEXED_AUTHORITY_METADATA, indexedAuthorityMetadata } from "@/lib/indexed-authority-metadata";
import { INDEXED_PRODUCT_COPY } from "@/lib/indexed-product-copy";
import { seoDescription, seoTitle, seoSnippetDescription } from "@/lib/shop-seo";
import { newsroomCardDek } from "@/lib/newsroom-card-dek";

describe("December 8 exact indexed cohort editorial repair", () => {
  it.each(Object.entries(INDEXED_AUTHORITY_METADATA))("keeps %s search copy complete", (path, override) => {
    const result = buildSeo({ path, title: "Original headline", description: "Original description.", noindex: false });
    if (override.title) expect(result.title).toBe(override.title + " | Keep TX Red");
    if (override.description) expect(result.description).toBe(override.description);
    expect(result.url).toBe("https://keeptxred.com" + path);
    expect(result.meta.find((meta) => meta.name === "robots")?.content).not.toContain("noindex");
  });

  it("does not change indexing policy or unrelated paths", () => {
    expect(indexedAuthorityMetadata("/unrelated")).toBeUndefined();
    expect(indexedAuthorityMetadata("constructor")).toBeUndefined();
    const result = buildSeo({ path: "/news/texas-gun-laws-explained", title: "Original headline", description: "Original.", noindex: true });
    expect(result.meta.find((meta) => meta.name === "robots")?.content).toContain("noindex");
  });

  it.each(Object.entries(INDEXED_PRODUCT_COPY))("uses factual shared shop and feed copy for %s", (id, entry) => {
    const product = { id, title: entry.original, description: "Manufacturer details: " + entry.anchor };
    expect(seoTitle(product)).toBe(entry.title);
    expect(seoDescription(product)).toBe(entry.copy);
    expect(seoSnippetDescription(product).length).toBeLessThanOrEqual(175);
    // The curated specifications are not reused if the supplier changes them.
    expect(seoDescription({ ...product, description: "Different specification." })).not.toBe(entry.copy);
    expect(seoTitle({ ...product, title: "Different Texas Product" })).toBe("Different Texas Product");
  });

  it("does not imply waterproof outdoor suitability for the vinyl sticker", () => {
    const entry = INDEXED_PRODUCT_COPY["6a45389b4a06e00a2f00683c"];
    expect(entry.copy).toContain("not waterproof");
    expect(entry.copy).toContain("avoid outdoor exposure");
    expect(entry.copy).not.toContain("car window");
  });

  it("links the original UNT biography and documented publications and avoids an unsupported hometown claim", () => {
    const body = ARTICLE_BODIES["2026-07-11-unt-appoints-scholar-focused-on-race-and-neoliberalism-as-interim-provost"];
    const text = JSON.stringify(body);
    expect(text).toContain("https://president.unt.edu/people/albert-bimper.html");
    expect(text).toContain("https://class.unt.edu/images/class.unt.edu/files/albert_bimper_cv.pdf#page=9");
    expect(text).toContain("2020 book Black Collegiate Athletes and the Neoliberal State: Dreaming from Bended Knee");
    expect(text).toContain("do not establish the findings of the book or policies adopted by UNT");
    expect(text).not.toContain("https://www.bloomsbury.com/ca/black-collegiate-athletes-and-the-neoliberal-state-9781978754850/");
    expect(body.editorNote).toContain("Reviewed December 8, 2026");
    expect(body.editorNote).toContain("publication titles, not the book’s findings");
    expect(text).toContain("graduated from Bowie High School in Arlington");
    expect(text).not.toContain("A native of Arlington");
  });

  it("retains complete summaries and uses an actual source-body sentence for clipped deks", () => {
    const complete = "The Legislature has introduced a bill, but it has not become law.";
    const intro = "The measure was filed in the Texas House and has not yet received a committee vote.";
    expect(newsroomCardDek(complete, { intro: [intro] })).toBe(complete);
    expect(newsroomCardDek("The proposed measure would", { intro: [intro] })).toBe(intro);
  });

  it("marks fragments as excerpts rather than fabricating words or exposing body markup", () => {
    expect(newsroomCardDek("The proposed measure would", { intro: ["[untrusted link](example) sentence."] })).toBe("The proposed measure would…");
    expect(newsroomCardDek("", null)).toBe("");
  });
});
