import { HOMEPAGE_BEATS, homepageStoryTopic, legislativeRecordContext } from "./homepage-editorial";

export type SearchResult = { title: string; description: string; href: string; group: "News" | "Reference" | "Officials" | "Bills"; date?: string };

export function normalizeHomeSearch(input: unknown): string {
  return typeof input === "string" ? input.trim().replace(/\s+/g, " ").slice(0, 100) : "";
}

export function matchesHomeSearch(query: string, ...fields: (string | null | undefined)[]): boolean {
  const terms = normalizeHomeSearch(query).toLowerCase().match(/[a-z0-9]+/g) ?? [];
  if (!terms.length) return false;
  const text = fields.join(" ").toLowerCase();
  return terms.every(term => text.includes(term));
}

export function matchesNewsSearch(query: string, article: { title: string; dek: string; category: string; kind?: string | null; source_url?: string | null }) {
  const beat = HOMEPAGE_BEATS.find(item => item.label.toLowerCase() === query.toLowerCase());
  const bill = legislativeRecordContext(article)?.bill;
  return beat ? (beat.topics as readonly string[]).includes(homepageStoryTopic(article)) : matchesHomeSearch(query, article.title, article.dek, homepageStoryTopic(article), bill, bill?.replace(/\s+/g, ""));
}

export function billSearchSession(legislature: number, sessionCode: string): string {
  const code = (sessionCode ?? "").toUpperCase();
  const session = code === "R" ? "regular session" : /^\d+$/.test(code) ? `called session ${Number(code)}` : code ? `session ${code}` : "session not specified";
  return `Legislature ${legislature} · ${session}`;
}

export const SEARCH_RESOURCES: SearchResult[] = [
  { title: "Texas political news", href: "/news", description: "Current and archived reporting on public affairs.", group: "Reference" },
  { title: "Texas government", href: "/texas-government", description: "State offices, agencies, leadership and courts.", group: "Reference" },
  { title: "Texas Legislature", href: "/texas-legislature", description: "Texas House, Senate, committees and sessions.", group: "Reference" },
  { title: "Texas laws", href: "/laws", description: "Statutes, legal reference and rights.", group: "Reference" },
  { title: "Texas policy trackers", href: "/policy", description: "Education, taxes, spending, elections, border security, public safety and energy.", group: "Reference" },
  { title: "Texas economy", href: "/texas-economy", description: "Business, jobs, industry, energy and economic policy.", group: "Reference" },
  { title: "Texas Data Center", href: "/data", description: "Government statistics, election data, taxes and energy.", group: "Reference" },
  { title: "The Texas Case", href: "/texas-case", description: "Conservative editorial positions and separate factual companions.", group: "Reference" },
  { title: "Find your representative", href: "/find-representative", description: "Find lawmakers by location and district.", group: "Reference" },
  { title: "Representatives directory", href: "/representatives", description: "Federal and state elected officials.", group: "Reference" },
  { title: "Texas bill tracker", href: "/bills", description: "Search bills, sponsors, actions, sessions and legislative documents.", group: "Reference" },
  { title: "Texas law topics", href: "/laws/topics", description: "Browse detailed law topics and official sources.", group: "Reference" },
  { title: "KTR weekly briefing", href: "/briefing", description: "The week's published Texas political reports.", group: "Reference" },
];
