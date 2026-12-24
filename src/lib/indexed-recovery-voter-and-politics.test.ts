import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import assert from "node:assert/strict";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const voter = read("src/routes/register-to-vote.tsx");
const politics = read("src/routes/texas-politics.index.tsx");
const sitemap = read("src/routes/sitemap-pages[.]xml.ts");
const registry = JSON.parse(read("scripts/authority/indexed-reference-review.json"));
const evidence = JSON.parse(read("scripts/authority/indexed-authority-content-evidence.json"));
const metadata = read("src/lib/indexed-authority-metadata.ts");
const watch = read("scripts/authority/review-indexed-reference.mjs");

function assertContract(voter: string, politics: string, sitemap: string, registry: { records: { path: string; reviewDays: number; sources: string[] }[] }, evidence: { checks: { id: number; requiredText: string[]; requiredLinks: string[] }[] }, metadata: string, watch: string) {
  const v = [
    'const REGISTRATION_REVIEWED = "2026-12-08";',
    'const REGISTRATION_UPDATED = "2026-12-24";',
    'const FILING_REVIEWED = "2026-12-21";',
    'dateModified: REGISTRATION_UPDATED',
    'Register at least 30 days before the election',
    'Saturday, May 1, 2027',
    'Thursday, April 1, 2027',
    'a postmark by that deadline is timely',
    'A local or special election can have a different date.',
    'not complete a new registration',
    'within four business days after the fax is received',
    'Ordinary email is not a valid submission method.',
    'do not create same-day registration or guarantee an individual ballot.',
    'Statement of Residence',
    'must still live in the jurisdiction or territory covered by that election',
    'only during early voting at the main early voting location in the new county, not on Election Day.',
    'href={MOVED_WITHIN_COUNTY}',
    'href={MAY_2027_ELECTION}',
    'href={REGISTRATION_FUNDAMENTALS}',
    'href="/texas-politics"',
    'href="/county-elections"',
    'href="/news/texas-voter-registration-guide"',
    'href: "https://keeptxred.com/register-to-vote"',
    'index,follow,max-image-preview:large,max-snippet:-1'
  ];
  for (const item of v) assert.ok(voter.includes(item), "Missing voter witness: " + item);
  assert.ok(!voter.includes("November 3 general election is past"), "Old deadline-only copy");
  const p = [
    'const POLITICS_UPDATED = "2026-12-24";',
    'const POLITICS_HISTORICAL_CHECKED = "2026-12-21";',
    'When did Texas become a state?',
    'Not by district number alone',
    'Plan C2193; the Council identifies Plan C2333',
    'April 27, 2026 and issuance of judgment on May 29, 2026',
    'not evidence that every separate redistricting dispute has been resolved',
    'not an election forecast or new result',
    'admitted to the United States on <strong>December 29, 1845</strong>',
    'formal transfer of government took place later, on <strong>February 19, 1846</strong>',
    'not a second admission to the Union.',
    'href={TEXAS_ADMISSION_RECORD}',
    'href={REPUBLIC_HANDOVER_RECORD}',
    'href="/texas-politics/republic-of-texas-government-history"',
    'href: "/register-to-vote"',
    'noindex: Boolean(topic.trim())',
    'scripts: topic.trim() ? [] : collectionPageScripts(',
    'modifiedAt: POLITICS_UPDATED',
    'path: "/texas-politics"'
  ];
  for (const item of p) assert.ok(politics.includes(item), "Missing hub witness: " + item);
  const description = politics.match(/const POLITICS_DESCRIPTION = "([^"]+)";/)?.[1];
  assert.ok(description && description.length <= 160 && metadata.includes(JSON.stringify(description)), "Hub SEO description must align with metadata override and source graph");
  for (const path of ["/texas-politics", "/register-to-vote"]) {
    assert.ok(sitemap.includes(JSON.stringify(path) + ': "2026-12-24"'), "Missing substantive date");
    const rows = registry.records.filter((record) => record.path === path);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].reviewDays, 30);
    const check = evidence.checks.find((row) => row.id === (path === "/texas-politics" ? 6 : 83));
    assert.ok(check, "Missing exact cohort evidence");
    const expected = path === "/texas-politics" ? [
      "https://www.tsl.texas.gov/ref/abouttx/annexation/dec1845.html",
      "https://www.tsl.texas.gov/treasures/earlystate/nomore-1.html",
      "https://keeptxred.com/register-to-vote",
      "https://redistricting.capitol.texas.gov/current-districts",
      "https://www.supremecourt.gov/docket/docketfiles/html/public/25-845.html",
    ] : [
      "https://www.sos.texas.gov/election-advisories/may-1-2027-election",
      "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2025-16",
      "https://www.sos.texas.gov/sites/default/files/form-library/documents/voter-reg-fundamental.pdf",
      "https://www.sos.texas.gov/sites/default/files/form-library/documents/21-27f.pdf",
      "https://keeptxred.com/texas-politics",
    ];
    for (const url of expected) {
      assert.equal(rows[0].sources.filter((source) => source === url).length, 1);
      assert.ok(check.requiredLinks.includes(url.replace("https://keeptxred.com", "")));
    }
    for (const marker of check.requiredText) {
      assert.ok((path === "/texas-politics" ? politics : voter).includes(marker), "Content verifier mismatch: " + marker);
    }
  }
  assert.ok(watch.includes('allowed.add("www.tsl.texas.gov")'), "TSLAC archival sources must be permitted by the existing review runner");
  assert.ok(watch.includes('const approvedDistrictMap = "https://redistricting.capitol.texas.gov/current-districts";'), "Exact official map source must be allowed");
  assert.ok(watch.includes('const approvedDistrictCourt = "https://www.supremecourt.gov/docket/docketfiles/html/public/25-845.html";'), "Exact official court source must be allowed");
  assert.ok(watch.includes("[approvedBoardPacket, approvedUntCv, approvedDistrictMap, approvedDistrictCourt].includes"), "Use the exact-source allowance rather than a broad new host");
}

