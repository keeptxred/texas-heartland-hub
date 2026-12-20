import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
const container=process.env.PROJECTION_TEST_POSTGRES_CONTAINER;
assert.match(container||'',/^[a-f0-9]{12,64}$/);
function client(){
 const p=spawn('docker',['exec','-i','-e','PGPASSWORD=fixture-only',container,'psql','-X','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose','-Atq','-U','postgres','-d','projection_archive_ci'],{stdio:['pipe','pipe','pipe']});
 let out='',err='';const waiters=[];
 p.stdout.setEncoding('utf8');p.stderr.setEncoding('utf8');
 p.stdout.on('data',x=>{out+=x;for(const w of waiters)if(out.split('\n').includes(w.marker))w.resolve()});
 p.stderr.on('data',x=>err+=x);
 const done=new Promise((resolve,reject)=>{p.on('error',reject);p.on('exit',code=>{for(const w of waiters)w.reject(Error('psql exited before marker'));resolve({code,out,err})})});
 return {send:s=>p.stdin.write(s+'\n'),end:()=>p.stdin.end(),mark:marker=>new Promise((resolve,reject)=>{if(out.split('\n').includes(marker))resolve();else waiters.push({marker,resolve,reject})}),done};
}
async function run(sql,fail=null){const p=client();p.send(sql);p.end();const r=await p.done;if(fail){assert.notEqual(r.code,0,r.out);assert.match(r.err,fail);}else assert.equal(r.code,0,r.err);return r.out.trim()}

