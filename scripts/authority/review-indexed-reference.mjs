import { readFile, mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const { records } = JSON.parse(await readFile(new URL("./indexed-reference-review.json", import.meta.url), "utf8"));
const now = new Date();
const origin = "https://keeptxred.com";
const allowed = new Set(["www.rrc.texas.gov","www.glo.texas.gov","www.cbp.gov","www.txdot.gov","www.dps.texas.gov","www.txdmv.gov","www.yourtexasbenefits.com","www.hhs.texas.gov","oig.hhs.texas.gov","agenda.harriscountytx.gov","budget.harriscountytx.gov","capitol.texas.gov","comptroller.texas.gov","dev-search.txcourts.gov","educationfreedom.texas.gov","geocoding.geo.census.gov","lbb.texas.gov","www.lbb.texas.gov","porthouston.com","statutes.capitol.texas.gov","tcss.legis.texas.gov","tea.texas.gov","tigerweb.geo.census.gov","wrm.capitol.texas.gov","www.ercot.com","www.ferc.gov","www.harrisvotes.com","www.house.gov","www.senate.gov","www.houstontx.gov","www.myspi.org","www.ibwc.gov","www.lrl.texas.gov","www.puc.texas.gov","www.sos.state.tx.us","www.sos.texas.gov","www.tceq.texas.gov","permit-search.tceq.texas.gov","www.texasattorneygeneral.gov","www.twdb.texas.gov","www.votetexas.gov","www.txenergyfund.texas.gov"]);
// First-party site links are operational review references, not evidence of external facts.
for (const host of ["keeptxred.com","texasdefined.com","senate.texas.gov","www.govinfo.gov","www.tmcec.com","www.cornyn.senate.gov","www.cruz.senate.gov","www.ltgov.texas.gov","texasagriculture.gov","president.unt.edu","vpaa.unt.edu","www.bloomsbury.com","www.bls.gov","www.bea.gov","gov.texas.gov","house.texas.gov","www.house.texas.gov","www.census.gov","sll.texas.gov","www.ethics.state.tx.us","www.ethics.texas.gov","www.sunset.texas.gov","tea2.tea.texas.gov","www.axiomspace.com","tlc.texas.gov","www.txcourts.gov","www.sll.texas.gov","lrl.texas.gov","www.sec.gov","policies.google.com"]) allowed.add(host);
const { checks } = JSON.parse(await readFile(new URL("./indexed-authority-content-evidence.json", import.meta.url), "utf8"));
const expanded = JSON.parse(await readFile(new URL("./indexed-authority-snapshot-2026-12-10.json", import.meta.url), "utf8"));
allowed.add("lmi.twc.texas.gov");
allowed.add("www.nrc.gov");
allowed.add("ferc.gov");
allowed.add("teamrv-mvp.sos.texas.gov"); // exact official My Voter Portal referenced in county election guidance
// TSLAC primary archival transcripts used by the politics-hub statehood example.
allowed.add("www.tsl.texas.gov");
// Official Harris County service and Austin City Clerk records.
for (const host of ["hcus.harriscountytx.gov","www.austintexas.gov","services.austintexas.gov"]) allowed.add(host);
// Exact public PDF issued by Leander ISD on its BoardBook meeting portal.
const approvedBoardPacket = "https://meetings.boardbook.org/Public/DownloadAgenda/795?meeting=772668";
// Public UNT-hosted CV, exact document only; the public citations refer to its published-works section.
const approvedDistrictMap = "https://redistricting.capitol.texas.gov/current-districts";
const approvedDistrictCourt = "https://www.supremecourt.gov/docket/docketfiles/html/public/25-845.html";
const approvedUntCv = "https://class.unt.edu/images/class.unt.edu/files/albert_bimper_cv.pdf";
function isApprovedSource(url) {
  return url.protocol === "https:" && (allowed.has(url.hostname) ||
    (!url.username && !url.password && [approvedBoardPacket, approvedUntCv, approvedDistrictMap, approvedDistrictCourt].includes(`${url.origin}${url.pathname}${url.search}`)));
}
const urls = new Set();
const paths = new Set();
for (const row of records) {
  if (!/^\/[a-z0-9/-]*$/.test(row.path) || paths.has(row.path) || ![30, 60, 90, 180, 365].includes(row.reviewDays)) throw Error("Invalid or duplicate review record: " + row.path);
  paths.add(row.path);
  if (row.reviewed !== null && (!/^\d{4}-\d{2}-\d{2}$/.test(row.reviewed) || !Number.isFinite(Date.parse(row.reviewed)) || Date.parse(row.reviewed) > now.getTime())) throw Error("Invalid review date: " + row.path);
  if (!row.sources.length) throw Error("No source references: " + row.path);
  for (const url of row.sources) {
    const u = new URL(url);
    if (!isApprovedSource(u)) throw Error("Unexpected source host: " + u.hostname);
    urls.add(url);
  }
}
const expectedPaths = new Set([...checks.map(check => new URL(check.url).pathname),...expanded.records.filter(r=>r.observedDisposition==="canonical-indexable").map(r=>new URL(r.url).pathname)]);
if (paths.size !== expectedPaths.size || [...expectedPaths].some(path => !paths.has(path))) throw Error("Refresh inventory must cover every retained indexed authority destination exactly once.");
if (process.argv.includes("--validate")) {
  await validateProbeRetryPolicy();
  console.log("Review inventory validated: " + records.length + " destinations; exact source retry policy passed");
  process.exit(0);
}
const results = new Map();
async function probe(url, fetchImpl = fetch) {
  let last;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetchImpl(url, { redirect: "follow", signal: AbortSignal.timeout(15000), headers: { "user-agent": "KTR-Reference-Source-Review/1.0" } });
      const final = new URL(response.url);
      // A client/access/rate-limit response is actionable, not permission to immediately
      // repeat the same request. Retain the exact terminal status and source identity.
      // The existing bounded second attempt remains for transient/network failures.
      if (response.status >= 400 && response.status < 500)
        return { url, final: response.url, status: response.status, valid: false };
      const body = await response.text();
      const valid = response.ok && isApprovedSource(final) && !(final.hostname === "www.sos.texas.gov" && final.pathname === "/redirect") && body.trim().length > 100 && !/just a moment|access denied|attention required/i.test(body.slice(0, 1000));
      // Exact existing public catalog records, not an upstream Printify mutation or price promise.
      const requestUrl = new URL(url);
      let exactCatalog = true;
      if (requestUrl.origin === origin && requestUrl.pathname === "/api/public/store-products") {
        const id = requestUrl.searchParams.get("id");
        exactCatalog = false;
        try {
          const data = JSON.parse(body);
          exactCatalog = final.href === requestUrl.href && requestUrl.searchParams.get("site") === "keeptxred" && /^[a-f0-9]{24}$/.test(id ?? "") && data.ok === true && data.site === "keeptxred" && Array.isArray(data.products) && data.products.length === 1 && data.products[0].id === id && Number.isFinite(Number(data.products[0].price)) && Number(data.products[0].price) > 0 && Array.isArray(data.products[0].variants) && data.products[0].variants.some(v => v?.is_enabled !== false && Number.isFinite(Number(v?.price)) && Number(v?.price)>0);
        } catch { /* invalid/missing/unpublished record requires actual reconciliation */ }
      }
      const result = { url, final: response.url, status: response.status, valid: valid && exactCatalog };
      if (result.valid || attempt === 1) return result;
      last = result;
    } catch (error) { last = { url, valid: false, error: String(error) }; }
  }
  return last;
}
async function validateProbeRetryPolicy() {
  const url = "https://www.votetexas.gov/register-to-vote/";
  const body = "Recognizable official source content ".repeat(10);
  const response = (status, final = url, text = body) => ({ status, ok: status >= 200 && status < 300, url: final, text: async () => text });
  for (let status = 400; status < 500; status++) {
    let calls = 0;
    const result = await probe(url, async () => {
      calls++;
      return { ...response(status), text: async () => { throw Error("No access-error body read expected"); } };
    });
    assert.equal(calls, 1, "4xx response must not be repeated");
    assert.deepEqual(result, { url, final: url, status, valid: false });
  }
  for (const first of [response(503), new TypeError("synthetic transport error")]) {
    let calls = 0;
    const result = await probe(url, async () => {
      calls++;
      if (calls === 1) {
        if (first instanceof Error) throw first;
        return first;
      }
      return response(200);
    });
    assert.equal(calls, 2);
    assert.equal(result.valid, true);
  }
  let calls = 0;
  const stopped = await probe(url, async () => response(++calls === 1 ? 503 : 429));
  assert.equal(calls, 2);
  assert.equal(stopped.status, 429);
  assert.equal(stopped.valid, false);
  calls = 0;
  const unavailable = await probe(url, async () => { calls++; return response(503); });
  assert.equal(calls, 2);
  assert.equal(unavailable.valid, false);
  calls = 0;
  const challenge = await probe(url, async () => { calls++; return response(200, url, "access denied " + body); });
  assert.ok(calls <= 2);
  assert.equal(challenge.valid, false);
  calls = 0;
  const unapproved = await probe(url, async () => { calls++; return response(200, "https://example.invalid/", body); });
  assert.ok(calls <= 2);
  assert.equal(unapproved.valid, false);
}

