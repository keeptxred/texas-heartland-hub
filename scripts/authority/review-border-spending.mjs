// Scheduled review only: does not update editorial dates or publish unsupported facts.
import { mkdir, writeFile } from "node:fs/promises";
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
  "https://lrl.texas.gov/currentissues/clips/resultsLinkclip.cfm?clipID=449789",
  "https://www.lbb.texas.gov/Public_Safety_Criminal_Justice.aspx",
  "https://www.cbp.gov/newsroom/stats/southwest-land-border-encounters",
  "https://capitol.texas.gov/tlodocs/89R/billtext/html/SB00008F.htm",
  "https://comptroller.texas.gov/economy/development/grants/sb8/awards.php",
  "https://usafacts.org/answers/how-many-migrant-encounters-are-there-along-the-us-mexico-border/country/united-states/",
  "https://gov.texas.gov/news",
  "https://comptroller.texas.gov/about/media-center/news/",
  "https://web.tfc.texas.gov/government/programs-construction-projects/texas-border-wall-construction-status",
];
const results = await Promise.all(sources.map(async url => {
  try {
    const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000), headers: { "user-agent": "KTR-Reference-Source-Review/1.0" } });
    const body = await response.text();
    return { url, status: response.status, available: response.ok && body.trim().length > 100 && !/just a moment|access denied|attention required/i.test(body.slice(0,1000)) };
  } catch (error) { return { url, available: false, error: String(error) }; }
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
  ...results.map(result => "- " + result.url + ": " + (result.available ? "reachable" : "manual check needed") + (result.status ? " (HTTP " + result.status + ")" : "")),
].join("\n");
await mkdir("artifacts", { recursive: true });
await writeFile("artifacts/border-spending-review.md", summary + "\n");
await writeFile("artifacts/border-spending-review.json", JSON.stringify({ checkedAt: now.toISOString(), reviewed: BORDER_SECURITY_SOURCE_REVIEWED_AT, dueAt: due.toISOString(), policyReviewed: BORDER_SECURITY_POLICY_REVIEWED_AT, policyDueAt: policyDue.toISOString(), overdue, results }, null, 2) + "\n");
if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, summary + "\n", { flag: "a" });
if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT, "actionable=" + (overdue || results.some(r => !r.available)) + "\n", { flag: "a" });
console.log(summary);
