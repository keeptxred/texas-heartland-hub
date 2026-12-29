import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gitBlob, validateOwners, reviewSupportingMortgageGuides, renderSupportingMortgageReview } from "./review-supporting-mortgage-guides.mjs";

const currentManifest = JSON.parse(readFileSync(new URL("./supporting-mortgage-review-owner.json", import.meta.url), "utf8"));
const manifest = JSON.parse(JSON.stringify(currentManifest));
for (const row of manifest.rows) row.reviewReceipt = null;
const sourcePaths = new Set(manifest.rows.map((row) => row.sourceFile));
// Immutable synthetic date/receipt fixtures are separate from actual current
// checked-in source. A legitimate future editorial correction must not make
// the historical deadline controls fail.
const source = manifest.rows.map((row) =>
  '  "' + row.slug + '": {\n    slug: "' + row.slug + '",\n    updated: "2026-08-13",\n  },'
).join("\n") + "\n";
const receiptPath = "docs/laws/reviews/2026-12-29-mortgage-claim-receipt.json";
const clone = (value) => JSON.parse(JSON.stringify(value));
const day = (value) => new Date(value + "T01:00:00Z");
const baseline = (m = manifest, at = "2026-12-29", s = source) =>
  reviewSupportingMortgageGuides(m, (path) => {
    assert.ok(sourcePaths.has(path));
    return s;
  }, day(at));
const evidence = (id, sourceUrls) => ({
  id, decision: "verified-unchanged", sourceUrls,
  evidence: "Synthetic test fixture only, no verified editorial claim or production receipt.",
});
function reviewedFixture(reviewedAt, effectiveIds = [], reviewBlob = gitBlob(source), rowIndex = 0) {
  const m = clone(manifest);
  const row = m.rows[rowIndex];
  row.reviewReceipt = receiptPath;
  const receipt = {
    schemaVersion: 1,
    slug: row.slug,
    reviewedAt,
    sourceBlob: reviewBlob,
    claims: row.claims.map((claim) => evidence(claim.id, [row.sources[0]])),
    effectiveEvents: effectiveIds.map((id) => evidence(id, [row.events.find((event) => event.id === id).source])),
  };
  return { m, receipt };
}
const run = ({ m, receipt }, at, s = source) =>
  reviewSupportingMortgageGuides(m, (path) => {
    if (path === receiptPath) return JSON.stringify(receipt);
    assert.ok(sourcePaths.has(path));
    return s;
  }, day(at));

test("actual checked-in source and owner receipt registry remain valid as editorial reviews advance", () => {
  const read = (path) => readFileSync(new URL("../../" + path, import.meta.url), "utf8");
  const q = reviewSupportingMortgageGuides(currentManifest, read, new Date());
  assert.deepEqual(q.map((row) => row.slug), currentManifest.rows.map((row) => row.slug));
  for (const row of q) {
    assert.equal(row.sourceBlob, gitBlob(read(row.sourceFile)));
    assert.equal(row.path, "/guides/" + row.slug);
    assert.equal(typeof row.due, "boolean");
  }
});

test("exact twenty-six historical fixture guide dates and uncured owner gap", () => {
  const q = baseline();
  assert.deepEqual(q.map((row) => row.slug), manifest.rows.map((row) => row.slug));
  assert.equal(q.length, 26);
  for (const row of q) {
    assert.equal(row.updated, "2026-08-13");
    assert.equal(row.ageDays, 138);
    assert.equal(row.due, true);
    assert.ok(row.reasons.some((reason) => reason.includes("No complete source-claim")));
    assert.ok(row.reasons.some((reason) => reason.includes("90-day")));
  }
  assert.equal(q[0].sourceBlob, gitBlob(source));
});

test("owner scope, canonical, path, cadence, claims, hosts and event dates fail closed", () => {
  const mutants = [
    (m) => { m.rows.pop(); },
    (m) => { m.rows.push(m.rows[0]); },
    (m) => { m.issue = 3772; },
    (m) => { m.reviewAgeDays = 91; },
    (m) => { m.upcomingDays = 2; },
    (m) => { m.rows[0].path = "/laws"; },
    (m) => { m.rows[0].sourceFile = "../../secret"; },
    (m) => { m.rows[0].claims.pop(); },
    (m) => { m.rows[0].sources.push("https://www.consumerfinance.gov.evil.test/"); },
    (m) => { m.rows[0].sources.push(m.rows[0].sources[0]); },
    (m) => { m.rows[0].events[0].date = "2027-02-01"; },
    (m) => { m.rows[1].events.push(m.rows[0].events[0]); },
    (m) => { m.rows[0].reviewReceipt = "../receipt.json"; },
  ];
  for (const mutate of mutants) {
    const m = clone(manifest);
    mutate(m);
    assert.throws(() => validateOwners(m));
  }
});

