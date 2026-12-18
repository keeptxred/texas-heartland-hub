import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/seo";
import { governmentHubStructuredData, texasGovernmentHead } from "./texas-government.index";
import { texasPoliticsHead } from "./texas-politics.index";

function metaContent(
  meta: Array<Record<string, string>>,
  key: "name" | "property",
  value: string,
) {
  return meta.find((entry) => entry[key] === value)?.content;
}

const INDEX_ROBOTS =
  "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
const NOINDEX_ROBOTS =
  "noindex,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";

describe("Texas Government and Politics shared SEO", () => {
  it("standardizes the Texas Government hub while preserving structured data", () => {
    const head = texasGovernmentHead();

    expect(head.meta.find((entry) => entry.title)?.title).toBe(
      "Texas Government: Offices, Powers & Elections | Keep TX Red",
    );
    expect(head.links).toContainEqual({
      rel: "canonical",
      href: `${SITE_URL}/texas-government`,
    });
    expect(metaContent(head.meta, "name", "robots")).toBe(INDEX_ROBOTS);
    expect(metaContent(head.meta, "property", "og:image")).toBe(DEFAULT_OG_IMAGE);
    expect(metaContent(head.meta, "name", "twitter:card")).toBe("summary_large_image");
    expect(head).not.toHaveProperty("scripts");
    const structuredData = JSON.parse(governmentHubStructuredData());
    expect(structuredData["@graph"].map((node: { "@type": string }) => node["@type"])).toEqual([
      "CollectionPage", "ItemList", "BreadcrumbList",
    ]);
    const source = readFileSync(new URL("./texas-government.index.tsx", import.meta.url), "utf8");
    expect(source.match(/id="government-hub-jsonld"/g)).toHaveLength(1);
    expect(source).toContain('id="government-hub-jsonld" type="application/ld+json"');
    expect(source).toContain("__html: governmentHubStructuredData()");
  });

  it("keeps the Texas Politics root indexable and self-canonical", () => {
    const head = texasPoliticsHead();

    expect(head.meta.find((entry) => entry.title)?.title).toBe(
      "Texas Politics, Elections & Political History | Keep TX Red",
    );
    expect(head.links).toContainEqual({
      rel: "canonical",
      href: `${SITE_URL}/texas-politics`,
    });
    expect(metaContent(head.meta, "name", "robots")).toBe(INDEX_ROBOTS);
    expect(metaContent(head.meta, "property", "og:image")).toBe(DEFAULT_OG_IMAGE);
    expect(metaContent(head.meta, "name", "twitter:card")).toBe("summary_large_image");
  });

  it("does not promise unpublished political-reference detail guides", () => {
    const source = readFileSync(new URL("./texas-politics.index.tsx", import.meta.url), "utf8");
    expect(source).not.toContain("50 source-backed search guides");
    expect(source).toContain("detailed search guides remain subject to publication review");
    expect(source).toContain("Detailed guides are listed only when they clear the publication review");
  });

  it("keeps filtered Texas Politics views out of the index", () => {
    const head = texasPoliticsHead("elections");

    expect(metaContent(head.meta, "name", "robots")).toBe(NOINDEX_ROBOTS);
    expect(head.links).toContainEqual({
      rel: "canonical",
      href: `${SITE_URL}/texas-politics`,
    });
  });
});
