/**
 * Main-section scheduled refresh acceptance gate.
 * Read-only audit. Source-backed editorial corrections must follow protected PR/deploy.
 * A successful fetch must NEVER advance a fact-check/review date or imply a 95+ score.
 */
import { readFile, mkdir, writeFile } from "node:fs/promises";

const getJSON = async name => JSON.parse(await readFile(new URL(name, import.meta.url), "utf8"));
const { routes } = await getJSON("./main-section-refresh.json");
const { records: sourceRecords } = await getJSON("./indexed-reference-review.json");
const sourceByPath = new Map(sourceRecords.map(r => [r.path, r]));
const origin = "https://keeptxred.com";
const validDisposition = new Set(["active", "redirect", "suppressed"]);
const validCadence = new Set([1, 7, 30, 90]);
const exactRedirectTargets = new Map(Object.entries({
  "/austin": "https://texasdefined.com/article/moving-to-austin-guide",
  "/dallas-fort-worth": "https://texasdefined.com/article/moving-to-dallas-fort-worth-guide",
  "/el-paso": "https://texasdefined.com/article/moving-to-el-paso-guide",
  "/san-antonio": "https://texasdefined.com/article/moving-to-san-antonio-guide",
  "/texas-sports": "https://texasdefined.com/sports"
}));
function redirectIssues(route, status, location) {
  return status === 301 && location === route.destination ? [] : ["intended-exact-301-redirect-not-observed"];
}
if (!Array.isArray(routes) || routes.length !== 54) throw Error("Expected exact 54 main-section paths");
const paths = new Set();
for (const row of routes) {
  if (!/^\/[a-z0-9/-]*$/.test(row.path) || paths.has(row.path) ||
      !validDisposition.has(row.disposition) || !validCadence.has(row.reviewDays) ||
      (row.disposition === "redirect" ? row.destination !== exactRedirectTargets.get(row.path) || row.reviewDays !== 30 || !exactRedirectTargets.has(row.path) : row.destination !== undefined || exactRedirectTargets.has(row.path))) {
    throw Error("Invalid main-section registration: " + JSON.stringify(row));
  }
  paths.add(row.path);
}
if (routes.filter(r => r.disposition === "active").length !== 39 ||
    routes.filter(r => r.disposition === "redirect").length !== 5 ||
    routes.filter(r => r.disposition === "suppressed").length !== 10) {
  throw Error("The 39/5/10 policy inventory changed without explicit disposition review");
}
if (process.argv.includes("--validate")) {
  for (const route of routes.filter(r => r.disposition === "redirect")) {
    if (redirectIssues(route, 301, route.destination).length || !redirectIssues(route, 302, route.destination).length || !redirectIssues(route, 301, "https://texasdefined.com/").length || !redirectIssues(route, 301, null).length || !redirectIssues(route, 301, route.destination + "?unexpected=1").length || !redirectIssues(route, 200, route.destination).length) throw Error("Exact redirect fixture failed");
  }
  console.log("Valid refresh registry: " + routes.length + " main sections, 39 candidate active; five exact-target redirect controls passed");
  process.exit(0);
}
const today = new Date().toISOString().slice(0, 10);
function attr(tag, name) {
  const found = tag.match(new RegExp("(?:^|\\s)" + name + "\\s*=\\s*([\"'])(.*?)\\1", "i"));
  return found?.[2] ?? null;
}
function tags(html, type) {
  return [...html.matchAll(new RegExp("<" + type + "\\b[^>]*>", "gi"))].map(m => m[0]);
}
function dueAt(date, days) {
  return date ? new Date(Date.parse(date + "T00:00:00Z") + days * 86400000).toISOString().slice(0, 10) : null;
}
async function inspect(route) {
  const issues = [];
  const sourceRecord = sourceByPath.get(route.path);
  const nextSourceReview = sourceRecord?.reviewed ? dueAt(sourceRecord.reviewed, route.reviewDays) : null;
  if (route.disposition === "active") {
    if (!sourceRecord) issues.push("missing-source-review-record");
    else if (!sourceRecord.reviewed) issues.push("unverified-editorial-review-date");
    if (nextSourceReview && today >= nextSourceReview) issues.push("editorial-source-review-due");
  }
  const item = { ...route, sourceMapped: Boolean(sourceRecord), lastSubstantiatedReview: sourceRecord?.reviewed ?? null, nextSourceReview, issues };
  try {
    const response = await fetch(origin + route.path, {
      redirect: "manual",
      headers: { "user-agent": "KTR-Main-Section-Refresh-Audit/1.0", accept: "text/html" },
      signal: AbortSignal.timeout(12000)
    });
    item.httpStatus = response.status;
    item.location = response.headers.get("location");
    item.contentType = response.headers.get("content-type");
    const html = response.status === 200 ? (await response.text()).slice(0, 300000) : "";
    const robotTags = tags(html, "meta").filter(t => /^(robots|googlebot)$/i.test(attr(t, "name") || ""));
    const noindex = robotTags.some(t => /(?:^|[,;\s])noindex(?:$|[,;\s])/i.test(attr(t, "content") || "")) ||
      /(?:^|[,;\s])noindex(?:$|[,;\s])/i.test(response.headers.get("x-robots-tag") || "");
    const canonicalTag = tags(html, "link").find(t => /\bcanonical\b/i.test(attr(t, "rel") || ""));
    const canonical = canonicalTag ? attr(canonicalTag, "href") : null;
    item.canonical = canonical;
    item.noindex = noindex;
    if (route.disposition === "active") {
      if (response.status !== 200) issues.push("active-section-not-http-200");
      else {
        if (noindex) issues.push("active-section-noindex");
        if (!/<title\b[^>]*>[\s\S]*?\S[\s\S]*?<\/title>/i.test(html)) issues.push("missing-ssr-title");
        if (!/<h1\b[^>]*>[\s\S]*?\S[\s\S]*?<\/h1>/i.test(html)) issues.push("missing-ssr-h1");
        if (canonical) {
          try {
            if (new URL(canonical, origin).href !== new URL(route.path, origin).href) issues.push("canonical-points-elsewhere");
          } catch { issues.push("invalid-canonical"); }
        } else issues.push("missing-canonical");
      }
    } else if (route.disposition === "redirect") {
      issues.push(...redirectIssues(route, response.status, item.location));
    } else {
      // Suppressed Election Central routes must not be made indexable just to pass a refresh test.
      if (response.status === 200 && !noindex) issues.push("suppressed-election-route-indexable");
      else if (![200, 301, 302, 307, 308, 404, 410].includes(response.status)) issues.push("unexpected-suppressed-route-response");
    }
  } catch (error) {
    issues.push("live-check-error");
    item.error = String(error);
  }
  return item;
}
const results = [];
for (let i = 0; i < routes.length; i += 6) {
  results.push(...await Promise.all(routes.slice(i, i + 6).map(inspect)));
}
const actionable = results.filter(r => r.issues.length > 0);
const active = results.filter(r => r.disposition === "active");
const sourceMapped = active.filter(r => r.sourceMapped).length;
const output = { checkedAt: new Date().toISOString(), totals: { urls: routes.length, candidateActive: active.length, sourceMapped, unmapped: active.length - sourceMapped, actionable: actionable.length }, results };
await mkdir("artifacts", { recursive: true });
await writeFile("artifacts/main-section-refresh.json", JSON.stringify(output, null, 2) + "\n");
const markdown = [
  "## KTR mandatory main-section refresh action queue (#4475)",
  "",
  "This GitHub scheduled audit checks live route health and source-review due status, NOT factual correctness, editorial changes, protected deployment or 95+ certification.",
  "Tracked: " + routes.length + " paths (39 candidate active, 5 intended exact cross-site redirects, 10 suppressed Election Central).",
  "Source-backed registry coverage: " + sourceMapped + "/39 active candidate paths; missing entries require verified primary sources, per-route review, and protected updates.",
  "Next action: verify affected primary records, correct material facts/links, run protected CI and live acceptance, then record honest review dates and per-dimension >=95 scores. Never revive intentionally retired routes.",
  "",
  ...actionable.map(r => "- " + origin + r.path + " [" + r.disposition + ", cadence " + r.reviewDays + "d]: " + r.issues.join(", "))
].join("\n") + "\n";
await writeFile("artifacts/main-section-refresh.md", markdown);
console.log("Main-section refresh audit: " + JSON.stringify(output.totals));
console.log(markdown);
if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT, "actionable=" + actionable.length + "\n", { flag: "a" });
