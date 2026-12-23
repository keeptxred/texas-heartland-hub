import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fixtures = vi.hoisted(() => ({
  from: vi.fn(), select: vi.fn(), in: vi.fn(), order: vi.fn(), range: vi.fn(),
  getProducts: vi.fn(), getHeadlines: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const pipeline = { validator: () => pipeline, handler: (handler: unknown) => handler };
    return pipeline;
  },
}));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => fixtures }));
vi.mock("@/data/articles", () => ({ ARTICLES: [], isPublished: () => true }));
vi.mock("@/data/article-bodies", () => ({ ARTICLE_BODIES: {} }));
vi.mock("@/lib/seo", () => ({ SITE_NAME: "KeepTXRed" }));
vi.mock("@/lib/news-sitemap.functions", () => ({ getNewsSitemapHeadlines: fixtures.getHeadlines }));
vi.mock("@/lib/products.functions", () => ({ getProducts: fixtures.getProducts }));
vi.mock("@/lib/static-article-indexability", () => ({ isStaticArticleIndexable: () => true }));
vi.mock("@/lib/ktr-search-ownership", () => ({ isKeepTxRedSearchOwnedStory: () => true }));
vi.mock("@/lib/article-slug-integrity", () => ({ isSitemapEligibleSlug: () => true }));
vi.mock("@/lib/article-canonical", () => ({ selectCanonicalArticles: (value: unknown) => value }));
vi.mock("@/lib/public-article-readiness", () => ({ isPublicArticleReady: () => true }));
vi.mock("@/lib/cloud-search-indexability", () => ({
  articleProvenanceUrls: () => [],
  isCloudArticleSearchEligibleByKind: () => true,
  isLegacyArticleSearchEligible: () => true,
}));
vi.mock("@/lib/chat-news-fallback", () => ({ getChatNewsFallbackBySlug: () => null }));
vi.mock("@/lib/article-length", () => ({
  articleMainWordCount: () => 600,
  meetsArticleMainWordCount: () => true,
  sanitizeArticleFaqs: (value: unknown) => value,
}));

import { Route as news } from "./sitemap-news[.]xml";
import { Route as products } from "./sitemap-products[.]xml";
import { Route as images } from "./sitemap-images[.]xml";
import { Route as evergreen } from "./sitemap-evergreen[.]xml";
import { listSitemapArticles } from "@/lib/evergreen.functions";

const GET = (route: unknown) =>
  (route as { options: { server: { handlers: { GET: () => Promise<Response> } } } }).options.server.handlers.GET;

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("SUPABASE_URL", "https://fixture.example.test");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "fixture");
  for (const chain of [fixtures.from, fixtures.select, fixtures.in, fixtures.order]) chain.mockReturnValue(fixtures);
  fixtures.getProducts.mockResolvedValue({ products: [], isFallback: false });
  fixtures.getHeadlines.mockResolvedValue({ headlines: {} });
});
afterEach(() => vi.unstubAllEnvs());

it("product sitemap distinguishes a confirmed empty storefront from an outage and automatically restores actual listings", async () => {
  fixtures.getProducts.mockResolvedValueOnce({ products: [{ id: "demo", title: "Demo", image: "demo" }], isFallback: true, error: "source unavailable" })
    .mockResolvedValueOnce({ products: [{ id: "demo", title: "Demo", image: "demo" }], isFallback: true, catalogEmpty: true })
    .mockResolvedValueOnce({ products: [{ id: "actual", title: "Verified", image: "/actual.png", syncedAt: "2026-12-18" }], isFallback: false });
  const failed = await GET(products)();
  expect(failed.status).toBe(503);
  expect(failed.headers.get("cache-control")).toBe("no-store");
  expect(await failed.text()).not.toContain("<urlset");
  const empty = await GET(products)();
  expect(empty.status).toBe(200);
  const emptyXml = await empty.text();
  expect(emptyXml.match(/<url>/g)).toHaveLength(1);
  expect(emptyXml).toContain("<loc>https://keeptxred.com/shop</loc>");
  expect(emptyXml).not.toContain("/demo");
  const recovered = await GET(products)();
  expect(recovered.status).toBe(200);
  const recoveredXml = await recovered.text();
  expect(recoveredXml.match(/<url>/g)).toHaveLength(2);
  expect(recoveredXml).toContain("<loc>https://keeptxred.com/shop/actual</loc>");
  expect(recoveredXml).toContain("<lastmod>2026-12-18T00:00:00.000Z</lastmod>");
});

