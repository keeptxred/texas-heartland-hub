-- Keep the existing SQL exact-entity provenance gate in parity with #3973.
-- These two public factual graphics were independently byte-verified and accepted by
-- the governed audit (47165776896); the database still had only the older exact pair list.
-- No trigger, score, row, publication, indexing or general provenance policy is changed.
CREATE OR REPLACE FUNCTION public.article_hero_is_governed_exact_entity_graphic(article_slug text, hero_url text, validation_note text)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'pg_catalog', 'public'
AS $function$
  select
    lower(btrim(coalesce(validation_note, ''))) like 'exact-entity-graphic-v1 ok:%'
    and (
      (article_slug = '2026-09-17-more-young-people-are-getting-involved-with-south-texas-civil-rights-group-amid-' and hero_url = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Lupe_logo_jpeg.jpg')
      or (article_slug = '2026-09-10-texas-stock-exchange-first-primary-listings' and hero_url = '/images/news/editorial/txse-identity.png')
      or (article_slug = '2026-09-18-top-texas-republicans-knew-bo-french-s-history-of-racist-comments-they-supported' and hero_url = '/images/news/editorial/subject-identity/bo-french-endorsement-controversy.png')
      or (article_slug = '2026-09-14-paxton-talarico-affordability-plans-compared' and hero_url = '/images/news/editorial/subject-identity/paxton-talarico-affordability.png')
      or (article_slug = '2026-08-09-daniella-guzman-kprc-return' and hero_url = '/images/news/editorial/subject-identity/daniella-guzman-kprc.png')
      or (article_slug = '2026-08-08-daniella-guzman-kprc-return-ticket-review' and hero_url = '/images/news/editorial/subject-identity/daniella-guzman-kprc.png')
      or (article_slug = '2026-08-09-sarah-acosta-ksat-farewell' and hero_url = '/images/news/editorial/subject-identity/sarah-acosta-ksat.png')
      or (article_slug = '2026-08-08-texas-reserve-officer-mexico-homicides' and hero_url = '/images/news/editorial/subject-identity/chad-eberle-mexico-arrest.png')
      or (article_slug = '2026-08-08-tamu-texarkana-athletics-complex' and hero_url = '/images/news/editorial/subject-identity/tamu-texarkana-athletics.png')
      or (article_slug = '2026-08-08-the-hop-webster-closes-preslees' and hero_url = '/images/news/editorial/subject-identity/the-hop-preslees-webster.png')
      or (article_slug = 'live-2026-07-07-governor-greg-abbott-establishes-new-teacher-led-texas-classroom-commi-9bnnp7' and hero_url = '/images/news/editorial/subject-identity/texas-classroom-commission-factual.png')
      or (article_slug = 'live-2026-06-29-governor-abbott-announces-nearly-30-million-in-grants-for-electric-rel-ttx5ti' and hero_url = '/images/news/editorial/subject-identity/rita-blanca-electric-grant-factual.png')
    );
$function$
;

-- Fail migration if exact boundaries are not preserved. A note alone never approves an image.
do $assert$
begin
  if not public.article_hero_is_governed_exact_entity_graphic('live-2026-07-07-governor-greg-abbott-establishes-new-teacher-led-texas-classroom-commi-9bnnp7', '/images/news/editorial/subject-identity/texas-classroom-commission-factual.png', 'exact-entity-graphic-v1 ok: governed acceptance') then
    raise exception 'Expected exact reviewed graphic pair to qualify';
  end if;
  if public.article_hero_is_governed_exact_entity_graphic('live-2026-07-07-governor-greg-abbott-establishes-new-teacher-led-texas-classroom-commi-9bnnp7', '/images/news/editorial/subject-identity/texas-classroom-commission-factual.png', 'hero-readiness hold') or public.article_hero_is_governed_exact_entity_graphic('live-2026-07-07-governor-greg-abbott-establishes-new-teacher-led-texas-classroom-commi-9bnnp7', '/images/news/editorial/subject-identity/unreviewed.png', 'exact-entity-graphic-v1 ok: governed acceptance') or public.article_hero_is_governed_exact_entity_graphic('unreviewed-article', '/images/news/editorial/subject-identity/texas-classroom-commission-factual.png', 'exact-entity-graphic-v1 ok: governed acceptance') then
    raise exception 'Exact graphic provenance boundary widened unexpectedly';
  end if;
  if not public.article_hero_is_governed_exact_entity_graphic('live-2026-06-29-governor-abbott-announces-nearly-30-million-in-grants-for-electric-rel-ttx5ti', '/images/news/editorial/subject-identity/rita-blanca-electric-grant-factual.png', 'exact-entity-graphic-v1 ok: governed acceptance') then
    raise exception 'Expected exact reviewed graphic pair to qualify';
  end if;
  if public.article_hero_is_governed_exact_entity_graphic('live-2026-06-29-governor-abbott-announces-nearly-30-million-in-grants-for-electric-rel-ttx5ti', '/images/news/editorial/subject-identity/rita-blanca-electric-grant-factual.png', 'hero-readiness hold') or public.article_hero_is_governed_exact_entity_graphic('live-2026-06-29-governor-abbott-announces-nearly-30-million-in-grants-for-electric-rel-ttx5ti', '/images/news/editorial/subject-identity/unreviewed.png', 'exact-entity-graphic-v1 ok: governed acceptance') or public.article_hero_is_governed_exact_entity_graphic('unreviewed-article', '/images/news/editorial/subject-identity/rita-blanca-electric-grant-factual.png', 'exact-entity-graphic-v1 ok: governed acceptance') then
    raise exception 'Exact graphic provenance boundary widened unexpectedly';
  end if;
  if public.article_hero_is_governed_exact_entity_graphic('live-2026-07-07-governor-greg-abbott-establishes-new-teacher-led-texas-classroom-commi-9bnnp7', '/images/news/editorial/subject-identity/rita-blanca-electric-grant-factual.png', 'exact-entity-graphic-v1 ok: governed acceptance') then
    raise exception 'Cross-article image substitution was not rejected';
  end if;
end;
$assert$;
