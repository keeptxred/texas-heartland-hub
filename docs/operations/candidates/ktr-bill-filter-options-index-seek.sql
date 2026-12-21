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
