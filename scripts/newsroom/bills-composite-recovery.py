"""One-shot composite source recovery. Read-only identity proof, no source invocation."""
import datetime as dt
import hashlib
import io
import json
import os
import pathlib
import re
import subprocess
import sys
import urllib.request
import zipfile

REPO = "keeptxred/texas-heartland-hub"
ORDINARY_ID = 334803970
SOURCE_ID = 327943395
ORDINARY_PATH = ".github/workflows/deploy-cloudflare-after-verify.yml"
SOURCE_PATH = ".github/workflows/live-newsroom-smoke.yml"
BROWSER_PATH = ".github/workflows/verify-live-civic-guide-14-19.yml"
MARKER = "scripts/newsroom/pending-bills-contrast-recovery.json"
SCRIPT = "scripts/newsroom/bills-composite-recovery.py"
PARENT = "a6747b0fe84de696e3d32d68d0a442f30be0335c"
PINS = {
    "src/routes/bills/index.tsx": "a88036523a387d46c0afd5a8ffe33919b1623fe0",
    "scripts/news/smoke-live-newsroom.mjs": "e797a897f065f97a409072047d643da4ea941458",
    "scripts/news/worker-origin-canonical-fetch.mjs": "de455a96202ad6793fc74ed526ce5a279e63483e",
    "src/routes/api/public/hooks/ingest-feeds.ts": "b919e66c888e57ec57c03da05ecd5681fb02e744",
}
EXPECTED_DIFF = {MARKER: "A", SCRIPT: "A", SOURCE_PATH: "M", BROWSER_PATH: "M",
                 "scripts/newsroom/verify-4426-natural-scope.py": "M"}
SHA = re.compile(r"[0-9a-f]{40}")
UUID = re.compile(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}")
TIME = r"[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(?:\.[0-9]+)?Z "
SGR = re.compile(r"\x1b\[[0-9;]*m")
WORKER_LINE = re.compile(TIME + r"Current Version ID: (" + UUID.pattern + r")")
FAIL_LINE = re.compile(TIME + r"FAIL feed ingestion: ingest-feeds transport failure ratio is (\d+(?:\.\d+)?)% \((\d+)/(\d+) attempted\); configured=(\d+) checked=(\d+) failed=(\d+) (?:.*)")
WARN_LINE = re.compile(TIME + r"WARN ingest-feeds transient transport failures; below 10% outage threshold: configured=(\d+) checked=(\d+) failed=(\d+) .*")
OK_LINE = re.compile(TIME + r"OK ingest-feeds elapsed=(\d+)s fetched=(\d+) inserted=(\d+) healthySources=(\d+) quietSources=(\d+) failedSources=(\d+)")
FAIL_PREFIX = re.compile(TIME + r"FAIL ")
PRODUCTION_PREFIX = f"https://github.com/{REPO}/actions/runs/"


class Skip(Exception):
    """Known non-candidate, including already-accepted scope."""


def need(ok, detail):
    if not ok:
        raise ValueError(detail)


def integer(value):
    return type(value) is int and 0 < value < 10**20


def run_cmd(args, limit=6_000_000):
    try:
        p = subprocess.run(args, capture_output=True, timeout=35, check=False,
                           env=dict(os.environ, GH_PAGER="cat", NO_COLOR="1", CLICOLOR="0"))
    except (OSError, subprocess.TimeoutExpired) as e:
        raise ValueError("bounded native identity request unavailable") from e
    need(p.returncode == 0 and len(p.stdout) <= limit, "native identity request failed or exceeded bound")
    return p.stdout.decode("utf-8", errors="strict")


def api(suffix, logs=False):
    # All suffixes are constructed from exact known paths or validated numeric IDs.
    args = ["gh", "api"]
    if logs:
        args += ["--allow-escape-sequences"]
    args += [f"repos/{REPO}/{suffix}"]
    result = run_cmd(args, 20_000_000 if logs else 6_000_000)
    return result if logs else json.loads(result)


def rows(data, key):
    v = data.get(key)
    need(isinstance(v, list) and len(v) == data.get("total_count") and len(v) <= 100, "incomplete native collection")
    return v


def by_name(items, name):
    selected = [x for x in items if x.get("name") == name]
    need(len(selected) == 1, "missing or ambiguous exact job/step")
    return selected[0]


def step(job, name, result):
    x = by_name(job.get("steps", []), name)
    need(x.get("status") == "completed" and x.get("conclusion") == result, "required native step not successful")
    return x


def line_list(logs):
    return [SGR.sub("", x) for x in logs.splitlines()]


