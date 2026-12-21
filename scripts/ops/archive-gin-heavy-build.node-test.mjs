import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
const container=process.env.PROJECTION_TEST_POSTGRES_CONTAINER;
assert.match(container||'',/^[a-f0-9]{12,64}$/);
function client(){
 const p=spawn('docker',['exec','-i','-e','PGPASSWORD=fixture-only',container,'psql','-X','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose','-Atq','-U','postgres','-d','archive_gin_build_ci'],{stdio:['pipe','pipe','pipe']});
 let out='',err='';const waiters=[];
 p.stdout.setEncoding('utf8');p.stderr.setEncoding('utf8');
 p.stdout.on('data',x=>{out+=x;for(const w of waiters)if(out.split('\n').includes(w.marker))w.resolve()});
 p.stderr.on('data',x=>err+=x);
 const done=new Promise((resolve,reject)=>{p.on('error',reject);p.on('exit',code=>{for(const w of waiters)w.reject(Error('psql exited before marker'));resolve({code,out,err})})});
 return {send:s=>p.stdin.write(s+'\n'),end:()=>p.stdin.end(),mark:marker=>new Promise((resolve,reject)=>{if(out.split('\n').includes(marker))resolve();else waiters.push({marker,resolve,reject})}),done};
}
async function run(sql,fail=null){const p=client();p.send(sql);p.end();const r=await p.done;if(fail){assert.notEqual(r.code,0,r.out);assert.match(r.err,fail);}else assert.equal(r.code,0,r.err);return r.out.trim()}
async function waitFor(label,fn){for(let i=0;i<150;i++){if(await fn())return;await new Promise(r=>setTimeout(r,100))}throw Error('bounded fixture wait failed: '+label);}
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const lit=s=>"'"+s.replaceAll("'","''")+"'";
const lsn=()=>run('SELECT pg_current_wal_insert_lsn();');
const walDiff=issue=>run("SELECT pg_wal_lsn_diff(pg_current_wal_insert_lsn(),"+lit(issue)+"::pg_lsn)::bigint;");
const flags=name=>run("SELECT indisvalid::text||':'||indisready::text||':'||indislive::text FROM pg_index WHERE indexrelid=to_regclass('public."+name+"');");
const indexSize=name=>run("SELECT pg_relation_size('public."+name+"'::regclass)::text;");

