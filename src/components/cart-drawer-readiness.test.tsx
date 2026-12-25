import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CartButton } from "@/components/cart-drawer";

const cart = vi.hoisted(() => ({ isReady: false, count: 0, open: vi.fn() }));
vi.mock("@/lib/cart-context", () => ({ useCart: () => cart }));

describe("Shop bag opener readiness", () => {
  beforeEach(() => { cart.isReady = false; cart.count = 0; cart.open.mockClear(); });
  it("renders an actual native disabled button before the existing cart provider is ready", () => {
    const html = renderToStaticMarkup(<CartButton />);
    expect(html).toContain('type="button"');
    expect(html).toContain('disabled=""');
    expect(html).toContain('data-cart-ready="false"');
    expect(html).toContain('aria-label="Open bag, 0 items"');
    expect(cart.open).not.toHaveBeenCalled();
  });
  it("enables the same exact named control when the cart provider completes", () => {
    cart.isReady = true; cart.count = 2;
    const html = renderToStaticMarkup(<CartButton />);
    expect(html).not.toContain('disabled=""');
    expect(html).toContain('data-cart-ready="true"');
    expect(html).toContain('aria-label="Open bag, 2 items"');
    expect(cart.open).not.toHaveBeenCalled();
  });
});
