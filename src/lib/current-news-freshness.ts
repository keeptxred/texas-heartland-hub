/**
 * Current-news lists are a dated news product, not a catalogue of recovered
 * historical links. Historical URLs stay available on their own routes and
 * via the author/archive experience, but should not appear as "Latest".
 */
export const CURRENT_NEWS_WINDOW_DAYS = 7;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const MAX_CLOCK_SKEW_MS = 60 * 60 * 1000;

export type CurrentNewsCandidate = {
  published_at: string;
  quality_flags?: string[] | null;
  source_url?: string | null;
  body_json?: unknown;
};

/** The SOS press-release archive uses a verified MMDDYY permalink format. */
function datedSosRelease(value: string): number | null {
  try {
    const u = new URL(value);
    if (!['www.sos.state.tx.us', 'sos.state.tx.us', 'www.sos.texas.gov', 'sos.texas.gov'].includes(u.hostname.toLowerCase())) return null;
    const m = u.pathname.match(/^\/about\/newsreleases\/(20\d{2})\/(\d{2})(\d{2})(\d{2})\.shtml$/i);
    if (!m || m[1].slice(2) !== m[4]) return null;
    const year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date.getTime() : null;
  } catch { return null; }
}

function newestDatedSosSource(article: CurrentNewsCandidate): number | null {
  const body = article.body_json;
  const sources = body && typeof body === 'object' && 'sources' in body && Array.isArray(body.sources) ? body.sources : [];
  const urls = new Set([article.source_url, ...sources.map((source: {url?: unknown} | null) => source?.url)].filter((v): v is string => typeof v === 'string' && Boolean(v.trim())));
  if (!urls.size) return null;
  const dates = [...urls].map(datedSosRelease);
  // Only apply when EVERY evidence URL is a dated SOS release. A report with
  // independent or undated evidence may still describe a genuine new event.
  const dated = dates.filter((date): date is number => date !== null);
  return dated.length === urls.size ? Math.max(...dated) : null;
}

export function isCurrentNewsCandidate(
  article: CurrentNewsCandidate,
  now = new Date(),
): boolean {
  if ((article.quality_flags ?? []).some((flag) =>
    flag === "legacy_url_restored" || flag === "historical_archive" || flag === "historical_reconstruction" || flag === "historical_source_context_verified"
  )) return false;

  const publicationMs = Date.parse(article.published_at);
  if (!Number.isFinite(publicationMs)) return false;
  // A recent rewrite of exclusively old dated official releases is not current reporting.
  // Compare calendar days, avoiding a false rejection due to the unknown release time.
  const sourceDay = newestDatedSosSource(article);
  if (sourceDay !== null) {
    const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    if (today - sourceDay > CURRENT_NEWS_WINDOW_DAYS * ONE_DAY_MS) return false;
  }
  const ageMs = now.getTime() - publicationMs;
  return ageMs >= -MAX_CLOCK_SKEW_MS
    && ageMs <= CURRENT_NEWS_WINDOW_DAYS * ONE_DAY_MS;
}
