import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
const container=process.env.PROJECTION_TEST_POSTGRES_CONTAINER;
assert.match(container||'',/^[a-f0-9]{12,64}$/);
function client(){
 const p=spawn('docker',['exec','-i','-e','PGPASSWORD=fixture-only',container,'psql','-X','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose','-Atq','-U','postgres','-d','archive_memo_ci'],{stdio:['pipe','pipe','pipe']});
 let out='',err='';const waiters=[];
 p.stdout.setEncoding('utf8');p.stderr.setEncoding('utf8');
 p.stdout.on('data',x=>{out+=x;for(const w of waiters)if(out.split('\n').includes(w.marker))w.resolve()});
 p.stderr.on('data',x=>err+=x);
 const done=new Promise((resolve,reject)=>{p.on('error',reject);p.on('exit',code=>{for(const w of waiters)w.reject(Error('psql exited before marker'));resolve({code,out,err})})});
 return {send:s=>p.stdin.write(s+'\n'),end:()=>p.stdin.end(),mark:marker=>new Promise((resolve,reject)=>{if(out.split('\n').includes(marker))resolve();else waiters.push({marker,resolve,reject})}),done};
}
async function run(sql,fail=null){const p=client();p.send(sql);p.end();const r=await p.done;if(fail){assert.notEqual(r.code,0,r.out);assert.match(r.err,fail);}else assert.equal(r.code,0,r.err);return r.out.trim()}

