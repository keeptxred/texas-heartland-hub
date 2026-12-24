import { describe, expect, it } from 'vitest';
import { parseTexasAgPressReleaseIndex, TEXAS_AG_PRESS_RELEASE_INDEX_URL } from '../../src/lib/texas-ag-press-releases';

const NOW = Date.parse('2026-10-19T20:00:00Z');
function card(href, title, date, excerpt = 'The official press release contains current facts.') {
  return '<div class="m-b-3"><h4 class="m-b-1 h4-sans"><a href="' + href + '">' + title
    + '</a></h4><p class="m-b-0">' + excerpt + '</p><p class="meta m-b-0">'
    + date + '  | Press Release</p></div>';
}

describe('first-party Texas Attorney General release index', () => {
  it('uses the agency publication date, canonical URL, and excerpt, never crawl time', () => {
    const html = card(
      '/news/releases/attorney-general-secures-new-settlement',
      'Attorney General Secures New Settlement for Texas Consumers',
      'October 16, 2026',
      'The state office announced a settlement protecting Texas consumers.',
    );
    expect(parseTexasAgPressReleaseIndex(html, NOW)).toEqual([{
      title: 'Attorney General Secures New Settlement for Texas Consumers',
      link: 'https://www.texasattorneygeneral.gov/news/releases/attorney-general-secures-new-settlement',
      pub_date: '2026-10-16T12:00:00.000Z',
      source: 'Texas Attorney General — Direct News Releases',
      description: 'The state office announced a settlement protecting Texas consumers.',
    }]);
  });

  it('rejects undated, old, future and off-domain links and deduplicates releases', () => {
    const good = card('/news/releases/new-consumer-action', 'Attorney General Announces a New Consumer Action', 'October 15, 2026');
    const html = [
      good, good,
      card('/news/releases/old-news', 'Attorney General Announces an Old Consumer Action', 'April 15, 2026'),
      card('/news/releases/future-news', 'Attorney General Announces a Future Consumer Action', 'November 12, 2026'),
      card('https://attacker.example/news/releases/fake', 'Attorney General Announces a False Consumer Action', 'October 15, 2026'),
      '<div class="m-b-3"><h4><a href="/news/releases/undated">Attorney General Announces a Date-Free Action</a></h4></div>',
    ].join('\n');
    expect(parseTexasAgPressReleaseIndex(html, NOW).map((item) => item.link)).toEqual([
      'https://www.texasattorneygeneral.gov/news/releases/new-consumer-action',
    ]);
  });

  it('strips harmless editorial markup and discretionary hyphens in official titles', () => {
    const html = card('/news/releases/new-release', 'Attor\u00adney General <span class="caps">Texas</span> Release &amp; Consumer Protection', 'October 16, 2026');
    const [item] = parseTexasAgPressReleaseIndex(html, NOW);
    expect(item.title).toBe('Attorney General Texas Release & Consumer Protection');
  });
});

describe('canonical official AG archive date-only cards', () => {
  const NOW = Date.parse('2026-12-24T05:30:00Z');
  const head = '<head><link rel="canonical" href="https://www.texasattorneygeneral.gov/news/releases" /></head>';
  const fresh = (href, date='December 23, 2026') => card(href,'Attorney General Announces a Current Verified Public Release',date).replace('  | Press Release','');
  it('extracts date-only cards from the exact current canonical archive and preserves explicit older labels', () => {
    expect(TEXAS_AG_PRESS_RELEASE_INDEX_URL).toBe('https://www.texasattorneygeneral.gov/news/releases');
    const html = head+fresh('/news/releases/current-release')+card('/news/releases/older-release','Attorney General Announces an Earlier Verified Public Release','December 14, 2026');
    expect(parseTexasAgPressReleaseIndex(html,NOW).map(x=>[x.link,x.pub_date])).toEqual([
      [TEXAS_AG_PRESS_RELEASE_INDEX_URL+'/current-release','2026-12-23T12:00:00.000Z'],
      [TEXAS_AG_PRESS_RELEASE_INDEX_URL+'/older-release','2026-12-14T12:00:00.000Z'],
    ]);
  });
  it('requires one exact canonical in document head for date-only metadata',()=>{
    const item=fresh('/news/releases/current-release');
    for (const h of ['',head.replace('/news/releases','/news'),head.replace('</head>',head.slice(6,-7)+'</head>'),head.replace('<head>','<body>').replace('</head>','</body>'),head.replace('www.texasattorneygeneral.gov','example.com'),head.replace('rel=', 'data-rel='),head.replace('href=', 'data-href='),head.replace('<link','<!-- <link').replace('/>','/> -->')])expect(parseTexasAgPressReleaseIndex(h+item,NOW)).toEqual([]);
  });
  it('rejects non-release categories, invalid/old/future dates and ambiguous external release paths',()=>{
    const bad=[
      fresh('/news/releases/wrong-category').replace('December 23, 2026','December 23, 2026 | Opinion'),
      fresh('/news/releases/invalid-date','December 32, 2026'),
      fresh('/news/releases/normalized-date','November 31, 2026'),
      fresh('/news/releases/old-date','December 1, 2026'),
      fresh('/news/releases/future-date','December 31, 2026'),
      fresh('https://www.texasattorneygeneral.gov:8443/news/releases/wrong-port'),
      fresh('https://someone@www.texasattorneygeneral.gov/news/releases/userinfo'),
      fresh('https://attacker.example/news/releases/foreign'),
      fresh('/news/releases/'),
      fresh('/news/releases/fake/subpath'),
    ];
    expect(parseTexasAgPressReleaseIndex(head+bad.join(''),NOW)).toEqual([]);
    expect(parseTexasAgPressReleaseIndex(head+fresh('/news/releases/impossible-calendar-day','February 30, 2026'),Date.parse('2026-03-02T20:00Z'))).toEqual([]);
  });
});

it('uses one canonical identity for direct and existing database-normalized source configuration', async () => {
  const { readFileSync } = await import('node:fs');
  const route = readFileSync(new URL('../../src/routes/api/public/hooks/ingest-feeds.ts', import.meta.url),'utf8');
  expect(route.includes('url: "https://www.texasattorneygeneral.gov/news/press_releases"')).toBe(false);
  expect(route.match(/url: TEXAS_AG_PRESS_RELEASE_INDEX_URL/g)?.length).toBe(2);
  expect(route.includes('source.name === "Texas Attorney General — Direct News Releases" && source.mode === "html-links"')).toBe(true);
});
