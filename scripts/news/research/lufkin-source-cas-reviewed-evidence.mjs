// Disposable structured-data correction rehearsal only. No DB or network transport.
import assert from "node:assert/strict";

const slug = "2026-12-17-lufkin-city-council-rejects-zoning-change-for-47-home-affordable-housing-project";
const falseUrl = "https://www.galvestontx.gov/CivicAlerts.aspx?aid=2114";
const falseName = "Galveston Municipal News — CivicEngage";
const storyPath = "/2026/12/16/lufkin-city-council-votes-against-zoning-change-47-home-affordable-housing-proposal/";
const ktre = "https://www.ktre.com" + storyPath;
const kltv = "https://www.kltv.com" + storyPath;
const cityArchive = "https://www.cityoflufkin.com/government/council_webcasts.php";
const independent = "https://the936.com/local-government/lufkin-council-denies-rezoning-for-47-home-development-approves-12-million-street-plan";

const replacement = [
  { url: cityArchive, label: "City of Lufkin — Dec. 15 council meeting archive (agenda and recording; no vote verification)" },
  { url: ktre, label: "KTRE — Mellie Valencia (reported vote; KLTV carries the same report)" },
  { url: independent, label: "The 936 — Greg Weatherbee (independent reporting on the vote)" },
];
const exactArticle = row => row.slug === slug && row.source_url === falseUrl && row.source_name === falseName;
const exactFeed = row => row.id === 7418089 && row.link === falseUrl && row.internal_slug === slug;
function rehearsal(snapshot) {
  const articles = snapshot.articles.filter(r => r.slug === slug);
  const feeds = snapshot.feeds.filter(r => r.id === 7418089);
  assert.equal(articles.length, 1);
  assert.equal(feeds.length, 1);
  const [article] = articles, [feed] = feeds, src = article.body_json.sources;
  assert.ok(exactArticle(article) && exactFeed(feed), "compare-and-set witness failed");
  assert.equal(src.length, 3);
  assert.deepEqual(src.map(x => x.url).sort(), [falseUrl, ktre, kltv].sort());
  assert.equal(src.find(x => x.url === falseUrl).label, falseName + " — primary / official source");
  const draft = structuredClone(snapshot);
  const target = draft.articles.find(r => r.slug === slug);
  const link = draft.feeds.find(r => r.id === 7418089);
  target.source_url = ktre;
  target.source_name = "KTRE";
  target.body_json.sources = structuredClone(replacement);
  link.internal_slug = null;
  return { draft, rollback: structuredClone(snapshot), applyAuthorized: false };
}

const pre = { articles: [{ slug, source_url: falseUrl, source_name: falseName,
  published_at: "unchanged", body_json: { text: "fixture", sources: [
    { url: falseUrl, label: falseName + " — primary / official source" },
    { url: ktre, label: "reported source" }, { url: kltv, label: "reported source" },
  ] } }, { slug: "galveston-city-attorney", source_url: falseUrl }],
  feeds: [{ id: 7418089, link: falseUrl, internal_slug: slug }, { id: 7418090, link: ktre, internal_slug: "proper-lufkin-record" }] };
const { draft, rollback, applyAuthorized } = rehearsal(pre);
assert.equal(applyAuthorized, false);
assert.deepEqual(rollback, pre);
assert.equal(draft.articles[0].published_at, pre.articles[0].published_at);
assert.deepEqual(draft.articles[0].body_json.sources, replacement);
assert.equal(draft.articles[0].body_json.text, pre.articles[0].body_json.text);
assert.deepEqual(draft.articles[1], pre.articles[1]);
assert.deepEqual(draft.feeds[1], pre.feeds[1]);
assert.equal(draft.feeds[0].internal_slug, null);
assert.equal(draft.feeds[0].link, falseUrl);
for (const mutate of [
  p => p.articles[0].source_url = cityArchive,
  p => p.articles[0].source_name = "Other",
  p => p.articles[0].body_json.sources[2].url = ktre,
  p => p.articles[0].body_json.sources[0].label = "Different review",
  p => p.feeds[0].id = 7418000,
  p => p.feeds[0].link = ktre,
  p => p.feeds[0].internal_slug = "other",
  p => p.articles.push(structuredClone(p.articles[0])),
  p => p.feeds.push(structuredClone(p.feeds[0])),
]) { const q = structuredClone(pre); mutate(q); assert.throws(() => rehearsal(q)); }
assert.throws(() => rehearsal(draft)); // Reapplying must stop.
console.log("PASS: exact-source CAS, unrelated-row preservation and rollback; ten refused mutations.");