def ordinary_receipt(run, jobs, deploy_logs, source_logs, sha):
    need(run.get("workflow_id") == ORDINARY_ID and run.get("path") == ORDINARY_PATH
         and run.get("head_repository", {}).get("full_name") == REPO
         and run.get("head_branch") == "main" and run.get("head_sha") == sha
         and run.get("event") == "workflow_run" and run.get("status") == "completed"
         and run.get("conclusion") == "failure" and integer(run.get("id")) and run.get("run_attempt") == 1,
         "not exact failed ordinary production")
    need(len(jobs) == 3 and all(x.get("status") == "completed" for x in jobs), "ordinary jobs incomplete")
    deployment = by_name(jobs, "deploy")
    source = by_name(jobs, "Post-deploy newsroom smoke")
    dispatch = by_name(jobs, "Dispatch existing guarded newsroom after verified deployment")
    need(deployment.get("conclusion") == "success" and source.get("conclusion") == "failure"
         and dispatch.get("conclusion") == "skipped", "not sole post-deploy source failure")
    need(integer(deployment.get("id")) and integer(source.get("id")), "bad native job IDs")
    need(all(x.get("status") == "completed" and x.get("conclusion") == "success"
             for x in deployment.get("steps", [])), "technical deployment incomplete")
    for name in ("Resolve verified production revision", "Build and validate Worker package",
                 "Deploy verified revision", "Verify workers.dev health",
                 "Verify deployed Worker health and production edge route",
                 "Record verified production-current status for deployment reconciliation"):
        step(deployment, name, "success")
    step(source, "Verify deployed rewrite provider", "success")
    step(source, "Run deployed newsroom smoke", "failure")
    need([x.get("name") for x in source.get("steps", []) if x.get("conclusion") == "failure"] ==
         ["Run deployed newsroom smoke"], "additional ordinary source-job failure")
    deploy_lines = line_list(deploy_logs)
    receipts = [WORKER_LINE.fullmatch(x) for x in deploy_lines if " Current Version ID:" in x]
    need(len(receipts) == 1 and receipts[0] is not None, "ambiguous exact Worker receipt")
    publication = re.compile(TIME + "Published verified production-current status for exact main " + sha + r"\.")
    need(sum(bool(publication.fullmatch(x)) for x in deploy_lines) == 1, "missing exact production-current publication")
    sl = line_list(source_logs)
    fails = [x for x in sl if FAIL_PREFIX.match(x)]
    need(len(fails) == 1 and (m := FAIL_LINE.fullmatch(fails[0])) is not None,
         "ordinary failed for something other than the sole source transport gate")
    pct, fail, checked, configured, reported_checked, reported_failed = m.groups()
    fail, checked, configured, reported_checked, reported_failed = map(int, [fail, checked, configured, reported_checked, reported_failed])
    need(0 < fail <= checked <= configured and checked == reported_checked and fail == reported_failed
         and fail / checked > .10 and abs(float(pct) - 100 * fail / checked) <= .051,
         "invalid original transport arithmetic")
    need(sum(bool(re.fullmatch(TIME + r"Error: Live newsroom smoke check found 1 failure\(s\):", x)) for x in sl) == 1,
         "original smoke failure summary not singular")
    return {"ordinaryRun": run["id"], "ordinaryAttempt": run["run_attempt"], "deployJob": deployment["id"],
            "failedSourceJob": source["id"], "sourceSha": sha, "worker": receipts[0][1],
            "ordinaryConclusion": "failure", "failure": {"configured": configured, "checked": checked, "failed": fail, "threshold": .10}}


def assert_scheduled_run(run, sha, source_run, source_attempt):
    need(run.get("workflow_id") == SOURCE_ID and run.get("path") == SOURCE_PATH
         and run.get("head_repository", {}).get("full_name") == REPO
         and run.get("head_branch") == "main" and run.get("head_sha") == sha
         and run.get("event") == "schedule" and run.get("id") == source_run
         and run.get("run_attempt") == source_attempt == 1 and run.get("status") == "in_progress",
         "not current naturally scheduled source run")


