-- #2762: bounded adaptive no-index archive selector.
-- No source write, index, trigger, persistent state, grant, schedule or retirement changes.
-- Execute only under the separately reviewed protected procedure while retirement remains disabled.
DO $migration$
DECLARE
  r record; p pg_catalog.pg_proc%ROWTYPE;
  owner_oid oid; service_oid oid; anon_oid oid; auth_oid oid;
  actual_acl oid[]; expected_acl oid[];
  function_oids oid[] := ARRAY[]::oid[];
  mutable_oids oid[] := ARRAY[]::oid[];
  before_functions jsonb; after_functions jsonb;
  before_source jsonb; after_source jsonb;
  before_roles jsonb; after_roles jsonb;
BEGIN
  PERFORM pg_catalog.set_config('search_path','pg_catalog',true);
  PERFORM pg_catalog.set_config('lock_timeout','3s',true);
  IF pg_catalog.current_setting('server_version_num')::integer <> 170006 THEN
    RAISE EXCEPTION 'Archive migration requires reviewed PostgreSQL 17.6' USING ERRCODE='55000';
  END IF;
  SELECT oid INTO owner_oid FROM pg_catalog.pg_roles
    WHERE rolname=current_user AND NOT rolsuper AND rolbypassrls AND rolcreaterole;
  SELECT oid INTO service_oid FROM pg_catalog.pg_roles WHERE rolname='service_role' AND NOT rolsuper AND rolbypassrls;
  SELECT oid INTO anon_oid FROM pg_catalog.pg_roles WHERE rolname='anon' AND NOT rolsuper AND NOT rolbypassrls;
  SELECT oid INTO auth_oid FROM pg_catalog.pg_roles WHERE rolname='authenticated' AND NOT rolsuper AND NOT rolbypassrls;
  IF owner_oid IS NULL OR service_oid IS NULL OR anon_oid IS NULL OR auth_oid IS NULL THEN
    RAISE EXCEPTION 'Archive migration role preimage mismatch' USING ERRCODE='55000';
  END IF;
  IF NOT pg_catalog.pg_try_advisory_xact_lock(61012026,21) OR NOT pg_catalog.pg_try_advisory_xact_lock(61012026,22) THEN
    RAISE EXCEPTION 'Cold maintenance already running' USING ERRCODE='55000';
  END IF;
  SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(q) ORDER BY q.oid) INTO before_roles
    FROM (SELECT oid,rolname,rolsuper,rolinherit,rolcreaterole,rolcanlogin,rolbypassrls FROM pg_catalog.pg_roles WHERE oid IN(owner_oid,service_oid,anon_oid,auth_oid)) q;
  FOR r IN SELECT * FROM (VALUES
   ('private.direct_cold_ids(text,integer,text[])','9021962a39a5c25fb331e1a98b5aa88d','s',false,'search_path=""','owner'),
   ('public.snapshot_direct_cold_feed_shard(integer,integer)','85e24fbefc83fa175b388a3c265052d2','s',true,'search_path=""','service'),
   ('private.direct_cold_payload(text,text[])','3a35809b0849d5fb6c0c965b7e043ac6','s',false,'search_path=""','owner'),
   ('private.direct_cold_check_fk_contract()','5b38859b448e967d763e67afa9687ac1','s',false,'search_path=""','owner'),
   ('public.snapshot_direct_cold_records(text,integer)','08782f7d83cf54a3a60d5d6ce8feac29','s',true,'search_path=""','service'),
   ('public.verify_direct_cold_retirement(text,text,text,text,boolean)','87fdefbf274ce69772b0506d121fa0ca','v',true,'search_path=""','service'),
   ('private.throttle_unchanged_news_event_fact_refresh()','62a8e63c9b43d6eefe00cec1ba657ad2','v',false,'search_path=pg_catalog','owner'),
   ('public.news_event_fact_set_updated_at()','301a884953d37769916294bb60562e05','v',false,'search_path=public','writer')
  ) AS e(signature,body_md5,volatility,definer,config,acl_kind)
  LOOP
    SELECT * INTO p FROM pg_catalog.pg_proc WHERE oid=pg_catalog.to_regprocedure(r.signature);
    IF NOT FOUND OR p.proowner IS DISTINCT FROM owner_oid OR pg_catalog.md5(p.prosrc) IS DISTINCT FROM r.body_md5
       OR p.provolatile::text IS DISTINCT FROM r.volatility OR p.prosecdef IS DISTINCT FROM r.definer
       OR p.proconfig IS DISTINCT FROM ARRAY[r.config]::text[] OR p.proacl IS NULL
       OR EXISTS(SELECT 1 FROM pg_catalog.aclexplode(p.proacl) a WHERE a.grantor<>owner_oid OR a.is_grantable OR a.privilege_type<>'EXECUTE') THEN
      RAISE EXCEPTION 'Archive function preimage mismatch: %',r.signature USING ERRCODE='55000';
    END IF;
    SELECT pg_catalog.array_agg(a.grantee ORDER BY a.grantee) INTO actual_acl FROM pg_catalog.aclexplode(p.proacl) a;
    SELECT pg_catalog.array_agg(x ORDER BY x) INTO expected_acl FROM pg_catalog.unnest(
      CASE r.acl_kind WHEN 'owner' THEN ARRAY[owner_oid] WHEN 'service' THEN ARRAY[owner_oid,service_oid]
      ELSE ARRAY[0::oid,owner_oid,service_oid,anon_oid,auth_oid] END
    ) x;
    IF actual_acl IS DISTINCT FROM expected_acl THEN
      RAISE EXCEPTION 'Archive function ACL preimage mismatch: %',r.signature USING ERRCODE='55000';
    END IF;
    function_oids:=pg_catalog.array_append(function_oids,p.oid);
    IF r.signature IN ('private.direct_cold_ids(text,integer,text[])','public.snapshot_direct_cold_feed_shard(integer,integer)') THEN
      mutable_oids:=pg_catalog.array_append(mutable_oids,p.oid);
    END IF;
  END LOOP;
  SELECT pg_catalog.jsonb_agg(CASE WHEN pr.oid=ANY(mutable_oids) THEN pg_catalog.to_jsonb(pr)-'prosrc' ELSE pg_catalog.to_jsonb(pr) END ORDER BY pr.oid)
    INTO before_functions FROM pg_catalog.pg_proc pr WHERE pr.oid=ANY(function_oids);
  IF NOT EXISTS(SELECT 1 FROM pg_catalog.pg_class c
    WHERE c.oid='public.news_event_facts'::regclass AND c.relowner=owner_oid
      AND c.relrowsecurity AND NOT c.relforcerowsecurity AND c.reloptions IS NULL
      AND c.relkind='r' AND c.relacl IS NOT NULL
      AND (SELECT count(*) FROM pg_catalog.aclexplode(c.relacl))=16
      AND NOT EXISTS(SELECT 1 FROM pg_catalog.aclexplode(c.relacl) a
        WHERE a.grantor<>owner_oid OR a.is_grantable OR a.grantee NOT IN(owner_oid,service_oid)
          OR a.privilege_type NOT IN('INSERT','SELECT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'))
      AND NOT EXISTS(SELECT 1 FROM pg_catalog.unnest(ARRAY[owner_oid,service_oid]) u
        CROSS JOIN pg_catalog.unnest(ARRAY['INSERT','SELECT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) v
        WHERE NOT EXISTS(SELECT 1 FROM pg_catalog.aclexplode(c.relacl) a WHERE a.grantee=u AND a.privilege_type=v)))
    OR pg_catalog.has_table_privilege(anon_oid,'public.news_event_facts','INSERT,UPDATE,DELETE,TRUNCATE')
    OR pg_catalog.has_table_privilege(auth_oid,'public.news_event_facts','INSERT,UPDATE,DELETE,TRUNCATE') THEN
    RAISE EXCEPTION 'Archive source table owner/ACL/RLS preimage mismatch' USING ERRCODE='55000';
  END IF;
  IF (SELECT count(*) FROM pg_catalog.pg_trigger t WHERE t.tgrelid='public.news_event_facts'::regclass AND NOT t.tgisinternal)<>2
    OR NOT EXISTS(SELECT 1 FROM pg_catalog.pg_trigger t WHERE t.tgrelid='public.news_event_facts'::regclass
       AND NOT t.tgisinternal AND t.tgname='aaa_skip_noop_news_event_facts' AND t.tgtype=19 AND t.tgenabled='O'
       AND t.tgfoid='private.throttle_unchanged_news_event_fact_refresh()'::regprocedure AND t.tgnargs=0 AND t.tgqual IS NULL AND t.tgoldtable IS NULL AND t.tgnewtable IS NULL)
    OR NOT EXISTS(SELECT 1 FROM pg_catalog.pg_trigger t WHERE t.tgrelid='public.news_event_facts'::regclass
       AND NOT t.tgisinternal AND t.tgname='trg_news_event_facts_updated_at' AND t.tgtype=19 AND t.tgenabled='O'
       AND t.tgfoid='public.news_event_fact_set_updated_at()'::regprocedure AND t.tgnargs=0 AND t.tgqual IS NULL AND t.tgoldtable IS NULL AND t.tgnewtable IS NULL) THEN
    RAISE EXCEPTION 'Archive source trigger preimage mismatch' USING ERRCODE='55000';
  END IF;
  SELECT pg_catalog.jsonb_build_object('table',pg_catalog.to_jsonb(q),'triggers',
    (SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.oid) FROM pg_catalog.pg_trigger t WHERE t.tgrelid=q.oid),
    'indexes',(SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(i) ORDER BY i.indexrelid) FROM pg_catalog.pg_index i WHERE i.indrelid=q.oid))
   INTO before_source FROM (SELECT oid,relname,relnamespace,relowner,relam,relkind,relnatts,relrowsecurity,relforcerowsecurity,relacl,reloptions FROM pg_catalog.pg_class WHERE oid='public.news_event_facts'::regclass) q;
  EXECUTE $adaptive_ddl$
