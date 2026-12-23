CREATE ROLE projection_owner NOLOGIN;
CREATE ROLE source_writer NOLOGIN;
CREATE ROLE archive_reader NOLOGIN;
CREATE SCHEMA lab;
CREATE TABLE lab.state(singleton bool PRIMARY KEY CHECK(singleton),ready bool NOT NULL,invalid_rows bigint NOT NULL CHECK(invalid_rows>=0));
INSERT INTO lab.state VALUES(true,false,0);
CREATE TABLE lab.refs(id bigint PRIMARY KEY,n bigint NOT NULL CHECK(n>=0));
CREATE FUNCTION lab.decode(k text) RETURNS TABLE(refs bigint[],invalid bool) LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $f$
BEGIN
 SELECT coalesce(array_agg(DISTINCT v::bigint),'{}'::bigint[]) INTO refs
 FROM jsonb_array_elements_text(k::jsonb) AS t(v) WHERE v ~ '^[0-9]+$';
 invalid:=false;RETURN NEXT;
 EXCEPTION WHEN SQLSTATE '22023' OR SQLSTATE '22003' THEN refs:='{}';invalid:=true;RETURN NEXT;
END $f$;
CREATE FUNCTION lab.batch(doc jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $f$
DECLARE decoded jsonb; deltas jsonb; bad_delta bigint; changed int; expected int;
BEGIN
 IF doc IS NULL THEN RETURN; END IF;
 SELECT jsonb_agg(jsonb_build_object('d',x.d,'refs',z.refs,'invalid',z.invalid)) INTO decoded
 FROM jsonb_to_recordset(doc) x(k text,d bigint) CROSS JOIN LATERAL lab.decode(x.k) z;
 SELECT coalesce(sum(d) FILTER(WHERE invalid),0)::bigint INTO bad_delta FROM jsonb_to_recordset(decoded) x(d bigint,invalid bool);
 IF bad_delta<>0 THEN UPDATE lab.state SET invalid_rows=invalid_rows+bad_delta WHERE singleton; END IF;
 SELECT jsonb_agg(jsonb_build_object('id',id,'d',d)) INTO deltas FROM (
 SELECT id,sum(d)::bigint d FROM (
 SELECT unnest(refs) id,d FROM jsonb_to_recordset(decoded) x(refs bigint[],invalid bool,d bigint) WHERE NOT invalid
 ) g GROUP BY id HAVING sum(d)<>0) q;
 INSERT INTO lab.refs SELECT x.id,x.d FROM jsonb_to_recordset(deltas) x(id bigint,d bigint) WHERE x.d>0 ORDER BY x.id
 ON CONFLICT(id) DO UPDATE SET n=lab.refs.n+excluded.n;
 SELECT count(*)::int INTO expected FROM jsonb_to_recordset(deltas) x(id bigint,d bigint) WHERE d<0;
 UPDATE lab.refs r SET n=r.n+x.d FROM jsonb_to_recordset(deltas) x(id bigint,d bigint) WHERE r.id=x.id AND x.d<0 AND r.n+x.d>=0;
 GET DIAGNOSTICS changed=ROW_COUNT;
 IF changed<>expected THEN RAISE EXCEPTION 'projection negative or missing reference count'; END IF;
 DELETE FROM lab.refs r USING jsonb_to_recordset(deltas) x(id bigint,d bigint) WHERE r.id=x.id AND x.d<0 AND r.n=0;
END $f$;
CREATE FUNCTION lab.maintain() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $f$
DECLARE doc jsonb;
BEGIN
 IF NOT (SELECT ready FROM lab.state WHERE singleton) THEN RETURN NULL; END IF;
 IF TG_OP='INSERT' THEN
  SELECT jsonb_agg(jsonb_build_object('k',k,'d',d)) INTO doc FROM (SELECT source_feed_item_ids::text COLLATE "C" AS k,count(*)::bigint AS d FROM newtab GROUP BY 1) z;
 ELSIF TG_OP='DELETE' THEN
  SELECT jsonb_agg(jsonb_build_object('k',k,'d',d)) INTO doc FROM (SELECT source_feed_item_ids::text COLLATE "C" AS k,-count(*)::bigint AS d FROM oldtab GROUP BY 1) z;
 ELSIF TG_OP='UPDATE' THEN
  SELECT jsonb_agg(jsonb_build_object('k',k,'d',d)) INTO doc FROM (SELECT k,sum(d)::bigint AS d FROM (
   SELECT source_feed_item_ids::text COLLATE "C" AS k,count(*)::bigint AS d FROM newtab GROUP BY 1
   UNION ALL SELECT source_feed_item_ids::text COLLATE "C" AS k,-count(*)::bigint AS d FROM oldtab GROUP BY 1
  ) z GROUP BY k HAVING sum(d)<>0) y;
 ELSE
  DELETE FROM lab.refs;UPDATE lab.state SET invalid_rows=0 WHERE singleton;RETURN NULL;
 END IF;
 PERFORM lab.batch(doc);RETURN NULL;
END
$f$;
CREATE FUNCTION lab.assert_ready() RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
BEGIN IF NOT EXISTS(SELECT 1 FROM lab.state WHERE singleton AND ready AND invalid_rows=0) THEN RAISE EXCEPTION 'reference projection not trusted'; END IF; END
$f$;
ALTER TABLE lab.state ADD COLUMN expected_digests text[], ADD COLUMN expected_trigger_oids oid[], ADD COLUMN expected_event_oid oid;
CREATE FUNCTION lab.code_digests() RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
 SELECT array_agg(pg_catalog.md5(p.prosrc || ':' || p.prosecdef::text || ':' || coalesce(p.proconfig::text,'') || ':' || p.proowner::text) ORDER BY p.proname)
 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='lab' AND p.proname IN ('batch','decode','maintain','code_digests','contract_ok','assert_ready','invalidate_ddl')
$f$;
CREATE FUNCTION lab.contract_ok() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
 SELECT coalesce((SELECT expected_digests=lab.code_digests() FROM lab.state WHERE singleton),false)
 AND coalesce((SELECT expected_trigger_oids=(SELECT array_agg(t.oid ORDER BY t.tgname) FROM pg_catalog.pg_trigger t WHERE t.tgrelid='public.news_event_facts'::regclass AND t.tgfoid='lab.maintain()'::regprocedure) FROM lab.state WHERE singleton),false)
 AND coalesce((SELECT expected_event_oid=(SELECT e.oid FROM pg_catalog.pg_event_trigger e WHERE e.evtname='lab_projection_ddl_guard' AND e.evtevent='ddl_command_end' AND e.evtenabled='A' AND e.evtfoid=pg_catalog.to_regprocedure('lab.invalidate_ddl()')) FROM lab.state WHERE singleton),false)
 AND NOT pg_catalog.has_schema_privilege('source_writer','lab','USAGE')
 AND NOT pg_catalog.pg_has_role('source_writer','projection_owner','MEMBER')
 AND NOT pg_catalog.pg_has_role('archive_fixture_owner','projection_owner','MEMBER')
 AND pg_catalog.has_schema_privilege('archive_fixture_owner','lab','USAGE')
 AND pg_catalog.has_table_privilege('archive_fixture_owner','lab.refs','SELECT')
 AND pg_catalog.has_function_privilege('archive_fixture_owner','lab.assert_ready()','EXECUTE')
 AND NOT pg_catalog.has_table_privilege('archive_fixture_owner','lab.refs','INSERT,UPDATE,DELETE,TRUNCATE')
 AND NOT pg_catalog.has_table_privilege('archive_fixture_owner','lab.state','INSERT,UPDATE,DELETE,TRUNCATE')
 AND NOT pg_catalog.has_function_privilege('archive_fixture_owner','lab.batch(jsonb)','EXECUTE')
 AND NOT pg_catalog.has_table_privilege('source_writer','lab.refs','INSERT,UPDATE,DELETE,TRUNCATE')
 AND NOT pg_catalog.has_table_privilege('source_writer','lab.state','INSERT,UPDATE,DELETE,TRUNCATE')
 AND NOT pg_catalog.has_function_privilege('source_writer','lab.batch(jsonb)','EXECUTE')
 AND (SELECT count(*)=4 FROM pg_catalog.pg_trigger t WHERE t.tgrelid=pg_catalog.to_regclass('public.news_event_facts') AND t.tgfoid='lab.maintain()'::regprocedure)
 AND (SELECT count(*)=4 FROM pg_catalog.pg_trigger t
 WHERE t.tgrelid=pg_catalog.to_regclass('public.news_event_facts')
 AND t.tgfoid='lab.maintain()'::regprocedure AND t.tgenabled='A' AND NOT t.tgisinternal
 AND ((t.tgname='lab_i' AND t.tgtype=4 AND t.tgnewtable='newtab' AND t.tgoldtable IS NULL)
 OR (t.tgname='lab_d' AND t.tgtype=8 AND t.tgoldtable='oldtab' AND t.tgnewtable IS NULL)
 OR (t.tgname='lab_u' AND t.tgtype=16 AND t.tgnewtable='newtab' AND t.tgoldtable='oldtab')
 OR (t.tgname='lab_t' AND t.tgtype=32 AND t.tgnewtable IS NULL AND t.tgoldtable IS NULL)))
$f$;
CREATE OR REPLACE FUNCTION lab.assert_ready() RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
BEGIN IF NOT lab.contract_ok() OR NOT EXISTS(SELECT 1 FROM lab.state WHERE singleton AND ready AND invalid_rows=0) THEN RAISE EXCEPTION 'reference projection not trusted'; END IF; END
$f$;
CREATE FUNCTION lab.invalidate_ddl() RETURNS event_trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $f$
BEGIN IF NOT lab.contract_ok() THEN UPDATE lab.state SET ready=false WHERE singleton; END IF; END
$f$;

-- native disposable installation sequence: within one transaction with source writer exclusion
-- (fixture table and source rows created by harness first)
LOCK TABLE public.news_event_facts IN SHARE ROW EXCLUSIVE MODE;
SELECT lab.batch((SELECT jsonb_agg(jsonb_build_object('k',k,'d',n)) FROM (SELECT source_feed_item_ids::text COLLATE "C" k,count(*) n FROM public.news_event_facts GROUP BY 1) x));
CREATE TRIGGER lab_i AFTER INSERT ON public.news_event_facts REFERENCING NEW TABLE AS newtab FOR EACH STATEMENT EXECUTE FUNCTION lab.maintain();
CREATE TRIGGER lab_d AFTER DELETE ON public.news_event_facts REFERENCING OLD TABLE AS oldtab FOR EACH STATEMENT EXECUTE FUNCTION lab.maintain();
CREATE TRIGGER lab_u AFTER UPDATE ON public.news_event_facts REFERENCING OLD TABLE AS oldtab NEW TABLE AS newtab FOR EACH STATEMENT EXECUTE FUNCTION lab.maintain();
CREATE TRIGGER lab_t AFTER TRUNCATE ON public.news_event_facts FOR EACH STATEMENT EXECUTE FUNCTION lab.maintain();
ALTER TABLE public.news_event_facts ENABLE ALWAYS TRIGGER lab_i;
ALTER TABLE public.news_event_facts ENABLE ALWAYS TRIGGER lab_d;
ALTER TABLE public.news_event_facts ENABLE ALWAYS TRIGGER lab_u;
ALTER TABLE public.news_event_facts ENABLE ALWAYS TRIGGER lab_t;

-- fixture roles and ACL. Real production ownership/privileges need separate exact review.
ALTER SCHEMA lab OWNER TO projection_owner;
ALTER TABLE lab.state OWNER TO projection_owner;
ALTER TABLE lab.refs OWNER TO projection_owner;
ALTER FUNCTION lab.decode(text) OWNER TO projection_owner;
ALTER FUNCTION lab.batch(jsonb) OWNER TO projection_owner;
ALTER FUNCTION lab.maintain() OWNER TO projection_owner;
ALTER FUNCTION lab.code_digests() OWNER TO projection_owner;
ALTER FUNCTION lab.contract_ok() OWNER TO projection_owner;
ALTER FUNCTION lab.assert_ready() OWNER TO projection_owner;
ALTER FUNCTION lab.invalidate_ddl() OWNER TO projection_owner;
REVOKE ALL ON SCHEMA lab FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA lab FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA lab FROM PUBLIC;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.news_event_facts TO source_writer;
GRANT USAGE ON SCHEMA lab TO archive_reader;
GRANT SELECT ON lab.refs TO archive_reader;
GRANT EXECUTE ON FUNCTION lab.assert_ready() TO archive_reader;

GRANT USAGE ON SCHEMA lab TO archive_fixture_owner;
GRANT SELECT ON lab.refs TO archive_fixture_owner;
GRANT EXECUTE ON FUNCTION lab.assert_ready() TO archive_fixture_owner;
CREATE EVENT TRIGGER lab_projection_ddl_guard ON ddl_command_end EXECUTE FUNCTION lab.invalidate_ddl();
ALTER EVENT TRIGGER lab_projection_ddl_guard ENABLE ALWAYS;
UPDATE lab.state SET expected_digests=lab.code_digests(),
 expected_trigger_oids=(SELECT array_agg(t.oid ORDER BY t.tgname) FROM pg_catalog.pg_trigger t WHERE t.tgrelid='public.news_event_facts'::regclass AND t.tgfoid='lab.maintain()'::regprocedure),
 expected_event_oid=(SELECT oid FROM pg_catalog.pg_event_trigger WHERE evtname='lab_projection_ddl_guard'),ready=true WHERE singleton;
SELECT lab.assert_ready();


