import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
const { PGlite }=createRequire(import.meta.url)('@electric-sql/pglite');
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const baseline=read('./fixtures/archive-reference-exact-predecessors.sql');
const historical=read('../../supabase/migrations/20261126143056_add_direct_private_cold_archive_without_staging.sql');
const migration=read('../../supabase/migrations/20261220170754_preserve_direct_archive_integer_references.sql');
const fn=(s,name)=>{const i=s.indexOf('CREATE OR REPLACE FUNCTION '+name+'('),j=s.indexOf('$fn$;',i);
 assert.ok(i>=0 && j>i,'missing exact historical function '+name);return s.slice(i,j+5);};
const sha=s=>createHash('sha256').update(s).digest('hex');
const old=['c1ed5f2cb93df0f4c36ac9f3a73a9b49','b159dac5002bbfe515b518b1ec1092de'];
const fixed=['9021962a39a5c25fb331e1a98b5aa88d','85e24fbefc83fa175b388a3c265052d2'];
const guards=[['ai_rewrite_cache','feed_item_id'],['ai_rewrite_failures','feed_item_id'],['ai_rewrite_manual_bypass','feed_item_id'],['ai_rewrite_usage','feed_item_id'],['flyover_aug10_reconciliation','feed_id'],['news_event_article_updates','feed_item_id'],['news_event_cluster_sources','feed_item_id'],['texasdefined_articles','source_feed_id']];
const ids=['3200000025','3200000026'];
const first=ids[0];
const fund='shared-postgres-cold-archives';
const qShell=(d,text,args=[])=>d.query(text,args).then(x=>x.rows[0]);
const count=d=>qShell(d,'SELECT count(*)::int n FROM public.texas_news_feed WHERE id=ANY($1::bigint[])',[ids]).then(r=>r.n);
async function transaction(d,body){await d.exec('BEGIN');try{return await body()}finally{await d.exec('ROLLBACK');}}
async function fixture(d){
 await d.exec(`
 CREATE SCHEMA private; CREATE SCHEMA storage;
 CREATE ROLE archive_fixture_owner; CREATE ROLE service_role; CREATE ROLE anon; CREATE ROLE authenticated;
 CREATE TABLE texas_news_feed(id bigint primary key,created_at timestamptz,pub_date timestamptz,internal_slug text,texasdefined_slug text,link text,body text);
 CREATE INDEX feed_mod32 ON texas_news_feed((id%32),id);
 CREATE TABLE news_story_clusters(id uuid primary key);
 CREATE TABLE news_publish_candidates(id uuid primary key,cluster_id uuid REFERENCES news_story_clusters(id));
 CREATE TABLE news_research_packets(id uuid primary key,cluster_id uuid REFERENCES news_story_clusters(id));
 CREATE TABLE news_story_cluster_items(id bigint primary key,cluster_id uuid REFERENCES news_story_clusters(id),feed_item_id bigint REFERENCES texas_news_feed(id));
 CREATE TABLE newsroom_generation_drafts(id bigint primary key,candidate_id uuid REFERENCES news_publish_candidates(id),cluster_id uuid REFERENCES news_story_clusters(id));
 CREATE TABLE news_feed_normalization(feed_item_id bigint REFERENCES texas_news_feed(id),duplicate_of_feed_item_id bigint REFERENCES texas_news_feed(id),label text);
 CREATE TABLE newsroom_source_page_fetch_state(feed_item_id bigint REFERENCES texas_news_feed(id),fetched boolean);
 CREATE TABLE news_event_facts(source_feed_item_ids jsonb);
 CREATE TABLE news_event_reconciliation_holds(feed_item_ids bigint[]);
 CREATE TABLE daily_articles(source_url text);
 ${guards.map(([t,c])=>`CREATE TABLE ${t}(${c} bigint REFERENCES texas_news_feed(id));`).join('\n')}
 CREATE TABLE storage.buckets(id text,public boolean);
 CREATE TABLE storage.objects(bucket_id text,name text,metadata jsonb);
 CREATE TABLE private.feed_cold_batches(id integer);
 CREATE TABLE private.newsroom_cold_batches(id integer);
 CREATE TABLE private.free_tier_feed_staging_claims(id integer);
 CREATE TABLE private.free_tier_newsroom_staging_claims(id integer);
 CREATE TABLE private.free_tier_feed_retention_runs(manifest_name text,archived_feed_rows int,retired_feed_rows int,database_bytes_at_retirement bigint);
 CREATE TABLE private.free_tier_newsroom_retention_runs(manifest_name text,archived_cluster_rows int,retired_cluster_rows int,database_bytes_at_retirement bigint);
 INSERT INTO storage.buckets VALUES ('${fund}',false);
 INSERT INTO texas_news_feed VALUES
   (${first},now()-interval '100 days',now()-interval '100 days',NULL,NULL,'fixture-first','fixture one'),
   (${ids[1]},now()-interval '99 days',now()-interval '99 days',NULL,NULL,'fixture-second','fixture two');
 `);
 await d.exec(['private.direct_cold_payload','private.direct_cold_check_fk_contract','public.verify_direct_cold_retirement'].map(n=>fn(historical,n)).join('\n')+'\n'+baseline);
 await d.exec(`
 ALTER FUNCTION private.direct_cold_ids(text,integer,text[]) OWNER TO archive_fixture_owner;
 ALTER FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) OWNER TO archive_fixture_owner;
 REVOKE ALL ON FUNCTION private.direct_cold_ids(text,integer,text[]) FROM PUBLIC,anon,authenticated,service_role;
 REVOKE ALL ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) FROM PUBLIC,anon,authenticated;
 GRANT EXECUTE ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) TO service_role;
 `);
 // Old and new same owner. Give that owner only the access required by the disposable allowlist fixture.
 await d.exec('GRANT USAGE ON SCHEMA private,public TO archive_fixture_owner; GRANT SELECT ON ALL TABLES IN SCHEMA public TO archive_fixture_owner;');
 const payload=(await qShell(d,"SELECT private.direct_cold_payload('feed',$1::text[])::text AS payload",[ids])).payload;
 const folder='postgres-cold/2026-12-20/',gzip='a'.repeat(64);
 const manifest=JSON.stringify({format:'direct-cold-v1',project:'ftkznprjljkhymknvhye',kind:'feed',payload_sha256:sha(payload),parent_count:2,payload_bytes:Buffer.byteLength(payload),gzip_sha256:gzip,object_name:folder+'direct-feed-'+gzip+'.json.gz',compressed_bytes:100});
 const name=folder+'manifest-'+sha(manifest)+'.json';
 await d.query('INSERT INTO storage.objects VALUES ($1,$2,$3::jsonb),($1,$4,$5::jsonb)',[fund,name,JSON.stringify({mimetype:'application/json',size:Buffer.byteLength(manifest)}),folder+'direct-feed-'+gzip+'.json.gz',JSON.stringify({mimetype:'application/gzip',size:100})]);
 return {payload,manifest,name};
}
function ver(d,p,retire=false){
 return qShell(d,"SELECT public.verify_direct_cold_retirement('feed',$1,$2,$3,$4) AS result",[p.payload,p.manifest,p.name,retire]).then(x=>x.result);
}
const snap=d=>qShell(d,'SELECT public.snapshot_direct_cold_feed_shard(25,1) AS payload').then(x=>JSON.parse(x.payload).parent_ids);
const catalog=async d=>(await d.query(`
 SELECT pg_catalog.md5(p.prosrc) digest,pg_catalog.to_jsonb(p)-'prosrc' metadata
 FROM pg_catalog.pg_proc p
 WHERE p.oid IN ('private.direct_cold_ids(text,integer,text[])'::regprocedure,'public.snapshot_direct_cold_feed_shard(integer,integer)'::regprocedure)
 ORDER BY proname`)).rows;
