import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const upstream = "http://127.0.0.1:4186";
const worker = "http://127.0.0.1:4185";
const key = "sb_publishable_bills_local_fixture";
const edge = { "x-forwarded-host": "keeptxred.com", "x-forwarded-proto": "https" };
assert.equal(process.env.SUPABASE_URL, upstream);
assert.equal(process.env.VITE_SUPABASE_URL, upstream);
assert.equal(process.env.SUPABASE_PUBLISHABLE_KEY, key);
assert.equal(process.env.VITE_SUPABASE_PUBLISHABLE_KEY, key);

let scenario = "healthy";
let deepCase = "healthy";
let seen = [];
let committeeFail = false;
let firstAbortCohortStarted;
let releaseFirstAbortCohort;
let firstAbortCohortGate;
const bills = Array.from({length:24}, (_, i) => ({
  id: "fixture-" + i, legislature_number: 89, session_code: "R",
  bill_type: "hb", bill_number: i + 1001, bill_identifier: "HB " + (i + 1001),
  chamber: "house", caption: "Synthetic exact-count bill " + (i + 1),
  current_status_code: "filed", current_status_label: "Filed",
  last_action_date: "2026-01-01", became_law: false,
}));
const response = (body, options) => Response.json(body, options);
const fixture = Bun.serve({
  hostname:"127.0.0.1", port:4186, idleTimeout:25,
  async fetch(req) {
    const url = new URL(req.url);
    if (req.headers.get("apikey") !== key || req.headers.has("authorization"))
      return response({message:"Fixture authentication rejected"}, {status:403});
    let phase;
    if (req.method === "GET" && url.pathname === "/rest/v1/bills" &&
        url.searchParams.get("is_active") === "eq.true" &&
        url.searchParams.get("bill_type") === "in.(hb,sb)" &&
        url.searchParams.get("offset") === "0" && url.searchParams.get("limit") === "24" &&
        req.headers.get("prefer")?.includes("count=exact")) phase = "required";
    if (scenario === "committee-deep-budget" && req.method === "GET" && url.pathname === "/rest/v1/bills") {
      const query = url.searchParams;
      const committee = "in.(in-committee,referred-to-committee,scheduled-for-hearing,reported-from-committee)";
      const rangeQuery = query.get("select") === "id" && query.get("is_active") === "eq.true" &&
        query.get("bill_type") === null && query.get("current_status_code") === committee &&
        query.get("chamber") === "eq.house" && query.get("order") === "last_action_date.desc.nullslast,id.asc" &&
        req.headers.get("prefer")?.includes("count=exact");
      if (rangeQuery && query.get("offset") === "3552" && query.get("limit") === "24") {
        seen.push("deep-id-3552");
        if (deepCase.endsWith("-slow")) await Bun.sleep(7_000);
        if (deepCase.startsWith("count-"))
          return response({code:"PGRST103",message:"Requested range not satisfiable",details:null,hint:null},{status:416});
        return response(bills.map(row=>({id:row.id})),{status:206,headers:{"content-range":"3552-3575/3600"}});
      }
      if (rangeQuery && query.get("offset") === "0" && query.get("limit") === "1") {
        seen.push("deep-count-0");
        if (deepCase === "count-slow") await Bun.sleep(8_000);
        return response([{id:bills[0].id}],{status:206,headers:{"content-range":"0-0/3550"}});
      }
      if (query.get("id") === "in.(" + bills.map(row=>row.id).join(",") + ")" &&
          query.get("select")?.includes("bill_identifier")) {
        seen.push("deep-hydrate");
        if (deepCase === "hydrate-slow") await Bun.sleep(8_000);
        return response([...bills].reverse().map((row)=>({...row,caption:"Deep exact fixture row " + row.id})));
      }
    }
    if (scenario === "committee-deep-rpc" && req.method === "POST" &&
        url.pathname === "/rest/v1/rpc/ktr_bill_deep_committee_page" && !url.search) {
      const args = await req.json();
      assert.deepEqual(args,{p_chamber:"house",p_offset:3552},"exact scoped RPC parameters");
      seen.push("deep-rpc");
      if (deepCase === "rpc-stall") await Bun.sleep(11_500);
      if (deepCase === "rpc-503") return response({message:"Synthetic upstream failure"},{status:503});
      if (deepCase === "rpc-57014") return response({code:"57014",message:"canceling statement due to statement timeout",details:null,hint:null},{status:500});
      if (deepCase === "rpc-malformed") return response({count:3600,bills:[]});
      if (deepCase === "rpc-exhausted") return response({count:3550,bills:[]});
      return response({count:3600,bills:bills.map(row=>({...row,caption:"Deep RPC exact row "+row.id}))});
    }
    if (scenario === "committee-overlap" && req.method === "GET" &&
        url.pathname === "/rest/v1/bills" && url.searchParams.get("is_active") === "eq.true" &&
        url.searchParams.get("bill_type") === "in.(hb,sb)" &&
        url.searchParams.get("order") === "last_action_date.desc.nullslast,id.asc" &&
        url.searchParams.get("limit") === "24" && req.headers.get("prefer")?.includes("count=exact")) {
      const status = url.searchParams.get("current_status_code");
      const chamber = url.searchParams.get("chamber");
      const offset = Number(url.searchParams.get("offset"));
      const committee = "in.(in-committee,referred-to-committee,scheduled-for-hearing,reported-from-committee)";
      const signed = "in.(signed,became-law,effective)";
      if ([committee,signed].includes(status) && ["eq.house","eq.senate"].includes(chamber) &&
          [24,96,120,144].includes(offset)) {
        const tag = (status === committee ? "committee" : "signed") + ":" + chamber.slice(3) + ":" + offset;
        seen.push(tag);
        if (tag === "committee:house:144") await Bun.sleep(650);
        if (tag === "committee:house:96" && seen.filter(phase => phase === tag).length === 1) {
          firstAbortCohortStarted();
          await firstAbortCohortGate;
        }
        if (tag === "committee:house:120" && committeeFail)
          return response({message:"Synthetic upstream failure"}, {status:503});
        const count = tag === "committee:house:144" ? 145 : offset + 2;
        const rows = bills.slice(0,count-offset).map(row => ({...row, caption:"Exact synthetic " + tag}));
        return response(rows,{status:206,headers:{"content-range":offset+"-"+(count-1)+"/"+count}});
      }
    }
    if (req.method === "POST" && url.pathname === "/rest/v1/rpc/list_active_bill_filter_options" && !url.search)
      phase = "optional";
    if (!phase) {
      if (scenario === "committee-deep-rpc") seen.push("unexpected:"+req.method+":"+url.pathname);
      return response({message:"Fixture denied unmodeled request"}, {status:403});
    }
    seen.push(phase);
    // Locally stalled fetch. Explicitly do not infer real Postgres cancellation.
    if ((phase === "required" && scenario === "required-stall") ||
        (phase === "optional" && scenario === "optional-stall")) {
      await Bun.sleep(phase === "required" ? 11_500 : 3_500);
    }
    if (phase === "required") return response(bills, {status:206,headers:{"content-range":"0-23/27"}});
    return response([{legislature_number:89,session_code:"R",bill_type:"hb",chamber:"house"}]);
  },
});

