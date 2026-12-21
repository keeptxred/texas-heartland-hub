import assert from "node:assert/strict";
import { test } from "node:test";
import { substantivePaths, tracked, verifyOutputPaths } from "./check-candidate-photo-semantic-changes.mjs";

const [manifest, candidates, report, audit, reconcile] = tracked;
const t1 = "2026-12-20T22:00:00.000Z";
const t2 = "2026-12-21T00:01:00.000Z";
const t3 = "2026-12-21T01:02:00.000Z";
const photo = "https://example.invalid/one.jpg";
const source = "https://example.invalid/source";
const rows = Object.fromEntries([
  [manifest, [{ candidateId: "a", url: photo, sourceUrl: source, license: "Public domain" }]],
  [candidates, [
    { id: "a", updatedAt: t1, filingStatus: "filed", imageUrl: photo, metadata: { updatedAt: t1 } },
    { id: "b", updatedAt: t1, filingStatus: "filed" },
  ]],
  [report, {
    generatedAt: t1, candidateCount: 2, eligibleCandidateCount: 2, excludedCandidateCount: 0,
    approvedPhotoCount: 1, missingPhotoCount: 1, manifestEntryCount: 1, coverage: 0.5,
    coveragePercent: 50, targetCoverage: 1, targetApprovedPhotoCount: 2, photosNeededForTarget: 1,
    errors: [], warnings: [], excludedFromCoverage: [], missing: [{ id: "b" }], targetMet: false,
  }],
  [audit, {
    generatedAt: t1, removedGenericManifestEntryCount: 0, clearedCandidateImageCount: 0,
    removedGenericManifestEntries: [], duplicateApprovedUrls: [],
  }],
  [reconcile, {
    generatedAt: t1, authorityEntryCount: 1, matchedCount: 1, unmatchedCount: 0,
    ambiguousCount: 0, changedFieldCount: 0, matched: [{ id: "a" }], unmatched: [], ambiguous: [],
    sourceName: "Fixture authority", sourceUrl: source, sourceRetrievedAt: t1, authorityCandidateParty: "Fixture",
  }],
]);
const read = input => path => {
  if (!Object.hasOwn(input, path)) throw new Error("Missing materializer path: " + path);
  return JSON.stringify(input[path]);
};
const changed = next => substantivePaths(read(rows), read(next));
function refresh(time) {
  const next = structuredClone(rows);
  for (const path of [report, audit, reconcile]) next[path].generatedAt = time;
  for (const row of next[candidates]) row.updatedAt = time;
  return next;
}

test("repeated operational timestamps do not produce a publication", () => {
  assert.deepEqual(changed(refresh(t2)), []);
  assert.deepEqual(changed(refresh(t3)), []);
  assert.deepEqual(substantivePaths(read(refresh(t2)), read(refresh(t3))), []);
});

for (const [label, path, mutate] of [
  ["manifest source", manifest, x => { x[0].sourceUrl += "/new"; }],
  ["manifest rights", manifest, x => { x[0].license = "CC BY 4.0"; }],
  ["manifest photo", manifest, x => { x[0].url += "?v=2"; }],
  ["filing status", candidates, x => { x[0].filingStatus = "withdrawn"; }],
  ["reader photo", candidates, x => { x[0].imageUrl += "?v=2"; }],
  ["nested date", candidates, x => { x[0].metadata.updatedAt = t3; }],
  ["invalid candidate timestamp is not excused", candidates, x => { x[0].updatedAt = "unparseable"; }],
  ["missing candidate timestamp is not excused", candidates, x => { delete x[0].updatedAt; }],
  ["candidate added", candidates, x => { x.push({ id: "c", updatedAt: t3 }); }],
  ["audit count", audit, x => { x.clearedCandidateImageCount++; }],
  ["coverage count", report, x => { x.approvedPhotoCount++; }],
  ["source provenance retrieval timestamp", reconcile, x => { x.sourceRetrievedAt = t3; }],
  ["authority source address", reconcile, x => { x.sourceUrl += "/new"; }],
]) {
  test(label + " passes through to protected publication", () => {
    const next = refresh(t2);
    mutate(next[path]);
    assert.deepEqual(changed(next), [path]);
  });
}

for (const [label, path, mutate, message] of [
  ["missing report", report, x => { delete x[report]; }, /Missing materializer path/],
  ["missing report timestamp", report, x => { delete x[report].generatedAt; }, /artifact timestamp/],
  ["invalid report timestamp", report, x => { x[report].generatedAt = "2026-02-31T00:01:00.000Z"; }, /artifact timestamp/],
  ["wrong artifact schema", audit, x => { x[audit] = x[report]; }, /schema field/],
  ["missing artifact field", reconcile, x => { delete x[reconcile].sourceUrl; }, /schema field/],
  ["candidate shape", candidates, x => { x[candidates] = {}; }, /Expected candidate-photo array/],
  ["duplicate identity", candidates, x => { x[candidates][1].id = "a"; }, /Missing or duplicate/],
  ["missing manifest identity", manifest, x => { delete x[manifest][0].candidateId; }, /Missing or duplicate/],
]) {
  test(label + " fails closed", () => {
    const next = refresh(t2);
    mutate(next);
    assert.throws(() => changed(next), message);
  });
}

test("malformed JSON fails closed", () => {
  assert.throws(() => substantivePaths(read(rows), path => path === report ? "{" : read(rows)(path)), SyntaxError);
});

test("only the exact output allowlist is accepted", () => {
  assert.doesNotThrow(() => verifyOutputPaths(""));
  assert.doesNotThrow(() => verifyOutputPaths(tracked.map(path => " M " + path + "\0").join("")));
  assert.throws(() => verifyOutputPaths("?? src/data/elections/2026/other.json\0"), /Unexpected materializer output/);
  assert.throws(() => verifyOutputPaths("?? " + report + ".bak\0"), /Unexpected materializer output/);
  assert.throws(() => verifyOutputPaths(" M " + report), /Invalid Git status output/);
});
