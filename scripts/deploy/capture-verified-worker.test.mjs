import test from 'node:test';
import assert from 'node:assert/strict';
import { capture } from './capture-verified-worker.mjs';

const version = '12345678-1111-2222-3333-123456789abc';
const other = '12345678-1111-2222-3333-123456789abd';
const deployment = '32345678-1111-2222-3333-123456789abc';
const account = '1'.repeat(32);
const token = 'fixture-token';
const active = (id = deployment, versions = [{ version_id: version, percentage: 100 }]) =>
  Response.json({ success: true, result: { deployments: [
    { id, strategy: 'percentage', versions }, { id: other, strategy: 'percentage', versions: [] },
  ] } });
const bills = () => new Response('<h1>Texas Bill Lookup</h1> https://keeptxred.com/bills');

function run(responses, verifiedVersion = version) {
  const calls = [];
  const result = capture({ account, token, verifiedVersion, fetcher: async (url, options) => {
    calls.push(url);
    assert.equal(options.method, 'GET');
    assert.equal(options.redirect, 'error');
    assert.ok(options.signal instanceof AbortSignal);
    if (url === 'https://keeptxred.com/bills') {
      assert.equal(options.headers.Authorization, undefined);
      assert.equal(options.headers['x-keeptxred-deployment-smoke'], 'canonical');
    } else {
      assert.equal(url, 'https://api.cloudflare.com/client/v4/accounts/' + account +
        '/workers/scripts/keeptxred-site/deployments');
      assert.equal(options.headers.Authorization, 'Bearer ' + token);
    }
    assert.ok(responses.length, 'no request replay or optional probe');
    return responses.shift();
  } });
  return { result, calls };
}

test('one mandatory smoke brackets independently verified exact active identity', async () => {
  const { result, calls } = run([active(), bills(), active()]);
  const receipt = await result;
  assert.equal(receipt.deployment, deployment);
  assert.equal(receipt.version, version);
  assert.equal(receipt.billsHttp, 200);
  assert.equal(calls.length, 3);
  assert.doesNotMatch(JSON.stringify(receipt), /fixture-token/);
});
test('missing or wrong receipt stops before any public request', async () => {
  const missing = run([], '');
  await assert.rejects(missing.result, /Require Cloudflare/);
  assert.equal(missing.calls.length, 0);
  const wrong = run([active()], other);
  await assert.rejects(wrong.result, /not the version/);
  assert.equal(wrong.calls.length, 1);
});
test('split, missing, or malformed active row is never replaced by a historical guess', async () => {
  for (const response of [active(deployment, []), active(deployment, [
    { version_id: version, percentage: 90 }, { version_id: other, percentage: 10 },
  ]), active('broken'), Response.json({ success: true, result: { deployments: [] } })]) {
    const { result, calls } = run([response]);
    await assert.rejects(result, /unambiguous/);
    assert.equal(calls.length, 1);
  }
});
test('Bills unavailable 500, false-healthy 200, and noindex are all refused once', async () => {
  for (const response of [new Response('unavailable', { status: 500 }), new Response('unavailable'),
    new Response('Texas Bill Lookup https://keeptxred.com/bills', { headers: { 'X-Robots-Tag': 'noindex' } })]) {
    const { result, calls } = run([active(), response]);
    await assert.rejects(result, /Mandatory \/bills preflight/);
    assert.equal(calls.length, 2);
  }
});
test('new deployment ID during probe invalidates evidence even for same version', async () => {
  const { result, calls } = run([active(), bills(), active(other)]);
  await assert.rejects(result, /changed during/);
  assert.equal(calls.length, 3);
});
test('Cloudflare credential denial does not print response, token, or run public smoke', async () => {
  const { result, calls } = run([new Response(token, { status: 403 })]);
  await assert.rejects(result, { message: 'Cloudflare deployment read HTTP 403' });
  assert.equal(calls.length, 1);
});
