import { describe, expect, it } from "vitest";
import { BASE_URL, renderUrlset, sitemapImageUrl } from "@/lib/sitemap-shared";

describe("Google image sitemap format and verified asset origin", () => {
  it("uses only the current image:image and image:loc extension tags", () => {
    const entry = { loc: "/news/owned", image: { loc: "/assets/owned.jpg", title: "legacy title", caption: "legacy caption" } };
    const xml = renderUrlset([entry], { image: true });
    expect(xml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(xml).toContain("<image:image><image:loc>https://keeptxred.com/assets/owned.jpg</image:loc></image:image>");
    expect(xml).not.toMatch(/<image:(?:title|caption|geo_location|license)>/);
  });

  it("omits unverified third-party image hosts without removing normal page entries", () => {
    const entries = [
      { loc: "/shop/product", image: { loc: "https://images.printify.com/product.jpg" } },
      { loc: "/news/commons", image: { loc: "https://commons.wikimedia.org/wiki/Special:Redirect/file/a.jpg" } },
      { loc: "/news/missing" },
      { loc: "/news/owned", image: { loc: "https://keeptxred.com/assets/article.jpg" } },
    ];
    const imageXml = renderUrlset(entries, { image: true });
    expect(imageXml).toContain("/news/owned");
    for (const path of ["/shop/product", "/news/commons", "/news/missing"]) {
      expect(imageXml).not.toContain(path);
      expect(renderUrlset(entries)).toContain(path);
    }
  });

  it("does not let an invalid first entry suppress a valid owned image for the same page", () => {
    const xml = renderUrlset([
      { loc: "/news/article", image: { loc: "https://third-party.example/image.jpg" } },
      { loc: "/news/article", image: { loc: "/assets/real-image.jpg" } },
      { loc: "/news/article/", image: { loc: "/assets/duplicate.jpg" } },
    ], { image: true });
    expect(xml).toContain("https://keeptxred.com/assets/real-image.jpg");
    expect(xml.match(/<loc>https:\/\/keeptxred.com\/news\/article<\/loc>/g)).toHaveLength(1);
    expect(xml).not.toContain("duplicate.jpg");
  });

  it("canonicalizes owned assets and rejects placeholders, non-http and deceptive hosts", () => {
    expect(sitemapImageUrl(BASE_URL.replace("https://", "https://www.") + "/assets/photo.jpg")).toBe("https://keeptxred.com/assets/photo.jpg");
    expect(sitemapImageUrl("/assets/placeholder.png")).toBe("");
    expect(sitemapImageUrl("https://keeptxred.com.evil.example/a.jpg")).toBe("");
    expect(sitemapImageUrl("data:image/png;base64,AAAA")).toBe("");
  });
});
