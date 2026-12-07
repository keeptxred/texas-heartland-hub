/**
 * A current-news timeline must not treat the fallback Reserve Desk's useful
 * evergreen explainers as news reports. This is display classification only:
 * it cannot approve, publish or promote a row through quality gates.
 */
export const RESERVE_DESK_SOURCE = "Keep TX Red Reserve Desk";

type NewsroomItem = {
  source_name?: string | null;
  kind?: string | null;
};

export type ArchivedNewsroomItem = NewsroomItem & {
  quality_flags?: string[] | null;
};

export function isReserveDeskExplainer(article: NewsroomItem): boolean {
  return (article.source_name ?? "").trim().toLowerCase() === RESERVE_DESK_SOURCE.toLowerCase();
}

export function isNewsroomReport(article: NewsroomItem): boolean {
  return article.kind === "news" && !isReserveDeskExplainer(article);
}

const ARCHIVE_EXCLUSION_FLAGS = new Set([
  // Newsroom archives are an internal discovery surface. Do not promote
  // previously flagged low-value, repetitive or unsafe articles to it.
  "seo_noindex",
  "seo_low_value_commodity",
  "source_integrity_failure",
  "internal_repetition",
  "legacy_url_restored",
  "historical_archive",
  "historical_reconstruction",
]);

export function isEligiblePreviousReport(article: ArchivedNewsroomItem): boolean {
  return isNewsroomReport(article)
    && !(article.quality_flags ?? []).some((flag) => ARCHIVE_EXCLUSION_FLAGS.has(flag));
}


// A brand asset is not a story photo, even if a legacy row marks it ready.
const BRAND_IMAGE = /(?:^|\/)(?:og\/default\.jpg|hero-flag(?:-[\w-]+)?\.(?:jpg|jpeg|png|webp))(?:[?#].*)?$/i;

export function verifiedNewsroomImage(article: {
  image_generation_status?: string | null;
  featured_image_url?: string | null;
}): string | null {
  const url = article.featured_image_url?.trim();
  return article.image_generation_status === "ready" && url && !BRAND_IMAGE.test(url)
    ? url
    : null;
}

export function newsroomPublicationDate(iso: string): string {
  const date = new Date(iso);
  return Number.isFinite(date.getTime()) ? date.toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric", timeZone: "America/Chicago",
  }) : "Date unavailable";
}

/** Keep the home news rail current and editorial, without padding it with guides. */
export function homepageNewsReports<T extends NewsroomItem & {
  slug: string; title: string; published_at: string;
}>(articles: T[], limit = 9): T[] {
  return articles.filter((article) =>
    article.slug && article.title && isNewsroomReport(article)
    && Number.isFinite(Date.parse(article.published_at)),
  ).sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
    .slice(0, limit);
}
