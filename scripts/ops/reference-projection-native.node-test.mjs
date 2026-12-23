import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
const container=process.env.PROJECTION_TEST_POSTGRES_CONTAINER;
assert.match(container||'',/^[a-f0-9]{12,64}$/);
const ddl=readFileSync(new URL('./reference-projection-native-fixture.sql',import.meta.url),'utf8');
function client(){
 const p=spawn('docker',['exec','-i','-e','PGPASSWORD=fixture-only',container,'psql','-X','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose','-Atq','-U','postgres','-d','projection_ci'],{stdio:['pipe','pipe','pipe']});
 let out='',err='';const waiters=[];
 p.stdout.setEncoding('utf8');p.stderr.setEncoding('utf8');
 p.stdout.on('data',x=>{out+=x;for(const w of waiters)if(out.split('\n').includes(w.marker))w.resolve()});
 p.stderr.on('data',x=>err+=x);
 const done=new Promise((resolve,reject)=>{p.on('error',reject);p.on('exit',code=>{for(const w of waiters)w.reject(Error('psql exited before marker'));resolve({code,out,err})})});
 return {send:s=>p.stdin.write(s+'\n'),end:()=>p.stdin.end(),mark:marker=>new Promise((resolve,reject)=>{if(out.split('\n').includes(marker))resolve();else waiters.push({marker,resolve,reject})}),done};
}
async function run(sql,fail=null){const p=client();p.send(sql);p.end();const r=await p.done;if(fail){assert.notEqual(r.code,0,r.out);assert.match(r.err,fail);}else assert.equal(r.code,0,r.err);return r.out.trim()}
async function parity(){
 assert.equal(await run(`SELECT lab.assert_ready(); WITH a AS (SELECT source_feed_item_ids::text COLLATE "C" k,count(*) n FROM public.news_event_facts GROUP BY 1), exact AS (
 SELECT v.id,sum(a.n)::bigint n FROM a CROSS JOIN LATERAL (SELECT DISTINCT e::bigint id FROM jsonb_array_elements_text(a.k::jsonb) t(e) WHERE e~'^[0-9]+$') v GROUP BY v.id
 ) SELECT NOT EXISTS((SELECT * FROM exact EXCEPT SELECT * FROM lab.refs) UNION ALL (SELECT * FROM lab.refs EXCEPT SELECT * FROM exact));`),'t');
}
await run("CREATE TABLE public.news_event_facts(id bigint PRIMARY KEY,source_feed_item_ids jsonb NOT NULL); INSERT INTO public.news_event_facts SELECT g,jsonb_build_array(g%6381+1,(g%6381+2)::text,'000'||(g%6381+3)::text) FROM generate_series(1,117160)g; CREATE TABLE public.base_facts(LIKE public.news_event_facts INCLUDING ALL);INSERT INTO public.base_facts SELECT * FROM public.news_event_facts;");
const buildLsn=await run('SELECT pg_current_wal_insert_lsn();');assert.match(buildLsn,/^[0-9A-F]+\/[0-9A-F]+$/);
const buildStarted=performance.now();await run("BEGIN;"+ddl+"COMMIT;");const buildMs=Math.round(performance.now()-buildStarted);await parity();
assert.equal(await run("SELECT count(*) FROM lab.refs;"),'6383');
console.log(JSON.stringify({lockedBuildMs:buildMs,walBytes:await run("SELECT pg_wal_lsn_diff(pg_current_wal_insert_lsn(),'"+buildLsn+"'::pg_lsn)::bigint;"),projectionBytes:await run("SELECT pg_total_relation_size('lab.refs')+pg_total_relation_size('lab.state');")}));
console.log('PASS atomic locked initial build and exact weighted parity');
await run("SET ROLE source_writer; INSERT INTO public.news_event_facts VALUES (800000,'[800001]'::jsonb); RESET ROLE;");await parity();
await run("SET ROLE source_writer; SELECT * FROM lab.refs;",/42501/);
await run("SET ROLE source_writer; SELECT lab.batch('[]');",/42501/);
await run("SET ROLE source_writer; ALTER TABLE public.news_event_facts DISABLE TRIGGER lab_i;",/42501/);
await run("SET ROLE archive_reader; SELECT lab.assert_ready(); SELECT count(*) FROM lab.refs; RESET ROLE;");
await run("SET ROLE archive_reader; UPDATE lab.refs SET n=0;",/42501/);
console.log('PASS source writer/reader ACL boundaries');
// A's fact and projection insert both uncommitted. Separate reader must see neither.
const a=client();a.send("BEGIN; SET LOCAL ROLE source_writer; INSERT INTO public.news_event_facts VALUES (800010,'[810001]'::jsonb); SELECT 'A_LOCKED'; SELECT pg_sleep(1.0); COMMIT;");a.end();await a.mark('A_LOCKED');
assert.equal(await run("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY; SELECT (SELECT count(*) FROM public.news_event_facts WHERE id=800010)||':'||(SELECT count(*) FROM lab.refs WHERE id=810001); COMMIT;"),'0:0');
await run("BEGIN; LOCK TABLE public.news_event_facts IN SHARE MODE NOWAIT; COMMIT;",/55P03/);
const b=client();b.send("BEGIN; SET LOCAL ROLE source_writer; INSERT INTO public.news_event_facts VALUES (800011,'[810001]'::jsonb); COMMIT;");b.end();
const both=await Promise.all([a.done,b.done]);assert.ok(both.every(x=>x.code===0),JSON.stringify(both));
assert.equal(await run("SELECT n FROM lab.refs WHERE id=810001;"),'2');await parity();
// Concurrent delete and insert same ref, both valid; count remains exact.
const del=client();del.send("BEGIN; SET LOCAL ROLE source_writer; DELETE FROM public.news_event_facts WHERE id=800010; SELECT 'DELETE_LOCKED'; SELECT pg_sleep(0.7); COMMIT;");del.end();await del.mark('DELETE_LOCKED');
const ins=client();ins.send("BEGIN; SET LOCAL ROLE source_writer; INSERT INTO public.news_event_facts VALUES (800012,'[810001]'::jsonb); COMMIT;");ins.end();
assert.ok((await Promise.all([del.done,ins.done])).every(x=>x.code===0));assert.equal(await run("SELECT n FROM lab.refs WHERE id=810001;"),'2');await parity();
await run("BEGIN; SET LOCAL ROLE source_writer; INSERT INTO public.news_event_facts VALUES (800013,'[810001]'::jsonb); ROLLBACK;");assert.equal(await run("SELECT n FROM lab.refs WHERE id=810001;"),'2');await parity();
await run("BEGIN; LOCK TABLE public.news_event_facts IN SHARE MODE NOWAIT; SELECT lab.assert_ready(); COMMIT;");
console.log('PASS separate-client MVCC, concurrent same-key insert/delete, rollback, existing retirement lock exclusion');
// Force multi-statement reversed key lock order. One whole transaction must abort on deadlock; surviving transaction projection/source remains exact.
const x=client(),y=client();x.send("BEGIN; SET LOCAL deadlock_timeout='200ms'; INSERT INTO public.news_event_facts VALUES(820001,'[830001]'::jsonb); SELECT 'X_LOCKED';");y.send("BEGIN; SET LOCAL deadlock_timeout='200ms'; INSERT INTO public.news_event_facts VALUES(820002,'[830002]'::jsonb); SELECT 'Y_LOCKED';");await Promise.all([x.mark('X_LOCKED'),y.mark('Y_LOCKED')]);x.send("INSERT INTO public.news_event_facts VALUES(820003,'[830002]'::jsonb); COMMIT;");x.end();y.send("INSERT INTO public.news_event_facts VALUES(820004,'[830001]'::jsonb); COMMIT;");y.end();const dead=await Promise.all([x.done,y.done]);assert.equal(dead.filter(r=>r.code===0).length,1);assert.match(dead.find(r=>r.code!==0).err,/40P01/);await parity();
console.log('PASS forced multi-statement deadlock abort and exact surviving state');
// Existing regex semantics and fail-closed invalid source (normal source write succeeds).
for(const f of ['{}','42','["9223372036854775808"]']){
 await run("SET ROLE source_writer; INSERT INTO public.news_event_facts VALUES(900001,'"+f+"'::jsonb);");await run("SELECT lab.assert_ready();",/P0001/);await run("SET ROLE source_writer; DELETE FROM public.news_event_facts WHERE id=900001;");await parity()
}
await run("SET ROLE source_writer; INSERT INTO public.news_event_facts VALUES(900002,'[3200000025.0]'::jsonb),(900003,'[3200000025]'::jsonb),(900004,'[\"0003200000025\",3200000025]'::jsonb);");assert.equal(await run("SELECT n FROM lab.refs WHERE id=3200000025;"),'2');await parity();
await run("SET ROLE source_writer; INSERT INTO public.news_event_facts VALUES(900003,'[930001]'::jsonb),(900005,'[930001]'::jsonb) ON CONFLICT(id) DO UPDATE SET source_feed_item_ids=excluded.source_feed_item_ids;");await parity();
await run("BEGIN; TRUNCATE public.news_event_facts; ROLLBACK;");await parity();
console.log('PASS malformed/overflow, numeric scale/leading zeros, duplicate-in-fact, mixed upserts, truncate rollback');
// Actual WAL delta and end-to-end psql latency, no real-world claim. Fixtures use same base source structure.
async function bench(label,statement,table){const lsn=await run('SELECT pg_current_wal_insert_lsn();');assert.match(lsn,/^[0-9A-F]+\/[0-9A-F]+$/);const t=performance.now();await run(statement.replaceAll('TABLE_PLACEHOLDER',table));const ms=Math.round(performance.now()-t);const wal=await run("SELECT pg_wal_lsn_diff(pg_current_wal_insert_lsn(),'"+lsn+"'::pg_lsn)::bigint;");console.log(JSON.stringify({label,table,ms,walBytes:wal}));}
const cases=[['100 duplicate insert',"INSERT INTO TABLE_PLACEHOLDER SELECT 1000000+g,jsonb_build_array(g%6381+1,(g%6381+2)::text,'000'||(g%6381+3)::text) FROM generate_series(1,100)g"],['100 no-op source update',"UPDATE TABLE_PLACEHOLDER SET source_feed_item_ids=source_feed_item_ids WHERE id BETWEEN 1000001 AND 1000100"],['100 mixed upsert',"INSERT INTO TABLE_PLACEHOLDER SELECT 1000050+g,jsonb_build_array(g+2000000) FROM generate_series(1,100)g ON CONFLICT(id) DO UPDATE SET source_feed_item_ids=excluded.source_feed_item_ids"],['5k unique insert',"INSERT INTO TABLE_PLACEHOLDER SELECT 2000000+g,jsonb_build_array(g+3000000) FROM generate_series(1,5000)g"],['5k unique update',"UPDATE TABLE_PLACEHOLDER SET source_feed_item_ids=jsonb_build_array(id+4000000) WHERE id BETWEEN 2000001 AND 2005000"],['5k delete',"DELETE FROM TABLE_PLACEHOLDER WHERE id BETWEEN 2000001 AND 2005000"]];
for(const [label,statement] of cases){await bench(label,statement,'public.base_facts');await bench(label,statement,'public.news_event_facts');await parity()}
console.log('PASS native write parity and WAL measurements; interpret fixture-only');
console.log(JSON.stringify({projectionBytes:await run("SELECT pg_total_relation_size('lab.refs')+pg_total_relation_size('lab.state');")}));
// Drift latch: disabled trigger must invalidate immediately, re-enable does not restore readiness.
await run("ALTER TABLE public.news_event_facts DISABLE TRIGGER lab_i;");await run("SELECT lab.assert_ready();",/P0001/);
await run("SET ROLE source_writer; INSERT INTO public.news_event_facts VALUES(950001,'[950002]'::jsonb);");await run("ALTER TABLE public.news_event_facts ENABLE ALWAYS TRIGGER lab_i;");await run("SELECT lab.assert_ready();",/P0001/);
await run("BEGIN; LOCK TABLE public.news_event_facts IN SHARE ROW EXCLUSIVE MODE; TRUNCATE lab.refs; UPDATE lab.state SET invalid_rows=0,ready=false; SELECT lab.batch((SELECT jsonb_agg(jsonb_build_object('k',k,'d',n)) FROM (SELECT source_feed_item_ids::text COLLATE \"C\" k,count(*) n FROM public.news_event_facts GROUP BY 1) x)); UPDATE lab.state SET ready=true; COMMIT;");await parity();
console.log('PASS latch on disabled trigger; only locked rebuild re-trusts state');
await run("GRANT UPDATE ON lab.refs TO source_writer;");await run("SELECT lab.assert_ready();",/P0001/);await run("REVOKE UPDATE ON lab.refs FROM source_writer;");await run("SELECT lab.assert_ready();",/P0001/);
await run("BEGIN; LOCK TABLE public.news_event_facts IN SHARE ROW EXCLUSIVE MODE; TRUNCATE lab.refs; UPDATE lab.state SET invalid_rows=0,ready=false; SELECT lab.batch((SELECT jsonb_agg(jsonb_build_object('k',k,'d',n)) FROM (SELECT source_feed_item_ids::text COLLATE \"C\" k,count(*) n FROM public.news_event_facts GROUP BY 1) x)); UPDATE lab.state SET ready=true; COMMIT;");await parity();
console.log('PASS ACL drift latch and locked rebuild');

// Worst distinct-input growth and actual source write overhead, separate empty-table fixture state.
await run('TRUNCATE public.base_facts,public.news_event_facts;');
const unique="INSERT INTO TABLE_PLACEHOLDER SELECT g,jsonb_build_array(g+1,(g+2)::text,'000'||(g+3)::text) FROM generate_series(1,117160)g";
await bench('117160 worst unique load',unique,'public.base_facts');await bench('117160 worst unique load',unique,'public.news_event_facts');await parity();assert.equal(await run("SELECT count(*) FROM lab.refs;"),'117162');
console.log(JSON.stringify({worstProjectionBytes:await run("SELECT pg_total_relation_size('lab.refs')+pg_total_relation_size('lab.state');")}));
console.log('PASS worst distinct-input growth parity/WAL; no production claim');

