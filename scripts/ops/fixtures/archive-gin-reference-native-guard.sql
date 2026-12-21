CREATE SCHEMA lab;
CREATE FUNCTION lab.exact_ref_ids_v1(j jsonb) RETURNS bigint[] LANGUAGE plpgsql IMMUTABLE STRICT PARALLEL SAFE SET search_path TO '' AS $f$
DECLARE refs bigint[];
BEGIN
 SELECT coalesce(array_agg(DISTINCT v::bigint ORDER BY v::bigint),'{}'::bigint[]) INTO refs
 FROM pg_catalog.jsonb_array_elements_text(j) AS t(v) WHERE v~'^[0-9]+$';
 RETURN refs;
 EXCEPTION WHEN SQLSTATE '22023' OR SQLSTATE '22003' THEN RETURN NULL;
END $f$;
CREATE TABLE lab.index_state(singleton bool primary key CHECK(singleton),signature jsonb NOT NULL);
CREATE FUNCTION lab.index_signature() RETURNS jsonb LANGUAGE sql STABLE SET search_path TO '' AS $f$
 SELECT jsonb_build_object(
 'decoder',(SELECT jsonb_build_object('oid',p.oid,'body',md5(p.prosrc),'owner',p.proowner,'acl',p.proacl::text,'volatility',p.provolatile,'parallel',p.proparallel,'strict',p.proisstrict,'definer',p.prosecdef,'config',p.proconfig)
 FROM pg_proc p WHERE p.oid=to_regprocedure('lab.exact_ref_ids_v1(jsonb)') AND p.provolatile='i' AND p.proparallel='s' AND p.proisstrict AND NOT p.prosecdef),
 'indexes',(SELECT jsonb_agg(jsonb_build_object('oid',c.oid,'name',c.relname,'owner',c.relowner,'am_oid',c.relam,'definition',pg_get_indexdef(i.indexrelid),'options',c.reloptions,'rel',i.indrelid) ORDER BY c.relname)
  FROM pg_index i JOIN pg_class c ON c.oid=i.indexrelid
  WHERE i.indrelid='public.news_event_facts'::regclass AND i.indexrelid IN (to_regclass('public.lab_facts_refs_gin'),to_regclass('public.lab_facts_invalid_idx'))
  AND i.indisvalid AND i.indisready AND i.indislive AND ((c.relname='lab_facts_refs_gin' AND pg_get_indexdef(i.indexrelid) LIKE '% USING gin %' AND c.reloptions @> ARRAY['fastupdate=off']::text[] AND i.indpred IS NULL) OR (c.relname='lab_facts_invalid_idx' AND pg_get_indexdef(i.indexrelid) LIKE '% USING btree %' AND i.indpred IS NOT NULL)))
 )
$f$;
CREATE FUNCTION lab.assert_valid() RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
DECLARE actual jsonb:=lab.index_signature();
BEGIN
 IF actual->'decoder'='null'::jsonb OR (CASE WHEN jsonb_typeof(actual->'indexes')='array' THEN jsonb_array_length(actual->'indexes') ELSE 0 END) IS DISTINCT FROM 2
 OR NOT EXISTS(SELECT 1 FROM lab.index_state WHERE singleton AND signature=actual)
 OR pg_catalog.has_table_privilege('service_role','lab.index_state','INSERT,UPDATE,DELETE,TRUNCATE')
 OR pg_catalog.has_function_privilege('service_role','lab.assert_valid()','EXECUTE') THEN
 RAISE EXCEPTION 'reference index metadata not trusted'; END IF;
 IF EXISTS(SELECT 1 FROM public.news_event_facts WHERE lab.exact_ref_ids_v1(source_feed_item_ids) IS NULL) THEN
 RAISE EXCEPTION 'reference index contains invalid source'; END IF;
END $f$;

ALTER SCHEMA lab OWNER TO archive_fixture_owner;
ALTER TABLE lab.index_state OWNER TO archive_fixture_owner;
ALTER FUNCTION lab.exact_ref_ids_v1(jsonb) OWNER TO archive_fixture_owner;
ALTER FUNCTION lab.index_signature() OWNER TO archive_fixture_owner;
ALTER FUNCTION lab.assert_valid() OWNER TO archive_fixture_owner;
REVOKE ALL ON SCHEMA lab FROM PUBLIC,service_role;
REVOKE ALL ON ALL TABLES IN SCHEMA lab FROM PUBLIC,service_role;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA lab FROM PUBLIC,service_role;
GRANT EXECUTE ON FUNCTION lab.exact_ref_ids_v1(jsonb) TO service_role;

