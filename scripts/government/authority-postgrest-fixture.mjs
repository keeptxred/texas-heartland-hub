import assert from "node:assert/strict";

const key = "sb_publishable_authority_fixture";
const offices = new Set(["land-commissioner", "comptroller"]);
const profiles = new Set(["david-cook", "molly-cook", "dustin-burrows", "al-green", "ted-cruz"]);
const profilesQuery = new Set([...profiles].flatMap(x => ["in.(" + x + ")", "in.(" + x + "," + x.split("-").at(-1) + ")"]));
let landCalls = 0;
let unexpected = 0;

async function handle(req) {
  const u = new URL(req.url);
  if (u.pathname === "/__fixture-health" && !u.search && req.method === "GET" && !req.headers.has("authorization") && !req.headers.has("apikey")) {
    return Response.json({ landCalls, unexpected });
  }
  const validKey = req.headers.get("apikey") === key && !req.headers.has("authorization");
  if (validKey && u.pathname === "/rest/v1/rpc/related_authority_content" && !u.search && req.method === "POST") {
    const d = await req.json().catch(() => null);
    if (d && Object.keys(d).sort().join() === "p_limit,p_source_key,p_source_type" &&
        d.p_limit === 12 && ((d.p_source_type === "government" && offices.has(d.p_source_key)) ||
                            (d.p_source_type === "representative" && profiles.has(d.p_source_key)))) {
      if (d.p_source_key === "land-commissioner") landCalls++;
      return Response.json([]);
    }
  }
  if (validKey && u.pathname === "/rest/v1/bill_sponsors" && req.method === "GET" &&
      [...u.searchParams.keys()].sort().join() === "limit,order,select,sponsor_slug" &&
      u.searchParams.get("order") === "date_added.desc" && u.searchParams.get("limit") === "100" &&
      u.searchParams.get("select") === "id,bill_id,sponsor_name,sponsor_slug,sponsor_role,chamber,party,district" &&
      profilesQuery.has(u.searchParams.get("sponsor_slug"))) return Response.json([]);

  // The real header ticker calls two bounded public read shapes during hydration.
  // Its server function uses an unwrapped anon client with the literal dummy token.
  if (req.headers.get("apikey") === key && req.headers.get("authorization") === "Bearer " + key &&
      u.pathname === "/rest/v1/daily_articles" && req.method === "GET" &&
      u.searchParams.get("select") === "slug,category,title,dek,author,source_name,source_url,image_url,image_hash,image_category,image_generation_status,featured_image_url,image_alt_text,seo_headline,discover_category,seo_keywords,ctr_score,headline_variants,published_at,kind,score,is_breaking,body_json,quality_flags,content_quality_score" &&
      u.searchParams.get("order") === "published_at.desc,slug.asc" &&
      /^gte\.\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(u.searchParams.get("published_at") ?? "")) {
    const params = [...u.searchParams.keys()].sort().join();
    if ((params === "limit,offset,order,published_at,select" && u.searchParams.get("limit") === "80" && u.searchParams.get("offset") === "0") ||
        (params === "is_breaking,limit,order,published_at,select" && u.searchParams.get("limit") === "12" && u.searchParams.get("is_breaking") === "eq.true")) {
      return Response.json([]);
    }
  }

  // Houston's exact regional query; only the curated fixture's empty feed.
  if (req.headers.get("apikey") === key && req.headers.get("authorization") === "Bearer " + key &&
      u.pathname === "/rest/v1/daily_articles" && req.method === "GET") {
    const params = [...u.searchParams.keys()].sort().join();
    if (params === "affected_regions,limit,order,select" &&
        u.searchParams.get("affected_regions") === "cs.{houston}" && u.searchParams.get("limit") === "74" &&
        u.searchParams.get("order") === "published_at.desc" &&
        u.searchParams.get("select") === "slug,title,dek,category,kind,image_url,image_hash,image_category,featured_image_url,image_alt_text,seo_headline,discover_category,keywords,seo_keywords,source_name,source_url,author,published_at,teams,affected_regions,body_json,quality_flags,content_quality_score") return Response.json([]);
    // The newsroom author directory loads its first 100-row page without a date filter.
    if (params === "limit,offset,order,select" && u.searchParams.get("limit") === "100" &&
        u.searchParams.get("offset") === "0" && u.searchParams.get("order") === "published_at.desc,slug.asc" &&
        u.searchParams.get("select") === "slug,category,title,dek,author,source_name,source_url,image_url,image_hash,image_category,image_generation_status,featured_image_url,image_alt_text,seo_headline,discover_category,seo_keywords,ctr_score,headline_variants,published_at,kind,score,is_breaking,body_json,quality_flags,content_quality_score") return Response.json([]);
  }

  unexpected++;
  // Only method and path: no credentials, query parameters or request bodies.
  console.error("Unmodeled authority fixture request:", req.method, u.pathname);
  return Response.json({ message: "Unmodeled authority fixture request" }, { status: 403 });
}

if (process.argv.includes("--self-test")) {
  const root = "http://127.0.0.1:4176";
  const rpc = "/rest/v1/rpc/related_authority_content";
  const body = JSON.stringify({ p_limit: 12, p_source_type: "government", p_source_key: "land-commissioner" });
  const req = (path, headers = { apikey: key }) => new Request(root + path, { method: "POST", headers, body });
  assert.deepEqual(await (await handle(req(rpc))).json(), []);
  assert.equal((await handle(req(rpc + "?surprise=1"))).status, 403);
  assert.equal((await handle(req(rpc, { apikey: key, authorization: "Bearer synthetic-rejected" }))).status, 403);
  assert.equal((await handle(req("/auth/v1/token"))).status, 403);
  assert.deepEqual(await (await handle(new Request(root + "/__fixture-health"))).json(), { landCalls: 1, unexpected: 3 });
} else {
  Bun.serve({ hostname: "127.0.0.1", port: 4176, fetch: handle });
}
