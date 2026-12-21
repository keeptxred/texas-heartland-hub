# Bills search RPC candidate, not an applied migration

Observed repeated statement-1 timeouts, same query ID -5317894181485709657. No production writes or workload attribution. Exact checked-in original blob fa7bcdd9cbcb971fd06d08e4961d7ea5eb1ca1de. Native synthetic evidence and known limitations:

```json
{
  "engine": "PostgreSQL17.5 PGlite WASM in-memory, local installed module",
  "fixtures": "16000 bills, 48000 subject relations, 48000 sponsors, 100 subjects, mixed NULLs, approved/pending, duplicate match sets, restrictive anon/authenticated RLS. Actual existing btree index subset; pg_trgm unavailable in fixture. Warm execution medians (3 each), shared hits, temp writes, synthetic only—not production latency or disk.",
  "stats": [
    [
      "water",
      307,
      162,
      72295,
      26509,
      1368,
      0
    ],
    [
      "property tax",
      260,
      138,
      81514,
      19963,
      746,
      0
    ],
    [
      "rare subject",
      228,
      152,
      94328,
      21600,
      0,
      0
    ],
    [
      "sponsor name",
      157,
      62,
      93463,
      16314,
      525,
      0
    ],
    [
      "combined",
      216,
      133,
      121898,
      26952,
      432,
      0
    ],
    [
      "direct wildcard %",
      263,
      43,
      3506,
      15871,
      3022,
      0
    ],
    [
      "deep water",
      284,
      165,
      72295,
      26509,
      2975,
      0
    ]
  ],
  "tests": "32 original vs candidate byte-equivalent parsed JSONB row arrays, exact count + ordering across anon/authenticated; no-index/no tables. Guard at smaller 1000 rows: 32 exact output cases pre-replace; checks exact prior body, mandatory invoker/stable/config/no public execute and anon/auth execute; preserves full pg_proc JSON minus prosrc; rejects widened ACL, unexpected body, repeat apply; 16 post replacement cases passed.",
  "limits": "Original empty page returns empty rows and caller returns count 0; unchanged to preserve contract. Live postgres function body/index/cost not read or tested; verify exact production catalog preimage and current roles before any protected migration. Native SQL patch requires separate explicit production migration authorization/guard, do not apply while archive capacity hold. Broad direct wildcard had higher shared hits but eliminated temp writes and improved time; selective actual production plan unknown. No production IO or causation claim."
}
```
