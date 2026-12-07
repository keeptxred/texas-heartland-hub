import { verifiedNewsroomImage } from "./newsroom-presentation";

type EditorialItem = {
  kind?: string | null;
  source_url?: string | null;
  image_generation_status?: string | null;
  featured_image_url?: string | null;
  image_alt_text?: string | null;
  title?: string | null;
  dek?: string | null;
  category?: string | null;
};

type Story = EditorialItem & {
  slug: string;
  published_at: string;
  score?: number | null;
  is_breaking?: boolean | null;
};

type ArchivePhoto = {
  src: string;
  subject: string;
  creditUrl: string;
  author: string;
  license: string;
  licenseUrl: string;
  alt: string;
};

// Precisely identified archive photographs, not illustrations of the depicted
// news event. Resized/converted to WebP under the original CC BY-SA licenses.
// These never change an article's own approved-image or publication status.
const CHAMBER_ARCHIVES = {
  Senate: {
    src: "/images/news/editorial/context/magazine-senate-2025.webp",
    subject: "Texas Senate chamber (July 2025)",
    creditUrl: "https://commons.wikimedia.org/wiki/File:2025_Texas_Senate_01.jpg",
    author: "Farragutful",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Texas Senate chamber (archive photograph)",
  },
  House: {
    src: "/images/news/editorial/context/magazine-house-2025.webp",
    subject: "Texas House chamber (July 2025)",
    creditUrl: "https://commons.wikimedia.org/wiki/File:2025_Texas_House_chambers_01.jpg",
    author: "Farragutful",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Texas House chamber (archive photograph)",
  },
} satisfies Record<"Senate" | "House", ArchivePhoto>;

const UTRGV_ARCHIVE: ArchivePhoto = {
  src: "/images/news/editorial/context/magazine-utrgv.webp",
  subject: "UTRGV Medical Education Building, Edinburg (2016)",
  creditUrl: "https://commons.wikimedia.org/wiki/File:UTRGV_Medical_Education_Education_Building,_Edinburg_Campus.jpg",
  author: "MrAlexGarrido",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  alt: "UTRGV Medical Education Building on the Edinburg campus (archive photograph)",
};

export function legislativeRecordContext(article: EditorialItem) {
  if (article.kind !== "news" || !article.source_url) return null;
  try {
    const url = new URL(article.source_url);
    if (url.protocol !== "https:" || !["capitol.texas.gov", "www.capitol.texas.gov"].includes(url.hostname)
      || url.username || url.password || url.port) return null;
    const match = /^\/tlodocs\/\d{2}(?:R|[1-9])\/billtext\/html\/(SB|HB|SJ|HJ)(\d+)I\.htm$/i.exec(url.pathname);
    if (!match) return null;
    const prefix = match[1].toUpperCase();
    const number = Number(match[2]);
    if (!Number.isSafeInteger(number) || number < 1) return null;
    const chamber = prefix.startsWith("S") ? "Senate" : "House";
    return { chamber: chamber as "Senate" | "House", bill: `${prefix.endsWith("J") ? prefix + "R" : prefix} ${number}`, url: url.href };
  } catch {
    return null;
  }
}

const MEDICAL_EDUCATION = /\b(?:school of podiatric medicine|medical school|medical education|school of medicine|joint admission medical program)\b/i;
const IMMIGRATION = /\b(?:border security|border patrol|border crossings?|immigration|immigrants?|asylum|migrants?|customs and border protection)\b/i;
const TAXATION = /\b(?:tax exemptions?|property taxes?|tax deductions?|tax credits?|income tax|sales tax|tax relief|tax rates?)\b/i;
const ELECTION = /\b(?:elections?|redistricting|voting|voter registration|ballot)\b/i;
const TIMELY_HAZARD = /\b(?:severe weather|weather threat|weather warning|flood warning|flash flood|hurricane warning|tornado watch|tornado warning|emergency response resources|emergency resources)\b/i;

/** Homepage topic labels do not change the stored desk or category URL. Official
 * bill topics must follow the actual headline, not geography in a source name.
 * Ambiguous or multi-topic introduced bills use the accurate Legislature label. */
export function homepageStoryTopic(article: EditorialItem): string {
  const title = article.title ?? "";
  const subject = `${title} ${article.dek ?? ""}`;
  if (!legislativeRecordContext(article)) return article.category?.trim() || "Texas News";
  if (MEDICAL_EDUCATION.test(subject)) return "Education";
  if (TAXATION.test(title) && ELECTION.test(title)) return "Legislature";
  if (TAXATION.test(title)) return "Tax & Spending";
  if (ELECTION.test(title)) return "Elections";
  if (IMMIGRATION.test(title)) return "Border";
  if (/\b(?:paid parental leave|parental leave program)\b/i.test(title)) return "Tax & Spending";
  return "Legislature";
}

export type HomepageVisual =
  | { kind: "article"; src: string; alt: string }
  | ({ kind: "archive" } & ArchivePhoto);

