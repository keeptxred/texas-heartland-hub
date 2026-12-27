"""Exact HD131 promoted reader recovery, existing natural strict source only.
The preceding failed ordinary remains failed. This marker only verifies an already protected Alma-only promotion.
"""
import copy,datetime as dt,hashlib,importlib.util,io,json,os,pathlib,re,sys,zipfile
from collections import Counter
spec=importlib.util.spec_from_file_location("pinned_central",pathlib.Path(__file__).with_name("representative-outcomes-composite-recovery.py"))
central=importlib.util.module_from_spec(spec);spec.loader.exec_module(central)
base=central.base
need,integer,api,rows,by_name,step=base.need,base.integer,base.api,base.rows,base.by_name,base.step
Skip=base.Skip
REPO,SOURCE_ID,ORDINARY_ID=base.REPO,base.SOURCE_ID,base.ORDINARY_ID
source_identity_from_log=central.source_identity_from_log
compatible_selection=central.compatible_selection
SCOPE="representative-hd131-promoted"
PARENT="cf6da2569b2541144f70541aba4b88689917fc34"
STAGED_ORDINARY=51955377134
STAGED_ARTIFACT=17914668127
STAGED_DIGEST="2ed23b6f7a1e1659262df6af2240b2fbc3865c3eb1b9029c8f29a081eebe3d0a"
STAGED_WORKER="3553734e-cb99-4aec-84e0-1cb95a89fae9"
MARKER="scripts/newsroom/pending-hd131-promotion-recovery.json"
PROMOTION_MARKER="scripts/newsroom/pending-hd131-promotion.json"
STAGE="scripts/authority/pending-hd131-staged-authority.json"
PINS={
  "src/data/representative-authority.ts": "cdb81290ccfcf50ae24626f194dcc784f75c441c",
  "src/data/representative-hd131-reviewed.ts": "a99f7a0130913e9595f61be5297de2b2db654dc8",
  "src/lib/representative-profile-presentation.ts": "e99c3f83c2c7a8b92ef9de28ab557a6531c7577d",
  "src/lib/representative-profile-presentation.test.ts": "4bea2ac40e45579ea1de9ffbde76bb5f57739639",
  "src/routes/representatives.$representativeSlug.tsx": "944d5cde989d8d47b4bcc924963b76f7b9332b78",
  "scripts/legislature/verify-district-route-ownership.mjs": "bca6636d69bce2d6826980300fc7562b9bcc6b68",
  "scripts/authority/verify-hd131-staged-browser.mjs": "fe1cdca64796ba29131a5f563e19e7e10c875c68",
  "scripts/authority/pending-hd131-staged-authority.json": "ef17dd5dfe7c9756dd7252f614b4980e8a5bd0b7",
  "src/data/texas-legislators.generated.ts": "9eda3e517ca76c5c342595c486bc4061afb6a1a5",
  "docs/operations/representative-authority-inventory.json": "42aca4854a148d69ab509a93e6e2c2952ebc7f62",
  "src/lib/representative-quality-gates.ts": "8d7acc315b31b059d86c38f0d456dea5010237d5",
  "scripts/authority/verify-representative-pilot-production.py": "e8064882de135c5ee41788dad700f81e2cbce03a",
  "scripts/authority/representative-house-portrait-ledger.json": "8a389c01110204d4ce2fd37404712d404d182275",
  "scripts/authority/representative-reviewed-outcomes-ledger.json": "823ec9d0485d73f8ae8d84312a4b63c23d2dbb69",
  "src/data/representative-research-script2.json": "a78ef20aab67399fb4fcb03afe3160be775e09b5",
  "src/data/representative-research-pilot.json": "2b07a1180077e45b09e3b9366d26db605d9b3f80",
  "src/lib/representative-reviewed-research.ts": "8425413f2648b869d97757ffa5bd66b72be5ffb2",
  "src/lib/representative-reviewed-outcomes.ts": "41820e818560d989cd57e77481e51462841c3a7e",
  "src/components/representative-primary-source-research.tsx": "9987903591dc3ad30e68c84f9a979d339242db21",
  "src/routes/representatives.tsx": "b08f40d6693a2432c4e3ce4c61f68a9513b445bb",
  "src/routes/sitemap-representatives[.]xml.ts": "f20b16942455dac5926bd97df3836b0d7d3342d7",
  "scripts/newsroom/representative-outcomes-composite-recovery.py": "fc07f8866ec824c0552cde78f19ed91840fcfddd",
  "scripts/newsroom/bills-composite-recovery.py": "9b122fa4fe5ab14ddf4ceb180f359190e228e9e1",
  "scripts/newsroom/house-rights-composite-recovery.py": "8e4771bdaf400a163567fc1f287160d450ab8b1e",
  "scripts/news/smoke-live-newsroom.mjs": "3b8cbd4d43c87fa0e98d7e879de349ea8e9f8504",
  "scripts/news/worker-origin-canonical-fetch.mjs": "de455a96202ad6793fc74ed526ce5a279e63483e",
  "src/routes/api/public/hooks/ingest-feeds.ts": "9c8ccc2a1b745d5e9c215b19bd1a65d3679f9889",
  "src/lib/ingest-selection-identity.ts": "f99f7a5f3c90a23c413de1e5f8f8a9609e936c7c",
  "scripts/news/ingestion-selection-identity.mjs": "43613bed26665bad66ff9cae0fa2d9290d118e83",
  "scripts/news/ingestion-selection-identity.check.mjs": "4d046cf475c19ef75ebc049d05490bcd2c01e28a",
  "src/lib/ingest-source-window.ts": "e23be4f4ad344fe69f0ba2cb50b6d33cfcaf913d",
  "scripts/news/ingestion-transport-health.mjs": "46ed1e7f606d46a7d6f5a84fa30e4547557d0842",
  "src/lib/representative-research-expansion.test.ts": "2d364434bb06328ddac51b7f44ed25d23341cfde",
  "docs/operations/representative-authority-inventory.md": "44a868d33de3679f939d82a46400e5df5bfcb55f",
  ".github/workflows/representative-authority-inventory.yml": "7f17836ce4939ca4192f628a63309b0229e1fa57",
  "scripts/authority/verify-representative-house-portrait-browser.mjs": "4301549a051e1f098f828a2fc2cf449eeeeb6359",
  "scripts/authority/verify-hd131-promoted-browser.mjs": "bd0a1df70867901b0a45a96d3c2d526b57577922",
  "scripts/newsroom/pending-hd131-promotion.json": "d190b6ede85670e452e26068e154d37e435254c4",
  "scripts/authority/verify-representative-reviewed-outcomes-browser.mjs": "467984b7bba9f7b2012914408a4dac3d888045ad",
  "src/lib/representative-hd131-research.ts": "75af6f86033f3c31f078e149065cdacae42d2044",
  "src/lib/representative-hd131-research.test.ts": "606778631b7f931f3dc08d3054e2b202c371fab6",
  "scripts/newsroom/hd130-promotion-composite-recovery.py": "0cc6a637ed5fbb0e2bf7560fd41c550b99c46ca9"
}
EXPECTED_DIFF={
  ".github/workflows/live-newsroom-smoke.yml": "M",
  "scripts/newsroom/verify-4426-natural-scope.py": "M",
  ".github/workflows/verify-live-civic-guide-14-19.yml": "M",
  "scripts/newsroom/hd131-promotion-composite-recovery.py": "A",
  "scripts/newsroom/pending-hd131-promotion-recovery.json": "A"
}
SOURCE_STEPS=("Open exact scheduled HD131 promotion source receipt","Verify Cloudflare rewrite provider","Report zero-AI newsroom generation eligibility","Check live ingestion and both publication sites","Close exact scheduled HD131 promotion source receipt","Upload exact HD131 promotion source receipt")

