export type CommitteeDirectoryInput = {
  id: string;
  chamber: string;
  committee_name: string;
  committee_slug: string;
  legislature_number: number;
  session_code: string;
  updated_at: string;
};
export const COMMITTEE_SOURCE = "https://capitol.texas.gov/mnucommittees.aspx";
export const COMMITTEE_MEETINGS = {
  house: "https://capitol.texas.gov/Committees/MeetingsHouse.aspx",
  senate: "https://capitol.texas.gov/Committees/MeetingsSenate.aspx",
  joint: COMMITTEE_SOURCE,
} as const;
type Chamber = keyof typeof COMMITTEE_MEETINGS;

export function committeeDirectory(rows: readonly CommitteeDirectoryInput[]) {
  const slugChambers = new Map<string, Set<string>>();
  const groups = new Map<string, { rows: CommitteeDirectoryInput[]; sessions: Set<string> }>();
  const unsafeSlugs = new Set<string>();
  let excluded = 0;
  for (const row of rows) {
    const slug = row.committee_slug;
    const chamber = row.chamber?.trim().toLowerCase();
    if (typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      // Even malformed sibling records make the shared destination unsafe.
      const chambers = slugChambers.get(slug) ?? new Set<string>();
      chambers.add(chamber ?? "");
      slugChambers.set(slug, chambers);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? "") || !Object.prototype.hasOwnProperty.call(COMMITTEE_MEETINGS, chamber) || !row.committee_name?.trim() ||
        !Number.isInteger(row.legislature_number) || row.legislature_number <= 0 || !row.session_code?.trim() || !row.id?.trim()) { if (typeof slug === "string") unsafeSlugs.add(slug); excluded++; continue; }
    const key = chamber + ":" + slug;
    const group = groups.get(key) ?? { rows: [], sessions: new Set<string>() };
    group.rows.push(row); group.sessions.add(row.legislature_number + "/" + row.session_code);
    groups.set(key, group);
  }
  const cards = [...groups.entries()].map(([key, g]) => {
    const [chamber, slug] = key.split(":") as [Chamber, string];
    const sorted = [...g.rows].sort((a,b) => b.legislature_number - a.legislature_number || (b.updated_at ?? "").localeCompare(a.updated_at ?? "") || a.id.localeCompare(b.id));
    const record = sorted[0];
    const shared = (slugChambers.get(slug)?.size ?? 0) !== 1 || unsafeSlugs.has(slug) || new Set(g.rows.map(row => row.committee_name.trim().toLowerCase())).size > 1;
    return {
      key, chamber, slug, name: record.committee_name,
      recordCount: g.rows.length, sessionCount: g.sessions.size,
      newestLegislature: record.legislature_number,
      localHref: shared ? null : "/texas-legislature/committees/" + slug,
      officialHref: COMMITTEE_MEETINGS[chamber],
    };
  }).sort((a,b)=>a.chamber.localeCompare(b.chamber)||a.name.localeCompare(b.name)||a.slug.localeCompare(b.slug));
  return { cards, excluded };
}
