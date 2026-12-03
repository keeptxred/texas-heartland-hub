// Read-only production probes for historical hostname, redirect and template
// errors. Historical Search Console exclusions are not assumed to be live faults.
import { mkdir, writeFile } from "node:fs/promises";

const apex = "https://keeptxred.com";
const www = "https://www.keeptxred.com";
const allowed = new Set(["keeptxred.com", "www.keeptxred.com", "texasdefined.com", "www.texasdefined.com"]);
const templates = [
  apex + "/texas-sports/team/$team",
  apex + "/texas-business/$topic",
  apex + "/shop/$productId",
  apex + "/authors/$slug",
  www + "/news/$slug",
  www + "/texas-business/$topic",
  apex + "/news/%24slug",
];
const redirects = [
  [www + "/candidate-guides", null],
  [www + "/tax-calculator", "https://texasdefined.com/decide/property-taxes"],
  [www + "/texas-property-tax-protest-guide", "https://texasdefined.com/do/property-tax-protest"],
  ["http://www.keeptxred.com/laws", apex + "/laws"],
  [www + "/texas-financial-tools", "https://texasdefined.com/decide/financial-tools"],
  [www + "/living-in-texas", "https://texasdefined.com/texas-living"],
];
const historicalCanonical = [
  "/county-elections",
  "/news/live-2026-06-28-governor-abbott-announces-axiom-space-redomiciles-in-texas-gcfyg",
  "/authors/liberty-desk",
  "/authors/austin-bureau",
  "/contact-legislators",
  "/get-involved",
  "/news/texas-governor-powers",
  "/find-representative",
  "/authors/civics-desk",
  "/authors/energy-desk",
  "/news/texas-water-rights-explained",
  "/authors/elections-desk",
].map((path) => www + path);
const representatives = [
  "/representatives/angela-paxton",
  "/representatives/bob-hall",
  "/representatives/adam-hinojosa",
  "/representatives/angie-button",
];
const hubs = ["/", "/laws", "/bills", "/texas-politics", "/representatives", "/texas-government", "/contact-legislators", "/find-representative"];
// Exact body ownership, not merely an HTTP 200 with child metadata: nested
// routes previously repeated their hub bodies while claiming child canonicals.
const routeBodies = [
  ["/civic-tools", "Texas Civic Tools", false],
  ["/civic-tools/bill-finder", "Texas Bill Finder", false],
  ["/civic-tools/compare-legislators", "Compare Texas Legislators", false],
  ["/civic-tools/government-authority-finder", "Who Controls This?", false],
  ["/civic-tools/texas-law-finder", "Texas Law Finder", false],
  ["/texas-case", "The Texas Case", false],
  ["/texas-case/facts", "Facts & Framework", false],
  ["/texas-case/eliminate-property-taxes", "The Texas Case for Eliminating Property Taxes", false],
  ["/texas-case/gun-rights-over-gun-control", "The Texas Case for Gun Rights — and Against More Gun Control", false],
  ["/texas-case/protect-unborn-life", "The Texas Case for Protecting Unborn Life", false],
  ["/texas-case/facts/protect-unborn-life", "Abortion Law in Texas: Facts, Framework, and Key Questions", true],
  ["/texas-business/jobs", "Jobs & Workforce — Texas Business", true, "/texas-business"],
  ["/texas-business/policy", "Legislation — Texas Business", true, "/texas-business"],
  // Restored historic articles remain observable whether their governed image
  // review leaves them noindex or later makes them fully search-ready.
  ["/news/live-2026-07-07-governor-greg-abbott-establishes-new-teacher-led-texas-classroom-commi-9bnnp7", "Texas Classroom Commission: July 2026 Launch, Membership and Authority", null],
  ["/news/live-2026-06-29-governor-abbott-announces-nearly-30-million-in-grants-for-electric-rel-ttx5ti", "Texas Panhandle Electricity Reliability: Rita Blanca’s June 29 Grant", null],
];
const probes = [
  ...routeBodies.flatMap(([path, h1, expectedNoindex, canonicalPath]) => [apex, www].map((origin) => ({
    url: origin + path, kind: "route-body-owner", expected: apex + path,
    expectedCanonical: apex + (canonicalPath || path), h1, expectedNoindex,
  }))),
  ...templates.map((url) => ({ url, kind: "template" })),
  ...redirects.map(([url, expected]) => ({ url, kind: "historical-redirect", expected })),
  ...historicalCanonical.map((url) => ({ url, kind: "historical-canonical" })),
  ...representatives.map((path) => ({ url: apex + path, kind: "profile-observation" })),
  ...hubs.map((path) => ({ url: apex + path, kind: "active-hub" })),
  ...["http://keeptxred.com/laws", "https://www.keeptxred.com/laws", "https://keeptxred.com/laws/"].map((url) => ({ url, kind: "historical-redirect", expected: apex + "/laws" })),
  ...["/robots.txt", "/sitemap.xml"].map((path) => ({ url: apex + path, kind: "discovery-file" })),
  ...[apex, www].flatMap((origin) => [
    { url: origin + "/sitemap-images.xml", kind: "image-discovery-file", expected: apex + "/sitemap-images.xml" },
    { url: origin + "/sitemap-news.xml", kind: "news-discovery-file", expected: apex + "/sitemap-news.xml" },
  ]),
];

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
    .map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4]]));
}

function headingText(html) {
  return html.replace(/<[^>]*>/g, "").replace(/&(?:amp|lt|gt|quot|apos|#39|#x[\da-f]+|#\d+);/gi, (entity) => {
    const named = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'", "&#39;": "'" };
    if (named[entity]) return named[entity];
    const n = entity.startsWith("&#x") ? Number.parseInt(entity.slice(3, -1), 16) : Number.parseInt(entity.slice(2, -1), 10);
    return Number.isInteger(n) && n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : entity;
  }).replace(/\s+/g, " ").trim();
}

