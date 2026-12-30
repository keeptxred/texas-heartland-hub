import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("./news.$slug.tsx", import.meta.url), "utf8");

describe("news article SEO/AEO contract", () => {
  it("keeps canonical NewsArticle identity and publisher signals", () => {
    expect(source).toContain('"@type": "NewsArticle"');
    expect(source).toContain("mainEntityOfPage");
    expect(source).toContain("datePublished");
    expect(source).toContain("dateModified");
    expect(source).toContain("publisher: { \"@id\": ORGANIZATION_ID }");
    expect(source).toContain("personJsonLd");
  });

  it("keeps breadcrumb, FAQ, and entity schema attached to articles", () => {
    expect(source).toContain('"@type": "BreadcrumbList"');
    expect(source).toContain('"@type": "FAQPage"');
    expect(source).toContain("about: body.entities");
  });

  it("propagates cloud noindex flags into page robots metadata", () => {
    expect(source).toContain("getCloudArticleIndexability");
    expect(source).toContain("noindex: article.noindex === true");
    expect(source).toContain("scripts: article.noindex ? [] : [");
  });

  it("uses the same evidenced image and byline decisions in head and reader and preserves noindex archives", () => {
    expect(source.match(/articleSearchImage\(article.image, isUsableSeoImage\(article.image\)/g)).toHaveLength(2);
    expect(source).toContain('...(articleImage ? { image: articleImage, thumbnailUrl: seo.image } : {})');
    expect(source).toContain('imageWidth: imageEvidence.width');
    expect(source).toContain('width={imageEvidence.width}');
    expect(source).not.toContain('width={1280}');
    expect(source.match(/articleSearchAuthor\(article.author,/g)).toHaveLength(2);
    expect(source).not.toContain('authorSlug(article.author)');
    expect(source).toContain('isLegacyArchive || !authorIdentity.profilePath');
    expect(source).toContain('!isLegacyArchive && article.noindex !== true ? <>Explore our');
    expect(source).toContain('to="/sources"');
    expect(source).toContain('to="/contact"');
    expect(source).toContain('!isLegacyArchive && article.noindex !== true && article.slug === "texas-border-policy-full-guide"');
    expect(source).toContain('to="/texas-border-security"');
    expect(source).toContain('scripts: article.noindex ? [] : [');
    const hub = readFileSync(new URL("./texas-border-security.tsx", import.meta.url), "utf8");
    expect(hub).toContain('href: "/news/texas-border-policy-full-guide"');
  });

  it("retains archived metadata precedence and exact reviewed proposal identity", () => {
    expect(source).toContain('import { reviewedNewsMetadata } from "@/lib/reviewed-news-metadata"');
    expect(source).toContain('const reviewedMetadata = reviewedNewsMetadata(article)');
    expect(source).toContain('title: article.legacyPublicNoindexArchive ? "Texas Soccer and the 2026 World Cup Archive" : reviewedMetadata?.title ?? indexedGuideTitle[article.slug] ?? article.title');
    expect(source).toContain('description: article.legacyPublicNoindexArchive ? "Archived 2026 World Cup coverage: Texas fan culture, FC Dallas youth participation and the original source links. Not a current news report." : reviewedMetadata?.description ?? article.dek');
    expect(source).toContain('headline: article.title');
    expect(source).toContain('scripts: article.noindex ? [] : [');
  });

  it("keeps visible evidence and answer-oriented article fields", () => {
    expect(source).toContain(">Sources</h2>");
    expect(source).not.toContain("Official Sources");
    expect(source).toContain("body.sources.map");
    expect(source).toContain("body.keyTakeaways");
    expect(source).toContain("body.intro.map");
  });
});
