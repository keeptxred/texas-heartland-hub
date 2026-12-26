"""Exact House rights reader recovery, only after existing natural strict source smoke.
Reuse immutable original ordinary and source identity logic from the pinned Bills helper;
do not activate, alter or relabel the Bills lane, production or source invocation.
"""
import datetime as dt
import hashlib
import importlib.util
import io
import json
import os
import pathlib
import re
import sys
import zipfile
from collections import Counter
from urllib.parse import urlparse

spec = importlib.util.spec_from_file_location("pinned_bills_composite", pathlib.Path(__file__).with_name("bills-composite-recovery.py"))
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)
need, integer, api, rows, by_name, step = base.need, base.integer, base.api, base.rows, base.by_name, base.step
Skip = base.Skip
REPO, SOURCE_ID, ORDINARY_ID = base.REPO, base.SOURCE_ID, base.ORDINARY_ID
SCOPE = "representative-house-rights"
PARENT = "cd8480634c47f2895c73719ea176fee3e81f8f99"
ORIGINAL_FAILED = 51912876974
ORIGINAL_WORKER = "11ee5496-baa8-4b58-9f6a-01b0bdfe9ca6"
MARKER = "scripts/newsroom/pending-house-rights-recovery.json"
SCRIPT = "scripts/newsroom/house-rights-composite-recovery.py"
LEDGER = "scripts/authority/representative-house-portrait-ledger.json"
ROSTER = "src/data/texas-legislators.generated.ts"
PINS = {
    "src/data/representatives.ts": "b5aabfdc6c1c7dedafae61b9ea521e5ee05869e3",
    "src/data/texas-legislators.generated.ts": "9eda3e517ca76c5c342595c486bc4061afb6a1a5",
    "docs/operations/representative-authority-inventory.json": "c478961cd08a8d6add64d695b99e071ac69a3626",
    "scripts/authority/representative-house-portrait-ledger.json": "6fc2606f1f3c578df8bdf10656963c8d79049603",
    "scripts/authority/verify-representative-pilot-production.py": "afa3e3e249ea6aa1f7d088c7de1cb83e62536c60",
    "scripts/authority/verify-representative-house-portrait-browser.mjs": "4c231e9682f08571dd4368c8e069ad676b67d0e1",
    "scripts/news/smoke-live-newsroom.mjs": "e797a897f065f97a409072047d643da4ea941458",
    "scripts/news/worker-origin-canonical-fetch.mjs": "de455a96202ad6793fc74ed526ce5a279e63483e",
    "src/routes/api/public/hooks/ingest-feeds.ts": "b919e66c888e57ec57c03da05ecd5681fb02e744",
    "scripts/newsroom/bills-composite-recovery.py": "9b122fa4fe5ab14ddf4ceb180f359190e228e9e1"
}
EXPECTED_DIFF = {MARKER:"A",SCRIPT:"A",base.SOURCE_PATH:"M",base.BROWSER_PATH:"M","scripts/newsroom/verify-4426-natural-scope.py":"M"}
SOURCE_STEPS = ("Open exact scheduled House rights source receipt","Verify Cloudflare rewrite provider",
                "Report zero-AI newsroom generation eligibility","Check live ingestion and both publication sites",
                "Close exact scheduled House rights source receipt","Upload exact House rights source receipt")


def load_ledger():
    value=json.loads(pathlib.Path(LEDGER).read_text())
    rr=value["cohort"]
    need(len(rr)==146 and len({r["slug"] for r in rr})==146 and sum(r["baselineSitemap"] for r in rr)==116,
         "not the exact current House rights cohort")
    return rr


def validate_marker(marker):
    need(marker.get("schema")==1 and marker.get("scope")==SCOPE and marker.get("parent")==PARENT
         and marker.get("originalFailedOrdinary")==ORIGINAL_FAILED and marker.get("originalFailedWorker")==ORIGINAL_WORKER
         and marker.get("pins")==PINS and set(marker)=={"schema","scope","parent","originalFailedOrdinary","originalFailedWorker","pins","notes"},
         "unknown or forged exact House rights marker")


