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
let seen = [];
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
    if (req.method === "POST" && url.pathname === "/rest/v1/rpc/list_active_bill_filter_options" && !url.search)
      phase = "optional";
    if (!phase) return response({message:"Fixture denied unmodeled request"}, {status:403});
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
  for (scenario of ["required-stall", "optional-stall", "healthy"]) {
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
      assert.deepEqual([...seen].sort(),["optional","required"], "only one request per phase");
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
