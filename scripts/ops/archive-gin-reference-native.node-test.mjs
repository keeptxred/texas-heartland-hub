import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
const container=process.env.PROJECTION_TEST_POSTGRES_CONTAINER;
assert.match(container||'',/^[a-f0-9]{12,64}$/);
function client(){
 const p=spawn('docker',['exec','-i','-e','PGPASSWORD=fixture-only',container,'psql','-X','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose','-Atq','-U','postgres','-d','archive_gin_ci'],{stdio:['pipe','pipe','pipe']});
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
const ginGuard=read('./fixtures/archive-gin-reference-native-guard.sql');
const candidate=read('./fixtures/archive-gin-reference-exact-candidate.sql');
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
// Native non-superuser table-owner fixture: create index concurrently as the archive/table owner, not container superuser.
await run("ALTER TABLE public.news_event_facts OWNER TO archive_fixture_owner; GRANT USAGE,CREATE ON SCHEMA public TO archive_fixture_owner; GRANT SELECT,INSERT,UPDATE,DELETE,TRUNCATE ON public.news_event_facts TO service_role;");
await run(ginGuard);
await run("CREATE TABLE public.base_facts(LIKE public.news_event_facts INCLUDING ALL); CREATE TRIGGER aaa_skip_noop_news_event_facts BEFORE UPDATE ON public.base_facts FOR EACH ROW EXECUTE FUNCTION private.throttle_unchanged_news_event_fact_refresh(); CREATE TRIGGER trg_news_event_facts_updated_at BEFORE UPDATE ON public.base_facts FOR EACH ROW EXECUTE FUNCTION public.news_event_fact_set_updated_at();");
const indexFlags=name=>run("SELECT indisvalid::text||':'||indisready::text||':'||indislive::text FROM pg_catalog.pg_index WHERE indexrelid=to_regclass('public."+name+"');");
async function waitFor(label,fn){for(let i=0;i<100;i++){if(await fn())return;await new Promise(r=>setTimeout(r,100))}throw Error('bounded fixture wait failed: '+label);}
async function openHold(sql,marker){const p=client();p.send("BEGIN;"+sql+";SELECT '"+marker+"';");await p.mark(marker);return p;}
async function closeHold(p,commit=true){p.send(commit?'COMMIT;':'ROLLBACK;');p.end();const r=await p.done;assert.equal(r.code,0,r.err);}
// Cancel CONCURRENTLY after catalog artifact exists, while source writer holds conflicting transaction.
const pre=await openHold("SET LOCAL ROLE service_role; INSERT INTO public.news_event_facts(id,source_feed_item_ids) VALUES (992001,'[992002]'::jsonb)",'BEFORE_BUILD');
const canceled=client();canceled.send("SET application_name='gin_fixture_cancel';SET ROLE archive_fixture_owner;CREATE INDEX CONCURRENTLY lab_facts_refs_gin ON public.news_event_facts USING gin(lab.exact_ref_ids_v1(source_feed_item_ids)) WITH(fastupdate=off);");canceled.end();
try{
 await waitFor('invalid catalog artifact before first build',async()=>{const f=await indexFlags('lab_facts_refs_gin');return f==='false:false:true'});
 assert.equal(await run("SELECT coalesce(bool_or(pg_cancel_backend(pid)),false) FROM pg_stat_activity WHERE application_name='gin_fixture_cancel';"),'t');
 const r=await canceled.done;assert.notEqual(r.code,0);assert.match(r.err,/57014/);
 assert.match(await indexFlags('lab_facts_refs_gin'),/^false:/);
}finally{await closeHold(pre,true)}
assert.equal(await run("SELECT count(*) FROM public.news_event_facts WHERE id=992001;"),'1');
await run("SET ROLE archive_fixture_owner; DROP INDEX CONCURRENTLY public.lab_facts_refs_gin;");
assert.equal(await indexFlags('lab_facts_refs_gin'),'');
console.log('PASS actual non-superuser concurrent build cancellation, invalid artifact and exact concurrent cleanup; source writer preserved');
// Old MVCC reader pins snapshot while concurrent build becomes ready but not valid.
const old=client();old.send("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY; SELECT count(*) FROM public.news_event_facts;SELECT 'OLD_SNAPSHOT';");await old.mark('OLD_SNAPSHOT');
const startLsn=await run('SELECT pg_current_wal_insert_lsn();'),startBuild=performance.now();
const build=client();build.send("SET application_name='gin_fixture_build';SET ROLE archive_fixture_owner;CREATE INDEX CONCURRENTLY lab_facts_refs_gin ON public.news_event_facts USING gin(lab.exact_ref_ids_v1(source_feed_item_ids)) WITH(fastupdate=off);");build.end();
try{
 await waitFor('ready but not valid concurrent index',async()=>await indexFlags('lab_facts_refs_gin')==='false:true:true');
 // Index-ready source write must succeed under exact service_role decoder-only EXECUTE.
 await run("SET ROLE service_role; INSERT INTO public.news_event_facts(id,source_feed_item_ids) VALUES (992003,'[\"000992004\"]'::jsonb);");
}finally{await closeHold(old,true)}
const built=await build.done;assert.equal(built.code,0,built.err);assert.equal(await indexFlags('lab_facts_refs_gin'),'true:true:true');
await run("SET ROLE archive_fixture_owner;CREATE INDEX CONCURRENTLY lab_facts_invalid_idx ON public.news_event_facts((1)) WHERE lab.exact_ref_ids_v1(source_feed_item_ids) IS NULL;");
assert.equal(await indexFlags('lab_facts_invalid_idx'),'true:true:true');
assert.equal(await run("SET ROLE archive_fixture_owner;SELECT count(*) FROM public.news_event_facts WHERE lab.exact_ref_ids_v1(source_feed_item_ids) @> ARRAY[992004]::bigint[];"),'1');
console.log(JSON.stringify({concurrentBuildIncludingControlledWriterMs:Math.round(performance.now()-startBuild),walBytesIncludingWriter:await run("SELECT pg_wal_lsn_diff(pg_current_wal_insert_lsn(),'"+startLsn+"'::pg_lsn)::bigint;")}));
console.log('PASS actual simultaneous source write during ready/not-valid concurrent index and final exact typed membership');
await run("SET ROLE archive_fixture_owner;INSERT INTO lab.index_state VALUES(true,lab.index_signature());SELECT lab.assert_valid();");
await run(candidate);
assert.equal(await catalog(),before);
assert.equal(await snap(),baselineSnap);
assert.equal(JSON.parse(await run(verify())).verified,true);
assert.equal(await counts(),'2:1:1:0');
console.log('PASS exact fixed archive baseline and projected payload, function metadata and private Storage manifest dry-run');

async function holding(sql){const c=client();c.send("BEGIN;"+sql+"; SELECT 'LOCKED';");await c.mark('LOCKED');return c;}
async function finish(c,commit=false){c.send(commit?'COMMIT;':'ROLLBACK;');c.end();const r=await c.done;assert.equal(r.code,0,r.err);}
async function rejectWhileHeld(sql){
 const c=await holding(sql);
 try{await run(verify(),/55P03/);await run(verify(true),/55P03/);assert.equal(await counts(),'2:1:1:0');}
 finally{await finish(c);}
 assert.equal(JSON.parse(await run(verify())).verified,true);
}
// Actual writer composition: lexical BEFORE no-op throttle, actual updated_at trigger, and native GIN expression maintenance.
// Test existing 100-row cluster_id/fact_key upsert contract; SQL fixture carries only the relevant columns.
const cluster="'00000000-0000-0000-0000-000000000099'::uuid";
const upsert=" ON CONFLICT(cluster_id,fact_key) DO UPDATE SET source_feed_item_ids=excluded.source_feed_item_ids,confidence=excluded.confidence,last_seen_at=excluded.last_seen_at";
const refState=()=>run("SET ROLE archive_fixture_owner;SELECT string_agg(g::text||':'||(SELECT count(*) FROM public.news_event_facts f WHERE lab.exact_ref_ids_v1(f.source_feed_item_ids) @> ARRAY[g]::bigint[]),',' ORDER BY g) FROM generate_series(970000,970100)g;");
const baseRows=()=>run("SELECT coalesce(string_agg(id::text||':'||last_seen_at::text||':'||updated_at::text||':'||xmin::text,',' ORDER BY id),'') FROM public.news_event_facts WHERE id BETWEEN 980001 AND 980100;");
await run("SET ROLE service_role; INSERT INTO public.news_event_facts(id,cluster_id,fact_key,source_feed_item_ids,confidence,last_seen_at) SELECT 980000+g,"+cluster+",'key-'||g,jsonb_build_array(970000+g),0.5,now()-interval '1 hour' FROM generate_series(1,100)g;");
const firstRefs=await refState(),firstFacts=await baseRows();
assert.equal(await run("SET ROLE service_role; WITH w AS (INSERT INTO public.news_event_facts(id,cluster_id,fact_key,source_feed_item_ids,confidence,last_seen_at) SELECT 980000+g,"+cluster+",'key-'||g,jsonb_build_array(970000+g),0.5,now() FROM generate_series(1,100)g"+upsert+" RETURNING id) SELECT count(*) FROM w;"),'0');
assert.equal(await refState(),firstRefs);assert.equal(await baseRows(),firstFacts);
// Stale refresh permitted by 6h throttle, but identical provenance must produce no projection row write.
await run("SET ROLE service_role;INSERT INTO public.news_event_facts(id,cluster_id,fact_key,source_feed_item_ids,confidence,last_seen_at) VALUES(981001,"+cluster+",'stale', '[971001]'::jsonb,0.5,now()-interval '7 hours');");
const staleProjection=await run("SET ROLE archive_fixture_owner;SELECT count(*) FROM public.news_event_facts WHERE lab.exact_ref_ids_v1(source_feed_item_ids) @> ARRAY[971001]::bigint[];");
assert.equal(await run("SET ROLE service_role; WITH w AS(INSERT INTO public.news_event_facts(id,cluster_id,fact_key,source_feed_item_ids,confidence,last_seen_at) VALUES(981001,"+cluster+",'stale','[971001]'::jsonb,0.5,now())"+upsert+" RETURNING id) SELECT count(*) FROM w;"),'1');
assert.equal(await run("SET ROLE archive_fixture_owner;SELECT count(*) FROM public.news_event_facts WHERE lab.exact_ref_ids_v1(source_feed_item_ids) @> ARRAY[971001]::bigint[];"),staleProjection);
// Material confidence-only update accepted within fresh window; source refs unchanged.
assert.equal(await run("SET ROLE service_role; WITH w AS(INSERT INTO public.news_event_facts(id,cluster_id,fact_key,source_feed_item_ids,confidence,last_seen_at) VALUES(981001,"+cluster+",'stale','[971001]'::jsonb,0.75,now())"+upsert+" RETURNING id) SELECT count(*) FROM w;"),'1');
assert.equal(await run("SET ROLE archive_fixture_owner;SELECT count(*) FROM public.news_event_facts WHERE lab.exact_ref_ids_v1(source_feed_item_ids) @> ARRAY[971001]::bigint[];"),staleProjection);
// 100-row mixed upsert: 50 unchanged recent conflict SKIP, 25 changed provenance and 25 new fact INSERT.
const mixedCount=await run("SET ROLE service_role; WITH w AS(INSERT INTO public.news_event_facts(id,cluster_id,fact_key,source_feed_item_ids,confidence,last_seen_at) SELECT 980000+g,"+cluster+",'key-'||g,jsonb_build_array(CASE WHEN g<=100 THEN 970000+g ELSE 972000+g END + CASE WHEN g BETWEEN 76 AND 100 THEN 1000 ELSE 0 END),0.5,now() FROM generate_series(26,125)g"+upsert+" RETURNING id) SELECT count(*) FROM w;");
assert.equal(mixedCount,'50');
assert.equal(await run("SET ROLE archive_fixture_owner;SELECT count(*) FROM generate_series(970076,970100) g WHERE EXISTS(SELECT 1 FROM public.news_event_facts f WHERE lab.exact_ref_ids_v1(f.source_feed_item_ids) @> ARRAY[g]::bigint[]);"),'0');
assert.equal(await run("SET ROLE archive_fixture_owner;SELECT count(*) FROM generate_series(971076,971100) g WHERE EXISTS(SELECT 1 FROM public.news_event_facts f WHERE lab.exact_ref_ids_v1(f.source_feed_item_ids) @> ARRAY[g]::bigint[]);"),'25');
assert.equal(await run("SET ROLE archive_fixture_owner;SELECT count(*) FROM generate_series(972101,972125) g WHERE EXISTS(SELECT 1 FROM public.news_event_facts f WHERE lab.exact_ref_ids_v1(f.source_feed_item_ids) @> ARRAY[g]::bigint[]);"),'25');
// Original exact typed set vs indexed membership on all synthetic target refs in this composition fixture.
assert.equal(await run(`SET ROLE archive_fixture_owner;WITH a AS(SELECT DISTINCT source_feed_item_ids::text COLLATE "C" k FROM public.news_event_facts), exact AS(SELECT DISTINCT e::bigint id FROM a CROSS JOIN LATERAL jsonb_array_elements_text(a.k::jsonb) t(e) WHERE e~'^[0-9]+$' AND e::bigint BETWEEN 970000 AND 973000), indexed AS(SELECT g::bigint id FROM generate_series(970000,973000)g WHERE EXISTS(SELECT 1 FROM public.news_event_facts f WHERE lab.exact_ref_ids_v1(f.source_feed_item_ids) @> ARRAY[g]::bigint[])) SELECT NOT EXISTS((SELECT * FROM exact EXCEPT SELECT * FROM indexed) UNION ALL (SELECT * FROM indexed EXCEPT SELECT * FROM exact));`),'t');
await run("SET ROLE service_role;DELETE FROM public.news_event_facts WHERE id BETWEEN 980001 AND 981001;");
console.log('PASS actual production BEFORE throttle + updated_at and GIN expression maintenance compatibility, no-op/stale/confidence/mixed upserts');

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
// Malformed source fact similarly blocks under lock; after commit readiness fails closed.
for(const malformed of ['{}','["9223372036854775808"]']){
 const w=await holding("SET LOCAL ROLE service_role; INSERT INTO public.news_event_facts VALUES(2,"+lit(malformed)+"::jsonb)");
 try{assert.equal(await snap(),baselineSnap);await run(verify(true),/55P03/)}finally{await finish(w,true)}
 await run('SELECT public.snapshot_direct_cold_feed_shard(25,1);',/reference index contains invalid source/);
 await run(verify(),/reference index contains invalid source/);await run(verify(true),/reference index contains invalid source/);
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
const writer=client();writer.send("SET application_name='projection_postretire_writer'; BEGIN; SET LOCAL ROLE service_role; INSERT INTO public.news_event_facts VALUES(3,'["+first+"]'::jsonb); COMMIT;");writer.end();
let blocked=false;
try{
 for(let i=0;i<40;i++){const x=await run("SELECT coalesce(bool_or(wait_event_type='Lock'),false) FROM pg_stat_activity WHERE application_name='projection_postretire_writer';");if(x==='t'){blocked=true;break}await new Promise(r=>setTimeout(r,50))}
 assert.equal(blocked,true,'source writer must wait for full verifier SHARE lock');assert.equal(await counts(),'2:1:1:0','uncommitted fixture retire invisible');
} finally {await finish(ret,false);}
assert.equal((await writer.done).code,0);await run(verify(true),/protected references/i);await run('SET ROLE service_role;DELETE FROM public.news_event_facts WHERE id=3;');
assert.equal(await counts(),'2:1:1:0');
assert.equal(JSON.parse(await run(verify())).verified,true);
const proof=client();proof.send("BEGIN;"+verify(true)+"SELECT (SELECT count(*) FROM public.texas_news_feed WHERE id IN ("+first+","+second+"))||':'||(SELECT count(*) FROM public.news_feed_normalization WHERE feed_item_id="+first+")||':'||(SELECT count(*) FROM public.newsroom_source_page_fetch_state WHERE feed_item_id="+first+")||':'||(SELECT count(*) FROM private.free_tier_feed_retention_runs);ROLLBACK;");proof.end();const rolled=await proof.done;assert.equal(rolled.code,0,rolled.err);assert.match(rolled.out,/0:0:0:1/);assert.equal(await counts(),'2:1:1:0');
console.log('PASS retirement lock blocks source writer until rollback, exact cascade/ledger transaction rollback');
// Disposable full-path performance, exact same payload/manifest and sources.
await run("INSERT INTO public.texas_news_feed SELECT g,now()-interval '50 days'+(g%50)*interval '1 day',now()-interval '60 days'+(g%50)*interval '1 day',NULL,NULL,'wide-'||g,repeat(md5(g::text),32) FROM generate_series(1,23317)g; INSERT INTO public.news_event_facts SELECT g+100000,jsonb_build_array(g%6381+1,(g%6381+2)::text,'000'||(g%6381+3)::text) FROM generate_series(1,117160)g; ANALYZE;");
let expectedHeavy;
for(const [name,body] of [['fixed',fixedFns],['projection',candidate],['projection',candidate],['fixed',fixedFns]]){
 await run(body);
 const x=await run('SELECT public.snapshot_direct_cold_feed_shard(13,25)::text;');if(expectedHeavy===undefined)expectedHeavy=x;else assert.equal(x,expectedHeavy);
 assert.equal(JSON.parse(await run(verify())).verified,true);
 for(const [path,q] of [['full-snapshot','SELECT public.snapshot_direct_cold_feed_shard(13,25)'],['full-dry-run',verify(false)]]){
   const plan=JSON.parse(await run('EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) '+q))[0];
   console.log(JSON.stringify({name,path,executionMs:plan['Execution Time'],hits:plan.Plan['Shared Hit Blocks'],reads:plan.Plan['Shared Read Blocks'],tempWrites:plan.Plan['Temp Written Blocks']}));
 }
}
await run(candidate);console.log('PASS actual full heavy snapshot byte parity and actual dry-run timings, fixture only');

// Actual native index plans and write/WAL/HOT overhead against equally seeded baseline + original BEFORE throttle.
const containsPlan=JSON.parse(await run("SET ROLE archive_fixture_owner;EXPLAIN (FORMAT JSON) SELECT 1 FROM public.news_event_facts WHERE lab.exact_ref_ids_v1(source_feed_item_ids) @> ARRAY[992004]::bigint[];"));
assert.match(JSON.stringify(containsPlan),/lab_facts_refs_gin/);
const invalidPlan=JSON.parse(await run("SET ROLE archive_fixture_owner;EXPLAIN (FORMAT JSON) SELECT 1 FROM public.news_event_facts WHERE lab.exact_ref_ids_v1(source_feed_item_ids) IS NULL LIMIT 1;"));
assert.match(JSON.stringify(invalidPlan),/lab_facts_invalid_idx/);
assert.equal(await run("SELECT reloptions::text FROM pg_class WHERE oid='public.lab_facts_refs_gin'::regclass;"),'{fastupdate=off}');
await run("INSERT INTO public.base_facts SELECT * FROM public.news_event_facts;ANALYZE public.base_facts;");
async function stats(table){const r=await run("SELECT n_tup_ins||':'||n_tup_upd||':'||n_tup_del||':'||n_tup_hot_upd FROM pg_stat_user_tables WHERE schemaname='public' AND relname="+lit(table)+";");return r.split(':').map(BigInt)}
async function bench(label,stmt,table){
 const before=await stats(table),lsn=await run('SELECT pg_current_wal_insert_lsn();'),started=performance.now();
 await run(stmt.replaceAll('TABLE_PLACEHOLDER','public.'+table)+";SELECT pg_stat_force_next_flush();");
 const ms=Math.round(performance.now()-started),after=await stats(table),delta=after.map((x,i)=>(x-before[i]).toString());
 const wal=await run("SELECT pg_wal_lsn_diff(pg_current_wal_insert_lsn(),"+lit(lsn)+"::pg_lsn)::bigint;");
 console.log(JSON.stringify({label,table,ms,walBytes:wal,insUpdDelHotDelta:delta}));
}
const writeCases=[
 ['100 duplicate source inserts','INSERT INTO TABLE_PLACEHOLDER(id,cluster_id,fact_key,source_feed_item_ids,confidence,last_seen_at) SELECT 1000000+g,'+cluster+",'bench-'||g,jsonb_build_array(g%6381+1),0.5,now()-interval '1 hour' FROM generate_series(1,100)g"],
 ['100 fresh no-op upserts','INSERT INTO TABLE_PLACEHOLDER(id,cluster_id,fact_key,source_feed_item_ids,confidence,last_seen_at) SELECT 1000000+g,'+cluster+",'bench-'||g,jsonb_build_array(g%6381+1),0.5,now() FROM generate_series(1,100)g"+upsert],
 ['100 material confidence-only changes',"UPDATE TABLE_PLACEHOLDER SET confidence=0.75 WHERE id BETWEEN 1000001 AND 1000100"],
 ['100 mixed upserts','INSERT INTO TABLE_PLACEHOLDER(id,cluster_id,fact_key,source_feed_item_ids,confidence,last_seen_at) SELECT 1000050+g,'+cluster+",'bench-'||(50+g),jsonb_build_array(g+2000000),0.5,now() FROM generate_series(1,100)g"+upsert],
 ['5k unique insert',"INSERT INTO TABLE_PLACEHOLDER(id,source_feed_item_ids) SELECT 2000000+g,jsonb_build_array(3000000+g) FROM generate_series(1,5000)g"],
 ['5k unique update',"UPDATE TABLE_PLACEHOLDER SET source_feed_item_ids=jsonb_build_array(id+4000000) WHERE id BETWEEN 2000001 AND 2005000"],
 ['5k delete',"DELETE FROM TABLE_PLACEHOLDER WHERE id BETWEEN 2000001 AND 2005000"]
];
for(const [label,stmt] of writeCases){await bench(label,stmt,'base_facts');await bench(label,stmt,'news_event_facts');}
assert.equal(await run("SELECT NOT EXISTS((SELECT id,source_feed_item_ids,confidence FROM public.news_event_facts EXCEPT SELECT id,source_feed_item_ids,confidence FROM public.base_facts) UNION ALL (SELECT id,source_feed_item_ids,confidence FROM public.base_facts EXCEPT SELECT id,source_feed_item_ids,confidence FROM public.news_event_facts));"),'t');
console.log(JSON.stringify({afterChurnIndexBytes:await run("SELECT pg_relation_size('public.lab_facts_refs_gin')+pg_relation_size('public.lab_facts_invalid_idx');")}));
console.log('PASS native WAL/HOT/write fixture parity; measurements not production cost');
// Worst cardinality/index growth, native immediate writes vs equal no-index baseline.
await run("CREATE TABLE public.gin_worst_facts(id bigint PRIMARY KEY,source_feed_item_ids jsonb NOT NULL); CREATE TABLE public.gin_worst_base(LIKE public.gin_worst_facts INCLUDING ALL); ALTER TABLE public.gin_worst_facts OWNER TO archive_fixture_owner; GRANT SELECT,INSERT,UPDATE,DELETE ON public.gin_worst_facts TO service_role;");
await run("SET ROLE archive_fixture_owner; CREATE INDEX CONCURRENTLY lab_worst_refs_gin ON public.gin_worst_facts USING gin(lab.exact_ref_ids_v1(source_feed_item_ids)) WITH(fastupdate=off);");
await run("SET ROLE archive_fixture_owner; CREATE INDEX CONCURRENTLY lab_worst_invalid_idx ON public.gin_worst_facts((1)) WHERE lab.exact_ref_ids_v1(source_feed_item_ids) IS NULL;");
const worst="INSERT INTO TABLE_PLACEHOLDER SELECT g,jsonb_build_array(g+1,(g+2)::text,'000'||(g+3)::text) FROM generate_series(1,117160)g";
await bench('117160 worst unique insert',worst,'gin_worst_base');await bench('117160 worst unique insert',worst,'gin_worst_facts');
assert.equal(await run("SELECT count(*) FROM public.gin_worst_facts;"),'117160');
// Overlapping fixture arrays: 117162 is g+3 for g=117159 and g+2 for g=117160.
// Compare exact indexed source row IDs with independent corrected extraction, not a guessed count.
for (const [ref,expected] of [[117162,'117159,117160'],[117163,'117160'],[117164,'']]) {
 const indexed=await run("SET ROLE archive_fixture_owner; SELECT coalesce(string_agg(id::text,',' ORDER BY id),'') FROM public.gin_worst_facts WHERE lab.exact_ref_ids_v1(source_feed_item_ids) @> ARRAY["+ref+"]::bigint[];");
 const original=await run("SELECT coalesce(string_agg(f.id::text,',' ORDER BY f.id),'') FROM public.gin_worst_facts f WHERE EXISTS(SELECT 1 FROM jsonb_array_elements_text(f.source_feed_item_ids) t(v) WHERE v ~ '^[0-9]+$' AND v::bigint="+ref+");");
 assert.equal(indexed,expected);
 assert.equal(indexed,original);
}
console.log(JSON.stringify({worstIndexBytes:await run("SELECT pg_relation_size('public.lab_worst_refs_gin')+pg_relation_size('public.lab_worst_invalid_idx');")}));
console.log('PASS worst unique immediate GIN WAL/storage, exact typed membership');
// Active metadata drift and least-privilege negative controls. No writes during altered decoder metadata/options.
await run("SET ROLE service_role;SELECT * FROM lab.index_state;",/42501/);
await run("SET ROLE service_role;SELECT lab.assert_valid();",/42501/);
await run("SET ROLE service_role;ALTER TABLE public.news_event_facts DISABLE TRIGGER ALL;",/42501/);
await run("SET ROLE archive_fixture_owner;GRANT UPDATE ON lab.index_state TO service_role;");
await run(verify(true),/reference index metadata not trusted/);
await run("SET ROLE archive_fixture_owner;REVOKE UPDATE ON lab.index_state FROM service_role;");
await run("SET ROLE archive_fixture_owner;GRANT EXECUTE ON FUNCTION lab.assert_valid() TO service_role;");
await run(verify(true),/reference index metadata not trusted/);
await run("SET ROLE archive_fixture_owner;REVOKE EXECUTE ON FUNCTION lab.assert_valid() FROM service_role;");
await run("SET ROLE archive_fixture_owner;ALTER FUNCTION lab.exact_ref_ids_v1(jsonb) SET search_path TO pg_catalog;");
await run(verify(true),/reference index metadata not trusted/);
await run("SET ROLE archive_fixture_owner;ALTER FUNCTION lab.exact_ref_ids_v1(jsonb) SET search_path TO '';");
assert.equal(JSON.parse(await run(verify())).verified,true);
await run("SET ROLE archive_fixture_owner;ALTER INDEX public.lab_facts_refs_gin SET(fastupdate=on);");
await run(verify(true),/reference index metadata not trusted/);
await run("SET ROLE archive_fixture_owner;ALTER INDEX public.lab_facts_refs_gin SET(fastupdate=off);");
assert.equal(JSON.parse(await run(verify())).verified,true);
await run("SET ROLE archive_fixture_owner;REVOKE EXECUTE ON FUNCTION lab.exact_ref_ids_v1(jsonb) FROM service_role;");
await run(verify(true),/reference index metadata not trusted/);
await run("SET ROLE service_role;INSERT INTO public.news_event_facts(id,source_feed_item_ids) VALUES(993001,'[993002]'::jsonb);",/42501/);
await run("SET ROLE archive_fixture_owner;GRANT EXECUTE ON FUNCTION lab.exact_ref_ids_v1(jsonb) TO service_role;");
assert.equal(await run("SELECT count(*) FROM public.news_event_facts WHERE id=993001;"),'0');
assert.equal(JSON.parse(await run(verify())).verified,true);
await run("SET ROLE archive_fixture_owner;DROP INDEX CONCURRENTLY public.lab_facts_refs_gin;");
await run(verify(true),/reference index metadata not trusted/);
await run("SET ROLE archive_fixture_owner;CREATE INDEX CONCURRENTLY lab_facts_refs_gin ON public.news_event_facts USING gin(lab.exact_ref_ids_v1(source_feed_item_ids)) WITH(fastupdate=off);");
await run(verify(true),/reference index metadata not trusted/);assert.equal(await counts(),'2:1:1:0');
console.log('PASS native active index/decoder/ACL/OID drift rejects actual final verifier; no event trigger or superuser requirement for index path');


