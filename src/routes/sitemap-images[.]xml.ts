import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import {
  BASE_URL,
  renderUrlset,
  xmlResponse,
  cloudSitemapUnavailableResponse,
  toIsoDate,
  latestIsoDate,
  sitemapImageUrl,
  isArticleSlugDateConsistent,
  type UrlEntry,
} from "@/lib/sitemap-shared";
import { ARTICLES, isPublished } from "@/data/articles";
import { ARTICLE_BODIES } from "@/data/article-bodies";
import { listSitemapArticles } from "@/lib/evergreen.functions";
import { getProducts } from "@/lib/products.functions";
import { isStaticArticleIndexable } from "@/lib/static-article-indexability";
import { isKeepTxRedSearchOwnedStory } from "@/lib/ktr-search-ownership";

const PRODUCT_CATALOG_LASTMOD = toIsoDate("2026-07-01T00:00:00-05:00");
const TOMBSTONED_ARTICLE_SLUGS = new Set([
  "2026-07-10-texas-wrestling-coach-from-amarillo-sentenced-to-18-years-for-abuse",
]);

/** Image sitemap: one <image:image> per indexable page with a primary image.
 * Dedupes by image URL; only verified same-origin image URLs are advertised. */
export const Route = createFileRoute("/sitemap-images.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: UrlEntry[] = [];
        const seenImg = new Set<string>();
        const staticArticleOwners = new Set<string>();

        const push = (
          loc: string,
          image: string | null | undefined,
          lastmod: string,
        ) => {
          const abs = sitemapImageUrl(image);
          if (!abs || seenImg.has(abs)) return;
          seenImg.add(abs);
          entries.push({
            loc,
            lastmod,
            image: { loc: abs },
          });
        };

        for (const a of ARTICLES.filter(
          (a) => isPublished(a) && isStaticArticleIndexable(a) && Boolean(ARTICLE_BODIES[a.slug]),
        )) {
          if (TOMBSTONED_ARTICLE_SLUGS.has(a.slug) || !isArticleSlugDateConsistent(a.slug, a.publishedAt)) continue;
          staticArticleOwners.add(a.slug);
          push(
            `${BASE_URL}/news/${a.slug}`,
            a.image,
            latestIsoDate(a.publishedAt, ARTICLE_BODIES[a.slug]?.updated),
          );
        }

        const cloud = await listSitemapArticles().catch(() => null);
        if (!cloud || cloud.complete === false) return cloudSitemapUnavailableResponse();
        try {
          const { articles } = cloud;
          for (const a of articles) {
            // The primary article sitemap gives an eligible static article precedence.
            if (staticArticleOwners.has(a.slug) || TOMBSTONED_ARTICLE_SLUGS.has(a.slug) || !isArticleSlugDateConsistent(a.slug, a.published_at)) continue;
            if (!isKeepTxRedSearchOwnedStory({
              title: a.title,
              description: a.dek,
              category: a.category,
              source: a.source_name,
              kind: a.kind,
            })) continue;
            push(
              `${BASE_URL}/news/${a.slug}`,
              a.image_url,
              latestIsoDate(a.published_at, a.updated_at),
            );
          }
        } catch (e) {
          console.error("sitemap-images: cloud fetch failed", e);
        }

        try {
          const { products, isFallback } = await getProducts();
          if (isFallback) {
            console.error("sitemap-images: live catalog unavailable; omitting demo product images");
          } else {
            for (const p of products) {
              const id = String(p.id ?? "").trim();
              if (!id || !String(p.title ?? "").trim()) continue;
              push(
                `${BASE_URL}/shop/${encodeURIComponent(id)}`,
                p.image,
                toIsoDate(p.syncedAt) || PRODUCT_CATALOG_LASTMOD,
              );
            }
          }
        } catch (e) {
          console.error("sitemap-images: products fetch failed", e);
        }

        return xmlResponse(renderUrlset(entries, { image: true }));
      },
    },
  },
});
