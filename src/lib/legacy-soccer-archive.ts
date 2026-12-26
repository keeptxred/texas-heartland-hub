import { articleMainText, articleMainWordCount, meetsArticleMainWordCount } from "@/lib/article-length";
import type { ArticleBodyShape } from "@/lib/article-dedupe";

// Only this previously restored, quarantined historical URL. Not a publication
// policy, not a new sports route, and never an eligibility exception.
export const LEGACY_SOCCER_ARCHIVE_SLUG = "live-2026-07-10-soccer-s-rising-influence-and-the-2026-world-cup-impact-on-texas-sport-xw4uts";
export const LEGACY_SOCCER_ARCHIVE_TITLE = "The 2026 World Cup Strengthened Texas’s Place in American Soccer";
export const LEGACY_SOCCER_ARCHIVE_DEK = "World Cup matches and fan activity in Texas highlighted a soccer culture that already ran through North Texas and Houston, while FC Dallas reported a post-tournament rise in youth participation.";
export const LEGACY_SOCCER_ARCHIVE_AUTHOR = "Keep TX Red Newsroom";
const PUBLISHED = "2026-07-10T14:00:00Z";
const UPDATED = "2026-08-27T19:16:49Z";
const ROW_UPDATED = "2026-09-17T22:41:53.489Z";
const FLAGS = [
  "adsense_scope_quarantine", "legacy_thin_content", "legacy_url_restored",
  "representative_image_attributed", "seo_noindex", "seo_off_topic",
  "site_boundary_violation", "source_refreshed", "sports_taxonomy_auto_locked", "taxonomy_locked",
].sort();
const SOURCES = [
  {
    "label": "Texas Standard — World Cup continues after host countries exit",
    "url": "https://texasstandard.org/stories/us-belgium-world-cup-mexico-england/"
  },
  {
    "label": "Reuters — Dallas talent factory expects World Cup development dividend",
    "url": "https://www.reuters.com/sports/soccer/dallas-talent-factory-confident-world-cup-will-deliver-development-dividend-2026-07-12/"
  },
  {
    "label": "Reuters — Youth sports access debate after U.S. World Cup exit",
    "url": "https://www.reuters.com/sports/soccer/crisis-youth-sports-comes-into-focus-after-early-us-world-cup-exit-2026-07-16/"
  },
  {
    "label": "Wikimedia Commons — Dallas skyline CC0 image",
    "url": "https://commons.wikimedia.org/wiki/File:Dallas_Texas_skyline_from_Reunion_Tower_September_2025_(cropped).png"
  }
] as const;
// Original restoration migration and independently verified normalized main
// evidence, not a newly sourced or regenerated story.
const MAIN_HASH = "4848094dfb7cc77f6381ca9e8c5731ff92741ac2d61d73bfc5ac91bde99c41ae";
const STRUCTURE_HASH = "be626c9efe3c6d4eaf7631f3db7435a95b53c6e8c7a243c937228dc0fcbb1db6";
const clean = (s: unknown) => typeof s === "string" ? s.trim().replace(/\s+/g, " ") : "";
const sameDate = (s: unknown, expected: string) => typeof s === "string" && Date.parse(s) === Date.parse(expected);

async function digest(text: string) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))),
    (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export type LegacySoccerArchiveBody = {
  updated: string;
  intro: string[];
  sections: { heading: string; paragraphs: string[]; bullets: string[] }[];
  sources: { label: string; url: string }[];
  faq: [];
};

/** Return only independently pinned historical main prose and source records.
 * Optional raw images, FAQs, key takeaways, entities, CTA and extras are never rendered.
 */
export async function projectLegacySoccerArchiveBody(body: ArticleBodyShape | null | undefined): Promise<LegacySoccerArchiveBody | null> {
  try {
    if (!body || !sameDate(body.updated, UPDATED) || !Array.isArray(body.intro) || body.intro.length !== 2 ||
      !Array.isArray(body.sections) || body.sections.length !== 4 || !Array.isArray(body.sources) ||
      body.sources.length !== 4) return null;
    if (body.sources.some((s, i) => !s || clean(s.label) !== SOURCES[i].label || clean(s.url) !== SOURCES[i].url)) return null;
    const intro = body.intro.map(clean);
    const sections = body.sections.map((s, i) => {
      if (!s || !Array.isArray(s.paragraphs) || s.paragraphs.length !== [2, 2, 2, 1][i] ||
        (s.bullets != null && (!Array.isArray(s.bullets) || s.bullets.length !== 0))) return null;
      return { heading: clean(s.heading), paragraphs: s.paragraphs.map(clean), bullets: [] as string[] };
    });
    if (sections.some(s => !s)) return null;
    const main = { intro, sections: sections.filter((s): s is NonNullable<typeof s> => s !== null) };
    const projected: LegacySoccerArchiveBody = {
      updated: UPDATED, ...main, sources: SOURCES.map(s => ({ ...s })), faq: [],
    };
    if (!meetsArticleMainWordCount("news", projected) || articleMainWordCount(projected) !== 423 ||
      await digest(articleMainText(projected)) !== MAIN_HASH ||
      await digest(JSON.stringify(main)) !== STRUCTURE_HASH) return null;
    return projected;
  } catch {
    // No alternate digest, new provider query, or unverified rendering.
    return null;
  }
}

export function isLegacySoccerArchiveIdentity(row: {
  slug?: unknown; title?: unknown; kind?: unknown; category?: unknown; published_at?: unknown; updated_at?: unknown;
}) {
  return row.slug === LEGACY_SOCCER_ARCHIVE_SLUG && row.title === LEGACY_SOCCER_ARCHIVE_TITLE &&
    row.kind === "sports-general" && row.category === "Sports" &&
    sameDate(row.published_at, PUBLISHED) && sameDate(row.updated_at, ROW_UPDATED);
}

export async function qualifyLegacySoccerArchive(row: {
  slug?: unknown; title?: unknown; kind?: unknown; category?: unknown; published_at?: unknown; updated_at?: unknown;
  source_url?: unknown; quality_flags?: unknown;
}, body: ArticleBodyShape | null | undefined) {
  if (!isLegacySoccerArchiveIdentity(row) || row.source_url !== SOURCES[0].url ||
    !Array.isArray(row.quality_flags) || JSON.stringify([...row.quality_flags].sort()) !== JSON.stringify(FLAGS)) return null;
  return projectLegacySoccerArchiveBody(body);
}