export function homepageLeadVisual(article: EditorialItem, used: ReadonlySet<string> = new Set()): HomepageVisual | null {
  const image = verifiedNewsroomImage(article);
  if (image && !used.has(image)) return { kind: "article", src: image, alt: article.image_alt_text?.trim() || "" };
  const record = legislativeRecordContext(article);
  if (!record) return null;
  const subject = `${article.title ?? ""} ${article.dek ?? ""}`;
  const archive = /\b(?:UTRGV|University of Texas Rio Grande Valley)\b/i.test(subject) && MEDICAL_EDUCATION.test(subject)
    ? UTRGV_ARCHIVE : CHAMBER_ARCHIVES[record.chamber];
  return used.has(archive.src) ? null : { kind: "archive", ...archive };
}

function featureScore(story: Story, now: number): number {
  const ageHours = Math.max(0, (now - Date.parse(story.published_at)) / 3_600_000);
  // Use the newsroom's existing published editorial score, not invented
  // popularity. A modest filing penalty favors substantive developments.
  const raw = typeof story.score === "number" && Number.isFinite(story.score) ? Math.max(0, Math.min(100, story.score)) : 50;
  const filingPenalty = legislativeRecordContext(story) ? 10 : 0;
  const oldHazard = !story.is_breaking && ageHours > 48 && TIMELY_HAZARD.test(story.title ?? "");
  // Time-limited warnings remain in dated latest news, not today's lead.
  return raw - Math.min(28, ageHours / 6) - filingPenalty - (oldHazard ? 65 : 0) + (story.is_breaking && ageHours <= 24 ? 35 : 0);
}

/** Presentation-only ranking of already eligible, current news. Keep a separate
 * chronological archive rail excluding the featured cards, and never use a photo
 * or political viewpoint as evidence of public significance. The loader's
 * serialized as-of time guarantees stable server/client ordering. */
export function selectHomepageStories<T extends Story>(articles: readonly T[], asOf: string) {
  const eligible = [...articles].sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at) || a.slug.localeCompare(b.slug));
  const now = Number.isFinite(Date.parse(asOf)) ? Date.parse(asOf) : Date.parse(eligible[0]?.published_at ?? "");
  const ranked = [...eligible].sort((a, b) => featureScore(b, now) - featureScore(a, now)
    || Date.parse(b.published_at) - Date.parse(a.published_at) || a.slug.localeCompare(b.slug));
  const featured: T[] = [];
  const topics = new Set<string>();
  // First pass diversifies featured coverage where available. Second pass fills
  // remaining positions by importance when every eligible story covers one desk.
  for (const article of ranked) {
    const topic = homepageStoryTopic(article);
    if (topics.has(topic)) continue;
    featured.push(article);
    topics.add(topic);
    if (featured.length === 3) break;
  }
  for (const article of ranked) {
    if (featured.length === 3) break;
    if (!featured.includes(article)) featured.push(article);
  }
  const used = new Set<string>();
  const visuals = featured.map((article) => {
    const visual = homepageLeadVisual(article, used);
    if (visual) used.add(visual.src);
    return { article, visual };
  });
  return { lead: visuals[0], supporting: visuals.slice(1), latest: eligible.filter(article => !featured.includes(article)).slice(0, 9) };
}

/** Preserve the actual action and named subject. Never infer passage, cost,
 * dates or scope from a headline. Article canonical title/slug remain intact. */
export function homepageDisplayHeadline(article: EditorialItem): string {
  const title = article.title?.trim() ?? "";
  if (!legislativeRecordContext(article)) return title;
  return title
    .replace(/^Texas Representative ([A-Za-z][A-Za-z .'-]+?) introduces bill to /, "Texas Rep. $1 proposes legislation to ")
    .replace(/^Texas Representative introduces bill to /, "Texas lawmaker proposes legislation to ")
     .replace(/^Senate Bill \d+ proposes /, "Texas Senate proposal: ")
    .replace(/^Texas bill proposes adding /, "Texas bill would add ")
    .replace(/^(?:HB|SB) \d+ introduced to /, "Texas bill would ");
}

export const HOMEPAGE_BEATS = [
  { label: "Legislature", topics: ["Legislature", "Government", "Politics", "Local Government", "Laws"], href: "/texas-legislature", description: "Votes, bills, executive actions and public accountability.", caseSlug: "law-order-public-safety" },
  { label: "Taxes & spending", topics: ["Tax & Spending"], href: "/policy/property-taxes", description: "State spending, budgets, property taxes and public finance.", caseSlug: "lower-taxes-limited-government" },
  { label: "Border security", topics: ["Border"], href: "/policy/border-security", description: "State and federal authority, border enforcement and expenditures.", caseSlug: "secure-texas-border" },
  { label: "Education", topics: ["Education"], href: "/issues", description: "Schools, universities, student outcomes and education policy.", caseSlug: "parental-rights-school-choice" },
  { label: "Energy & economy", topics: ["Energy", "Economy", "Business"], href: "/texas-economy", description: "Jobs, business, energy reliability and economic policy.", caseSlug: "reliable-affordable-energy" },
  { label: "Elections", topics: ["Elections"], href: "/policy/elections", description: "Election rules, voting, redistricting and official records.", caseSlug: "election-integrity" },
] as const;

export function homepageBeatStories<T extends Story>(articles: readonly T[], excluded: ReadonlySet<string>) {
  return HOMEPAGE_BEATS.map(beat => ({
    ...beat,
    story: articles.find(article => !excluded.has(article.slug) && (beat.topics as readonly string[]).includes(homepageStoryTopic(article))),
  }));
}
