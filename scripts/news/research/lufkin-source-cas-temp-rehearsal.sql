-- Isolated synthetic rehearsal. TEMP relations only. No production targets.
BEGIN;
CREATE TEMP TABLE cas_articles(id uuid PRIMARY KEY, slug text NOT NULL UNIQUE,
source_name text, source_url text, body text, body_json jsonb, published_at timestamptz NOT NULL) ON COMMIT DROP;
CREATE TEMP TABLE cas_feed(id bigint PRIMARY KEY, link text NOT NULL, internal_slug text, viral_scored_at timestamptz) ON COMMIT DROP;
-- The row comparison implemented in migration 20260908194036 and attached
-- for viral_scored_at by migration 20260930102000, restricted to fixture schema.
CREATE FUNCTION pg_temp.cas_skip_noop() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF to_jsonb(NEW)-'viral_scored_at' IS NOT DISTINCT FROM to_jsonb(OLD)-'viral_scored_at' THEN RETURN NULL; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER aaa_skip_noop_texas_news_feed BEFORE UPDATE ON cas_feed
FOR EACH ROW EXECUTE FUNCTION pg_temp.cas_skip_noop();

INSERT INTO cas_articles VALUES
('00000000-0000-4000-8000-000000000001','fixture-lufkin','Galveston Municipal News — CivicEngage',
'https://www.galvestontx.gov/CivicAlerts.aspx?aid=2114','Synthetic original body',
'{"sources":[{"url":"https://www.galvestontx.gov/CivicAlerts.aspx?aid=2114","label":"wrong official"},{"url":"https://www.ktre.com/2026/12/16/lufkin-city-council-votes-against-zoning-change-47-home-affordable-housing-proposal/","label":"report"},{"url":"https://www.kltv.com/2026/12/16/lufkin-city-council-votes-against-zoning-change-47-home-affordable-housing-proposal/","label":"mirror"}],"fixture_marker":true}',
'2026-12-17T18:00:00Z'),
('00000000-0000-4000-8000-000000000002','fixture-unrelated','Galveston Municipal News — CivicEngage',
'https://www.galvestontx.gov/CivicAlerts.aspx?aid=2114','Unrelated','{}','2026-12-17T18:00:00Z');
INSERT INTO cas_feed VALUES (-101,'https://www.galvestontx.gov/CivicAlerts.aspx?aid=2114','fixture-lufkin',NULL),
(-102,'https://www.ktre.com/2026/12/16/lufkin-city-council-votes-against-zoning-change-47-home-affordable-housing-proposal/','fixture-correct-lufkin',NULL);
CREATE TEMP TABLE cas_article_before AS TABLE cas_articles;
CREATE TEMP TABLE cas_feed_before AS TABLE cas_feed;

CREATE FUNCTION pg_temp.cas_correct(aid uuid, fid bigint, aw cas_articles, fw cas_feed) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE a cas_articles; f cas_feed; hits int;
 rec jsonb := '[{"url":"https://www.cityoflufkin.com/government/council_webcasts.php","label":"Meeting archive (not verification of vote)"},{"url":"https://www.ktre.com/2026/12/16/lufkin-city-council-votes-against-zoning-change-47-home-affordable-housing-proposal/","label":"KTRE — Mellie Valencia (reported vote)"},{"url":"https://the936.com/local-government/lufkin-council-denies-rezoning-for-47-home-development-approves-12-million-street-plan","label":"The 936 — Greg Weatherbee (independent reporting on vote)"}]';
BEGIN
 SELECT * INTO a FROM cas_articles WHERE id=aid FOR UPDATE;
 IF NOT FOUND OR to_jsonb(a) IS DISTINCT FROM to_jsonb(aw) THEN RAISE EXCEPTION USING ERRCODE='PA001', MESSAGE='article mismatch'; END IF;
 SELECT * INTO f FROM cas_feed WHERE id=fid FOR UPDATE;
 IF NOT FOUND OR to_jsonb(f) IS DISTINCT FROM to_jsonb(fw) OR f.internal_slug IS DISTINCT FROM a.slug
 THEN RAISE EXCEPTION USING ERRCODE='PA001', MESSAGE='feed mismatch'; END IF;
 UPDATE cas_articles SET source_name='KTRE', source_url=rec#>>'{1,url}', body_json=jsonb_set(a.body_json,'{sources}',rec,false) WHERE id=aid;
 GET DIAGNOSTICS hits=ROW_COUNT;
 IF hits<>1 THEN RAISE EXCEPTION USING ERRCODE='PA001', MESSAGE='article count'; END IF;
 UPDATE cas_feed SET internal_slug=NULL WHERE id=fid;
 GET DIAGNOSTICS hits=ROW_COUNT;
 IF hits<>1 THEN RAISE EXCEPTION USING ERRCODE='PA001', MESSAGE='feed count'; END IF;
