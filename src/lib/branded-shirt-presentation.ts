/** Exact verified Printify brand presentation for one product. This is a
 * display-only overlay: never alter catalog data, price, variants or fulfillment. */
export const BRANDED_SHIRT_ID = "6a466888b706a0bfc50e0a2e";
export const BRANDED_SHIRT_COPY = "An original design from the Keep Texas Red collection.";
const COLLAR_MOCKUPS = [
  { path: "/shop-media/6a466888b706a0bfc50e0a2e/collar-white.jpg", alt: "Printify mockup of the white Texas flag shirt showing its Keep Texas Red inside-neck label" },
  { path: "/shop-media/6a466888b706a0bfc50e0a2e/collar-black.jpg", alt: "Printify mockup of the black Texas flag shirt showing its Keep Texas Red inside-neck label" },
  { path: "/shop-media/6a466888b706a0bfc50e0a2e/collar-red.jpg", alt: "Printify mockup of the red Texas flag shirt showing its Keep Texas Red inside-neck label" },
] as const;

export function brandedShirtCopy(id: string): string | undefined {
  return id === BRANDED_SHIRT_ID ? BRANDED_SHIRT_COPY : undefined;
}

export function brandedShirtMockups(id: string) {
  return id === BRANDED_SHIRT_ID ? COLLAR_MOCKUPS : [];
}

export function appendBrandedShirtMockups(id: string, existing: string[], origin = ""): string[] {
  if (id !== BRANDED_SHIRT_ID) return existing;
  return Array.from(new Set([...existing, ...brandedShirtMockups(id).map(item => origin + item.path)]));
}

export function brandedShirtMockupAlt(id: string, path: string): string | undefined {
  return brandedShirtMockups(id).find(item => item.path === path)?.alt;
}
