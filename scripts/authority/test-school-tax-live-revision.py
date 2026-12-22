#!/usr/bin/env python3
"""Exercise the same shell entry point used by the workflow, without live APIs."""
from pathlib import Path
import os
import subprocess

script = Path(__file__).with_name("school-tax-live-revision.sh")
ordinary = "Deploy verified KeepTXRed to Cloudflare"
ensure = "Ensure Cloudflare Production Matches Main"
mock = r"""
git() {
  [[ "$*" == "rev-parse HEAD" ]] || return 90
  printf '%s\n' "$MOCK_CHECKED"
}
gh() {
  [[ "$1" == api ]] || return 91
  [[ "$MOCK_FAIL" != true ]] || return 92
  if [[ "$2" == "repos/test/repo/commits/main" ]]; then
    printf '%s\n' "$MOCK_MAIN"
  elif [[ "$2" == "repos/test/repo/commits/$MOCK_CHECKED/status" ]]; then
    printf '%s\n' "$MOCK_STATUS"
  else
    return 93
  fi
}
"""
cases = [
    # event, upstream, current main, upstream SHA, receipt, expected rc/flags
    ("pull_request", "", "newer", "", "missing", 0, "true", "false", "baseline"),
    ("workflow_run", ordinary, "newer", "current", "success", 0, "false", "false", "superseded"),
    ("workflow_run", ensure, "current", "different", "success", 0, "false", "false", "superseded"),
    ("workflow_run", ordinary, "current", "current", "success", 0, "true", "true", "verified-revision"),
    ("workflow_run", ensure, "current", "current", "success", 0, "true", "true", "verified-revision"),
    ("workflow_run", ensure, "current", "current", "missing", 0, "false", "false", "deferred"),
    ("workflow_run", ensure, "current", "current", "pending", 0, "false", "false", "deferred"),
    ("workflow_run", ensure, "current", "current", "failure", 1, "false", "false", "blocked"),
    ("workflow_run", ensure, "current", "current", "error", 1, "false", "false", "blocked"),
    ("workflow_run", ensure, "current", "current", "invalid", 1, "false", "false", "blocked"),
    ("workflow_run", ordinary, "current", "current", "missing", 1, "false", "false", "blocked"),
    ("workflow_run", ordinary, "current", "current", "pending", 1, "false", "false", "blocked"),
    ("workflow_run", ordinary, "current", "current", "failure", 1, "false", "false", "blocked"),
    ("workflow_run", "unrecognized", "current", "current", "missing", 1, "false", "false", "blocked"),
    ("workflow_dispatch", ensure, "current", "", "missing", 1, "false", "false", "blocked"),
    ("schedule", "", "current", "", "pending", 1, "false", "false", "blocked"),
    ("schedule", "", "current", "", "success", 0, "true", "true", "verified-revision"),
]
for event, upstream, main, deploy, status, rc, live, certify, disposition in cases:
    env = {**os.environ, "GITHUB_OUTPUT": "/dev/stdout", "REPOSITORY": "test/repo",
           "EVENT": event, "UPSTREAM_NAME": upstream, "DEPLOY_SHA": deploy,
           "MOCK_CHECKED": "current", "MOCK_MAIN": main, "MOCK_STATUS": status,
           "MOCK_FAIL": "false"}
    p = subprocess.run(["bash", "-c", mock + '\nsource "$1"', "gate", str(script)],
                       env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    actual = {line for line in p.stdout.splitlines() if line.startswith(("run_live=", "certify=", "disposition="))}
    expected = {f"run_live={live}", f"certify={certify}", f"disposition={disposition}"}
    assert p.returncode == rc and actual == expected, (event, upstream, main, deploy, status, p.returncode, p.stdout, p.stderr)
# The transport error must not be converted into a missing receipt or defer.
env.update(EVENT="workflow_run", UPSTREAM_NAME=ensure, DEPLOY_SHA="current", MOCK_FAIL="true")
p = subprocess.run(["bash", "-c", mock + '\nsource "$1"', "gate", str(script)],
                   env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
assert p.returncode != 0 and "certify=true" not in p.stdout and "disposition=deferred" not in p.stdout
print(f"PASS {len(cases)+1} exact school-tax acceptance/deferral controls")
