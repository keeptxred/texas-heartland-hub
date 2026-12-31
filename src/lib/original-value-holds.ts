/** Exact confirmed original-value failures only. A held URL retains its public
 * reader and all previous canonical, retirement and eligibility rules. A recovered
 * disposition needs a separate signed live rescan of repaired source and all
 * underlying promotion conditions; never use a similarity score as a hold. */
export type OriginalValueRecord = { path: string; state: 'hold' | 'recovered'; observedAt: string; sourceRevision: string; observedHtmlSha256: string; reason: string; preservedValue: string; repair: string; recovery?: { signedSourceRevision: string; ordinaryRunId: number; activeWorkerVersion: string; reviewedAt: string; bothOriginHtmlSha256: [string,string]; originalReaderTask: string; primaryEvidence: string[]; fiveAuthorityGates: [true,true,true,true,true]; underlyingEligibility: true } };
export const ORIGINAL_VALUE_DISPOSITIONS: readonly OriginalValueRecord[] = [
  {
    "path": "/shop/6a7729579c124578e70819ed",
    "state": "hold",
    "observedAt": "2026-12-30",
    "sourceRevision": "bea059a391baea7e359ed533d9a0c348ba64f5da",
    "observedHtmlSha256": "b1b2aafab64ef0273b9f8d946079707eec9de38a1c59638c89ae9153d0ade438",
    "reason": "Generic repeated sticker persuasion with no differentiated buying decision, unsupported water-bottle suitability and advertised transparent backing not enabled; exact visible source ends mid-field at 'statement T'.",
    "preservedValue": "Original distinct sticker artwork, enabled purchasing options and checkout remain available.",
    "repair": "Replace exact truncated source with original decision guidance and current source limitations; independently verify rendered copy, source match, contextual comparison, accessibility/SEO and eligibility before restoring."
  },
  {
    "path": "/shop/6a77289532d12112860f3a75",
    "state": "hold",
    "observedAt": "2026-12-30",
    "sourceRevision": "bea059a391baea7e359ed533d9a0c348ba64f5da",
    "observedHtmlSha256": "6866670cf64ceda28e7123f57901656ab8bc6541f03bf35c884e7b754eff7148",
    "reason": "Generic repeated sticker persuasion with no distinct decision guidance; unsupported water-bottle/window suggestions and transparent backing not enabled; visible specifications terminate mid-word at 'strong perm'.",
    "preservedValue": "Original distinct sticker artwork, enabled purchasing options and checkout remain available.",
    "repair": "Replace exact truncated source with original decision guidance and current source limitations; independently verify rendered copy, source match, contextual comparison, accessibility/SEO and eligibility before restoring."
  },
  {
    "path": "/shop/6a772a363a11d8b5280612e0",
    "state": "hold",
    "observedAt": "2026-12-30",
    "sourceRevision": "bea059a391baea7e359ed533d9a0c348ba64f5da",
    "observedHtmlSha256": "80ec8e19627c16c42511010d3e6de2d105b431e88d1fdc0009f237f25bddd435",
    "reason": "Generic repeated material/printing claims with no distinct purchasing guidance; indoor-use text simultaneously suggests windows without verified exterior restrictions; source terminates mid-field at 'transparent PNG a'.",
    "preservedValue": "Original distinct sticker artwork, enabled purchasing options and checkout remain available.",
    "repair": "Replace exact truncated source with original decision guidance and current source limitations; independently verify rendered copy, source match, contextual comparison, accessibility/SEO and eligibility before restoring."
  },
  {
    "path": "/shop/6a772a079c124578e7081a6b",
    "state": "hold",
    "observedAt": "2026-12-30",
    "sourceRevision": "bea059a391baea7e359ed533d9a0c348ba64f5da",
    "observedHtmlSha256": "aa8ca208f095d2a0f8a446ec66d2bea2ae58b1018f240e5ac21aff5b79cfe707",
    "reason": "Generic repeated sticker marketing with no distinctive placement/selection guidance; unsupported tumbler suitability and transparent backing not enabled; source terminates mid-word at 'bubble-'.",
    "preservedValue": "Original distinct sticker artwork, enabled purchasing options and checkout remain available.",
    "repair": "Replace exact truncated source with original decision guidance and current source limitations; independently verify rendered copy, source match, contextual comparison, accessibility/SEO and eligibility before restoring."
  },
  {
    "path": "/shop/6a772a29b6791b0a710d9826",
    "state": "hold",
    "observedAt": "2026-12-30",
    "sourceRevision": "bea059a391baea7e359ed533d9a0c348ba64f5da",
    "observedHtmlSha256": "82c7bc17b22e2169600ed7fb632dfb869bfc43eb6d2ebcd3d5518f36081d0e55",
    "reason": "Generic repeated sticker marketing with no distinct buyer decision guidance; unsupported moisture/window placement and transparent backing not enabled; source terminates mid-word at 'avail'.",
    "preservedValue": "Original distinct sticker artwork, enabled purchasing options and checkout remain available.",
    "repair": "Replace exact truncated source with original decision guidance and current source limitations; independently verify rendered copy, source match, contextual comparison, accessibility/SEO and eligibility before restoring."
  },
  {
    "path": "/shop/6a7729e34c9ec38c7d0f6f86",
    "state": "hold",
    "observedAt": "2026-12-30",
    "sourceRevision": "bea059a391baea7e359ed533d9a0c348ba64f5da",
    "observedHtmlSha256": "c0ddedb7909d146c04ae7428174ef6d0cf38599165471953acd930d8652ada13",
    "reason": "Generic repeated sticker marketing with no distinct buyer selection guidance; unsupported water-resistant case/window suggestions and transparent backing not enabled; incomplete feature list terminates at 'bubble-free'.",
    "preservedValue": "Original distinct sticker artwork, enabled purchasing options and checkout remain available.",
    "repair": "Replace exact truncated source with original decision guidance and current source limitations; independently verify rendered copy, source match, contextual comparison, accessibility/SEO and eligibility before restoring."
  },
  {
    "path": "/texas-legislature/committees",
    "state": "hold",
    "observedAt": "2026-12-30",
    "sourceRevision": "bea059a391baea7e359ed533d9a0c348ba64f5da",
    "observedHtmlSha256": "acb1aecf48c83204b490baa35ce2fc16a04f0443de0d26f77f5d6c7e16117983",
    "reason": "Actual 200 self-canonical reader produced 134 committee links to 43 unique destinations; 91 repetitions and four misleading cross-chamber shared slug destinations. Official synchronization identity includes legislature/session/chamber/slug, but detail route selects a single record by slug. Directory provides virtually no useful session or hearing research aid beyond the repeated menu.",
    "preservedValue": "Public directory, all existing committee detail profiles, legislative hub and official-source links remain crawlable and readable.",
    "repair": "Group records by chamber and committee, retain session counts and selected profile context, suppress misleading shared local links with official chamber handoffs, and add primary-source hearing-to-action comparison. Restore only after protected signed native and live five-gate regrade."
  }
];
export function validOriginalValueRecovery(row: OriginalValueRecord): boolean {
  const r = row.recovery;
  return row.state === "recovered" && Boolean(r &&
    /^[0-9a-f]{40}$/.test(r.signedSourceRevision) && r.signedSourceRevision !== row.sourceRevision &&
    Number.isSafeInteger(r.ordinaryRunId) && r.ordinaryRunId > 0 &&
    /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(r.activeWorkerVersion) &&
    r.reviewedAt >= row.observedAt && /^\d{4}-\d{2}-\d{2}$/.test(r.reviewedAt) &&
    Array.isArray(r.bothOriginHtmlSha256) && r.bothOriginHtmlSha256.length === 2 &&
    r.bothOriginHtmlSha256.every(v => /^[0-9a-f]{64}$/.test(v) && v !== row.observedHtmlSha256) &&
    typeof r.originalReaderTask === "string" && r.originalReaderTask.trim().length > 0 &&
    Array.isArray(r.primaryEvidence) && r.primaryEvidence.length > 0 &&
    r.primaryEvidence.every(v => /^https:\/\//.test(v)) &&
    Array.isArray(r.fiveAuthorityGates) && r.fiveAuthorityGates.length === 5 && r.fiveAuthorityGates.every(v => v === true) &&
    r.underlyingEligibility === true);
}
/** A malformed or incomplete recovery still holds. Retain every old disposition. */
export const ORIGINAL_VALUE_HOLDS = ORIGINAL_VALUE_DISPOSITIONS.filter(row => !validOriginalValueRecovery(row));
const heldPaths: ReadonlySet<string> = new Set(ORIGINAL_VALUE_HOLDS.map(row => row.path));

/** Literal normalized canonical path only; no prefix, parameter or case inference. */
export function isOriginalValueHeld(path: string): boolean {
  return heldPaths.has(path);
}

/** Preserve existing restrictive directives rather than overriding nofollow/none. */
export function originalValueRobotsHeader(existing: string | null): string {
  const value = existing?.trim() || "";
  if (/\b(?:noindex|none)\b/i.test(value)) return value;
  return value ? value + ", noindex" : "noindex, follow";
}

/** Apply the exact hold to actual served HTML, never redirect/retired/error or API output.
 * Construct a response with mutable headers; a failed header setter must not silently
 * leave a confirmed hold indexable. */
export function applyOriginalValueHoldResponse(path: string, response: Response, isReaderMethod: boolean): Response {
  if (!isReaderMethod || response.status !== 200 ||
      !(response.headers.get("content-type") ?? "").includes("text/html") ||
      !isOriginalValueHeld(path)) return response;
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", originalValueRobotsHeader(headers.get("X-Robots-Tag")));
  headers.set("Cache-Control", "no-store");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