END $$;
DO $test$
DECLARE a cas_articles; f cas_feed; b cas_articles; g cas_feed; after_a cas_articles; after_f cas_feed; n int;
BEGIN
 SELECT * INTO a FROM cas_articles WHERE slug='fixture-lufkin';
 SELECT * INTO f FROM cas_feed WHERE id=-101;
 FOR i IN 1..6 LOOP
   b:=a; g:=f;
   IF i=1 THEN b.id:='00000000-0000-4000-8000-000000000099';
   ELSIF i=2 THEN b.slug:='altered';
   ELSIF i=3 THEN b.body_json:=jsonb_set(b.body_json,'{sources,0,label}','"changed"');
   ELSIF i=4 THEN g.id:=-104;
   ELSIF i=5 THEN g.link:='https://example.invalid';
   ELSE g.internal_slug:='different'; END IF;
   BEGIN
     PERFORM pg_temp.cas_correct(b.id,g.id,b,g);
     RAISE EXCEPTION 'mismatched witness accepted';
   EXCEPTION WHEN SQLSTATE 'PA001' THEN NULL; END;
 END LOOP;
 -- A fixture-only second-write veto proves article rollback when feed update is canceled.
 CREATE FUNCTION pg_temp.cas_veto() RETURNS trigger LANGUAGE plpgsql AS 'BEGIN RETURN NULL; END';
 CREATE TRIGGER zzz_cas_veto BEFORE UPDATE ON cas_feed FOR EACH ROW EXECUTE FUNCTION pg_temp.cas_veto();
 BEGIN
   PERFORM pg_temp.cas_correct(a.id,f.id,a,f);
   RAISE EXCEPTION 'second-write veto accepted';
 EXCEPTION WHEN SQLSTATE 'PA001' THEN NULL; END;
 IF (SELECT to_jsonb(t) FROM cas_articles t WHERE id=a.id) IS DISTINCT FROM to_jsonb(a) THEN RAISE EXCEPTION 'article half-write survived'; END IF;
 DROP TRIGGER zzz_cas_veto ON cas_feed;
 PERFORM pg_temp.cas_correct(a.id,f.id,a,f);
 SELECT * INTO after_a FROM cas_articles WHERE id=a.id;
 SELECT * INTO after_f FROM cas_feed WHERE id=f.id;
 IF after_f.internal_slug IS NOT NULL OR after_f.link<>f.link OR after_a.published_at<>a.published_at OR after_a.body<>a.body
 OR after_a.source_name<>'KTRE' OR after_a.source_url NOT LIKE 'https://www.ktre.com/%'
 OR after_a.body_json->'fixture_marker' IS DISTINCT FROM 'true'::jsonb
 OR jsonb_array_length(after_a.body_json->'sources')<>3
 OR after_a.body_json#>>'{sources,0,url}' <> 'https://www.cityoflufkin.com/government/council_webcasts.php'
 OR after_a.body_json#>>'{sources,2,url}' NOT LIKE 'https://the936.com/%'
 OR (after_a.body_json->'sources')::text ~ '(galvestontx|kltv.com)' THEN
   RAISE EXCEPTION 'wrong attribution or unrelated-field mutation';
 END IF;
 BEGIN
   PERFORM pg_temp.cas_correct(a.id,f.id,a,f);
   RAISE EXCEPTION 'replay accepted';
 EXCEPTION WHEN SQLSTATE 'PA001' THEN NULL; END;
 -- Restore only against witnessed after-images; no route to persistent tables.
 UPDATE cas_articles t SET source_name=a.source_name,source_url=a.source_url,body_json=a.body_json
 WHERE t.id=a.id AND to_jsonb(t)=to_jsonb(after_a);
 GET DIAGNOSTICS n=ROW_COUNT; IF n<>1 THEN RAISE EXCEPTION 'rollback article mismatch'; END IF;
 UPDATE cas_feed t SET internal_slug=f.internal_slug WHERE t.id=f.id AND to_jsonb(t)=to_jsonb(after_f);
 GET DIAGNOSTICS n=ROW_COUNT; IF n<>1 THEN RAISE EXCEPTION 'rollback feed mismatch'; END IF;
 IF EXISTS(SELECT * FROM cas_articles EXCEPT SELECT * FROM cas_article_before)
 OR EXISTS(SELECT * FROM cas_article_before EXCEPT SELECT * FROM cas_articles)
 OR EXISTS(SELECT * FROM cas_feed EXCEPT SELECT * FROM cas_feed_before)
 OR EXISTS(SELECT * FROM cas_feed_before EXCEPT SELECT * FROM cas_feed) THEN
   RAISE EXCEPTION 'not restored byte-for-byte';
 END IF;
END $test$;
ROLLBACK;
