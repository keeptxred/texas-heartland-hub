// Disposable in-memory DB; no external endpoints. PGlite 0.3.14.
import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
const input = {
  "ddl": "create table if not exists public.bills (\n  id uuid primary key default gen_random_uuid(),\n  legislative_session_id uuid,\n  legislature_number integer not null,\n  session_code text not null default 'R',\n  bill_type text not null,\n  bill_number integer not null,\n  bill_identifier text generated always as (upper(bill_type) || ' ' || bill_number::text) stored,\n  chamber text not null check (chamber in ('house','senate','joint')),\n  caption text not null,\n  short_title text,\n  description text,\n  summary text,\n  plain_language_summary text,\n  seo_title text,\n  seo_description text,\n  current_status_code text not null default 'filed',\n  current_status_label text not null default 'Filed',\n  current_status_description text,\n  current_chamber text,\n  current_committee_id uuid,\n  introduced_date date,\n  last_action_date date,\n  passed_house_date date,\n  passed_senate_date date,\n  sent_to_governor_date date,\n  signed_date date,\n  effective_date date,\n  vetoed_date date,\n  became_law boolean not null default false,\n  is_active boolean not null default true,\n  is_featured boolean not null default false,\n  source_url text,\n  bill_text_url text,\n  fiscal_note_url text,\n  analysis_url text,\n  created_at timestamptz not null default now(),\n  updated_at timestamptz not null default now(),\n  last_synced_at timestamptz,\n  unique (legislature_number, session_code, bill_type, bill_number)\n);\nCREATE ROLE anon; GRANT SELECT ON public.bills TO anon; ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY; CREATE POLICY public_test_policy ON public.bills FOR SELECT TO anon USING (true);\ncreate index if not exists bills_active_filter_dimensions_idx\non public.bills (legislature_number desc, session_code asc, bill_type asc, chamber asc)\nwhere is_active = true;\n\ncreate index if not exists bills_active_last_action_idx\n  on public.bills (last_action_date desc nulls last, id)\n  where is_active = true;\nINSERT INTO public.bills(legislature_number,session_code,bill_type,bill_number,chamber,caption,last_action_date,is_active)\nSELECT (ARRAY[89,88,87,86,85])[1+g%5], (ARRAY['R','1','2'])[1+(g/5)%3],\nCASE WHEN g<=10521 THEN (ARRAY['hb','sb'])[1+(g/3)%2] ELSE (ARRAY['hcr','hr','scr','sr','hjr','sjr'])[1+(g/11)%6] END,\ng,CASE WHEN g<=10521 THEN (ARRAY['house','senate'])[1+(g/3)%2] ELSE (ARRAY['house','senate'])[1+(g/11)%2] END, repeat(md5(g::text),12), CASE WHEN g%9<>0 THEN date '2026-12-01'-(g%800) END,g<=16200\nFROM generate_series(1,18412) g;\nANALYZE public.bills;",
  "fac": "WITH RECURSIVE terms(n) AS (\n  (SELECT legislature_number FROM public.bills WHERE is_active = true\n   ORDER BY legislature_number DESC LIMIT 1)\n  UNION ALL\n  SELECT nxt.n FROM terms t CROSS JOIN LATERAL (\n    SELECT legislature_number AS n FROM public.bills\n    WHERE is_active = true AND legislature_number < t.n\n    ORDER BY legislature_number DESC LIMIT 1\n  ) nxt\n)\nSELECT t.n AS legislature_number, groups.session_code, groups.bill_type, groups.chamber\nFROM terms t CROSS JOIN LATERAL (\n  WITH RECURSIVE groups(session_code,bill_type,chamber) AS (\n    (SELECT session_code,bill_type,chamber FROM public.bills\n     WHERE is_active = true AND legislature_number = t.n\n     ORDER BY session_code,bill_type,chamber LIMIT 1)\n    UNION ALL\n    SELECT nxt.* FROM groups g CROSS JOIN LATERAL (\n      SELECT b.session_code,b.bill_type,b.chamber FROM public.bills b\n      WHERE b.is_active = true AND b.legislature_number = t.n\n        AND (b.session_code,b.bill_type,b.chamber) > (g.session_code,g.bill_type,g.chamber)\n      ORDER BY b.session_code,b.bill_type,b.chamber LIMIT 1\n    ) nxt\n  ) SELECT * FROM groups\n) groups\nORDER BY t.n DESC, groups.session_code, groups.bill_type, groups.chamber"
};