def source_success(job, logs, original):
    need(job.get("name") == "smoke-live-newsroom" and job.get("status") == "completed"
         and job.get("conclusion") == "success" and integer(job.get("id")), "source job not successful")
    ordered = [step(job, x, "success") for x in (
        "Open exact scheduled composite source receipt", "Verify Cloudflare rewrite provider",
        "Report zero-AI newsroom generation eligibility", "Check live ingestion and both publication sites",
        "Close exact scheduled composite source receipt", "Upload exact composite source receipt")]
    nums = [x.get("number") for x in ordered]
    need(all(integer(x) for x in nums) and nums == sorted(set(nums)), "source proof step order invalid")
    lines = line_list(logs)
    need(not any(FAIL_PREFIX.match(x) for x in lines), "scheduled source has failure")
    matching = [m for x in lines if (m := OK_LINE.fullmatch(x))]
    need(len(matching) == 1, "missing or ambiguous complete strict source success log")
    elapsed, fetched, inserted, healthy, quiet, failed = map(int, matching[0].groups())
    checked = healthy + quiet + failed
    need(fetched > 0 and inserted == 0 and healthy > 0 and checked == original["checked"]
         and failed / checked <= .10, "scheduled source is incomplete, changed scope, or exceeds unchanged threshold")
    warnings = [m for x in lines if (m := WARN_LINE.fullmatch(x))]
    if failed:
        need(len(warnings) == 1 and tuple(map(int, warnings[0].groups())) ==
             (original["configured"], checked, failed), "scheduled transport counts disagree")
    else:
        need(not warnings, "scheduled source counters inconsistent")
    return {"sourceJob": job["id"], "checked": checked, "failed": failed,
            "healthy": healthy, "quiet": quiet, "fetched": fetched, "inserted": inserted, "threshold": .10,
            "elapsedSeconds": elapsed}


def current_main():
    return api("git/ref/heads/main")["object"]["sha"]


def exact_scope(diff):
    need(dict((line.split("\t")[1], line.split("\t")[0]) for line in diff if len(line.split("\t"))==2)
         == EXPECTED_DIFF and len(diff)==len(EXPECTED_DIFF), "marker scope is not exact five-path change")


def context():
    sha = os.environ.get("GITHUB_SHA", "")
    source_id = os.environ.get("GITHUB_RUN_ID", "")
    attempt = os.environ.get("GITHUB_RUN_ATTEMPT", "")
    need(os.environ.get("GITHUB_REPOSITORY") == REPO and os.environ.get("GITHUB_EVENT_NAME") == "schedule"
         and os.environ.get("GITHUB_REF") == "refs/heads/main" and SHA.fullmatch(sha)
         and re.fullmatch(r"[1-9][0-9]{0,19}", source_id) and re.fullmatch(r"[1-9][0-9]{0,19}", attempt),
         "not natural protected schedule context")
    source_id, attempt = int(source_id), int(attempt)
    need(run_cmd(["git","rev-parse","HEAD"]).strip() == sha and current_main() == sha, "stale source main")
    marker = json.loads(pathlib.Path(MARKER).read_text())
    need(marker.get("schema") == 1 and marker.get("scope") == "bills-default-contrast"
         and marker.get("parent") == PARENT and marker.get("originalFailedOrdinary") == 51876997709
         and marker.get("billsRouteBlob") == PINS["src/routes/bills/index.tsx"]
         and marker.get("sourceScriptBlob") == PINS["scripts/news/smoke-live-newsroom.mjs"]
         and marker.get("sourceOriginWrapperBlob") == PINS["scripts/news/worker-origin-canonical-fetch.mjs"]
         and marker.get("sourceIngestBlob") == PINS["src/routes/api/public/hooks/ingest-feeds.ts"], "unknown marker")
    parents = run_cmd(["git","show","-s","--format=%P","HEAD"]).strip().split()
    if parents != [PARENT]:
        raise Skip("Not the exact one-shot marker introduction.")
    diff = run_cmd(["git","diff-tree","--no-commit-id","--name-status","-r","HEAD"]).splitlines()
    exact_scope(diff)
    for p, pin in PINS.items():
        need(run_cmd(["git","rev-parse",f"HEAD:{p}"]).strip() == pin, "source/verifier pin changed")
    assert_scheduled_run(api(f"actions/runs/{source_id}"),sha,source_id,attempt)
    return sha,source_id,attempt


