/** Intentional metadata for an exact reviewed proposal, not a global title rewrite.
 * Fall back when editorial identity or reviewed proposal language changes. */
export function reviewedNewsMetadata(article: { slug: string; title: string; dek: string }): { title: string; description: string } | null {
  if (article.slug !== "2026-12-11-texas-senate-bill-503-proposes-new-requirements-for-medical-board-complaints"
    || article.title !== "Texas Senate Bill 503 proposes new requirements for medical board complaints"
    || article.dek !== "Filed by Senator Hall on December 9, 2026, SB 503 would require certain third-party complaints to include a sworn affidavit and require qualifying complainant names to be redacted from copies sent to physicians.") return null;
  return {
    title: "Texas SB 503: Medical Board Complaint Proposal",
    description: "SB 503 proposes affidavit requirements for certain third-party Texas Medical Board complaints and mandatory redaction in qualifying physician copies.",
  };
}