def exact_scope(diff):
    need(len(diff)==len(EXPECTED_DIFF) and dict((line.split("\t")[1],line.split("\t")[0]) for line in diff if len(line.split("\t"))==2)==EXPECTED_DIFF,
         "not the exact five-path rights recovery marker")


def context():
    sha=os.environ.get("GITHUB_SHA","")
    source_id=os.environ.get("GITHUB_RUN_ID","")
    attempt=os.environ.get("GITHUB_RUN_ATTEMPT","")
    need(os.environ.get("GITHUB_REPOSITORY")==REPO and os.environ.get("GITHUB_EVENT_NAME")=="schedule"
         and os.environ.get("GITHUB_REF")=="refs/heads/main" and base.SHA.fullmatch(sha)
         and re.fullmatch(r"[1-9][0-9]{0,19}",source_id) and attempt=="1","not exact first natural scheduled source context")
    source_id=int(source_id)
    need(base.run_cmd(["git","rev-parse","HEAD"]).strip()==sha and base.current_main()==sha,"stale checked-out main")
    parents=base.run_cmd(["git","show","-s","--format=%P","HEAD"]).strip().split()
    if parents!=[PARENT]:
        raise Skip("Not exact one-shot House rights marker introduction.")
    validate_marker(json.loads(pathlib.Path(MARKER).read_text()))
    exact_scope(base.run_cmd(["git","diff-tree","--no-commit-id","--name-status","-r","HEAD"]).splitlines())
    for path,pin in PINS.items():
        need(base.run_cmd(["git","rev-parse",f"HEAD:{path}"]).strip()==pin,"rights or strict source pin changed")
    base.assert_scheduled_run(api(f"actions/runs/{source_id}"),sha,source_id,1)
    return sha,source_id,1


def validate_ordinary(run,jobs,deploy_logs,source_logs,sha,ledger):
    native=base.ordinary_receipt(run,jobs,deploy_logs,source_logs,sha)
    step(by_name(jobs,"deploy"),"Certify representative pilot on Worker and public hostname","success")
    lines=base.line_list(deploy_logs)
    pattern=re.compile(base.TIME+r"PASS /representatives/([a-z0-9-]+): exact House portrait not rendered; official office source retained")
    actual=Counter(m[1] for line in lines if (m:=pattern.fullmatch(line)))
    need(actual==Counter({r["slug"]:2 for r in ledger}),"missing/duplicate exact raw House rights profile receipt")
    directory=re.compile(base.TIME+r"PASS directory 146 exact House links and no prohibited portrait render")
    sitemap=re.compile(base.TIME+r"PASS representative sitemap: 145 certified URLs, non-ready excluded; directory indexable")
    need(sum(bool(directory.fullmatch(line)) for line in lines)==2 and sum(bool(sitemap.fullmatch(line)) for line in lines)==2,
         "missing exact two-origin directory or sitemap reader receipt")
    native["rightsRaw"]={"profiles":146,"originCases":292,"directoryCases":2,"representativeSitemap":145}
    return native


def current_ordinary(sha,ledger):
    status=api(f"commits/{sha}/status")
    matches=[x for x in status.get("statuses",[]) if x.get("context")=="keeptxred-production-current"]
    need(len(matches)==1 and matches[0].get("state")=="success","missing exact signed current production")
    m=re.fullmatch(re.escape(base.PRODUCTION_PREFIX)+r"([1-9][0-9]{0,19})",matches[0].get("target_url",""))
    need(m is not None,"not exact ordinary production target")
    rid=int(m[1]);run=api(f"actions/runs/{rid}")
    need(run.get("id")==rid and integer(run.get("run_attempt")),"bad original ordinary identity")
    if run.get("conclusion")=="success":
        raise Skip("Ordinary succeeded; normal acceptance path owns this scope.")
    jobs=rows(api(f"actions/runs/{rid}/attempts/{run['run_attempt']}/jobs"),"jobs")
    deploy=by_name(jobs,"deploy");source=by_name(jobs,"Post-deploy newsroom smoke")
    need(integer(deploy.get("id")) and integer(source.get("id")),"invalid original job IDs")
    return validate_ordinary(run,jobs,api(f"actions/jobs/{deploy['id']}/logs",logs=True),api(f"actions/jobs/{source['id']}/logs",logs=True),sha,ledger)