async function check(probe) {
  let current = probe.url;
  const hops = [];
  const visited = new Set();
  try {
    for (let i = 0; i < 7; i++) {
      const parsed = new URL(current);
      if (!allowed.has(parsed.hostname) || !["http:", "https:"].includes(parsed.protocol)) {
        throw new Error("Unexpected redirect host or protocol: " + current);
      }
      if (visited.has(current)) throw new Error("Redirect loop: " + current);
      visited.add(current);
      const res = await fetch(current, { redirect: "manual", signal: AbortSignal.timeout(20_000), headers: { "cache-control": "no-cache" } });
      const location = res.headers.get("location");
      hops.push({ url: current, status: res.status, location, robots: res.headers.get("x-robots-tag") });
      if ([301, 302, 303, 307, 308].includes(res.status)) {
        if (!location) throw new Error("Redirect missing Location");
        await res.body?.cancel();
        current = new URL(location, current).href;
        continue;
      }
      const body = await res.text();
      const head = body.match(/<head(?:\s[^>]*)?>[\s\S]*?<\/head>/i)?.[0] || "";
      const canonical = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => attributes(m[0]))
        .filter((link) => /(?:^|\s)canonical(?:\s|$)/i.test(link.rel || "")).map((link) => link.href).filter(Boolean);
      const robots = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => attributes(m[0]))
        .filter((meta) => /^(robots|googlebot)$/i.test(meta.name || "")).map((meta) => meta.content || "");
      const noindex = /\b(?:noindex|none)\b/i.test([res.headers.get("x-robots-tag"), ...robots].join(" "));
      const h1s = [...body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => headingText(m[1]));
      const result = { ...probe, hops, finalUrl: current, status: res.status, canonical, robots, noindex, h1s, title: head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || null, problems: [] };
      if (res.status >= 500 || res.status === 429 || res.status === 403) result.problems.push("Unexpected server/access failure");
      if (probe.kind === "template" && ![404, 410].includes(res.status)) result.problems.push("Literal route template must not resolve to an indexable or unrelated page");
      if (probe.expected && (current !== probe.expected || res.status !== 200)) result.problems.push("Legacy redirect did not reach intended live destination");
      if (probe.kind === "active-hub" && (res.status !== 200 || noindex || canonical.length !== 1 || canonical[0] !== probe.url)) result.problems.push("Expected active canonical hub is not cleanly indexable");
      if (probe.kind === "discovery-file" && res.status !== 200) result.problems.push("Discovery file unavailable");
      if (probe.kind === "historical-canonical" && res.status === 200 && new URL(current).hostname === "www.keeptxred.com") result.problems.push("WWW URL still serves an independent HTML document");
      if (probe.kind === "image-discovery-file") {
        const imageLocs = [...body.matchAll(/<image:loc>([^<]+)<\/image:loc>/gi)].map((m) => m[1]);
        const pageCount = [...body.matchAll(/<url>/gi)].length;
        if (res.status !== 200 || !/<urlset\b/i.test(body) || !body.includes('http://www.google.com/schemas/sitemap-image/1.1')) result.problems.push("Image sitemap XML unavailable or invalid");
        if (/<image:(?:title|caption|geo_location|license)>/i.test(body)) result.problems.push("Deprecated image sitemap extension tags");
        if (pageCount !== imageLocs.length || imageLocs.some((loc) => { try { return new URL(loc.replace(/&amp;/g, "&")).origin !== apex; } catch { return true; } })) result.problems.push("Image sitemap includes an unverified asset origin or a page without eligible image");
      }
      if (probe.kind === "news-discovery-file" && (res.status !== 200 || !/<urlset\b/i.test(body) || !body.includes('http://www.google.com/schemas/sitemap-news/0.9'))) {
        result.problems.push("News sitemap XML unavailable or invalid; an intentionally empty valid feed is allowed");
      }
      if (probe.kind === "route-body-owner") {
        if (res.status !== 200 || canonical.length !== 1 || canonical[0] !== probe.expectedCanonical) result.problems.push("Incorrect body-owner canonical or HTTP status");
        if (h1s.length !== 1 || !h1s[0] || (probe.h1 && h1s[0] !== probe.h1)) result.problems.push("Expected distinct child H1/body is missing");
        if (typeof probe.expectedNoindex === "boolean" && noindex !== probe.expectedNoindex) result.problems.push("Route indexing gate changed unexpectedly");
      }
      // Retired aliases, historical articles and staged representatives may
      // deliberately be 404/noindex. Do not infer that they need restoration.
      return result;
    }
    throw new Error("Redirect chain exceeded six hops");
  } catch (error) {
    return { ...probe, hops, finalUrl: current, problems: [String(error)] };
  }
}

const results = [];
for (let offset = 0; offset < probes.length; offset += 3) {
  results.push(...await Promise.all(probes.slice(offset, offset + 3).map(check)));
}
await mkdir("artifacts", { recursive: true });
await writeFile("artifacts/gsc-recovery-probes.json", JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2) + "\n");
for (const row of results) console.log(row.kind, row.url, row.status ?? "ERROR", row.finalUrl, row.noindex ? "noindex" : "", row.problems.join("; "));
const failures = results.filter((row) => row.problems.length);
console.log(`Checked ${results.length} URL probes; ${failures.length} with confirmed invariant or transport failures. Historical exclusion alone is not a defect.`);
if (failures.length) process.exitCode = 1;
