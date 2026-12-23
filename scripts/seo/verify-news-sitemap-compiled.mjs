import assert from "node:assert/strict";
const upstream = "http://127.0.0.1:4196", worker = "http://127.0.0.1:4195";
const key = "sb_publishable_news_sitemap_fixture";
assert.equal(process.env.SUPABASE_URL, upstream);
assert.equal(process.env.VITE_SUPABASE_URL, upstream);
assert.equal(process.env.SUPABASE_PUBLISHABLE_KEY, key);
assert.equal(process.env.VITE_SUPABASE_PUBLISHABLE_KEY, key);
const edge = {"x-forwarded-host":"keeptxred.com","x-forwarded-proto":"https","cache-control":"no-cache"};
let scenario = "healthy", seen = [];
const now = new Date(Date.now()-60_000).toISOString();
const row = {
  slug:"synthetic-texas-budget-oversight-hearing", kind:"news", title:"Texas Legislature holds state budget oversight hearing",
  dek:"Texas state legislators examine public budget appropriations and government accountability.", category:"Politics",
  discover_category:"Government", source_name:"Texas Legislature", source_url:"https://capitol.texas.gov/",
  published_at:now, updated_at:now, image_url:null, featured_image_url:null, image_generation_status:null,
  quality_flags:["search_recovery_authority","editorial_reviewed","primary_sources"], content_quality_score:95,
  body_json:{updated:now,intro:[Array.from({length:180},(_,i)=>"testword"+i).join(" ")],sections:[],faq:[],sources:[{label:"Texas Legislature",url:"https://capitol.texas.gov/"}]}
};
const fixture = Bun.serve({hostname:"127.0.0.1",port:4196,async fetch(req){
  const u=new URL(req.url);
  const auth=req.headers.get("authorization");
  if(req.method!=="GET"||u.pathname!=="/rest/v1/daily_articles"||req.headers.get("apikey")!==key||(auth!==null&&auth!=="Bearer "+key)){
    console.error("News fixture auth/route denied",{method:req.method,path:u.pathname,keyMatches:req.headers.get("apikey")===key,fixtureBearer:auth==="Bearer "+key,hasAuth:auth!==null});
    return Response.json({message:"Fixture denied"},{status:403});
  }
  const q=u.searchParams;
  if(q.get("select")==="slug,seo_headline"){
    seen.push("headline");
    assert.equal(q.get("slug"),"in.("+row.slug+")");
    if(scenario==="headline-fallback") return Response.json({message:"Fixture unavailable"},{status:503});
    return Response.json([{slug:row.slug,seo_headline:"Verified display headline & budget"}]);
  }
  if(q.get("select")?.includes("body_json")&&q.get("offset")==="0"&&q.get("limit")==="100"){
    seen.push("archive");
    if(scenario==="archive-failure")return Response.json({message:"Fixture unavailable"},{status:503});
    return Response.json(scenario==="empty"?[]:[row]);
  }
  console.error("News fixture unmodeled query",{select:q.get("select"),offset:q.get("offset"),limit:q.get("limit"),mode:scenario});
  return Response.json({message:"Unmodeled fixture"},{status:403});
}});
const proc = Bun.spawn(["bunx","wrangler","dev","--config","dist/server/wrangler.json","--local","--ip","127.0.0.1","--port","4195","--compatibility-date","2026-08-11","--var","SUPABASE_URL:"+upstream,"--var","SUPABASE_PUBLISHABLE_KEY:"+key],{stdout:"inherit",stderr:"inherit"});
try{
  for(let i=0;i<45;i++){if(await fetch(worker+"/robots.txt",{headers:edge,signal:AbortSignal.timeout(1200)}).then(r=>r.ok).catch(()=>false))break;assert.ok(i<44&&proc.exitCode===null,"compiled local Worker did not start");await Bun.sleep(500)}
  for(const mode of ["healthy","empty","headline-fallback","archive-failure","healthy"]){
    scenario=mode;seen=[];
    const res=await fetch(worker+"/sitemap-news.xml?fixture="+mode,{headers:edge,signal:AbortSignal.timeout(20_000)});const xml=await res.text();
    if(mode==="archive-failure"){assert.equal(res.status,503);assert.equal(res.headers.get("cache-control"),"no-store");assert.equal(res.headers.get("retry-after"),"60");assert.ok(!xml.includes("<urlset"));assert.deepEqual(seen,["archive","archive","archive","archive"]);continue}
    assert.equal(res.status,200,mode+" compiled response: "+xml.slice(0,150));
    assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'));
    if(mode==="empty"){assert.deepEqual(seen,["archive"]);assert.ok(!xml.includes(row.slug));continue;}
    // Supabase JS already retries a retryable HTTP 503 three times. The direct
    // helper adds no retry. Keep healthy requests at exactly one per phase.
    assert.deepEqual(seen,mode==="headline-fallback"?["archive","headline","headline","headline","headline"]:["archive","headline"]);
    assert.ok(xml.includes("<loc>https://keeptxred.com/news/"+row.slug+"</loc>"));
    assert.ok(xml.includes("<news:publication_date>"+now+"</news:publication_date>"));
    assert.ok(xml.includes(mode==="headline-fallback"?"<news:title>"+row.title+"</news:title>":"<news:title>Verified display headline &amp; budget</news:title>"));
  }
  console.log("Compiled News sitemap: healthy, intentionally empty, headline fallback, archive 503, recovery passed");
}finally{proc.kill();await proc.exited;fixture.stop(true)}