def source_success(job,logs,original):
    need(job.get("name")=="smoke-live-newsroom" and job.get("status")=="completed" and job.get("conclusion")=="success" and integer(job.get("id")),"natural source job not successful")
    ordered=[step(job,name,"success") for name in SOURCE_STEPS]
    nums=[x.get("number") for x in ordered]
    need(all(integer(x) for x in nums) and nums==sorted(set(nums)),"natural source proof order invalid")
    lines=base.line_list(logs)
    need(not any(base.FAIL_PREFIX.match(x) for x in lines),"scheduled source contains failure")
    matches=[m for x in lines if (m:=base.OK_LINE.fullmatch(x))]
    need(len(matches)==1,"missing exact strict source success")
    elapsed,fetched,inserted,healthy,quiet,failed=map(int,matches[0].groups())
    checked=healthy+quiet+failed
    need(fetched>0 and inserted==0 and healthy>0 and checked==original["checked"] and failed/checked<=.10,"strict natural source scope or threshold invalid")
    warnings=[m for x in lines if (m:=base.WARN_LINE.fullmatch(x))]
    if failed:
        need(len(warnings)==1 and tuple(map(int,warnings[0].groups()))==(original["configured"],checked,failed),"source counters disagree")
    else:
        need(not warnings,"source counters inconsistent")
    return {"sourceJob":job["id"],"checked":checked,"failed":failed,"healthy":healthy,"quiet":quiet,"fetched":fetched,
            "inserted":inserted,"threshold":.10,"elapsedSeconds":elapsed}


def visited(job,name,step_name):
    return job.get("name")==name and any(s.get("name")==step_name and s.get("status")=="completed"
        and s.get("conclusion") in ("success","failure","cancelled") for s in job.get("steps",[]))


def no_repeat(sha,source_run):
    for workflow,job_name,step_name in (
        (461970840,"responsive","Verify exact House portrait rights directory and paired profiles"),
        (SOURCE_ID,"recover-house-rights-acceptance","Verify the recovered House rights directory and paired profiles")):
        runs=rows(api(f"actions/workflows/{workflow}/runs?head_sha={sha}&branch=main&per_page=100"),"workflow_runs")
        for run in runs:
            need(run.get("head_sha")==sha and integer(run.get("id")) and integer(run.get("run_attempt")),"prior run identity invalid")
            if run["id"]==source_run: continue
            jobs=rows(api(f"actions/runs/{run['id']}/attempts/{run['run_attempt']}/jobs"),"jobs")
            if any(visited(j,job_name,step_name) for j in jobs):
                raise Skip("Exact current rights reader already attempted; no duplicate reader run.")


def core_equal(saved,native,deployment,run,attempt):
    need(set(saved)=={"schema","scope","sourceRun","sourceAttempt","ordinary","opening","openedAt","pins","closing","closedAt"}
         and saved.get("schema")==1 and saved.get("scope")==SCOPE and saved.get("sourceRun")==run and saved.get("sourceAttempt")==attempt
         and saved.get("ordinary")==native and saved.get("opening")==deployment and saved.get("closing")==deployment and saved.get("pins")==PINS,
         "stale, forged or mismatched exact source receipt")
    opened=dt.datetime.fromisoformat(saved["openedAt"]);closed=dt.datetime.fromisoformat(saved["closedAt"])
    need(opened.tzinfo is not None and closed.tzinfo is not None and opened<closed and (closed-opened).total_seconds()<=720,"source chronology invalid")