def current_ordinary(sha):
    status = api(f"commits/{sha}/status")
    match = [x for x in status.get("statuses", []) if x.get("context") == "keeptxred-production-current"]
    need(len(match) == 1, "no unique production-current status")
    if match[0].get("state") != "success":
        raise Skip("Production-current status is not successful.")
    target = match[0].get("target_url", "")
    m = re.fullmatch(re.escape(PRODUCTION_PREFIX) + r"([1-9][0-9]{0,19})", target)
    need(m is not None, "production target not exact ordinary URL")
    rid = int(m[1]); run = api(f"actions/runs/{rid}")
    need(run.get("id") == rid and integer(run.get("run_attempt")), "ordinary run identity invalid")
    if run.get("conclusion") == "success":
        raise Skip("Ordinary release succeeded; keep existing normal acceptance path.")
    jobs = rows(api(f"actions/runs/{rid}/attempts/{run['run_attempt']}/jobs"),"jobs")
    deploy = by_name(jobs,"deploy"); source = by_name(jobs,"Post-deploy newsroom smoke")
    need(integer(deploy.get("id")) and integer(source.get("id")), "ordinary job IDs invalid")
    return ordinary_receipt(run,jobs,api(f"actions/jobs/{deploy['id']}/logs",logs=True),
                            api(f"actions/jobs/{source['id']}/logs",logs=True),sha)


def cloudflare(worker):
    account = os.environ.get("CLOUDFLARE_ACCOUNT_ID","")
    token = os.environ.get("CLOUDFLARE_API_TOKEN","")
    need(re.fullmatch(r"[0-9a-f]{32}",account) and token and UUID.fullmatch(worker),"missing exact Worker identity")
    url = f"https://api.cloudflare.com/client/v4/accounts/{account}/workers/scripts/keeptxred-site/deployments"
    request = urllib.request.Request(url,headers={"Authorization":"Bearer "+token,"Accept":"application/json"})
    try:
        with urllib.request.urlopen(request,timeout=15) as response:
            need(response.status==200,"Worker identity HTTP failure")
            payload=json.loads(response.read(1_000_000))
    except (OSError, ValueError) as e:
        raise ValueError("Worker identity lookup failed") from e
    d=payload.get("result",{}).get("deployments",[{}])[0]; versions=d.get("versions")
    need(payload.get("success") is True and UUID.fullmatch(d.get("id","")) and isinstance(versions,list)
         and len(versions)==1 and versions[0].get("percentage")==100 and versions[0].get("version_id")==worker,
         "current Worker is stale, unrelated or split")
    return {"id":d["id"],"worker":worker}


def accepted_job(job, job_name, step_name):
    return job.get("name")==job_name and job.get("status")=="completed" and job.get("conclusion")=="success" and any(
        x.get("name")==step_name and x.get("status")=="completed" and x.get("conclusion")=="success" for x in job.get("steps",[]))


def prior_accepted(sha, source_run):
    for workflow,job_name,step_name in ((461970840,"responsive","Verify repaired default Bills contrast with one public visit"),
                                      (SOURCE_ID,"recover-bills-acceptance","Verify the one recovered default Bills reader")):
        runs=rows(api(f"actions/workflows/{workflow}/runs?head_sha={sha}&branch=main&per_page=100"),"workflow_runs")
        for run in runs:
            need(run.get("head_sha")==sha and integer(run.get("id")) and integer(run.get("run_attempt")), "prior run identity invalid")
            if run["id"]==source_run: continue
            jobs=rows(api(f"actions/runs/{run['id']}/attempts/{run['run_attempt']}/jobs"),"jobs")
            for job in jobs:
                if accepted_job(job,job_name,step_name):
                    raise Skip("Exact current Bills scope already accepted; no repeat.")


def now():
    return dt.datetime.now(dt.timezone.utc).isoformat()


def write_json(path,value):
    pathlib.Path(path).write_text(json.dumps(value,indent=2,sort_keys=True)+"\n")


def output(key,value):
    with open(os.environ["GITHUB_OUTPUT"],"a") as f:
        f.write(f"{key}={value}\n")


def core_equal(saved, live, deploy, run, attempt):
    need(set(saved)=={"schema","scope","sourceRun","sourceAttempt","ordinary","opening","openedAt","pins","closing","closedAt"}
         and saved.get("schema")==1 and saved.get("sourceRun")==run and saved.get("sourceAttempt")==attempt
         and saved.get("ordinary")==live and saved.get("opening")==deploy and saved.get("closing")==deploy
         and saved.get("pins")==PINS and saved.get("scope")=="bills-default-contrast",
         "forged, stale or mismatched composite source receipt")
    try:
        a=dt.datetime.fromisoformat(saved["openedAt"]); b=dt.datetime.fromisoformat(saved["closedAt"])
        need(a.tzinfo is not None and b.tzinfo is not None and a < b and (b-a).total_seconds()<=720,
             "source receipt chronology invalid")
    except (KeyError, TypeError, ValueError) as e:
        raise ValueError("source receipt chronology invalid") from e


