import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";

// No other paths or fields are excused. This is a publication predicate only;
// it never rewrites an input corpus, photo, filing status, report or timestamp.
export const tracked = Object.freeze([
  "src/data/elections/2026/candidate-photos.json",
  "src/data/elections/2026/candidates.json",
  "artifacts/elections/candidate-photo-report.json",
  "artifacts/elections/candidate-photo-generic-image-audit.json",
  "artifacts/elections/candidate-photo-eligibility-reconciliation.json",
]);

function checkedObject(value, path) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Unexpected candidate-photo object shape: " + path);
  return value;
}

function onlySyntheticTimestamp(value) {
  return typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}

const SYNTHETIC_TIMESTAMP = Symbol("candidate-photo operational timestamp");

function withoutSyntheticTimestamp(value, field, path) {
  const record = checkedObject(value, path);
  // Preserve missing or malformed timestamps, so unexpected writer output
  // cannot masquerade as an ordinary refresh.
  if (!onlySyntheticTimestamp(record[field])) return record;
  return { ...record, [field]: SYNTHETIC_TIMESTAMP };
}


const ARTIFACT_SCHEMA = Object.freeze({
  "artifacts/elections/candidate-photo-report.json": {
    numbers: ["candidateCount", "eligibleCandidateCount", "excludedCandidateCount", "approvedPhotoCount", "missingPhotoCount", "manifestEntryCount", "coverage", "coveragePercent", "targetCoverage", "targetApprovedPhotoCount", "photosNeededForTarget"],
    arrays: ["errors", "warnings", "excludedFromCoverage", "missing"],
    booleans: ["targetMet"],
  },
  "artifacts/elections/candidate-photo-generic-image-audit.json": {
    numbers: ["removedGenericManifestEntryCount", "clearedCandidateImageCount"],
    arrays: ["removedGenericManifestEntries", "duplicateApprovedUrls"],
  },
  "artifacts/elections/candidate-photo-eligibility-reconciliation.json": {
    numbers: ["authorityEntryCount", "matchedCount", "unmatchedCount", "ambiguousCount", "changedFieldCount"],
    arrays: ["matched", "unmatched", "ambiguous"],
    strings: ["sourceName", "sourceUrl", "sourceRetrievedAt", "authorityCandidateParty"],
  },
});

function verifyArtifactSchema(path, value) {
  const record = checkedObject(value, path);
  const schema = ARTIFACT_SCHEMA[path];
  if (!schema || !onlySyntheticTimestamp(record.generatedAt))
    throw new Error("Invalid or missing artifact timestamp: " + path);
  const boolean = key => typeof record[key] === "boolean";
  const text = key => typeof record[key] === "string" && record[key].length > 0;
  if (!(schema.numbers || []).every(key => Number.isFinite(record[key]) && record[key] >= 0) ||
      !(schema.arrays || []).every(key => Array.isArray(record[key])) ||
      !(schema.booleans || []).every(boolean) ||
      !(schema.strings || []).every(text))
    throw new Error("Unexpected or missing candidate-photo artifact schema field: " + path);
}

function checkRows(path, rows, identity) {
  if (!Array.isArray(rows)) throw new Error("Expected candidate-photo array: " + path);
  const seen = new Set();
  for (const value of rows) {
    const row = checkedObject(value, path);
    const id = row[identity];
    if (typeof id !== "string" || !id.trim() || seen.has(id))
      throw new Error("Missing or duplicate candidate identity: " + path);
    seen.add(id);
  }
}

export function canonicalForComparison(path, value) {
  if (!tracked.includes(path)) throw new Error("Unknown candidate-photo path: " + path);
  if (path === "src/data/elections/2026/candidate-photos.json") {
    checkRows(path, value, "candidateId");
    return value;
  }
  if (path === "src/data/elections/2026/candidates.json") {
    checkRows(path, value, "id");
    return value.map(record => withoutSyntheticTimestamp(record, "updatedAt", path));
  }
  verifyArtifactSchema(path, value);
  return withoutSyntheticTimestamp(value, "generatedAt", path);
}

export function verifyOutputPaths(status) {
  if (!status) return;
  const entries = status.split("\0");
  if (entries.pop() !== "") throw new Error("Invalid Git status output");
  for (const entry of entries) {
    if (entry.length < 4 || entry[2] !== " " || !tracked.includes(entry.slice(3)))
      throw new Error("Unexpected materializer output: " + JSON.stringify(entry));
  }
}

export function substantivePaths(base, candidate) {
  return tracked.filter(path => !isDeepStrictEqual(
    canonicalForComparison(path, JSON.parse(base(path))),
    canonicalForComparison(path, JSON.parse(candidate(path))),
  ));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  verifyOutputPaths(execFileSync("git", ["status", "--porcelain=v1", "--untracked-files=all", "--no-renames", "-z"], { encoding: "utf8" }));
  const changes = substantivePaths(
    path => execFileSync("git", ["show", "HEAD:" + path], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }),
    path => readFileSync(path, "utf8"),
  );
  if (changes.length) console.error("Substantive candidate-photo changes:", changes.join(", "));
  console.log("changed=" + Boolean(changes.length));
}
