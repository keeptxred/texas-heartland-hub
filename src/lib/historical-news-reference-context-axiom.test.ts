import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { historicalNewsReferenceContext, historicalNewsReferenceTakeaways, historicalNewsReferenceUpdatedAt } from "./historical-news-reference-context";
import { formatArticleDate, visibleArticleDates } from "./article-visible-dates";

const slug = "live-2026-06-28-governor-abbott-announces-axiom-space-redomiciles-in-texas-gcfyg";
const oldTakeaway = "Axiom Space changed its legal domicile from Delaware to Texas on June 23, 2026.";
const newTakeaway = "Axiom Space and the governor publicly announced the Delaware-to-Texas legal-domicile change on June 23, 2026.";
const required = [
  "May 22, 2025 board decision",
  "up to $5.5 million",
  "September 9, 2025 notice to the Legislative Budget Board",
  "grant agreement executed by both parties that day",
  "eligible project costs are reimbursable",
  "November 30, 2027 termination date",
  "The board approval and executed agreement predate the June 23, 2026 domicile announcement",
  "not the amount actually paid, new jobs, or whether the grant caused the domicile change",
  "February 12, 2026 announcement",
  "$350 million of financing including equity and debt",
  "June 4, 2026 final-close announcement",
  "more than $525 million for that previously reported financing",
  "Do not add the February figure to the final total",
  "neither cited announcement provides the filed instrument or separately establishes its legal effective date",
  "Do not treat the announcement date as an independently verified filing date",
  "https://space.texas.gov/upload/file/TSC-press-release-BOD-meeting-22May25.pdf#page=1",
  "https://space.texas.gov/upload/file/Axiom-LBB-Grant-Award-Notice-Sept2025.pdf#page=1",
  "https://space.texas.gov/news/release/texas-space-commission-awards-grant-to-axiom-space-inc",
  "https://www.axiomspace.com/release/axiom-space-secures-350m-financing-to-accelerate-space-station-spacesuit-development",
  "https://www.axiomspace.com/release/axiom-space-closes-oversubscribed-financing-at-525m",
  "](/texas-government/secretary-of-state)",
  "](/texas-economy)",
];
const accepts = (candidate: string) => required.every(marker => candidate.includes(marker))
  && !/(?:received the full \$5\.5 million|raised \$875 million|the grant caused the move|the filing took effect on June 23|moved its operational headquarters to Texas)/i.test(candidate);