def verify_reader_report(report,deployment):
    rr=report.get("rows")
    need(report.get("verificationOnly") is True and report.get("deepBillQuery") is False
         and report.get("filterSubmitted") is False and report.get("worker")==deployment["worker"]
         and report.get("opening")==deployment and report.get("closing")==deployment
         and isinstance(rr,list) and len(rr)==1, "reader evidence is not exact one-case current production")
    x=rr[0]
    need(x.get("origin")=="https://keeptxred.com" and x.get("path")=="/bills" and x.get("width")==390
         and x.get("pass") is True and x.get("searchFocus") is True and x.get("navigations")==1
         and x.get("contrast",{}).get("ratio",0)>=4.5 and x.get("contrast",{}).get("disabled")=="true"
         and x.get("axe",{}).get("violations")==[] and x.get("screenshot")=="public-bills-390.png",
         "reader recovery evidence failed strict scope")
 

def archive_receipt(data, artifact):
    digest=artifact.get("digest","")
    need(type(artifact.get("size_in_bytes")) is int and 0 < len(data) <= 1_000_000
         and len(data)==artifact["size_in_bytes"] and digest=="sha256:"+hashlib.sha256(data).hexdigest(),
         "original source receipt ZIP digest or size mismatch")
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            infos=z.infolist()
            need(len(infos)==1 and infos[0].filename=="ktr-bills-source-receipt.json"
                 and 0<infos[0].file_size<=64_000 and z.testzip() is None,
                 "source receipt ZIP members or CRC invalid")
            value=json.loads(z.read(infos[0]))
            need(isinstance(value,dict),"original source receipt not an object")
            return value
    except (zipfile.BadZipFile,RuntimeError,KeyError,json.JSONDecodeError) as e:
        raise ValueError("source receipt ZIP invalid") from e


def download_zip(artifact_id):
    need(integer(artifact_id),"source receipt artifact ID invalid")
    try:
        p=subprocess.run(["gh","api","--allow-escape-sequences",f"repos/{REPO}/actions/artifacts/{artifact_id}/zip"],
                         capture_output=True,timeout=35,check=False,env=dict(os.environ,GH_PAGER="cat",NO_COLOR="1",CLICOLOR="0"))
    except (OSError,subprocess.TimeoutExpired) as e:
        raise ValueError("authenticated original source receipt unavailable") from e
    need(p.returncode==0 and 0<len(p.stdout)<=1_000_000,"authenticated original source receipt download failed")
    return p.stdout


