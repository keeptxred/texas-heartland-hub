# Deep committee query candidate — December 21, 2026

**Not a migration; do not run against production.** Caller must not be deployed until separately authorized exact RPC installation and secure live verification. Existing capacity/retirement hold unchanged.

Observed GET /rest/v1/bills HTTP 500 at 18:36:20 UTC, House committee substantive ID offset 3528, 24 rows, exact count. Postgres timeout query ID 8916440111065481921 at 18:36:24; exact count CTE re-scans predicates. Separate search RPC timeout occurred 18:12. The proposed caller scope is narrow, one snapshot and exact count even for empty pages. No index, no replay, no partial success.

PG17.5 PGlite in-memory fixture 16k rows; 7 parity cases across baseline and narrow materialized plus partial index, 15 prepared generic plan exact comparisons. HOUSE offset3528 baseline exact count 5970 IDs24: direct literal 3338 hits/20.557ms, generic 7964 hits/16.761ms, materialized literal 1669 hits/18.648ms. Narrow static matching yields same 24 IDs and exact count with roughly 79% fewer warm hits versus generic fixture. Senate deep exhausted still exact count2386 (baseline generic5856 hits/12.866ms vs materialized1806 hits/14.115ms). Shallow no-index materialized slower, so not chosen. Partial predicate index434176B in fixture static 62 hits/5.975ms, generic unchanged7964 hits/16.796ms; broad covering index1114112B generic6368 hits/10.588ms but adds size/writes under capacity hold. Neither index is recommended for deployment. Actual full function 16 parity controls returned JSON exact projected rows and count under restrictive anon and authenticated RLS (House actual fixture 5576/24, Senate2233/0), 5 invalid controls reject SQLSTATE22023. Actual source branch extraction 20 controls, both complete TS source/test syntax parsed Node24. Hosted Vitest still needed. Fixture measurements only, no live causation or disk-budget proof.

Function avoids redundant hydration and count scans, scoped exact offset>=480 aligned, 24-row chamber committee substantive sorted latest only. Existing nonmatching, shallow, and search paths untouched; out-of-range exact total preserved. No replay/fallback, malformed partial success rejects. Production RPC must be deployed independently via approved migration and tested before caller, no new costs, no production writes. Reconcile source trees with #4377 and other current main changes using unique hunks then regenerate exact blob IDs.

SQL candidate: `bills-deep-committee-query-2026-12-21.sql`. Existing native fixture commands need a disposable PG17.5 PGlite installation; no production connection. Original commands are reproduced with the local scratch import replaced by the ordinary @electric-sql/pglite package import, not automatically invoked.

## literal

