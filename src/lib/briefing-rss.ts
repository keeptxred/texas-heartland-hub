type Report = { slug: string; title: string; dek: string; published_at: string };
const xml = (raw: string) => Array.from(raw)
  .filter(c => { const n = c.codePointAt(0) ?? 0; return n === 9 || n === 10 || n === 13 || (n >= 32 && n <= 0xd7ff) || (n >= 0xe000 && n <= 0xfffd) || n >= 0x10000; })
  .join("").replace(/[<>&"']/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c] ?? c));
export function briefingRss(reports: readonly Report[]) {
  const base = "https://keeptxred.com";
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Keep TX Red Weekly Briefing</title><link>${base}/briefing</link><description>Published Texas political reporting from the last seven days.</description><language>en-us</language><atom:link href="${base}/briefing.xml" rel="self" type="application/rss+xml"/>${reports.filter(r => /^[a-z0-9-]+$/.test(r.slug) && Number.isFinite(Date.parse(r.published_at))).map(r => `<item><title>${xml(r.title)}</title><link>${base}/news/${r.slug}</link><guid isPermaLink="true">${base}/news/${r.slug}</guid><description>${xml(r.dek ?? "")}</description><pubDate>${new Date(r.published_at).toUTCString()}</pubDate></item>`).join("")}</channel></rss>`;
}
