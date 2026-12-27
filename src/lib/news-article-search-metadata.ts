const SITE_ORIGIN = "https://keeptxred.com";
const BRAND_IMAGE = /(?:^|\/)(?:og\/default\.jpg|hero-flag(?:-[\w-]+)?\.(?:jpg|jpeg|png|webp)|keep-tx-red-icon\.svg)(?:[?#].*)?$/i;
const POLICING_IMAGE = "/images/news/texas-policing-agencies-compared-seven-role-0c284fef115e.webp";

/** Dimensions are physical originals, not an assumed display crop. Unknown
 * images retain their existing URL but do not claim unverified dimensions. */
export function articleSearchImage(image: string, usable: boolean, squareAssets: readonly string[]): { representative: boolean; width?: number; height?: number } {
  if (!usable || !image.trim() || BRAND_IMAGE.test(image.trim())) return { representative: false };
  let sameOriginPath: string | undefined;
  try {
    const url = new URL(image, SITE_ORIGIN);
    if (url.origin === SITE_ORIGIN && !url.search && !url.hash) sameOriginPath = url.pathname;
  } catch { return { representative: false }; }
  if (squareAssets.includes(image)) return { representative: true, width: 1024, height: 1024 };
  if (sameOriginPath === POLICING_IMAGE) return { representative: true, width: 1280, height: 672 };
  return { representative: true };
}

/** Do not invent a person or an author URL for an unregistered byline. */
export function articleSearchAuthor(byline: string, completeDeskSlug?: string): { profilePath?: string; fallbackOrganization: boolean } {
  if (completeDeskSlug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(completeDeskSlug)) return { profilePath: `/authors/${completeDeskSlug}`, fallbackOrganization: false };
  return { fallbackOrganization: byline === "Keep TX Red Editorial Team" };
}