```bash
node --input-type=module -e '
import {PGlite} from "@electric-sql/pglite";
import assert from "node:assert/strict";
const db=new PGlite();
await db.exec(`CREATE TABLE bills(id uuid PRIMARY KEY,is_active bool, current_status_code text,chamber text,bill_type text,last_action_date date,payload text,legislature_number int,session_code text);
CREATE INDEX bills_active_chamber_last_action_idx ON bills(chamber,last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_chamber_status_last_action_idx ON bills(chamber,current_status_code,last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_status_last_action_idx ON bills(current_status_code,last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_last_action_idx ON bills(last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_filter_dimensions_idx ON bills(legislature_number DESC,session_code,bill_type,chamber) WHERE is_active=true;
INSERT INTO bills SELECT md5(g::text)::uuid,g%47<>0,
CASE WHEN g%3<>0 THEN (ARRAY['\''in-committee'\'','\''referred-to-committee'\'','\''scheduled-for-hearing'\'','\''reported-from-committee'\''])[1+g%4] ELSE '\''passed'\'' END,
CASE WHEN g%7<5 THEN '\''house'\'' ELSE '\''senate'\'' END,
(ARRAY['\''hb'\'','\''sb'\'','\''hb'\'','\''sb'\'','\''hcr'\''])[1+(g/11)%5],
CASE WHEN g%37=0 THEN NULL ELSE DATE '\''2024-01-01'\''+(g/12)%170 END,repeat(md5(g::text),25),84+g%6, '\''R'\'' FROM generate_series(1,16000)g;
CREATE ROLE anon; ALTER TABLE bills ENABLE ROW LEVEL SECURITY; CREATE POLICY public_read ON bills FOR SELECT TO anon USING(true); GRANT SELECT ON bills TO anon;`);
await db.exec("VACUUM ANALYZE bills");
const ord="last_action_date DESC NULLS LAST,id";
const filter="is_active=true AND bill_type IN ('\''hb'\'','\''sb'\'') AND current_status_code IN ('\''in-committee'\'','\''referred-to-committee'\'','\''scheduled-for-hearing'\'','\''reported-from-committee'\'')";
const query=(ch,off)=>{let where=filter+" AND chamber = "+(ch==="house"?"'\''house'\''":"'\''senate'\''");let pg="SELECT id,last_action_date FROM bills WHERE "+where+" ORDER BY "+ord+" OFFSET "+off+" LIMIT 24";let base="SELECT (SELECT count(*) FROM bills WHERE "+where+") AS exact_count,(SELECT coalesce(jsonb_agg(id ORDER BY "+ord+"), '\''[]'\''::jsonb) FROM ("+pg+") p) AS ids";let m="WITH matched AS MATERIALIZED (SELECT id,last_action_date FROM bills WHERE "+where+") SELECT (SELECT count(*) FROM matched) AS exact_count,(SELECT coalesce(jsonb_agg(id ORDER BY "+ord+"), '\''[]'\''::jsonb) FROM (SELECT * FROM matched ORDER BY "+ord+" OFFSET "+off+" LIMIT 24) p) AS ids";return {base,m}};
async function explain(q){const p=(await db.query("EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) "+q)).rows[0]["QUERY PLAN"][0];return {ms:p["Execution Time"],hit:p.Plan["Shared Hit Blocks"],read:p.Plan["Shared Read Blocks"],temp:p.Plan["Temp Written Blocks"]}}
const cases=[["house",0],["house",144],["house",3528],["house",20000],["senate",0],["senate",144],["senate",3528]];
const expected=[];
await db.exec("SET ROLE anon");
for(const [c,o]of cases){const {base,m}=query(c,o);const b=(await db.query(base)).rows;assert.deepEqual((await db.query(m)).rows,b);expected.push(b);if(o===3528||o===144)console.log(JSON.stringify({phase:"no-index",c,o,count:b[0].exact_count,ids:b[0].ids.length,base:await explain(base),m:await explain(m)}))}
await db.exec("RESET ROLE");
await db.exec("CREATE INDEX bills_active_substantive_committee_page_idx ON bills(chamber,last_action_date DESC NULLS LAST,id) WHERE "+filter);
await db.exec("VACUUM ANALYZE bills");
console.log("index", (await db.query("SELECT pg_relation_size('\''bills_active_substantive_committee_page_idx'\'') AS size, pg_relation_size('\''bills'\'') AS heap")).rows);
await db.exec("SET ROLE anon");
for(let i=0;i<cases.length;i++){const [c,o]=cases[i],{base,m}=query(c,o);assert.deepEqual((await db.query(base)).rows,expected[i]);assert.deepEqual((await db.query(m)).rows,expected[i]);if(o===3528||o===144)console.log(JSON.stringify({phase:"partial-index",c,o,base:await explain(base),m:await explain(m)}))}
console.log("PASS 7 exact baseline / materialized / partial-index comparisons with RLS");
await db.close();
'
```

## generic

```bash
node --input-type=module -e '
import {PGlite} from "@electric-sql/pglite";
import assert from "node:assert/strict";
const db=new PGlite();
await db.exec(`CREATE TABLE bills(id uuid PRIMARY KEY,is_active bool, current_status_code text,chamber text,bill_type text,last_action_date date,payload text,legislature_number int,session_code text);
CREATE INDEX bills_active_chamber_last_action_idx ON bills(chamber,last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_chamber_status_last_action_idx ON bills(chamber,current_status_code,last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_status_last_action_idx ON bills(current_status_code,last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_last_action_idx ON bills(last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_filter_dimensions_idx ON bills(legislature_number DESC,session_code,bill_type,chamber) WHERE is_active=true;
INSERT INTO bills SELECT md5(g::text)::uuid,g%47<>0,
CASE WHEN g%3<>0 THEN (ARRAY['\''in-committee'\'','\''referred-to-committee'\'','\''scheduled-for-hearing'\'','\''reported-from-committee'\''])[1+g%4] ELSE '\''passed'\'' END,
CASE WHEN g%7<5 THEN '\''house'\'' ELSE '\''senate'\'' END,
(ARRAY['\''hb'\'','\''sb'\'','\''hb'\'','\''sb'\'','\''hcr'\''])[1+(g/11)%5],
CASE WHEN g%37=0 THEN NULL ELSE DATE '\''2024-01-01'\''+(g/12)%170 END,repeat(md5(g::text),25),84+g%6, '\''R'\'' FROM generate_series(1,16000)g;
CREATE ROLE anon; ALTER TABLE bills ENABLE ROW LEVEL SECURITY; CREATE POLICY public_read ON bills FOR SELECT TO anon USING(true); GRANT SELECT ON bills TO anon;`);
await db.exec("VACUUM ANALYZE bills");
const ord="last_action_date DESC NULLS LAST,id";
const stmt="PREPARE billed(text,text[],text[],int) AS SELECT (SELECT count(*) FROM bills WHERE is_active=true AND chamber = $1 AND current_status_code=ANY($2) AND bill_type=ANY($3)) AS exact_count,(SELECT coalesce(jsonb_agg(id ORDER BY "+ord+"), '\''[]'\''::jsonb) FROM (SELECT id,last_action_date FROM bills WHERE is_active=true AND chamber = $1 AND current_status_code=ANY($2) AND bill_type=ANY($3) ORDER BY "+ord+" OFFSET $4 LIMIT 24) p) AS ids";
const args=(ch,off)=>"EXECUTE billed('\''"+ch+"'\'',ARRAY['\''in-committee'\'','\''referred-to-committee'\'','\''scheduled-for-hearing'\'','\''reported-from-committee'\''],ARRAY['\''hb'\'','\''sb'\''],"+off+")";
async function explain(q){const p=(await db.query("EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) "+q)).rows[0]["QUERY PLAN"][0];return {ms:p["Execution Time"],hit:p.Plan["Shared Hit Blocks"],read:p.Plan["Shared Read Blocks"],temp:p.Plan["Temp Written Blocks"]}}
const cases=[["house",144],["house",3528],["senate",144],["senate",3528],["house",20000]];
const expected=[];let phase=0;
for(const index of ["", "CREATE INDEX candidate ON bills(chamber,last_action_date DESC NULLS LAST,id) WHERE is_active=true AND bill_type IN ('\''hb'\'','\''sb'\'') AND current_status_code IN ('\''in-committee'\'','\''referred-to-committee'\'','\''scheduled-for-hearing'\'','\''reported-from-committee'\'')","CREATE INDEX candidate ON bills(chamber,current_status_code,bill_type,last_action_date DESC NULLS LAST,id) WHERE is_active=true"]){
 if(index){if(phase===2)await db.exec("DROP INDEX candidate");await db.exec(index);await db.exec("VACUUM ANALYZE bills");console.log("index",phase,(await db.query("SELECT pg_relation_size('\''candidate'\'') AS bytes")).rows)}
 await db.exec("SET ROLE anon; SET plan_cache_mode=force_generic_plan; "+stmt);
 for(let i=0;i<cases.length;i++){const [ch,off]=cases[i];const q=args(ch,off);const result=(await db.query(q)).rows;if(!phase)expected[i]=result;else assert.deepEqual(result,expected[i]);console.log(JSON.stringify({phase,ch,off,stats:await explain(q)}))}
 await db.exec("DEALLOCATE billed; RESET ROLE");phase++;
}
console.log("PASS 15 prepared generic-plan exact comparisons");await db.close();
'
```

## functionParity

```bash
node --input-type=module -e '
import {PGlite} from "@electric-sql/pglite";
import assert from "node:assert/strict";
const db=new PGlite();
await db.exec(`CREATE TABLE bills(id uuid PRIMARY KEY,is_active bool, current_status_code text,chamber text,bill_type text,last_action_date date,payload text,legislature_number int,session_code text);
CREATE INDEX bills_active_chamber_last_action_idx ON bills(chamber,last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_chamber_status_last_action_idx ON bills(chamber,current_status_code,last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_status_last_action_idx ON bills(current_status_code,last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_last_action_idx ON bills(last_action_date DESC NULLS LAST,id) WHERE is_active=true;
CREATE INDEX bills_active_filter_dimensions_idx ON bills(legislature_number DESC,session_code,bill_type,chamber) WHERE is_active=true;
INSERT INTO bills SELECT md5(g::text)::uuid,g%47<>0,
CASE WHEN g%3<>0 THEN (ARRAY['\''in-committee'\'','\''referred-to-committee'\'','\''scheduled-for-hearing'\'','\''reported-from-committee'\''])[1+g%4] ELSE '\''passed'\'' END,
CASE WHEN g%7<5 THEN '\''house'\'' ELSE '\''senate'\'' END,
(ARRAY['\''hb'\'','\''sb'\'','\''hb'\'','\''sb'\'','\''hcr'\''])[1+(g/11)%5],
CASE WHEN g%37=0 THEN NULL ELSE DATE '\''2024-01-01'\''+(g/12)%170 END,repeat(md5(g::text),25),84+g%6, '\''R'\'' FROM generate_series(1,16000)g;
CREATE ROLE anon; CREATE ROLE authenticated; ALTER TABLE bills ADD COLUMN bill_number int DEFAULT 1, ADD COLUMN bill_identifier text DEFAULT '\''HB 1'\'', ADD COLUMN caption text DEFAULT '\''fixture'\'', ADD COLUMN current_status_label text DEFAULT '\''Fixture status'\'', ADD COLUMN became_law boolean DEFAULT false, ADD COLUMN last_synced_at timestamptz DEFAULT NULL; ALTER TABLE bills ENABLE ROW LEVEL SECURITY; CREATE POLICY public_read ON bills FOR SELECT TO anon,authenticated USING(id::text NOT LIKE '\''0%'\''); GRANT SELECT ON bills TO anon,authenticated;`);
await db.exec("VACUUM ANALYZE bills");

await db.exec("-- Draft candidate only: no production DDL until separately authorized.\nCREATE FUNCTION public.ktr_bill_deep_committee_page(p_chamber text, p_offset integer)\nRETURNS jsonb\nLANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = public\nAS $function$\nDECLARE\n  result jsonb;\nBEGIN\n  IF p_chamber IS NULL OR p_chamber NOT IN ('\''house'\'', '\''senate'\'')\n     OR p_offset IS NULL OR p_offset < 480 OR p_offset % 24 <> 0 THEN\n    RAISE EXCEPTION '\''Invalid deep committee page'\'' USING ERRCODE = '\''22023'\'';\n  END IF;\n  WITH matching AS MATERIALIZED (\n    SELECT b.id, b.last_action_date\n    FROM public.bills AS b\n    WHERE b.is_active = true\n      AND b.chamber = p_chamber\n      AND b.current_status_code IN ('\''in-committee'\'', '\''referred-to-committee'\'', '\''scheduled-for-hearing'\'', '\''reported-from-committee'\'')\n      AND b.bill_type IN ('\''hb'\'', '\''sb'\'')\n  ), page AS MATERIALIZED (\n    SELECT id, last_action_date FROM matching\n    ORDER BY last_action_date DESC NULLS LAST, id ASC\n    LIMIT 24 OFFSET p_offset\n  )\n  SELECT jsonb_build_object(\n    '\''count'\'', (SELECT count(*) FROM matching),\n    '\''bills'\'', (\n      SELECT coalesce(jsonb_agg(to_jsonb(projected) ORDER BY projected.last_action_date DESC NULLS LAST, projected.id ASC), '\''[]'\''::jsonb)\n      FROM (\n        SELECT b.id, b.legislature_number, b.session_code, b.bill_type, b.bill_number, b.bill_identifier,\n          b.chamber, b.caption, b.current_status_code, b.current_status_label, b.last_action_date,\n          b.became_law, b.last_synced_at\n        FROM page p JOIN public.bills b ON b.id = p.id\n      ) projected\n    )\n  ) INTO result;\n  RETURN result;\nEND;\n$function$;\nREVOKE ALL ON FUNCTION public.ktr_bill_deep_committee_page(text, integer) FROM PUBLIC;\nGRANT EXECUTE ON FUNCTION public.ktr_bill_deep_committee_page(text, integer) TO anon, authenticated;\n");
const cols="id,legislature_number,session_code,bill_type,bill_number,bill_identifier,chamber,caption,current_status_code,current_status_label,last_action_date,became_law,last_synced_at";
const where="is_active=true AND chamber=$1 AND bill_type IN ('\''hb'\'','\''sb'\'') AND current_status_code IN ('\''in-committee'\'','\''referred-to-committee'\'','\''scheduled-for-hearing'\'','\''reported-from-committee'\'')";
const base="SELECT jsonb_build_object('\''count'\'',(SELECT count(*) FROM bills WHERE "+where+"), '\''bills'\'',(SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY last_action_date DESC NULLS LAST,id),'\''[]'\''::jsonb) FROM (SELECT "+cols+" FROM bills WHERE "+where+" ORDER BY last_action_date DESC NULLS LAST,id LIMIT 24 OFFSET $2) p)) AS result";
for(const role of ["anon","authenticated"]){await db.exec("SET ROLE "+role);for(const chamber of ["house","senate"]){for(const offset of [480,3528,6000,24000]){const x=(await db.query(base,[chamber,offset])).rows[0].result;const y=(await db.query("SELECT ktr_bill_deep_committee_page($1,$2) AS result",[chamber,offset])).rows[0].result;assert.deepEqual(x,y);if(offset===3528)console.log(role,chamber,y.count,y.bills.length)}}await db.exec("RESET ROLE")}
await db.exec("SET ROLE anon");
for(const args of [[null,480],["joint",480],["house",479],["house",481],["house",null]])await assert.rejects(db.query("SELECT ktr_bill_deep_committee_page($1,$2)",args),e=>e.code==="22023");
console.log("PASS 16 exact whole JSON envelope parity cases with restrictive RLS/custom roles plus 5 invalid controls");
await db.close();
'
```
