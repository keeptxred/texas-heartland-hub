-- Add official case records to already restored July 2026 report; retain all indexing/image flags.
-- Guard exact known source identity; never replace a separately revised article.
UPDATE public.daily_articles
SET body_json = jsonb_set(body_json, '{sources}', body_json->'sources' || $sources$[
 {"label":"U.S. Supreme Court — Students Engaged in Advancing Texas v. Paxton, docket 25A1389","url":"https://www.supremecourt.gov/docket/docketfiles/html/public/25a1389.html"},
 {"label":"U.S. Supreme Court — CCIA v. Paxton, docket 25A1390","url":"https://www.supremecourt.gov/docket/docketfiles/html/public/25a1390.html"},
 {"label":"Fifth Circuit — June 4, 2026 stay opinion in consolidated app-store cases","url":"https://www.ca5.uscourts.gov/opinions/pub/26/26-50001-CV0.pdf"}
]$sources$::jsonb, false),
updated_at = now()
WHERE slug='2026-07-11-breaking-texas-officials-respond-to-supreme-court-win-for-app-age-verification'
AND source_url='https://www.reuters.com/world/us-supreme-court-wont-block-texas-app-store-age-verification-law-2026-07-06/'
AND jsonb_typeof(body_json->'sources') = 'array'
AND NOT (body_json->'sources' @> '[{"url":"https://www.supremecourt.gov/docket/docketfiles/html/public/25a1389.html"}]'::jsonb);
