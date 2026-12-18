import { describe, expect, it } from "vitest";
import { schoolTaxArticleHead } from "@/routes/news.isd-tax-burdens";

describe("rebuilt school-tax guide search identity", () => {
  const head = schoolTaxArticleHead();
  const schemas = head.scripts.map((script) => JSON.parse(script.children));
  it("declares the live canonical and explicitly retains indexing", () => {
    expect(head.links).toEqual([{ rel: "canonical", href: "https://keeptxred.com/news/isd-tax-burdens" }]);
    expect(head.meta.find((meta) => meta.name === "robots")?.content).toMatch(/^index,follow/);
    expect(head.meta.find((meta) => meta.property === "og:type")?.content).toBe("article");
  });
  it("marks the evergreen article with the actual byline, research date and source citations", () => {
    const article = schemas.find((schema) => schema["@type"] === "Article");
    expect(article).toBeDefined();
    expect(article.headline).toContain("Official District Compression Rates");
    expect(article.dateModified).toBe("2026-12-17");
    expect(article.datePublished).toBeUndefined();
    expect(article.author).toMatchObject({ "@type": "Organization", name: "Data Desk", url: "https://keeptxred.com/authors/data-desk" });
    expect(article.citation).toHaveLength(11);
    expect(article.citation).toContain("https://tea.texas.gov/taa-letters/tax-year-2025-maximum-compressed-tax-rates");
    expect(article.citation).toContain("https://tea.texas.gov/about-tea/state-funding/ty2026-final-mcrs.pdf");
    expect(article.citation).toEqual(expect.arrayContaining([
      "https://dallascounty.org/departments/tax/truth-taxation.php",
      "https://www.dallasisd.org/about/public-information-portal",
    ]));
    expect(article.image).toBeUndefined();
    expect(schemas.some((schema) => schema["@type"] === "NewsArticle")).toBe(false);
  });
  it("matches the breadcrumb and webpage identities to the canonical article", () => {
    const breadcrumb = schemas.find((schema) => schema["@type"] === "BreadcrumbList");
    expect(breadcrumb.itemListElement.map((item: { item: string }) => item.item)).toEqual([
      "https://keeptxred.com/",
      "https://keeptxred.com/news",
      "https://keeptxred.com/news/isd-tax-burdens",
    ]);
    expect(schemas.find((schema) => schema["@type"] === "WebPage")?.["@id"]).toBe("https://keeptxred.com/news/isd-tax-burdens#webpage");
  });
});
