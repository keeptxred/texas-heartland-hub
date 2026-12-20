-- DISPOSABLE POSTGRESQL ONLY. No project credentials. Do not run against the live DB.
create table public.texas_news_feed(
 id bigint primary key, title text, source text, link text, pub_date timestamptz,
 internal_slug text, viral_score smallint, classification_confidence real,
 texas_relevance_score smallint,source_reputation_score smallint,routing_type text,
 cluster_json jsonb, pillar_slug text,pillar_classified_at timestamptz,
 target_site text,viral_signals jsonb
);
create table public.news_story_cluster_items (feed_item_id bigint,cluster_id bigint);
create index news_story_cluster_items_feed_cluster_idx on public.news_story_cluster_items(feed_item_id,cluster_id);
create table public.news_publish_candidates (cluster_id bigint,status text);
create table public.news_research_packets (cluster_id bigint,source_count integer);
do $do$ begin
 if not exists (select 1 from pg_roles where rolname='anon') then create role anon; end if;
 if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
 if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role; end if;
end $do$;
-- Winner-conflict rows: held winner, newer winner, low-quality winner, covered
-- higher-ranked copy, published higher-ranked copy, tied score+date then id.
insert into public.texas_news_feed(id,title,pub_date,target_site,viral_score,source_reputation_score,classification_confidence,texas_relevance_score,internal_slug,routing_type,cluster_json,viral_signals)
values
(1,'Held topic',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,null),
(2,'Held-topic',now()-interval '20h','keeptxred',70,90,.9,80,null,null,'{"publication_readiness":"hold_for_corroboration"}',null),
(3,'Fresh topic',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,null),
(4,'Fresh topic',now()-interval '1h','keeptxred',70,90,.9,80,null,null,null,null),
(5,'Low quality topic',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,null),
(6,'Low quality topic',now()-interval '21h','keeptxred',70,40,.9,80,null,null,null,null),
(7,'Covered copy',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,null),
(8,'Covered copy',now()-interval '20h','keeptxred',70,90,.9,80,'published',null,null,null),
(9,'Published cluster copy',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,null),
(10,'Published cluster copy',now()-interval '20h','keeptxred',70,90,.9,80,null,null,null,null),
(11,'Exact tie',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,null),
(12,'Exact tie',now()-interval '20h','keeptxred',65,90,.9,80,null,'FACEBOOK_ONLY',null,null),
(13,'Whitespace slug',now()-interval '20h','keeptxred',55,55,.60,40,'   ',null,null,null),
(14,'Exact cutoff',now()-interval '10h','keeptxred',65,90,.9,80,null,null,null,null),
(15,'Exactly seven days',now()-interval '7d','keeptxred',65,90,.9,80,null,null,null,null),
(16,'Too old',now()-interval '7d 1s','keeptxred',65,90,.9,80,null,null,null,null),
(17,'Map',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,null),
(18,'Bad contamination',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,'{"source_contamination":true}'),
(19,'Utility page',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,'{"exclusion_reason":"UTILITY INDEX"}'),
(20,'TexasDefined target',now()-interval '20h','texasdefined',65,90,.9,80,null,null,null,null),
(21,'Null confidence',now()-interval '20h','keeptxred',65,90,null,80,null,null,null,null),
(22,'Null title',null,'keeptxred',65,90,.9,80,null,null,null,null),
(23,'Special hold',now()-interval '20h','keeptxred',65,90,.9,80,null,null,'{"publication_readiness":"hold_custom"}',null),
(24,'Held second',now()-interval '20h','keeptxred',65,90,.9,80,null,null,'{"publication_readiness":"hold_for_corroboration"}',null),
(25,'Unpublished candidate',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,null),
(26,'Null routing',now()-interval '20h','keeptxred',65,90,.9,80,null,null,null,null),
(27,'Reel route',now()-interval '20h','keeptxred',65,90,.9,80,null,'REEL_CANDIDATE',null,null);
insert into public.news_story_cluster_items values (10,1),(10,2),(2,3),(24,4),(25,5),(25,6);
insert into public.news_publish_candidates values (1,'REVIEW'),(2,'PUBLISHED'),(2,'REVIEW'),(3,null),(5,'READY'),(6,null);
insert into public.news_research_packets values (2,1),(2,9),(3,3),(4,1),(5,4),(6,null);
alter table public.news_story_cluster_items alter column cluster_id type uuid using md5(cluster_id::text)::uuid;
alter table public.news_publish_candidates alter column cluster_id type uuid using md5(cluster_id::text)::uuid;
alter table public.news_research_packets alter column cluster_id type uuid using md5(cluster_id::text)::uuid;

-- SPLIT: STRESS FIXTURE
-- Deliberate 30k mostly recent feed rows and repeated memberships/packets:
-- unrelated old records cannot change the 7-day window. Large fan-out magnifies
-- the exact lateral aggregate cost without claiming this models production.
insert into public.texas_news_feed(id,title,pub_date,target_site,viral_score,source_reputation_score,classification_confidence,texas_relevance_score,internal_slug,routing_type,cluster_json,viral_signals)
select 1000+g, 'Synthetic-topic '||(g%1700), now()-(g%220)*interval '1 hour',
 case when g%11=0 then 'texasdefined' else 'keeptxred' end,
 case when g%17=0 then null else g%101 end,
 case when g%13=0 then null else (g*7)%101 end,
 case when g%31=0 then null else ((g*19)%101)/100.0 end,
 case when g%19=0 then null else (g*3)%101 end,
 case when g%29=0 then 'published' when g%23=0 then '  ' else null end,
 case g%7 when 0 then 'FACEBOOK_ONLY' when 1 then 'REEL_CANDIDATE' when 2 then 'SEO_ARTICLE' when 3 then 'BOTH' else null end,
 case g%9 when 0 then '{"publication_readiness":"hold_for_corroboration"}'::jsonb when 1 then '{"publication_readiness":"hold_custom"}'::jsonb else null end,
 case g%37 when 0 then '{"source_contamination":true}'::jsonb when 1 then '{"exclusion_reason":"UTILITY"}'::jsonb else null end
from generate_series(1,30000) g;
insert into public.news_story_cluster_items select 1000+g,md5((1000+(g%4000))::text)::uuid from generate_series(1,30000) g where g%3<>0;
insert into public.news_story_cluster_items select 1000+g,md5((6000+(g%3000))::text)::uuid from generate_series(1,30000) g where g%7=0;
insert into public.news_publish_candidates select md5(g::text)::uuid,case when g%13=0 then 'PUBLISHED' when g%5=0 then null else 'READY' end from generate_series(1000,8999) g;
insert into public.news_publish_candidates select md5(g::text)::uuid,'REVIEW' from generate_series(1000,8999) g where g%2=0;
insert into public.news_research_packets select md5(g::text)::uuid,(g+k)%7 from generate_series(1000,8999) g cross join generate_series(1,4) k;
analyze public.texas_news_feed; analyze public.news_story_cluster_items; analyze public.news_publish_candidates; analyze public.news_research_packets;
