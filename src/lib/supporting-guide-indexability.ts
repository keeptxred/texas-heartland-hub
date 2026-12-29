import type { CornerstoneGuide } from "@/data/cornerstone-guides";
import { isLawGuideIndexable } from "@/lib/law-guides";

export const MIN_SUPPORTING_GUIDE_WORDS = 1200;
export const MIN_SUPPORTING_GUIDE_FAQS = 3;
export const MIN_SUPPORTING_GUIDE_SOURCES = 2;

// Source-development candidates remain outside the discovery/index set until
// independently accepted, even when their words exceed the minimum threshold.
const EDITORIALLY_STAGED_SUPPORTING_GUIDES = new Set([
  "texas-mortgage-foreclosure-notice-law",
  "texas-foreclosure-deficiency-law",
  "texas-credit-repair-organization-law",
  "texas-payday-title-loan-law",
  "texas-vehicle-repossession-law",
  "texas-repossession-sale-deficiency-law",
  "texas-time-barred-debt-law",
  "texas-wage-garnishment-law",
  "texas-judgment-exempt-property-law",
  "texas-judgment-lien-homestead-law",
  "texas-llc-formation-law",
  "texas-registered-agent-law",
  "texas-business-name-availability-law",
  "texas-assumed-name-dba-law",
  "texas-llc-management-company-agreement-law",
  "texas-business-ownership-change-law",
  "texas-sales-tax-permit-law",
  "texas-franchise-tax-filing-law",
  "texas-public-information-report-law",
  "texas-business-termination-law",
  "texas-compulsory-school-attendance-law",
  "texas-homeschool-law",
  "texas-public-school-enrollment-residency-law",
  "texas-parent-access-student-records-law",
  "texas-parent-access-instructional-materials-law",
  "texas-public-school-parental-rights-law",
]);

export function isSupportingGuideEditoriallyStaged(slug: string): boolean {
  return EDITORIALLY_STAGED_SUPPORTING_GUIDES.has(slug);
}

export function supportingGuideWordCount(guide: CornerstoneGuide): number {
  return [
    guide.title,
    guide.dek,
    ...guide.keyTakeaways,
    ...guide.intro,
    ...guide.sections.flatMap((section) => [
      section.heading,
      ...(section.paragraphs ?? []),
      ...(section.bullets ?? []),
    ]),
    ...guide.faq.flatMap((item) => [item.q, item.a]),
  ]
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function isSupportingGuideIndexable(
  guide: CornerstoneGuide | null | undefined,
): guide is CornerstoneGuide {
  if (!guide) return false;
  return (
    !isSupportingGuideEditoriallyStaged(guide.slug) &&
    isLawGuideIndexable(guide.slug) &&
    supportingGuideWordCount(guide) >= MIN_SUPPORTING_GUIDE_WORDS &&
    guide.faq.length >= MIN_SUPPORTING_GUIDE_FAQS &&
    guide.sources.length >= MIN_SUPPORTING_GUIDE_SOURCES &&
    guide.keyTakeaways.length > 0 &&
    guide.sections.length > 0
  );
}
