import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { PGlite } = createRequire(import.meta.url)('@electric-sql/pglite');
const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const fixture = read('./fixtures/news-coverage-gap-disposable.sql');
const viewMigration = read('../../supabase/migrations/20261007142112_optimize_news_coverage_gap_view_20261007.sql');
const oldMigration = read('../../supabase/migrations/20261007145731_simplify_overdue_coverage_gap_count_20261007.sql');
const migration = read('../../supabase/migrations/20261220193134_optimize_overdue_news_coverage_gap_count.sql');
const oldDigest = 'b46dfd796ea6bbdd9b527ca20919d699';
const newDigest = '7e3e90e27d4c9eb73486b356cb922ff0';
const viewDigest = '268cb90bf18e3c6731ba8e676012b590';
const sig = 'public.count_overdue_news_coverage_gaps(timestamptz)';
const [seed, stress] = fixture.split('-- SPLIT: STRESS FIXTURE');
const baselineSQL = "SELECT count(*)::bigint FROM public.news_coverage_gaps WHERE gap_reason='article_generation_or_publish_gap' AND pub_date<$1::timestamptz";
const baselineIDs = "SELECT id FROM public.news_coverage_gaps WHERE gap_reason='article_generation_or_publish_gap' AND pub_date<now()-interval '10h'";
const body = migration.split('as $$')[1].split('$$;')[0].trim();
const candidateIDs = body.replace('select count(*)::bigint from winners','select id from winners').replace('p_cutoff',"(now()-interval '10h')");
const one = async(d,sql,args=[]) => (await d.query(sql,args)).rows[0];
const snap = async d => one(d,`SELECT md5(prosrc) digest, to_jsonb(p)-'prosrc' meta,
  obj_description(p.oid,'pg_proc') comment, p.xmin::text tuple_xmin,
  md5(pg_get_viewdef('public.news_coverage_gaps'::regclass,true)) view_digest
  FROM pg_proc p WHERE p.oid='${sig}'::regprocedure`);