def archive_receipt(data,artifact):
    need(type(artifact.get("size_in_bytes")) is int and 0<len(data)<=1_000_000 and len(data)==artifact["size_in_bytes"]
         and artifact.get("digest")=="sha256:"+hashlib.sha256(data).hexdigest(),"source ZIP size/digest mismatch")
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            files=z.infolist()
            need(len(files)==1 and files[0].filename=="ktr-house-rights-source-receipt.json"
                 and 0<files[0].file_size<=64_000 and z.testzip() is None,"source ZIP unsafe member or CRC")
            value=json.loads(z.read(files[0]))
            need(isinstance(value,dict),"source receipt not object")
            return value
    except (zipfile.BadZipFile,RuntimeError,KeyError,json.JSONDecodeError) as e:
        raise ValueError("invalid original source receipt ZIP") from e


def prohibited(v):
    p=urlparse(v)
    return p.scheme=="https" and p.hostname in ("house.texas.gov","www.house.texas.gov") and re.fullmatch(r"/images/members/[0-9]+[.]jpg",p.path)


def verify_reader(report,deployment,sha,ordinary,source_run,ledger,hashes):
    full={**deployment,"sha":sha}
    need(report.get("sha")==sha and report.get("worker")==deployment["worker"] and report.get("opening")==full and report.get("closing")==full
         and report.get("verificationOnly") is True and report.get("externalPortraitRequestsBlocked") is True
         and report.get("rosterHash")==hashes[0] and report.get("ledgerHash")==hashes[1]
         and str(report.get("run",{}).get("ordinaryDeployRun"))==str(ordinary) and str(report.get("run",{}).get("id"))==str(source_run)
         and str(report.get("run",{}).get("attempt"))=="1","reader receipt identity mismatch")
    cases={"/representatives":None,"/representatives/brent-money":next(r for r in ledger if r["slug"]=="brent-money"),
           "/representatives/mano-deayala":next(r for r in ledger if r["slug"]=="mano-deayala")}
    origins={"https://keeptxred.com","https://keeptxred-site.freddy-coppola.workers.dev"}
    rows0=report.get("rows",[])
    need(len(rows0)==6 and {(r.get("path"),r.get("origin")) for r in rows0}=={(p,o) for p in cases for o in origins},"reader scope not exact six cases")
    for row in rows0:
        c=cases[row["path"]]
        need(row.get("pass") is True and row.get("http")==200 and row.get("navigations")==1,"reader HTTP/navigation failed")
        for mode in ("raw","rendered"):
            v=row[mode]
            need(v.get("canonical")==["https://keeptxred.com"+row["path"]] and not any(prohibited(x) for x in v.get("media",[])),"reader canonical or House rights failed")
            if c is None:
                need(v.get("h1")==["TEXAS REPRESENTATIVES"] and len(v.get("cards",[]))==222,"directory identity or list missing")
                for h in ledger:
                    card=[x for x in v["cards"] if x.get("path")=="/representatives/"+h["slug"]]
                    need(len(card)==1 and card[0].get("name")==h["name"] and h["official"] in card[0].get("links",[]) and card[0].get("images")==[],"directory exact House card failed")
            else:
                need(v.get("h1")==[c["name"]] and c["official"] in v.get("links",[]) and len(v.get("robots",[]))==1
                     and ("noindex" not in v["robots"][0])==c["baselineSitemap"],"profile identity or robots failed")
        if c is None:
            need(row.get("directoryInteraction")=={"search":True,"chamber":True,"all222":True,"house146":True},"directory interaction did not pass")
        widths=row.get("viewports",[])
        need(len(widths)==3 and {v.get("width") for v in widths}=={1366,390,320},"reader viewport scope incomplete")
        for v in widths:
            need(v.get("scroll",99999)<=v["width"] and v.get("body",99999)<=v["width"] and v.get("axe",{}).get("passes",0)>0
                 and v.get("axe",{}).get("violations")==[] and isinstance(v.get("screenshot"),str),"reader viewport/axe failed")