def main():
    mode=sys.argv[1]
    sha,source_run,attempt=context()
    prior_accepted(sha,source_run)
    native=current_ordinary(sha)
    deployment=cloudflare(native["worker"])
    if mode=="open":
        write_json(sys.argv[2],{"schema":1,"scope":"bills-default-contrast","sourceRun":source_run,"sourceAttempt":attempt,
                   "ordinary":native,"opening":deployment,"openedAt":now(),"pins":PINS})
        output("eligible","true")
    elif mode=="close":
        saved=json.loads(pathlib.Path(sys.argv[2]).read_text())
        need("closing" not in saved and "closedAt" not in saved,"duplicate source receipt")
        saved.update({"closing":deployment,"closedAt":now()})
        core_equal(saved,native,deployment,source_run,attempt)
        write_json(sys.argv[3],saved)
        output("ready","true")
    elif mode=="verify":
        artifacts=rows(api(f"actions/runs/{source_run}/artifacts?name=bills-strict-source-recovery-{source_run}-{attempt}&per_page=100"),"artifacts")
        need(len(artifacts)==1 and artifacts[0].get("name")==f"bills-strict-source-recovery-{source_run}-{attempt}"
             and artifacts[0].get("expired") is False and integer(artifacts[0].get("id"))
             and re.fullmatch(r"sha256:[0-9a-f]{64}",artifacts[0].get("digest",""))
             and artifacts[0].get("workflow_run")=={"id":source_run,"repository_id":1281403466,"head_repository_id":1281403466,"head_branch":"main","head_sha":sha}, "source receipt artifact absent or ambiguous")
        saved=archive_receipt(download_zip(artifacts[0]["id"]),artifacts[0])
        core_equal(saved,native,deployment,source_run,attempt)
        write_json(sys.argv[2],saved)
        jobs=rows(api(f"actions/runs/{source_run}/attempts/{attempt}/jobs"),"jobs")
        smoke=by_name(jobs,"smoke-live-newsroom");coverage=by_name(jobs,"flyover-coverage")
        need(coverage.get("status")=="completed" and coverage.get("conclusion")=="success","natural coverage job not successful")
        need(integer(smoke.get("id")),"invalid natural source job ID")
        proof=source_success(smoke,api(f"actions/jobs/{smoke['id']}/logs",logs=True),native["failure"])
        # Workflow order plus exact within-job timestamps bind source invocation to the captured Worker.
        executed=by_name(smoke["steps"],"Check live ingestion and both publication sites")
        try:
            start=dt.datetime.fromisoformat(executed["started_at"].replace("Z","+00:00"))
            stop=dt.datetime.fromisoformat(executed["completed_at"].replace("Z","+00:00"))
            opened=dt.datetime.fromisoformat(saved["openedAt"]);closed=dt.datetime.fromisoformat(saved["closedAt"])
            need(opened<=start+dt.timedelta(seconds=2) and stop<=closed+dt.timedelta(seconds=2) and start<=stop,
                 "source invocation is not between Worker identity captures")
        except (KeyError,TypeError,ValueError) as e:
            raise ValueError("native source step lacks trustworthy timestamps") from e
        need(current_main()==sha and cloudflare(native["worker"])==deployment,"current production moved before reader")
        saved.update({"naturalStrictSource":proof,"sourceReceiptArtifact":artifacts[0]["id"],
                      "sourceReceiptDigest":artifacts[0]["digest"],"originalOrdinaryStillFailed":True})
        write_json(sys.argv[3],saved)
        output("worker",native["worker"])
        output("verified","true")
    elif mode=="verify-close":
        original=json.loads(pathlib.Path(sys.argv[2]).read_text())
        validated=json.loads(pathlib.Path(sys.argv[3]).read_text())
        core_equal(original,native,deployment,source_run,attempt)
        need(all(validated.get(k)==v for k,v in original.items()) and validated.get("originalOrdinaryStillFailed") is True
             and validated.get("naturalStrictSource",{}).get("threshold")==.10
             and integer(validated.get("sourceReceiptArtifact")) and re.fullmatch(r"sha256:[0-9a-f]{64}",validated.get("sourceReceiptDigest","")),
             "validated composite receipt changed")
        report=json.loads(pathlib.Path(sys.argv[4]).read_text())
        verify_reader_report(report,deployment)
        need(current_main()==sha and cloudflare(native["worker"])==deployment,"current production moved after reader")
        validated["readerClosedAt"]=now()
        validated["readerDeployment"]=deployment
        validated["actualReaderVerified"]=True
        write_json(sys.argv[3],validated)
    else:
        raise ValueError("unknown composite recovery mode")



