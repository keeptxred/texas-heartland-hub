// Scheduled review only: does not update editorial dates or publish unsupported facts.
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { BORDER_SECURITY_SOURCE_REVIEWED_AT, BORDER_SECURITY_POLICY_REVIEWED_AT, BORDER_SECURITY_GAA_2026_27_URL, BORDER_SECURITY_REIMBURSEMENT_EVENTS } from "../../src/data/border-security-spending.ts";

const reviewed = Date.parse(BORDER_SECURITY_SOURCE_REVIEWED_AT);
if (!Number.isFinite(reviewed)) throw new Error("Border spending review date is invalid");
const now = new Date();
const due = new Date(reviewed + 30 * 86400000);
const policyDue = new Date(Date.parse(BORDER_SECURITY_POLICY_REVIEWED_AT) + 30 * 86400000);
if (!Number.isFinite(policyDue.getTime())) throw new Error("Border policy review date is invalid");
const overdue = now >= due || now >= policyDue;
const sources = [
  BORDER_SECURITY_GAA_2026_27_URL,
  ...BORDER_SECURITY_REIMBURSEMENT_EVENTS.filter(event => ["2026-09-21", "2026-12-04"].includes(event.date)).map(event => event.url),
  "https://www.tmcec.com/resources/sb4/",
  "https://www.ca5.uscourts.gov/Opinions/pub/24/24-50149-CV2.pdf",
  "https://clearinghouse-umich-production.s3.amazonaws.com/media/doc/170803.pdf#page=1",
  "https://www.lbb.texas.gov/Public_Safety_Criminal_Justice.aspx",
  "https://www.cbp.gov/newsroom/stats/southwest-land-border-encounters",
  "https://capitol.texas.gov/tlodocs/89R/billtext/html/SB00008F.htm",
  "https://comptroller.texas.gov/economy/development/grants/sb8/awards.php",
  "https://usafacts.org/answers/how-many-migrant-encounters-are-there-along-the-us-mexico-border/country/united-states/",
  "https://gov.texas.gov/news",
  "https://comptroller.texas.gov/about/media-center/news/",
  "https://web.tfc.texas.gov/government/programs-construction-projects/texas-border-wall-construction-status",
];
function sourceAvailability(url, response, body) {
  if (!response.ok) return { available: false, reason: "http_error" };
  if (body.trim().length <= 100) return { available: false, reason: "short_body" };
  if (/just a moment|access denied|attention required/i.test(body.slice(0,1000)))
    return { available: false, reason: "challenge_or_denial" };
  if (/\.pdf$/i.test(new URL(url).pathname) && !body.startsWith("%PDF-"))
    return { available: false, reason: "not_pdf" };
  return { available: true };
}
function transportReason(error) {
  if (error?.name === "TimeoutError" || error?.name === "AbortError") return "timeout_or_abort";
  return "transport_error";
}
if (process.argv.includes("--self-test")) {
  const pdf = sources.find(url => url.includes("170803.pdf#page=1"));
  assert.equal(sources.length, 14);
  assert.equal(new Set(sources).size, 14);
  assert.ok(pdf);
  assert.ok(!sources.some(url => url.includes("clipID=449789")));
  const html = "Official source record ".repeat(10);
  const payload = "%PDF-1.7\n" + "Court filed record ".repeat(10);
  assert.deepEqual(sourceAvailability(pdf, {ok:true}, payload), {available:true});
  assert.deepEqual(sourceAvailability(pdf, {ok:true}, html), {available:false,reason:"not_pdf"});
  assert.equal(sourceAvailability(pdf, {ok:false}, payload).reason,"http_error");
  assert.equal(sourceAvailability(pdf, {ok:true}, "tiny").reason,"short_body");
  assert.equal(sourceAvailability(pdf, {ok:true}, "Access Denied "+html).reason,"challenge_or_denial");
  assert.deepEqual(sourceAvailability("https://gov.texas.gov/news",{ok:true},html),{available:true});
  assert.equal(transportReason({name:"TimeoutError"}),"timeout_or_abort");
  assert.equal(transportReason({name:"AbortError"}),"timeout_or_abort");
  assert.equal(transportReason(new TypeError("fetch failed")),"transport_error");
  console.log("Border source health contract passed without fetching any source.");
  process.exit(0);
}
const results = await Promise.all(sources.map(async url => {
  try {
    const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000), headers: { "user-agent": "KTR-Reference-Source-Review/1.0" } });
    const body = await response.text();
    return { url, status: response.status, ...sourceAvailability(url, response, body) };
  } catch (error) { return { url, available: false, reason: transportReason(error) }; }
}));
const summary = [
  "## Texas border spending source review",
  "",
  "Pages: https://keeptxred.com/data/border-security and https://keeptxred.com/policy/border-security",
  "Editorial review: " + BORDER_SECURITY_SOURCE_REVIEWED_AT,
  "Next spending source review due: " + due.toISOString().slice(0,10),
  "Policy review: " + BORDER_SECURITY_POLICY_REVIEWED_AT + "; next due: " + policyDue.toISOString().slice(0,10),
  overdue ? "**Editorial review due.** Verify new DHS and DOJ status, treasury receipts, current agency expenditure reports, wall and local award records, SB 4 orders, SB 8 compliance and grant records, and comparable regional CBP outcomes before changing facts." : "Editorial review is within 30-day window.",
  "Source availability is not evidence of continued accuracy; no editorial date is advanced automatically.",
  ...results.map(result => "- " + result.url + ": " + (result.available ? "reachable" : "manual check needed") + (result.status ? " (HTTP " + result.status + ")" : "") + (result.reason ? " [" + result.reason + "]" : "")),
].join("\n");
await mkdir("artifacts", { recursive: true });
await writeFile("artifacts/border-spending-review.md", summary + "\n");
await writeFile("artifacts/border-spending-review.json", JSON.stringify({ checkedAt: now.toISOString(), reviewed: BORDER_SECURITY_SOURCE_REVIEWED_AT, dueAt: due.toISOString(), policyReviewed: BORDER_SECURITY_POLICY_REVIEWED_AT, policyDueAt: policyDue.toISOString(), overdue, results }, null, 2) + "\n");
if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, summary + "\n", { flag: "a" });
if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT, "actionable=" + (overdue || results.some(r => !r.available)) + "\n", { flag: "a" });
console.log(summary);
