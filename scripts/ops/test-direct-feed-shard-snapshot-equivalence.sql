\set ON_ERROR_STOP on
-- Run only on a newly made disposable local cluster/database named
-- direct_feed_snapshot_fixture, using psql through its local Unix socket.
-- It creates synthetic rows/roles and rolls back, never connects to Supabase.
BEGIN;
DO $fixture$
BEGIN
 IF current_database() <> 'direct_feed_snapshot_fixture' OR inet_server_addr() IS NOT NULL
 THEN RAISE EXCEPTION 'Refusing to run this fixture outside its disposable local database'; END IF;
END
$fixture$;

CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN;
CREATE SCHEMA private;
CREATE TABLE public.texas_news_feed (
 id bigint PRIMARY KEY, created_at timestamptz, pub_date timestamptz,
 internal_slug text, texasdefined_slug text, link text, detail text
);
CREATE INDEX ON public.texas_news_feed(created_at DESC,id DESC);
CREATE TABLE public.news_feed_normalization (feed_item_id bigint PRIMARY KEY, duplicate_of_feed_item_id bigint);
CREATE TABLE public.newsroom_source_page_fetch_state (feed_item_id bigint PRIMARY KEY, fixture_value text);
CREATE TABLE public.news_event_facts (source_feed_item_ids jsonb NOT NULL);
CREATE TABLE public.news_event_reconciliation_holds (feed_item_ids bigint[]);
CREATE TABLE public.daily_articles (source_url text);
CREATE TABLE public.texasdefined_articles (source_feed_id bigint);
CREATE TABLE public.news_story_cluster_items (feed_item_id bigint);
CREATE TABLE public.news_event_cluster_sources (feed_item_id bigint);
CREATE TABLE public.news_event_article_updates (feed_item_id bigint);
CREATE TABLE public.ai_rewrite_cache (feed_item_id bigint);
CREATE TABLE public.ai_rewrite_failures (feed_item_id bigint);
CREATE TABLE public.ai_rewrite_usage (feed_item_id bigint);
CREATE TABLE public.ai_rewrite_manual_bypass (feed_item_id bigint);
CREATE TABLE public.flyover_aug10_reconciliation (feed_id bigint);

\ir ../../supabase/migrations/20261126143056_add_direct_private_cold_archive_without_staging.sql
\ir ../../supabase/migrations/20261126180809_deduplicate_feed_provenance_arrays_before_expansion.sql
\ir ../../supabase/migrations/20261126175110_add_bounded_explicit_feed_shard_snapshot.sql

-- Lightweight invocation sentinel instead of duplicating the real foreign
-- keys. This fixture verifies both snapshots still execute the FK guard.
CREATE OR REPLACE FUNCTION private.direct_cold_check_fk_contract()
RETURNS void LANGUAGE plpgsql STABLE SET search_path TO '' AS $fn$
BEGIN
 IF pg_catalog.current_setting('direct_fixture.reject_fk', true) = 'true'
 THEN RAISE EXCEPTION 'fixture FK sentinel'; END IF;
END
$fn$;

ALTER FUNCTION public.snapshot_direct_cold_feed_shard(integer,integer)
 RENAME TO fixture_baseline_snapshot_direct_cold_feed_shard;
\ir candidates/optimize-direct-cold-feed-shard-snapshot.sql

INSERT INTO public.texas_news_feed
SELECT n*32+s,
 now() - make_interval(days=>CASE WHEN n BETWEEN 1 AND 18 THEN 80 WHEN n IN (25,26) THEN 68 ELSE 28+n%4 END),
 now() - interval '22 days',NULL,NULL,'https://fixture.invalid/'||(n*32+s), 'bounded body'
FROM generate_series(0,31) s CROSS JOIN generate_series(1,80) n;

