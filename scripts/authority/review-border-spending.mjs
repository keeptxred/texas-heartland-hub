// Scheduled review only: does not update editorial dates or publish unsupported facts.
import { mkdir, writeFile } from "node:fs/promises";
import { BORDER_SECURITY_DATA_REVIEWED_AT, BORDER_SECURITY_GAA_2026_27_URL, BORDER_SECURITY_REIMBURSEMENT_EVENTS } from "../../src/data/border-security-spending.ts";

const reviewed = Date.parse(BORDER_SECURITY_DATA_REVIEWED_AT);
if (!Number.isFinite(reviewed)) throw new Error("Border spending review date is invalid");
const now = new Date();
const due = new Date(reviewed + 30 * 86400000);
const overdue = now >= due;
const sources = [
  BORDER_SECURITY_GAA_2026_27_URL,
  ...BORDER_SECURITY_REIMBURSEMENT_EVENTS.filter(event => event.date === "2026-09-21").map(event => event.url),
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
  "Page: https://keeptxred.com/data/border-security",
  "Editorial review: " + BORDER_SECURITY_DATA_REVIEWED_AT,
  "Next source review due: " + due.toISOString().slice(0,10),
  overdue ? "**Editorial review due.** Verify new DHS and DOJ status, treasury receipts, current agency expenditure reports, wall and local award records before changing facts." : "Editorial review is within 30-day window.",
  "Source availability is not evidence of continued accuracy; no editorial date is advanced automatically.",
  ...results.map(result => "- " + result.url + ": " + (result.available ? "reachable" : "manual check needed") + (result.status ? " (HTTP " + result.status + ")" : "")),
].join("\n");
await mkdir("artifacts", { recursive: true });
await writeFile("artifacts/border-spending-review.md", summary + "\n");
await writeFile("artifacts/border-spending-review.json", JSON.stringify({ checkedAt: now.toISOString(), reviewed: BORDER_SECURITY_DATA_REVIEWED_AT, dueAt: due.toISOString(), overdue, results }, null, 2) + "\n");
if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, summary + "\n", { flag: "a" });
if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT, "actionable=" + (overdue || results.some(r => !r.available)) + "\n", { flag: "a" });
console.log(summary);
