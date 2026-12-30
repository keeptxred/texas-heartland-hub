import assert from "node:assert/strict";
import {selectRotatedSourceWindow} from "../../src/lib/ingest-source-window.ts";
import {buildIngestionSelectionIdentity} from "../../src/lib/ingest-selection-identity.ts";
import {verifyLoggedSelectionIdentity,buildLoggedSelectionIdentity,compatibleSelectionIdentities} from "./ingestion-selection-identity.mjs";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {assessIngestionTransport} from "./ingestion-transport-health.mjs";
const digest=value=>createHash("sha256").update(value,"utf8").digest("hex");
const direct=Array.from({length:98},(_,i)=>({mode:"rss",url:"https://direct.example/"+String(i).padStart(3,"0")+"?token=never-print"}));
const google=Array.from({length:33},(_,i)=>({mode:"rss",url:"https://google.example/"+String(i).padStart(3,"0")}));
const core=new Set(direct.slice(0,35).map(x=>x.url));
const shuffled=[...direct.slice(0,35),...direct.slice(35).reverse()];
const key=x=>x.mode+":"+x.url.toLowerCase();
function rotatedGoogle(list,slot){const start=slot*10%list.length;return Array.from({length:10},(_,i)=>list[(start+i)%list.length]);}
async function make(slot,failed,configured=shuffled,gg=google){
 const d=selectRotatedSourceWindow(configured,core,12,slot),g=rotatedGoogle(gg,slot);
 const id=await buildIngestionSelectionIdentity({configuredDirect:configured,configuredGoogle:gg,directCoreUrls:core,directSelected:d.selected,googleSelected:g,directSlot:slot,googleSlot:slot,supplementalPerRun:12,googlePerRun:10});
 const dg=[...d.selected,...g].map((x,i)=>({sourceKey:key(x),source:"Fixture public source "+i,transportClass:i<d.selected.length?"direct":"google",status:i<failed?503:200,count:i<failed?0:1,attempts:1}));
 const p={selectionIdentity:id,diag:dg,sourceCount:configured.length+gg.length,sourcesChecked:dg.length,directSources:d.selected.length,directSourcesConfigured:configured.length,directSourcesChecked:d.selected.length,directSourcesDeferred:d.deferred,directSourceWindows:d.windows,googleNewsSourcesConfigured:gg.length,googleNewsSourcesChecked:g.length,healthySources:dg.length-failed,quietSources:0,failedSources:failed};
 const start=slot*1800000+1000,end=start+1500;
 return {p,start,end,r:buildLoggedSelectionIdentity(p,start,end)};
}
const a=await make(5,11),b=await make(6,1);assert.equal(a.r.counts.checked,48);assert.equal(b.r.counts.checked,57);assert.equal(compatibleSelectionIdentities(a.r,b.r),true);
assert.equal(a.r.manifestSha256,b.r.manifestSha256);
assert.ok(!JSON.stringify(a.r).includes("example")&&!JSON.stringify(a.r).includes("never-print"));
const c=await make(6,1,direct);assert.equal(c.r.manifestSha256,b.r.manifestSha256);
const d=await make(6,1,shuffled,[...google].reverse());assert.notEqual(d.r.manifestSha256,a.r.manifestSha256);assert.throws(()=>compatibleSelectionIdentities(a.r,d.r));
const resign=r=>{const {proofSha256,...x}=r;return {...x,proofSha256:digest(JSON.stringify(x))};};
const mutate=(r,f)=>{let x=structuredClone(r);f(x);return resign(x);};
const reject=[
 ()=> buildLoggedSelectionIdentity({...a.p,selectionIdentity:null},a.start,a.end),
 ()=> buildLoggedSelectionIdentity({...a.p,diag:a.p.diag.slice(1)},a.start,a.end),
 ()=> buildLoggedSelectionIdentity({...a.p,diag:[...a.p.diag].reverse()},a.start,a.end),
 ()=> buildLoggedSelectionIdentity({...a.p,diag:[{...a.p.diag[0],transportClass:"google"},...a.p.diag.slice(1)]},a.start,a.end),
 ()=> buildLoggedSelectionIdentity({...a.p,diag:[{...a.p.diag[0],sourceKey:a.p.diag[1].sourceKey},...a.p.diag.slice(1)]},a.start,a.end),
 ()=> buildLoggedSelectionIdentity({...a.p,failedSources:10},a.start,a.end),
 ()=> buildLoggedSelectionIdentity({...a.p,sourceCount:130},a.start,a.end),
 ()=> buildLoggedSelectionIdentity({...a.p,directSourceWindows:7},a.start,a.end),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.directSlot++)),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.googleSlot++)),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.manifest.directCore.push(x.manifest.directCore[0]))),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.manifest.directSupplemental.reverse())),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.manifest.google.reverse())),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.selected.reverse())),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.selected[0].class="google")),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.selected[0].status=200)),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.selected[0].status=700)),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.selected[0].attempts=0)),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.counts.checked=57)),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.counts.healthy++)),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.algorithm="generic")),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.supplementalPerRun=13)),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.startedAt-=200000)),
 ()=> verifyLoggedSelectionIdentity(mutate(a.r,x=>x.manifestSha256="0".repeat(64))),
 ()=> verifyLoggedSelectionIdentity({...a.r,proofSha256:"0".repeat(64)}),
 ()=> compatibleSelectionIdentities(a.r, a.r),
 ()=> compatibleSelectionIdentities(b.r,a.r)
];for(const f of reject)assert.throws(f);
let e=await make(6,11);assert.throws(()=>compatibleSelectionIdentities(a.r,e.r));
console.log("Exact independent rotated source identity 48→57, three positive states and "+(reject.length+2)+" adversarial controls passed");