CREATE OR REPLACE FUNCTION private.direct_cold_ids(p_kind text, p_limit integer, p_ids text[] DEFAULT NULL)
RETURNS text[] LANGUAGE plpgsql STABLE SET search_path TO '' AS $fn$
DECLARE v_ids text[]; v_memo boolean; v_candidate_count bigint;
BEGIN
 IF p_kind = 'feed' THEN
  IF p_limit NOT BETWEEN 1 AND 50 OR p_limit IS NULL THEN RAISE EXCEPTION 'Invalid direct feed limit'; END IF;
  -- Narrow index-only shard scan and exact primary-key row lookup before
  -- evaluating every unchanged publication and soft-reference safeguard.
 -- Only a performance hint: unknown, stale or high-cardinality source statistics
 -- use the byte-identical corrected selector below. No membership proof is cached.
 SELECT COALESCE((
   SELECT (pg_catalog.current_setting('enable_memoize') = 'on'
     AND c.reltuples >= 10000
     AND s.n_distinct <> 0
     AND CASE WHEN s.n_distinct > 0 THEN s.n_distinct <= c.reltuples * 0.15
              ELSE s.n_distinct >= -0.15 END
     AND st.n_mod_since_analyze <= greatest(100, pg_catalog.ceil(c.reltuples * 0.05))
     AND (st.last_analyze IS NOT NULL OR st.last_autoanalyze IS NOT NULL))
    FROM pg_catalog.pg_stats s
    JOIN pg_catalog.pg_class c ON c.oid='public.news_event_facts'::regclass
    JOIN pg_catalog.pg_stat_all_tables st ON st.relid=c.oid
    WHERE s.schemaname='public' AND s.tablename='news_event_facts'
      AND s.attname='source_feed_item_ids' AND NOT s.inherited
  ),false) INTO v_memo;
 IF v_memo THEN
   WITH shard_ids AS MATERIALIZED (
   SELECT id FROM public.texas_news_feed
   WHERE p_ids IS NULL AND id % 32 = pg_catalog.floor(pg_catalog.date_part('epoch',now())/7200)::bigint % 32
   UNION ALL SELECT unnest(p_ids::bigint[]) WHERE p_ids IS NOT NULL
  ), candidates AS MATERIALIZED (
   SELECT f.id,f.created_at,f.link FROM shard_ids s
   CROSS JOIN LATERAL (SELECT t.id,t.created_at,t.link FROM public.texas_news_feed t
      WHERE t.id=s.id AND t.created_at<now()-interval '21 days' AND t.pub_date<now()-interval '21 days'
      AND t.internal_slug IS NULL AND t.texasdefined_slug IS NULL LIMIT 1) f
  )
   SELECT count(*) INTO v_candidate_count FROM (SELECT id FROM candidates LIMIT 65) bounded;
 END IF;
 IF v_memo AND v_candidate_count <= 64 THEN
  WITH shard_ids AS MATERIALIZED (
   SELECT id FROM public.texas_news_feed
   WHERE p_ids IS NULL AND id % 32 = pg_catalog.floor(pg_catalog.date_part('epoch',now())/7200)::bigint % 32
   UNION ALL SELECT unnest(p_ids::bigint[]) WHERE p_ids IS NOT NULL
  ), candidates AS MATERIALIZED (
   SELECT f.id,f.created_at,f.link FROM shard_ids s
   CROSS JOIN LATERAL (SELECT t.id,t.created_at,t.link FROM public.texas_news_feed t
      WHERE t.id=s.id AND t.created_at<now()-interval '21 days' AND t.pub_date<now()-interval '21 days'
      AND t.internal_slug IS NULL AND t.texasdefined_slug IS NULL LIMIT 1) f
  ), candidate_keys AS MATERIALIZED (
   SELECT coalesce(array_agg(id),ARRAY[]::bigint[]) AS ids FROM candidates
  ), protected_soft AS MATERIALIZED (
   SELECT DISTINCT v.id FROM public.news_event_facts f
    CROSS JOIN LATERAL (
     SELECT CASE WHEN t.id_text ~ '^[0-9]+$' THEN t.id_text::bigint END AS id
     FROM pg_catalog.jsonb_array_elements_text(f.source_feed_item_ids) t(id_text)
     WHERE CASE WHEN t.id_text ~ '^[0-9]+$' THEN t.id_text::bigint END = ANY((SELECT ck.ids FROM candidate_keys ck)::bigint[])
     OFFSET 0
    ) v
   UNION SELECT pg_catalog.unnest(feed_item_ids)::bigint FROM public.news_event_reconciliation_holds
  )
  SELECT coalesce(array_agg(s.id::text ORDER BY s.id), ARRAY[]::text[]) INTO v_ids FROM (
   SELECT f.id FROM candidates f
   WHERE TRUE
    AND NOT EXISTS(SELECT 1 FROM protected_soft p WHERE p.id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.daily_articles d WHERE d.source_url=f.link)
    AND NOT EXISTS(SELECT 1 FROM public.texasdefined_articles d WHERE d.source_feed_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_story_cluster_items d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_event_cluster_sources d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_event_article_updates d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_cache d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_failures d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_usage d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_manual_bypass d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.flyover_aug10_reconciliation d WHERE d.feed_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_feed_normalization n WHERE n.duplicate_of_feed_item_id=f.id AND n.feed_item_id<>f.id)
   ORDER BY f.created_at,f.id LIMIT p_limit
  ) s;
 ELSE
  WITH shard_ids AS MATERIALIZED (
   SELECT id FROM public.texas_news_feed
   WHERE p_ids IS NULL AND id % 32 = pg_catalog.floor(pg_catalog.date_part('epoch',now())/7200)::bigint % 32
   UNION ALL SELECT unnest(p_ids::bigint[]) WHERE p_ids IS NOT NULL
  ), candidates AS MATERIALIZED (
   SELECT f.id,f.created_at,f.link FROM shard_ids s
   CROSS JOIN LATERAL (SELECT t.id,t.created_at,t.link FROM public.texas_news_feed t
      WHERE t.id=s.id AND t.created_at<now()-interval '21 days' AND t.pub_date<now()-interval '21 days'
      AND t.internal_slug IS NULL AND t.texasdefined_slug IS NULL LIMIT 1) f
  ), distinct_arrays AS MATERIALIZED (
   -- 94k fact rows repeat ~6k exact source arrays; deduplicate arrays
   -- before expanding. Set semantics and every protected ID remain identical.
   SELECT DISTINCT source_feed_item_ids::text COLLATE "C" AS source_feed_item_ids FROM public.news_event_facts
  ), protected_soft AS MATERIALIZED (
   SELECT DISTINCT v.id_text::bigint id FROM distinct_arrays f
    CROSS JOIN LATERAL pg_catalog.jsonb_array_elements_text(f.source_feed_item_ids::jsonb) v(id_text)
    WHERE v.id_text ~ '^[0-9]+$'
   UNION SELECT pg_catalog.unnest(feed_item_ids)::bigint FROM public.news_event_reconciliation_holds
  )
  SELECT coalesce(array_agg(s.id::text ORDER BY s.id), ARRAY[]::text[]) INTO v_ids FROM (
   SELECT f.id FROM candidates f
   WHERE TRUE
    AND NOT EXISTS(SELECT 1 FROM protected_soft p WHERE p.id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.daily_articles d WHERE d.source_url=f.link)
    AND NOT EXISTS(SELECT 1 FROM public.texasdefined_articles d WHERE d.source_feed_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_story_cluster_items d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_event_cluster_sources d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_event_article_updates d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_cache d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_failures d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_usage d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_manual_bypass d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.flyover_aug10_reconciliation d WHERE d.feed_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_feed_normalization n WHERE n.duplicate_of_feed_item_id=f.id AND n.feed_item_id<>f.id)
   ORDER BY f.created_at,f.id LIMIT p_limit
  ) s;
 END IF;
 ELSIF p_kind='newsroom' THEN
  IF p_limit NOT BETWEEN 1 AND 65 OR p_limit IS NULL THEN RAISE EXCEPTION 'Invalid direct newsroom limit'; END IF;
  SELECT coalesce(array_agg(s.id::text ORDER BY s.id), ARRAY[]::text[]) INTO v_ids FROM (
   SELECT c.id FROM public.news_story_clusters c
   WHERE c.status='READY' AND c.published_article_id IS NULL AND c.published_at IS NULL
    AND c.first_seen_at<now()-interval '30 days' AND c.last_seen_at<now()-interval '14 days'
    AND (p_ids IS NULL OR c.id=ANY(p_ids::uuid[]))
    AND NOT EXISTS(SELECT 1 FROM public.newsroom_generation_drafts d WHERE d.cluster_id=c.id)
    AND NOT EXISTS(SELECT 1 FROM public.newsroom_generation_drafts d JOIN public.news_publish_candidates p ON p.id=d.candidate_id WHERE p.cluster_id=c.id)
    AND EXISTS(SELECT 1 FROM public.news_publish_candidates p WHERE p.cluster_id=c.id AND p.status='PENDING' AND p.published_at IS NULL)
    AND NOT EXISTS(SELECT 1 FROM public.news_publish_candidates p WHERE p.cluster_id=c.id AND (p.status IS DISTINCT FROM 'PENDING' OR p.published_at IS NOT NULL))
   ORDER BY c.first_seen_at,c.id LIMIT p_limit
  ) s;
 ELSE RAISE EXCEPTION 'Unapproved archive kind'; END IF;
 RETURN v_ids;