-- Strict 21-day boundaries; each slug column rejects even an empty string.
UPDATE public.texas_news_feed SET created_at=now()-interval '21 days' WHERE id/32=1;
UPDATE public.texas_news_feed SET pub_date=now()-interval '21 days' WHERE id/32=2;
UPDATE public.texas_news_feed SET internal_slug='' WHERE id/32=3;
UPDATE public.texas_news_feed SET texasdefined_slug='public' WHERE id/32=4;
-- Every exact hard protection is represented on every shard.
INSERT INTO public.daily_articles SELECT link FROM public.texas_news_feed WHERE id/32=5;
INSERT INTO public.texasdefined_articles SELECT id FROM public.texas_news_feed WHERE id/32=6;
INSERT INTO public.news_story_cluster_items SELECT id FROM public.texas_news_feed WHERE id/32=7;
INSERT INTO public.news_event_cluster_sources SELECT id FROM public.texas_news_feed WHERE id/32=8;
INSERT INTO public.news_event_article_updates SELECT id FROM public.texas_news_feed WHERE id/32=9;
INSERT INTO public.ai_rewrite_cache SELECT id FROM public.texas_news_feed WHERE id/32=10;
INSERT INTO public.ai_rewrite_failures SELECT id FROM public.texas_news_feed WHERE id/32=11;
INSERT INTO public.ai_rewrite_usage SELECT id FROM public.texas_news_feed WHERE id/32=12;
INSERT INTO public.ai_rewrite_manual_bypass SELECT id FROM public.texas_news_feed WHERE id/32=13;
INSERT INTO public.flyover_aug10_reconciliation SELECT id FROM public.texas_news_feed WHERE id/32=14;
INSERT INTO public.news_feed_normalization SELECT id+50*32,id FROM public.texas_news_feed WHERE id/32=15;
INSERT INTO public.news_event_reconciliation_holds SELECT array_agg(id) FROM public.texas_news_feed WHERE id/32=16;
INSERT INTO public.news_event_facts
 SELECT jsonb_build_array(id,'000'||(id+32),null,false,'+1', '-1', ' 1', id+0.5,'not a digit')
 FROM public.texas_news_feed WHERE id/32=17;
INSERT INTO public.news_event_facts SELECT source_feed_item_ids FROM public.news_event_facts;
-- Self-normalization is allowed; give it and its fetch-state children to an
-- early tied parent so the exact full JSON payload comparison covers children.
INSERT INTO public.news_feed_normalization SELECT id,id FROM public.texas_news_feed WHERE id/32=25;
INSERT INTO public.newsroom_source_page_fetch_state SELECT id,'exact child' FROM public.texas_news_feed WHERE id/32=25;

