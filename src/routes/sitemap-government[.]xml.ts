import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { TEXAS_BUSINESS_COURT_REVIEWED } from "@/data/texas-business-court-authority";
import { TEXAS_COURTS_REVIEWED } from "@/data/texas-courts-authority";
import { FIFTEENTH_COURT_REVIEWED } from "@/data/texas-fifteenth-court-authority";
import { SCJC_REVIEWED } from "@/data/texas-judicial-conduct-authority";
import { TEXAS_TRIAL_COURTS_REVIEWED } from "@/data/texas-trial-courts-authority";
import { GOVERNMENT_ENTITIES, governmentPath, governmentReviewedAt } from "@/lib/texas-government";
import { SEARCH_RECOVERY_AUTHORITY_GUIDES, SEARCH_RECOVERY_AUTHORITY_SLUGS } from "@/data/search-recovery-authority";
import { getPublicationGovernmentEntities } from "@/lib/government-entity-publication";
import { isGovernmentEntityIndexable } from "@/lib/government-entity-indexability";
import { BASE_URL, renderUrlset, toIsoDate, xmlResponse } from "@/lib/sitemap-shared";

// Preserve the meaningful hub refresh date formerly listed in sitemap-pages.
// The court-record routing example is a substantive hub change, not a new broad review.
const GOVERNMENT_HUB_MODIFIED = "2026-12-17";
const INDEXABLE_GOVERNMENT_ENTITIES = getPublicationGovernmentEntities(GOVERNMENT_ENTITIES).filter(isGovernmentEntityIndexable);

export const Route = createFileRoute("/sitemap-government.xml")({
  server: {
    handlers: {
      GET: async () => xmlResponse(renderUrlset([
        { loc: `${BASE_URL}/texas-government`, lastmod: toIsoDate(GOVERNMENT_HUB_MODIFIED) },
        { loc: `${BASE_URL}/texas-courts`, lastmod: toIsoDate(TEXAS_COURTS_REVIEWED) },
        { loc: `${BASE_URL}/texas-government/texas-trial-courts`, lastmod: toIsoDate(TEXAS_TRIAL_COURTS_REVIEWED) },
        { loc: `${BASE_URL}/texas-government/texas-business-court`, lastmod: toIsoDate(TEXAS_BUSINESS_COURT_REVIEWED) },
        { loc: `${BASE_URL}/texas-government/fifteenth-court-of-appeals`, lastmod: toIsoDate(FIFTEENTH_COURT_REVIEWED) },
        { loc: `${BASE_URL}/texas-government/state-commission-on-judicial-conduct`, lastmod: toIsoDate(SCJC_REVIEWED) },
        ...SEARCH_RECOVERY_AUTHORITY_SLUGS.map((slug) => ({
          loc: `${BASE_URL}/texas-government/reference/${slug}`,
          lastmod: toIsoDate(SEARCH_RECOVERY_AUTHORITY_GUIDES[slug].updated),
        })),
        ...INDEXABLE_GOVERNMENT_ENTITIES.map((entity) => ({
          loc: `${BASE_URL}${governmentPath(entity.slug)}`,
          lastmod: toIsoDate(governmentReviewedAt(entity)),
        })),
      ])),
    },
  },
});
