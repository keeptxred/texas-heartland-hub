# Exact Lufkin provenance correction rehearsal (not an apply path)

Public Lufkin zoning article is wrongly linked to Galveston CivicAlert 2114
(City Council appoints new City Attorney) in stored article source fields,
body sources, and feed row 7418089's internal slug. Do not hide the link in UI
or edit the raw Galveston source, title, cluster, historical archive, or records
unrelated to this exact article.

KTRE and KLTV both carry the same headline, Mellie Valencia byline and KTRE
dateline/report; count that as one published report, not official proof or
two publishers. A city agenda would only prove the item was scheduled; no
first-party vote minutes/video were verified here. Attribute the 4–3 result to
KTRE reporting pending independent official verification.

Preflight: retain a private exact snapshot of public article source fields,
full body/provenance metadata and feed link. Inspect all body, citations,
authority counters, SEO/structured data and distribution cards referencing
the wrong source. Find and document how official/independent counts and
readiness are derived before approving any apply. If eligible provenance
cannot be preserved truthfully, hold for editorial review instead of silently
weakening the publication gate. Fixture does not clear that gate.

After separate specific approval and disposable database verification, use an
exact compare-and-set transactional correction: require exact article slug,
old source pair and witnessed source array, and exact feed ID/link/internal
slug. Apply all audited public provenance and a correction note; detach only
that feed slug. Preserve the article's canonical and publication timestamp.
Require exactly one article and one feed row; on any mismatch roll back before
commit. Do not place this in bulk-autoapply migrations, do not use the article
structure repair hook, and do not rerun or requeue this incident.

Afterward verify both-origin raw and hydrated article/Happening Now: no incorrect
Galveston citation or label, one real KTRE reporting citation, no fake official
claim, unchanged canonical/published date, separate modification/correction date,
and no effect on unrelated controls. If already committed and rollback is
necessary, use only a coordinated exact-current-value restore/hold from the
private snapshot after reviewing impact; never automatically reopen a false
attribution. No approved content-editor transport has been verified.