def validate_marker(m):
    need(set(m)=={"schema","scope","parent","stagedOrdinary","stagedWorker","stagedArtifact","stagedDigest","pins","notes"} and m.get("schema")==1 and m.get("scope")==SCOPE and m.get("parent")==PARENT and m.get("stagedOrdinary")==STAGED_ORDINARY and m.get("stagedWorker")==STAGED_WORKER and m.get("stagedArtifact")==STAGED_ARTIFACT and m.get("stagedDigest")==STAGED_DIGEST and m.get("pins")==PINS,"unknown or forged HD131 promotion marker")

def exact_scope(diff):
    need(len(diff)==len(EXPECTED_DIFF) and dict((l.split("\t")[1],l.split("\t")[0]) for l in diff if len(l.split("\t"))==2)==EXPECTED_DIFF,"not the exact Alma-only promotion revision")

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
        raise Skip("Not exact one-shot HD131 promotion marker introduction.")
    validate_marker(json.loads(pathlib.Path(MARKER).read_text()))
    exact_scope(base.run_cmd(["git","diff-tree","--no-commit-id","--name-status","-r","HEAD"]).splitlines())
    for path,pin in PINS.items():
        need(base.run_cmd(["git","rev-parse",f"HEAD:{path}"]).strip()==pin,"rights or strict source pin changed")
    base.assert_scheduled_run(api(f"actions/runs/{source_id}"),sha,source_id,1)
    return sha,source_id,1


