-- Disposable isolated PostgreSQL only. Never run against any live project.
\set ON_ERROR_STOP on
BEGIN;
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE ROLE service_role BYPASSRLS;
CREATE TABLE public.bills (
 id bigint PRIMARY KEY,
 legislature_number integer NOT NULL,
 session_code text NOT NULL,
 bill_type text NOT NULL,
 chamber text NOT NULL,
 is_active boolean NOT NULL,
 audience text NOT NULL,
 payload text NOT NULL
);
INSERT INTO public.bills SELECT i, 88+((i/19)%3), (ARRAY['R','1','2','r','A‐B'])[1+((i/41)%5)],
 (ARRAY['hb','sb','hjr','scr','custom','HB'])[1+((i/61)%6)],
 (ARRAY['house','senate','joint'])[1+((i/83)%3)], i%13<>0,
 CASE WHEN i%7=0 THEN 'private' WHEN i%11=0 THEN 'auth' ELSE 'pub' END,
 repeat(md5(i::text), 12) FROM generate_series(1,42000) AS i;
INSERT INTO public.bills VALUES (42001,94,'unique','new','house',true,'private','private only'),(42002,95,'inactive','hb','house',false,'pub','inactive only'),(42003,96,'auth','sb','senate',true,'auth','auth only'),(42004,97,'','custom','joint',true,'pub','empty session');
ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.bills TO anon,authenticated,service_role;
CREATE POLICY anon_read ON public.bills TO anon USING(audience='pub');
CREATE POLICY auth_read ON public.bills TO authenticated USING(audience IN ('pub','auth'));
CREATE INDEX bills_active_filter_dimensions_idx ON public.bills(legislature_number DESC,session_code ASC,bill_type ASC,chamber ASC) WHERE is_active=true;
ANALYZE public.bills;
create or replace function public.list_active_bill_filter_options()
returns table (
  legislature_number integer,
  session_code text,
  bill_type text,
  chamber text
)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select distinct
    b.legislature_number,
    b.session_code,
    b.bill_type,
    b.chamber
  from public.bills b
  where b.is_active = true
  order by b.legislature_number desc, b.session_code asc, b.bill_type asc, b.chamber asc
$$;

revoke all on function public.list_active_bill_filter_options() from public;
grant execute on function public.list_active_bill_filter_options() to anon, authenticated, service_role;

comment on function public.list_active_bill_filter_options() is
  'Returns the distinct active Texas bill directory filter combinations without transferring the full active bills table.';

CREATE TEMP TABLE old_visible (role_name text PRIMARY KEY, expected jsonb);
GRANT ALL ON old_visible TO anon,authenticated,service_role;
SET ROLE anon;
INSERT INTO old_visible SELECT current_user, COALESCE(jsonb_agg(to_jsonb(f) ORDER BY ordinality),'[]'::jsonb) FROM public.list_active_bill_filter_options() WITH ORDINALITY AS f;
RESET ROLE;
SET ROLE authenticated;
INSERT INTO old_visible SELECT current_user, COALESCE(jsonb_agg(to_jsonb(f) ORDER BY ordinality),'[]'::jsonb) FROM public.list_active_bill_filter_options() WITH ORDINALITY AS f;
RESET ROLE;
SET ROLE service_role;
INSERT INTO old_visible SELECT current_user, COALESCE(jsonb_agg(to_jsonb(f) ORDER BY ordinality),'[]'::jsonb) FROM public.list_active_bill_filter_options() WITH ORDINALITY AS f;
RESET ROLE;
-- CANDIDATE ONLY: no live DDL until separately authorized; original invoker ACL and metadata preserved.
DO $guard$
DECLARE
  target regprocedure := 'public.list_active_bill_filter_options()'::regprocedure;
  old_meta jsonb;
  old_src text;
BEGIN
  SELECT to_jsonb(p)-'prosrc', p.prosrc INTO STRICT old_meta, old_src FROM pg_proc p WHERE p.oid=target;
  IF old_src IS DISTINCT FROM $original$
  select distinct
    b.legislature_number,
    b.session_code,
    b.bill_type,
    b.chamber
  from public.bills b
  where b.is_active = true
  order by b.legislature_number desc, b.session_code asc, b.bill_type asc, b.chamber asc
$original$ THEN RAISE EXCEPTION 'RPC preimage drift'; END IF;
  IF (SELECT count(*) FROM pg_attribute WHERE attrelid='public.bills'::regclass AND attname IN ('legislature_number','session_code','bill_type','chamber') AND attnotnull AND NOT attisdropped) <> 4 THEN RAISE EXCEPTION 'Nullable or absent dimensions'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_index i
    WHERE i.indrelid='public.bills'::regclass AND i.indexrelid=to_regclass('public.bills_active_filter_dimensions_idx')
      AND i.indisvalid AND i.indisready
      AND pg_get_indexdef(i.indexrelid)='CREATE INDEX bills_active_filter_dimensions_idx ON public.bills USING btree (legislature_number DESC, session_code, bill_type, chamber) WHERE (is_active = true)'
  ) THEN RAISE EXCEPTION 'Covering index missing or drifted'; END IF;
  EXECUTE $ddl$
