import { isPlausiblePublishDate } from "./article-slug-integrity";

/**
 * Original, dated RSS sources with bounded supplemental coverage. These are
 * not replacements for wider Google discovery or proof of article readiness.
 * Keep them outside DIRECT_CORE_URLS and use existing rotated direct slots.
 */
export const ROTATED_OFFICIAL_RSS_SOURCES = [
  { name: "University of Texas at Austin — UT News", url: "https://news.utexas.edu/feed/", category: "Education", mode: "rss" },
  { name: "Texas State Library and Archives Commission — Library Developments", url: "https://www.tsl.texas.gov/ld/librarydevelopments/feed/", category: "Non-Political", mode: "rss" },
] as const;

const OFFICIAL_ARTICLES: Record<string, { host: string; path: RegExp }> = {
  [ROTATED_OFFICIAL_RSS_SOURCES[0].name]: { host: "news.utexas.edu", path: /^\/(\d{4})\/(\d{2})\/(\d{2})\/[a-z0-9][a-z0-9-]*\/$/ },
  [ROTATED_OFFICIAL_RSS_SOURCES[1].name]: { host: "www.tsl.texas.gov", path: /^\/ld\/librarydevelopments\/(\d{4})\/(\d{2})\/(\d{2})\/[a-z0-9][a-z0-9-]*\/$/ },
};

/** Canonicalize these exact feed URL variants when a registry row also exists. */
export function rotatedOfficialRssSource(url: string) {
  const key = url.trim().replace(/\/$/, "").toLowerCase();
  return ROTATED_OFFICIAL_RSS_SOURCES.find((source) => source.url.replace(/\/$/, "").toLowerCase() === key);
}

/**
 * undefined = unrelated existing RSS source; null = guarded item rejected.
 * Both enrolled feeds currently provide exact RFC 822 UTC pubDate and dated
 * original article permalinks. Do NOT inherit generic crawl-time date repair,
 * another publisher/campus domain, affiliate redirect or future/stale item.
 * UTC or Texas-local calendar dates are allowed for overnight publications.
 */
export function rotatedOfficialRssDate(sourceName: string, articleUrl: string, pubDate: string, now = new Date()): string | null | undefined {
  if (!Object.hasOwn(OFFICIAL_ARTICLES, sourceName)) return undefined;
  const expected = OFFICIAL_ARTICLES[sourceName];
  try {
    const article = new URL(articleUrl);
    if (article.protocol !== "https:" || article.hostname !== expected.host ||
        article.port || article.username || article.password || article.search || article.hash) return null;
    const match = expected.path.exec(article.pathname);
    if (!match) return null;
    if (!/^(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat), \d{2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} \+0000$/.test(pubDate)) return null;
    const published = new Date(pubDate);
    if (!isPlausiblePublishDate(published, now) || published.getTime() > now.getTime() ||
        published.toUTCString().replace(/ GMT$/, " +0000") !== pubDate) return null;
    const iso = published.toISOString();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(published);
    const part = (type: string) => parts.find((value) => value.type === type)?.value;
    const local = [part("year"), part("month"), part("day")].join("-");
    const pathDate = match.slice(1, 4).join("-");
    return pathDate === iso.slice(0, 10) || pathDate === local ? iso : null;
  } catch {
    return null;
  }
}