def verify_hd131_raw(logs):
    lines=base.line_list(logs)
    p=re.compile(base.TIME+r"PASS /representatives/alma-allen: status=200 robots=index,follow,max-image-preview:large canonical=https://keeptxred.com/representatives/alma-allen server_html=True")
    h=re.compile(base.TIME+r"PASS /representatives/alma-allen: exact House portrait not rendered; official office source retained")
    need(sum(bool(p.fullmatch(x)) for x in lines)==2 and sum(bool(h.fullmatch(x)) for x in lines)==2,"missing/duplicate exact promoted HD131 raw/index/rights proof")

def verify_raw_cohorts(deploy_logs,ledger,rights=None):
    lines=base.line_list(deploy_logs)
    rights=rights if rights is not None else json.loads(pathlib.Path(central.HOUSE_LEDGER).read_text())["cohort"]
    need(len(rights)==146 and len({r["slug"] for r in rights})==146,"wrong House rights ledger")
    pattern=re.compile(base.TIME+r"PASS /representatives/([a-z0-9-]+): exact House portrait not rendered; official office source retained")
    actual=Counter(m[1] for line in lines if (m:=pattern.fullmatch(line)))
    need(actual==Counter({r["slug"]:2 for r in rights}),"missing/duplicate exact raw House rights profile receipt")
    directory=re.compile(base.TIME+r"PASS directory 146 exact House links and no prohibited portrait render")
    sitemap=re.compile(base.TIME+r"PASS representative sitemap: 148 certified URLs, non-ready excluded; directory indexable")
    need(sum(bool(directory.fullmatch(line)) for line in lines)==2 and sum(bool(sitemap.fullmatch(line)) for line in lines)==2,"missing exact directory/sitemap reader receipt")
    p=re.compile(base.TIME+r"PASS exact reviewed outcome rows ([a-z0-9-]+) ([0-9]+)")
    got=[(m[1],int(m[2])) for line in lines if (m:=p.fullmatch(line))]
    expected=Counter({(r["slug"],len(r["affected"])):2 for r in ledger})
    need(got[:3]==[("alma-allen",7),("mano-deayala",4),("a-j-louderback",1)] and Counter(got[3:])==expected,"wrong/missing/duplicate exact 111 paired raw outcomes")
    return {"rightsRaw":{"profiles":146,"originCases":292,"directoryCases":2,"representativeSitemap":148},"outcomeRaw":{"profiles":111,"originCases":222,"correctionsPerOrigin":255,"preexistingOpeningReader":["alma-allen","mano-deayala","a-j-louderback"]}}

def validate_ordinary(run,jobs,deploy_logs,source_logs,sha,ledger,rights=None):
    native=base.ordinary_receipt(run,jobs,deploy_logs,source_logs,sha)
    step(by_name(jobs,"deploy"),"Certify representative pilot on Worker and public hostname","success")
    native.update(verify_raw_cohorts(deploy_logs,ledger,rights))
    identity=source_identity_from_log(base.line_list(source_logs),step(by_name(jobs,"Post-deploy newsroom smoke"),"Run deployed newsroom smoke","failure"))
    need(all(identity["counts"][k]==native["failure"][k] for k in ("configured","checked","failed")),"original strict matrix contradicts actual failed receipt")
    native["selectionReceipt"]=identity
    return native

