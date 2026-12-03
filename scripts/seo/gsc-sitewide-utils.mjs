const CANONICAL_ORIGIN = 'https://keeptxred.com';
const ALLOWED_HOSTS = new Set(['keeptxred.com', 'www.keeptxred.com']);

export function normalizeSiteUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  let parsed;
  try {
    parsed = new URL(value.trim());
  } catch {
    return null;
  }
  if (!ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) return null;
  let path = parsed.pathname.replace(/\/{2,}/g, '/');
  if (path.length > 1) path = path.replace(/\/+$/, '');
  if (!path.startsWith('/')) path = `/${path}`;
  return { url: `${CANONICAL_ORIGIN}${path}`, path };
}

function decodeXml(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export function extractSitemapLocs(xml) {
  if (typeof xml !== 'string') return [];
  const locations = [];
  const pattern = /<loc>\s*([^<]+?)\s*<\/loc>/gi;
  let match;
  while ((match = pattern.exec(xml)) !== null) {
    const decoded = decodeXml(match[1].trim());
    if (decoded) locations.push(decoded);
  }
  return locations;
}

function topLevelPathBucket(url) {
  try {
    const segment = new URL(url).pathname.split('/').filter(Boolean)[0];
    return segment || '~root';
  } catch {
    return '~invalid';
  }
}

export function selectInspectionUrls({ sitemapUrls, priorityUrls, limit, metricDate, fullSitemap = false }) {
  const cappedLimit = Math.max(1, Math.min(fullSitemap ? 1000 : 500, Number(limit) || 200));
  const priority = [];
  const seen = new Set();
  for (const value of priorityUrls ?? []) {
    const normalized = normalizeSiteUrl(value);
    if (!normalized || seen.has(normalized.url)) continue;
    seen.add(normalized.url);
    priority.push(normalized.url);
    if (priority.length >= Math.min(25, cappedLimit)) break;
  }

  const remaining = [...new Set((sitemapUrls ?? [])
    .map((value) => normalizeSiteUrl(value)?.url)
    .filter(Boolean))]
    .filter((url) => !seen.has(url))
    .sort();

  // A recovery census must cover every canonical sitemap URL, not merely
  // increase the sample. Refuse a truncated census and preserve the daily
  // rotating sample behavior for ordinary runs.
  if (fullSitemap) {
    if (priority.length + remaining.length > cappedLimit) {
      throw new Error(`Full sitemap inspection needs ${priority.length + remaining.length} slots, exceeding the configured ${cappedLimit} cap`);
    }
    return [...priority, ...remaining];
  }

  const slots = Math.max(0, cappedLimit - priority.length);
  if (slots === 0 || remaining.length === 0) return priority.slice(0, cappedLimit);

  const dateMs = Date.parse(`${metricDate}T00:00:00Z`);
  const dayNumber = Number.isFinite(dateMs) ? Math.floor(dateMs / 86_400_000) : 0;

  // Avoid taking one large lexicographic slice of the sitemap. That can make a
  // daily 200-URL inspection sample overwhelmingly represent a single route
  // family (for example /texas-politics/figures). Group by top-level path,
  // rotate each group daily, and round-robin across groups so each snapshot is
  // useful for sitewide indexing decisions while remaining deterministic.
  const buckets = new Map();
  for (const url of remaining) {
    const key = topLevelPathBucket(url);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(url);
  }

  const bucketKeys = [...buckets.keys()].sort();
  const bucketStart = bucketKeys.length > 0 ? dayNumber % bucketKeys.length : 0;
  const rotatedKeys = bucketKeys.map((_, index) => bucketKeys[(bucketStart + index) % bucketKeys.length]);
  const queues = new Map();
  for (const key of rotatedKeys) {
    const values = buckets.get(key) ?? [];
    const start = values.length > 0 ? dayNumber % values.length : 0;
    queues.set(key, values.map((_, index) => values[(start + index) % values.length]));
  }

  const rotated = [];
  let cursor = 0;
  while (rotated.length < Math.min(slots, remaining.length)) {
    let added = false;
    for (const key of rotatedKeys) {
      const queue = queues.get(key) ?? [];
      if (cursor >= queue.length) continue;
      rotated.push(queue[cursor]);
      added = true;
      if (rotated.length >= Math.min(slots, remaining.length)) break;
    }
    if (!added) break;
    cursor += 1;
  }

  return [...priority, ...rotated];
}

// These read-only reports use the same Search Console property credential as
// the daily URL Inspection sync. Sitemap submission counts are not indexing
// counts; deprecated Google sitemap `indexed` values are deliberately ignored.
export async function fetchGscPropertyDiagnostics({ accessToken, siteUrl, endDate, fetchImpl = fetch }) {
  const base = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}`;
  const auth = { Authorization: `Bearer ${accessToken}` };
  const dateBefore = (days) => new Date(Date.parse(`${endDate}T00:00:00Z`) - days * 86400000).toISOString().slice(0, 10);
  const startDate = dateBefore(55);
  const index = 'https://keeptxred.com/sitemap.xml';
  const read = async (url, init, shape) => {
    try {
      const response = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(15000) });
      if (!response.ok) return { ok: false, httpStatus: response.status };
      return { ok: true, ...shape(await response.json()) };
    } catch (error) {
      // Never echo response bodies, credential claims or headers into logs.
      return { ok: false, error: error?.name === 'TimeoutError' ? 'timeout' : 'request_or_response_error' };
    }
  };
  const summarizeSitemaps = (payload) => {
    const rows = payload?.sitemap ?? [];
    if (!Array.isArray(rows)) throw new Error('invalid sitemap response');
    return { count: rows.length, sitemaps: rows.map((row) => ({
      path: String(row.path || ''), lastSubmitted: row.lastSubmitted ?? null,
      lastDownloaded: row.lastDownloaded ?? null, isPending: row.isPending ?? null,
      isSitemapsIndex: row.isSitemapsIndex ?? null, warnings: row.warnings ?? null,
      errors: row.errors ?? null, type: row.type ?? null,
      contents: (Array.isArray(row.contents) ? row.contents : []).map(({ type, submitted }) => ({ type, submitted })),
    })) };
  };
  const summarizePerformance = (payload) => {
    if (payload?.responseAggregationType !== 'byProperty') throw new Error('unexpected aggregation');
    const rows = payload?.rows ?? [];
    if (!Array.isArray(rows)) throw new Error('invalid performance response');
    const days = new Map();
    for (const row of rows) {
      const date = row?.keys?.[0];
      const clicks = row.clicks, impressions = row.impressions;
      if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < startDate || date > endDate || days.has(date) || !Number.isFinite(clicks) || clicks < 0 || !Number.isFinite(impressions) || impressions < 0) throw new Error('invalid property day');
      days.set(date, { clicks, impressions });
    }
    const windows = [['latest_7', 6, 0], ['prior_7', 13, 7], ['latest_28', 27, 0], ['prior_28', 55, 28]].map(([label, from, to]) => {
      const start = dateBefore(from), end = dateBefore(to);
      const values = [...days].filter(([date]) => date >= start && date <= end).map(([, value]) => value);
      return { label, start, end, observedDates: values.length, clicks: values.reduce((sum, row) => sum + row.clicks, 0), impressions: values.reduce((sum, row) => sum + row.impressions, 0) };
    });
    return { aggregationType: 'byProperty', searchType: 'web', dataState: 'final', startDate, endDate, observedDates: days.size, windows };
  };
  const [submitted, indexChildren, performance] = await Promise.all([
    read(`${base}/sitemaps`, { method: 'GET', headers: auth }, summarizeSitemaps),
    read(`${base}/sitemaps?sitemapIndex=${encodeURIComponent(index)}`, { method: 'GET', headers: auth }, summarizeSitemaps),
    read(`${base}/searchAnalytics/query`, {
      method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ startDate, endDate, dimensions: ['date'], type: 'web', aggregationType: 'byProperty', rowLimit: 100, dataState: 'final' }),
    }, summarizePerformance),
  ]);
  return { siteUrl, observedAt: new Date().toISOString(), sitemapIndex: index, submitted, indexChildren, performance };
}