const digests=a=>a.map(x=>x.digest);
async function refs(d,values){
 await d.exec('TRUNCATE public.news_event_facts');
 for(const value of values)await d.query('INSERT INTO public.news_event_facts VALUES ($1::jsonb)',[value]);
 await d.exec('ANALYZE public.news_event_facts');
}
function guard(e){return /protected references/i.test(e.message)}
test('exact two-function archive correction: disposable retirement, guard parity and atomic DDL',async()=>{
 const d=new PGlite();
 try{
  const v=await qShell(d,'SHOW server_version'); assert.match(v.server_version,/^17\.5/);
  assert.equal(sha(historical),'c2a04fb363b4bc8917d03b589c386e5e426cd050cee76870d54ed104ac50bca2');
  const p=await fixture(d);
  const a=await catalog(d);assert.deepEqual(digests(a),old);
  const integer='['+first+']',decimal='['+first+'.0]';
  // SQL says the arrays compare equal, but textual members differ.
  const collision=await qShell(d,"SELECT $1::jsonb=$2::jsonb equal,($1::jsonb->>0) first,($2::jsonb->>0) AS integer_text",[decimal,integer]);
  assert.deepEqual(collision,{equal:true,first:first+'.0',integer_text:first});
  await refs(d,[decimal,integer]);assert.deepEqual(await snap(d),[first]);
  const dry=await ver(d,p);assert.equal(dry.verified,true);
  await transaction(d,async()=>{assert.equal((await ver(d,p,true)).retired,2);assert.equal(await count(d),0)});
  assert.equal(await count(d),2);
  console.log('PASS original decimal-first exact verifier really retired both fixture parents; rolled back');
  await refs(d,[integer,decimal]);await assert.rejects(ver(d,p),guard);
  // Exercise migration inside a test transaction and prove manual rollback restores exact catalog metadata and definitions.
  await transaction(d,async()=>{await d.exec(migration);assert.deepEqual(digests(await catalog(d)),fixed)});
  assert.deepEqual(await catalog(d),a);
  const fault=migration.replace(fixed[1],old[1]);assert.notEqual(fault,migration);
  await assert.rejects(d.exec(fault),/After replacement.*metadata mismatch/);
  assert.deepEqual(await catalog(d),a,'failed postcondition must roll back both DDLs');
  await d.exec(migration);
  const b=await catalog(d);assert.deepEqual(digests(b),fixed);
  assert.deepEqual(b.map(x=>x.metadata),a.map(x=>x.metadata),'any owner, ACL, OID, config or argument drift');
  await assert.rejects(d.exec(migration),/Before replacement.*digest mismatch/);assert.deepEqual(await catalog(d),b);
  for(const facts of [[decimal,integer],[integer,decimal],['["000'+first+'"]']]){
   await refs(d,facts);assert.deepEqual(await snap(d),[]);await assert.rejects(ver(d,p),guard);
   await transaction(d,async()=>{await assert.rejects(ver(d,p,true),guard);});assert.equal(await count(d),2);
  }
  await refs(d,[decimal]);assert.deepEqual(await snap(d),[first]);assert.equal((await ver(d,p)).verified,true);
  await refs(d,[]);
  await transaction(d,async()=>{assert.equal((await ver(d,p,true)).retired,2);assert.equal(await count(d),0)});assert.equal(await count(d),2);
  const invalid=[['{}','22023'],['["9223372036854775808"]','22003']];
  for(const [reference,code] of invalid){
   await refs(d,[reference]);await assert.rejects(snap(d),{code});await assert.rejects(ver(d,p),{code});
  }
  await refs(d,[]);
  await d.exec('CREATE TABLE public.fixture_unlisted(id bigint REFERENCES public.texas_news_feed(id))');
  await assert.rejects(snap(d),/dependency contract changed/);await assert.rejects(ver(d,p),/dependency contract changed/);
  await d.exec('DROP TABLE public.fixture_unlisted');
  await d.exec("UPDATE texas_news_feed SET body='changed' WHERE id="+first);await assert.rejects(ver(d,p),/JSON changed/i);
  await d.exec("UPDATE texas_news_feed SET body='fixture one' WHERE id="+first);
  await d.exec('UPDATE storage.buckets SET public=true');await assert.rejects(ver(d,p),/Storage objects/);
  await d.exec('UPDATE storage.buckets SET public=false');
  await assert.rejects(ver(d,{...p,name:p.name+'x'}),/manifest/i);
  assert.equal(await count(d),2);
  await d.exec(fn(baseline,'private.direct_cold_ids'));const half=await catalog(d);assert.deepEqual(digests(half),[old[0],fixed[1]]);
  await assert.rejects(d.exec(migration),/Before replacement.*digest mismatch/);assert.deepEqual(await catalog(d),half);
  console.log('PASS safe rejection in both orders, exact snapshots, guards, rollback, catalog/ACL parity and half-drift rejection');
 }finally{await d.close()}
});