def current_ordinary(sha):
    status=api(f"commits/{sha}/status")
    matches=[x for x in status.get("statuses",[]) if x.get("context")=="keeptxred-production-current"]
    need(len(matches)==1 and matches[0].get("state")=="success","missing exact signed current production")
    m=re.fullmatch(re.escape(base.PRODUCTION_PREFIX)+r"([1-9][0-9]{0,19})",matches[0].get("target_url",""))
    need(m is not None,"not exact ordinary production target")
    rid=int(m[1]);run=api(f"actions/runs/{rid}")
    need(run.get("id")==rid and integer(run.get("run_attempt")) and rid!=STAGED_ORDINARY,"bad/stale original ordinary identity")
    if run.get("conclusion")=="success":raise Skip("Ordinary succeeded; normal HD131 promotion acceptance owns scope.")
    jobs=rows(api(f"actions/runs/{rid}/attempts/{run['run_attempt']}/jobs"),"jobs")
    deploy=by_name(jobs,"deploy");source=by_name(jobs,"Post-deploy newsroom smoke")
    need(integer(deploy.get("id")) and integer(source.get("id")),"invalid original job IDs")
    deploylogs=api(f"actions/jobs/{deploy['id']}/logs",logs=True)
    native=validate_ordinary(run,jobs,deploylogs,api(f"actions/jobs/{source['id']}/logs",logs=True),sha,central.load_ledger())
    verify_hd131_raw(deploylogs);native["hd131Raw"]={"originCases":2,"promotedIndex":True,"portraitSuppressed":True}
    return native

def validated_composite_json(value):
    # Source proof digests authenticate the exact logged object field order.
    # Only this newly generated HD131 journal uses ordered serialization;
    # the original source artifact and shared writers remain unchanged.
    return json.dumps(value,indent=2,sort_keys=False)+"\n"

def validate_natural_counts(fetched,inserted,healthy,quiet,failed,counts):
    checked=healthy+quiet+failed
    need(fetched>0 and healthy>0 and checked==counts["checked"] and healthy==counts["healthy"]
         and quiet==counts["quiet"] and failed==counts["failed"] and failed/checked<=.10,"strict natural source counts or threshold invalid")
    need(inserted==0,f"strict natural source receipt refused: observed {inserted} new rows; zero insertion required")
    return checked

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
    counts=identity["counts"]
    checked=validate_natural_counts(fetched,inserted,healthy,quiet,failed,counts)
    warnings=[m for x in lines if (m:=base.WARN_LINE.fullmatch(x))]
    if failed:
        need(len(warnings)==1 and tuple(map(int,warnings[0].groups()))==(counts["configured"],checked,failed),"source counters disagree")
    else:
        need(not warnings,"source counters inconsistent")
    return {"sourceJob":job["id"],"checked":checked,"failed":failed,"healthy":healthy,"quiet":quiet,"fetched":fetched,
            "inserted":inserted,"threshold":.10,"elapsedSeconds":elapsed,"selectionReceipt":identity,
            "sameOrderedConfiguration":True,"differentWindowDoesNotProveSpecificFeedRecovery":True}


def no_repeat(sha,source_run):
    for workflow,job_name,step_name in ((461970840,"responsive","Verify exact promoted HD131 reader on both origins"),(SOURCE_ID,"recover-hd131-promotion-acceptance","Verify recovered exact promoted HD131 reader")):
        runs=rows(api(f"actions/workflows/{workflow}/runs?head_sha={sha}&branch=main&per_page=100"),"workflow_runs")
        for run in runs:
            need(run.get("head_sha")==sha and integer(run.get("id")) and integer(run.get("run_attempt")),"prior run identity invalid")
            if run["id"]==source_run:continue
            jobs=rows(api(f"actions/runs/{run['id']}/attempts/{run['run_attempt']}/jobs"),"jobs")
            if any(central.visited(j,job_name,step_name) for j in jobs):raise Skip("Exact current HD131 reader already attempted.")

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
            need(len(files)==1 and files[0].filename=="ktr-hd131-promotion-source-receipt.json"
                 and 0<files[0].file_size<=64_000 and z.testzip() is None,"source ZIP unsafe member or CRC")
            value=central.strict_json(z.read(files[0]).decode())
            need(isinstance(value,dict),"source receipt not object")
            return value
    except (zipfile.BadZipFile,RuntimeError,KeyError,json.JSONDecodeError) as e:
        raise ValueError("invalid original source receipt ZIP") from e