const ids = async(d,q) => (await one(d,`SELECT array_agg(id ORDER BY id) ids FROM (${q}) s`)).ids;
async function rollback(d,work){await d.exec('BEGIN');try{return await work()}finally{await d.exec('ROLLBACK')}}
async function mustReject(d,mutation){
 const before=await snap(d);
 await rollback(d,async()=>{await d.exec(mutation);
   await assert.rejects(()=>d.exec(migration),e=>e.code==='55000'&&/Coverage count/i.test(e.message));
 });
 assert.deepEqual(await snap(d),before,'rejected mutation must not persist any catalog change');
}
const flatten=node=>[node,...(node.Plans??[]).flatMap(flatten)];
test('guarded overdue coverage count: exact deployed predecessor, metadata, ID parity, negative controls, and buffer plan',async()=>{
 const d=new PGlite();
 try {
  assert.match((await one(d,'SHOW server_version')).server_version,/^17\.5/);
  await d.exec(seed+viewMigration+oldMigration);
  const before=await snap(d);
  assert.equal(before.digest,oldDigest);assert.equal(before.view_digest,viewDigest);
  assert.equal(before.comment,'Counts overdue publishable KeepTXRed coverage gaps from the optimized news_coverage_gaps view.');
  assert.deepEqual(before.meta.proconfig,['search_path=public, pg_temp']);
  assert.deepEqual(before.meta.proacl,['postgres=X/postgres','service_role=X/postgres']);
  assert.equal(before.meta.prosecdef,false);assert.equal(before.meta.provolatile,'s');
  await mustReject(d,oldMigration.replace('select count(*)::bigint','select (count(*)+1)::bigint'));
  await mustReject(d,`GRANT EXECUTE ON FUNCTION ${sig} TO anon`);
  await mustReject(d,`ALTER FUNCTION ${sig} VOLATILE`);
  await mustReject(d,`COMMENT ON FUNCTION ${sig} IS 'tampered comment'`);
  await mustReject(d,viewMigration.replace('>= 40','>= 41'));
  await mustReject(d,"ALTER VIEW public.news_coverage_gaps SET (security_invoker=false)");
  // Rollback-only real guarded replacement must restore exact catalog tuple.
  await rollback(d,async()=>{
   await d.exec(migration);const tmp=await snap(d);
   assert.equal(tmp.digest,newDigest);assert.deepEqual(tmp.meta,before.meta);
  });
  assert.deepEqual(await snap(d),before);
  await d.exec(migration);
  const deployed=await snap(d);
  assert.equal(deployed.digest,newDigest);
  assert.deepEqual(deployed.meta,before.meta);assert.equal(deployed.comment,before.comment);
  assert.equal(deployed.view_digest,before.view_digest);
  await d.exec(migration);
  assert.deepEqual(await snap(d),deployed,'exact deployed state must verify without catalog rewrite');
  await mustReject(d,`GRANT EXECUTE ON FUNCTION ${sig} TO anon`); // already deployed path still guarded
  // Keep exact cutoff and seven-day edge timestamps on the same transaction clock.
  await d.exec("BEGIN; UPDATE public.texas_news_feed SET pub_date=now()-interval '10h' WHERE id=14; UPDATE public.texas_news_feed SET pub_date=now()-interval '7d' WHERE id=15;");
  const expected=[7,9,11,13,15,25,26];
  assert.deepEqual(await ids(d,baselineIDs),expected);
  assert.deepEqual(await ids(d,candidateIDs),expected);
  const edge=await one(d,"SELECT public.count_overdue_news_coverage_gaps(now()-interval '10h') count");
  assert.equal(Number(edge.count),7);
  for(const [mutation,id] of [
    ["and f.pub_date < now()-interval '10h'",3],
    ["and left(coalesce(f.cluster_json->>'publication_readiness',''),5)<>'hold_'",1],
    ["and coalesce(f.source_reputation_score::integer,0)>=55",5],
  ]) {
   const bad=candidateIDs.replace("and f.pub_date >= now() - interval '7 days'","and f.pub_date >= now() - interval '7 days' "+mutation);
   assert.deepEqual(await ids(d,bad),[...expected,id].sort((a,b)=>a-b));
  }
  await d.exec(`INSERT INTO public.texas_news_feed(id,title,pub_date,target_site,viral_score,source_reputation_score,classification_confidence,texas_relevance_score,routing_type) VALUES
   (28,'Route gate winner',now()-interval '20h','keeptxred',65,90,.9,80,null),
   (29,'Route gate winner',now()-interval '20h','keeptxred',70,90,.9,80,'FACEBOOK_ONLY');`);
  const badRoute=candidateIDs.replace("and f.pub_date >= now() - interval '7 days'","and f.pub_date >= now() - interval '7 days' and (f.routing_type is null or f.routing_type <> all(array['FACEBOOK_ONLY','REEL_CANDIDATE']))");
  assert.deepEqual(await ids(d,candidateIDs),expected);assert.deepEqual(await ids(d,baselineIDs),expected);
  assert.deepEqual(await ids(d,badRoute),[...expected,28]);
  await d.exec(stress);
  const cutoffs=(await d.query("SELECT unnest(ARRAY[null::timestamptz,'-infinity'::timestamptz,now()-interval '7d', now()-interval '48h',now()-interval '10h',now(),'infinity'::timestamptz])::text cutoff")).rows;
  for(const {cutoff} of cutoffs){
   const a=await one(d,baselineSQL,[cutoff]);
   const b=await one(d,"SELECT public.count_overdue_news_coverage_gaps($1::timestamptz) AS count",[cutoff]);
   assert.equal(Number(b.count),Number(a.count),`cutoff ${cutoff}`);
   console.log('cutoff parity',cutoff,b.count);
  }
  const oldPlan=(await one(d,"EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) "+baselineSQL,[cutoffs[4].cutoff]))['QUERY PLAN'][0];
  const newPlan=(await one(d,"EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) "+body.replace('p_cutoff','$1::timestamptz'),[cutoffs[4].cutoff]))['QUERY PLAN'][0];
  const oldNodes=flatten(oldPlan.Plan),newNodes=flatten(newPlan.Plan);
  assert.ok(oldNodes.some(n=>n['Relation Name']==='news_research_packets'),'baseline must visit packet table');
  assert.ok(!newNodes.some(n=>n['Relation Name']==='news_research_packets'),'candidate must not visit packet table');
  console.log(JSON.stringify({oldMs:oldPlan['Execution Time'],newMs:newPlan['Execution Time'],oldSharedHits:oldPlan.Plan['Shared Hit Blocks'],newSharedHits:newPlan.Plan['Shared Hit Blocks'],oldNodes:oldNodes.map(n=>({type:n['Node Type'],relation:n['Relation Name'],loops:n['Actual Loops']})),newNodes:newNodes.map(n=>({type:n['Node Type'],relation:n['Relation Name'],loops:n['Actual Loops']}))}));
  await d.exec('ROLLBACK');
 }finally{await d.close()}
});
