import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { extractSitemapLocs, normalizeSiteUrl, selectInspectionUrls, fetchGscPropertyDiagnostics } from './gsc-sitewide-utils.mjs';

const legacyWwwOrigin = `https://${['www', 'keeptxred', 'com'].join('.')}`;

describe('sitewide GSC URL utilities', () => {
  it('normalizes KeepTXRed URLs to the canonical host and strips query/hash', () => {
    expect(normalizeSiteUrl(`${legacyWwwOrigin}/texas-politics/figures/?utm_source=x#bio`)).toEqual({
      url: 'https://keeptxred.com/texas-politics/figures',
      path: '/texas-politics/figures',
    });
    expect(normalizeSiteUrl('https://example.com/texas')).toBeNull();
  });

  it('extracts sitemap locations including escaped query delimiters', () => {
    expect(extractSitemapLocs('<urlset><url><loc>https://keeptxred.com/a</loc></url><url><loc>https://keeptxred.com/b?x=1&amp;y=2</loc></url></urlset>')).toEqual([
      'https://keeptxred.com/a',
      'https://keeptxred.com/b?x=1&y=2',
    ]);
  });

  it('keeps the uncovered 2026 Texas Laws pages inside the existing small daily GSC priority budget', () => {
    // The CLI script authenticates to Google at module evaluation; inspect only
    // its static priority list here so no secrets or external API calls are needed.
    const source = readFileSync(new URL('./sync-gsc-sitewide.mjs', import.meta.url), 'utf8');
    const list = source.split('const builtInPriority = [')[1]?.split('];')[0] ?? '';
    expect(list).toContain('https://keeptxred.com/laws/topics');
    expect(list).toContain('https://keeptxred.com/laws/topic/wills-probate-inheritance-law');
    const priorities = [...list.matchAll(/'https:\/\/keeptxred\.com\/[^']*'/g)].map((match) => match[0]);
    expect(priorities.length).toBeLessThanOrEqual(25);
    expect(priorities.length).toBeGreaterThan(0);
    expect(new Set(priorities).size).toBe(priorities.length);
  });

  it('keeps priority pages and rotates sitemap inspection coverage deterministically', () => {
    const sitemapUrls = Array.from({ length: 20 }, (_, index) => `https://keeptxred.com/page-${index}`);
    const selected = selectInspectionUrls({
      sitemapUrls,
      priorityUrls: [`${legacyWwwOrigin}/texas-politics/figures/`, 'https://keeptxred.com/page-1'],
      limit: 6,
      metricDate: '2026-08-24',
    });
    expect(selected).toHaveLength(6);
    expect(selected[0]).toBe('https://keeptxred.com/texas-politics/figures');
    expect(selected[1]).toBe('https://keeptxred.com/page-1');
    expect(new Set(selected).size).toBe(selected.length);
  });

  it('covers every advertised URL and bounded priority URL during a recovery census', () => {
    const sitemapUrls = Array.from({ length: 616 }, (_, index) => `https://keeptxred.com/page-${index}`);
    const priorityUrls = ['https://keeptxred.com/page-0', 'https://keeptxred.com/retained-observation'];
    const selected = selectInspectionUrls({ sitemapUrls, priorityUrls, limit: 1000, metricDate: '2026-11-24', fullSitemap: true });
    expect(selected).toHaveLength(617);
    expect(new Set(selected)).toEqual(new Set([...sitemapUrls, ...priorityUrls]));
    expect(() => selectInspectionUrls({ sitemapUrls, priorityUrls, limit: 500, metricDate: '2026-11-24', fullSitemap: true })).toThrow('exceeding the configured');
    expect(selectInspectionUrls({ sitemapUrls, priorityUrls, limit: 200, metricDate: '2026-11-24' })).toHaveLength(200);
  });

  it('spreads non-priority inspection slots across top-level route families', () => {
    const sitemapUrls = [
      ...Array.from({ length: 12 }, (_, index) => `https://keeptxred.com/texas-politics/figures/person-${index}`),
      ...Array.from({ length: 12 }, (_, index) => `https://keeptxred.com/elections/race-${index}`),
      ...Array.from({ length: 12 }, (_, index) => `https://keeptxred.com/bills/bill-${index}`),
    ];
    const selected = selectInspectionUrls({
      sitemapUrls,
      priorityUrls: [],
      limit: 9,
      metricDate: '2026-09-01',
    });
    const topLevelFamilies = new Set(selected.map((url) => new URL(url).pathname.split('/').filter(Boolean)[0]));
    expect(selected).toHaveLength(9);
    expect(topLevelFamilies).toEqual(new Set(['bills', 'elections', 'texas-politics']));
  });
  it('advances a whole daily block rather than repeating all but one URL', () => {
    const sitemapUrls = Array.from({ length: 35 }, (_, i) => `https://keeptxred.com/representatives/member-${i}`);
    const seen = new Set();
    for (let day = 1; day <= 7; day += 1) {
      const selected = selectInspectionUrls({ sitemapUrls, priorityUrls: [], limit: 5, metricDate: `2026-12-0${day}` });
      expect(selected).toHaveLength(5);
      for (const url of selected) {
        expect(seen.has(url)).toBe(false);
        seen.add(url);
      }
    }
    expect(seen).toEqual(new Set(sitemapUrls));
  });

  it('preserves small route families while allocating the rest by inventory and covering large families rapidly', () => {
    const sitemapUrls = [
      ...Array.from({ length: 160 }, (_, i) => `https://keeptxred.com/texas-politics/figures/person-${i}`),
      ...Array.from({ length: 120 }, (_, i) => `https://keeptxred.com/representatives/member-${i}`),
      ...Array.from({ length: 8 }, (_, i) => `https://keeptxred.com/small-${i}`),
    ];
    const observed = new Set();
    for (let day = 1; day <= 7; day += 1) {
      const selected = selectInspectionUrls({ sitemapUrls, priorityUrls: [], limit: 50, metricDate: `2026-12-0${day}` });
      expect(selected).toHaveLength(50);
      expect(new Set(selected).size).toBe(50);
      for (const small of sitemapUrls.slice(-8)) expect(selected).toContain(small);
      for (const url of selected) observed.add(url);
    }
    expect(observed).toEqual(new Set(sitemapUrls));
  });

  it('still rotates the selected families when there are fewer slots than families', () => {
    const sitemapUrls = Array.from({ length: 10 }, (_, i) => `https://keeptxred.com/family-${i}/page`);
    const seen = new Set();
    for (let day = 1; day <= 10; day += 1) {
      const selected = selectInspectionUrls({ sitemapUrls, priorityUrls: [], limit: 3, metricDate: `2026-11-${String(day).padStart(2, '0')}` });
      expect(selected).toHaveLength(3);
      selected.forEach((url) => seen.add(url));
    }
    expect(seen).toEqual(new Set(sitemapUrls));
  });

});


describe('read-only Google property diagnostics', () => {
  it('requests exact property aggregation and sitemap processing, never submits a sitemap or counts deprecated indexed values', async () => {
    const calls = [];
    const fetchImpl = async (url, init) => {
      calls.push([url, init]);
      if (url.endsWith('/searchAnalytics/query')) return Response.json({ responseAggregationType: 'byProperty', rows: [
        { keys: ['2026-11-30'], clicks: 2, impressions: 50 },
        { keys: ['2026-11-18'], clicks: 1, impressions: 20 },
        { keys: ['2026-10-25'], clicks: 4, impressions: 100 },
      ] });
      return Response.json({ sitemap: [{ path: 'https://keeptxred.com/sitemap.xml', isPending: false, lastDownloaded: '2026-11-30T10:00:00Z', errors: '0', warnings: '0', contents: [{ type: 'web', submitted: '617', indexed: '500' }] }] });
    };
    const result = await fetchGscPropertyDiagnostics({ accessToken: 'test-only', siteUrl: 'sc-domain:keeptxred.com', endDate: '2026-11-30', fetchImpl });
    expect(calls).toHaveLength(3);
    expect(calls.every(([url, init]) => url.startsWith('https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Akeeptxred.com/') && init.headers.Authorization === 'Bearer test-only')).toBe(true);
    const query = calls.find(([url]) => url.endsWith('/searchAnalytics/query'));
    expect(JSON.parse(query[1].body)).toMatchObject({ startDate: '2026-10-06', endDate: '2026-11-30', dimensions: ['date'], type: 'web', aggregationType: 'byProperty', dataState: 'final' });
    const sitemapRequests = calls.filter(([url]) => url.includes('/sitemaps'));
    expect(sitemapRequests.every(([, init]) => init.method === 'GET' && !init.body)).toBe(true);
    expect(sitemapRequests.some(([url]) => url.includes('sitemapIndex=https%3A%2F%2Fkeeptxred.com%2Fsitemap.xml'))).toBe(true);
    expect(result.submitted.sitemaps[0].contents).toEqual([{ type: 'web', submitted: '617' }]);
    expect(result.performance.windows.map(({ label, clicks, impressions, observedDates }) => [label, clicks, impressions, observedDates])).toEqual([
      ['latest_7', 2, 50, 1], ['prior_7', 1, 20, 1], ['latest_28', 3, 70, 2], ['prior_28', 4, 100, 1],
    ]);
    expect(JSON.stringify(result)).not.toContain('test-only');
  });

  it('isolates permission errors and refuses to present page aggregation as property totals', async () => {
    const result = await fetchGscPropertyDiagnostics({ accessToken: 'test-only', siteUrl: 'sc-domain:keeptxred.com', endDate: '2026-11-30', fetchImpl: async (url) => {
      if (url.endsWith('/searchAnalytics/query')) return Response.json({ responseAggregationType: 'byPage', rows: [] });
      if (url.includes('?sitemapIndex=')) return new Response('not authorized', { status: 403 });
      return Response.json({ sitemap: [] });
    } });
    expect(result.submitted).toEqual({ ok: true, count: 0, sitemaps: [] });
    expect(result.indexChildren).toEqual({ ok: false, httpStatus: 403 });
    expect(result.performance).toEqual({ ok: false, error: 'request_or_response_error' });
  });
});