def load_stage():
    pin=json.loads(pathlib.Path(STAGE).read_text())
    need(pin.get("slug")=="alma-allen" and pin.get("scope")=="representative-hd131-staged" and pin.get("noindex") is True and len(pin.get("rows",[]))==26
        and sum(x["law"] for x in pin["rows"])==13 and len(set(pin.get("sourceUrls",[])))==25 and len(set(pin.get("identityUrls",[])))==3,"wrong exact HD131 staged identity/source/role scope")
    pin={**pin,"scope":SCOPE,"noindex":False,"textMarkers":["Source-backed historical Texas legislative research is available below." if t=="This page is being reviewed for completeness and source verification." else t for t in pin["textMarkers"]]}
    return pin

def verify_reader(report,deployment,sha,ordinary,source_run,pin,hashes):
    full={**deployment,"sha":sha}
    need(report.get("scope")==SCOPE and report.get("sha")==sha and report.get("worker")==deployment["worker"] and report.get("opening")==full and report.get("closing")==full and report.get("stop") is False and report.get("verificationOnly") is True and [report.get(k) for k in ("rosterHash","inventoryHash","markerHash","stageHash")]==hashes and str(report.get("run",{}).get("ordinaryDeployRun"))==str(ordinary) and str(report.get("run",{}).get("id"))==str(source_run) and str(report.get("run",{}).get("attempt"))=="1","HD131 reader identity mismatch")
    rr=report.get("rows",[])
    need(len(rr)==2 and {r.get("origin") for r in rr}=={"https://keeptxred.com","https://keeptxred-site.freddy-coppola.workers.dev"},"wrong HD131 origins")
    for r in rr:
        need(r.get("pass") is True and r.get("http")==200 and r.get("navigations")==1 and r.get("sitemap")=={"entries":148,"exactProfile":1,"exactInventory":True},"HD131 promoted HTTP/sitemap failed")
        for stage in ("raw","rendered"):
            d=r[stage]
            need(d.get("main")==1 and d.get("h1")==[pin["name"]] and d.get("canonical")==[pin["canonical"]] and len(d.get("robots",[]))==1 and d["robots"][0].startswith("index,follow") and d.get("description")==[pin["meta"]] and d.get("sourceLinks")==pin["sourceUrls"] and d.get("images")==0 and d.get("review")==["matched"] and d.get("person")==[{"name":pin["name"],"sameAs":pin["identityUrls"],"description":pin["textMarkers"][0],"alumniOf":[{"@type":"EducationalOrganization","name":"Texas Southern University"},{"@type":"EducationalOrganization","name":"University of Houston"}]}] and all(d.get("schema",[]).count(k)==1 for k in ("WebPage","Person","BreadcrumbList")) and "ProfilePage" not in d.get("schema",[]) and d.get("rows")==pin["rows"] and all(t in d.get("text","") for t in pin["textMarkers"]) and all(l in d.get("links",[]) for l in pin["sourceUrls"]+[pin["financeUrl"],"/districts/texas-house-131","/representatives"]),"HD131 exact reader scope/status/source failed")
        need(len(r.get("reciprocal",[]))==2 and {x.get("path") for x in r["reciprocal"]}==set(pin["reciprocal"]) and all(x.get("http")==200 and x.get("canonical")==["https://keeptxred.com"+x["path"]] and x.get("links") for x in r["reciprocal"]),"HD131 reciprocal source missing")
        widths=r.get("viewports",[])
        need(len(widths)==3 and {v.get("width") for v in widths}=={1366,390,320} and all(v.get("scroll",99999)<=v["width"] and v.get("body",99999)<=v["width"] and v.get("axe",{}).get("passes",0)>0 and v["axe"].get("violations")==[] for v in widths),"HD131 viewport/accessibility failed")

def hashes():
    return [hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest() for p in ("src/data/texas-legislators.generated.ts","docs/operations/representative-authority-inventory.json",PROMOTION_MARKER,STAGE)]