const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const throttleSource=read('../../supabase/migrations/20261027213152_throttle_unchanged_news_event_fact_refresh_and_sources_20261027.sql');
const factSource=read('../../supabase/migrations/20260816151000_add_news_event_fact_provenance.sql');
const exactFunction=(src,name,ending)=>{const i=src.indexOf('CREATE OR REPLACE FUNCTION '+name+'('),j=src.indexOf(ending,i);assert.ok(i>=0&&j>i,name);return src.slice(i,j+ending.length);};
const predecessor=read('./fixtures/archive-reference-exact-predecessors.sql');
const historical=read('../../supabase/migrations/20261126143056_add_direct_private_cold_archive_without_staging.sql');
const migration=read('../../supabase/migrations/20261220173052_preserve_direct_archive_integer_references.sql');
const candidate=read('./fixtures/archive-memo-reference-exact-candidate.sql');
const fn=(s,n)=>{const i=s.indexOf('CREATE OR REPLACE FUNCTION '+n+'('),j=s.indexOf('$fn$;',i);assert.ok(i>=0&&j>i,n);return s.slice(i,j+5)};
const fixedFns=['private.direct_cold_ids','public.snapshot_direct_cold_feed_shard'].map(n=>fn(migration,n)).join('\n');
const sha=s=>createHash('sha256').update(s).digest('hex');
const lit=s=>"'"+s.replaceAll("'","''")+"'";
const first='3200000025',second='3200000026',ids="ARRAY['"+first+"','"+second+"']::text[]";
const guards=[['ai_rewrite_cache','feed_item_id'],['ai_rewrite_failures','feed_item_id'],['ai_rewrite_manual_bypass','feed_item_id'],['ai_rewrite_usage','feed_item_id'],['flyover_aug10_reconciliation','feed_id'],['news_event_article_updates','feed_item_id'],['news_event_cluster_sources','feed_item_id'],['texasdefined_articles','source_feed_id']];
await run(`
 CREATE SCHEMA private; CREATE SCHEMA storage;
 CREATE ROLE archive_fixture_owner; CREATE ROLE service_role; CREATE ROLE anon; CREATE ROLE authenticated;
 CREATE TABLE public.texas_news_feed(id bigint primary key,created_at timestamptz,pub_date timestamptz,internal_slug text,texasdefined_slug text,link text,body text);
 CREATE INDEX feed_mod32 ON public.texas_news_feed((id%32),id);
 CREATE TABLE public.news_story_clusters(id uuid primary key);
 CREATE TABLE public.news_publish_candidates(id uuid primary key,cluster_id uuid REFERENCES public.news_story_clusters(id));
 CREATE TABLE public.news_research_packets(id uuid primary key,cluster_id uuid REFERENCES public.news_story_clusters(id));
 CREATE TABLE public.news_story_cluster_items(id bigint primary key,cluster_id uuid REFERENCES public.news_story_clusters(id),feed_item_id bigint REFERENCES public.texas_news_feed(id));
 CREATE TABLE public.newsroom_generation_drafts(id bigint primary key,candidate_id uuid REFERENCES public.news_publish_candidates(id),cluster_id uuid REFERENCES public.news_story_clusters(id));
 CREATE TABLE public.news_feed_normalization(feed_item_id bigint PRIMARY KEY REFERENCES public.texas_news_feed(id) ON DELETE CASCADE,duplicate_of_feed_item_id bigint REFERENCES public.texas_news_feed(id) ON DELETE SET NULL,label text);
 CREATE TABLE public.newsroom_source_page_fetch_state(feed_item_id bigint PRIMARY KEY REFERENCES public.texas_news_feed(id) ON DELETE CASCADE,fetched boolean);
 CREATE TABLE public.news_event_facts(id bigint PRIMARY KEY,source_feed_item_ids jsonb NOT NULL,cluster_id uuid,fact_key text,confidence real NOT NULL DEFAULT 0.5,last_seen_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(cluster_id,fact_key));
 CREATE TABLE public.news_event_reconciliation_holds(feed_item_ids bigint[]);
 CREATE TABLE public.daily_articles(source_url text);
 ${guards.map(([t,c])=>'CREATE TABLE public.'+t+'('+c+' bigint REFERENCES public.texas_news_feed(id));').join('\n')}
 CREATE TABLE storage.buckets(id text,public boolean);
 CREATE TABLE storage.objects(bucket_id text,name text,metadata jsonb);
 CREATE TABLE private.feed_cold_batches(id integer);
 CREATE TABLE private.newsroom_cold_batches(id integer);
 CREATE TABLE private.free_tier_feed_staging_claims(id integer);
 CREATE TABLE private.free_tier_newsroom_staging_claims(id integer);
 CREATE TABLE private.free_tier_feed_retention_runs(manifest_name text,archived_feed_rows int,retired_feed_rows int,database_bytes_at_retirement bigint);
 CREATE TABLE private.free_tier_newsroom_retention_runs(manifest_name text,archived_cluster_rows int,retired_cluster_rows int,database_bytes_at_retirement bigint);
 INSERT INTO storage.buckets VALUES ('shared-postgres-cold-archives',false);
 INSERT INTO public.texas_news_feed VALUES(${first},now()-interval '100 days',now()-interval '100 days',NULL,NULL,'fixture-first','fixture one'),(${second},now()-interval '99 days',now()-interval '99 days',NULL,NULL,'fixture-second','fixture two');
 INSERT INTO public.news_feed_normalization VALUES(${first},NULL,'fixture normalization');
 INSERT INTO public.newsroom_source_page_fetch_state VALUES(${first},true);
`);
await run(['private.direct_cold_payload','private.direct_cold_check_fk_contract','public.verify_direct_cold_retirement'].map(n=>fn(historical,n)).join('\n')+'\n'+predecessor);
await run("ALTER FUNCTION private.direct_cold_ids(text,integer,text[]) OWNER TO archive_fixture_owner; ALTER FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) OWNER TO archive_fixture_owner; REVOKE ALL ON FUNCTION private.direct_cold_ids(text,integer,text[]) FROM PUBLIC,anon,authenticated,service_role; REVOKE ALL ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) TO service_role; GRANT USAGE ON SCHEMA private,public TO archive_fixture_owner; GRANT SELECT ON ALL TABLES IN SCHEMA public TO archive_fixture_owner;");
await run(migration);
const catalog=()=>run("SELECT (pg_catalog.to_jsonb(p)-'prosrc')::text FROM pg_catalog.pg_proc p WHERE p.oid IN ('private.direct_cold_ids(text,integer,text[])'::regprocedure,'public.snapshot_direct_cold_feed_shard(integer,integer)'::regprocedure) ORDER BY proname;");
const before=await catalog();
const payload=await run("SELECT private.direct_cold_payload('feed',"+ids+")::text;");
const folder='postgres-cold/2026-12-20/',gzip='a'.repeat(64),object=folder+'direct-feed-'+gzip+'.json.gz';
const manifest=JSON.stringify({format:'direct-cold-v1',project:'ftkznprjljkhymknvhye',kind:'feed',payload_sha256:sha(payload),parent_count:2,payload_bytes:Buffer.byteLength(payload),gzip_sha256:gzip,object_name:object,compressed_bytes:100});
const manifestName=folder+'manifest-'+sha(manifest)+'.json';
await run("INSERT INTO storage.objects VALUES ('shared-postgres-cold-archives',"+lit(manifestName)+","+lit(JSON.stringify({mimetype:'application/json',size:Buffer.byteLength(manifest)}))+"::jsonb),('shared-postgres-cold-archives',"+lit(object)+","+lit(JSON.stringify({mimetype:'application/gzip',size:100}))+"::jsonb);");
const verify=(retire=false)=>"SELECT public.verify_direct_cold_retirement('feed',"+[payload,manifest,manifestName].map(lit).join(',')+","+(retire?'true':'false')+")::text;";
const snap=()=>run('SELECT public.snapshot_direct_cold_feed_shard(25,1)::text;');
const counts=()=>run("SELECT (SELECT count(*) FROM public.texas_news_feed WHERE id=ANY("+ids+"::bigint[]))||':'||(SELECT count(*) FROM public.news_feed_normalization WHERE feed_item_id="+first+")||':'||(SELECT count(*) FROM public.newsroom_source_page_fetch_state WHERE feed_item_id="+first+")||':'||(SELECT count(*) FROM private.free_tier_feed_retention_runs);");
// fixture id array cast is text[]→bigint[] (pgsql native).
assert.equal(await counts(),'2:1:1:0');
const baselineSnap=await snap();assert.equal(JSON.parse(await run(verify())).verified,true);
// Install the exact two existing production BEFORE UPDATE functions on compatible synthetic fixture.
await run(exactFunction(throttleSource,'private.throttle_unchanged_news_event_fact_refresh','$func$;')+'\n'+exactFunction(factSource,'public.news_event_fact_set_updated_at','$;')+
  "\nREVOKE ALL ON FUNCTION private.throttle_unchanged_news_event_fact_refresh() FROM PUBLIC,anon,authenticated;"+
  "CREATE TRIGGER aaa_skip_noop_news_event_facts BEFORE UPDATE ON public.news_event_facts FOR EACH ROW EXECUTE FUNCTION private.throttle_unchanged_news_event_fact_refresh();"+
  "CREATE TRIGGER trg_news_event_facts_updated_at BEFORE UPDATE ON public.news_event_facts FOR EACH ROW EXECUTE FUNCTION public.news_event_fact_set_updated_at();");
