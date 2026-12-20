-- Historical migration function bodies 20260818042500 / 20260817043500 adapted to pg_temp, not deployed-body parity.
-- Missing sync_news_feed_publication_hold_preflight and later trigger changes: not proof of live behavior.
BEGIN;
CREATE TEMP TABLE daily_articles(id int PRIMARY KEY, slug text, source_url text, quality_flags text[]);
CREATE TEMP TABLE texas_news_feed(id bigint PRIMARY KEY, link text, internal_slug text, texasdefined_slug text);
CREATE TEMP TABLE ai_rewrite_cache(feed_item_id bigint,status text);
CREATE OR REPLACE FUNCTION pg_temp.sync_news_feed_article_link()
RETURNS trigger
LANGUAGE plpgsql

SET search_path = pg_temp
AS $$
DECLARE
  quarantine_flags constant text[] := ARRAY[
    'seo_duplicate',
    'duplicate',
    'duplicate_story',
    'duplicate_cluster',
    'near_duplicate',
    'noindex',
    'seo_noindex',
    'canonical_duplicate',
    'legacy_thin_content',
    'seo_legacy_single_source',
    'seo_low_value_commodity',
    'seo_false_multisource',
    'source_integrity_failure',
    'seo_off_topic'
  ]::text[];
  is_quarantined boolean;
BEGIN
  is_quarantined := coalesce(NEW.quality_flags, ARRAY[]::text[]) && quarantine_flags;

  IF is_quarantined THEN
    UPDATE pg_temp.texas_news_feed
       SET internal_slug = NULL
     WHERE internal_slug = NEW.slug;
    RETURN NEW;
  END IF;

  IF NEW.source_url IS NOT NULL AND btrim(NEW.source_url) <> '' THEN
    UPDATE pg_temp.texas_news_feed
       SET internal_slug = NEW.slug
     WHERE link = NEW.source_url
       AND internal_slug IS DISTINCT FROM NEW.slug;
  END IF;

  RETURN NEW;
END;
$$;
create or replace function pg_temp.retire_pending_ai_rewrite_claims_on_publication()
returns trigger
language plpgsql

SET search_path = pg_temp
as $$
begin
  if (new.internal_slug is not null and btrim(new.internal_slug) <> '')
     or (new.texasdefined_slug is not null and btrim(new.texasdefined_slug) <> '') then
    delete from pg_temp.ai_rewrite_cache
    where feed_item_id = new.id
      and status = 'pending';
  end if;
  return new;
end;
$$;
CREATE TRIGGER trg_sync_news_feed_article_link AFTER UPDATE OF slug,source_url,quality_flags ON daily_articles FOR EACH ROW EXECUTE FUNCTION pg_temp.sync_news_feed_article_link();
CREATE TRIGGER trg_retire_pending_ai_rewrite_claims_on_publication AFTER UPDATE OF internal_slug,texasdefined_slug ON texas_news_feed FOR EACH ROW EXECUTE FUNCTION pg_temp.retire_pending_ai_rewrite_claims_on_publication();
INSERT INTO daily_articles VALUES (1,'lufkin','https://galveston.fixture',ARRAY[]::text[]);
INSERT INTO texas_news_feed VALUES (10,'https://galveston.fixture','lufkin',NULL),(11,'https://ktre.fixture','prior-lufkin',NULL),(12,'https://unrelated.fixture','unrelated',NULL);
INSERT INTO ai_rewrite_cache VALUES (10,'pending'),(11,'pending'),(11,'complete'),(12,'pending');
DO $test$ BEGIN
 BEGIN
   UPDATE daily_articles SET source_url='https://ktre.fixture' WHERE id=1 AND source_url='https://galveston.fixture';
   IF (SELECT internal_slug FROM texas_news_feed WHERE id=10) IS DISTINCT FROM 'lufkin'
   OR (SELECT internal_slug FROM texas_news_feed WHERE id=11) IS DISTINCT FROM 'lufkin'
   OR EXISTS(SELECT 1 FROM ai_rewrite_cache WHERE feed_item_id=11 AND status='pending')
   OR NOT EXISTS(SELECT 1 FROM ai_rewrite_cache WHERE feed_item_id=10 AND status='pending')
   THEN RAISE EXCEPTION 'unexpected article-only side effects'; END IF;
   RAISE EXCEPTION USING ERRCODE='PA101',MESSAGE='fixture rollback';
 EXCEPTION WHEN SQLSTATE 'PA101' THEN NULL; END;
 IF (SELECT internal_slug FROM texas_news_feed WHERE id=11) IS DISTINCT FROM 'prior-lufkin' OR NOT EXISTS(SELECT 1 FROM ai_rewrite_cache WHERE feed_item_id=11 AND status='pending') THEN RAISE EXCEPTION 'nested rollback failed'; END IF;
 UPDATE daily_articles SET source_url='https://ktre.fixture' WHERE id=1 AND source_url='https://galveston.fixture';
 UPDATE texas_news_feed SET internal_slug=NULL WHERE id=10 AND link='https://galveston.fixture' AND internal_slug='lufkin';
 IF (SELECT internal_slug FROM texas_news_feed WHERE id=10) IS NOT NULL
 OR (SELECT internal_slug FROM texas_news_feed WHERE id=11) IS DISTINCT FROM 'lufkin'
 OR (SELECT internal_slug FROM texas_news_feed WHERE id=12) IS DISTINCT FROM 'unrelated'
 OR (SELECT count(*) FROM ai_rewrite_cache)<>3
 OR NOT EXISTS(SELECT 1 FROM ai_rewrite_cache WHERE feed_item_id=11 AND status='complete')
 THEN RAISE EXCEPTION 'unexpected two-row side effects'; END IF;
END $test$;
ROLLBACK;