create or replace function public.list_active_bill_filter_options()
returns table (
  legislature_number integer,
  session_code text,
  bill_type text,
  chamber text
)
language sql
stable
security invoker
set search_path = public, pg_temp
AS $function$
  WITH RECURSIVE keys (legislature_number, session_code, bill_type, chamber) AS (
    (
      SELECT b.legislature_number, b.session_code, b.bill_type, b.chamber
      FROM public.bills b
      WHERE b.is_active = true
      ORDER BY b.legislature_number DESC, b.session_code ASC, b.bill_type ASC, b.chamber ASC
      LIMIT 1
    )
    UNION ALL
    SELECT n.legislature_number, n.session_code, n.bill_type, n.chamber
    FROM keys k
    CROSS JOIN LATERAL (
      SELECT v.legislature_number, v.session_code, v.bill_type, v.chamber
      FROM (
        (
          SELECT b.legislature_number, b.session_code, b.bill_type, b.chamber
          FROM public.bills b
          WHERE b.is_active = true
            AND b.legislature_number = k.legislature_number
            AND (b.session_code, b.bill_type, b.chamber) > (k.session_code, k.bill_type, k.chamber)
          ORDER BY b.legislature_number DESC, b.session_code ASC, b.bill_type ASC, b.chamber ASC LIMIT 1
        )
        UNION ALL
        (
          SELECT b.legislature_number, b.session_code, b.bill_type, b.chamber
          FROM public.bills b
          WHERE b.is_active = true
            AND b.legislature_number < k.legislature_number
          ORDER BY b.legislature_number DESC, b.session_code ASC, b.bill_type ASC, b.chamber ASC LIMIT 1
        )
      ) v
      ORDER BY v.legislature_number DESC, v.session_code ASC, v.bill_type ASC, v.chamber ASC LIMIT 1
    ) n
  )
  SELECT k.legislature_number, k.session_code, k.bill_type, k.chamber
  FROM keys k
  ORDER BY k.legislature_number DESC, k.session_code ASC, k.bill_type ASC, k.chamber ASC
$function$;
$ddl$;
  IF (SELECT to_jsonb(p)-'prosrc' FROM pg_proc p WHERE p.oid=target) IS DISTINCT FROM old_meta THEN
    RAISE EXCEPTION 'RPC metadata, ACL or owner drift'; END IF;
END
$guard$;

SET ROLE anon;
DO $test$ DECLARE actual jsonb; expected jsonb; BEGIN
SELECT COALESCE(jsonb_agg(to_jsonb(f) ORDER BY ordinality),'[]'::jsonb) INTO actual FROM public.list_active_bill_filter_options() WITH ORDINALITY AS f;
SELECT old_visible.expected INTO expected FROM old_visible WHERE role_name=current_user;
IF actual IS DISTINCT FROM expected THEN RAISE EXCEPTION 'ordered parity failed: %', current_user; END IF;
END $test$;
RESET ROLE;
SET ROLE authenticated;
DO $test$ DECLARE actual jsonb; expected jsonb; BEGIN
SELECT COALESCE(jsonb_agg(to_jsonb(f) ORDER BY ordinality),'[]'::jsonb) INTO actual FROM public.list_active_bill_filter_options() WITH ORDINALITY AS f;
SELECT old_visible.expected INTO expected FROM old_visible WHERE role_name=current_user;
IF actual IS DISTINCT FROM expected THEN RAISE EXCEPTION 'ordered parity failed: %', current_user; END IF;
END $test$;
RESET ROLE;
SET ROLE service_role;
DO $test$ DECLARE actual jsonb; expected jsonb; BEGIN
SELECT COALESCE(jsonb_agg(to_jsonb(f) ORDER BY ordinality),'[]'::jsonb) INTO actual FROM public.list_active_bill_filter_options() WITH ORDINALITY AS f;
SELECT old_visible.expected INTO expected FROM old_visible WHERE role_name=current_user;
IF actual IS DISTINCT FROM expected THEN RAISE EXCEPTION 'ordered parity failed: %', current_user; END IF;
END $test$;
RESET ROLE;
-- A role with no rows should return zero, not an invented fallback.
UPDATE public.bills SET audience='private';
SET ROLE anon;
DO $test$ BEGIN IF EXISTS(SELECT 1 FROM public.list_active_bill_filter_options()) THEN RAISE EXCEPTION 'empty policy result not empty'; END IF; END $test$;
RESET ROLE;
ROLLBACK;
