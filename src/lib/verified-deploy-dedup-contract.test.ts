import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const legacy = readFileSync(".github/workflows/deploy-cloudflare-after-verify.yml", "utf8");
const ensure = readFileSync(".github/workflows/ensure-cloudflare-production-current.yml", "utf8");
const canonical = readFileSync(".github/workflows/deploy-cloudflare-production.yml", "utf8");

describe("verified Cloudflare deployment reconciliation", () => {
  it("publishes the existing ensure-current status only after all legacy production gates", () => {
    expect(legacy).toContain("  statuses: write");
    expect(legacy).toContain("name: Record verified production-current status for deployment reconciliation");
    expect(legacy).toContain("if: steps.revision.outputs.deploy == 'true' && success()");
    expect(legacy).toContain('current_main="$(gh api "repos/$REPOSITORY/commits/main" --jq \'.sha\')"');
    expect(legacy).toContain('if [[ "$current_main" != "$VERIFIED_SHA" ]]');
    expect(legacy).toContain("-f context='keeptxred-production-current'");
    const health = legacy.indexOf("- name: Verify deployed Worker health and production edge route");
    const refs = legacy.indexOf("- name: Verify authority reference endpoints");
    const status = legacy.indexOf("- name: Record verified production-current status");
    expect(health).toBeGreaterThan(0);
    expect(refs).toBeGreaterThan(health);
    expect(status).toBeGreaterThan(refs);
  });

  it("preserves live production verification before the ensure-current workflow trusts that status", () => {
    expect(ensure).toContain("production_state");
    expect(ensure).toContain("if [[ \"$production_state\" == 'success' ]]");
    expect(ensure).toContain("expected_canonical='https://keeptxred.com/texas-government/fifteenth-court-of-appeals'");
    expect(ensure).toContain("production_current=true");
    expect(ensure).toContain("deploy=false");
  });

  it("does not overwrite a protected deploy receipt during health-only revalidation", () => {
    const revalidate = ensure.slice(ensure.indexOf("- name: Preserve existing deployment receipt"), ensure.indexOf("- name: Publish production-current success"));
    expect(revalidate).toContain("steps.gate.outputs.production_current == 'true' && steps.deployment.outputs.success != 'true'");
    expect(revalidate).toContain("existing production-current status and its deployment target are unchanged");
    expect(revalidate).not.toContain("gh api --method POST");
    expect(revalidate).not.toContain("target_url=");
  });

  it("only publishes success for an actual exact fallback deploy target and preserves concurrent status", () => {
    const publish = ensure.slice(ensure.indexOf("- name: Publish production-current success"), ensure.indexOf("- name: Publish production-current failure"));
    expect(publish).toContain("if: ${{ success() && steps.deployment.outputs.success == 'true' }}");
    expect(publish).toContain("DEPLOY_RUN_URL: ${{ steps.dispatch.outputs.run_url }}");
    expect(publish).toContain('.path==".github/workflows/deploy-cloudflare-production.yml"');
    expect(publish).toContain('($rows|length)==1 and ($rows[0].target_url==$url)');
    expect(publish).toContain('-f target_url="$DEPLOY_RUN_URL"');
    expect(publish).not.toContain("ENSURE_RUN_URL");
  });

  it("runs recovery on a bounded schedule rather than racing every main push", () => {
    const triggers = ensure.slice(0, ensure.indexOf("permissions:"));
    expect(triggers).toContain("cron: '13,43 * * * *'");
    expect(triggers).toContain("workflow_dispatch:");
    expect(triggers).not.toContain("  push:");
    expect(ensure).toContain("attempts=1");
    expect(ensure).not.toContain("attempts=36");
    expect(legacy).toContain('workflows: ["Repository test and build health"]');
    expect(legacy).toContain("workflow_dispatch:");
  });

  it("does not race an active exact-main verified deploy with a duplicate custom-domain deploy", () => {
    expect(ensure).toContain('actions/workflows/deploy-cloudflare-after-verify.yml/runs?branch=main&per_page=100');
    expect(ensure).toContain("select(.status != \"completed\")");
    expect(ensure).toContain('expected="$main_sha"');
    expect(ensure).toContain('if [[ -n "$active_verified_run_id" ]]');
    const guard = ensure.indexOf('active_verified_run_id="$(gh api');
    const fallback = ensure.indexOf('echo "Verified main $main_sha is not recorded as current in production; deployment is required."');
    expect(guard).toBeGreaterThan(0);
    expect(fallback).toBeGreaterThan(guard);
  });

  it("keeps strict deployment gates and serializes both production entrypoints", () => {
    expect(legacy).toContain("group: keeptxred-cloudflare-production");
    expect(canonical).toContain("group: keeptxred-cloudflare-production");
    expect(legacy).toContain("- name: Verify deployed Worker health and production edge route");
    expect(canonical).toContain("- name: Verify preview database and AI health");
    expect(canonical).toContain("- name: Verify promoted Worker health and production edge route");
  });
});

describe("explicit read-only deployment cannot use legacy fallback", () => {
  it("fences both fallback branches before dispatch", () => {
    expect(ensure).toContain('node scripts/news/read-only-release-policy.mjs intent "$main_sha"');
    expect(ensure.match(/Exact read-only release cannot use unbound legacy fallback/g)).toHaveLength(2);
    expect(ensure.indexOf("Exact read-only release cannot use unbound legacy fallback")).toBeLessThan(ensure.indexOf("Verified main $main_sha is not recorded as current in production"));
    expect(ensure).toContain('if [[ "$mode" == read-only-intent ]]');
    expect(ensure).toContain('gh workflow run deploy-cloudflare-production.yml');
    expect(ensure).toContain('gh workflow run shared-vitest.yml');
  });
});