END
$fn$;
$adaptive_ddl$;
  EXECUTE $adaptive_snapshot_ddl$
CREATE OR REPLACE FUNCTION public.snapshot_direct_cold_feed_shard(p_shard integer,p_limit integer)
RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $fn$
DECLARE ids text[]; payload text; v_memo boolean; v_candidate_count bigint;
BEGIN
 IF p_shard IS NULL OR p_shard NOT BETWEEN 0 AND 31 OR p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 THEN
   RAISE EXCEPTION 'Invalid direct feed shard or limit';
 END IF;
 PERFORM private.direct_cold_check_fk_contract();
 -- Only a performance hint: unknown, stale or high-cardinality source statistics
 -- use the byte-identical corrected selector below. No membership proof is cached.
 SELECT COALESCE((
   SELECT (pg_catalog.current_setting('enable_memoize') = 'on'
     AND c.reltuples >= 10000
     AND s.n_distinct <> 0
     AND CASE WHEN s.n_distinct > 0 THEN s.n_distinct <= c.reltuples * 0.15
              ELSE s.n_distinct >= -0.15 END
     AND st.n_mod_since_analyze <= greatest(100, pg_catalog.ceil(c.reltuples * 0.05))
     AND (st.last_analyze IS NOT NULL OR st.last_autoanalyze IS NOT NULL))
    FROM pg_catalog.pg_stats s
    JOIN pg_catalog.pg_class c ON c.oid='public.news_event_facts'::regclass
    JOIN pg_catalog.pg_stat_all_tables st ON st.relid=c.oid
    WHERE s.schemaname='public' AND s.tablename='news_event_facts'
      AND s.attname='source_feed_item_ids' AND NOT s.inherited
  ),false) INTO v_memo;
 IF v_memo THEN
  WITH candidates AS MATERIALIZED (
   SELECT t.id, t.created_at, t.link FROM public.texas_news_feed t
   WHERE t.id % 32 = p_shard
    AND t.created_at < now() - interval '21 days' AND t.pub_date < now() - interval '21 days'
    AND t.internal_slug IS NULL AND t.texasdefined_slug IS NULL
  )
   SELECT count(*) INTO v_candidate_count FROM (SELECT id FROM candidates LIMIT 65) bounded;
 END IF;
 IF v_memo AND v_candidate_count <= 64 THEN
 WITH candidates AS MATERIALIZED (
   SELECT t.id, t.created_at, t.link FROM public.texas_news_feed t
   WHERE t.id % 32 = p_shard
    AND t.created_at < now() - interval '21 days' AND t.pub_date < now() - interval '21 days'
    AND t.internal_slug IS NULL AND t.texasdefined_slug IS NULL
  ), candidate_keys AS MATERIALIZED (
   SELECT coalesce(array_agg(id),ARRAY[]::bigint[]) AS ids FROM candidates
  ), protected_soft AS MATERIALIZED (
   SELECT DISTINCT v.id FROM public.news_event_facts f
    CROSS JOIN LATERAL (
     SELECT CASE WHEN t.id_text ~ '^[0-9]+$' THEN t.id_text::bigint END AS id
     FROM pg_catalog.jsonb_array_elements_text(f.source_feed_item_ids) t(id_text)
     WHERE CASE WHEN t.id_text ~ '^[0-9]+$' THEN t.id_text::bigint END = ANY((SELECT ck.ids FROM candidate_keys ck)::bigint[])
     OFFSET 0
    ) v
   UNION SELECT pg_catalog.unnest(feed_item_ids)::bigint FROM public.news_event_reconciliation_holds
  )
 SELECT coalesce(array_agg(selected.id::text ORDER BY selected.id), ARRAY[]::text[])
 INTO ids
 FROM (
   SELECT f.id FROM candidates f
   WHERE NOT EXISTS(SELECT 1 FROM protected_soft p WHERE p.id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.daily_articles d WHERE d.source_url=f.link)
    AND NOT EXISTS(SELECT 1 FROM public.texasdefined_articles d WHERE d.source_feed_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_story_cluster_items d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_event_cluster_sources d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_event_article_updates d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_cache d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_failures d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_usage d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_manual_bypass d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.flyover_aug10_reconciliation d WHERE d.feed_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_feed_normalization n WHERE n.duplicate_of_feed_item_id=f.id AND n.feed_item_id<>f.id)
   ORDER BY f.created_at, f.id
   LIMIT p_limit
 ) selected;
 ELSE
 WITH candidates AS MATERIALIZED (
   SELECT t.id, t.created_at, t.link FROM public.texas_news_feed t
   WHERE t.id % 32 = p_shard
    AND t.created_at < now() - interval '21 days' AND t.pub_date < now() - interval '21 days'
    AND t.internal_slug IS NULL AND t.texasdefined_slug IS NULL
  ), distinct_arrays AS MATERIALIZED (
   -- 94k fact rows repeat ~6k exact source arrays; deduplicate arrays
   -- before expanding. Set semantics and every protected ID remain identical.
   SELECT DISTINCT source_feed_item_ids::text COLLATE "C" AS source_feed_item_ids FROM public.news_event_facts
  ), protected_soft AS MATERIALIZED (
   SELECT DISTINCT v.id_text::bigint id FROM distinct_arrays f
    CROSS JOIN LATERAL pg_catalog.jsonb_array_elements_text(f.source_feed_item_ids::jsonb) v(id_text)
    WHERE v.id_text ~ '^[0-9]+$'
   UNION SELECT pg_catalog.unnest(feed_item_ids)::bigint FROM public.news_event_reconciliation_holds
  )
 SELECT coalesce(array_agg(selected.id::text ORDER BY selected.id), ARRAY[]::text[])
 INTO ids
 FROM (
   SELECT f.id FROM candidates f
   WHERE NOT EXISTS(SELECT 1 FROM protected_soft p WHERE p.id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.daily_articles d WHERE d.source_url=f.link)
    AND NOT EXISTS(SELECT 1 FROM public.texasdefined_articles d WHERE d.source_feed_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_story_cluster_items d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_event_cluster_sources d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_event_article_updates d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_cache d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_failures d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_usage d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.ai_rewrite_manual_bypass d WHERE d.feed_item_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.flyover_aug10_reconciliation d WHERE d.feed_id=f.id)
    AND NOT EXISTS(SELECT 1 FROM public.news_feed_normalization n WHERE n.duplicate_of_feed_item_id=f.id AND n.feed_item_id<>f.id)
   ORDER BY f.created_at, f.id
   LIMIT p_limit
 ) selected;
 END IF;
 payload:=private.direct_cold_payload('feed',ids)::text;
 IF octet_length(payload)>4000000 THEN RAISE EXCEPTION 'Direct snapshot exceeds bounded payload limit'; END IF;
 RETURN payload;