def main():
    mode=sys.argv[1];sha,source_run,attempt=context();ledger=load_ledger()
    no_repeat(sha,source_run)
    native=current_ordinary(sha,ledger);deployment=base.cloudflare(native["worker"])
    if mode=="open":
        base.write_json(sys.argv[2],{"schema":1,"scope":SCOPE,"sourceRun":source_run,"sourceAttempt":attempt,
                        "ordinary":native,"opening":deployment,"openedAt":base.now(),"pins":PINS})
        base.output("eligible","true")
    elif mode=="close":
        saved=json.loads(pathlib.Path(sys.argv[2]).read_text())
        need("closing" not in saved and "closedAt" not in saved,"duplicate closing receipt")
        saved.update({"closing":deployment,"closedAt":base.now()});core_equal(saved,native,deployment,source_run,attempt)
        base.write_json(sys.argv[3],saved);base.output("ready","true")
    elif mode=="verify":
        name=f"house-rights-strict-source-recovery-{source_run}-{attempt}"
        artifacts=rows(api(f"actions/runs/{source_run}/artifacts?name={name}&per_page=100"),"artifacts")
        need(len(artifacts)==1 and artifacts[0].get("name")==name and artifacts[0].get("expired") is False and integer(artifacts[0].get("id"))
             and re.fullmatch(r"sha256:[0-9a-f]{64}",artifacts[0].get("digest","")) and artifacts[0].get("workflow_run")==
             {"id":source_run,"repository_id":1281403466,"head_repository_id":1281403466,"head_branch":"main","head_sha":sha},"missing or ambiguous original natural source artifact")
        saved=archive_receipt(base.download_zip(artifacts[0]["id"]),artifacts[0]);core_equal(saved,native,deployment,source_run,attempt)
        base.write_json(sys.argv[2],saved)
        jobs=rows(api(f"actions/runs/{source_run}/attempts/{attempt}/jobs"),"jobs")
        smoke=by_name(jobs,"smoke-live-newsroom");coverage=by_name(jobs,"flyover-coverage")
        need(coverage.get("status")=="completed" and coverage.get("conclusion")=="success" and integer(smoke.get("id")),"natural source/coverage did not complete")
        proof=source_success(smoke,api(f"actions/jobs/{smoke['id']}/logs",logs=True),native["failure"])
        executed=by_name(smoke["steps"],"Check live ingestion and both publication sites")
        start=dt.datetime.fromisoformat(executed["started_at"].replace("Z","+00:00"));stop=dt.datetime.fromisoformat(executed["completed_at"].replace("Z","+00:00"))
        opened=dt.datetime.fromisoformat(saved["openedAt"]);closed=dt.datetime.fromisoformat(saved["closedAt"])
        need(opened<=start+dt.timedelta(seconds=2) and start<=stop and stop<=closed+dt.timedelta(seconds=2),"natural source invocation not bracketed")
        need(base.current_main()==sha and base.cloudflare(native["worker"])==deployment,"current production moved before reader")
        saved.update({"naturalStrictSource":proof,"sourceReceiptArtifact":artifacts[0]["id"],"sourceReceiptDigest":artifacts[0]["digest"],"originalOrdinaryStillFailed":True})
        base.write_json(sys.argv[3],saved);base.output("worker",native["worker"]);base.output("ordinary_run",native["ordinaryRun"]);base.output("verified","true")
    elif mode=="verify-close":
        original=json.loads(pathlib.Path(sys.argv[2]).read_text());validated=json.loads(pathlib.Path(sys.argv[3]).read_text())
        core_equal(original,native,deployment,source_run,attempt)
        need(all(validated.get(k)==v for k,v in original.items()) and validated.get("originalOrdinaryStillFailed") is True
             and validated.get("naturalStrictSource",{}).get("threshold")==.10 and integer(validated.get("sourceReceiptArtifact"))
             and re.fullmatch(r"sha256:[0-9a-f]{64}",validated.get("sourceReceiptDigest","")),"validated source receipt changed")
        report=json.loads(pathlib.Path(sys.argv[4]).read_text())
        hashes=[hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest() for p in (ROSTER,LEDGER)]
        verify_reader(report,deployment,sha,native["ordinaryRun"],source_run,ledger,hashes)
        need(base.current_main()==sha and base.cloudflare(native["worker"])==deployment,"current production moved after reader")
        validated.update({"readerClosedAt":base.now(),"readerDeployment":deployment,"actualReaderVerified":True})
        base.write_json(sys.argv[3],validated)
    else: raise ValueError("unknown rights recovery mode")


