import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Product } from "@/lib/products.functions";
import { Route } from "@/routes/shop.$productId";
import { INDEXED_PRODUCT_COPY, INDEXED_PRODUCT_BUYING_GUIDES } from "@/lib/indexed-product-copy";
import { reviewedBuyingGuide, seoDescription, seoSnippetDescription } from "@/lib/shop-seo";

const state = vi.hoisted(() => ({ product: null as Product | null }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (definition: Record<string, unknown>) => ({
    ...definition, useLoaderData: () => ({ product: state.product }),
  }),
  Link: ({ to, params, className, children }: { to: string; params?: { productId?: string }; className?: string; children: React.ReactNode }) =>
    React.createElement("a", { href: to.replace("$productId", params?.productId ?? ""), className }, children),
  notFound: () => { throw new Error("Unexpected missing product"); },
}));
vi.mock("@tanstack/react-query", () => ({ queryOptions: (options: unknown) => options }));
vi.mock("@/lib/products.functions", () => ({ getProducts: () => { throw new Error("Unexpected catalog call"); } }));
vi.mock("@/lib/cart-context", () => ({
  useCart: () => ({ addItem: () => { throw new Error("Unexpected cart operation"); } }),
  buildAddPayload: () => { throw new Error("Unexpected checkout preparation"); },
}));
vi.mock("@/lib/seo", () => ({ SITE_URL: "https://keeptxred.com" }));

const product: Product = {
  id: "6a45389b4a06e00a2f00683c",
  title: "Keep Texas Red Sticker | Texas Flag Outline, Patriotic Red White Blue",
  description: "A bold, patriotic vinyl sticker with attitude—this glossy kiss-cut design layers rough brush strokes, the Lone Star silhouette, and striking red-white-blue colors to shout allegiance without being loud. Stick it on a laptop, water-resistant journal, car window, or toolbox to add a rugged, lived-in vibe. The textured brushwork and high-contrast typography read from a distance and hold their color over time, so the statement stays sharp through daily wear. Adults who want to express state pride with a bit of edge will find this sticker sits naturally among work rigs, field gear, and everyday carry. Choose a transparent or white-backed option and pick a size that fits your setup—application is quick and smooth for a clean finish. Product features - Glossy paper finish with scratch-resistant s",
  price: 5.99, currency: "USD", image: "/fixture.jpg", url: "/shop/6a45389b4a06e00a2f00683c",
  variants: [
    {
      "id": 45750,
      "title": "3\" × 3\" / White",
      "color": "3\" × 3\"",
      "price": 5.99,
      "is_enabled": true,
      "image": "/fixture.jpg"
    },
    {
      "id": 45752,
      "title": "4\" × 4\" / White",
      "color": "4\" × 4\"",
      "price": 6.99,
      "is_enabled": true,
      "image": "/fixture.jpg"
    },
    {
      "id": 45754,
      "title": "6\" × 6\" / White",
      "color": "6\" × 6\"",
      "price": 8.99,
      "is_enabled": true,
      "image": "/fixture.jpg"
    },
    {
      "id": 45748,
      "title": "2\" × 2\" / White",
      "color": "2\" × 2\"",
      "price": 4.99,
      "is_enabled": true,
      "image": "/fixture.jpg"
    }
  ],
};

describe("exact row13 truncated sticker source and reader", () => {
  beforeEach(() => { state.product = product; });
  it("only replaces the exact truncation witness and retains the full reviewed guard", () => {
    expect(product.description).toHaveLength(800);
    expect(seoDescription(product)).toContain("does not establish outdoor suitability");
    expect(seoDescription(product)).not.toContain("Choose a transparent");
    expect(reviewedBuyingGuide(product)?.choice).toContain("does not verify outdoor");
    expect(seoSnippetDescription(product).length).toBeLessThanOrEqual(175);
    for (const altered of [
      { ...product, id: "other" },
      { ...product, title: "Changed product" },
      { ...product, description: product.description.slice(0, -1) },
      { ...product, description: product.description + "x" },
      { ...product, description: product.description.replace("glossy", "matte") },
    ]) {
      expect(reviewedBuyingGuide(altered)).toBeUndefined();
      expect(seoDescription(altered)).toBe(altered.description.trim());
    }
    for (const [id, record] of Object.entries(INDEXED_PRODUCT_COPY)) {
      const verified = { id, title: record.original, description: record.anchor };
      expect(seoDescription(verified)).toBe(record.copy);
      expect(reviewedBuyingGuide(verified)).toEqual(INDEXED_PRODUCT_BUYING_GUIDES[id]);
    }
  });
  it("compiles the actual detail route, body and product head against the exact enabled catalog options", () => {
    const route = Route as unknown as {
      component: React.ComponentType;
      head: (args: { loaderData: { product: Product } }) => {
        meta: Array<{ name?: string; content?: string }>;
        links: Array<{ rel: string; href: string }>;
        scripts: Array<{ children: string }>;
      };
    };
    const html = renderToStaticMarkup(React.createElement(route.component));
    expect(html).toContain("does not establish outdoor suitability");
    expect(html).toContain("does not verify outdoor or waterproof performance");
    expect(html).toContain("Available options and prices");
    expect(html).toContain("$5.99");
    expect(html).toContain("$4.99");
    expect(html).toContain("$8.99");
    expect(html).toContain("Selected option:");
    expect(html).toContain("White / 3");
    expect(html).not.toContain("Choose a transparent");
    expect(html).not.toContain("Stick it on a laptop");
    expect(html).toContain('href="/shop/6a466888b706a0bfc50e0a2e"');
    const head = route.head({ loaderData: { product } });
    expect(head.links).toEqual([{ rel: "canonical", href: "https://keeptxred.com/shop/" + product.id }]);
    expect(head.meta.find(item => item.name === "description")?.content).toBe(seoSnippetDescription(product));
    const schema = JSON.parse(head.scripts[0].children);
    expect(schema.description).toBe(seoDescription(product));
    expect(schema.offers.price).toBe("5.99");
    expect(schema.offers.priceCurrency).toBe("USD");
    expect(schema.url).toBe("https://keeptxred.com/shop/" + product.id);
  });
});