def main():
    mode=sys.argv[1];sha,source_run,attempt=context();pin=load_stage()
    no_repeat(sha,source_run)
    native=current_ordinary(sha);deployment=base.cloudflare(native["worker"])
    if mode=="open":
        base.write_json(sys.argv[2],{"schema":1,"scope":SCOPE,"sourceRun":source_run,"sourceAttempt":attempt,"ordinary":native,"opening":deployment,"openedAt":base.now(),"pins":PINS})
        base.output("eligible","true")
    elif mode=="close":
        saved=json.loads(pathlib.Path(sys.argv[2]).read_text())
        need("closing" not in saved and "closedAt" not in saved,"duplicate closing receipt")
        saved.update({"closing":deployment,"closedAt":base.now()});core_equal(saved,native,deployment,source_run,attempt)
        base.write_json(sys.argv[3],saved);base.output("ready","true")
    elif mode=="verify":
        name=f"hd131-promotion-strict-source-recovery-{source_run}-{attempt}"
        artifacts=rows(api(f"actions/runs/{source_run}/artifacts?name={name}&per_page=100"),"artifacts")
        need(len(artifacts)==1 and artifacts[0].get("name")==name and artifacts[0].get("expired") is False and integer(artifacts[0].get("id")) and re.fullmatch(r"sha256:[0-9a-f]{64}",artifacts[0].get("digest","")) and artifacts[0].get("workflow_run")=={"id":source_run,"repository_id":1281403466,"head_repository_id":1281403466,"head_branch":"main","head_sha":sha},"missing or ambiguous original HD131 source artifact")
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
        pathlib.Path(sys.argv[3]).write_text(validated_composite_json(saved));base.output("worker",native["worker"]);base.output("ordinary_run",native["ordinaryRun"]);base.output("verified","true")
    elif mode=="verify-close":
        original=json.loads(pathlib.Path(sys.argv[2]).read_text());validated=json.loads(pathlib.Path(sys.argv[3]).read_text())
        core_equal(original,native,deployment,source_run,attempt)
        need(all(validated.get(k)==v for k,v in original.items()) and validated.get("originalOrdinaryStillFailed") is True and validated.get("naturalStrictSource",{}).get("threshold")==.10 and integer(validated.get("sourceReceiptArtifact")) and re.fullmatch(r"sha256:[0-9a-f]{64}",validated.get("sourceReceiptDigest","")),"validated source receipt changed")
        proof=validated["naturalStrictSource"];compatible_selection(native["selectionReceipt"],proof["selectionReceipt"])
        need(proof.get("sameOrderedConfiguration") is True and proof.get("differentWindowDoesNotProveSpecificFeedRecovery") is True,"natural source compatibility claim invalid")
        verify_reader(json.loads(pathlib.Path(sys.argv[4]).read_text()),deployment,sha,native["ordinaryRun"],source_run,pin,hashes())
        need(base.current_main()==sha and base.cloudflare(native["worker"])==deployment,"current production moved after reader")
        validated.update({"readerClosedAt":base.now(),"readerDeployment":deployment,"actualReaderVerified":True})
        pathlib.Path(sys.argv[3]).write_text(validated_composite_json(validated))
    else:raise ValueError("unknown HD131 recovery mode")