test("a recent date alone cannot clear the owner gap", () => {
  const recent = source.replaceAll('updated: "2026-08-13"', 'updated: "2026-12-28"');
  const q = baseline(manifest, "2026-12-29", recent);
  assert.ok(q.every((row) => row.due));
  assert.ok(q.every((row) => row.reasons.length === 1 && row.reasons[0].includes("No complete")));
  assert.throws(() => baseline(manifest, "2026-12-29", source.replace('updated: "2026-08-13"', 'updated: "2027-01-01"')));
  assert.throws(() => baseline(manifest, "2026-12-29", source.replace('updated: "2026-08-13"', 'updated: "2026-02-30"')));
  assert.throws(() => baseline(manifest, "2026-12-29", source.replace('slug: "texas-mortgage-foreclosure-notice-law"', 'slug: "wrong-slug"')));
});

test("a complete bound receipt clears only its own guide until the source or deadline changes", () => {
  const f = reviewedFixture("2026-12-29");
  const q = run(f, "2027-01-18");
  assert.equal(q[0].due, false);
  assert.equal(q[1].due, true);
  assert.equal(run(f, "2027-01-18", source + "\n")[0].due, true);
  assert.match(run(f, "2027-01-18", source + "\n")[0].reasons.join(" "), /current source blob/);
});

test("the current source-bound receipt expires at 90 days, not 89", () => {
  const f = reviewedFixture("2026-12-29", [], gitBlob(source), 1);
  const before = new Date(day("2026-12-29").getTime() + 89 * 86400000).toISOString().slice(0, 10);
  const deadline = new Date(day("2026-12-29").getTime() + 90 * 86400000).toISOString().slice(0, 10);
  assert.equal(run(f, before)[1].due, false);
  const nowDue = run(f, deadline)[1];
  assert.equal(nowDue.ageDays, 90);
  assert.match(nowDue.reasons.join(" "), /90-day/);
});

test("existing monthly cadence queues both transitions before date and checks applicability after", () => {
  const march = reviewedFixture("2027-01-20");
  assert.equal(run(march, "2027-01-24")[0].due, false);
  assert.match(run(march, "2027-02-20")[0].reasons.join(" "), /Upcoming review before 2027-03-01/);
  assert.match(run(march, "2027-03-01")[0].reasons.join(" "), /on or after 2027-03-01/);
  assert.equal(run(reviewedFixture("2027-03-20", ["reg-x-effective"]), "2027-03-20")[0].due, false);
  const december = reviewedFixture("2027-10-20", ["reg-x-effective"]);
  assert.match(run(december, "2027-11-20")[0].reasons.join(" "), /Upcoming review before 2027-12-13/);
  assert.match(run(december, "2027-12-13")[0].reasons.join(" "), /on or after 2027-12-13/);
  assert.equal(run(reviewedFixture("2027-12-20", ["reg-x-effective", "reg-x-mandatory"]), "2027-12-20")[0].due, false);
});

test("premature, incomplete, future and unsupported receipts cannot clear work", () => {
  assert.throws(() => run(reviewedFixture("2027-02-20", ["reg-x-effective"]), "2027-02-21"), /Premature/);
  assert.throws(() => run(reviewedFixture("2027-01-20"), "2026-12-29"), /Invalid receipt/);
  const mutations = [
    (r) => { r.claims.pop(); },
    (r) => { r.claims[0].evidence = ""; },
    (r) => { r.claims[0].sourceUrls = ["https://example.com/"]; },
    (r) => { r.slug = "another-guide"; },
    (r) => { r.sourceBlob = "0"; },
    (r) => { r.effectiveEvents.push({ ...r.effectiveEvents[0] }); },
    (r) => { r.effectiveEvents[0].sourceUrls = [manifest.rows[0].sources[0]]; },
  ];
  for (const mutate of mutations) {
    const f = reviewedFixture("2027-03-20", ["reg-x-effective"]);
    mutate(f.receipt);
    assert.throws(() => run(f, "2027-03-21"));
  }
});

test("action queue uses separate stable month marker and gives exact source/claim tasks", () => {
  const now = day("2026-12-29");
  const report = renderSupportingMortgageReview(baseline(), now);
  assert.equal(report.monthKey, "2026-12");
  assert.equal(report.dueCount, 26);
  assert.ok(report.markdown.includes("<!-- law-supporting-mortgage-review:2026-12 -->"));
  assert.ok(!report.markdown.includes("<!-- law-review:"));
  assert.ok(report.markdown.includes("#2938 action owner"));
  assert.ok(report.markdown.includes("Never fill the receipt from a timestamp alone"));
  for (const row of manifest.rows) {
    assert.ok(report.markdown.includes(row.path));
    for (const claim of row.claims) assert.ok(report.markdown.includes(claim.id));
    for (const url of row.sources) assert.ok(report.markdown.includes(url));
  }
  const none = renderSupportingMortgageReview([], now);
  assert.equal(none.dueCount, 0);
});

