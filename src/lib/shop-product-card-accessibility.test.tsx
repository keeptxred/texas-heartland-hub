import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Product } from "@/lib/products.functions";
import { ProductCard } from "@/routes/shop.index";

const preview = vi.hoisted(() => ({ current: null as string | null }));
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: () => [
      preview.current,
      (update: (previous: string | null) => string | null) => {
        preview.current = update(preview.current);
      },
    ],
  };
});
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (definition: unknown) => definition,
  Link: ({ params, className, children }: { params: { productId: string }; className: string; children: React.ReactNode }) =>
    React.createElement("a", { href: "/shop/" + params.productId, className }, children),
}));
vi.mock("@tanstack/react-query", () => ({ queryOptions: (options: unknown) => options, useSuspenseQuery: () => { throw new Error("Unexpected shop query"); } }));
vi.mock("@/lib/products.functions", () => ({ getProducts: () => { throw new Error("Unexpected catalog read"); } }));
vi.mock("@/lib/cart-context", () => ({ useCart: () => { throw new Error("Unexpected cart operation"); } }));
vi.mock("@/lib/shop-seo", () => ({
  seoTitle: (product: Product) => product.title,
  seoAlt: (product: Product, color: string | null) => product.title + (color ? " " + color : ""),
  reviewedBuyingGuide: () => false,
}));
vi.mock("@/lib/seo", () => ({ SITE_URL: "https://keeptxred.com" }));

const product: Product = {
  id: "fixture", title: "Texas test tee", price: 28, currency: "USD",
  image: "/default.jpg", url: "/shop/fixture", description: "Test fixture",
  variants: [
    { id: 1, title: "M / Red", color: "Red", price: 28, image: "/red.jpg" },
    { id: 2, title: "M / Black", color: "Black", price: 34, image: "/black.jpg" },
    { id: 3, title: "M / White", color: "White", price: 1, image: "/white.jpg", is_enabled: false },
    { id: 4, title: "L / Red", color: "Red", price: 28, image: "/red2.jpg" },
  ],
};

type Element = React.ReactElement<Record<string, unknown>>;
function descendants(node: React.ReactNode): Element[] {
  if (!React.isValidElement<Record<string, unknown>>(node)) return [];
  return [node, ...React.Children.toArray(node.props.children as React.ReactNode).flatMap(descendants)];
}
function render() {
  const element = ProductCard({ product });
  return { element, html: renderToStaticMarkup(element), nodes: descendants(element) };
}
function nestedControl(html: string) {
  return [...html.matchAll(/<a(?:\s[^>]*)?>([\s\S]*?)<\/a>/gi)].some((match) =>
    /<(?:button|input|select|textarea|a)(?:\s|>)/i.test(match[1]),
  );
}
describe("Shop catalog product card accessibility and preview-only behavior", () => {
  beforeEach(() => { preview.current = null; });
  it("compiles the actual card into one detail link and separate native keyboard controls", () => {
    const { html, nodes } = render();
    expect(nestedControl(html)).toBe(false);
    expect(nestedControl('<a href="/shop/fixture"><button type="button">Red</button></a>')).toBe(true);
    expect(html.match(/<a href="\/shop\/fixture"/g)).toHaveLength(1);
    expect(html.indexOf("</a>")).toBeLessThan(html.indexOf("<button"));
    expect(html).toContain("Color previews for Texas test tee");
    const buttons = nodes.filter((node) => node.type === "button");
    expect(buttons).toHaveLength(2);
    expect(buttons.map((button) => button.props["aria-label"])).toEqual(["Preview Red color for Texas test tee", "Preview Black color for Texas test tee"]);
    for (const button of buttons) {
      expect(button.props.type).toBe("button");
      expect(button.props["aria-pressed"]).toBe(false);
      expect(button.props.tabIndex).toBeUndefined();
      expect(button.props.onKeyDown).toBeUndefined(); // native Enter/Space activation
      expect(String(button.props.className)).toContain("focus-visible:outline");
    }
    expect(html).not.toContain("Preview White");
    expect(html).toContain("$28.00–$34.00");
    expect(html).toContain('src="/default.jpg"');
  });
  it("renders explicit paired foregrounds for the two actual product badges", () => {
    const html = renderToStaticMarkup(ProductCard({ product: { ...product, isNew: true, isOnSale: true } }));
    expect(html).toMatch(/<span class="[^"]*bg-secondary[^"]*text-secondary-foreground[^"]*">New<\/span>/);
    expect(html).toMatch(/<span class="[^"]*bg-primary[^"]*text-primary-foreground[^"]*">Sale<\/span>/);
    expect(nestedControl(html)).toBe(false);
  });
  it("invokes the exact preview handler and updates only the mockup, not detail ID or price", () => {
    const activate = (color: string) => {
      const button = render().nodes.find((node) => node.type === "button" && node.props["aria-label"] === "Preview " + color + " color for Texas test tee");
      expect(button).toBeDefined();
      (button!.props.onClick as () => void)();
    };
    activate("Red");
    let result = render();
    expect(result.html).toContain('src="/red.jpg"');
    expect(result.html).toContain('alt="Texas test tee Red"');
    expect(result.nodes.find((node) => node.type === "button" && node.props["aria-label"] === "Preview Red color for Texas test tee")?.props["aria-pressed"]).toBe(true);
    activate("Black");
    result = render();
    expect(result.html).toContain('src="/black.jpg"');
    expect(result.html).toContain("$28.00–$34.00");
    expect(result.html).toContain('href="/shop/fixture"');
    activate("Black");
    expect(render().html).toContain('src="/default.jpg"');
  });
});