END
$fn$;
$adaptive_snapshot_ddl$;
  FOR r IN SELECT * FROM (VALUES
   ('private.direct_cold_ids(text,integer,text[])','7436c8361fb1f441aeec1cefffc76073','s',false,'search_path=""','owner'),
   ('public.snapshot_direct_cold_feed_shard(integer,integer)','3bfcc2212bcff13c0d570958581cfcbc','s',true,'search_path=""','service'),
   ('private.direct_cold_payload(text,text[])','3a35809b0849d5fb6c0c965b7e043ac6','s',false,'search_path=""','owner'),
   ('private.direct_cold_check_fk_contract()','5b38859b448e967d763e67afa9687ac1','s',false,'search_path=""','owner'),
   ('public.snapshot_direct_cold_records(text,integer)','08782f7d83cf54a3a60d5d6ce8feac29','s',true,'search_path=""','service'),
   ('public.verify_direct_cold_retirement(text,text,text,text,boolean)','87fdefbf274ce69772b0506d121fa0ca','v',true,'search_path=""','service'),
   ('private.throttle_unchanged_news_event_fact_refresh()','62a8e63c9b43d6eefe00cec1ba657ad2','v',false,'search_path=pg_catalog','owner'),
   ('public.news_event_fact_set_updated_at()','301a884953d37769916294bb60562e05','v',false,'search_path=public','writer')
  ) AS e(signature,body_md5,volatility,definer,config,acl_kind)
  LOOP
    SELECT * INTO p FROM pg_catalog.pg_proc WHERE oid=pg_catalog.to_regprocedure(r.signature);
    IF NOT FOUND OR p.oid<>ALL(function_oids) OR pg_catalog.md5(p.prosrc) IS DISTINCT FROM r.body_md5 THEN
      RAISE EXCEPTION 'Archive function postimage mismatch: %',r.signature USING ERRCODE='55000';
    END IF;
  END LOOP;
  SELECT pg_catalog.jsonb_agg(CASE WHEN pr.oid=ANY(mutable_oids) THEN pg_catalog.to_jsonb(pr)-'prosrc' ELSE pg_catalog.to_jsonb(pr) END ORDER BY pr.oid)
    INTO after_functions FROM pg_catalog.pg_proc pr WHERE pr.oid=ANY(function_oids);
  SELECT pg_catalog.jsonb_build_object('table',pg_catalog.to_jsonb(q),'triggers',
    (SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) ORDER BY t.oid) FROM pg_catalog.pg_trigger t WHERE t.tgrelid=q.oid),
    'indexes',(SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(i) ORDER BY i.indexrelid) FROM pg_catalog.pg_index i WHERE i.indrelid=q.oid))
   INTO after_source FROM (SELECT oid,relname,relnamespace,relowner,relam,relkind,relnatts,relrowsecurity,relforcerowsecurity,relacl,reloptions FROM pg_catalog.pg_class WHERE oid='public.news_event_facts'::regclass) q;
  SELECT pg_catalog.jsonb_agg(pg_catalog.to_jsonb(q) ORDER BY q.oid) INTO after_roles
    FROM (SELECT oid,rolname,rolsuper,rolinherit,rolcreaterole,rolcanlogin,rolbypassrls FROM pg_catalog.pg_roles WHERE oid IN(owner_oid,service_oid,anon_oid,auth_oid)) q;
  IF after_functions IS DISTINCT FROM before_functions OR after_source IS DISTINCT FROM before_source OR after_roles IS DISTINCT FROM before_roles THEN
    RAISE EXCEPTION 'Archive migration changed protected metadata, roles or source table/index/trigger state' USING ERRCODE='55000';
  END IF;
END
$migration$;