it("news sitemap returns no-store 503 if headline processing throws after a complete load", async () => {
  fixtures.range.mockResolvedValueOnce({ data: [], error: null });
  fixtures.getHeadlines.mockRejectedValueOnce(new Error("getServerFnById: generated headline resolver unavailable"));
  const failed = await GET(news)();
  expect(failed.status).toBe(503);
  expect(failed.headers.get("cache-control")).toBe("no-store");
  expect(await failed.text()).not.toContain("<urlset");
});

describe.each([["news", news], ["images", images], ["evergreen", evergreen]] as const)(
  "real %s sitemap route",
  (_name, route) => {
    it("fails closed on a later database timeout and recovers a fresh genuine empty result", async () => {
      fixtures.range
        .mockResolvedValueOnce({ data: Array.from({ length: 100 }, () => ({})), error: null })
        .mockResolvedValueOnce({ data: null, error: { code: "57014" } })
        .mockResolvedValueOnce({ data: [], error: null });
      const unavailable = await GET(route)();
      expect(unavailable.status).toBe(503);
      expect(unavailable.headers.get("cache-control")).toBe("no-store");
      expect(unavailable.headers.get("retry-after")).toBe("60");
      expect(await unavailable.text()).not.toContain("<urlset");
      expect(fixtures.range.mock.calls).toEqual([[0, 99], [100, 199]]);
      expect(fixtures.getProducts).not.toHaveBeenCalled();
      expect(fixtures.getHeadlines).not.toHaveBeenCalled();
      const recovered = await GET(route)();
      expect(recovered.status).toBe(200);
      expect(recovered.headers.get("cache-control")).toBe("public, max-age=1800, s-maxage=3600");
      expect(await recovered.text()).toContain("<urlset");
      expect(fixtures.range.mock.calls).toEqual([[0, 99], [100, 199], [0, 99]]);
    });

    it.each([
      ["both absent", "", "", ""],
      ["URL absent", "", "fixture", ""],
      ["key absent", "https://fixture.example.test", "", ""],
      ["URL absent with static opt-in", "", "fixture", "true"],
      ["key absent with static opt-in", "https://fixture.example.test", "", "true"],
    ])("fails closed when %s", async (_label, url, key, staticOnly) => {
      vi.stubEnv("SUPABASE_URL", url);
      vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", key);
      vi.stubEnv("KTR_SITEMAP_STATIC_ONLY", staticOnly);
      const response = await GET(route)();
      expect(response.status).toBe(503);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.get("retry-after")).toBe("60");
      expect(await response.text()).not.toContain("<urlset");
      expect(fixtures.from).not.toHaveBeenCalled();
      expect(fixtures.getProducts).not.toHaveBeenCalled();
      expect(fixtures.getHeadlines).not.toHaveBeenCalled();
    });

    it("preserves explicit offline static-only mode without a database client", async () => {
      vi.stubEnv("SUPABASE_URL", "");
      vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
      vi.stubEnv("KTR_SITEMAP_STATIC_ONLY", "true");
      const response = await GET(route)();
      expect(response.status).toBe(200);
      expect(await response.text()).toContain("<urlset");
      expect(fixtures.from).not.toHaveBeenCalled();
    });

    it("does not bypass a configured cloud provider in static-only mode", async () => {
      vi.stubEnv("KTR_SITEMAP_STATIC_ONLY", "true");
      fixtures.range.mockResolvedValueOnce({ data: null, error: { code: "57014" } });
      const response = await GET(route)();
      expect(response.status).toBe(503);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(fixtures.range).toHaveBeenCalledExactlyOnceWith(0, 99);
    });

    it.each([[45_000, 200], [45_001, 503]])("returns the proper status for a %i-row inventory", async (total, status) => {
      fixtures.range.mockImplementation(async (from: number, to: number) => ({
        data: Array.from({ length: Math.max(0, Math.min(to + 1, total) - from) }, () => ({})),
        error: null,
      }));
      const response = await GET(route)();
      expect(response.status).toBe(status);
      expect(fixtures.range).toHaveBeenCalledTimes(450);
      expect(fixtures.range).toHaveBeenLastCalledWith(44_900, 45_000);
      if (status === 503) expect(response.headers.get("cache-control")).toBe("no-store");
      else expect(await response.text()).toContain("<urlset");
    });
  },
);

