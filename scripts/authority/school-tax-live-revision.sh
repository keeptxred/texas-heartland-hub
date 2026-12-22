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
production_status="$(gh api "repos/$REPOSITORY/commits/$checked_sha/status" --jq '[.statuses[] | select(.context == "keeptxred-production-current")] | first | .state // "missing"')"
# Ensure is a scheduled recovery/health check. It can succeed while an
# independent protected main verification/deployment is still active, with
# all of its deployment and receipt-publishing steps deliberately skipped.
# Only that event may defer missing/pending; ordinary deployment completion,
# manual verification and daily acceptance must still fail without a receipt.
if [[ "$EVENT" == "workflow_run" && "${UPSTREAM_NAME:-}" == "Ensure Cloudflare Production Matches Main" && ( "$production_status" == "missing" || "$production_status" == "pending" ) ]]; then
  echo "run_live=false" >> "$GITHUB_OUTPUT"
  echo "certify=false" >> "$GITHUB_OUTPUT"
  echo "disposition=deferred" >> "$GITHUB_OUTPUT"
  echo "Recovery/health workflow completed without a verified deployment receipt ($production_status). Deferring to protected deployment completion or daily acceptance; no live evidence or status published."
  exit 0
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