def self_test():
    ts="2026-12-26T07:09:34.2658977Z "
    sha="a"*40;worker="11ee5496-baa8-4b58-9f6a-01b0bdfe9ca6"
    ledger=[{"slug":"brent-money","name":"Brent Money","official":"https://house.texas.gov/members/4670","baselineSitemap":True},
            {"slug":"mano-deayala","name":"Mano DeAyala","official":"https://house.texas.gov/members/4135","baselineSitemap":False}]
    ledger += [{"slug":f"member-{i}","name":f"Member {i}","official":f"https://house.texas.gov/members/{i+1}","baselineSitemap":i<115} for i in range(144)]
    def svc(name,n,result="success"):
        return {"name":name,"number":n,"status":"completed","conclusion":result}
    deploy={"name":"deploy","id":1,"status":"completed","conclusion":"success","steps":[svc(n,i+1) for i,n in enumerate((
        "Resolve verified production revision","Build and validate Worker package","Deploy verified revision","Verify workers.dev health",
        "Verify deployed Worker health and production edge route","Record verified production-current status for deployment reconciliation",
        "Certify representative pilot on Worker and public hostname"))]}
    bad_source={"name":"Post-deploy newsroom smoke","id":2,"status":"completed","conclusion":"failure","steps":[svc("Verify deployed rewrite provider",1),svc("Run deployed newsroom smoke",2,"failure")]}
    dispatch={"name":"Dispatch existing guarded newsroom after verified deployment","id":3,"status":"completed","conclusion":"skipped"}
    jobs=[deploy,bad_source,dispatch]
    run={"workflow_id":ORDINARY_ID,"path":base.ORDINARY_PATH,"id":11,"run_attempt":1,"head_repository":{"full_name":REPO},
         "head_branch":"main","head_sha":sha,"event":"workflow_run","status":"completed","conclusion":"failure"}
    dl=ts+"Current Version ID: "+worker+"\n"+ts+"Published verified production-current status for exact main "+sha+".\n"
    for _ in (1,2):
        dl+="\n".join(ts+"PASS /representatives/"+r["slug"]+": exact House portrait not rendered; official office source retained" for r in ledger)+"\n"
        dl+=ts+"PASS directory 146 exact House links and no prohibited portrait render\n"+ts+"PASS representative sitemap: 145 certified URLs, non-ready excluded; directory indexable\n"
    sl=ts+"FAIL feed ingestion: ingest-feeds transport failure ratio is 21.1% (12/57 attempted); configured=131 checked=57 failed=12 direct=47/98 directFailed=2 google=10/33 googleFailed=10; failed sources: marked upstream\n"+ts+"Error: Live newsroom smoke check found 1 failure(s):"
    native=validate_ordinary(run,jobs,dl,sl,sha,ledger)
    assert native["rightsRaw"]=={"profiles":146,"originCases":292,"directoryCases":2,"representativeSitemap":145}
    assert native["failure"]=={"configured":131,"checked":57,"failed":12,"threshold":.10}
    schedule={"workflow_id":SOURCE_ID,"path":base.SOURCE_PATH,"id":99,"run_attempt":1,"head_repository":{"full_name":REPO},"head_branch":"main","head_sha":sha,"event":"schedule","status":"in_progress"}
    base.assert_scheduled_run(schedule,sha,99,1)
    good={"name":"smoke-live-newsroom","id":88,"status":"completed","conclusion":"success","steps":[svc(n,i+1) for i,n in enumerate(SOURCE_STEPS)]}
    good_log=ts+"WARN ingest-feeds transient transport failures; below 10% outage threshold: configured=131 checked=57 failed=1 Texas Monthly HTTP403\n"+ts+"OK ingest-feeds elapsed=11s fetched=544 inserted=0 healthySources=49 quietSources=7 failedSources=1"
    assert source_success(good,good_log,native["failure"])["checked"]==57
    zero=ts+"OK ingest-feeds elapsed=11s fetched=544 inserted=0 healthySources=50 quietSources=7 failedSources=0"
    assert source_success(good,zero,native["failure"])["failed"]==0
    dep={"id":"bc5bc268-2cc8-4f5e-9a6e-63a24b6eee05","worker":worker}
    saved={"schema":1,"scope":SCOPE,"sourceRun":99,"sourceAttempt":1,"ordinary":native,"opening":dep,"closing":dep,"pins":PINS,
           "openedAt":"2026-12-26T07:09:00+00:00","closedAt":"2026-12-26T07:10:00+00:00"}
    core_equal(saved,native,dep,99,1)
    marker={"schema":1,"scope":SCOPE,"parent":PARENT,"originalFailedOrdinary":ORIGINAL_FAILED,"originalFailedWorker":ORIGINAL_WORKER,"pins":PINS,"notes":"Exact"}
    validate_marker(marker)
    diff=[v+"\t"+k for k,v in EXPECTED_DIFF.items()];exact_scope(diff)
    def make_zip(name,value):
        b=io.BytesIO()
        with zipfile.ZipFile(b,"w",zipfile.ZIP_DEFLATED) as z:z.writestr(name,value)
        return b.getvalue()
    raw=make_zip("ktr-house-rights-source-receipt.json",json.dumps(saved));meta={"size_in_bytes":len(raw),"digest":"sha256:"+hashlib.sha256(raw).hexdigest()}
    assert archive_receipt(raw,meta)==saved
    cases={"/representatives":None,"/representatives/brent-money":ledger[0],"/representatives/mano-deayala":ledger[1]}
    records=[]
    for path,c in cases.items():
        for origin in ("https://keeptxred.com","https://keeptxred-site.freddy-coppola.workers.dev"):
            v={"canonical":["https://keeptxred.com"+path],"media":[],"h1":[c["name"] if c else "TEXAS REPRESENTATIVES"]}
            if c is None:
                v["cards"]=[{"path":"/representatives/"+r["slug"],"name":r["name"],"links":[r["official"]],"images":[]} for r in ledger]
                v["cards"] += [{"path":f"/representatives/other-{i}","name":f"Other {i}","links":[],"images":[]} for i in range(76)]
            else:
                v.update({"links":[c["official"]],"robots":["index,follow" if c["baselineSitemap"] else "noindex,follow"]})
            records.append({"path":path,"origin":origin,"pass":True,"http":200,"navigations":1,"raw":v,"rendered":v,
                "directoryInteraction":{"search":True,"chamber":True,"all222":True,"house146":True},
                "viewports":[{"width":w,"scroll":w,"body":w,"axe":{"passes":9,"violations":[]},"screenshot":f"fixture-{w}.png"} for w in (1366,390,320)]})
    report={"sha":sha,"worker":worker,"opening":{**dep,"sha":sha},"closing":{**dep,"sha":sha},"verificationOnly":True,
            "externalPortraitRequestsBlocked":True,"rosterHash":"1"*64,"ledgerHash":"2"*64,"run":{"ordinaryDeployRun":"11","id":"99","attempt":"1"},"rows":records}
    verify_reader(report,dep,sha,11,99,ledger,["1"*64,"2"*64])
    assert visited({"name":"responsive","steps":[svc("x",1)]},"responsive","x")
    assert visited({"name":"responsive","steps":[svc("x",1,"failure")]},"responsive","x")
    assert not visited({"name":"responsive","steps":[svc("x",1,"skipped")]},"responsive","x")
    neg=[]
    for bad in ({"workflow_id":1},{"event":"workflow_dispatch"},{"run_attempt":2},{"head_sha":"b"*40},{"conclusion":"success"},{"head_branch":"other"}):
        neg.append(lambda bad=bad:validate_ordinary({**run,**bad},jobs,dl,sl,sha,ledger))
    neg += [lambda:validate_ordinary(run,[{**deploy,"conclusion":"failure"},bad_source,dispatch],dl,sl,sha,ledger),
            lambda:validate_ordinary(run,jobs,dl.replace("PASS directory 146 exact House links and no prohibited portrait render","missing"),sl,sha,ledger),
            lambda:validate_ordinary(run,jobs,dl.replace("PASS /representatives/brent-money:","PASS /representatives/missing:"),sl,sha,ledger),
            lambda:validate_ordinary(run,jobs,dl,sl+"\n"+ts+"FAIL wrong reader",sha,ledger)]
    for bad in ({"event":"workflow_dispatch"},{"run_attempt":2},{"head_sha":"b"*40},{"workflow_id":1}):
        neg.append(lambda bad=bad:base.assert_scheduled_run({**schedule,**bad},sha,99,1))
    for bad in (good_log.replace("failedSources=1","failedSources=12"),good_log.replace("quietSources=7","quietSources=6"),good_log.replace("inserted=0","inserted=1"),good_log+"\n"+ts+"FAIL another",good_log.replace("configured=131","configured=130")):
        neg.append(lambda bad=bad:source_success(good,bad,native["failure"]))
    neg.append(lambda:source_success({**good,"steps":good["steps"][:-1]},good_log,native["failure"]))
    for bad in ({"closing":{**dep,"id":"stale"}},{"scope":"other"},{"sourceRun":98},{"pins":{}},{"sourceAttempt":2},{"forged":"extra"}):
        neg.append(lambda bad=bad:core_equal({**saved,**bad},native,dep,99,1))
    for bad in ({"parent":"b"*40},{"scope":"bills-default-contrast"},{"originalFailedOrdinary":8},{"pins":{}}):
        neg.append(lambda bad=bad:validate_marker({**marker,**bad}))
    for bad in (diff[:-1],diff+["M\tunrelated"],diff+[diff[0]]):
        neg.append(lambda bad=bad:exact_scope(bad))
    for bad in ({"opening":{**dep,"sha":"b"*40}},{"rows":[]},{"rows":records*2},{"ledgerHash":"3"*64},{"run":{"id":"98","ordinaryDeployRun":"11","attempt":"1"}}):
        neg.append(lambda bad=bad:verify_reader({**report,**bad},dep,sha,11,99,ledger,["1"*64,"2"*64]))
    for bad in ({"navigations":2},{"pass":False},{"viewports":records[0]["viewports"][:-1]},{"raw":{**records[0]["raw"],"media":["https://house.texas.gov/images/members/4670.jpg"]}}):
        neg.append(lambda bad=bad:verify_reader({**report,"rows":[{**records[0],**bad}]+records[1:]},dep,sha,11,99,ledger,["1"*64,"2"*64]))
    neg += [lambda:archive_receipt(raw+b"x",meta),lambda:archive_receipt(raw,{**meta,"digest":"sha256:"+"0"*64})]
    wrong=make_zip("../ktr-house-rights-source-receipt.json",json.dumps(saved))
    neg.append(lambda:archive_receipt(wrong,{"size_in_bytes":len(wrong),"digest":"sha256:"+hashlib.sha256(wrong).hexdigest()}))
    for n,test in enumerate(neg):
        try:test()
        except (ValueError,KeyError,TypeError,IndexError):continue
        raise AssertionError(f"Unsafe House rights composite control accepted {n}")
    print(f"Exact sole-source ordinary failure, raw 292 receipts, natural strict source, marker, artifact and six-reader composite positives passed; {len(neg)} negatives rejected")


if __name__=="__main__":
    try:
        if sys.argv[1:]==["--self-test"]:self_test()
        else:main()
    except Skip as e:
        print(str(e))
        if len(sys.argv)>1 and sys.argv[1] in ("open","close"):
            base.output("eligible" if sys.argv[1]=="open" else "ready","false")
        elif len(sys.argv)>1 and sys.argv[1]=="verify":
            base.output("verified","false")
        elif len(sys.argv)>1 and sys.argv[1]=="verify-close":
            sys.exit(2)
    except (ValueError,KeyError,TypeError,IndexError,OSError) as e:
        print("House rights composite proof refused: "+str(e),file=sys.stderr)
        sys.exit(2)