test("existing workflow runs the supplemental queue and tests without new cron or source fetch", () => {
  const workflow = readFileSync(new URL("../../.github/workflows/review-texas-law-authority.yml", import.meta.url), "utf8");
  assert.equal((workflow.match(/cron:/g) || []).length, 2);
  assert.equal((workflow.match(/test-review-supporting-mortgage-guides\.mjs/g) || []).length, 2);
  assert.ok(workflow.includes("node scripts/laws/review-supporting-mortgage-guides.mjs"));
  assert.ok(workflow.includes('steps.supporting.outputs.due_count != \'0\''));
  assert.ok(workflow.includes('marker="law-supporting-mortgage-review:'));
  assert.ok(workflow.includes('marker="law-review:'));
  assert.ok(workflow.includes('gh issue comment 2938 --body-file /tmp/texas-law-supporting-mortgage-review.md'));
  assert.ok(workflow.includes('node scripts/laws/check-authority-source-links.mjs'));
  assert.ok(workflow.includes('gh issue comment 2938 --body-file /tmp/texas-law-review.md'));
});


test("repossession and sale scope cannot be replaced or prematurely retired", () => {
  const ids = ["texas-vehicle-repossession-law","texas-repossession-sale-deficiency-law"];
  const q = baseline();
  for (const id of ids) {
    const row = q.find((x) => x.slug === id);
    assert.equal(row.sourceFile, "src/data/laws-consumer-batch15-repossession.ts");
    assert.equal(row.reviewReceipt, null);
    assert.ok(row.due);
    const bad = clone(manifest);
    bad.rows.find((x) => x.slug === id).sourceFile = "src/data/laws-consumer-batch15-credit-services.ts";
    assert.throws(() => validateOwners(bad));
  }
});

test("debt and garnishment guide source ownership is exact", () => {
  for (const id of ["texas-time-barred-debt-law", "texas-wage-garnishment-law"]) {
    const row = baseline().find((x) => x.slug === id);
    assert.equal(row.sourceFile, "src/data/laws-consumer-batch15-debt.ts");
    assert.equal(row.reviewReceipt, null);
    assert.ok(row.due);
    const bad = clone(manifest);
    bad.rows.find((x) => x.slug === id).sourceFile = "src/data/laws-consumer-batch15-credit-services.ts";
    assert.throws(() => validateOwners(bad));
  }
});

test("judgment exemption and homestead owner scope cannot be substituted", () => {
  for (const slug of ["texas-judgment-exempt-property-law","texas-judgment-lien-homestead-law"]) {
    const row = baseline().find((x) => x.slug === slug);
    assert.equal(row.sourceFile, "src/data/laws-consumer-batch15-exemptions.ts");
    assert.equal(row.reviewReceipt, null);
    assert.ok(row.due);
    const bad = clone(manifest);
    bad.rows.find((x) => x.slug === slug).sourceFile = "src/data/laws-consumer-batch15-debt.ts";
    assert.throws(() => validateOwners(bad));
  }
});

test("LLC formation and agent ownership are exact", () => {
  for (const slug of ["texas-llc-formation-law","texas-registered-agent-law"]) {
    const row = baseline().find((x) => x.slug === slug);
    assert.equal(row.sourceFile, "src/data/laws-business-batch16.ts");
    assert.equal(row.reviewReceipt, null);
    assert.ok(row.due);
    const bad = clone(manifest);
    bad.rows.find((x) => x.slug === slug).sourceFile = "src/data/laws-consumer-batch15-debt.ts";
    assert.throws(() => validateOwners(bad));
  }
});

test("Name availability and DBA ownership and exact official USPTO host are enforced",()=>{
  for(const slug of ["texas-business-name-availability-law","texas-assumed-name-dba-law"]){
    const row=baseline().find(x=>x.slug===slug);assert.equal(row.sourceFile,"src/data/laws-business-batch16.ts");assert.equal(row.reviewReceipt,null);assert.ok(row.due);
    for(const mutate of [x=>{x.sourceFile="src/data/laws-consumer-batch15-debt.ts";},x=>{x.claims.pop();},x=>{x.sources.push("https://www.uspto.gov.evil.test/path");}]){
      const bad=clone(manifest);mutate(bad.rows.find(x=>x.slug===slug));assert.throws(()=>validateOwners(bad));
    }
  }
});

