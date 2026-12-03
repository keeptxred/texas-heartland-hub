-- Stage two exact, original editorial graphics after rejected generic archive candidates.
-- This does not mark media ready, replace an approved hero, change score, dates, or indexing gates.
-- The existing governed hero-readiness audit owns approval after protected deploy.
UPDATE public.daily_articles SET image_candidate_url = '/images/news/editorial/subject-identity/texas-classroom-commission-factual.png',
  image_candidate_alt_text = 'Original Keep TX Red information graphic, not an event photograph: July 7, 2026 Texas Classroom Commission launch and three subsequent TEA focus areas — math and reading, classroom screen use, and attracting and retaining teachers.',
  image_generation_status = 'pending',
  image_validation_note = 'Original exact-subject editorial information graphic; candidate only; source and rights review in docs/newsroom/historical-reconstruction-graphics-2026-12-03.md. Await governed hero audit.'
WHERE slug = 'live-2026-07-07-governor-greg-abbott-establishes-new-teacher-led-texas-classroom-commi-9bnnp7'
  AND image_candidate_url = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/A_public_high_school_teacher_in_a_classroom_in_the_United_States_01.jpg'
  AND image_generation_status = 'failed' AND image_url IS NULL AND featured_image_url IS NULL;

UPDATE public.daily_articles SET image_candidate_url = '/images/news/editorial/subject-identity/rita-blanca-electric-grant-factual.png',
  image_candidate_alt_text = 'Original Keep TX Red information graphic, not an event photograph: June 29, 2026 Rita Blanca Electric Cooperative nearly $30 million announced grant, five service counties, and planned distribution improvements.',
  image_generation_status = 'pending',
  image_validation_note = 'Original exact-subject editorial information graphic; candidate only; source and rights review in docs/newsroom/historical-reconstruction-graphics-2026-12-03.md. Await governed hero audit.'
WHERE slug = 'live-2026-06-29-governor-abbott-announces-nearly-30-million-in-grants-for-electric-rel-ttx5ti'
  AND image_candidate_url = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/USDA_Rural_Development_(RD)_Rural_Utilities_Service_(RUS)_Electric_Program_provides_leadership_and_capital_to_maintain,_expand,_upgrade,_and_modernize_America%27s_vast_rural_electric_infrastructure_-_1.jpg'
  AND image_generation_status = 'failed' AND image_url IS NULL AND featured_image_url IS NULL;

