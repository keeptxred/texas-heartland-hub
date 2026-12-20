-- Exact scalar newsroom-health count; no data, view, index, role, or ACL mutation.
-- Preserve source and catalog policy; fail closed on unexpected predecessor.
DO $migration$
DECLARE
  fn regprocedure := pg_catalog.to_regprocedure('public.count_overdue_news_coverage_gaps(timestamptz)');
  gap_view regclass := pg_catalog.to_regclass('public.news_coverage_gaps');
  before_meta jsonb;
  before_comment text;
  current_digest text;
  view_digest text;
  acl_rows jsonb;
BEGIN
  PERFORM pg_catalog.set_config('lock_timeout', '3s', true);
  PERFORM pg_catalog.set_config('search_path', 'public, pg_catalog', true);
  IF fn IS NULL OR gap_view IS NULL THEN
    RAISE EXCEPTION 'Coverage count predecessor or view missing' USING ERRCODE='55000';
  END IF;
  SELECT pg_catalog.md5(p.prosrc), pg_catalog.to_jsonb(p)-'prosrc',
         pg_catalog.obj_description(p.oid,'pg_proc')
    INTO current_digest,before_meta,before_comment
    FROM pg_catalog.pg_proc p
    WHERE p.oid=fn AND p.prokind='f' AND p.provolatile='s'
      AND p.prosecdef=false AND p.proleakproof=false AND p.proisstrict=false
      AND p.proretset=false AND p.proparallel='u' AND p.prorettype='bigint'::regtype
      AND p.pronargs=1 AND p.pronargdefaults=0 AND p.proargnames=ARRAY['p_cutoff']
      AND p.prolang=(SELECT oid FROM pg_catalog.pg_language WHERE lanname='sql')
      AND p.proowner=(SELECT oid FROM pg_catalog.pg_roles WHERE rolname='postgres')
      AND p.proconfig=ARRAY['search_path=public, pg_temp'];
  SELECT pg_catalog.jsonb_agg(pg_catalog.jsonb_build_array(
      grantor.rolname, grantee.rolname, a.privilege_type, a.is_grantable)
      ORDER BY grantor.rolname,grantee.rolname,a.privilege_type,a.is_grantable)
    INTO acl_rows
    FROM pg_catalog.pg_proc p
    CROSS JOIN LATERAL pg_catalog.aclexplode(p.proacl) a
    LEFT JOIN pg_catalog.pg_roles grantor ON grantor.oid=a.grantor
    LEFT JOIN pg_catalog.pg_roles grantee ON grantee.oid=a.grantee
    WHERE p.oid=fn;
  SELECT pg_catalog.md5(pg_catalog.pg_get_viewdef(gap_view,true)) INTO view_digest
    FROM pg_catalog.pg_class c
    WHERE c.oid=gap_view AND c.relkind='v' AND c.reloptions @> ARRAY['security_invoker=true'];
  IF before_meta IS NULL OR before_comment IS DISTINCT FROM
    'Counts overdue publishable KeepTXRed coverage gaps from the optimized news_coverage_gaps view.'
    OR acl_rows IS DISTINCT FROM '[["postgres","postgres","EXECUTE",false],["postgres","service_role","EXECUTE",false]]'::jsonb
    OR view_digest IS DISTINCT FROM '268cb90bf18e3c6731ba8e676012b590' THEN
    RAISE EXCEPTION 'Coverage count predecessor metadata, ACL, comment or view digest mismatch' USING ERRCODE='55000';
  END IF;
  IF current_digest = '7e3e90e27d4c9eb73486b356cb922ff0' THEN
    -- Idempotent verify-only path. Do not replace an already exact function.
    RETURN;
  END IF;
  IF current_digest IS DISTINCT FROM 'b46dfd796ea6bbdd9b527ca20919d699' THEN
    RAISE EXCEPTION 'Coverage count predecessor source digest mismatch' USING ERRCODE='55000';
  END IF;

  EXECUTE $ddl$
create or replace function public.count_overdue_news_coverage_gaps(p_cutoff timestamptz)
returns bigint
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with eligible as (
    select f.id, f.pub_date,
      lower(regexp_replace(btrim(f.title), '[^a-zA-Z0-9]+'::text, ' '::text, 'g'::text)) as story_key,
      coalesce(f.viral_score::integer, 0) as priority,
      coalesce(f.source_reputation_score::integer, 0) as reputation,
      coalesce(f.classification_confidence, 0::real) as confidence,
      coalesce(f.texas_relevance_score::integer, 0) as relevance,
      left(coalesce(f.cluster_json->>'publication_readiness', ''), 5) = 'hold_' as held,
      f.routing_type
  from public.texas_news_feed f
  where f.target_site = 'keeptxred'
    and (f.internal_slug is null or btrim(f.internal_slug) = '')
    and f.pub_date >= now() - interval '7 days'
    and not exists (
      select 1 from public.news_story_cluster_items i
      join public.news_publish_candidates p on p.cluster_id = i.cluster_id and p.status = 'PUBLISHED'
      where i.feed_item_id = f.id
    )
    and (
      coalesce(f.texas_relevance_score::integer, 0) >= 40
      or coalesce(f.viral_score::integer, 0) >= 55
      or f.routing_type = any (array['SEO_ARTICLE'::text, 'BOTH'::text])
    )
    and coalesce((f.viral_signals->>'source_contamination')::boolean, false) = false
    and coalesce(f.viral_signals->>'exclusion_reason', '') not ilike '%utility%'
    and lower(btrim(f.title)) <> all (array[
      'map'::text,
      'cameras'::text,
      'incidents'::text,
      'file viewing information'::text,
      'contracting opportunities'::text,
      '- texas workforce commission'::text,
      'texas 10 most wanted - tx dps'::text,
      'still wanted - tx dps'::text
    ])
    and lower(btrim(f.title)) !~ '^(fugitive|captured|sex offender|criminal illegal immigrant) details id [0-9]+$'

  ),
  winners as (
    select distinct on (story_key) story_key, id, priority, reputation, confidence, relevance,
      pub_date, held, routing_type
    from eligible
    order by story_key, priority desc, reputation desc, confidence desc, pub_date, id
  )
  select count(*)::bigint from winners
  where not held
    and relevance >= 40 and reputation >= 55 and confidence >= 0.60 and priority >= 55
    and (routing_type is null or routing_type <> all(array['FACEBOOK_ONLY'::text, 'REEL_CANDIDATE'::text]))
    and pub_date < p_cutoff
$$;
$ddl$;

  IF (SELECT pg_catalog.md5(prosrc) FROM pg_catalog.pg_proc WHERE oid=fn)
      IS DISTINCT FROM '7e3e90e27d4c9eb73486b356cb922ff0'
    OR (SELECT pg_catalog.to_jsonb(p)-'prosrc' FROM pg_catalog.pg_proc p WHERE p.oid=fn)
      IS DISTINCT FROM before_meta
    OR pg_catalog.obj_description(fn,'pg_proc') IS DISTINCT FROM before_comment
    OR pg_catalog.md5(pg_catalog.pg_get_viewdef(gap_view,true)) IS DISTINCT FROM view_digest
  THEN
    RAISE EXCEPTION 'Coverage count replacement source, metadata, comment or view changed unexpectedly' USING ERRCODE='55000';
  END IF;
END
$migration$;
