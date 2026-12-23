-- Review candidate only. Install via a CLI-generated migration only after accepted.
-- The explicit, read-only shard is selected once; no writes, new index, or
-- changes to default selection, verification, backup or retirement.
CREATE OR REPLACE FUNCTION public.snapshot_direct_cold_feed_shard(p_shard integer,p_limit integer)
RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $fn$
DECLARE ids text[]; payload text;
BEGIN
 IF p_shard IS NULL OR p_shard NOT BETWEEN 0 AND 31 OR p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 THEN
   RAISE EXCEPTION 'Invalid direct feed shard or limit';
 END IF;
 PERFORM private.direct_cold_check_fk_contract();
 WITH candidates AS MATERIALIZED (
   SELECT t.id, t.created_at, t.link FROM public.texas_news_feed t
   WHERE t.id % 32 = p_shard
    AND t.created_at < now() - interval '21 days' AND t.pub_date < now() - interval '21 days'
    AND t.internal_slug IS NULL AND t.texasdefined_slug IS NULL
  ), distinct_arrays AS MATERIALIZED (
   -- 94k fact rows repeat ~6k exact source arrays; deduplicate arrays
   -- before expanding. Set semantics and every protected ID remain identical.
   SELECT DISTINCT source_feed_item_ids FROM public.news_event_facts
  ), protected_soft AS MATERIALIZED (
   SELECT DISTINCT v.id_text::bigint id FROM distinct_arrays f
    CROSS JOIN LATERAL pg_catalog.jsonb_array_elements_text(f.source_feed_item_ids) v(id_text)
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
 payload:=private.direct_cold_payload('feed',ids)::text;
 IF octet_length(payload)>4000000 THEN RAISE EXCEPTION 'Direct snapshot exceeds bounded payload limit'; END IF;
 RETURN payload;
END
$fn$;
REVOKE ALL ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer) TO service_role;
