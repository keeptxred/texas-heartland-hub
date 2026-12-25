import type { Product } from "@/lib/products.functions";
import { INDEXED_PRODUCT_COPY, INDEXED_PRODUCT_BUYING_GUIDES } from "@/lib/indexed-product-copy";
import { TRUNCATED_INDEXED_PRODUCTS } from "@/lib/truncated-indexed-product-copy";

type ShopSeoProduct = Pick<Product, "title"> & Partial<Pick<Product, "id" | "description">>;
function reviewedProduct(product: ShopSeoProduct) {
  const entry = product.id && INDEXED_PRODUCT_COPY[product.id];
  return entry && product.title.trim() === entry.original ? entry : undefined;
}

const BRAND = "Keep Texas Red";

/**
 * Manufacturer / generic terms we strip from Printify titles before rebuilding
 * a Texas-first SEO title.
 */
const NOISE = [
  "unisex",
  "heavy blend",
  "heavyweight",
  "cotton canvas",
  "kiss[-\\s]?cut",
  "die[-\\s]?cut",
  "gildan",
  "bella\\s*\\+?\\s*canvas",
  "next level",
  "champion",
  "premium",
  "classic",
  "eco",
  "organic",
  "adult",
];

/**
 * Product-type keywords we normalize to a clean noun for the SEO title.
 * Order matters: first match wins.
 */
const TYPE_MAP: Array<[RegExp, string]> = [
  [/hoodie|pullover|sweatshirt/i, "Hoodie"],
  [/long[-\s]?sleeve/i, "Long Sleeve Tee"],
  [/t[-\s]?shirt|\btee\b/i, "Tee"],
  [/tote\s*bag|canvas\s*tote/i, "Canvas Tote Bag"],
  [/beanie/i, "Beanie"],
  [/trucker/i, "Trucker Hat"],
  [/snapback/i, "Snapback Hat"],
  [/dad\s*hat/i, "Dad Hat"],
  [/\bcap\b|\bhat\b/i, "Hat"],
  [/mug/i, "Mug"],
  [/poster|print/i, "Poster Print"],
  [/sticker/i, "Vinyl Stickers"],
  [/mouse\s*pad/i, "Mouse Pad"],
  [/pillow/i, "Throw Pillow"],
  [/tank/i, "Tank Top"],
];

function stripNoise(input: string): string {
  let out = input;
  for (const n of NOISE) out = out.replace(new RegExp(`\\b${n}\\b`, "gi"), "");
  return out.replace(/\s{2,}/g, " ").trim();
}

function inferProductType(title: string): string {
  for (const [rx, label] of TYPE_MAP) if (rx.test(title)) return label;
  const cleaned = stripNoise(title);
  return cleaned || "Apparel";
}

/**
 * Returns an SEO-optimized display title for a Printify product. If the
 * source title already contains Texas-flavored branding we leave it alone.
 */
export function seoTitle(product: ShopSeoProduct): string {
  const reviewed = reviewedProduct(product);
  if (reviewed) return reviewed.title;
  const truncated = matchedTruncatedIndexedProduct(product, plainText(product.description || ""));
  if (truncated) return truncated.title;
  const raw = (product.title || "").trim();
  if (!raw) return `${BRAND} Texas Patriotic Apparel`;
  if (/(keep\s*texas\s*red|texas\s*flag|texas|patriotic)/i.test(raw)) return raw;
  const type = inferProductType(raw);
  return `${BRAND} Texas Patriotic ${type}`;
}

function plainText(value: string): string {
  return value
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}


/** Exact Dec18 synchronized record lost its reviewed limitation due to the
 * known 800-character catalog truncation. Do not reinstate old specifications
 * or assert a different backing. Leave every other source record unchanged. */