DO $fixture$
DECLARE s integer; n integer; a text; b text; p text[]; mode text;
BEGIN
 FOR s IN 0..31 LOOP
  FOREACH n IN ARRAY ARRAY[1,2,25,50] LOOP
   a:=public.fixture_baseline_snapshot_direct_cold_feed_shard(s,n);
   b:=public.snapshot_direct_cold_feed_shard(s,n);
   IF a IS DISTINCT FROM b THEN RAISE EXCEPTION 'Exact payload differs for shard % limit %',s,n; END IF;
   SELECT array_agg(value ORDER BY ord) INTO p
   FROM jsonb_array_elements_text(b::jsonb->'parent_ids') WITH ORDINALITY q(value,ord);
   IF cardinality(p) IS DISTINCT FROM n OR EXISTS (
     SELECT 1 FROM unnest(p::bigint[]) x WHERE x%32<>s OR x/32 BETWEEN 1 AND 18
   ) THEN RAISE EXCEPTION 'Protection or cardinality failed for shard % limit %',s,n; END IF;
   IF n<=2 AND p IS DISTINCT FROM (CASE n WHEN 1 THEN ARRAY[(25*32+s)::text]
       ELSE ARRAY[(25*32+s)::text,(26*32+s)::text] END) THEN
    RAISE EXCEPTION 'Oldest-first and same-timestamp ID tie-break failed';
   END IF;
  END LOOP;
 END LOOP;
 -- Exact empty result after making only one shard too recent.
 UPDATE public.texas_news_feed SET pub_date=now() WHERE id%32=31;
 a:=public.fixture_baseline_snapshot_direct_cold_feed_shard(31,50);
 b:=public.snapshot_direct_cold_feed_shard(31,50);
 IF a IS DISTINCT FROM b OR jsonb_array_length(b::jsonb->'parent_ids')<>0 THEN
  RAISE EXCEPTION 'Empty shard payload differs';
 END IF;
 -- Bounds, deliberately failing FK check, and byte cap all fail in both entrypoints.
 FOREACH mode IN ARRAY ARRAY['baseline','candidate'] LOOP
  FOREACH n IN ARRAY ARRAY[-1,32] LOOP
   BEGIN
    IF mode='baseline' THEN PERFORM public.fixture_baseline_snapshot_direct_cold_feed_shard(n,1);
    ELSE PERFORM public.snapshot_direct_cold_feed_shard(n,1); END IF;
    RAISE SQLSTATE 'XX000' USING MESSAGE = 'Invalid shard was accepted';
   EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'Invalid direct feed shard or limit' THEN RAISE; END IF;
   END;
  END LOOP;
  FOREACH n IN ARRAY ARRAY[NULL::integer,0,51] LOOP
   BEGIN
    IF mode='baseline' THEN PERFORM public.fixture_baseline_snapshot_direct_cold_feed_shard(0,n);
    ELSE PERFORM public.snapshot_direct_cold_feed_shard(0,n); END IF;
    RAISE SQLSTATE 'XX000' USING MESSAGE = 'Invalid limit was accepted';
   EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'Invalid direct feed shard or limit' THEN RAISE; END IF;
   END;
  END LOOP;
  PERFORM set_config('direct_fixture.reject_fk','true',true);
  BEGIN
   IF mode='baseline' THEN PERFORM public.fixture_baseline_snapshot_direct_cold_feed_shard(0,1);
   ELSE PERFORM public.snapshot_direct_cold_feed_shard(0,1); END IF;
   RAISE SQLSTATE 'XX000' USING MESSAGE = 'FK check was not invoked';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'fixture FK sentinel' THEN RAISE; END IF; END;
  PERFORM set_config('direct_fixture.reject_fk','false',true);
  UPDATE public.texas_news_feed SET detail=repeat('X',4000001) WHERE id=800;
  BEGIN
   IF mode='baseline' THEN PERFORM public.fixture_baseline_snapshot_direct_cold_feed_shard(0,1);
   ELSE PERFORM public.snapshot_direct_cold_feed_shard(0,1); END IF;
   RAISE SQLSTATE 'XX000' USING MESSAGE = 'Payload size guard was bypassed';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'Direct snapshot exceeds bounded payload limit' THEN RAISE; END IF; END;
  UPDATE public.texas_news_feed SET detail='bounded body' WHERE id=800;
  BEGIN
   INSERT INTO public.news_event_facts VALUES ('["9223372036854775808"]');
   IF mode='baseline' THEN PERFORM public.fixture_baseline_snapshot_direct_cold_feed_shard(0,50);
   ELSE PERFORM public.snapshot_direct_cold_feed_shard(0,50); END IF;
   RAISE SQLSTATE 'XX000' USING MESSAGE = 'Out-of-range protected reference was silently ignored';
  EXCEPTION WHEN numeric_value_out_of_range THEN NULL; END;
  BEGIN
   INSERT INTO public.news_event_facts VALUES ('{"bad": "shape"}');
   IF mode='baseline' THEN PERFORM public.fixture_baseline_snapshot_direct_cold_feed_shard(0,50);
   ELSE PERFORM public.snapshot_direct_cold_feed_shard(0,50); END IF;
   RAISE SQLSTATE 'XX000' USING MESSAGE = 'Malformed protected source array was silently ignored';
  EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 END LOOP;
END
$fixture$;

DO $fixture$
BEGIN
 IF has_function_privilege('anon','public.snapshot_direct_cold_feed_shard(integer,integer)','EXECUTE')
 OR has_function_privilege('authenticated','public.snapshot_direct_cold_feed_shard(integer,integer)','EXECUTE')
 OR NOT has_function_privilege('service_role','public.snapshot_direct_cold_feed_shard(integer,integer)','EXECUTE')
 THEN RAISE EXCEPTION 'Service-only snapshot privileges changed'; END IF;
END
$fixture$;
\echo Passed 128 byte-for-byte PostgreSQL snapshot comparisons, empty shard, protector and error controls.
ROLLBACK;