const db = await PGlite.create();
const q=async s=>(await db.query(s)).rows;
await db.exec(input.ddl);
const oldFacet = 'SELECT DISTINCT legislature_number,session_code,bill_type,chamber FROM public.bills WHERE is_active=true ORDER BY legislature_number DESC,session_code,bill_type,chamber';
const exact = "SELECT count(*) FROM public.bills WHERE is_active=true AND bill_type IN ('hb','sb')";
const paged = "SELECT id,legislature_number,session_code,bill_type,bill_number,bill_identifier,chamber,caption,current_status_code,current_status_label,last_action_date,became_law,last_synced_at FROM public.bills WHERE is_active=true AND bill_type IN ('hb','sb') ORDER BY last_action_date DESC NULLS LAST,id LIMIT 24";

async function compare(name) {
  await db.exec('SET ROLE anon');
  const expected=await q(oldFacet), candidate=await q(input.fac);
  assert.deepEqual(candidate,expected);
  const record={name, facets:expected.length,count: (await q(exact))[0].count};
  for(const [key,query] of Object.entries({oldFacet,candidateFacet:input.fac,exact,paged})){
    await q(query);
    const [{ 'QUERY PLAN': [result] }]=await q('EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) '+query);
    const ix=[];
    (function scan(p){if(p['Index Name']) ix.push(p['Index Name']);for(const s of p.Plans??[]) scan(s);})(result.Plan);
    record[key]={logical:result.Plan['Shared Hit Blocks']+result.Plan['Shared Read Blocks'],reads:result.Plan['Shared Read Blocks'],ms:result['Execution Time'],ix};
  }
  console.log(JSON.stringify(record));
  await db.exec('RESET ROLE');
  return record;
}
await compare('dirty');
await db.exec('VACUUM (ANALYZE) public.bills');
await compare('vacuum');
await db.exec("UPDATE public.bills SET caption=caption||' edit' WHERE bill_number % 4=0; ANALYZE public.bills");
await compare('caption churn');
await db.exec("SET ROLE anon");
const count0 = await q(exact), page0=await q(paged);
await db.exec("RESET ROLE; CREATE INDEX bills_active_substantive_latest_experiment ON public.bills(last_action_date DESC NULLS LAST,id) WHERE is_active=true AND bill_type IN ('hb','sb'); SET ROLE anon");
assert.deepEqual(await q(exact),count0); assert.deepEqual(await q(paged),page0);
await db.exec("RESET ROLE");
await compare('narrow partial index dirty');
await db.exec("VACUUM (ANALYZE) public.bills"); await compare('narrow partial index vacuum');
await db.exec("DROP INDEX public.bills_active_substantive_latest_experiment; CREATE INDEX bills_active_substantive_count_experiment ON public.bills(bill_type) WHERE is_active=true AND bill_type IN ('hb','sb')");
await compare('count key vacuum');
await db.exec("UPDATE public.bills SET caption=caption||' again' WHERE bill_number % 4=1; ANALYZE public.bills");
await compare('count key caption churn');
await db.exec('DROP POLICY public_test_policy ON public.bills; CREATE POLICY public_test_policy ON public.bills FOR SELECT TO anon USING (legislature_number=89 AND chamber = \'senate\');');
await compare('restrictive visibility control');
await db.exec('TRUNCATE public.bills');
await compare('empty active control');
console.log((await q('select version()'))[0].version); await db.close();