it("projects the reviewed historical update consistently into eligible evergreen and image discovery, never recent news", async () => {
  const slug = "live-2026-07-02-governor-abbott-selects-don-huffines-to-serve-as-new-texas-comptroller-whlu3f";
  const inquiry = "live-2026-07-07-governor-abbott-orders-prompt-investigation-into-birth-tourism-package-wf40tc";
  const unchanged = "fixture-unreviewed-historical-article";
  const previous = "2026-10-14T22:27:55.323Z";
  const buildRow = (articleSlug: string, date: string, image: string) => ({
    slug: articleSlug, kind: "news", title: "Historical fixture", dek: "Verified fixture",
    category: "Politics", source_name: "Fixture", source_url: "https://example.test/source",
    published_at: date, updated_at: previous, image_url: image,
    body_json: { updated: previous, intro: ["Fixture body"], sections: [], faq: [], sources: [] },
  });
  const rows = [
    buildRow(slug, "2026-07-02T17:00:00.000Z", "/images/editorial/fixture-row22.jpg"),
    buildRow(inquiry, "2026-07-07T17:00:00.000Z", "/images/editorial/fixture-row23.jpg"),
    buildRow(unchanged, "2026-07-08T17:00:00.000Z", "/images/editorial/fixture-unreviewed.jpg"),
  ];
  fixtures.range.mockResolvedValue({ data: rows, error: null });
  const projected = await listSitemapArticles();
  expect(projected.complete).toBe(true);
  expect(projected.articles.map(a => [a.slug,a.published_at,a.updated_at])).toEqual([
    [slug, "2026-07-02T17:00:00.000Z", "2026-12-20"],
    [inquiry, "2026-07-07T17:00:00.000Z", "2026-12-22"],
    [unchanged, "2026-07-08T17:00:00.000Z", previous],
  ]);
  expect(rows.every(row => row.updated_at === previous)).toBe(true);
  for (const route of [evergreen, images]) {
    const response = await GET(route)();
    expect(response.status).toBe(200);
    const xml = await response.text();
    expect(xml).toContain(`<loc>https://keeptxred.com/news/${slug}</loc>\n    <lastmod>2026-12-20T00:00:00.000Z</lastmod>`);
    expect(xml).toContain(`<loc>https://keeptxred.com/news/${inquiry}</loc>\n    <lastmod>2026-12-22T00:00:00.000Z</lastmod>`);
    expect(xml).toContain(`<loc>https://keeptxred.com/news/${unchanged}</loc>\n    <lastmod>${previous}</lastmod>`);
  }
  const response = await GET(news)();
  expect(response.status).toBe(200);
  const recentXml = await response.text();
  for (const historicalSlug of [slug, inquiry, unchanged]) expect(recentXml).not.toContain(historicalSlug);
});

it("preserves the actual PostgREST projection, filters and ordered bounded page transport", async () => {
  fixtures.range.mockResolvedValueOnce({ data: [], error: null });
  expect(await listSitemapArticles()).toEqual({ complete: true, articles: [] });
  expect(fixtures.from).toHaveBeenCalledExactlyOnceWith("daily_articles");
  expect(fixtures.select).toHaveBeenCalledExactlyOnceWith(
    "slug,title,dek,category,discover_category,source_name,source_url,published_at,updated_at,image_url,featured_image_url,image_generation_status,kind,body_json,quality_flags,content_quality_score",
  );
  expect(fixtures.in).toHaveBeenCalledExactlyOnceWith("kind", [
    "evergreen", "ingested", "news", "sports-nfl", "sports-mlb", "sports-nba", "sports-cfb", "sports-nhl",
    "sports-mls", "sports-nwsl", "sports-wnba", "sports-general", "sports-policy", "sports-motorsports",
  ]);
  expect(fixtures.order.mock.calls).toEqual([["published_at", { ascending: false }], ["slug", { ascending: true }]]);
  expect(fixtures.range).toHaveBeenCalledExactlyOnceWith(0, 99);
});