const TRUNCATED_STICKER_ID = "6a45389b4a06e00a2f00683c";
const TRUNCATED_STICKER_SOURCE = "A bold, patriotic vinyl sticker with attitude—this glossy kiss-cut design layers rough brush strokes, the Lone Star silhouette, and striking red-white-blue colors to shout allegiance without being loud. Stick it on a laptop, water-resistant journal, car window, or toolbox to add a rugged, lived-in vibe. The textured brushwork and high-contrast typography read from a distance and hold their color over time, so the statement stays sharp through daily wear. Adults who want to express state pride with a bit of edge will find this sticker sits naturally among work rigs, field gear, and everyday carry. Choose a transparent or white-backed option and pick a size that fits your setup—application is quick and smooth for a clean finish. Product features - Glossy paper finish with scratch-resistant s";
const TRUNCATED_STICKER_COPY =
  "Glossy kiss-cut vinyl sticker with a distressed red, white and blue Texas outline. The current listing does not establish outdoor suitability, water resistance or adhesive removability. Choose from the enabled options shown on this page.";
const TRUNCATED_STICKER_GUIDE = {
  choice: "Choose this sticker for the state-outline graphic. The current source does not verify outdoor or waterproof performance; do not assume it is suitable for a car window, outdoor cooler or dishwasher.",
  check: "Measure the intended flat display area before choosing a size. Check the actual enabled backing, dimensions and price in the options below. Ask customer support before ordering if moisture exposure or removability matters.",
  comparison: {
    id: "6a466888b706a0bfc50e0a2e",
    label: "Texas flag outline tee — a wearable alternative to a sticker",
  },
};
function matchesTruncatedSticker(product: ShopSeoProduct, sourceDescription: string) {
  return product.id === TRUNCATED_STICKER_ID && Boolean(reviewedProduct(product)) &&
    sourceDescription === TRUNCATED_STICKER_SOURCE;
}

function matchedTruncatedIndexedProduct(product: ShopSeoProduct, sourceDescription: string) {
  if (!product.id || !Object.prototype.hasOwnProperty.call(TRUNCATED_INDEXED_PRODUCTS, product.id)) return undefined;
  const entry = TRUNCATED_INDEXED_PRODUCTS[product.id as keyof typeof TRUNCATED_INDEXED_PRODUCTS];
  return sourceDescription === entry.source && (entry.sourceTitles as readonly string[]).includes(product.title.trim()) ? entry : undefined;
}

export function reviewedBuyingGuide(product: ShopSeoProduct) {
  const reviewed = reviewedProduct(product);
  const sourceDescription = plainText(product.description || "");
  if (reviewed && product.id && sourceDescription.toLowerCase().includes(reviewed.anchor.toLowerCase())) {
    return INDEXED_PRODUCT_BUYING_GUIDES[product.id];
  }
  if (matchesTruncatedSticker(product, sourceDescription)) return TRUNCATED_STICKER_GUIDE;
  return matchedTruncatedIndexedProduct(product, sourceDescription)?.guide;
}

export function seoDescription(product: ShopSeoProduct): string {
  const sourceDescription = plainText(product.description || "");
  const reviewed = reviewedProduct(product);
  if (reviewed && sourceDescription.toLowerCase().includes(reviewed.anchor.toLowerCase())) return reviewed.copy;
  if (matchesTruncatedSticker(product, sourceDescription)) return TRUNCATED_STICKER_COPY;
  const truncated = matchedTruncatedIndexedProduct(product, sourceDescription);
  if (truncated) return truncated.copy;
  if (sourceDescription.length >= 80) return sourceDescription;

  const title = seoTitle(product);
  return `Shop ${title}, made for proud Texans who want to show their Lone Star State spirit. Choose from available colors and sizes, check out securely, and support the independent Keep Texas Red newsroom with every order.`;
}

/** Concise search/social metadata; preserve complete source copy in the page,
 * Product structured data, and Merchant Center feed. */
export function seoSnippetDescription(product: ShopSeoProduct): string {
  const full = seoDescription(product);
  if (full.length <= 175) return full;
  const firstSentence = full.match(/^.{65,171}?[.!?](?=\s|$)/)?.[0];
  if (firstSentence) return firstSentence;
  const clipped = full.slice(0, 172).replace(/\s+\S*$/, "").trim();
  return clipped ? clipped + "…" : full.slice(0, 172) + "…";
}

export function seoAlt(product: Pick<Product, "title">, color?: string | null): string {
  const t = seoTitle(product);
  return color ? `${t} in ${color} by ${BRAND}` : `${t} by ${BRAND}`;
}

export function productSlug(product: Pick<Product, "id" | "title">): string {
  const base = seoTitle(product)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || product.id;
}