// Existing non-superuser source owner and exact service_role writer, without any new index or role privilege.
await run("ALTER TABLE public.news_event_facts OWNER TO archive_fixture_owner; GRANT USAGE,CREATE ON SCHEMA public TO archive_fixture_owner; GRANT SELECT,INSERT,UPDATE,DELETE,TRUNCATE ON public.news_event_facts TO service_role;");
await run(candidate);
assert.equal(await catalog(),before);
assert.equal(await snap(),baselineSnap);
assert.equal(JSON.parse(await run(verify())).verified,true);
assert.equal(await counts(),'2:1:1:0');
const indexSignature=()=>run("SELECT string_agg(indexrelid::text||':'||pg_get_indexdef(indexrelid), E'\\n' ORDER BY indexrelid) FROM pg_index WHERE indrelid='public.news_event_facts'::regclass");
const sourceIndexes=await indexSignature();
// Decimal-first cache identity: actual protected feed parent, not a coincident hard guard.
await run("SET ROLE service_role;INSERT INTO public.news_event_facts(id,source_feed_item_ids) SELECT g,("+lit('['+first+'.0]')+"::jsonb) FROM generate_series(1001,1200)g;ANALYZE public.news_event_facts;");
assert.equal(await snap(),baselineSnap);assert.equal(JSON.parse(await run(verify())).verified,true);
await run("SET ROLE service_role;INSERT INTO public.news_event_facts(id,source_feed_item_ids) VALUES(1201,"+lit('['+first+']')+"::jsonb);");
assert.deepEqual(JSON.parse(await snap()).parent_ids,[]);await run(verify(true),/protected references/);
await run("SET enable_memoize=off;"+verify(true),/protected references/);
assert.equal(await counts(),'2:1:1:0');
await run("SET ROLE service_role; DELETE FROM public.news_event_facts WHERE id=1201; INSERT INTO public.news_event_facts(id,source_feed_item_ids) VALUES(1202,"+lit('["000'+second+'"]')+"::jsonb);");
await run(verify(true),/protected references/);assert.equal(await counts(),'2:1:1:0');
await run("SET ROLE service_role; DELETE FROM public.news_event_facts WHERE id BETWEEN 1001 AND 1202;");
assert.equal(await snap(),baselineSnap);
console.log('PASS actual decimal-only versus decimal-first integer and padded second parent, memo off/on parity');
async function holding(sql){const c=client();c.send("BEGIN;"+sql+"; SELECT 'LOCKED';");await c.mark('LOCKED');return c;}
async function finish(c,commit=false){c.send(commit?'COMMIT;':'ROLLBACK;');c.end();const r=await c.done;assert.equal(r.code,0,r.err);}
async function rejectWhileHeld(sql){
 const c=await holding(sql);
 try{await run(verify(),/55P03/);await run(verify(true),/55P03/);assert.equal(await counts(),'2:1:1:0');}
 finally{await finish(c);}
 assert.equal(JSON.parse(await run(verify())).verified,true);
}
// Source writer race: independent sessions and deterministic marker, no sleep.
const a=await holding("SET LOCAL ROLE service_role; INSERT INTO public.news_event_facts VALUES(1,'["+first+"]'::jsonb)");
try{
 assert.equal(await snap(),baselineSnap); // prior committed MVCC state
 await run(verify(),/55P03/);await run(verify(true),/55P03/);
 assert.equal(await counts(),'2:1:1:0');
}finally{await finish(a,true)}
assert.deepEqual(JSON.parse(await snap()).parent_ids,[]);
await run(verify(),/P0001.*protected references|protected references/i);
await run(verify(true),/P0001.*protected references|protected references/i);
assert.equal(await counts(),'2:1:1:0');
await run("SET ROLE service_role; DELETE FROM public.news_event_facts WHERE id=1;");
assert.equal(await snap(),baselineSnap);
console.log('PASS actual verifier race: old MVCC snapshot may select, source SHARE NOWAIT blocks, committed ref blocks both dry and final');
// Malformed source fact similarly blocks under lock; after commit exact selector fails closed.
for(const malformed of ['{}','["9223372036854775808"]']){
 const w=await holding("SET LOCAL ROLE service_role; INSERT INTO public.news_event_facts VALUES(2,"+lit(malformed)+"::jsonb)");
 try{assert.equal(await snap(),baselineSnap);await run(verify(true),/55P03/)}finally{await finish(w,true)}
 await run('SELECT public.snapshot_direct_cold_feed_shard(25,1);',/22023|22003|cannot extract elements|out of range/);
 await run(verify(),/22023|22003|cannot extract elements|out of range/);await run(verify(true),/22023|22003|cannot extract elements|out of range/);
 await run('SET ROLE service_role; DELETE FROM public.news_event_facts WHERE id=2;');assert.equal(await snap(),baselineSnap);
}
// Existing three table and three row lock classes. Fact lock tested above.
await rejectWhileHeld('LOCK TABLE public.daily_articles IN ROW EXCLUSIVE MODE');
await rejectWhileHeld('LOCK TABLE public.news_event_reconciliation_holds IN ROW EXCLUSIVE MODE');
await rejectWhileHeld('SELECT id FROM public.texas_news_feed WHERE id='+first+' FOR UPDATE');
await rejectWhileHeld('SELECT feed_item_id FROM public.news_feed_normalization WHERE feed_item_id='+first+' FOR UPDATE');
await rejectWhileHeld('SELECT feed_item_id FROM public.newsroom_source_page_fetch_state WHERE feed_item_id='+first+' FOR UPDATE');
console.log('PASS all existing feed table/parent/child NOWAIT locks block actual verifier, no ledger side effects');