// Reconstruct both original source files by undoing precisely the diagnostic delta.
// First reverse the exact separately reviewed read-only mode wiring; the original
// historical receipt parity assertions below remain unchanged and still hash the old bytes.
const readOnlyReverseChecks=[
  {
    "path": "src/routes/api/public/hooks/ingest-feeds.ts",
    "pin": "9c8ccc2a1b745d5e9c215b19bd1a65d3679f9889",
    "edits": [
      {
        "index": 1000,
        "newLines": [
          "async function handler() {",
          "  return runFeedDiscovery(\"ingest\");",
          "}",
          "",
          "/** Only the separately signed source inspector invokes this capability. */",
          "export async function inspectFeedSources() {",
          "  return runFeedDiscovery(\"read-only\");",
          "}",
          ""
        ],
        "oldLines": []
      },
      {
        "index": 996,
        "newLines": [
          "    ...(mode === \"read-only\" ? { mode: \"source-read-only-v1\", verificationOnly: true, databaseWritesAttempted: 0 } : {}),"
        ],
        "oldLines": []
      },
      {
        "index": 821,
        "newLines": [
          "  if (mode === \"ingest\" && rows.length > 0) {",
          "    const { supabaseAdmin } = await import(\"@/integrations/supabase/client.server\");"
        ],
        "oldLines": [
          "  if (rows.length > 0) {"
        ]
      },
      {
        "index": 778,
        "newLines": [
          "async function runFeedDiscovery(mode: \"ingest\" | \"read-only\") {",
          "  if (mode !== \"ingest\" && mode !== \"read-only\") throw new Error(\"Invalid source mode\");",
          "  const { sources, skippedLegacyYoutube } = await loadSources(mode === \"read-only\");"
        ],
        "oldLines": [
          "async function handler() {",
          "  const { supabaseAdmin } = await import(\"@/integrations/supabase/client.server\");",
          "  const { sources, skippedLegacyYoutube } = await loadSources();"
        ]
      },
      {
        "index": 420,
        "newLines": [
          "  if (error && requireComplete) throw new Error(\"Complete configured source read required for read-only verification\");"
        ],
        "oldLines": []
      },
      {
        "index": 414,
        "newLines": [
          "async function loadSources(requireComplete = false): Promise<{ sources: Source[]; skippedLegacyYoutube: number }> {"
        ],
        "oldLines": [
          "async function loadSources(): Promise<{ sources: Source[]; skippedLegacyYoutube: number }> {"
        ]
      }
    ]
  },
  {
    "path": "scripts/news/smoke-live-newsroom.mjs",
    "pin": "3b8cbd4d43c87fa0e98d7e879de349ea8e9f8504",
    "edits": [
      {
        "index": 505,
        "newLines": [
          "  if (readOnly) writeFileSync(process.env.KTR_SOURCE_EVIDENCE_PATH, JSON.stringify(inspectPayload(payload, startedAt, Date.now())) + \"\\n\");"
        ],
        "oldLines": []
      },
      {
        "index": 467,
        "newLines": [
          "      redirect: readOnly ? \"error\" : \"follow\",",
          "      headers: { Accept: \"application/json\", \"User-Agent\": \"KeepTXRed-Newsroom-Smoke/1.0\", ...(readOnly ? {",
          "        Authorization: `Bearer ${token}`,",
          "        \"x-ktr-release-source-sha\": process.env.KTR_RELEASE_SOURCE_SHA,",
          "        \"x-ktr-release-source-workflow\": process.env.KTR_RELEASE_SOURCE_WORKFLOW,",
          "        \"x-ktr-release-source-run\": process.env.GITHUB_RUN_ID,",
          "      } : {}) },"
        ],
        "oldLines": [
          "      redirect: \"follow\",",
          "      headers: { Accept: \"application/json\", \"User-Agent\": \"KeepTXRed-Newsroom-Smoke/1.0\" },"
        ]
      },
      {
        "index": 464,
        "newLines": [
          "    const sourceUrl = readOnly ? `${baseUrl}/api/public/hooks/inspect-feed-sources` : `${baseUrl}/api/public/hooks/ingest-feeds`;",
          "    response = await fetchWithTimeout(sourceUrl, {"
        ],
        "oldLines": [
          "    response = await fetchWithTimeout(`${baseUrl}/api/public/hooks/ingest-feeds`, {"
        ]
      },
      {
        "index": 457,
        "newLines": [
          "  const releaseMode = process.env.KTR_SOURCE_RELEASE_MODE ?? \"ordinary\";",
          "  if (![\"ordinary\", \"read-only\"].includes(releaseMode)) throw new Error(\"Invalid source release mode\");",
          "  const readOnly = releaseMode === \"read-only\";",
          "  const token = process.env.KTR_SOURCE_READ_ONLY_TOKEN;",
          "  if (readOnly && (!token || !process.env.KTR_RELEASE_SOURCE_SHA || !process.env.KTR_RELEASE_SOURCE_WORKFLOW || !process.env.GITHUB_RUN_ID || !process.env.KTR_SOURCE_EVIDENCE_PATH)) throw new Error(\"Missing protected read-only source identity\");"
        ],
        "oldLines": []
      },
      {
        "index": 2,
        "newLines": [
          "import { inspectPayload } from \"./source-read-only-receipt.mjs\";",
          "import { writeFileSync } from \"node:fs\";"
        ],
        "oldLines": []
      }
    ]
  }
];
const restored=new Map();
for(const c of readOnlyReverseChecks){
  const lines=readFileSync(c.path,"utf8").split("\n");
  for(const e of c.edits){
    assert.deepEqual(lines.slice(e.index,e.index+e.newLines.length),e.newLines);
    lines.splice(e.index,e.newLines.length,...e.oldLines);
  }
  const bytes=Buffer.from(lines.join("\n"),"utf8");
  assert.equal(createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex"),c.pin);
  restored.set(c.path,lines.join("\n"));
}
const reverseChecks=[
  {
    "path": "src/routes/api/public/hooks/ingest-feeds.ts",
    "pin": "b919e66c888e57ec57c03da05ecd5681fb02e744",
    "edits": [
      {
        "index": 993,
        "newLines": [
          "    selectionIdentity,"
        ],
        "oldLines": []
      },
      {
        "index": 953,
        "newLines": [
          "  // A receipt failure must not change existing ingestion or source-health behavior.",
          "  // Only the independently authenticated future acceptance lane requires this metadata.",
          "  let selectionIdentity: Awaited<ReturnType<typeof buildIngestionSelectionIdentity>> | null = null;",
          "  try {",
          "    selectionIdentity = await buildIngestionSelectionIdentity({",
          "      configuredDirect, configuredGoogle: allGoogle, directCoreUrls: DIRECT_CORE_URLS,",
          "      directSelected: direct, googleSelected: google, directSlot, googleSlot: googleWindow.slot,",
          "      supplementalPerRun: SUPPLEMENTAL_DIRECT_FEEDS_PER_RUN, googlePerRun: GOOGLE_FEEDS_PER_RUN,",
          "    });",
          "  } catch {",
          "    // Never log raw source keys or errors from the receipt builder.",
          "  }"
        ],
        "oldLines": []
      },
      {
        "index": 789,
        "newLines": [
          "    directSlot,"
        ],
        "oldLines": [
          "    Math.floor(Date.now() / (30 * 60 * 1000)),"
        ]
      },
      {
        "index": 782,
        "newLines": [
          "  const googleWindow = rotateGoogleSources(allGoogle);",
          "  const google = googleWindow.selected;",
          "  const directSlot = Math.floor(Date.now() / (30 * 60 * 1000));"
        ],
        "oldLines": [
          "  const google = rotateGoogleSources(allGoogle);"
        ]
      },
      {
        "index": 461,
        "newLines": [
          "  return { selected, slot: window };"
        ],
        "oldLines": [
          "  return selected;"
        ]
      },
      {
        "index": 455,
        "newLines": [
          "function rotateGoogleSources(sources: Source[]): { selected: Source[]; slot: number | null } {",
          "  if (sources.length <= GOOGLE_FEEDS_PER_RUN) return { selected: sources, slot: null };"
        ],
        "oldLines": [
          "function rotateGoogleSources(sources: Source[]): Source[] {",
          "  if (sources.length <= GOOGLE_FEEDS_PER_RUN) return sources;"
        ]
      },
      {
        "index": 6,
        "newLines": [
          "import { buildIngestionSelectionIdentity } from \"@/lib/ingest-selection-identity\";"
        ],
        "oldLines": []
      }
    ]
  },
  {
    "path": "scripts/news/smoke-live-newsroom.mjs",
    "pin": "e797a897f065f97a409072047d643da4ea941458",
    "edits": [
      {
        "index": 476,
        "newLines": [
          "  // Existing POST only. No additional source call, no URL or secret in diagnostics.",
          "  // Absence/invalid receipt does not change the existing source gate; it only prevents composite eligibility.",
          "  try {",
          "    const identity = buildLoggedSelectionIdentity(payload, startedAt, Date.now());",
          "    console.log(`INFO strict-ingest-source-identity-v1 ${JSON.stringify(identity)}`);",
          "  } catch {",
          "    console.warn(\"WARN strict-ingest-source-identity-v1 unavailable\");",
          "  }",
          ""
        ],
        "oldLines": []
      },
      {
        "index": 1,
        "newLines": [
          "import { buildLoggedSelectionIdentity } from \"./ingestion-selection-identity.mjs\";"
        ],
        "oldLines": []
      }
    ]
  }
];
for(const c of reverseChecks){
  const lines=restored.get(c.path).split("\n");
  for(const e of c.edits){
    assert.deepEqual(lines.slice(e.index,e.index+e.newLines.length),e.newLines);
    lines.splice(e.index,e.newLines.length,...e.oldLines);
  }
  const original=lines.join("\n"),bytes=Buffer.from(original,"utf8");
  const hash=createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
  assert.equal(hash,c.pin,"selection/ingestion or strict smoke behavior changed outside diagnostic delta");
}
for(const x of [a,b]){
  const matrix=assessIngestionTransport(x.p);
  assert.deepEqual(assessIngestionTransport({...x.p,selectionIdentity:null}),matrix);
  assert.deepEqual(assessIngestionTransport({...x.p,selectionIdentity:{unsafe:"ignored by prior source policy"}}),matrix);
  assert.equal(matrix.failureRatio,x.p.failedSources/x.p.sourcesChecked);
  assert.equal(matrix.failureRatio>.10,x===a);
}
const python=spawnSync("python3",["scripts/newsroom/representative-outcomes-composite-recovery.py","--check-selection-witnesses"],
  {input:JSON.stringify([a.r,b.r]),encoding:"utf8"});
assert.equal(python.status,0,python.stderr);assert.match(python.stdout,/Independently verified exact Node witness pair/);
console.log("Exact original ingestion/smoke bytes reconstructed; existing strict outcome unaffected by missing/invalid identity; independent Node/Python witness pair accepted");
