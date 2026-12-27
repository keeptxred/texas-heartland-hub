import { expect, test } from 'vitest';
import fs from 'node:fs';

test('live newsroom smoke runs after verified Cloudflare deployment, not before it', () => {
  const workflow = fs.readFileSync('.github/workflows/live-newsroom-smoke.yml', 'utf8');
  expect(workflow).toContain('workflow_run:');
  expect(workflow).toContain('workflows: ["Deploy verified KeepTXRed to Cloudflare"]');
  expect(workflow).toContain("github.event.workflow_run.conclusion == 'success'");
  expect(workflow).toContain("github.event.workflow_run.head_sha");
  expect(workflow).not.toMatch(/\n\s{2}push:\n/);

  const deployWorkflow = fs.readFileSync('.github/workflows/deploy-cloudflare-after-verify.yml', 'utf8');
  expect(deployWorkflow).toContain('newsroom-smoke:');
  expect(deployWorkflow).toContain("needs.deploy.outputs.deployed == 'true'");
  expect(deployWorkflow).toContain('ref: ${{ needs.deploy.outputs.deployed_sha }}');
  expect(deployWorkflow).toContain('scripts/news/smoke-live-newsroom.mjs');
});

test('explicit read-only deployment never falls back to ingestion or triggers release publisher/research', () => {
  const live = fs.readFileSync('.github/workflows/live-newsroom-smoke.yml', 'utf8');
  const deploy = fs.readFileSync('.github/workflows/deploy-cloudflare-after-verify.yml', 'utf8');
  const research = fs.readFileSync('.github/workflows/research-newsroom-evidence.yml', 'utf8');
  const editorial = fs.readFileSync('.github/workflows/editorial-acceptance.yml', 'utf8');
  const smoke = fs.readFileSync('scripts/news/smoke-live-newsroom.mjs', 'utf8');
  expect(deploy.indexOf('Resolve exact read-only release intention before deployment')).toBeLessThan(deploy.indexOf('- name: Deploy verified revision'));
  expect(deploy).toContain("needs.deploy.outputs.release_mode == 'ordinary'");
  expect(deploy).toContain("Upload exact read-only strict source receipt");
  expect(live).toContain('node scripts/news/source-read-only-receipt.mjs upstream');
  expect(live).toContain('if [[ "$GITHUB_EVENT_NAME" != workflow_run ]]; then export KTR_SOURCE_RELEASE_MODE=ordinary; fi');
  expect(live).not.toContain("steps.release_policy.outputs.mode || 'ordinary'");
  expect(live).toContain("cron: '17 13 * * *'");
  expect(live).toContain("workflow_dispatch:");
  expect(research).toContain('cron: "35 */4 * * *"');
  expect(research).toContain("if: github.event_name != 'workflow_run' || steps.release_policy.outputs.mode == 'ordinary'");
  expect(research.indexOf("node scripts/news/source-read-only-receipt.mjs upstream")).toBeLessThan(research.indexOf("research_only=1"));
  expect(editorial.indexOf('node scripts/news/read-only-release-policy.mjs editorial "$VERIFIED_SHA"')).toBeLessThan(editorial.indexOf('Trigger editorial scoring and auto-publish'));
  expect(editorial).toContain("if: steps.release_policy.outputs.mode == 'ordinary'");
  expect(editorial).toContain("https://keeptxred.com/api/public/hooks/score-viral");
  expect(editorial.match(/if: steps.release_policy.outputs.mode == 'ordinary'/g)).toHaveLength(3);
  expect(smoke).toContain('/api/public/hooks/inspect-feed-sources');
  expect(smoke).toContain('/api/public/hooks/ingest-feeds');
  expect(smoke).toContain('redirect: readOnly ? "error" : "follow"');
  expect(smoke).toContain('transport.failureRatio > 0.10');
});
