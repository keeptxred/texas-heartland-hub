#!/usr/bin/env node
/**
 * Narrow supporting consumer-guide editorial review owner. Does not fetch
 * sources, alter guide content, publish pages, or change review dates.
 */
import { createHash } from "node:crypto";
import { readFileSync, appendFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DAY_MS = 86400000;
const MORTGAGE_FILE = "src/data/laws-consumer-batch15-mortgage.ts";
const REPOSSESSION_FILE = "src/data/laws-consumer-batch15-repossession.ts";
const BUSINESS_FILE = "src/data/laws-business-batch16.ts";
const EDUCATION_FILE = "src/data/laws-education-batch17.ts";
const EXEMPTION_FILE = "src/data/laws-consumer-batch15-exemptions.ts";
const DEBT_FILE = "src/data/laws-consumer-batch15-debt.ts";
const CREDIT_FILE = "src/data/laws-consumer-batch15-credit-services.ts";
const MANIFEST = "scripts/laws/supporting-mortgage-review-owner.json";
const SOURCE_URL = /^https:\/\/(?:statutes\.capitol\.texas\.gov|www\.consumerfinance\.gov|files\.consumerfinance\.gov|uscode\.house\.gov|consumer\.ftc\.gov|occc\.texas\.gov|capitol\.texas\.gov|www\.texasattorneygeneral\.gov|www\.dol\.gov|www\.irs\.gov|www\.uspto\.gov|comptroller\.texas\.gov|ssb\.texas\.gov|tea\.texas\.gov|tea2\.tea\.texas\.gov|studentprivacy\.ed\.gov|www\.sos\.texas\.gov|www\.sos\.state\.tx\.us|studentaid\.gov|(?:www\.)?txcourts\.gov)\//;
const RECEIPT_PATH = /^docs\/laws\/reviews\/\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.json$/;
const EXPECTED = {
  "texas-parent-access-instructional-materials-law": ["access-and-syllabus","approved-portal","classroom-review","library-and-remedy","reader-guidance"],
  "texas-public-school-parental-rights-law": ["rights-and-notice","consent-distinction","grievance-deadlines","local-and-special-scope","reader-guidance"],
  "texas-public-school-enrollment-residency-law": ["eligibility-boundaries","documents-and-identifiers","protected-enrollment","transfers-and-review","reader-guidance"],
  "texas-parent-access-student-records-law": ["rights-and-eligibility","timing-and-copies","privacy-and-amendment","record-transfer","reader-guidance"],
  "texas-compulsory-school-attendance-law": ["attendance-age","excuses-and-credit","truancy-and-support","records-and-notices","reader-guidance"],
  "texas-homeschool-law": ["legal-framework","withdrawal-and-assurance","recordkeeping","transfers-and-admission","reader-guidance"],
  "texas-public-information-report-law": ["report-classification","reported-fields","record-limits","corrections-and-deadline","reader-guidance"],
  "texas-business-termination-law": ["winding-up","tax-closeout","termination-certificate","form-and-effectiveness","reader-guidance"],
  "texas-sales-tax-permit-law": ["permit-classification","remote-marketplace","return-reconciliation","filing-records","reader-guidance"],
  "texas-franchise-tax-filing-law": ["report-year-threshold","filing-category","accounting-method","deadline-extensions","reader-guidance"],
  "texas-llc-management-company-agreement-law": ["governing-structure","company-agreement","records","filing-boundary","reader-guidance"],
  "texas-business-ownership-change-law": ["ownership-transfer","transaction-type","related-filings","securities","reader-guidance"],
  "texas-business-name-availability-law": ["name-distinguishability","consent-filing","reservation","trademark-clearance","reader-guidance"],
  "texas-assumed-name-dba-law": ["filing-authority","certificate-contents","term-renewal","legal-effect","reader-guidance"],
  "texas-llc-formation-law": ["formation","fees-and-dates","name-and-purpose","postformation","reader-guidance"],
  "texas-registered-agent-law": ["agent-eligibility","entity-change","agent-change","resignation","reader-guidance"],
  "texas-judgment-exempt-property-law": ["value-basket","separate-property","secured-exceptions","claim-form","reader-guidance"],
  "texas-judgment-lien-homestead-law": ["recorded-abstract","homestead-status","affidavit-mailing","sale-proceeds","reader-guidance"],
  "texas-time-barred-debt-law": ["limitations","buyer-definition","notice-reporting","regulation-f","reader-guidance"],
  "texas-wage-garnishment-law": ["texas-wages","support","federal-collection","benefit-accounts","reader-guidance"],
  "texas-vehicle-repossession-law": ["default-status","peace-and-property","servicemember","redemption","reader-guidance"],
  "texas-repossession-sale-deficiency-law": ["notice","sale-accounting","explanation","commercial-reasonableness","reader-guidance"],
  "texas-credit-repair-organization-law": ["texas-coverage-disclosure","texas-cancellation","federal-croa","credit-dispute","complaint-guidance"],
  "texas-payday-title-loan-law": ["cab-model","cab-disclosures","rollover-example","title-collateral","consumer-options"],

  "texas-mortgage-foreclosure-notice-law": ["texas-notices", "regulation-x-current", "regulation-x-transition", "loan-type", "practical-guidance"],
  "texas-foreclosure-deficiency-law": ["recovery-timing", "valuation-evidence", "offset-example", "valuation-action", "personal-liability"],
};
const REPOSSESSION_GUIDES = new Set(["texas-vehicle-repossession-law","texas-repossession-sale-deficiency-law"]);
const EDUCATION_GUIDES = new Set(["texas-compulsory-school-attendance-law","texas-homeschool-law","texas-public-school-enrollment-residency-law","texas-parent-access-student-records-law","texas-parent-access-instructional-materials-law","texas-public-school-parental-rights-law"]);
const BUSINESS_GUIDES = new Set(["texas-llc-formation-law","texas-registered-agent-law","texas-business-name-availability-law","texas-assumed-name-dba-law","texas-llc-management-company-agreement-law","texas-business-ownership-change-law","texas-sales-tax-permit-law","texas-franchise-tax-filing-law","texas-public-information-report-law","texas-business-termination-law"]);
const EXEMPTION_GUIDES = new Set(["texas-judgment-exempt-property-law","texas-judgment-lien-homestead-law"]);
const DEBT_GUIDES = new Set(["texas-time-barred-debt-law","texas-wage-garnishment-law"]);
const CREDIT_GUIDES = new Set(["texas-credit-repair-organization-law","texas-payday-title-loan-law"]);
const EXPECTED_EVENTS = {
  "reg-x-effective": "2027-03-01",
  "reg-x-mandatory": "2027-12-13",
};

const requireThat = (condition, error) => {
  if (!condition) throw new Error(error);
};
const unique = (values) => Array.isArray(values) && new Set(values).size === values.length;
const exact = (a, b) => Array.isArray(a) && Array.isArray(b) &&
  a.length === b.length && a.every((value) => b.includes(value)) && unique(a);
const isDate = (date) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  Number.isFinite(Date.parse(date + "T00:00:00Z")) &&
  new Date(date + "T00:00:00Z").toISOString().slice(0, 10) === date;
const day = (date) => Date.parse(date + "T00:00:00Z") / DAY_MS;

export function gitBlob(source) {
  const bytes = Buffer.from(source);
  return createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
}

function readGuideDate(source, slug) {
  const marker = '  "' + slug + '": {\n';
  const start = source.indexOf(marker);
  requireThat(start !== -1 && source.lastIndexOf(marker) === start, "Missing or duplicate guide record: " + slug);
  const end = source.indexOf("\n  },", start);
  requireThat(end > start, "Unclosed guide record: " + slug);
  const block = source.slice(start, end);
  const sourceSlugs = [...block.matchAll(/^\s*slug:\s*"([^"]+)",/gm)];
  const dates = [...block.matchAll(/^\s*updated:\s*"([^"]+)",/gm)];
  requireThat(sourceSlugs.length === 1 && sourceSlugs[0][1] === slug &&
    dates.length === 1 && isDate(dates[0][1]), "Invalid guide identity or date: " + slug);
  return dates[0][1];
}

export function validateOwners(manifest) {
  requireThat(manifest?.schemaVersion === 1 && manifest.issue === 2938 &&
    manifest.reviewAgeDays === 90 && manifest.upcomingDays === 35 &&
    exact(manifest.rows?.map((row) => row.slug), Object.keys(EXPECTED)),
    "Unexpected mortgage reviewer scope, cadence or issue owner");
  for (const row of manifest.rows) {
    requireThat(row.path === "/guides/" + row.slug && row.sourceFile === (EDUCATION_GUIDES.has(row.slug) ? EDUCATION_FILE : BUSINESS_GUIDES.has(row.slug) ? BUSINESS_FILE : EXEMPTION_GUIDES.has(row.slug) ? EXEMPTION_FILE : DEBT_GUIDES.has(row.slug) ? DEBT_FILE : REPOSSESSION_GUIDES.has(row.slug) ? REPOSSESSION_FILE : CREDIT_GUIDES.has(row.slug) ? CREDIT_FILE : MORTGAGE_FILE),
      "Unexpected guide identity: " + row.slug);
    requireThat(unique(row.sources) && row.sources.length >= 2 &&
      row.sources.every((s) => typeof s === "string" && SOURCE_URL.test(s)),
      "Invalid or duplicate official sources: " + row.slug);
    requireThat(exact(row.claims?.map((claim) => claim.id), EXPECTED[row.slug]) &&
      row.claims.every((claim) => typeof claim.label === "string" && claim.label.trim().length >= 20),
      "Missing or duplicate claim scope: " + row.slug);
    const eventIds = row.slug === "texas-mortgage-foreclosure-notice-law" ? Object.keys(EXPECTED_EVENTS) : [];
    requireThat(exact(row.events?.map((event) => event.id), eventIds), "Unexpected event scope: " + row.slug);
    for (const event of row.events) {
      requireThat(isDate(event.date) && event.date === EXPECTED_EVENTS[event.id] &&
        typeof event.label === "string" && event.label.trim().length >= 20 && row.sources.includes(event.source),
        "Invalid regulatory date witness: " + event.id);
    }
    requireThat(row.reviewReceipt === null || (typeof row.reviewReceipt === "string" && RECEIPT_PATH.test(row.reviewReceipt)),
      "Invalid review receipt path: " + row.slug);
  }
  return manifest;
}

function validateEvidence(entry, allowedIds, sources) {
  requireThat(allowedIds.includes(entry.id) && ["verified-unchanged", "corrected"].includes(entry.decision) &&
    typeof entry.evidence === "string" && entry.evidence.trim().length >= 40 &&
    unique(entry.sourceUrls) && entry.sourceUrls.length >= 1 &&
    entry.sourceUrls.every((source) => sources.includes(source)),
    "Insufficient claim or event evidence: " + entry.id);
}

function readReceipt(row, read, now) {
  if (row.reviewReceipt === null) return null;
  const receipt = JSON.parse(read(row.reviewReceipt));
  requireThat(receipt?.schemaVersion === 1 && receipt.slug === row.slug &&
    isDate(receipt.reviewedAt) && receipt.reviewedAt <= now &&
    typeof receipt.sourceBlob === "string" && /^[0-9a-f]{40}$/.test(receipt.sourceBlob),
    "Invalid receipt identity, date or blob: " + row.slug);
  const claims = row.claims.map((claim) => claim.id);
  requireThat(exact(receipt.claims?.map((claim) => claim.id), claims),
    "Incomplete receipt claims: " + row.slug);
  for (const claim of receipt.claims) validateEvidence(claim, claims, row.sources);
  const events = row.events.map((event) => event.id);
  requireThat(Array.isArray(receipt.effectiveEvents) && unique(receipt.effectiveEvents.map((event) => event.id)),
    "Invalid receipt event list: " + row.slug);
  for (const event of receipt.effectiveEvents) {
    validateEvidence(event, events, row.sources);
    requireThat(receipt.reviewedAt >= EXPECTED_EVENTS[event.id] &&
      event.sourceUrls.includes(row.events.find((candidate) => candidate.id === event.id).source),
      "Premature or unsupported effective-event receipt: " + event.id);
  }
  return receipt;
}

export function reviewSupportingMortgageGuides(manifest, read, now = new Date()) {
  validateOwners(manifest);
  requireThat(now instanceof Date && Number.isFinite(now.getTime()), "Invalid audit time");
  const today = now.toISOString().slice(0, 10);
  const sources = new Map([...new Set(manifest.rows.map((row) => row.sourceFile))].map((path) => [path, read(path)]));
  return manifest.rows.map((row) => {
    const source = sources.get(row.sourceFile);
    const sourceBlob = gitBlob(source);
    const updated = readGuideDate(source, row.slug);
    requireThat(updated <= today, "Future guide date: " + row.slug);
    const receipt = readReceipt(row, read, today);
    const matchingReceipt = receipt && receipt.sourceBlob === sourceBlob && receipt.reviewedAt >= updated;
    const ageDays = day(today) - day(matchingReceipt ? receipt.reviewedAt : updated);
    const reasons = [];
    if (!receipt) reasons.push("No complete source-claim review receipt");
    else if (!matchingReceipt) reasons.push("Receipt no longer binds the current source blob or guide date");
    if (ageDays >= manifest.reviewAgeDays) reasons.push("90-day review due (" + ageDays + " days since bound review or guide date)");
    for (const event of row.events) {
      const remaining = day(event.date) - day(today);
      if (remaining > manifest.upcomingDays) continue;
      if (remaining > 0) reasons.push("Upcoming review before " + event.date + ": " + event.label);
      else if (!matchingReceipt || !receipt.effectiveEvents.some((entry) => entry.id === event.id))
        reasons.push("Verify applicability on or after " + event.date + ": " + event.label);
    }
    return { ...row, updated, sourceBlob, ageDays, reasons, due: reasons.length > 0 };
  });
}

export function renderSupportingMortgageReview(queue, now = new Date()) {
  const monthKey = now.toISOString().slice(0, 7);
  const due = queue.filter((row) => row.due);
  const lines = [
    "### Supporting consumer-guide source-review actions — " + monthKey +
      " <!-- law-supporting-mortgage-review:" + monthKey + " -->",
    queue.length + " scoped guides checked; " + due.length + " need action. This is a separate scope from the existing law-topic review.",
    "No source requests, content changes, dates, indexability, or publish actions were performed by this queue.",
  ];
  for (const row of due) {
    lines.push("", "#### [" + row.slug + "](https://keeptxred.com" + row.path + ")",
      "Current guide date: " + row.updated + "; source blob: `" + row.sourceBlob + "`",
      ...row.reasons.map((reason) => "- **Action:** " + reason),
      "Check each claim against the official evidence and correct material differences through protected review:",
      ...row.claims.map((claim) => "- `" + claim.id + "`: " + claim.label),
      "Official sources (review scope, not proof of successful fetch or current law):",
      ...row.sources.map((source) => "- " + source));
  }
  if (!due.length) lines.push("", "No due items from the scoped guides; this is not a new legal certification.");
  else lines.push("", "Existing #2938 action owner: verify all claims, correct actual changes, preserve noindex and existing review dates until a separately validated receipt and protected production acceptance. Record claim-specific evidence and post-effective event evidence in the bound review receipt. Never fill the receipt from a timestamp alone.");
  return { monthKey, dueCount: due.length, markdown: lines.join("\n") + "\n" };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
  const read = (path) => readFileSync(resolve(root, path), "utf8");
  const manifest = JSON.parse(read(MANIFEST));
  const now = new Date();
  const report = renderSupportingMortgageReview(reviewSupportingMortgageGuides(manifest, read, now), now);
  process.stdout.write(report.markdown);
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, "due_count=" + report.dueCount + "\nmonth_key=" + report.monthKey + "\n");
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report.markdown);
}
