import { describe, expect, it } from "vitest";
import { seoDescription, seoSnippetDescription } from "./shop-seo";
describe("shop snippet versus full source copy", () => {
  it("keeps care and feature copy intact while producing a readable snippet", () => {
    const product = {title:"Texas cap",description:"This low-profile Texas cap uses cotton twill and an adjustable closure for everyday wear. " + "Detailed supplier specification. ".repeat(20) + "Care instructions: spot clean."};
    expect(seoDescription(product)).toContain("Care instructions: spot clean.");
    expect(seoSnippetDescription(product)).toBe("This low-profile Texas cap uses cotton twill and an adjustable closure for everyday wear.");
    expect(seoSnippetDescription(product).length).toBeLessThanOrEqual(175);
  });
  it("preserves a short complete source description", () => {
    const product = {title:"Texas sticker",description:"This Texas sticker uses a glossy vinyl finish with a permanent adhesive. Choose your size."};
    expect(seoSnippetDescription(product)).toBe(seoDescription(product));
  });
});