const queue = [...urls];
while (queue.length) {
  const batch = queue.splice(0, 5);
  await Promise.all(batch.map(async url => results.set(url, await probe(url))));
}
const items = records.map(row => {
  const dueAt = row.reviewed ? new Date(Date.parse(row.reviewed) + row.reviewDays * 86400000).toISOString().slice(0,10) : null;
  return { ...row, dueAt, overdue: !dueAt || now.toISOString().slice(0,10) >= dueAt, sourceFailures: row.sources.filter(url => !results.get(url)?.valid) };
});
await mkdir("artifacts", { recursive: true });
await writeFile("artifacts/indexed-reference-review.json", JSON.stringify({ checkedAt: now.toISOString(), items, sourceResults: [...results.values()] }, null, 2) + "\n");
const actionable = items.filter(row => row.overdue || row.sourceFailures.length);
const summary = ["## Civic and legislative authority action queue", "", "Network availability does not establish factual accuracy or advance editorial review dates. Existing scheduled operations must independently verify source evidence, correct material claims or links, test, protected deploy, verify live and regrade each affected canonical. Do not infer supplier prices/availability, change payment or legal terms without authorization, or trigger broad database writes.", "", ...actionable.map(row => "- " + origin + row.path + ": " + [row.overdue ? "editorial review due" : "", row.sourceFailures.length ? "exact source failure(s): " + row.sourceFailures.join(", ") : ""].filter(Boolean).join("; ") + " — sources: " + row.sources.join(", "))].join("\n");
await writeFile("artifacts/indexed-reference-review.md", summary + "\n");
console.log(summary);
for (const result of results.values()) if (!result.valid) console.log("INDEXED_REFERENCE_SOURCE_FAILURE " + JSON.stringify(result));
if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT, "actionable=" + actionable.length + "\n", { flag: "a" });