test("LLC management and ownership guide identities and exact source hosts are enforced",()=>{
  for(const slug of ["texas-llc-management-company-agreement-law","texas-business-ownership-change-law"]){
    const row=baseline().find(x=>x.slug===slug);assert.equal(row.sourceFile,"src/data/laws-business-batch16.ts");assert.equal(row.reviewReceipt,null);assert.ok(row.due);
    for(const mutate of [x=>{x.sourceFile="src/data/laws-consumer-batch15-debt.ts";},x=>{x.claims.pop();},x=>{x.sources.push("https://ssb.texas.gov.evil.test/path");},x=>{x.sources.push("https://comptroller.texas.gov.evil.test/path");}]){
      const bad=clone(manifest);mutate(bad.rows.find(x=>x.slug===slug));assert.throws(()=>validateOwners(bad));
    }
  }
});

test("Sales permit and franchise tax ownership, claims and official hosts are enforced",()=>{
  for(const slug of ["texas-sales-tax-permit-law","texas-franchise-tax-filing-law"]){
    const row=baseline().find(x=>x.slug===slug);assert.equal(row.sourceFile,"src/data/laws-business-batch16.ts");assert.equal(row.reviewReceipt,null);assert.ok(row.due);
    for(const mutate of [x=>{x.sourceFile="src/data/laws-consumer-batch15-debt.ts";},x=>{x.claims.pop();},x=>{x.sources.push("https://comptroller.texas.gov.evil.test/path");},x=>{x.sources.push(x.sources[0]);}]){
      const bad=clone(manifest);mutate(bad.rows.find(x=>x.slug===slug));assert.throws(()=>validateOwners(bad));
    }
  }
});

test("PIR and termination ownership, claims and official hosts are enforced",()=>{
  for(const slug of ["texas-public-information-report-law","texas-business-termination-law"]){
    const row=baseline().find(x=>x.slug===slug);assert.equal(row.sourceFile,"src/data/laws-business-batch16.ts");assert.equal(row.reviewReceipt,null);assert.ok(row.due);
    for(const mutate of [x=>{x.sourceFile="src/data/laws-consumer-batch15-debt.ts";},x=>{x.claims.pop();},x=>{x.sources.push("https://www.sos.texas.gov.evil.test/path");},x=>{x.sources.push(x.sources[0]);}]){
      const bad=clone(manifest);mutate(bad.rows.find(x=>x.slug===slug));assert.throws(()=>validateOwners(bad));
    }
  }
});

test("Attendance and homeschooling exact education source owners and official TEA hosts",()=>{
  for(const slug of ["texas-compulsory-school-attendance-law","texas-homeschool-law"]){
    const row=baseline().find(x=>x.slug===slug);assert.equal(row.sourceFile,"src/data/laws-education-batch17.ts");assert.equal(row.reviewReceipt,null);assert.ok(row.due);
    for(const mutate of [x=>{x.sourceFile="src/data/laws-business-batch16.ts";},x=>{x.claims.pop();},x=>{x.sources.push("https://tea.texas.gov.evil.test/path");},x=>{x.sources.push("https://tea2.tea.texas.gov.evil.test/path");},x=>{x.sources.push(x.sources[0]);}]){
      const bad=clone(manifest);mutate(bad.rows.find(x=>x.slug===slug));assert.throws(()=>validateOwners(bad));
    }
  }
});

test("Enrollment and record access exact education owners, claims and federal privacy host",()=>{
  for(const slug of ["texas-public-school-enrollment-residency-law","texas-parent-access-student-records-law"]){
    const row=baseline().find(x=>x.slug===slug);assert.equal(row.sourceFile,"src/data/laws-education-batch17.ts");assert.equal(row.reviewReceipt,null);assert.ok(row.due);
    for(const mutate of [x=>{x.sourceFile="src/data/laws-business-batch16.ts";},x=>{x.claims.pop();},x=>{x.sources.push("https://studentprivacy.ed.gov.evil.test/path");},x=>{x.sources.push("https://tea.texas.gov.evil.test/path");},x=>{x.sources.push(x.sources[0]);}]){
      const bad=clone(manifest);mutate(bad.rows.find(x=>x.slug===slug));assert.throws(()=>validateOwners(bad));
    }
  }
});

test("Instructional material and parental rights exact education owners, claims and official sources",()=>{
  for(const slug of ["texas-parent-access-instructional-materials-law","texas-public-school-parental-rights-law"]){
    const row=baseline().find(x=>x.slug===slug);assert.equal(row.sourceFile,"src/data/laws-education-batch17.ts");assert.equal(row.reviewReceipt,null);assert.ok(row.due);
    for(const mutate of [x=>{x.sourceFile="src/data/laws-business-batch16.ts";},x=>{x.claims.pop();},x=>{x.sources.push("https://capitol.texas.gov.evil.test/path");},x=>{x.sources.push("https://tea.texas.gov.evil.test/path");},x=>{x.sources.push(x.sources[0]);}]){
      const bad=clone(manifest);mutate(bad.rows.find(x=>x.slug===slug));assert.throws(()=>validateOwners(bad));
    }
  }
});
