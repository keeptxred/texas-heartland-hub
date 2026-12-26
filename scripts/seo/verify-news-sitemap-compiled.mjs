import assert from "node:assert/strict";
import { historicalSoccerRow, soccerSlug, soccerTitle } from "./legacy-soccer-archive-fixture.mjs";
const upstream = "http://127.0.0.1:4196", worker = "http://127.0.0.1:4195";
const key = "sb_publishable_news_sitemap_fixture";
assert.equal(process.env.SUPABASE_URL, upstream);
assert.equal(process.env.VITE_SUPABASE_URL, upstream);
assert.equal(process.env.SUPABASE_PUBLISHABLE_KEY, key);
assert.equal(process.env.VITE_SUPABASE_PUBLISHABLE_KEY, key);
const edge = {"x-forwarded-host":"keeptxred.com","x-forwarded-proto":"https","cache-control":"no-cache"};
let scenario = "healthy", seen = [];
const soccer=historicalSoccerRow();
let archiveReaderSlug=soccerSlug, archiveReaderCalls=[], readerUnexpected=[];
const detailSelect="slug,category,title,dek,author,source_name,source_url,image_url,image_category,featured_image_url,image_alt_text,seo_headline,discover_category,seo_keywords,ctr_score,headline_variants,published_at,updated_at,keywords,body_json,kind";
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
  if(scenario.startsWith("reader-")) {
    const q=u.searchParams;
    if(req.method==="GET"&&req.headers.get("apikey")===key&&(auth===null||auth==="Bearer "+key)) {
      if(u.pathname==="/rest/v1/article_slug_redirects"&&q.get("select")==="old_slug,new_slug"&&q.get("old_slug")==="eq."+archiveReaderSlug&&[...q.keys()].sort().join(",")==="old_slug,select"){
        archiveReaderCalls.push("redirect");return Response.json([]);
      }
      if(u.pathname==="/rest/v1/daily_articles"&&q.get("select")===(archiveReaderSlug===soccerSlug?detailSelect+",quality_flags":detailSelect)&&q.get("slug")==="eq."+archiveReaderSlug&&q.get("limit")==="1"&&[...q.keys()].sort().join(",")==="limit,select,slug"){
        archiveReaderCalls.push("detail");
        const current=structuredClone(soccer);
        current.slug=archiveReaderSlug;
        if(scenario==="reader-body")current.body_json.intro[0]+=" Unverified addition.";
        if(scenario==="reader-flags")current.quality_flags=current.quality_flags.filter(x=>x!=="seo_noindex");
        if(scenario==="reader-source")current.source_url="https://example.com/wrong";
        if(scenario==="reader-kind")current.kind="news";
        return Response.json([current]);
      }
      // Existing header news-list calls are separate from the archive detail.
      const headerSelect="slug,category,title,dek,author,source_name,source_url,image_url,image_hash,image_category,image_generation_status,featured_image_url,image_alt_text,seo_headline,discover_category,seo_keywords,ctr_score,headline_variants,published_at,kind,score,is_breaking,body_json,quality_flags,content_quality_score";
      if(u.pathname==="/rest/v1/daily_articles"&&q.get("select")===headerSelect&&q.get("order")==="published_at.desc,slug.asc"&&/^gte\.\d{4}-\d{2}-\d{2}T/.test(q.get("published_at")||"")&&
        (([...q.keys()].sort().join(",")==="limit,offset,order,published_at,select"&&q.get("offset")==="0"&&q.get("limit")==="80")||
        ([...q.keys()].sort().join(",")==="is_breaking,limit,order,published_at,select"&&q.get("is_breaking")==="eq.true"&&q.get("limit")==="12")))return Response.json({message:"Fixture header news unavailable"},{status:403});
    }
    readerUnexpected.push(req.method+" "+u.pathname);
    return Response.json({message:"Unmodeled archive detail fixture"},{status:403});
  }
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
    return Response.json(scenario==="empty"?[]:scenario==="soccer-sitemap"?[row,soccer]:[row]);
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
  scenario="soccer-sitemap";seen=[];
  const sitemap=await fetch(worker+"/sitemap-news.xml?fixture=soccer-hold",{headers:edge,signal:AbortSignal.timeout(20_000)});
  const sitemapText=await sitemap.text();
  assert.equal(sitemap.status,200);assert.ok(sitemapText.includes(row.slug));assert.ok(!sitemapText.includes(soccerSlug));assert.deepEqual(seen,["archive","headline"]);
  console.log("Compiled News sitemap: healthy, intentionally empty, headline fallback, archive 503, recovery and held soccer exclusion passed");
  for(const mode of ["reader-positive","reader-body","reader-flags","reader-source","reader-kind","reader-other"]){
    scenario=mode;archiveReaderSlug=mode==="reader-other"?soccerSlug+"-other":soccerSlug;archiveReaderCalls=[];readerUnexpected=[];
    const path="/news/"+archiveReaderSlug;
    const res=await fetch(worker+path,{headers:edge,signal:AbortSignal.timeout(20_000)});
    const html=await res.text();
    assert.deepEqual(archiveReaderCalls,["redirect","detail"],mode+" exact existing two detail reads, no extra indexability probe or retries");
    assert.deepEqual(readerUnexpected,[],mode+" no other archive detail request");
    if(mode!=="reader-positive"){
      assert.equal(res.status,404,mode);assert.ok(!html.includes('data-legacy-soccer-archive="true"'));continue;
    }
    assert.equal(res.status,200,mode);
    assert.ok(/<link[^>]*rel="canonical"[^>]*href="https:\/\/keeptxred\.com\/news\//.test(html));
    assert.ok(html.includes('href="https://keeptxred.com'+path+'"'));
    const robots=[...html.matchAll(/<meta\b[^>]*name="robots"[^>]*>/gi)].map(m=>/\bcontent="([^"]+)"/.exec(m[0])?.[1]);
    assert.deepEqual(robots,["noindex,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"]);
    assert.deepEqual([...html.matchAll(/<title>([^<]*)<\/title>/gi)].map(m=>m[1]),["Texas Soccer and the 2026 World Cup Archive | Keep TX Red"]);
    const descriptions=[...html.matchAll(/<meta\b[^>]*name="description"[^>]*>/gi)].map(m=>/\bcontent="([^"]+)"/.exec(m[0])?.[1]);
    assert.deepEqual(descriptions,["Archived 2026 World Cup coverage: Texas fan culture, FC Dallas youth participation and the original source links. Not a current news report."]);
    assert.ok(!html.includes('aria-label="More Texas from TexasDefined"'));
    const footer=html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)?.[0];
    assert.ok(footer&&footer.includes('href="https://texasdefined.com"')&&footer.includes('href="/privacy"'),"ordinary site footer remains");
    const article=html.match(/<article[^>]*data-legacy-soccer-archive="true"[\s\S]*?<\/article>/)?.[0];
    assert.ok(article,mode+" explicit archive article");
    assert.ok(article.includes('data-adsense-ineligible="true"'));
    assert.ok(article.includes(soccerTitle));assert.ok(article.includes("Archived historical reporting."));
    assert.ok(article.includes("July 10, 2026")&&article.includes("September 17, 2026"));
    for(const source of soccer.body_json.sources)assert.ok(article.includes('href="'+source.url+'"'),source.url);
    for(const absent of [/<img\b/i,/data-ktr-contextual-affiliate-slot/i,/data-google-preferred-source-cta/i,/newsletter-heading/i,/Related Articles/i,/Take the next step/i,/Frequently Asked Questions/i,/Key Takeaways/i])assert.ok(!absent.test(article),String(absent));
    for(const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi))assert.ok(!/"@type"\s*:\s*"NewsArticle"/.test(m[1]));
  }
  console.log("Compiled historical soccer archive: exact HTTP200/reader, noindex, four source links, no promotional surfaces or image; body/flags/source/kind/other-slug negatives return 404.");
}finally{proc.kill();await proc.exited;fixture.stop(true)}