describe("row 25 verified Axiom historical financing and grant chronology", () => {
  it("preserves primary grant and company-financing distinctions and both internal readers' links", () => {
    const context = historicalNewsReferenceContext(slug)!;
    expect(context.heading).toBe("Distinguish corporate filings from economic outcomes");
    expect(context.paragraphs).toHaveLength(4);
    expect(context.updated).toBe("2026-12-20");
    const body = context.paragraphs.join(" ");
    expect(accepts(body)).toBe(true);
    for (const [old, replacement] of [
      ["May 22, 2025 board decision", "May 22, 2026 board decision"],
      ["up to $5.5 million", "$5.5 million paid"],
      ["September 9, 2025 notice", "September 9, 2026 notice"],
      ["grant agreement executed by both parties", "grant disbursement completed"],
      ["November 30, 2027", "November 30, 2026"],
      ["previously reported financing", "additional financing"],
      ["Do not add the February figure", "Add the February figure"],
      ["neither cited announcement provides the filed instrument", "the announcements confirm the exact effective date"],
      ["Axiom-LBB-Grant-Award-Notice-Sept2025.pdf", "unrelated-grant.pdf"],
    ]) {
      expect(body).toContain(old);
      expect(accepts(body.replace(old,replacement))).toBe(false);
    }
    for(const unsupported of ["received the full $5.5 million","raised $875 million","the grant caused the move","the filing took effect on June 23","moved its operational headquarters to Texas"]) {
      expect(accepts(body+" "+unsupported)).toBe(false);
    }
  });
  it("replaces only the exact unsupported filing-date takeaway and preserves the other two", () => {
    const other = ["Houston was already Axiom's operational headquarters; redomiciliation was not a first-time company relocation.","Axiom's private astronaut missions are distinct from its planned commercial station and from the corporate-law change."];
    const old = [oldTakeaway,...other];
    expect(historicalNewsReferenceTakeaways(slug,"news",old)).toEqual([newTakeaway,...other]);
    expect(old).toEqual([oldTakeaway,...other]);
    expect(historicalNewsReferenceTakeaways("unknown","news",old)).toBe(old);
    expect(historicalNewsReferenceTakeaways(slug,"evergreen",old)).toBe(old);
    expect(historicalNewsReferenceTakeaways(slug,"news",undefined)).toBeUndefined();
    const newer = [newTakeaway,...other];
    expect(historicalNewsReferenceTakeaways(slug,"news",newer)).toBe(newer);
    const route = readFileSync(new URL("../routes/news.$slug.tsx",import.meta.url),"utf8");
    expect(route).toContain("keyTakeaways: historicalNewsReferenceTakeaways(ever.slug, ever.kind, ever.body.keyTakeaways)");
  });
  it("projects only the recorded local review date without altering the original publication timestamp", () => {
    const oldDate = "2026-10-14T22:27:55.323Z";
    const published = "2026-06-28T16:00:00.000Z";
    const updated = historicalNewsReferenceUpdatedAt(slug,"news",oldDate);
    const visible = visibleArticleDates(published,updated);
    expect(visible).toEqual({publishedIso:published,updatedIso:"2026-12-20"});
    expect(formatArticleDate(visible.updatedIso!)).toBe("December 20, 2026");
    expect(historicalNewsReferenceUpdatedAt(slug,"news","2026-12-21T01:10:00Z")).toBe("2026-12-21T01:10:00Z");
    expect(historicalNewsReferenceUpdatedAt(slug,"evergreen",oldDate)).toBe(oldDate);
    expect(historicalNewsReferenceUpdatedAt("live-2026-07-07-governor-abbott-orders-prompt-investigation-into-birth-tourism-package-wf40tc","news",oldDate)).toBe("2026-12-22");
  });
});

describe("row 28 July HHSC and attorney general chronology", () => {
  const inquiry = "live-2026-07-07-governor-abbott-orders-prompt-investigation-into-birth-tourism-package-wf40tc";
  it("distinguishes the subsequent investigation announcement from adjudicated findings", () => {
    const context = historicalNewsReferenceContext(inquiry)!;
    const body = context.paragraphs.join(" ");
    const required = ["July 29, 2026 announcement", "https://www.texasattorneygeneral.gov/news/releases/attorney-general-ken-paxton-investigates-south-texas-hospitals-part-wide-sweeping-investigation", "Mission Regional Medical Center and Knapp Medical Center", "not independent confirmation of the alleged conduct", "agency referral", "receiving office", "Neither document is a final administrative order or a court judgment", "do not establish a later outcome"];
    const accepts = (value: string) => required.every(marker => value.includes(marker)) && !/established guilt|both hospitals were convicted/i.test(value);
    expect(accepts(body)).toBe(true);
    for (const marker of required) expect(accepts(body.replace(marker,"removed"))).toBe(false);
    expect(accepts(body+" both hospitals were convicted")).toBe(false);
    expect(context.updated).toBe("2026-12-22");
    expect(visibleArticleDates("2026-07-07T17:00:00.000Z", historicalNewsReferenceUpdatedAt(inquiry,"news","2026-10-14"))).toEqual({publishedIso:"2026-07-07T17:00:00.000Z",updatedIso:"2026-12-22"});
    expect(historicalNewsReferenceUpdatedAt(inquiry,"news","2026-12-23")).toBe("2026-12-23");
    expect(historicalNewsReferenceUpdatedAt(inquiry,"evergreen","2026-10-14")).toBe("2026-10-14");
  });
});
