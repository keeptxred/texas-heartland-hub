import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
const container=process.env.PROJECTION_TEST_POSTGRES_CONTAINER;
assert.match(container||'',/^[a-f0-9]{12,64}$/);
function client(){
 const p=spawn('docker',['exec','-i','-e','PGPASSWORD=fixture-only',container,'psql','-X','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose','-Atq','-U','postgres','-d','archive_guarded_memo_ci'],{stdio:['pipe','pipe','pipe']});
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
const candidate=read('./fixtures/archive-adaptive-memo-reference-exact-candidate.sql');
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
const forward=read('./fixtures/archive-adaptive-memo-guarded-forward.sql'),rollback=read('./fixtures/archive-adaptive-memo-guarded-rollback.sql');
await run(fn(historical,'public.snapshot_direct_cold_records')+'\n'+exactFunction(throttleSource,'private.throttle_unchanged_news_event_fact_refresh','$func$;')+'\n'+exactFunction(factSource,'public.news_event_fact_set_updated_at','$;'));
await run("ALTER ROLE archive_fixture_owner BYPASSRLS CREATEROLE; ALTER ROLE service_role BYPASSRLS;\nGRANT USAGE,CREATE ON SCHEMA public,private TO archive_fixture_owner;\nGRANT USAGE ON SCHEMA storage TO archive_fixture_owner;\nGRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public,private,storage TO archive_fixture_owner;\nALTER TABLE public.news_event_facts OWNER TO archive_fixture_owner;\nALTER TABLE public.news_event_facts ENABLE ROW LEVEL SECURITY;\nALTER FUNCTION private.direct_cold_ids(text,integer,text[]) OWNER TO archive_fixture_owner;\nALTER FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) OWNER TO archive_fixture_owner;\nALTER FUNCTION private.direct_cold_payload(text,text[]) OWNER TO archive_fixture_owner;\nALTER FUNCTION private.direct_cold_check_fk_contract() OWNER TO archive_fixture_owner;\nALTER FUNCTION public.snapshot_direct_cold_records(text,integer) OWNER TO archive_fixture_owner;\nALTER FUNCTION public.verify_direct_cold_retirement(text,text,text,text,boolean) OWNER TO archive_fixture_owner;\nALTER FUNCTION private.throttle_unchanged_news_event_fact_refresh() OWNER TO archive_fixture_owner;\nALTER FUNCTION public.news_event_fact_set_updated_at() OWNER TO archive_fixture_owner;\nSET ROLE archive_fixture_owner;\nREVOKE ALL ON TABLE public.news_event_facts FROM PUBLIC,anon,authenticated,service_role;\nGRANT ALL ON TABLE public.news_event_facts TO archive_fixture_owner,service_role;\nREVOKE ALL ON FUNCTION private.direct_cold_ids(text,integer,text[]) FROM PUBLIC,anon,authenticated,service_role; GRANT EXECUTE ON FUNCTION private.direct_cold_ids(text,integer,text[]) TO archive_fixture_owner;\nREVOKE ALL ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) FROM PUBLIC,anon,authenticated,service_role; GRANT EXECUTE ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) TO archive_fixture_owner;\nREVOKE ALL ON FUNCTION private.direct_cold_payload(text,text[]) FROM PUBLIC,anon,authenticated,service_role; GRANT EXECUTE ON FUNCTION private.direct_cold_payload(text,text[]) TO archive_fixture_owner;\nREVOKE ALL ON FUNCTION private.direct_cold_check_fk_contract() FROM PUBLIC,anon,authenticated,service_role; GRANT EXECUTE ON FUNCTION private.direct_cold_check_fk_contract() TO archive_fixture_owner;\nREVOKE ALL ON FUNCTION public.snapshot_direct_cold_records(text,integer) FROM PUBLIC,anon,authenticated,service_role; GRANT EXECUTE ON FUNCTION public.snapshot_direct_cold_records(text,integer) TO archive_fixture_owner;\nREVOKE ALL ON FUNCTION public.verify_direct_cold_retirement(text,text,text,text,boolean) FROM PUBLIC,anon,authenticated,service_role; GRANT EXECUTE ON FUNCTION public.verify_direct_cold_retirement(text,text,text,text,boolean) TO archive_fixture_owner;\nREVOKE ALL ON FUNCTION private.throttle_unchanged_news_event_fact_refresh() FROM PUBLIC,anon,authenticated,service_role; GRANT EXECUTE ON FUNCTION private.throttle_unchanged_news_event_fact_refresh() TO archive_fixture_owner;\nREVOKE ALL ON FUNCTION public.news_event_fact_set_updated_at() FROM PUBLIC,anon,authenticated,service_role; GRANT EXECUTE ON FUNCTION public.news_event_fact_set_updated_at() TO archive_fixture_owner;\nGRANT EXECUTE ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) TO service_role;\nGRANT EXECUTE ON FUNCTION public.snapshot_direct_cold_records(text,integer) TO service_role;\nGRANT EXECUTE ON FUNCTION public.verify_direct_cold_retirement(text,text,text,text,boolean) TO service_role;\nGRANT EXECUTE ON FUNCTION public.news_event_fact_set_updated_at() TO PUBLIC,anon,authenticated,service_role;\nALTER FUNCTION public.news_event_fact_set_updated_at() SET search_path TO public;\nCREATE TRIGGER aaa_skip_noop_news_event_facts BEFORE UPDATE ON public.news_event_facts FOR EACH ROW EXECUTE FUNCTION private.throttle_unchanged_news_event_fact_refresh();\nCREATE TRIGGER trg_news_event_facts_updated_at BEFORE UPDATE ON public.news_event_facts FOR EACH ROW EXECUTE FUNCTION public.news_event_fact_set_updated_at();\nRESET ROLE;");
const hashes=()=>run("SELECT string_agg(md5(prosrc),',' ORDER BY proname) FROM pg_proc WHERE oid IN ('private.direct_cold_ids(text,integer,text[])'::regprocedure,'public.snapshot_direct_cold_feed_shard(integer,integer)'::regprocedure);");
const beforeHash=await hashes();assert.equal(beforeHash,'9021962a39a5c25fb331e1a98b5aa88d,85e24fbefc83fa175b388a3c265052d2');
const oldCatalog=await catalog(),beforeCounts=await counts();
const asOwner=sql=>"SET ROLE archive_fixture_owner;"+sql;
const sourceMeta=()=>run("SELECT jsonb_build_object('acl',c.relacl,'rls',c.relrowsecurity,'triggers',(SELECT jsonb_agg(to_jsonb(t) ORDER BY t.oid) FROM pg_trigger t WHERE t.tgrelid=c.oid),'indexes',(SELECT jsonb_agg(to_jsonb(i) ORDER BY i.indexrelid) FROM pg_index i WHERE i.indrelid=c.oid))::text FROM pg_class c WHERE c.oid='public.news_event_facts'::regclass");
const sourceBefore=await sourceMeta();
await run(asOwner(forward));assert.equal(await hashes(),'7436c8361fb1f441aeec1cefffc76073,3bfcc2212bcff13c0d570958581cfcbc');
assert.equal(await catalog(),oldCatalog);assert.equal(await sourceMeta(),sourceBefore);assert.equal(await counts(),beforeCounts);
assert.equal(await snap(),baselineSnap);assert.equal(JSON.parse(await run(verify())).verified,true);
await run(asOwner(rollback));assert.equal(await hashes(),beforeHash);assert.equal(await catalog(),oldCatalog);assert.equal(await sourceMeta(),sourceBefore);assert.equal(await counts(),beforeCounts);
assert.equal(await snap(),baselineSnap);assert.equal(JSON.parse(await run(verify())).verified,true);
console.log('PASS exact PG17.6 guarded forward and restore under nonsuperuser BYPASSRLS CREATEROLE owner, original payload and verifier parity, OID/ACL/source state unchanged');
async function negative(change,restore,pattern){await run(change);await run(asOwner(forward),pattern);assert.equal(await hashes(),beforeHash);await run(restore);assert.equal(await sourceMeta(),sourceBefore);}
await negative(asOwner("REVOKE EXECUTE ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) FROM service_role;"),asOwner("GRANT EXECUTE ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) TO service_role;"),/55000.*ACL preimage mismatch|ACL preimage mismatch/);
await negative(asOwner("ALTER TABLE public.news_event_facts DISABLE TRIGGER aaa_skip_noop_news_event_facts;"),asOwner("ALTER TABLE public.news_event_facts ENABLE TRIGGER aaa_skip_noop_news_event_facts;"),/55000.*trigger preimage mismatch|trigger preimage mismatch/);
await negative(asOwner("REVOKE INSERT ON TABLE public.news_event_facts FROM service_role;"),asOwner("GRANT INSERT ON TABLE public.news_event_facts TO service_role;"),/55000.*table owner\/ACL\/RLS preimage mismatch|table owner\/ACL\/RLS preimage mismatch/);
const helper=fn(historical,'private.direct_cold_check_fk_contract');
await negative(asOwner(helper.replace('BEGIN','BEGIN -- changed fixture body')),asOwner(helper),/55000.*function preimage mismatch|function preimage mismatch/);
await run("ALTER ROLE archive_fixture_owner NOBYPASSRLS");await run(asOwner(forward),/role preimage mismatch/);await run("ALTER ROLE archive_fixture_owner BYPASSRLS");
const hold=client();hold.send("BEGIN;SELECT pg_advisory_xact_lock(61012026,21);SELECT 'LOCKED';");await hold.mark('LOCKED');
try{await run(asOwner(forward),/Cold maintenance already running/);assert.equal(await hashes(),beforeHash)}finally{hold.send('ROLLBACK;');hold.end();assert.equal((await hold.done).code,0);}
const badPost=forward.replace('DECLARE v_ids text[]; v_memo boolean;','DECLARE v_ids text[]; /* changed fixture body */ v_memo boolean;');
assert.notEqual(badPost,forward);await run(asOwner(badPost),/function postimage mismatch/);assert.equal(await hashes(),beforeHash);assert.equal(await catalog(),oldCatalog);assert.equal(await sourceMeta(),sourceBefore);assert.equal(await counts(),beforeCounts);
await run(asOwner(forward));await run(asOwner(forward),/function preimage mismatch/);
await run(asOwner(rollback));assert.equal(await hashes(),beforeHash);assert.equal(await catalog(),oldCatalog);
console.log('PASS fail-closed wrong source ACL/function ACL, exact helper body, source trigger, owner role, concurrent advisory lock, wrong postimage atomic rollback, wrong phase and exact restore');