describe("indexed Recovery 3 Texas political and voter resource corrections", () => {
  const verify = (v = voter, p = politics, s = sitemap, r = registry, e = evidence, m = metadata, w = watch) => assertContract(v, p, s, r, e, m, w);
  it("preserves official sources, registration eligibility boundaries, dated record distinction, search policy and recurring coverage", () => expect(() => verify()).not.toThrow());
  it("rejects a stale or false registration deadline", () => expect(() => verify(voter.replace("Thursday, April 1, 2027", "Friday, April 2, 2027"))).toThrow());
  it("rejects expanded limited-ballot availability", () => expect(() => verify(voter.replace("not on Election Day.", "including on Election Day."))).toThrow());
  it("rejects a wrong original-signature deadline", () => expect(() => verify(voter.replace("within four business days", "within five business days"))).toThrow());
  it("rejects a false Texas admission date", () => expect(() => verify(voter, politics.replace("admitted to the United States on <strong>December 29, 1845</strong>", "admitted to the United States on <strong>February 19, 1846</strong>"))).toThrow());
  it("rejects a swapped map-plan identity or unsupported court conclusion", () => {
    expect(() => verify(voter, politics.replace("Plan C2193; the Council identifies Plan C2333", "Plan C2333; the Council identifies Plan C2193"))).toThrow();
    expect(() => verify(voter, politics.replace("not evidence that every separate redistricting dispute has been resolved", "proof that all disputes ended"))).toThrow();
  });
  it("rejects an indexable filtered hub", () => expect(() => verify(voter, politics.replace("noindex: Boolean(topic.trim())", "noindex: false"))).toThrow());
  it("rejects a stale sitemap date", () => expect(() => verify(voter, politics, sitemap.replace('"/register-to-vote": "2026-12-24"', '"/register-to-vote": "2026-12-08"'))).toThrow());
  it("rejects an absent reviewed source", () => {
    const copy = structuredClone(registry);
    copy.records.find((row: { path: string }) => row.path === "/register-to-vote").sources = copy.records.find((row: { path: string }) => row.path === "/register-to-vote").sources.filter((source: string) => !source.includes("/may-1-2027-election"));
    expect(() => verify(voter, politics, sitemap, copy)).toThrow();
  });
  it("rejects an omitted reciprocal contextual link", () => expect(() => verify(voter.replace('href="/texas-politics"', 'href="/laws"'))).toThrow());
});
