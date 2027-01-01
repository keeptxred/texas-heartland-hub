import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { BRANDED_SHIRT_ID, BRANDED_SHIRT_COPY, brandedShirtCopy, brandedShirtMockups, appendBrandedShirtMockups, brandedShirtMockupAlt } from "@/lib/branded-shirt-presentation";

describe("one exact supplier-verified branded shirt", () => {
  const existing = ["https://example.test/front.jpg", "https://example.test/back.jpg"];
  it("appends three exact photos only to the authorized immutable product ID", () => {
    const images = brandedShirtMockups(BRANDED_SHIRT_ID);
    expect(images).toHaveLength(3);
    expect(new Set(images.map(image => image.path)).size).toBe(3);
    expect(appendBrandedShirtMockups(BRANDED_SHIRT_ID, existing)).toEqual([...existing, ...images.map(image => image.path)]);
    expect(appendBrandedShirtMockups(BRANDED_SHIRT_ID, existing, "https://keeptxred.com")).toEqual([...existing, ...images.map(image => "https://keeptxred.com" + image.path)]);
    expect(appendBrandedShirtMockups(BRANDED_SHIRT_ID, [...existing, images[0].path])).toHaveLength(5);
    expect(existing).toEqual(["https://example.test/front.jpg", "https://example.test/back.jpg"]);
    expect(brandedShirtCopy(BRANDED_SHIRT_ID)).toBe(BRANDED_SHIRT_COPY);
    const expectedHashes = ["33c482cdccff4920e03ab7bb8bd108b25272ee83ba2920447fef5886343f135a", "ff3541a8bcd581f50d09a852e81cfa3b5db1637324e2769f2de31accfcfef0f5", "9347948c3dbc3ed12d411c5141623e57db7b6dca88c7ae1f44279c81dfacd0e7"];
    for (const [index, item] of images.entries()) {
      expect(brandedShirtMockupAlt(BRANDED_SHIRT_ID, item.path)).toBe(item.alt);
      expect(item.alt).toContain("Printify mockup");
      const bytes = readFileSync(new URL("../../public" + item.path, import.meta.url));
      expect(bytes[0]).toBe(0xff);
      expect(bytes[1]).toBe(0xd8);
      expect(bytes.length).toBeGreaterThan(200000);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(expectedHashes[index]);
    }
  });
  it.each(["", "ktr-tee-red", BRANDED_SHIRT_ID + "x", BRANDED_SHIRT_ID.toUpperCase(), "6a500b2ff2038250b80cad63"])("leaves %s unchanged", (id) => {
    expect(brandedShirtCopy(id)).toBeUndefined();
    expect(brandedShirtMockups(id)).toEqual([]);
    expect(appendBrandedShirtMockups(id, existing)).toBe(existing);
    expect(brandedShirtMockupAlt(id, brandedShirtMockups(BRANDED_SHIRT_ID)[0].path)).toBeUndefined();
  });
  it("keeps the reader selection, cart payload, SEO hold, and catalog price logic unchanged", () => {
    const detail = readFileSync(new URL("../routes/shop.$productId.tsx", import.meta.url), "utf8");
    const shop = readFileSync(new URL("../routes/shop.index.tsx", import.meta.url), "utf8");
    expect(detail).toContain("appendBrandedShirtMockups(product.id, originalImages, SITE_URL)");
    expect(detail).toContain("appendBrandedShirtMockups(product.id, Array.from(new Set([displayImage, ...(selectedVariant?.images ?? [])].filter(Boolean))))");
    expect(detail).toContain("image: displayImage,");
    expect(detail).toContain("price: unitPrice, qty, variant: selectedVariant,");
    expect(detail).toContain("isOriginalValueHeld(`/shop/${p.id}`)");
    expect(detail).toContain("setSelectedGalleryImage(null)");
    expect(shop).toContain("const brandCopy = brandedShirtCopy(product.id);");
    expect(shop).toContain("formatPrice(product)");
  });
});
