# Disposable default Bills pressure experiments (December 18 UTC)

Target: active HB/SB, full exact count 10,521, exact 24 full list-card rows in
last_action_date DESC NULLS LAST, id ASC order. 18,412 synthetic rows under
PGlite 0.3.14/PostgreSQL 17.5, anon and explicit RLS controls, existing active
order and filter-dimensions indexes from 20260916003942 and 20261007084627.

| Candidate | Observation (logical blocks, all runs zero reads) |
| --- | --- |
| HB/SB-only date+id order index | Exact ordered full payload matched; page 37–38 to 26, but exact count still selected existing dimensions index (859 after churn). |
| Thin exact count key on bill_type, active HB/SB only | Count remained 10,521; planner selected it. 11 blocks in fully visible run but 844 after caption churn, near prior 859 in a different churn phase. No paired production claim. |
| Dimension-key seek facet enumeration, existing index only | Exact ordered parity and empty/restrictive RLS controls. 120 groups: 1038→405 dirty, 1038→284 vacuum phase, 1314→461 churn. 360 groups: 1038→1125 dirty (regression), 1038→764 vacuum phase, 1313→1273 churn. |

No runtime/index/RPC candidate qualifies for release. Ordered page is already
cheap; count remains highly visibility-sensitive. Facets are optional and a
different population; a cardinality-dependent win does not restore HTTP 200.
The existing directory 60s and facet five-minute isolate caches already
coalesce pending work and evict failures; adding another local single-flight or
separate snapshots would not address cross-isolate pressure and must not change
data freshness. Never estimate counts or replay canceled statements.
The benchmark independently EXPLAINs count and ordered page, not PostgREST's
combined SQL; it does not model production MVCC/waits/concurrency. The positive
optional alternative merits reconsideration only with representative cardinality
and paired dirty/visible bench results. No new write or index, no release, no
production request in this work; #4298 is a separate bounded transport mitigation.

For the reproducible low-density fixture, run
`node scripts/legislature/research/default-bills-pressure.mjs` in a disposable
environment resolving exact `@electric-sql/pglite@0.3.14`. The script starts only
an in-memory database and installs nothing itself.
