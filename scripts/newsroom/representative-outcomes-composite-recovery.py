"""Exact representative outcome reader recovery, only after existing natural strict source smoke.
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
SCOPE = "representative-ten-outcomes"
PARENT = "52140bd65cee7cae3d5cfaa804eaf6f6b2e3659e"
ORIGINAL_FAILED = 51924795074
ORIGINAL_WORKER = "e2c3a9b2-b156-44e6-a854-94dcc52f620d"
MARKER = "scripts/newsroom/pending-representative-outcomes-recovery.json"
SCRIPT = "scripts/newsroom/representative-outcomes-composite-recovery.py"
LEDGER = "scripts/authority/representative-reviewed-outcomes-ledger.json"
HOUSE_LEDGER = "scripts/authority/representative-house-portrait-ledger.json"
ROSTER = "src/data/texas-legislators.generated.ts"
INVENTORY = "docs/operations/representative-authority-inventory.json"
PINS = {
    "src/data/representatives.ts": "b5aabfdc6c1c7dedafae61b9ea521e5ee05869e3",
    "src/data/texas-legislators.generated.ts": "9eda3e517ca76c5c342595c486bc4061afb6a1a5",
    "docs/operations/representative-authority-inventory.json": "c478961cd08a8d6add64d695b99e071ac69a3626",
    "scripts/authority/representative-house-portrait-ledger.json": "6fc2606f1f3c578df8bdf10656963c8d79049603",
    "scripts/authority/representative-reviewed-outcomes-ledger.json": "823ec9d0485d73f8ae8d84312a4b63c23d2dbb69",
    "scripts/authority/verify-representative-pilot-production.py": "c05c8a4a38a29042c99911b1a43bb99bbddd6f04",
    "scripts/authority/verify-representative-reviewed-outcomes-browser.mjs": "fc0498fc168336b36d36ff72a12cfb73c3f99b3c",
    "src/lib/representative-reviewed-outcomes.ts": "41820e818560d989cd57e77481e51462841c3a7e",
    "src/lib/representative-reviewed-research.ts": "793b8e7faa33b4a9eb6b669710ab25107383d270",
    "src/components/representative-primary-source-research.tsx": "f8e6851f1717afe6e63334f6e73eeea37e25d73d",
    "src/data/representative-research-script2.json": "a78ef20aab67399fb4fcb03afe3160be775e09b5",
    "src/data/representative-research-pilot.json": "2b07a1180077e45b09e3b9366d26db605d9b3f80",
    "src/routes/representatives.tsx": "b08f40d6693a2432c4e3ce4c61f68a9513b445bb",
    "src/routes/representatives.$representativeSlug.tsx": "5a6ae5990c6cbba4865862a523aa994bbf92b1c9",
    "src/routes/sitemap-representatives[.]xml.ts": "f20b16942455dac5926bd97df3836b0d7d3342d7",
    "scripts/news/smoke-live-newsroom.mjs": "3b8cbd4d43c87fa0e98d7e879de349ea8e9f8504",
    "scripts/news/worker-origin-canonical-fetch.mjs": "de455a96202ad6793fc74ed526ce5a279e63483e",
    "src/routes/api/public/hooks/ingest-feeds.ts": "9c8ccc2a1b745d5e9c215b19bd1a65d3679f9889",
    "scripts/newsroom/bills-composite-recovery.py": "9b122fa4fe5ab14ddf4ceb180f359190e228e9e1",
    "scripts/newsroom/house-rights-composite-recovery.py": "8e4771bdaf400a163567fc1f287160d450ab8b1e",
    "src/lib/ingest-selection-identity.ts": "f99f7a5f3c90a23c413de1e5f8f8a9609e936c7c",
    "scripts/news/ingestion-selection-identity.mjs": "43613bed26665bad66ff9cae0fa2d9290d118e83",
    "scripts/news/ingestion-selection-identity.check.mjs": "4d046cf475c19ef75ebc049d05490bcd2c01e28a",
    "src/lib/ingest-source-window.ts": "e23be4f4ad344fe69f0ba2cb50b6d33cfcaf913d",
    "scripts/news/ingestion-transport-health.mjs": "46ed1e7f606d46a7d6f5a84fa30e4547557d0842",
    "scripts/news/validate-relayed-google-rotation.test.mjs": "869a793061655bf68de3f586070010fec63ed810"
}
EXPECTED_DIFF = {"scripts/newsroom/pending-representative-outcomes-recovery.json":"M","scripts/newsroom/representative-outcomes-composite-recovery.py":"M","src/routes/api/public/hooks/ingest-feeds.ts":"M","src/lib/ingest-selection-identity.ts":"A","scripts/news/smoke-live-newsroom.mjs":"M","scripts/news/ingestion-selection-identity.mjs":"A","scripts/news/ingestion-selection-identity.check.mjs":"A",".github/workflows/verify-live-civic-guide-14-19.yml":"M","scripts/newsroom/verify-4426-natural-scope.py":"M","scripts/news/validate-relayed-google-rotation.test.mjs":"M"}
SOURCE_STEPS = ("Open exact scheduled representative outcome source receipt","Verify Cloudflare rewrite provider",
                "Report zero-AI newsroom generation eligibility","Check live ingestion and both publication sites",
                "Close exact scheduled representative outcome source receipt","Upload exact representative outcome source receipt")


def load_ledger():
    value=json.loads(pathlib.Path(LEDGER).read_text())
    rr=value["routes"]
    need(len(rr)==111 and len({r["slug"] for r in rr})==111 and sum(len(r["affected"]) for r in rr)==255
         and sum(r["baselineSitemap"] for r in rr)==92 and len(value["exactStatusMap"])==10,
         "not exact 111-route, 255-row, ten-key representative cohort")
    return rr


def validate_marker(marker):
    need(marker.get("schema")==1 and marker.get("scope")==SCOPE and marker.get("parent")==PARENT
         and marker.get("originalFailedOrdinary")==ORIGINAL_FAILED and marker.get("originalFailedWorker")==ORIGINAL_WORKER
         and marker.get("pins")==PINS and set(marker)=={"schema","scope","parent","originalFailedOrdinary","originalFailedWorker","pins","notes"},
         "unknown or forged exact representative outcome marker")


def exact_scope(diff):
    need(len(diff)==len(EXPECTED_DIFF) and dict((line.split("\t")[1],line.split("\t")[0]) for line in diff if len(line.split("\t"))==2)==EXPECTED_DIFF,
         "not the exact ten-path source identity and central recovery revision")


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
        raise Skip("Not exact one-shot representative outcome marker introduction.")
    validate_marker(json.loads(pathlib.Path(MARKER).read_text()))
    exact_scope(base.run_cmd(["git","diff-tree","--no-commit-id","--name-status","-r","HEAD"]).splitlines())
    for path,pin in PINS.items():
        need(base.run_cmd(["git","rev-parse",f"HEAD:{path}"]).strip()==pin,"rights or strict source pin changed")
    base.assert_scheduled_run(api(f"actions/runs/{source_id}"),sha,source_id,1)
    return sha,source_id,1


def strict_int(x):
    return type(x) is int and x>=0


def digest_json(x):
    return hashlib.sha256(json.dumps(x,separators=(",",":"),ensure_ascii=False).encode()).hexdigest()


def identity_hash(x):
    return isinstance(x,str) and re.fullmatch(r"[0-9a-f]{64}",x) is not None


def exact_dict(x,keys):
    return isinstance(x,dict) and set(x)==set(keys)


def validate_selection_receipt(r):
    keys=("schema","algorithm","slotMillis","directSlot","googleSlot","supplementalPerRun","googlePerRun","startedAt","endedAt","manifest","manifestSha256","selected","counts","proofSha256")
    need(exact_dict(r,keys) and identity_hash(r["proofSha256"]),"missing strict source identity receipt fields")
    unsigned={k:v for k,v in r.items() if k!="proofSha256"}
    need(digest_json(unsigned)==r["proofSha256"],"source identity receipt digest mismatch")
    need(type(r["schema"]) is int and r["schema"]==1 and r["algorithm"]=="rotated-direct-v1/google-loaded-order-v1" and r["slotMillis"]==1800000
         and r["supplementalPerRun"]==12 and r["googlePerRun"]==10,"source rotation contract changed")
    start,end=r["startedAt"],r["endedAt"]
    need(strict_int(start) and strict_int(end) and start<=end and end-start<=180000,"source request chronology invalid")
    lo,hi=start//1800000,end//1800000;ds,gs=r["directSlot"],r["googleSlot"]
    need(strict_int(ds) and lo<=ds<=hi,"direct source slot outside exact request")
    m=r["manifest"];need(exact_dict(m,("directCore","directSupplemental","google"))
         and all(isinstance(v,list) and all(identity_hash(x) for x in v) for v in m.values()),"invalid ordered source hashes")
    all_keys=m["directCore"]+m["directSupplemental"]+m["google"]
    need(0<len(all_keys)<=500 and len(set(all_keys))==len(all_keys) and identity_hash(r["manifestSha256"])
         and digest_json(m)==r["manifestSha256"],"configured source identity duplicate or digest mismatch")
    windows=max(1,(len(m["directSupplemental"])+11)//12);offset=ds%windows*12
    direct=m["directCore"]+m["directSupplemental"][offset:offset+12]
    if len(m["google"])<=10:
        need(gs is None,"nonrotating Google slot invalid");google=m["google"]
    else:
        need(strict_int(gs) and lo<=gs<=ds<=hi and ds-gs<=1,"Google slot invalid")
        google=[m["google"][(gs*10+i)%len(m["google"])] for i in range(10)]
    expected=[(key,"direct") for key in direct]+[(key,"google") for key in google]
    rr=r["selected"]
    need(isinstance(rr,list) and len(rr)==len(expected),"source selected identity matrix incomplete")
    for x,(key,cls) in zip(rr,expected):
        need(exact_dict(x,("key","class","status","count","attempts")) and x["key"]==key and x["class"]==cls
             and strict_int(x["status"]) and (x["status"]==0 or 100<=x["status"]<=599)
             and strict_int(x["count"]) and strict_int(x["attempts"]) and x["attempts"]>=1,"source selected identity/class/order/status invalid")
    need(len({x["key"] for x in rr})==len(rr),"duplicate source selected identity")
    ok=lambda x:200<=x["status"]<300
    counts={"configured":len(all_keys),"checked":len(rr),"directConfigured":len(m["directCore"])+len(m["directSupplemental"]),
        "directChecked":len(direct),"directDeferred":len(m["directSupplemental"])-(len(direct)-len(m["directCore"])),
        "directWindows":windows,"googleConfigured":len(m["google"]),"googleChecked":len(google),
        "healthy":sum(ok(x) and x["count"]>0 for x in rr),"quiet":sum(ok(x) and x["count"]==0 for x in rr),"failed":sum(not ok(x) for x in rr)}
    need(exact_dict(r["counts"],counts) and all(strict_int(r["counts"][k]) and r["counts"][k]==v for k,v in counts.items())
         and counts["checked"]>0,"source count/status denominator mismatch")
    return r


def strict_json(value):
    def pairs(items):
        r={}
        for k,v in items:
            need(k not in r,"duplicate JSON field");r[k]=v
        return r
    return json.loads(value,object_pairs_hook=pairs)


def source_identity_from_log(lines,execution):
    pattern=re.compile(base.TIME+r"INFO strict-ingest-source-identity-v1 (\{.*\})")
    found=[m[1] for x in lines if (m:=pattern.fullmatch(x))]
    need(len(found)==1 and len(found[0])<=100000,"missing/duplicate or oversized complete source identity receipt")
    r=validate_selection_receipt(strict_json(found[0]))
    a=dt.datetime.fromisoformat(execution["started_at"].replace("Z","+00:00"));b=dt.datetime.fromisoformat(execution["completed_at"].replace("Z","+00:00"))
    need(a.tzinfo is not None and b.tzinfo is not None and a<=b
         and a.timestamp()*1000-2000<=r["startedAt"]<=r["endedAt"]<=b.timestamp()*1000+2000,
         "source identity outside authenticated existing step")
    return r


def compatible_selection(original,natural):
    validate_selection_receipt(original);validate_selection_receipt(natural)
    need(all(original[k]==natural[k] for k in ("schema","algorithm","slotMillis","supplementalPerRun","googlePerRun","manifestSha256"))
         and original["manifest"]==natural["manifest"],"ordered configured source identity changed")
    a,b=original["counts"],natural["counts"]
    need(a["failed"]/a["checked"]>.10 and b["failed"]/b["checked"]<=.10,
         "strict original failure/natural success policy invalid")


def validate_ordinary(run,jobs,deploy_logs,source_logs,sha,ledger,rights=None):
    native=base.ordinary_receipt(run,jobs,deploy_logs,source_logs,sha)
    step(by_name(jobs,"deploy"),"Certify representative pilot on Worker and public hostname","success")
    lines=base.line_list(deploy_logs)
    rights=rights if rights is not None else json.loads(pathlib.Path(HOUSE_LEDGER).read_text())["cohort"]
    need(len(rights)==146 and len({r["slug"] for r in rights})==146,"wrong House rights ledger")
    pattern=re.compile(base.TIME+r"PASS /representatives/([a-z0-9-]+): exact House portrait not rendered; official office source retained")
    actual=Counter(m[1] for line in lines if (m:=pattern.fullmatch(line)))
    need(actual==Counter({r["slug"]:2 for r in rights}),"missing/duplicate exact raw House rights profile receipt")
    directory=re.compile(base.TIME+r"PASS directory 146 exact House links and no prohibited portrait render")
    sitemap=re.compile(base.TIME+r"PASS representative sitemap: 145 certified URLs, non-ready excluded; directory indexable")
    need(sum(bool(directory.fullmatch(line)) for line in lines)==2 and sum(bool(sitemap.fullmatch(line)) for line in lines)==2,"missing exact directory/sitemap reader receipt")
    p=re.compile(base.TIME+r"PASS exact reviewed outcome rows ([a-z0-9-]+) ([0-9]+)")
    got=[(m[1],int(m[2])) for line in lines if (m:=p.fullmatch(line))]
    expected=Counter({(r["slug"],len(r["affected"])):2 for r in ledger})
    need(got and got[0]==("a-j-louderback",1) and Counter(got[1:])==expected,"wrong/missing/duplicate exact 111 paired raw outcomes")
    identity=source_identity_from_log(base.line_list(source_logs),step(by_name(jobs,"Post-deploy newsroom smoke"),"Run deployed newsroom smoke","failure"))
    need(all(identity["counts"][k]==native["failure"][k] for k in ("configured","checked","failed")),"original strict matrix contradicts actual failed receipt")
    native["selectionReceipt"]=identity
    native["rightsRaw"]={"profiles":146,"originCases":292,"directoryCases":2,"representativeSitemap":145}
    native["outcomeRaw"]={"profiles":111,"originCases":222,"correctionsPerOrigin":255,"preexistingOpeningReader":"a-j-louderback"}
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


def source_success(job,logs,native):
    need(job.get("name")=="smoke-live-newsroom" and job.get("status")=="completed" and job.get("conclusion")=="success" and integer(job.get("id")),"natural source job not successful")
    ordered=[step(job,name,"success") for name in SOURCE_STEPS]
    nums=[x.get("number") for x in ordered]
    need(all(integer(x) for x in nums) and nums==sorted(set(nums)),"natural source proof step order invalid")
    lines=base.line_list(logs)
    need(not any(base.FAIL_PREFIX.match(x) for x in lines),"scheduled source contains failure")
    identity=source_identity_from_log(lines,step(job,"Check live ingestion and both publication sites","success"))
    compatible_selection(native["selectionReceipt"],identity)
    matches=[m for x in lines if (m:=base.OK_LINE.fullmatch(x))]
    need(len(matches)==1,"missing exact strict source success")
    elapsed,fetched,inserted,healthy,quiet,failed=map(int,matches[0].groups())
    checked=healthy+quiet+failed;counts=identity["counts"]
    need(fetched>0 and inserted==0 and healthy>0 and checked==counts["checked"] and healthy==counts["healthy"]
         and quiet==counts["quiet"] and failed==counts["failed"] and failed/checked<=.10,"strict natural source counts or threshold invalid")
    warnings=[m for x in lines if (m:=base.WARN_LINE.fullmatch(x))]
    if failed:
        need(len(warnings)==1 and tuple(map(int,warnings[0].groups()))==(counts["configured"],checked,failed),"source counters disagree")
    else:
        need(not warnings,"source counters inconsistent")
    return {"sourceJob":job["id"],"checked":checked,"failed":failed,"healthy":healthy,"quiet":quiet,"fetched":fetched,
            "inserted":inserted,"threshold":.10,"elapsedSeconds":elapsed,"selectionReceipt":identity,
            "sameOrderedConfiguration":True,"differentWindowDoesNotProveSpecificFeedRecovery":True}


def visited(job,name,step_name):
    return job.get("name")==name and any(s.get("name")==step_name and s.get("status")=="completed"
        and s.get("conclusion") in ("success","failure","cancelled") for s in job.get("steps",[]))


def no_repeat(sha,source_run):
    for workflow,job_name,step_name in (
        (461970840,"responsive","Verify exact reviewed outcome 111-route browser scope in serial groups"),
        (SOURCE_ID,"recover-representative-outcomes-acceptance","Verify the recovered exact 111 representative outcome routes")):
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
            need(len(files)==1 and files[0].filename=="ktr-representative-outcomes-source-receipt.json"
                 and 0<files[0].file_size<=64_000 and z.testzip() is None,"source ZIP unsafe member or CRC")
            value=json.loads(z.read(files[0]))
            need(isinstance(value,dict),"source receipt not object")
            return value
    except (zipfile.BadZipFile,RuntimeError,KeyError,json.JSONDecodeError) as e:
        raise ValueError("invalid original source receipt ZIP") from e


def verify_group(report,deployment,sha,ordinary,source_run,cases,hashes,idx):
    full={**deployment,"sha":sha}
    need(report.get("group")==idx and report.get("sha")==sha and report.get("worker")==deployment["worker"]
         and report.get("opening")==full and report.get("closing")==full and report.get("stop") is False
         and report.get("verificationOnly") is True and report.get("relatedCardsEvidenceOnly") is True
         and [report.get(k) for k in ("rosterHash","inventoryHash","ledgerHash")]==hashes
         and str(report.get("run",{}).get("ordinaryDeployRun"))==str(ordinary) and str(report.get("run",{}).get("id"))==str(source_run)
         and str(report.get("run",{}).get("attempt"))=="1","reader group identity mismatch")
    origins={"https://keeptxred.com","https://keeptxred-site.freddy-coppola.workers.dev"}
    by_slug={r["slug"]:r for r in cases};rr=report.get("rows",[])
    need(len(rr)==2*len(cases) and {(r.get("slug"),r.get("origin")) for r in rr}=={(s,o) for s in by_slug for o in origins},"reader group cohort incomplete or duplicate")
    need(set(report.get("sitemap",{}))==origins and all(x.get("expectedSiteCases")==111 and x.get("urls")==145 for x in report["sitemap"].values()),"reader sitemap proof mismatch")
    labels={"author":"Author","coauthor":"Coauthor","sponsor":"Sponsor in receiving chamber","cosponsor":"Cosponsor"}
    for row in rr:
        c=by_slug[row["slug"]]
        need(row.get("pass") is True and row.get("http")==200 and row.get("navigations")==1,"reader HTTP/navigation failed")
        for mode in ("raw","rendered"):
            d=row[mode];values=d["rows"]
            need(d.get("canonical")==[c["canonical"]] and d.get("h1")==[c["name"]] and d.get("main")==1 and len(d.get("robots",[]))==1
                 and ("noindex" not in d["robots"][0])==c["baselineSitemap"] and d["robots"][0].startswith(c["baselineExpectedRobots"])
                 and c["officialMember"] in d.get("links",[]) and len(values)==c["recordCount"]
                 and sum(x["law"] for x in values)==c["becameLawCount"] and Counter(x["role"] for x in values)==c["roles"]
                 and Counter(x["status"] for x in values)==c["afterOutcome"] and all(x["roleText"]==labels[x["role"]] for x in values),"reader original metadata, role or outcome changed")
            for e in c["affected"]:
                match=[x for x in values if x["bill"]==e["bill"] and x["key"]==e["bill"] and x["session"]==e["session"] and x["role"]==e["role"]
                       and x["date"]==e["lastActionDate"] and x["legislature"]==e["legislature"] and x["law"]==e["becameLaw"] and x["links"]==[e["source"]]]
                need(len(match)==1 and match[0]["status"]==e["expected"],"exact reader outcome source/date/role missing")
        need(row["raw"]["rows"]==row["rendered"]["rows"],"hydrated outcome mismatch")
        widths=row.get("viewports",[])
        need(len(widths)==3 and {v.get("width") for v in widths}=={1366,390,320},"reader viewport scope incomplete")
        for v in widths:
            need(v.get("scroll",99999)<=v["width"] and v.get("body",99999)<=v["width"] and v.get("axe",{}).get("passes",0)>0
                 and v.get("axe",{}).get("violations")==[] and isinstance(v.get("screenshot"),str),"reader viewport/axe failed")


def verify_groups(path,deployment,sha,ordinary,source_run,ledger,hashes):
    counts=(24,24,24,24,15);corrections=(52,57,51,59,36);start=0
    for i,count in enumerate(counts,1):
        group=ledger[start:start+count];start+=count
        need(len(group)==count and sum(len(x["affected"]) for x in group)==corrections[i-1],"wrong exact reader group ledger")
        report=json.loads((pathlib.Path(path)/f"group-{i}"/"report.json").read_text())
        verify_group(report,deployment,sha,ordinary,source_run,group,hashes,i)
    need(start==111,"incomplete group scope")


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
        name=f"representative-outcomes-strict-source-recovery-{source_run}-{attempt}"
        artifacts=rows(api(f"actions/runs/{source_run}/artifacts?name={name}&per_page=100"),"artifacts")
        need(len(artifacts)==1 and artifacts[0].get("name")==name and artifacts[0].get("expired") is False and integer(artifacts[0].get("id"))
             and re.fullmatch(r"sha256:[0-9a-f]{64}",artifacts[0].get("digest","")) and artifacts[0].get("workflow_run")==
             {"id":source_run,"repository_id":1281403466,"head_repository_id":1281403466,"head_branch":"main","head_sha":sha},"missing or ambiguous original natural source artifact")
        saved=archive_receipt(base.download_zip(artifacts[0]["id"]),artifacts[0]);core_equal(saved,native,deployment,source_run,attempt)
        base.write_json(sys.argv[2],saved)
        jobs=rows(api(f"actions/runs/{source_run}/attempts/{attempt}/jobs"),"jobs")
        smoke=by_name(jobs,"smoke-live-newsroom");coverage=by_name(jobs,"flyover-coverage")
        need(coverage.get("status")=="completed" and coverage.get("conclusion")=="success" and integer(smoke.get("id")),"natural source/coverage did not complete")
        proof=source_success(smoke,api(f"actions/jobs/{smoke['id']}/logs",logs=True),native)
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
        proof=validated.get("naturalStrictSource",{})
        compatible_selection(native["selectionReceipt"],proof["selectionReceipt"])
        need(proof.get("sameOrderedConfiguration") is True and proof.get("differentWindowDoesNotProveSpecificFeedRecovery") is True,"natural source compatibility claim invalid")
        hashes=[hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest() for p in (ROSTER,INVENTORY,LEDGER)]
        verify_groups(sys.argv[4],deployment,sha,native["ordinaryRun"],source_run,ledger,hashes)
        need(base.current_main()==sha and base.cloudflare(native["worker"])==deployment,"current production moved after reader")
        validated.update({"readerClosedAt":base.now(),"readerDeployment":deployment,"actualReaderVerified":True})
        base.write_json(sys.argv[3],validated)
    else: raise ValueError("unknown rights recovery mode")


def self_test():
    ts="2026-12-26T08:38:51.6356109Z ";sha="a"*40;worker=ORIGINAL_WORKER
    ledger=[{"slug":"a-j-louderback","affected":[{}]}]+[{"slug":f"member-{i}","affected":[{}]*(3 if i<34 else 2)} for i in range(110)]
    rights=[{"slug":f"house-{i}"} for i in range(146)]
    cfg={k:[hashlib.sha256((k+str(i)).encode()).hexdigest() for i in range(n)] for k,n in (("directCore",35),("directSupplemental",63),("google",33))}
    def resign(r):
        unsigned={k:v for k,v in r.items() if k!="proofSha256"}
        return {**unsigned,"proofSha256":digest_json(unsigned)}
    def fixture_identity(slot,failed):
        offset=slot%6*12;direct=cfg["directCore"]+cfg["directSupplemental"][offset:offset+12]
        google=[cfg["google"][(slot*10+i)%33] for i in range(10)]
        selected=[{"key":key,"class":cls,"status":503 if i<failed else 200,"count":0 if i<failed else 1,"attempts":1}
            for i,(key,cls) in enumerate([(k,"direct") for k in direct]+[(k,"google") for k in google])]
        count={"configured":131,"checked":len(selected),"directConfigured":98,"directChecked":len(direct),"directDeferred":98-len(direct),"directWindows":6,
               "googleConfigured":33,"googleChecked":10,"healthy":len(selected)-failed,"quiet":0,"failed":failed}
        return resign({"schema":1,"algorithm":"rotated-direct-v1/google-loaded-order-v1","slotMillis":1800000,"directSlot":slot,"googleSlot":slot,
             "supplementalPerRun":12,"googlePerRun":10,"startedAt":slot*1800000+1000,"endedAt":slot*1800000+2500,
             "manifest":cfg,"manifestSha256":digest_json(cfg),"selected":selected,"counts":count})
    original_identity=fixture_identity(5,11);natural_identity=fixture_identity(6,1);zero_identity=fixture_identity(6,0)
    compatible_selection(original_identity,natural_identity)
    assert original_identity["counts"]["checked"]==48 and natural_identity["counts"]["checked"]==57
    def identity_line(r):return ts+"INFO strict-ingest-source-identity-v1 "+json.dumps(r,separators=(",",":"))+"\n"
    old_time={"started_at":"1970-01-01T02:30:00Z","completed_at":"1970-01-01T02:30:03Z"}
    new_time={"started_at":"1970-01-01T03:00:00Z","completed_at":"1970-01-01T03:00:03Z"}
    def svc(name,n,result="success"):return {"name":name,"number":n,"status":"completed","conclusion":result}
    deploy={"name":"deploy","id":1,"status":"completed","conclusion":"success","steps":[svc(n,i+1) for i,n in enumerate((
        "Resolve verified production revision","Build and validate Worker package","Deploy verified revision","Verify workers.dev health",
        "Verify deployed Worker health and production edge route","Record verified production-current status for deployment reconciliation",
        "Certify representative pilot on Worker and public hostname"))]}
    bad_source={"name":"Post-deploy newsroom smoke","id":2,"status":"completed","conclusion":"failure","steps":[svc("Verify deployed rewrite provider",1),{**svc("Run deployed newsroom smoke",2,"failure"),**old_time}]}
    dispatch={"name":"Dispatch existing guarded newsroom after verified deployment","id":3,"status":"completed","conclusion":"skipped"}
    jobs=[deploy,bad_source,dispatch];run={"workflow_id":ORDINARY_ID,"path":base.ORDINARY_PATH,"id":11,"run_attempt":1,"head_repository":{"full_name":REPO},"head_branch":"main","head_sha":sha,"event":"workflow_run","status":"completed","conclusion":"failure"}
    dl=ts+"Current Version ID: "+worker+"\n"+ts+"Published verified production-current status for exact main "+sha+".\n"+ts+"PASS exact reviewed outcome rows a-j-louderback 1\n"
    for _ in (1,2):
        dl+="\n".join(ts+"PASS /representatives/"+r["slug"]+": exact House portrait not rendered; official office source retained" for r in rights)+"\n"
        dl+="\n".join(ts+"PASS exact reviewed outcome rows "+r["slug"]+" "+str(len(r["affected"])) for r in ledger)+"\n"
        dl+=ts+"PASS directory 146 exact House links and no prohibited portrait render\n"+ts+"PASS representative sitemap: 145 certified URLs, non-ready excluded; directory indexable\n"
    sl=identity_line(original_identity)+ts+"FAIL feed ingestion: ingest-feeds transport failure ratio is 22.9% (11/48 attempted); configured=131 checked=48 failed=11 direct=38/98 directFailed=1 google=10/33 googleFailed=10; failed sources: marked upstream\n"+ts+"Error: Live newsroom smoke check found 1 failure(s):"
    def validate(r=run,j=jobs,d=dl,x=sl):return validate_ordinary(r,j,d,x,sha,ledger,rights)
    native=validate();assert native["outcomeRaw"]=={"profiles":111,"originCases":222,"correctionsPerOrigin":255,"preexistingOpeningReader":"a-j-louderback"}
    assert native["failure"]=={"configured":131,"checked":48,"failed":11,"threshold":.10}
    schedule={"workflow_id":SOURCE_ID,"path":base.SOURCE_PATH,"id":99,"run_attempt":1,"head_repository":{"full_name":REPO},"head_branch":"main","head_sha":sha,"event":"schedule","status":"in_progress"}
    base.assert_scheduled_run(schedule,sha,99,1)
    good={"name":"smoke-live-newsroom","id":88,"status":"completed","conclusion":"success","steps":[{**svc(n,i+1),**new_time} for i,n in enumerate(SOURCE_STEPS)]}
    good_log=identity_line(natural_identity)+ts+"WARN ingest-feeds transient transport failures; below 10% outage threshold: configured=131 checked=57 failed=1 Texas Monthly HTTP403\n"+ts+"OK ingest-feeds elapsed=11s fetched=544 inserted=0 healthySources=56 quietSources=0 failedSources=1"
    assert source_success(good,good_log,native)["checked"]==57
    zero=identity_line(zero_identity)+ts+"OK ingest-feeds elapsed=11s fetched=544 inserted=0 healthySources=57 quietSources=0 failedSources=0"
    assert source_success(good,zero,native)["failed"]==0
    dep={"id":"bc5bc268-2cc8-4f5e-9a6e-63a24b6eee05","worker":worker}
    saved={"schema":1,"scope":SCOPE,"sourceRun":99,"sourceAttempt":1,"ordinary":native,"opening":dep,"closing":dep,"pins":PINS,"openedAt":"2026-12-26T08:38:00+00:00","closedAt":"2026-12-26T08:39:00+00:00"}
    core_equal(saved,native,dep,99,1)
    marker={"schema":1,"scope":SCOPE,"parent":PARENT,"originalFailedOrdinary":ORIGINAL_FAILED,"originalFailedWorker":ORIGINAL_WORKER,"pins":PINS,"notes":"Exact"}
    validate_marker(marker);diff=[v+"\t"+k for k,v in EXPECTED_DIFF.items()];exact_scope(diff)
    def make_zip(name,value):
        b=io.BytesIO()
        with zipfile.ZipFile(b,"w",zipfile.ZIP_DEFLATED) as z:z.writestr(name,value)
        return b.getvalue()
    raw=make_zip("ktr-representative-outcomes-source-receipt.json",json.dumps(saved));meta={"size_in_bytes":len(raw),"digest":"sha256:"+hashlib.sha256(raw).hexdigest()}
    assert archive_receipt(raw,meta)==saved
    e={"bill":"HB 265","session":"2","role":"author","lastActionDate":"2025-09-02","legislature":89,"becameLaw":False,"source":"https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=HB265","expected":"Received by Senate; not enacted"}
    c={"slug":"a-j-louderback","name":"A.J. Louderback","canonical":"https://keeptxred.com/representatives/a-j-louderback","baselineSitemap":True,"baselineExpectedRobots":"index,follow","officialMember":"https://house.texas.gov/members/123","recordCount":1,"becameLawCount":0,"roles":{"author":1},"afterOutcome":{e["expected"]:1},"affected":[e]}
    d={"canonical":[c["canonical"]],"h1":[c["name"]],"main":1,"robots":["index,follow"],"links":[c["officialMember"]],"rows":[{"bill":e["bill"],"key":e["bill"],"session":e["session"],"role":"author","roleText":"Author","date":e["lastActionDate"],"legislature":89,"law":False,"links":[e["source"]],"status":e["expected"]}]}
    origins=("https://keeptxred.com","https://keeptxred-site.freddy-coppola.workers.dev")
    records=[{"slug":c["slug"],"origin":o,"pass":True,"http":200,"navigations":1,"raw":d,"rendered":d,"viewports":[{"width":w,"scroll":w,"body":w,"axe":{"passes":9,"violations":[]},"screenshot":f"fixture-{w}.png"} for w in (1366,390,320)]} for o in origins]
    hashes=["1"*64,"2"*64,"3"*64]
    report={"group":1,"sha":sha,"worker":worker,"opening":{**dep,"sha":sha},"closing":{**dep,"sha":sha},"verificationOnly":True,"relatedCardsEvidenceOnly":True,"stop":False,
            "rosterHash":hashes[0],"inventoryHash":hashes[1],"ledgerHash":hashes[2],"run":{"ordinaryDeployRun":"11","id":"99","attempt":"1"},"rows":records,"sitemap":{o:{"expectedSiteCases":111,"urls":145} for o in origins}}
    def verify(r=report):verify_group(r,dep,sha,11,99,[c],hashes,1)
    verify()
    assert visited({"name":"responsive","steps":[svc("x",1)]},"responsive","x")
    assert visited({"name":"responsive","steps":[svc("x",1,"failure")]},"responsive","x")
    assert not visited({"name":"responsive","steps":[svc("x",1,"skipped")]},"responsive","x")
    neg=[]
    for bad in ({"workflow_id":1},{"event":"workflow_dispatch"},{"run_attempt":2},{"head_sha":"b"*40},{"conclusion":"success"},{"head_branch":"other"}):neg.append(lambda bad=bad:validate(r={**run,**bad}))
    neg += [lambda:validate(j=[{**deploy,"conclusion":"failure"},bad_source,dispatch]),lambda:validate(d=dl.replace("PASS directory 146 exact House links and no prohibited portrait render","missing")),
            lambda:validate(d=dl.replace("PASS /representatives/house-0:","PASS /representatives/missing:")),
            lambda:validate(d=dl.replace("PASS exact reviewed outcome rows member-0 3","PASS exact reviewed outcome rows member-0 2")),
            lambda:validate(d=dl.replace(ts+"PASS exact reviewed outcome rows a-j-louderback 1\n","",1)),
            lambda:validate(d=dl+ts+"PASS exact reviewed outcome rows member-0 3\n"),lambda:validate(x=sl+"\n"+ts+"FAIL wrong reader")]
    for bad in ({"event":"workflow_dispatch"},{"run_attempt":2},{"head_sha":"b"*40},{"workflow_id":1}):neg.append(lambda bad=bad:base.assert_scheduled_run({**schedule,**bad},sha,99,1))
    for bad in (good_log.replace("failedSources=1","failedSources=11"),good_log.replace("quietSources=0","quietSources=1"),good_log.replace("inserted=0","inserted=1"),good_log+"\n"+ts+"FAIL another",good_log.replace("configured=131","configured=130")):neg.append(lambda bad=bad:source_success(good,bad,native))
    neg.append(lambda:source_success({**good,"steps":good["steps"][:-1]},good_log,native))
    for bad in ({"closing":{**dep,"id":"stale"}},{"scope":"other"},{"sourceRun":98},{"pins":{}},{"sourceAttempt":2},{"forged":"extra"}):neg.append(lambda bad=bad:core_equal({**saved,**bad},native,dep,99,1))
    for bad in ({"parent":"b"*40},{"scope":"bills-default-contrast"},{"originalFailedOrdinary":8},{"pins":{}}):neg.append(lambda bad=bad:validate_marker({**marker,**bad}))
    for bad in (diff[:-1],diff+["M\tunrelated"],diff+[diff[0]]):neg.append(lambda bad=bad:exact_scope(bad))
    for bad in ({"opening":{**dep,"sha":"b"*40}},{"rows":[]},{"rows":records*2},{"ledgerHash":"4"*64},{"group":2},{"relatedCardsEvidenceOnly":False},{"run":{"id":"98","ordinaryDeployRun":"11","attempt":"1"}}):neg.append(lambda bad=bad:verify({**report,**bad}))
    for bad in ({"navigations":2},{"pass":False},{"viewports":records[0]["viewports"][:-1]},{"raw":{**d,"rows":[{**d["rows"][0],"status":"Passed"}]}},{"raw":{**d,"robots":["noindex,follow"]}}):neg.append(lambda bad=bad:verify({**report,"rows":[{**records[0],**bad}]+records[1:]}))
    neg += [lambda:archive_receipt(raw+b"x",meta),lambda:archive_receipt(raw,{**meta,"digest":"sha256:"+"0"*64})]
    wrong=make_zip("../ktr-representative-outcomes-source-receipt.json",json.dumps(saved))
    neg.append(lambda:archive_receipt(wrong,{"size_in_bytes":len(wrong),"digest":"sha256:"+hashlib.sha256(wrong).hexdigest()}))
    neg += [lambda:validate(x=sl.replace(identity_line(original_identity),"")),lambda:validate(x=sl+identity_line(original_identity)),
            lambda:source_success(good,good_log.replace(identity_line(natural_identity),""),native),
            lambda:source_success(good,good_log+identity_line(natural_identity),native),
            lambda:source_success(good,good_log.replace(identity_line(natural_identity),identity_line(original_identity)),native)]
    import copy
    def change(r,fn):
        x=copy.deepcopy(r);fn(x);return resign(x)
    for fn in (lambda x:x["selected"].reverse(),lambda x:x["selected"][0].update({"class":"google"}),
               lambda x:x["selected"][0].update({"status":200 if x["selected"][0]["status"]==503 else 503}),
               lambda x:x["selected"][0].update({"attempts":0}),lambda x:x["selected"].append(x["selected"][0]),
               lambda x:x.update({"directSlot":x["directSlot"]+1}),lambda x:x.update({"googleSlot":x["googleSlot"]-1}),
               lambda x:x["counts"].update({"checked":48}),lambda x:x["counts"].update({"healthy":99}),
               lambda x:x["manifest"]["google"].reverse(),lambda x:x["manifest"]["directCore"].append(x["manifest"]["directCore"][0]),
               lambda x:x.update({"algorithm":"generic"}),lambda x:x.update({"manifestSha256":"0"*64})):
        neg.append(lambda fn=fn:validate_selection_receipt(change(natural_identity,fn)))
    other=copy.deepcopy(natural_identity);other["manifest"]["google"]=list(reversed(other["manifest"]["google"]))
    other["manifestSha256"]=digest_json(other["manifest"])
    off=other["googleSlot"]*10%33
    for i,k in enumerate([other["manifest"]["google"][(off+i)%33] for i in range(10)]):
        other["selected"][-10+i]["key"]=k
    other=resign(other);validate_selection_receipt(other)
    neg.append(lambda:compatible_selection(original_identity,other))
    neg.append(lambda:compatible_selection(original_identity,fixture_identity(6,11)))
    for n,test in enumerate(neg):
        try:test()
        except (ValueError,KeyError,TypeError,IndexError):continue
        raise AssertionError(f"Unsafe representative composite control accepted {n}")
    print(f"Exact 111/255 raw outcome and 292 rights receipt, natural strict source, marker, original ZIP and reader group positives passed; {len(neg)} negatives rejected")


if __name__=="__main__":
    try:
        if sys.argv[1:]==["--self-test"]:self_test()
        elif sys.argv[1:]==["--check-selection-witnesses"]:
            pair=strict_json(sys.stdin.read());need(isinstance(pair,list) and len(pair)==2,"exact witness pair required")
            compatible_selection(*pair);print("Independently verified exact Node witness pair")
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
        print("representative outcome composite proof refused: "+str(e),file=sys.stderr)
        sys.exit(2)