def self_test():
    from copy import deepcopy
    ts="2026-12-26T01:29:25.5666273Z "
    sha="a"*40; worker="07685a42-cd03-4bc6-919f-9e5278d30e1d"
    def svc(name,number,result="success"):
        return {"name":name,"number":number,"status":"completed","conclusion":result}
    deploy={"name":"deploy","id":1,"status":"completed","conclusion":"success","steps":[svc(n,i+1) for i,n in enumerate((
      "Resolve verified production revision","Build and validate Worker package","Deploy verified revision","Verify workers.dev health",
      "Verify deployed Worker health and production edge route","Record verified production-current status for deployment reconciliation"))]}
    bad_source={"name":"Post-deploy newsroom smoke","id":2,"status":"completed","conclusion":"failure",
                "steps":[svc("Verify deployed rewrite provider",1),svc("Run deployed newsroom smoke",2,"failure")]}
    dispatch={"name":"Dispatch existing guarded newsroom after verified deployment","id":3,"status":"completed","conclusion":"skipped"}
    jobs=[deploy,bad_source,dispatch]
    run={"workflow_id":ORDINARY_ID,"path":ORDINARY_PATH,"id":11,"run_attempt":1,"head_repository":{"full_name":REPO},
         "head_branch":"main","head_sha":sha,"event":"workflow_run","status":"completed","conclusion":"failure"}
    dl=ts+"Current Version ID: "+worker+"\n"+ts+"Published verified production-current status for exact main "+sha+"."
    sl=ts+"FAIL feed ingestion: ingest-feeds transport failure ratio is 19.3% (11/57 attempted); configured=131 checked=57 failed=11 direct=47/98 directFailed=2 google=10/33 googleFailed=9; failed sources: marked upstream\n"+ts+"Error: Live newsroom smoke check found 1 failure(s):"
    original=ordinary_receipt(run,jobs,dl,sl,sha)
    assert original["worker"]==worker and original["failure"]=={"configured":131,"checked":57,"failed":11,"threshold":.10}
    schedule={"workflow_id":SOURCE_ID,"path":SOURCE_PATH,"id":99,"run_attempt":1,"head_repository":{"full_name":REPO},
              "head_branch":"main","head_sha":sha,"event":"schedule","status":"in_progress"}
    assert_scheduled_run(schedule,sha,99,1)
    names=("Open exact scheduled composite source receipt","Verify Cloudflare rewrite provider",
           "Report zero-AI newsroom generation eligibility","Check live ingestion and both publication sites",
           "Close exact scheduled composite source receipt","Upload exact composite source receipt")
    good={"name":"smoke-live-newsroom","id":88,"status":"completed","conclusion":"success","steps":[svc(n,i+1) for i,n in enumerate(names)]}
    good_log=ts+"WARN ingest-feeds transient transport failures; below 10% outage threshold: configured=131 checked=57 failed=1 Texas Monthly HTTP403\n"+ts+"OK ingest-feeds elapsed=11s fetched=544 inserted=0 healthySources=49 quietSources=7 failedSources=1"
    assert source_success(good,good_log,original["failure"])["checked"]==57
    zero=ts+"OK ingest-feeds elapsed=11s fetched=544 inserted=0 healthySources=50 quietSources=7 failedSources=0"
    assert source_success(good,zero,original["failure"])["failed"]==0
    deploy_id={"id":"bc5bc268-2cc8-4f5e-9a6e-63a24b6eee05","worker":worker}
    saved={"schema":1,"scope":"bills-default-contrast","sourceRun":99,"sourceAttempt":1,"ordinary":original,"opening":deploy_id,
           "closing":deploy_id,"pins":PINS,"openedAt":"2026-12-26T01:29:00+00:00","closedAt":"2026-12-26T01:30:00+00:00"}
    core_equal(saved,original,deploy_id,99,1)
    diff=[v+"\t"+k for k,v in EXPECTED_DIFF.items()];exact_scope(diff)
    report={"verificationOnly":True,"deepBillQuery":False,"filterSubmitted":False,"worker":worker,"opening":deploy_id,"closing":deploy_id,
            "rows":[{"origin":"https://keeptxred.com","path":"/bills","width":390,"pass":True,"searchFocus":True,"navigations":1,
                     "contrast":{"ratio":15.7,"disabled":"true"},"axe":{"violations":[]},"screenshot":"public-bills-390.png"}]}
    verify_reader_report(report,deploy_id)
    def make_zip(name,value):
        b=io.BytesIO()
        with zipfile.ZipFile(b,"w",zipfile.ZIP_DEFLATED) as z:z.writestr(name,value)
        return b.getvalue()
    raw=make_zip("ktr-bills-source-receipt.json",json.dumps(saved))
    meta={"size_in_bytes":len(raw),"digest":"sha256:"+hashlib.sha256(raw).hexdigest()}
    assert archive_receipt(raw,meta)==saved
    already={"name":"responsive","status":"completed","conclusion":"success","steps":[svc("verify",1)]}
    assert accepted_job(already,"responsive","verify")
    assert not accepted_job({**already,"conclusion":"failure"},"responsive","verify")
    assert not accepted_job({**already,"steps":[svc("verify",1,"skipped")]},"responsive","verify")
    neg=[]
    for bad in ({"workflow_id":1},{"path":"unknown"},{"event":"workflow_dispatch"},{"run_attempt":2},{"head_sha":"b"*40},
                {"head_branch":"other"},{"head_repository":{"full_name":"some/fork"}},{"conclusion":"success"},{"status":"in_progress"}):
        neg.append(lambda bad=bad: ordinary_receipt(run|bad,jobs,dl,sl,sha))
    for transform in (
      lambda x:x[0].update(conclusion="failure"),
      lambda x:x[0]["steps"][2].update(conclusion="skipped"),
      lambda x:x[1]["steps"][0].update(conclusion="failure"),
      lambda x:x[2].update(conclusion="success"),lambda x:x.append(deepcopy(x[0]))):
        j=deepcopy(jobs);transform(j);neg.append(lambda j=j:ordinary_receipt(run,j,dl,sl,sha))
    for bad in (dl+"\n"+dl,dl.replace(sha,"b"*40),dl.replace(worker,"bad")):
        neg.append(lambda bad=bad:ordinary_receipt(run,jobs,bad,sl,sha))
    for bad in (sl.replace("FAIL feed ingestion:","FAIL other:"),sl.replace("19.3%","9.3%"),sl.replace("(11/57 attempted)","(1/57 attempted)"),
                sl+"\n"+ts+"FAIL other: error",sl.replace("1 failure(s)","2 failure(s)"),sl.replace("checked=57","checked=48")):
        neg.append(lambda bad=bad:ordinary_receipt(run,jobs,dl,bad,sha))
    for bad in ({"event":"workflow_dispatch"},{"run_attempt":2},{"head_sha":"b"*40},{"workflow_id":99},{"head_branch":"other"},{"status":"completed"}):
        neg.append(lambda bad=bad:assert_scheduled_run(schedule|bad,sha,99,bad.get("run_attempt",1)))
    for bad in ({"conclusion":"failure"},{"status":"in_progress"},{"name":"other"}):
        neg.append(lambda bad=bad:source_success(good|bad,good_log,original["failure"]))
    for which in (0,3,4,5):
        g=deepcopy(good);g["steps"][which]["conclusion"]="skipped";neg.append(lambda g=g:source_success(g,good_log,original["failure"]))
    g=deepcopy(good);g["steps"][3]["number"]=1;neg.append(lambda:source_success(g,good_log,original["failure"]))
    for bad in (good_log.replace("healthySources=49","healthySources=40"),good_log.replace("failedSources=1","failedSources=9"),
                good_log.replace("fetched=544","fetched=0"),good_log.replace("inserted=0","inserted=1"),
                good_log.replace("configured=131","configured=130"),good_log.replace("checked=57","checked=39"),
                good_log+"\n"+good_log,good_log+"\n"+ts+"FAIL other: error",zero.replace("quietSources=7","quietSources=6")):
        neg.append(lambda bad=bad:source_success(good,bad,original["failure"]))
    for bad in ({"sourceRun":98},{"sourceAttempt":2},{"scope":"other"},{"ordinary":original|{"sourceSha":"b"*40}},
                {"opening":deploy_id|{"worker":"other"}},{"closing":deploy_id|{"id":"other"}},{"pins":{}},
                {"closedAt":"2026-12-26T01:28:00+00:00"},{"forged":"extra"}):
        neg.append(lambda bad=bad:core_equal(saved|bad,original,deploy_id,99,1))
    for bad in (diff[:-1],diff+["M\tunrelated"],diff+[diff[0]]):
        neg.append(lambda bad=bad:exact_scope(bad))
    for bad in ({"deepBillQuery":True},{"filterSubmitted":True},{"opening":deploy_id|{"id":"stale"}},{"rows":[]},{"rows":report["rows"]*2}):
        neg.append(lambda bad=bad:verify_reader_report(report|bad,deploy_id))
    for bad in ({"pass":False},{"navigations":2},{"contrast":{"ratio":3.4,"disabled":"true"}},{"axe":{"violations":["contrast"]}},{"path":"/other"}):
        r=report|{"rows":[report["rows"][0]|bad]};neg.append(lambda r=r:verify_reader_report(r,deploy_id))
    neg.append(lambda:archive_receipt(raw+b"x",meta))
    neg.append(lambda:archive_receipt(raw,meta|{"digest":"sha256:"+"0"*64}))
    for name,value in (("../ktr-bills-source-receipt.json",json.dumps(saved)),("ktr-bills-source-receipt.json","not json")):
        rb=make_zip(name,value);mb={"size_in_bytes":len(rb),"digest":"sha256:"+hashlib.sha256(rb).hexdigest()}
        neg.append(lambda rb=rb,mb=mb:archive_receipt(rb,mb))
    for n,f in enumerate(neg):
        try:f()
        except (ValueError,TypeError,KeyError):continue
        raise AssertionError("unsafe composite control accepted "+str(n))
    print(f"Exact failed ordinary and natural source receipts, one-shot scope and duplicate checks passed; {len(neg)} negative composite controls rejected")


if __name__=="__main__":
    try:
        if sys.argv[1:]==["--self-test"]:
            self_test()
        else:
            main()
    except Skip as e:
        print(str(e))
        if len(sys.argv)>1 and sys.argv[1] in {"open","close"}:
            output("eligible" if sys.argv[1]=="open" else "ready","false")
        elif len(sys.argv)>1 and sys.argv[1]=="verify":
            output("verified","false")
        elif len(sys.argv)>1 and sys.argv[1]=="verify-close":
            sys.exit(2)
    except (ValueError,KeyError,TypeError,IndexError,OSError) as e:
        print("Composite proof refused: "+str(e),file=sys.stderr)
        sys.exit(2)
