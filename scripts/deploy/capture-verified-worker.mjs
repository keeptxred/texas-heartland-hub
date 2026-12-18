#!/usr/bin/env node
// Read-only operator evidence. Never deploys; never treats a smoke result as a rollback fence.
import { pathToFileURL } from 'node:url';

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const worker = 'keeptxred-site';
const bills = 'https://keeptxred.com/bills';

async function get(fetcher, url, headers = {}) {
  try {
    return await fetcher(url, {
      method: 'GET', redirect: 'error', cache: 'no-store', headers,
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new Error('Bounded read failed (network, redirect, or timeout)');
  }
}

async function active(fetcher, url, token) {
  const response = await get(fetcher, url, { Authorization: 'Bearer ' + token });
  if (response.status !== 200) throw new Error('Cloudflare deployment read HTTP ' + response.status);
  const payload = await response.json().catch(() => null);
  const deployments = payload?.result?.deployments;
  const first = Array.isArray(deployments) ? deployments[0] : null;
  const versions = first?.versions;
  if (payload?.success !== true || first?.strategy !== 'percentage' ||
      !uuid.test(first?.id ?? '') || !Array.isArray(versions) || versions.length !== 1 ||
      versions[0]?.percentage !== 100 || !uuid.test(versions[0]?.version_id ?? '')) {
    throw new Error('No unambiguous 100% active Cloudflare Worker version');
  }
  return { deployment: first.id.toLowerCase(), version: versions[0].version_id.toLowerCase() };
}

export async function capture({ account, token, verifiedVersion, fetcher = fetch }) {
  if (!/^[0-9a-f]{32}$/i.test(account ?? '') || !token || !uuid.test(verifiedVersion ?? '')) {
    throw new Error('Require Cloudflare account, existing read-capable token, and verified release version UUID');
  }
  const url = 'https://api.cloudflare.com/client/v4/accounts/' + account + '/workers/scripts/' + worker + '/deployments';
  const first = await active(fetcher, url, token);
  if (first.version !== verifiedVersion.toLowerCase()) {
    throw new Error('Active Worker is not the version in the verified release receipt');
  }

  // Same default page and decisive invariants as the existing Bill consolidation smoke.
  // This single request does not check optional facets, paginate, or replay failures.
  const response = await get(fetcher, bills, {
    'x-keeptxred-deployment-smoke': 'canonical',
    'User-Agent': 'KeepTXRedReleaseEvidence/1.0',
  });
  if (response.status !== 200) throw new Error('Mandatory /bills preflight HTTP ' + response.status);
  const html = await response.text().catch(() => '');
  if (!html.includes('Texas Bill Lookup') || !html.includes(bills) ||
      (response.headers.get('X-Robots-Tag') ?? '').toLowerCase().includes('noindex')) {
    throw new Error('Mandatory /bills preflight search, canonical or indexing contract failed');
  }

  const last = await active(fetcher, url, token);
  if (first.deployment !== last.deployment || first.version !== last.version) {
    throw new Error('Active deployment changed during the evidence capture');
  }
  return { worker, deployment: last.deployment, version: last.version, billsHttp: 200,
    evidence: 'point-in-time control-plane identity and public smoke; no writer fence' };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await capture({
      account: process.env.CLOUDFLARE_ACCOUNT_ID,
      token: process.env.CLOUDFLARE_API_TOKEN,
      verifiedVersion: process.argv[2],
    })));
  } catch (error) {
    console.error('Release evidence refused: ' + error.message);
    process.exitCode = 1;
  }
}