// During final retirement transaction, source write must wait on unchanged SHARE fact lock.
// Roll back fixture retirement before letting the writer finish (no committed fixture deletion).
const ret=await holding(verify(true));
const writer=client();writer.send("SET application_name='memo_postretire_writer'; BEGIN; SET LOCAL ROLE service_role; INSERT INTO public.news_event_facts VALUES(3,'["+first+"]'::jsonb); COMMIT;");writer.end();
let blocked=false;
try{
 for(let i=0;i<40;i++){const x=await run("SELECT coalesce(bool_or(wait_event_type='Lock'),false) FROM pg_stat_activity WHERE application_name='memo_postretire_writer';");if(x==='t'){blocked=true;break}await new Promise(r=>setTimeout(r,50))}
 assert.equal(blocked,true,'source writer must wait for full verifier SHARE lock');assert.equal(await counts(),'2:1:1:0','uncommitted fixture retire invisible');
} finally {await finish(ret,false);}
assert.equal((await writer.done).code,0);await run(verify(true),/protected references/i);await run('SET ROLE service_role;DELETE FROM public.news_event_facts WHERE id=3;');
assert.equal(await counts(),'2:1:1:0');
assert.equal(JSON.parse(await run(verify())).verified,true);
const proof=client();proof.send("BEGIN;"+verify(true)+"SELECT (SELECT count(*) FROM public.texas_news_feed WHERE id IN ("+first+","+second+"))||':'||(SELECT count(*) FROM public.news_feed_normalization WHERE feed_item_id="+first+")||':'||(SELECT count(*) FROM public.newsroom_source_page_fetch_state WHERE feed_item_id="+first+")||':'||(SELECT count(*) FROM private.free_tier_feed_retention_runs);ROLLBACK;");proof.end();const rolled=await proof.done;assert.equal(rolled.code,0,rolled.err);assert.match(rolled.out,/0:0:0:1/);assert.equal(await counts(),'2:1:1:0');
console.log('PASS retirement lock blocks source writer until rollback, exact cascade/ledger transaction rollback');
// Existing-source workload: fact width comparable to previously observed 114MB. No new persisted index.
await run("ALTER TABLE public.news_event_facts ADD COLUMN fixture_detail text; INSERT INTO public.news_event_facts(id,source_feed_item_ids,fixture_detail) SELECT g+100000,jsonb_build_array(g%6381+1,(g%6381+2)::text,'000'||(g%6381+3)::text),repeat(md5(g::text),20) FROM generate_series(1,117160)g; INSERT INTO public.texas_news_feed SELECT g,CASE WHEN g%32=13 AND g NOT IN (SELECT s FROM generate_series(6400,7000)s WHERE s%32=13 LIMIT 17) THEN now() ELSE now()-interval '50 days' END,now()-interval '60 days',NULL,NULL,'wide-'||g,repeat(md5(g::text),32) FROM generate_series(1,23317)g; ANALYZE;");
const bodyQuery=body=>{const fn=body.slice(body.indexOf('CREATE OR REPLACE FUNCTION public.snapshot_direct_cold_feed_shard'));const i=fn.indexOf('WITH candidates AS MATERIALIZED'),j=fn.indexOf('payload:=',i);assert.ok(i>=0&&j>i);return fn.slice(i,j).replace(/\bINTO ids\b/,'').replace(/\bp_shard\b/g,'13').replace(/\bp_limit\b/g,'25');};
const narrowPlan=async()=>JSON.parse(await run('EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) '+bodyQuery(candidate)))[0];
function collect(p,n,out=[]){if(p['Node Type']===n)out.push(p);for(const child of p.Plans??[])collect(child,n,out);return out}
let expectedHeavy;
async function compare(label){
 let expected;
 for(const [name,body] of [['fixed',fixedFns],['memo',candidate],['memo',candidate],['fixed',fixedFns]]){
  await run(body);
  const x=await run('SELECT public.snapshot_direct_cold_feed_shard(13,25)::text;');if(expected===undefined)expected=x;else assert.equal(x,expected);
  assert.equal(JSON.parse(await run(verify())).verified,true);
  for(const [path,q] of [['full-snapshot','SELECT public.snapshot_direct_cold_feed_shard(13,25)'],['full-dry-run',verify(false)]]){
   const p=JSON.parse(await run('EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) '+q))[0];
   console.log(JSON.stringify({label,name,path,executionMs:p['Execution Time'],hits:p.Plan['Shared Hit Blocks'],reads:p.Plan['Shared Read Blocks'],tempWrites:p.Plan['Temp Written Blocks']}));
  }
 }
 await run(candidate);
 return expected;
}
await compare('17 candidates repeated source arrays');
const np=await narrowPlan();const mem=collect(np.Plan,'Memoize');
console.log(JSON.stringify({label:'narrow-memo-plan',cache:mem.map(n=>({key:n['Cache Key'],mode:n['Cache Mode'],hits:n['Cache Hits'],misses:n['Cache Misses'],evictions:n['Cache Evictions']}))}));
assert.ok(mem.some(n=>n['Cache Mode']==='binary'&&n['Cache Hits']>0),'representative repeated source plan must demonstrate actual binary memo benefit');
const countShard=()=>run("SELECT count(*) FROM public.texas_news_feed WHERE id%32=13 AND created_at<now()-interval '21 days'");
assert.equal(await countShard(),'17');
await run("UPDATE public.texas_news_feed SET created_at=now()-interval '50 days' WHERE id IN (SELECT id FROM public.texas_news_feed WHERE id%32=13 ORDER BY id LIMIT 47); ANALYZE public.texas_news_feed;");
assert.equal(await countShard(),'64');
await compare('64-candidate boundary');
await run("UPDATE public.texas_news_feed SET created_at=now()-interval '50 days' WHERE id=(SELECT id FROM public.texas_news_feed WHERE id%32=13 AND created_at>=now()-interval '21 days' LIMIT 1); ANALYZE public.texas_news_feed;");
assert.equal(await countShard(),'65');await compare('65-candidate original fallback boundary');
const broad=await narrowPlan();
const broadMemo=collect(broad.Plan,'Memoize');assert.ok(broadMemo.every(n=>n['Actual Loops']===0),'broad query must not actually execute memo branch');
await run("UPDATE public.texas_news_feed SET created_at=now()-interval '50 days' WHERE id%32=13; UPDATE public.news_event_facts SET source_feed_item_ids=jsonb_build_array(id+5000000) WHERE id BETWEEN 100001 AND 217160; ANALYZE;");
await compare('729 broad candidates unique source original fallback');
assert.equal(await indexSignature(),sourceIndexes);assert.equal(await catalog(),before);
console.log('PASS exact unchanged source indexes and archive metadata, full snapshot/dry-run byte parity through 64/65 threshold, broad original fallback, and native binary memo evidence');