def self_test():
    central.self_test() # unchanged existing source receipt, chronology and strict ratio controls
    # Recorded natural counts, with a hypothetical zero-new-row positive only.
    counts={"checked":57,"healthy":48,"quiet":6,"failed":3}
    assert validate_natural_counts(714,0,48,6,3,counts)==57
    for actual,expected in (
        ((714,19,48,6,3,counts),"strict natural source receipt refused: observed 19 new rows; zero insertion required"),
        ((714,0,47,6,3,counts),"strict natural source counts or threshold invalid"),
        ((714,19,47,6,3,counts),"strict natural source counts or threshold invalid"),
        ((714,0,42,6,9,{"checked":57,"healthy":42,"quiet":6,"failed":9}),"strict natural source counts or threshold invalid"),
        ((0,0,48,6,3,counts),"strict natural source counts or threshold invalid"),
    ):
        try:
            validate_natural_counts(*actual)
        except ValueError as e:
            assert str(e)==expected
        else:
            raise AssertionError("invalid natural count receipt accepted")
    # A tiny independent signed-matrix fixture uses the real shared validator.
    # It exercises the journal's exact ordered round-trip, not live acceptance.
    def matrix(slot,failed,keys):
        manifest={"directCore":keys,"directSupplemental":[],"google":[]}
        selected=[{"key":key,"class":"direct","status":503 if i<failed else 200,
                   "count":0 if i<failed else 1,"attempts":1} for i,key in enumerate(keys)]
        counts={"configured":len(keys),"checked":len(keys),"directConfigured":len(keys),
                "directChecked":len(keys),"directDeferred":0,"directWindows":1,"googleConfigured":0,
                "googleChecked":0,"healthy":len(keys)-failed,"quiet":0,"failed":failed}
        proof={"schema":1,"algorithm":"rotated-direct-v1/google-loaded-order-v1","slotMillis":1800000,
               "directSlot":slot,"googleSlot":None,"supplementalPerRun":12,"googlePerRun":10,
               "startedAt":slot*1800000+1,"endedAt":slot*1800000+2,"manifest":manifest,
               "manifestSha256":central.digest_json(manifest),"selected":selected,"counts":counts}
        return {**proof,"proofSha256":central.digest_json(proof)}
    keys=["a"*64,"b"*64]
    original_matrix=matrix(1,1,keys)
    natural_matrix=matrix(2,0,keys)
    journal={"ordinary":{"selectionReceipt":original_matrix},
             "naturalStrictSource":{"selectionReceipt":natural_matrix}}
    ordered=json.loads(validated_composite_json(journal))
    assert ordered==journal
    compatible_selection(ordered["ordinary"]["selectionReceipt"],ordered["naturalStrictSource"]["selectionReceipt"])
    # The historical sorted writer destroys the exact field order despite equal values.
    sorted_journal=json.loads(json.dumps(journal,indent=2,sort_keys=True))
    assert sorted_journal==journal
    for changed in (
        sorted_journal["naturalStrictSource"]["selectionReceipt"],
        {**natural_matrix,"selected":[{**natural_matrix["selected"][0],"count":99},natural_matrix["selected"][1]]},
        matrix(2,0,["a"*64,"c"*64]),
    ):
        try:
            compatible_selection(original_matrix,changed)
        except ValueError:
            pass
        else:
            raise AssertionError("altered HD131 source matrix accepted")
    pin=load_stage()
    marker={"schema":1,"scope":SCOPE,"parent":PARENT,"stagedOrdinary":STAGED_ORDINARY,"stagedWorker":STAGED_WORKER,"stagedArtifact":STAGED_ARTIFACT,"stagedDigest":STAGED_DIGEST,"pins":PINS,"notes":"test"}
    validate_marker(marker);diff=[v+"\t"+k for k,v in EXPECTED_DIFF.items()];exact_scope(diff)
    t="2026-12-26T10:46:00.0000000Z "
    a=t+"PASS /representatives/alma-allen: status=200 robots=index,follow,max-image-preview:large canonical=https://keeptxred.com/representatives/alma-allen server_html=True"
    b=t+"PASS /representatives/alma-allen: exact House portrait not rendered; official office source retained"
    log="\n".join([a,b,a,b]);verify_hd131_raw(log)
    sha="a"*40;deployment={"worker":STAGED_WORKER,"id":"dep"};full={**deployment,"sha":sha};hs=["1"*64,"2"*64,"3"*64,"4"*64]
    d={"main":1,"h1":[pin["name"]],"canonical":[pin["canonical"]],"robots":["index,follow"],"description":[pin["meta"]],"sourceLinks":pin["sourceUrls"],"images":0,"review":["matched"],"person":[{"name":pin["name"],"sameAs":pin["identityUrls"],"description":pin["textMarkers"][0],"alumniOf":[{"@type":"EducationalOrganization","name":"Texas Southern University"},{"@type":"EducationalOrganization","name":"University of Houston"}]}],"schema":["WebPage","Person","BreadcrumbList"],"rows":pin["rows"],"text":" ".join(pin["textMarkers"]),"links":pin["sourceUrls"]+[pin["financeUrl"],"/districts/texas-house-131","/representatives"]}
    row={"pass":True,"http":200,"navigations":1,"sitemap":{"entries":148,"exactProfile":1,"exactInventory":True},"raw":d,"rendered":d,"reciprocal":[{"path":p,"http":200,"canonical":["https://keeptxred.com"+p],"links":["Alma Allen"]} for p in pin["reciprocal"]],"viewports":[{"width":w,"scroll":w,"body":w,"axe":{"passes":1,"violations":[]}} for w in (1366,390,320)]}
    report={"scope":SCOPE,"sha":sha,"worker":deployment["worker"],"opening":full,"closing":full,"stop":False,"verificationOnly":True,"rosterHash":hs[0],"inventoryHash":hs[1],"markerHash":hs[2],"stageHash":hs[3],"run":{"ordinaryDeployRun":11,"id":99,"attempt":1},"rows":[{**row,"origin":o} for o in ("https://keeptxred.com","https://keeptxred-site.freddy-coppola.workers.dev")]}
    verify=lambda r:verify_reader(r,deployment,sha,11,99,pin,hs)
    verify(report);n=0
    def bad(fn):
        nonlocal n
        try:fn()
        except (ValueError,KeyError,TypeError,AssertionError):n+=1;return
        raise AssertionError("invalid HD131 proof accepted")
    for patch in ({"parent":"b"*40},{"stagedOrdinary":1},{"stagedArtifact":1},{"stagedDigest":"0"*64},{"pins":{}},{"scope":"other"}):bad(lambda p=patch:validate_marker({**marker,**p}))
    for v in (diff[:-1],diff+["M\tother"],diff[:-1]+[diff[0]], [x.replace("A\t","M\t") for x in diff]):bad(lambda v=v:exact_scope(v))
    for v in (a+"\n"+b,log+"\n"+a,log.replace("index,follow","noindex,follow"),log.replace("portrait not rendered","portrait rendered")):bad(lambda v=v:verify_hd131_raw(v))
    for patch in ({"sha":"b"*40},{"scope":"other"},{"stop":True},{"markerHash":"0"*64},{"opening":{}},{"rows":report["rows"][:1]},{"run":{"id":100,"ordinaryDeployRun":11,"attempt":1}}):bad(lambda p=patch:verify({**report,**p}))
    for field,value in (("sitemap",{"entries":145,"exactProfile":0}),("reciprocal",[]),("navigations",2),("viewports",row["viewports"][:2])):
        r=copy.deepcopy(report);r["rows"][0][field]=value;bad(lambda r=r:verify(r))
    for field,value in (("rows",pin["rows"][:-1]),("robots",["noindex,follow"]),("images",1),("sourceLinks",pin["sourceUrls"][:-1]),("person",[]),("review",["mismatch"])):
        r=copy.deepcopy(report);r["rows"][0]["raw"][field]=value;bad(lambda r=r:verify(r))
    rights=[{"slug":f"house-{i}"} for i in range(146)]
    ledger=[{"slug":"a-j-louderback","affected":[{}]}]+[{"slug":f"member-{i}","affected":[{}]*(3 if i<34 else 2)} for i in range(110)]
    cohort_lines=[t+"PASS exact reviewed outcome rows alma-allen 7",t+"PASS exact reviewed outcome rows mano-deayala 4",t+"PASS exact reviewed outcome rows a-j-louderback 1"]
    for _ in range(2):
        cohort_lines.extend(t+"PASS /representatives/"+r["slug"]+": exact House portrait not rendered; official office source retained" for r in rights)
        cohort_lines.extend(t+"PASS exact reviewed outcome rows "+r["slug"]+" "+str(len(r["affected"])) for r in ledger)
        cohort_lines.extend([t+"PASS directory 146 exact House links and no prohibited portrait render",t+"PASS representative sitemap: 148 certified URLs, non-ready excluded; directory indexable"])
    cohort="\n".join(cohort_lines);verify_raw_cohorts(cohort,ledger,rights)
    for old in (cohort.replace("148 certified URLs","147 certified URLs"),"\n".join(cohort_lines[:-1]),cohort+"\n"+cohort_lines[1]):bad(lambda old=old:verify_raw_cohorts(old,ledger,rights))
    print(f"HD131 exact promoted recovery positive and {n} additional negative controls passed")

if __name__=="__main__":
    try:
        if len(sys.argv)>1 and sys.argv[1]=="--self-test":self_test()
        else:main()
    except Skip as e:
        print(str(e))
        if len(sys.argv)>1 and sys.argv[1] in ("open","close"):
            base.output("eligible" if sys.argv[1]=="open" else "ready","false")
        elif len(sys.argv)>1 and sys.argv[1]=="verify":base.output("verified","false")
        elif len(sys.argv)>1 and sys.argv[1]=="verify-close":sys.exit(2)
    except (ValueError,KeyError,TypeError,IndexError,OSError) as e:
        print("HD131 composite proof refused: "+str(e),file=sys.stderr);sys.exit(2)