const browser = await chromium.launch();
try {
  for (scenario of ["required-stall", "optional-stall", "healthy", "committee-overlap", "committee-deep-budget", "committee-deep-rpc"]) {
    seen = [];
    // Restart Workerd for each case; don't allow healthy caches to mask a fault.
    const proc = Bun.spawn(["bunx","wrangler","dev","--config","dist/server/wrangler.json","--local","--ip","127.0.0.1","--port","4185","--compatibility-date","2026-08-11","--var","SUPABASE_URL:"+upstream,"--var","SUPABASE_PUBLISHABLE_KEY:"+key],
      {stdout:"inherit",stderr:"inherit"});
    const ctx = await browser.newContext({serviceWorkers:"block"});
    try {
      for (let i=0;i<45;i++) {
        const healthy = await fetch(worker + "/editorial-standards",{headers:edge,signal:AbortSignal.timeout(1100)}).then(r=>r.ok).catch(()=>false);
        if (healthy) break;
        assert.ok(i < 44 && proc.exitCode === null, "local compiled worker did not start");
        await Bun.sleep(500);
      }
      await ctx.route("**/*", async route => {
        const url = new URL(route.request().url());
        if (url.origin !== worker) return route.abort();
        return route.continue({headers:{...route.request().headers(),...edge}});
      });
      if (scenario === "committee-deep-budget") {
        const deepUrl = worker + "/bills?" + new URLSearchParams({status:"in-committee",chamber:"house",kind:"all",page:"149"});
        const read = () => fetch(deepUrl,{headers:{...edge,"cache-control":"no-cache"},signal:AbortSignal.timeout(17_000)});
        const transport = () => seen.filter(x=>x.startsWith("deep-"));
        const markup = await ctx.newPage();
        for (const [mode,second] of [["hydrate-slow","deep-hydrate"],["count-slow","deep-count-0"]]) {
          deepCase = mode;
          seen = [];
          const started = performance.now();
          const res = await read();
          const body = await res.text();
          const ms = performance.now()-started;
          assert.ok(res.status>=500&&res.status<600,mode+" must produce an honest unavailable response");
          assert.ok(body.includes("Texas bills are temporarily unavailable"),mode);
          assert.ok(!body.includes("Deep exact fixture row"),mode+" cannot return stale results");
          assert.ok(ms>=8_500&&ms<13_500,mode+" must spend one 10s budget, not separate full budgets: "+ms);
          assert.deepEqual(transport(),["deep-id-3552",second],mode+" must not retry or lose the second phase");
        }
        deepCase = "count-quick";
        seen = [];
        assert.equal((await read()).status,404,"timely exact short count must preserve true out-of-range");
        assert.deepEqual(transport(),["deep-id-3552","deep-count-0"]);
        deepCase = "healthy";
        seen = [];
        const healthy = await read();
        assert.equal(healthy.status,200);
        const observed = await markup.evaluate(html=>{
          const doc=new DOMParser().parseFromString(html,"text/html");
          const headers=[...doc.querySelectorAll("main h2")].filter(node=>node.textContent.trim()==="Matching Texas bills");
          const titles=[...doc.querySelectorAll("main p, main h3, main h4")].map(node=>node.textContent.trim())
            .filter(value=>/^Deep exact fixture row fixture-[0-9]+$/.test(value));
          return {count:headers.length===1 ? headers[0].nextElementSibling?.textContent?.trim() : null,titles};
        },await healthy.text());
        assert.equal(observed.count,"3,600 bills");
        assert.deepEqual(observed.titles,bills.map(row=>"Deep exact fixture row "+row.id),
          "exact 24 records, preserving ID order despite reversed hydration");
        assert.deepEqual(transport(),["deep-id-3552","deep-hydrate"]);
        console.log("Local compiled Bills fixture passed: one deep budget, count error, exact page and recovery");
        continue;
      }
      if (scenario === "committee-deep-rpc") {
        const deepUrl = worker + "/bills?" + new URLSearchParams({status:"in-committee",chamber:"house",page:"149"});
        const read = () => fetch(deepUrl,{headers:{...edge,"cache-control":"no-cache"},signal:AbortSignal.timeout(17_000)});
        const transport = () => seen.filter(x=>x !== "optional");
        const markup = await ctx.newPage();
        for (const mode of ["rpc-stall","rpc-503","rpc-57014","rpc-malformed"]) {
          deepCase = mode;
          seen = [];
          const started = performance.now();
          const res = await read();
          const body = await res.text();
          const ms = performance.now()-started;
          assert.ok(res.status>=500&&res.status<600,mode+" must fail honestly");
          assert.ok(body.includes("Texas bills are temporarily unavailable"),mode);
          assert.ok(!body.includes("Deep RPC exact row"),mode+" cannot return stale or partial results");
          if (mode === "rpc-stall") assert.ok(ms>=8_500&&ms<13_500,mode+" must spend one 10s budget: "+ms);
          assert.deepEqual(transport(),["deep-rpc"],mode+" must not replay or fall back to table reads");
        }
        deepCase = "rpc-exhausted";
        seen = [];
        assert.equal((await read()).status,404,"RPC exact count must preserve true out-of-range");
        assert.deepEqual(transport(),["deep-rpc"]);
        deepCase = "rpc-healthy";
        seen = [];
        const healthy = await read();
        assert.equal(healthy.status,200);
        const observed = await markup.evaluate(html=>{
          const doc=new DOMParser().parseFromString(html,"text/html");
          const headers=[...doc.querySelectorAll("main h2")].filter(node=>node.textContent.trim()==="Matching Texas bills");
          const titles=[...doc.querySelectorAll("main p, main h3, main h4")].map(node=>node.textContent.trim())
            .filter(value=>/^Deep RPC exact row fixture-[0-9]+$/.test(value));
          return {count:headers.length===1 ? headers[0].nextElementSibling?.textContent?.trim() : null,titles};
        },await healthy.text());
        assert.equal(observed.count,"3,600 bills");
        assert.deepEqual(observed.titles,bills.map(row=>"Deep RPC exact row "+row.id));
        assert.deepEqual(transport(),["deep-rpc"]);
        console.log("Local compiled Bills fixture passed: one deep RPC budget, 503/57014, malformed/exhausted, exact page and recovery");
        continue;
      }
      if (scenario === "committee-overlap") {
        const read = (status,chamber,page,signal = AbortSignal.timeout(15_000)) => fetch(worker + "/bills?" +
          new URLSearchParams({status,chamber,page:String(page)}), {headers:{...edge, "cache-control":"no-cache"},
          signal});
        const markupPage = await ctx.newPage();
        const checked = async (res, tag, total) => {
          assert.equal(res.status,200,tag);
          const html = await res.text();
          assert.ok(html.includes("Exact synthetic " + tag),tag);
          // React SSR can put comment separators between count and suffix.
          // Verify exact visible text in the results heading's own count row.
          const visibleCount = await markupPage.evaluate(markup => {
            const doc = new DOMParser().parseFromString(markup, "text/html");
            const headings = [...doc.querySelectorAll("main h2")]
              .filter(node => node.textContent.trim() === "Matching Texas bills");
            if (headings.length !== 1) return null;
            return headings[0].nextElementSibling?.textContent?.trim() ?? null;
          }, html);
          assert.equal(visibleCount,total + " bills",tag + " wrong visible exact count");
        };
        const cohortCalls = tag => seen.filter(x=>x===tag).length;
        const overlap = await Promise.all([read("in-committee","house",7),read("in-committee","house",7)]);
        await Promise.all(overlap.map(r=>checked(r,"committee:house:144",145)));
        assert.equal(cohortCalls("committee:house:144"),1,"overlapping requests must share one Workerd transport without request-context errors");
        await checked(await read("in-committee","senate",7),"committee:senate:144",146);
        await checked(await read("in-committee","house",2),"committee:house:24",26);
        await checked(await read("signed","house",7),"signed:house:144",146);
        for (const tag of ["committee:senate:144","committee:house:24","signed:house:144"])
          assert.equal(cohortCalls(tag),1,tag);
        committeeFail = true;
        const failed = await read("in-committee","house",6);
        assert.ok(failed.status >= 500 && failed.status < 600, "cold provider failure should remain visible");
        const failureBody = await failed.text();
        assert.ok(failureBody.includes("Texas bills are temporarily unavailable"));
        assert.ok(!failureBody.includes("Exact synthetic committee:house:120"));
        assert.equal(cohortCalls("committee:house:120"),1,"must not auto-retry provider 503");
        committeeFail = false;
        await checked(await read("in-committee","house",6),"committee:house:120",122);
        assert.equal(cohortCalls("committee:house:120"),2,"failed flight must allow fresh request");
        const leaderController = new AbortController();
        firstAbortCohortGate = new Promise(resolve => { releaseFirstAbortCohort = resolve; });
        const sawLeader = new Promise(resolve => { firstAbortCohortStarted = resolve; });
        const leader = read("in-committee","house",5,leaderController.signal).then(
          res => ({res}), error => ({error}));
        let follower;
        try {
          await Promise.race([sawLeader, Bun.sleep(5_000).then(() => { throw new Error("leader never reached fixture"); })]);
          follower = read("in-committee","house",5);
          follower.catch(() => {}); // observed below; no unhandled rejection while held
          await Bun.sleep(300);
          assert.equal(cohortCalls("committee:house:96"),1,"one cold transport before cancelling first client");
          leaderController.abort();
          const cancelled = await Promise.race([leader, Bun.sleep(3_000).then(() => { throw new Error("leader abort hung"); })]);
          assert.equal(cancelled.error?.name,"AbortError","first client must cancel before provider releases");
        } finally {
          leaderController.abort();
          releaseFirstAbortCohort();
        }
        const following = await follower;
        if (following.status === 200) {
          await checked(following,"committee:house:96",98);
          assert.equal(cohortCalls("committee:house:96"),1,"live follower must not replay");
        } else {
          assert.ok(following.status >= 500 && following.status < 600,"follower must fail honestly");
          const html = await following.text();
          assert.ok(html.includes("Texas bills are temporarily unavailable"));
          assert.ok(!html.includes("Exact synthetic committee:house:96"));
          assert.equal(cohortCalls("committee:house:96"),1,"failed follower must not replay");
          await checked(await read("in-committee","house",5),"committee:house:96",98);
          assert.equal(cohortCalls("committee:house:96"),2,"fresh call must recover after cancelled flight");
        }
        console.log("Local compiled Bills fixture passed: overlapping committee, distinct facets, rejection and recovery");
        continue;
      }
      const page = await ctx.newPage();
      const doc = await page.goto(worker + "/bills",{waitUntil:"domcontentloaded"});
      const status = doc.status();
      if (scenario === "required-stall") {
        assert.ok(status >= 500 && status < 600, "required stalled page must be 5xx, received " + status);
        await page.getByRole("heading",{name:"Texas bills are temporarily unavailable",exact:true}).waitFor();
        assert.equal(await page.getByRole("link",{name:/official bill lookup/i}).getAttribute("href"),
          "https://capitol.texas.gov/billlookup/billnumber.aspx");
        assert.equal(await page.getByText("27 bills",{exact:true}).count(),0);
      } else {
        assert.equal(status,200, scenario);
        await page.getByText("27 bills",{exact:true}).waitFor();
        await page.getByText("Synthetic exact-count bill 1",{exact:true}).waitFor();
        const legislature = page.getByRole("option",{name:/89th Legislature/});
        assert.equal(await legislature.count(),scenario === "healthy" ? 1 : 0, "only optional facets may degrade");
      }
      assert.deepEqual(seen, scenario === "required-stall" ? ["required"] : ["required","optional"],
        "canonical cold required read must finish before optional; no facets on failure and no replay");
      console.log("Local compiled Bills fixture passed:", scenario, status);
    } finally {
      await ctx.close();
      proc.kill();
      await proc.exited;
    }
  }
} finally {
  await browser.close();
  fixture.stop(true);
}
