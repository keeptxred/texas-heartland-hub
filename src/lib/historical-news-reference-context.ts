import { validArticleDate } from "./article-visible-dates";

type ReferenceContext = { heading: string; paragraphs: string[]; updated?: string; keyTakeawayCorrection?: { from: string; to: string } };
const CONTEXT: Record<string, ReferenceContext> = {
  "live-2026-07-07-governor-abbott-orders-prompt-investigation-into-birth-tourism-package-wf40tc": {
    heading: "Trace the regulatory process and the July 29 follow-up",
    updated: "2026-12-22",
    paragraphs: [
      "The state's July announcements describe a directive, a referral and an executive order. To evaluate subsequent official action, identify which body has jurisdiction, and distinguish complaint intake, agency investigation, enforcement proceedings and final decisions. Our [HHSC authority and records guide](/texas-government/agencies/health-human-services-commission) and [attorney general powers guide](/news/texas-attorney-general-powers) explain the different responsibilities.",
      "Where disclosable, request the particular records held by the relevant agency. The [Texas public information guide](/news/texas-open-meetings-public-info) explains the process. These reference links do not claim a subsequent finding or establish wrongdoing.",
      "In a [July 29, 2026 announcement](https://www.texasattorneygeneral.gov/news/releases/attorney-general-ken-paxton-investigates-south-texas-hospitals-part-wide-sweeping-investigation), the attorney general said his office was investigating two South Texas hospitals, naming Mission Regional Medical Center and Knapp Medical Center. This is the attorney general’s own notice of an investigation, not independent confirmation of the alleged conduct. Compare the July 14 governor’s announcement, which reported an agency referral, with the July 29 notice, which reported investigative activity by the receiving office. Neither document is a final administrative order or a court judgment.",
      "For a reliable status check, record the named institution, issuing office, document date and proceeding type separately. A referral and an investigation can concern the same underlying allegations; counting them as two findings would overstate the evidence. Look for a separately dated disposition, if one is publicly available, before reporting a penalty, charge or closure. The July records summarized here do not establish a later outcome."
    ]
  },
  "live-2026-07-02-governor-abbott-selects-don-huffines-to-serve-as-new-texas-comptroller-whlu3f": {
    heading: "Follow the office's official fiscal records",
    // Recorded substantive source and factual review, not a regenerated publication date.
    updated: "2026-12-20",
    paragraphs: [
      "The July appointment and August swearing-in are distinct from an election and a new term. Article IV, Sections 2, 12 and 23 of the [Texas Constitution](https://tcss.legis.texas.gov/resources/CN/htm/CN.4.htm) establish statewide election of the comptroller for a four-year term and authorize the governor to fill vacancies, subject to the applicable appointment rules. Under [Government Code Section 601.003](https://tcss.legis.texas.gov/resources/GV/htm/GV.601.htm), the regular elected term following the November 2026 election begins January 1, 2027, with qualification and assumption of duties on or as soon as practicable after that date. The July appointment announcement alone therefore does not establish a new elected term.",
      "The agency's [July 8, 2026 local sales tax allocation release](https://comptroller.texas.gov/about/media-center/news/20260708-acting-comptroller-kelly-hancock-distributes-12-billion-in-monthly-sales-tax-revenue-to-local-governments-1783529054575) still identified Kelly Hancock as acting comptroller, six calendar days after the appointment announcement. That contemporaneous operational record helps distinguish the announcement from the August 1 swearing-in, without inferring an exact end date for Hancock's service.",
      "The [comptroller office guide](/texas-government/comptroller) links current officeholder information, official revenue estimates and property-tax records. To examine the fiscal consequences of a proposed bill, consult the [fiscal note guide](/texas-government/reference/texas-bill-fiscal-notes).",
      "A proposed tax change, an enacted law, a revenue forecast and actual collections are separate records. These links provide continuing reference context without representing a historical appointment as breaking news."
    ]
  },
  "live-2026-06-28-governor-abbott-announces-axiom-space-redomiciles-in-texas-gcfyg": {
    heading: "Distinguish corporate filings from economic outcomes",
    updated: "2026-12-20",
    keyTakeawayCorrection: {
      from: "Axiom Space changed its legal domicile from Delaware to Texas on June 23, 2026.",
      to: "Axiom Space and the governor publicly announced the Delaware-to-Texas legal-domicile change on June 23, 2026.",
    },
    paragraphs: [
      "The [Texas secretary of state guide](/texas-government/secretary-of-state) explains the role of official business filings. A corporate domicile filing can establish a change in legal jurisdiction but does not itself verify added jobs, investment or a new operational location. The June 23, 2026 releases document the public announcement of the change; neither cited announcement provides the filed instrument or separately establishes its legal effective date. Do not treat the announcement date as an independently verified filing date.",
      "The Texas Space Commission's [May 22, 2025 board decision](https://space.texas.gov/upload/file/TSC-press-release-BOD-meeting-22May25.pdf#page=1) lists Axiom Space of Houston for an award of up to $5.5 million. Its [September 9, 2025 notice to the Legislative Budget Board](https://space.texas.gov/upload/file/Axiom-LBB-Grant-Award-Notice-Sept2025.pdf#page=1) records a grant agreement executed by both parties that day for orbital data centers. The agency's [award description](https://space.texas.gov/news/release/texas-space-commission-awards-grant-to-axiom-space-inc) explains that eligible project costs are reimbursable and lists a November 30, 2027 termination date. The board approval and executed agreement predate the June 23, 2026 domicile announcement. These records establish the authorized maximum and purpose, not the amount actually paid, new jobs, or whether the grant caused the domicile change.",
      "Separate company financing announcements should also be reconciled rather than added together. Axiom's [February 12, 2026 announcement](https://www.axiomspace.com/release/axiom-space-secures-350m-financing-to-accelerate-space-station-spacesuit-development) reported $350 million of financing including equity and debt. Its [June 4, 2026 final-close announcement](https://www.axiomspace.com/release/axiom-space-closes-oversubscribed-financing-at-525m) reports more than $525 million for that previously reported financing. Do not add the February figure to the final total or treat company financing as Texas public grant spending. Both financing announcements preceded the domicile announcement; neither establishes actual capital spending or a particular number of jobs in Texas.",
      "Use [Texas economic records and reporting](/texas-economy) to evaluate separately documented employment and investment claims. Preserve the June announcement as historical evidence rather than treating its publicity as a current economic measurement."
    ]
  }
};
export function historicalNewsReferenceContext(slug: string): ReferenceContext | undefined {
  return CONTEXT[slug];
}

/** The same narrowly recorded content update is used by both the article and its XML discovery projection.
 * Never replace a newer provider date, modify another kind, or fabricate an update for an unreviewed historical row.
 */
export function historicalNewsReferenceUpdatedAt<T extends string | null | undefined>(
  slug: string, kind: string, existing: T,
): T | string {
  const curated = kind === "news" ? validArticleDate(historicalNewsReferenceContext(slug)?.updated) : null;
  if (!curated) return existing;
  const previous = validArticleDate(existing);
  return !previous || Date.parse(curated) > Date.parse(previous) ? curated : existing;
}

/** Correct a single known historical takeaway without replacing unrelated/provider-updated text. */
export function historicalNewsReferenceTakeaways(slug: string, kind: string, existing: string[] | undefined): string[] | undefined {
  const correction = kind === "news" ? historicalNewsReferenceContext(slug)?.keyTakeawayCorrection : undefined;
  if (!correction || !existing?.includes(correction.from)) return existing;
  return existing.map((item) => item === correction.from ? correction.to : item);
}
