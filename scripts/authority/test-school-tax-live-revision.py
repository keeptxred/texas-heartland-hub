#!/usr/bin/env python3
"""Exercise the same shell entry point used by the workflow, without live APIs."""
from pathlib import Path
import os
import subprocess
import json

script = Path(__file__).with_name("school-tax-live-revision.sh")
ordinary = "Deploy verified KeepTXRed to Cloudflare"
ensure = "Ensure Cloudflare Production Matches Main"
mock = r"""
exec 3<<<"$MOCK_STATUSES"
git() {
  [[ "$*" == "rev-parse HEAD" ]] || return 90
  printf '%s\n' "$MOCK_CHECKED"
}
gh() {
  [[ "$1" == api && "$3" == --jq ]] || return 91
  [[ "$MOCK_FAIL" != all ]] || return 92
  if [[ "$2" == "repos/test/repo/commits/main" ]]; then
    printf '%s\n' "$MOCK_MAIN"
  elif [[ "$2" == "repos/test/repo/commits/$MOCK_CHECKED/status" ]]; then
    [[ "$MOCK_FAIL" != receipt ]] || return 92
    local value
    read -r value <&3 || return 94
    printf '%s\n' "$value"
  elif [[ "$2" == "repos/test/repo/actions/workflows/deploy-cloudflare-after-verify.yml/runs?branch=main&head_sha=$MOCK_CHECKED&event=workflow_run&per_page=100" ]]; then
    [[ "$MOCK_FAIL" != ordinary ]] || return 92
    jq -r "$4" <<<"$MOCK_ORDINARY"
  elif [[ "$2" == "repos/test/repo/actions/workflows/shared-vitest.yml/runs?branch=main&head_sha=$MOCK_CHECKED&event=push&per_page=100" ]]; then
    [[ "$MOCK_FAIL" != verify ]] || return 92
    jq -r "$4" <<<"$MOCK_VERIFY"
  else
    return 93
  fi
}
"""
def run_record(event="workflow_run", status="in_progress", **kwargs):
    return dict(id=123, head_sha="current", head_branch="main",
                head_repository={"full_name":"test/repo"}, repository={"full_name":"test/repo"},
                event=event, status=status) | kwargs

checks = 0

def check(event, upstream="", statuses=("missing", "missing"), *,
          main="current", deploy=None, ordinary_runs=(), verify_runs=(),
          repository="test/repo", branch="main", conclusion="success", fail="false",
          expected=(1,"false","false","blocked"), transport_failure=False):
    global checks
    checks += 1
    if deploy is None:
        deploy="current" if event=="workflow_run" else ""
    env = {**os.environ, "GITHUB_OUTPUT":"/dev/stdout", "REPOSITORY":"test/repo",
           "EVENT":event, "UPSTREAM_NAME":upstream, "DEPLOY_SHA":deploy,
           "UPSTREAM_REPOSITORY":repository, "UPSTREAM_BRANCH":branch,
           "UPSTREAM_CONCLUSION":conclusion,
           "MOCK_CHECKED":"current", "MOCK_MAIN":main,
           "MOCK_STATUSES":"\n".join(statuses), "MOCK_FAIL":fail,
           "MOCK_ORDINARY":json.dumps({"workflow_runs":list(ordinary_runs)}),
           "MOCK_VERIFY":json.dumps({"workflow_runs":list(verify_runs)})}
    p=subprocess.run(["bash","-c",mock+'\nsource "$1"',"gate",str(script)],
                      env=env,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    actual={line for line in p.stdout.splitlines() if line.startswith(("run_live=","certify=","disposition="))}
    if transport_failure:
        assert p.returncode != 0 and "certify=true" not in actual and "disposition=deferred" not in actual, (p.stdout,p.stderr)
        return
    rc,live,certify,disposition=expected
    want={f"run_live={live}",f"certify={certify}",f"disposition={disposition}"}
    assert p.returncode==rc and actual==want,(event,upstream,statuses,p.returncode,p.stdout,p.stderr)

baseline=(0,"true","false","baseline")
superseded=(0,"false","false","superseded")
certified=(0,"true","true","verified-revision")
deferred=(0,"false","false","deferred")

check("pull_request",main="newer",expected=baseline)
check("workflow_run",ordinary,("success",),main="newer",expected=superseded)
check("workflow_run",ensure,("success",),deploy="different",expected=superseded)
for upstream in (ordinary,ensure):
    check("workflow_run",upstream,("success",),expected=certified)
for first in ("missing","pending"):
    for status in ("queued","in_progress"):
        check("workflow_run",ensure,(first,first),ordinary_runs=[run_record(status=status)],expected=deferred)
        check("workflow_run",ensure,(first,first),verify_runs=[run_record(event="push",status=status)],expected=deferred)
        check("schedule",statuses=(first,first),ordinary_runs=[run_record(status=status)],expected=deferred)
    check("workflow_run",ensure,(first,first))
    check("workflow_run",ordinary,(first,first),ordinary_runs=[run_record()])
    check("workflow_dispatch",ensure,(first,first),ordinary_runs=[run_record()])
    check("schedule",statuses=(first,first),verify_runs=[run_record(event="push")])
for receipt in ("failure","error","invalid"):
    check("workflow_run",ensure,(receipt,receipt),ordinary_runs=[run_record()])
    check("schedule",statuses=(receipt,receipt),ordinary_runs=[run_record()])
    check("workflow_run",ordinary,(receipt,receipt))
for bad in (
    run_record(head_sha="other"),run_record(head_branch="other"),
    run_record(head_repository={"full_name":"other/repo"}),
    run_record(repository={"full_name":"other/repo"}),
    run_record(event="push"),run_record(status="completed"),run_record(status="waiting"),
):
    check("schedule",ordinary_runs=[bad])
    check("workflow_run",ensure,ordinary_runs=[bad])
check("workflow_run",ensure,verify_runs=[run_record(event="workflow_run")])
check("workflow_run",ensure,repository="other/repo",statuses=("success",))
check("workflow_run",ensure,branch="other",statuses=("success",))
check("workflow_run",ensure,conclusion="failure",statuses=("success",))
check("workflow_run",ensure,deploy="",statuses=("success",))
check("workflow_run","unrecognized",statuses=("success",))
check("repository_dispatch",statuses=("success",))
check("schedule",statuses=("success",),expected=certified)
check("workflow_dispatch",statuses=("success",),expected=certified)
# The one closing receipt check can see a success, failure, or unchanged receipt.
check("schedule",statuses=("missing","success"),expected=certified)
check("workflow_run",ensure,("pending","success"),verify_runs=[run_record(event="push")],expected=certified)
check("schedule",statuses=("pending","failure"),ordinary_runs=[run_record()])
check("workflow_run",ensure,("pending","error"),verify_runs=[run_record(event="push")])
for failure in ("all","receipt","ordinary","verify"):
    check("workflow_run",ensure,fail=failure,transport_failure=True)
check("schedule",fail="ordinary",transport_failure=True)
print(f"PASS {checks} exact school-tax acceptance, active-run deferral, source identity and transition controls")