const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const predecessor=read('./fixtures/archive-reference-exact-predecessors.sql');
const historical=read('../../supabase/migrations/20261126143056_add_direct_private_cold_archive_without_staging.sql');
const migration=read('../../supabase/migrations/20261220173052_preserve_direct_archive_integer_references.sql');
const extended=read('./fixtures/archive-projection-native-integration.sql');
const candidate=read('./fixtures/archive-projection-exact-candidate.sql');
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
 CREATE TABLE public.news_event_facts(id bigint PRIMARY KEY,source_feed_item_ids jsonb NOT NULL);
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
await run('BEGIN;'+extended+'COMMIT;');await run(candidate);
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
// Source writer race: independent sessions and deterministic marker, no sleep.
const a=await holding("SET LOCAL ROLE source_writer; INSERT INTO public.news_event_facts VALUES(1,'["+first+"]'::jsonb)");
try{
 assert.equal(await snap(),baselineSnap); // prior committed MVCC state
 await run(verify(),/55P03/);await run(verify(true),/55P03/);
 assert.equal(await counts(),'2:1:1:0');
}finally{await finish(a,true)}
assert.deepEqual(JSON.parse(await snap()).parent_ids,[]);
await run(verify(),/P0001.*protected references|protected references/i);
await run(verify(true),/P0001.*protected references|protected references/i);
assert.equal(await counts(),'2:1:1:0');
await run("SET ROLE source_writer; DELETE FROM public.news_event_facts WHERE id=1;");
assert.equal(await snap(),baselineSnap);
console.log('PASS actual verifier race: old MVCC snapshot may select, source SHARE NOWAIT blocks, committed ref blocks both dry and final');
// Malformed source fact similarly blocks under lock; after commit readiness fails closed.
for(const malformed of ['{}','["9223372036854775808"]']){
 const w=await holding("SET LOCAL ROLE source_writer; INSERT INTO public.news_event_facts VALUES(2,"+lit(malformed)+"::jsonb)");
 try{assert.equal(await snap(),baselineSnap);await run(verify(true),/55P03/)}finally{await finish(w,true)}
 await run('SELECT public.snapshot_direct_cold_feed_shard(25,1);',/reference projection not trusted/);
 await run(verify(),/reference projection not trusted/);await run(verify(true),/reference projection not trusted/);
 await run('SET ROLE source_writer; DELETE FROM public.news_event_facts WHERE id=2;');assert.equal(await snap(),baselineSnap);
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
const writer=client();writer.send("SET application_name='projection_postretire_writer'; BEGIN; SET LOCAL ROLE source_writer; INSERT INTO public.news_event_facts VALUES(3,'["+first+"]'::jsonb); COMMIT;");writer.end();
let blocked=false;
try{
 for(let i=0;i<40;i++){const x=await run("SELECT coalesce(bool_or(wait_event_type='Lock'),false) FROM pg_stat_activity WHERE application_name='projection_postretire_writer';");if(x==='t'){blocked=true;break}await new Promise(r=>setTimeout(r,50))}
 assert.equal(blocked,true,'source writer must wait for full verifier SHARE lock');assert.equal(await counts(),'2:1:1:0','uncommitted fixture retire invisible');
} finally {await finish(ret,false);}
assert.equal((await writer.done).code,0);await run(verify(true),/protected references/i);await run('SET ROLE source_writer;DELETE FROM public.news_event_facts WHERE id=3;');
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
const rebuild="BEGIN; LOCK TABLE public.news_event_facts IN SHARE ROW EXCLUSIVE MODE; TRUNCATE lab.refs; UPDATE lab.state SET invalid_rows=0,ready=false; SELECT lab.batch((SELECT jsonb_agg(jsonb_build_object('k',k,'d',n)) FROM (SELECT source_feed_item_ids::text COLLATE \"C\" k,count(*) n FROM public.news_event_facts GROUP BY 1) x)); UPDATE lab.state SET ready=true; COMMIT;";
await run("ALTER FUNCTION lab.batch(jsonb) SECURITY INVOKER;");await run(verify(true),/projection not trusted/);
await run("ALTER FUNCTION lab.batch(jsonb) SECURITY DEFINER;");await run(verify(true),/projection not trusted/);await run(rebuild);assert.equal(JSON.parse(await run(verify())).verified,true);
await run("GRANT UPDATE ON lab.refs TO source_writer;");await run(verify(true),/projection not trusted/);
await run("REVOKE UPDATE ON lab.refs FROM source_writer;");await run(verify(true),/projection not trusted/);await run(rebuild);assert.equal(JSON.parse(await run(verify())).verified,true);
await run("GRANT projection_owner TO source_writer;");await run(verify(true),/projection not trusted/);await run("REVOKE projection_owner FROM source_writer;");await run(rebuild);assert.equal(JSON.parse(await run(verify())).verified,true);
console.log('PASS guard function metadata, direct table ACL and inherited role graph drift checks');
// Known drift guard tests including event trigger itself; no production privileges.
await run("ALTER EVENT TRIGGER lab_projection_ddl_guard DISABLE;");
await run(verify(true),/projection not trusted/);
await run("ALTER EVENT TRIGGER lab_projection_ddl_guard ENABLE ALWAYS;");
await run("BEGIN; LOCK TABLE public.news_event_facts IN SHARE ROW EXCLUSIVE MODE; TRUNCATE lab.refs; UPDATE lab.state SET invalid_rows=0,ready=false; SELECT lab.batch((SELECT jsonb_agg(jsonb_build_object('k',k,'d',n)) FROM (SELECT source_feed_item_ids::text COLLATE \"C\" k,count(*) n FROM public.news_event_facts GROUP BY 1) x)); UPDATE lab.state SET ready=true; COMMIT;");
assert.equal(JSON.parse(await run(verify())).verified,true);
await run("DROP EVENT TRIGGER lab_projection_ddl_guard;");await run(verify(true),/projection not trusted/);
await run("CREATE EVENT TRIGGER lab_projection_ddl_guard ON ddl_command_end EXECUTE FUNCTION lab.invalidate_ddl(); ALTER EVENT TRIGGER lab_projection_ddl_guard ENABLE ALWAYS;");await run(verify(true),/projection not trusted/);assert.equal(await counts(),'2:1:1:0');
console.log('PASS event trigger disabled/missing/recreated guard blocks actual final verifier (no superuser bypass claim)');

