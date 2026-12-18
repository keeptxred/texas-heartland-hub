# Read-only production Worker evidence

Use this only in a coordinated release or incident window, not as polling. It is
not wired into the normal workflow and does not authorize a deploy or rollback.
The workflow's existing post-switch gates remain mandatory.

1. From the completed, actually-applied normal Cloudflare release, take the exact
   Wrangler **version UUID**, the verified source SHA and run URL. Do not use a
   Git commit hash, a deployment UUID, or an ensure-current status alone: ensure
   can revalidate without changing the deployed Worker.
2. With an existing approved credential that can read the specific Worker, set
   `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` through the approved secret
   mechanism, not inline arguments. Run
   `node scripts/deploy/capture-verified-worker.mjs <verified-version-uuid>`.
   Record the returned version and deployment UUID beside the source SHA and
   release receipt. The program does two read-only Cloudflare reads bracketing
   one bounded mandatory production /bills smoke. It prints only the two Worker
   identifiers, a status, and an evidence limitation. On any failure, stop and
   inspect; no retries or alternate target guessing.
3. After any separately authorized and coordinated restore, the same command
   with the prior verified version confirms the 100% active control-plane
   version and /bills smoke as point-in-time evidence. The restored deployment
   UUID may be new. This is not proof of edge convergence, credential history,
   rollback compatibility, or restoration of backing data.

The [deployment list](https://developers.cloudflare.com/api/workers/deployments/methods/list/)
identifies the active deployment as the first row. The
[create contract](https://developers.cloudflare.com/api/workers/deployments/methods/create/)
documents no expected-current-deployment condition; a preceding GET is not an
atomic lock. The normal and manual workflows share GitHub concurrency, but
this does not fence dashboard or other API writers. No automated rollback is
implemented. Never use force to bypass a version/secret incompatibility. The
[rollback notes](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
explain binding and backing-resource limitations.

Native offline tests: `node --test scripts/deploy/capture-verified-worker.test.mjs`.