const factDdl=read('../../supabase/migrations/20260816151000_add_news_event_fact_provenance.sql');
const throttleDdl=read('../../supabase/migrations/20261027213152_throttle_unchanged_news_event_fact_refresh_and_sources_20261027.sql');
const exactFunction=(src,name,ending)=>{const i=src.indexOf('CREATE OR REPLACE FUNCTION '+name+'('),j=src.indexOf(ending,i);assert.ok(i>=0&&j>i,name);return src.slice(i,j+ending.length);};
await run(`
CREATE SCHEMA extensions; CREATE SCHEMA private; CREATE SCHEMA lab;
CREATE ROLE archive_fixture_owner NOLOGIN;CREATE ROLE service_role NOLOGIN;CREATE ROLE anon NOLOGIN;CREATE ROLE authenticated NOLOGIN;
CREATE FUNCTION extensions.gen_random_uuid() RETURNS uuid LANGUAGE sql VOLATILE AS $$SELECT pg_catalog.gen_random_uuid()$$;
CREATE TABLE public.news_event_clusters(id uuid PRIMARY KEY);
INSERT INTO public.news_event_clusters SELECT md5('cluster:'||g)::uuid FROM generate_series(0,2047)g;
`);
await run(factDdl);
await run(exactFunction(throttleDdl,'private.throttle_unchanged_news_event_fact_refresh','$func$;')+"\nREVOKE ALL ON FUNCTION private.throttle_unchanged_news_event_fact_refresh() FROM PUBLIC,anon,authenticated; CREATE TRIGGER aaa_skip_noop_news_event_facts BEFORE UPDATE ON public.news_event_facts FOR EACH ROW EXECUTE FUNCTION private.throttle_unchanged_news_event_fact_refresh();");
await run(`
ALTER TABLE public.news_event_facts OWNER TO archive_fixture_owner;
GRANT USAGE,CREATE ON SCHEMA public TO archive_fixture_owner;
GRANT SELECT,INSERT,UPDATE,DELETE,TRUNCATE ON public.news_event_facts TO service_role;
CREATE FUNCTION lab.exact_ref_ids_v1(j jsonb) RETURNS bigint[] LANGUAGE plpgsql IMMUTABLE STRICT PARALLEL SAFE SET search_path TO '' AS $f$
DECLARE refs bigint[];
BEGIN
 SELECT coalesce(array_agg(DISTINCT v::bigint ORDER BY v::bigint),'{}'::bigint[]) INTO refs
 FROM pg_catalog.jsonb_array_elements_text(j) AS t(v) WHERE v~'^[0-9]+$';
 RETURN refs;
 EXCEPTION WHEN SQLSTATE '22023' OR SQLSTATE '22003' THEN RETURN NULL;
END $f$;
ALTER SCHEMA lab OWNER TO archive_fixture_owner;ALTER FUNCTION lab.exact_ref_ids_v1(jsonb) OWNER TO archive_fixture_owner;
REVOKE ALL ON SCHEMA lab FROM PUBLIC,service_role;REVOKE ALL ON FUNCTION lab.exact_ref_ids_v1(jsonb) FROM PUBLIC,service_role;
GRANT EXECUTE ON FUNCTION lab.exact_ref_ids_v1(jsonb) TO service_role;
`);
const columns='id,cluster_id,fact_key,fact_type,fact_text,normalized_text,confidence,corroboration_count,primary_record_support,source_feed_item_ids,source_labels,source_urls,numeric_values,conflict_group,has_conflict,last_seen_at';
function generated(start,end,changeStart=0,changeEnd=0){
 return `SELECT md5('fact:'||g)::uuid, md5('cluster:'||(g%2048))::uuid,'fact-'||g,'context',
 (SELECT string_agg(md5('fact:'||g||':'||j),'' ORDER BY j) FROM generate_series(1,10)j),
 (SELECT string_agg(md5('norm:'||g||':'||j),'' ORDER BY j) FROM generate_series(1,8)j),
 0.5,1,(g%10=0),
 CASE WHEN g BETWEEN ${changeStart} AND ${changeEnd} THEN jsonb_build_array(g+2000000,'000'||(g+2000001)::text,g+2000002)
 ELSE jsonb_build_array(g%6381+1,(g%6381+2)::text,'000'||(g%6381+3)::text) END,
 jsonb_build_array('fixture government','fixture local','fixture state'),
 jsonb_build_array('https://fixture.invalid/government/'||g,'https://fixture.invalid/local/'||g,'https://fixture.invalid/state/'||g),
 '[]'::jsonb, CASE WHEN g%20=0 THEN 'fixture-conflict' ELSE NULL END,(g%20=0),now()-interval '1 hour'
 FROM generate_series(${start},${end})g`;
}
const observedRows=117245,observedBytes=114491392;
await run("INSERT INTO public.news_event_facts("+columns+") "+generated(1,observedRows)+"; ANALYZE public.news_event_facts;");
const measured=Number(await run("SELECT pg_total_relation_size('public.news_event_facts')::bigint;"));
const rows=Number(await run("SELECT count(*) FROM public.news_event_facts;"));assert.equal(rows,observedRows);
const ratio=measured/observedBytes;
console.log(JSON.stringify({fixtureRows:rows,fixtureTotalRelationBytes:measured,observedComparisonBytes:observedBytes,widthRatio:ratio}));
assert.ok(ratio>=0.70&&ratio<=1.35,'fixture physical relation outside declared width window; adjust synthetic width and rerun, not a production result');
await run("CREATE TABLE public.base_facts(LIKE public.news_event_facts INCLUDING ALL); ALTER TABLE public.base_facts ADD FOREIGN KEY(cluster_id) REFERENCES public.news_event_clusters(id) ON DELETE CASCADE; ALTER TABLE public.base_facts OWNER TO archive_fixture_owner; GRANT SELECT,INSERT,UPDATE,DELETE,TRUNCATE ON public.base_facts TO service_role; CREATE TRIGGER aaa_skip_noop_news_event_facts BEFORE UPDATE ON public.base_facts FOR EACH ROW EXECUTE FUNCTION private.throttle_unchanged_news_event_fact_refresh(); CREATE TRIGGER trg_news_event_facts_updated_at BEFORE UPDATE ON public.base_facts FOR EACH ROW EXECUTE FUNCTION public.news_event_fact_set_updated_at(); INSERT INTO public.base_facts SELECT * FROM public.news_event_facts; ANALYZE public.base_facts;");
async function oldSnapshot(table,marker){const q=client();q.send("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;SELECT count(*) FROM public."+table+";SELECT '"+marker+"';");await q.mark(marker);return q;}
async function close(q,commit=true){q.send(commit?'COMMIT;':'ROLLBACK;');q.end();const r=await q.done;assert.equal(r.code,0,r.err);}
async function batchSql(table,start,last,changed1,changed2){return "SET ROLE service_role;WITH w AS(INSERT INTO public."+table+"("+columns+") "+generated(start,last,changed1,changed2).replace("now()-interval '1 hour'","now()")+" ON CONFLICT(cluster_id,fact_key) DO UPDATE SET source_feed_item_ids=excluded.source_feed_item_ids,last_seen_at=excluded.last_seen_at RETURNING id) SELECT count(*) FROM w;";}
const batchForSource=await batchSql('news_event_facts',117171,117270,117221,117245);
const batchForBase=await batchSql('base_facts',117171,117270,117221,117245);
const t0=performance.now(),w0=await lsn();assert.equal(await run(batchForBase),'50');console.log(JSON.stringify({label:'baseline100 mixed actual throttle on wide existing table',ms:Math.round(performance.now()-t0),walBytes:await walDiff(w0)}));
// Build tiny partial-invalid index first as safe production-shape sequence.
let st=performance.now(),before=await lsn();
await run("SET ROLE archive_fixture_owner;CREATE INDEX CONCURRENTLY heavy_invalid_idx ON public.news_event_facts((1)) WHERE lab.exact_ref_ids_v1(source_feed_item_ids) IS NULL;");
assert.equal(await flags('heavy_invalid_idx'),'true:true:true');
assert.equal(await run("SET ROLE archive_fixture_owner;SELECT EXISTS(SELECT 1 FROM public.news_event_facts WHERE lab.exact_ref_ids_v1(source_feed_item_ids) IS NULL);"),'f');
console.log(JSON.stringify({label:'heavy existing partial invalid concurrent build',ms:Math.round(performance.now()-st),walBytes:await walDiff(before),indexBytes:await indexSize('heavy_invalid_idx')}));
// Build immediate GIN on actual-width source while old reader delays validity and service writer genuinely overlaps.
const old=await oldSnapshot('news_event_facts','OLD_SOURCE');st=performance.now();before=await lsn();
const build=client();build.send("SET application_name='heavy_gin_build';SET ROLE archive_fixture_owner;CREATE INDEX CONCURRENTLY heavy_refs_gin ON public.news_event_facts USING gin(lab.exact_ref_ids_v1(source_feed_item_ids)) WITH(fastupdate=off);");build.end();
let toReady,writerMs,rowsChanged;
try{
 await waitFor('heavy ready-not-valid',async()=>await flags('heavy_refs_gin')==='false:true:true');toReady=Math.round(performance.now()-st);
 const w=performance.now();rowsChanged=await run(batchForSource);writerMs=Math.round(performance.now()-w);assert.equal(rowsChanged,'50');
}finally{await close(old,true)}
const br=await build.done;assert.equal(br.code,0,br.err);assert.equal(await flags('heavy_refs_gin'),'true:true:true');
console.log(JSON.stringify({label:'heavy existing GIN concurrent build + overlapping 100 writer',toReadyMs:toReady,totalMs:Math.round(performance.now()-st),writerMs,rowsChanged,walBytesIncludingWriter:await walDiff(before),indexBytes:await indexSize('heavy_refs_gin')}));
// Compare exact source rows and exact newly changed numeric/padded references, no raw production values.
assert.equal(await run("SELECT NOT EXISTS((SELECT id,source_feed_item_ids FROM public.news_event_facts EXCEPT SELECT id,source_feed_item_ids FROM public.base_facts) UNION ALL (SELECT id,source_feed_item_ids FROM public.base_facts EXCEPT SELECT id,source_feed_item_ids FROM public.news_event_facts));"),'t');
for(const ref of [2117221,2117222,2117247]){
 const indexed=await run("SET ROLE archive_fixture_owner;SELECT coalesce(string_agg(id::text,',' ORDER BY id),'') FROM public.news_event_facts WHERE lab.exact_ref_ids_v1(source_feed_item_ids) @> ARRAY["+ref+"]::bigint[];");
 const exact=await run("SELECT coalesce(string_agg(id::text,',' ORDER BY id),'') FROM public.news_event_facts f WHERE EXISTS(SELECT 1 FROM jsonb_array_elements_text(f.source_feed_item_ids) t(v) WHERE v~'^[0-9]+$' AND v::bigint="+ref+");");
 assert.equal(indexed,exact);
}
// Isolate immediate-GIN write amplification on another matched 100-row batch (all existing 75 + 25 new).
const base2=await batchSql('base_facts',117196,117295,117246,117270),source2=await batchSql('news_event_facts',117196,117295,117246,117270);
for(const [label,q] of [['baseline postbuild 100 mixed',base2],['immediate GIN postbuild 100 mixed',source2]]){const t=performance.now(),w=await lsn();const n=await run(q);assert.equal(n,'75');console.log(JSON.stringify({label,rowsChanged:n,ms:Math.round(performance.now()-t),walBytes:await walDiff(w)}));}
assert.equal(await run("SELECT NOT EXISTS((SELECT id,source_feed_item_ids FROM public.news_event_facts EXCEPT SELECT id,source_feed_item_ids FROM public.base_facts) UNION ALL (SELECT id,source_feed_item_ids FROM public.base_facts EXCEPT SELECT id,source_feed_item_ids FROM public.news_event_facts));"),'t');
// Heavy cancellation after ready=true, valid=false (the previously untested phase), preserve source writer and cleanup exact invalid artifact.
const old2=await oldSnapshot('base_facts','OLD_CANCEL');st=performance.now();before=await lsn();
const cancel=client();cancel.send("SET application_name='heavy_gin_cancel_ready';SET ROLE archive_fixture_owner;CREATE INDEX CONCURRENTLY heavy_cancel_refs ON public.base_facts USING gin(lab.exact_ref_ids_v1(source_feed_item_ids)) WITH(fastupdate=off);");cancel.end();
try{
 await waitFor('heavy canceled ready/not-valid',async()=>await flags('heavy_cancel_refs')==='false:true:true');
 const n=await run(await batchSql('base_facts',117221,117320,117271,117295));assert.equal(n,'75');
 assert.equal(await run("SELECT coalesce(bool_or(pg_cancel_backend(pid)),false) FROM pg_stat_activity WHERE application_name='heavy_gin_cancel_ready';"),'t');
 const cr=await cancel.done;assert.notEqual(cr.code,0);assert.match(cr.err,/57014/);assert.equal(await flags('heavy_cancel_refs'),'false:true:true');
 console.log(JSON.stringify({label:'heavy ready invalid cancellation',ms:Math.round(performance.now()-st),walBytesIncludingWriter:await walDiff(before),invalidIndexBytes:await indexSize('heavy_cancel_refs')}));
}finally{await close(old2,true)}
await run("SET ROLE archive_fixture_owner;DROP INDEX CONCURRENTLY public.heavy_cancel_refs;");
assert.equal(await flags('heavy_cancel_refs'),'');
assert.equal(await run("SELECT count(*) FROM public.base_facts WHERE fact_key='fact-117320';"),'1');
console.log('PASS heavy ready/not-valid canceled index cleanup, overlapping writer committed');
// Direct build lock budget reference ONLY on disposable clone: deliberately prove writer blocks under native SHARE lock, then release.
const direct=client();direct.send("BEGIN;SET LOCAL ROLE archive_fixture_owner;LOCK TABLE public.base_facts IN SHARE MODE;SELECT 'DIRECT_LOCK';");await direct.mark('DIRECT_LOCK');
const blocked=client();blocked.send("SET application_name='heavy_direct_writer';"+await batchSql('base_facts',117246,117345,117296,117320));blocked.end();
await waitFor('direct build writer blocked',async()=>await run("SELECT coalesce(bool_or(wait_event_type='Lock'),false) FROM pg_stat_activity WHERE application_name='heavy_direct_writer';")==='t');
before=await lsn();st=performance.now();direct.send("CREATE INDEX heavy_direct_refs ON public.base_facts USING gin(lab.exact_ref_ids_v1(source_feed_item_ids)) WITH(fastupdate=off);SELECT 'DIRECT_DONE';");await direct.mark('DIRECT_DONE');
const directMs=Math.round(performance.now()-st),directWal=await walDiff(before);
assert.equal(await run("SELECT coalesce(bool_or(wait_event_type='Lock'),false) FROM pg_stat_activity WHERE application_name='heavy_direct_writer';"),'t');
await close(direct,true);const dw=await blocked.done;assert.equal(dw.code,0,dw.err);
console.log(JSON.stringify({label:'heavy direct nonconcurrent build under explicit fixture SHARE lock',directMs,walBytesBeforeCommit:directWal,indexBytes:await indexSize('heavy_direct_refs'),writerBlockedUntilCommit:true}));
console.log('PASS heavy existing-width concurrent build, ready-phase cancellation/cleanup, exact refs, writer/WAL comparison, direct-lock adverse observation');

