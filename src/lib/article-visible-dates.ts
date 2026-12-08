export type VisibleArticleDates = {
  publishedIso: string;
  updatedIso: string | null;
};

export function validArticleDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  const iso = parsed.toISOString();
  // A recorded calendar date has no time or zone. Retain that precision.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return iso.slice(0, 10) === value ? value : null;
  return iso;
}

/**
 * Reader-facing article dates must never imply an update happened before or at
 * publication. Legacy static bodies often stored only a calendar review date,
 * which parses at midnight and can therefore precede a later publication time
 * on the same day. In those cases we show Published only. Updated appears only
 * when there is a genuinely later timestamp/date.
 */
export function visibleArticleDates(
  publishedAt: string | null | undefined,
  bodyUpdated: string | null | undefined,
): VisibleArticleDates {
  const publishedIso = validArticleDate(publishedAt) ?? validArticleDate(bodyUpdated) ?? new Date(0).toISOString();
  const candidateUpdated = validArticleDate(bodyUpdated);
  if (!candidateUpdated) return { publishedIso, updatedIso: null };

  return new Date(candidateUpdated).getTime() > new Date(publishedIso).getTime()
    ? { publishedIso, updatedIso: candidateUpdated }
    : { publishedIso, updatedIso: null };
}

/** Format a date-only record without shifting it into the prior Central day. */
export function formatArticleDate(value: string): string {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: /^\d{4}-\d{2}-\d{2}$/.test(value) ? "UTC" : "America/Chicago",
  });
}
