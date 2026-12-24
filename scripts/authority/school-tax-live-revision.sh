#!/usr/bin/env bash
set -euo pipefail
checked_sha="$(git rev-parse HEAD)"
echo "Checked out commit: $checked_sha; trigger: $EVENT; upstream: $DEPLOY_SHA (${UPSTREAM_NAME:-none})"
if [[ "$EVENT" == "pull_request" ]]; then
  echo "run_live=true" >> "$GITHUB_OUTPUT"
  echo "certify=false" >> "$GITHUB_OUTPUT"
  echo "disposition=baseline" >> "$GITHUB_OUTPUT"
  echo "PR checks observe the existing public baseline; no release certification."
  exit 0
fi
current_main="$(gh api "repos/$REPOSITORY/commits/main" --jq '.sha')"
if [[ "$checked_sha" != "$current_main" || ( -n "$DEPLOY_SHA" && "$checked_sha" != "$DEPLOY_SHA" ) ]]; then
  echo "run_live=false" >> "$GITHUB_OUTPUT"
  echo "certify=false" >> "$GITHUB_OUTPUT"
  echo "disposition=superseded" >> "$GITHUB_OUTPUT"
  echo "Superseded deployment: no live acceptance or status will be published."
  exit 0
fi
block() {
  echo "run_live=false" >> "$GITHUB_OUTPUT"
  echo "certify=false" >> "$GITHUB_OUTPUT"
  echo "disposition=blocked" >> "$GITHUB_OUTPUT"
  echo "::error title=Production revision not verified::$1"
  exit 1
}
if [[ "$EVENT" == "workflow_run" ]]; then
  if [[ "${UPSTREAM_REPOSITORY:-}" != "$REPOSITORY" || "${UPSTREAM_BRANCH:-}" != "main" ||
        "${UPSTREAM_CONCLUSION:-}" != "success" || -z "$DEPLOY_SHA" ||
        ( "${UPSTREAM_NAME:-}" != "Ensure Cloudflare Production Matches Main" &&
          "${UPSTREAM_NAME:-}" != "Deploy verified KeepTXRed to Cloudflare" ) ]]; then
    block "Unexpected upstream workflow identity or conclusion; no live certification."
  fi
elif [[ "$EVENT" != "schedule" && "$EVENT" != "workflow_dispatch" ]]; then
  block "Unexpected acceptance trigger; no live certification."
fi
read_production_status() {
  gh api "repos/$REPOSITORY/commits/$checked_sha/status" --jq '[.statuses[] | select(.context == "keeptxred-production-current")] | first | .state // "missing"'
}
active_runs() {
  local workflow="$1" event="$2"
  gh api "repos/$REPOSITORY/actions/workflows/$workflow/runs?branch=main&head_sha=$checked_sha&event=$event&per_page=100" --jq ".workflow_runs[] | select(.head_sha == \"$checked_sha\" and .head_branch == \"main\" and .head_repository.full_name == \"$REPOSITORY\" and .repository.full_name == \"$REPOSITORY\" and .event == \"$event\" and (.status == \"in_progress\" or .status == \"queued\")) | .id"
}
production_status="$(read_production_status)"
# A successful Ensure may have skipped dispatch while exact-main verification
# or ordinary deployment is active. A daily acceptance may also overlap exact
# ordinary deployment. Neither event may certify absent/pending receipts.
# Independently require active trusted run metadata; any unknown status,
# transport error, stale run or completed ordinary without receipt fails closed.
if [[ ( "$production_status" == "missing" || "$production_status" == "pending" ) &&
      ( "$EVENT" == "schedule" || ( "$EVENT" == "workflow_run" && "${UPSTREAM_NAME:-}" == "Ensure Cloudflare Production Matches Main" ) ) ]]; then
  active_ids="$(active_runs deploy-cloudflare-after-verify.yml workflow_run)"
  if [[ -z "$active_ids" && "$EVENT" == "workflow_run" ]]; then
    active_ids="$(active_runs shared-vitest.yml push)"
  fi
  # One exact receipt read closes the transition race; never wait/poll/replay.
  production_status="$(read_production_status)"
  if [[ -n "$active_ids" && ( "$production_status" == "missing" || "$production_status" == "pending" ) ]]; then
    echo "run_live=false" >> "$GITHUB_OUTPUT"
    echo "certify=false" >> "$GITHUB_OUTPUT"
    echo "disposition=deferred" >> "$GITHUB_OUTPUT"
    echo "Exact protected verification/deployment active; defer to ordinary completion without live probes or status."
    exit 0
  fi
fi
if [[ "$production_status" != "success" ]]; then
  echo "run_live=false" >> "$GITHUB_OUTPUT"
  echo "certify=false" >> "$GITHUB_OUTPUT"
  echo "disposition=blocked" >> "$GITHUB_OUTPUT"
  echo "::error title=Production revision not verified::Exact current SHA has production status $production_status; no live certification."
  exit 1
fi
echo "run_live=true" >> "$GITHUB_OUTPUT"
echo "certify=true" >> "$GITHUB_OUTPUT"
echo "disposition=verified-revision" >> "$GITHUB_OUTPUT"
