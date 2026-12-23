import { describe, expect, it } from "vitest";
import { reviewedNewsMetadata } from "./reviewed-news-metadata";
import { buildSeo } from "./seo";

const article = { slug: "2026-12-11-texas-senate-bill-503-proposes-new-requirements-for-medical-board-complaints", title: "Texas Senate Bill 503 proposes new requirements for medical board complaints", dek: "Filed by Senator Hall on December 9, 2026, SB 503 would require certain third-party complaints to include a sworn affidavit and require qualifying complainant names to be redacted from copies sent to physicians." };

describe("exact SB 503 proposed-law metadata", () => {
  it("keeps complete search intent, source-backed proposal status and held noindex", () => {
    const m = reviewedNewsMetadata(article);
    expect(m).not.toBeNull();
    const seo = buildSeo({ ...m!, path: "/news/" + article.slug, type: "article", noindex: true });
    expect(seo.title).toBe("Texas SB 503: Medical Board Complaint Proposal | Keep TX Red");
    expect(seo.title.length).toBe(60);
    expect(seo.description).toBe("SB 503 proposes affidavit requirements for certain third-party Texas Medical Board complaints and mandatory redaction in qualifying physician copies.");
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(seo.links).toEqual([{ rel: "canonical", href: "https://keeptxred.com/news/" + article.slug }]);
    expect(seo.meta).toContainEqual({ name: "robots", content: "noindex,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" });
    expect(seo.meta).toContainEqual({ property: "og:title", content: seo.title });
    expect(seo.meta).toContainEqual({ name: "twitter:title", content: seo.title });
  });
  it.each([{ slug: "other-news" }, { title: "SB 503 enacted" }, { dek: "Updated bill status" }])("falls back for changed editorial identity %j", (change) => {
    expect(reviewedNewsMetadata({ ...article, ...change })).toBeNull();
  });
});
