import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { BASE_URL, renderUrlset, xmlResponse, toIsoDate, type UrlEntry } from "@/lib/sitemap-shared";
import { INDEXED_RECOVERY_LASTMOD } from "@/lib/indexed-recovery-lastmod";
import { TEXAS_BUSINESS_SOURCE_REVIEWED_AT } from "@/data/texas-business-authority";
import { ALL_GUIDES } from "@/data/all-guides";
import { isSupportingGuideIndexable } from "@/lib/supporting-guide-indexability";
import { TEXAS_CASE_POSITIONS } from "@/data/texas-case-all";
import { TEXAS_CASE_FACTS } from "@/data/texas-case-facts";
import { POLITICAL_SEARCH_GUIDES } from "@/data/political-search-guides";
import { ALL_POLICY_TRACKERS } from "@/data/policy-trackers-all";
import { LAW_TOPICS } from "@/data/law-topics";
import { TEXAS_DATA_SETS } from "@/data/texas-data-catalog";
import { ACCOUNTABILITY_DATA_SETS } from "@/data/accountability-data-catalog";
import { AGENCY_AUTHORITY_PROFILES } from "@/data/agency-authority";
import { issueGuides } from "@/data/issue-guides";
import { isIssueGuideIndexable, issueGuideContentLastModified } from "@/lib/issue-guide-indexability";
import { isPolicyTrackerIndexable } from "@/lib/policy-tracker-indexability";
import { isPoliticalReferenceIndexable } from "@/lib/political-reference-indexability";
import { isLawTopicIndexable } from "@/lib/law-topic-indexability";
import { isDataDetailIndexable } from "@/lib/data-detail-indexability";
import { isTexasCaseFactsIndexable } from "@/lib/texas-case-facts-indexability";
import { isTexasCasePositionIndexable } from "@/lib/texas-case-position-indexability";
import { isAgencyAuthorityIndexable } from "@/lib/agency-authority-indexability";

const GUIDE_LASTMOD = toIsoDate("2026-08-09T00:00:00-05:00");
const ISSUE_GUIDE_REFRESH = toIsoDate("2026-08-19T13:15:00-05:00");
const ISSUES_HUB_REFRESH = toIsoDate("2026-08-27T20:21:48Z");
const TOOLS_HUB_REFRESH = toIsoDate("2026-08-27T12:57:29Z");
const SPENDING_GROWTH_CAP_REFRESH = toIsoDate("2026-08-19T20:37:09Z");
const TAX_STRUCTURE_COMPARISON_REFRESH = toIsoDate("2026-08-19T20:37:09Z");
const RAINY_DAY_FUND_REFRESH = toIsoDate("2026-08-19T22:13:49Z");
const BUDGET_HEADROOM_REFRESH = toIsoDate("2026-08-19T22:28:36Z");
const HANDBOOK_REFRESH = toIsoDate("2026-08-22T10:11:00-05:00");
const ACCOUNTABILITY_HANDBOOK_REFRESH = toIsoDate("2026-08-22T11:00:00-05:00");
const LOCAL_GOVERNMENT_HANDBOOK_REFRESH = toIsoDate("2026-08-22T11:25:00-05:00");
const GSC_CANONICAL_REFRESH = toIsoDate("2026-08-11T12:30:00-05:00");
const CITATION_MAGNET_REFRESH = toIsoDate("2026-08-11T22:00:00-05:00");
const TEXAS_CASE_REFRESH = toIsoDate("2026-08-18T23:00:00-05:00");
const POLITICAL_REFERENCE_REFRESH = toIsoDate("2026-08-18T23:53:00-05:00");
const POLICY_REFRESH = toIsoDate("2026-08-19T06:30:00-05:00");
const LAW_DATA_REFRESH = toIsoDate("2026-08-19T07:15:00-05:00");
const DISTRICT_REFRESH = toIsoDate("2026-08-19T07:35:00-05:00");
const AGENCY_REFRESH = toIsoDate("2026-08-19T07:40:00-05:00");
const CIVIC_TOOLS_REFRESH = toIsoDate("2026-08-19T08:00:00-05:00");
const POLITICAL_HISTORY_REFRESH = toIsoDate("2026-08-30T00:00:00-05:00");
const GOVERNMENT_HISTORY_REFRESH = toIsoDate("2026-08-30T00:00:00-05:00");
const LOCAL_GOVERNMENT_AUTHORITY_REFRESH = toIsoDate("2026-08-30T08:00:00-05:00");
const MUNICIPAL_GOVERNMENT_AUTHORITY_REFRESH = toIsoDate("2026-08-30T09:00:00-05:00");
const INDEXABLE_GUIDES = Object.values(ALL_GUIDES).filter(isSupportingGuideIndexable);
const INDEXABLE_ISSUE_GUIDES = issueGuides.filter(isIssueGuideIndexable);
const INDEXABLE_POLICY_TRACKERS = ALL_POLICY_TRACKERS.filter(isPolicyTrackerIndexable);
const INDEXABLE_POLITICAL_SEARCH_GUIDES = POLITICAL_SEARCH_GUIDES.filter(isPoliticalReferenceIndexable);
const INDEXABLE_LAW_TOPICS = LAW_TOPICS.filter(isLawTopicIndexable);
const ALL_DATA_SETS = [...TEXAS_DATA_SETS, ...ACCOUNTABILITY_DATA_SETS];
const INDEXABLE_DATA_SETS = ALL_DATA_SETS.filter(isDataDetailIndexable);
const INDEXABLE_TEXAS_CASE_FACTS = TEXAS_CASE_FACTS.filter(isTexasCaseFactsIndexable);
const INDEXABLE_TEXAS_CASE_POSITIONS = TEXAS_CASE_POSITIONS.filter(isTexasCasePositionIndexable);
const INDEXABLE_AGENCY_AUTHORITY_PROFILES = AGENCY_AUTHORITY_PROFILES.filter(isAgencyAuthorityIndexable);
const GUIDE_LASTMOD_BY_PATH = Object.fromEntries(INDEXABLE_GUIDES.map((guide) => [`/guides/${guide.slug}`, GUIDE_LASTMOD]));
const TEXAS_CASE_LASTMOD = Object.fromEntries(INDEXABLE_TEXAS_CASE_POSITIONS.map((position) => [`/texas-case/${position.slug}`, toIsoDate(`${position.updated}T12:00:00-05:00`)]));
const TEXAS_CASE_FACTS_LASTMOD = Object.fromEntries(INDEXABLE_TEXAS_CASE_FACTS.map((facts) => [`/texas-case/facts/${facts.slug}`, toIsoDate(`${facts.reviewed}T12:00:00-05:00`)]));
const POLITICAL_REFERENCE_LASTMOD = Object.fromEntries(INDEXABLE_POLITICAL_SEARCH_GUIDES.map((guide) => [`/texas-political-reference/${guide.slug}`, toIsoDate(`${guide.updated}T12:00:00-05:00`)]));
const POLICY_TRACKER_LASTMOD = Object.fromEntries(INDEXABLE_POLICY_TRACKERS.map((tracker) => [`/policy/${tracker.slug}`, toIsoDate(`${tracker.updated}T12:00:00-05:00`)]));
const LAW_TOPIC_LASTMOD = Object.fromEntries(INDEXABLE_LAW_TOPICS.map((topic) => [`/laws/topic/${topic.slug}`, toIsoDate(`${topic.focusedUpdate?.date ?? topic.updated}T12:00:00-05:00`)]));
const DATA_SET_LASTMOD = Object.fromEntries(INDEXABLE_DATA_SETS.map((dataset) => [`/data/${dataset.slug}`, toIsoDate(`${dataset.updated}T12:00:00-05:00`)]));
const AGENCY_LASTMOD = Object.fromEntries(INDEXABLE_AGENCY_AUTHORITY_PROFILES.map((agency) => [`/texas-government/agencies/${agency.slug}`, toIsoDate(`${agency.reviewed}T12:00:00-05:00`)]));
const ISSUE_GUIDE_LASTMOD = Object.fromEntries(INDEXABLE_ISSUE_GUIDES.map((guide) => [`/issues/${guide.slug}`, toIsoDate(issueGuideContentLastModified(guide))]));

const STATIC_PAGE_LASTMOD_OVERRIDES: Record<string, string> = {
  ...INDEXED_RECOVERY_LASTMOD,
  "/texas-business": toIsoDate(TEXAS_BUSINESS_SOURCE_REVIEWED_AT),
  "/keep-texas-red": "2026-12-09",
  "/privacy": "2026-12-09",
  "/editorial-standards": "2026-12-09",
  "/register-to-vote": toIsoDate("2026-12-08T00:00:00-06:00"),
  "/county-elections": toIsoDate("2026-12-08T00:00:00-06:00"),
  "/authors": GSC_CANONICAL_REFRESH,
  "/citation-guide": CITATION_MAGNET_REFRESH,
  "/texas-legislature": toIsoDate("2026-12-08T00:00:00-06:00"),
  "/texas-legislature/house": toIsoDate("2026-08-07T00:00:00-05:00"),
  "/texas-legislature/senate": toIsoDate("2026-08-07T00:00:00-05:00"),
  "/texas-legislature/current-session": CITATION_MAGNET_REFRESH,
  "/texas-legislature/sessions": toIsoDate("2026-08-07T00:00:00-05:00"),
  "/texas-legislature/votes": CITATION_MAGNET_REFRESH,
  "/texas-government/agencies": AGENCY_REFRESH,
  "/texas-government/texas-government-history": GOVERNMENT_HISTORY_REFRESH,
  "/texas-government/texas-legislature-history": GOVERNMENT_HISTORY_REFRESH,
  "/texas-government/governor-history": GOVERNMENT_HISTORY_REFRESH,
  "/texas-government/lieutenant-governor-history": GOVERNMENT_HISTORY_REFRESH,
  "/texas-government/speaker-of-the-house-history": GOVERNMENT_HISTORY_REFRESH,
  "/texas-government/texas-supreme-court-history": GOVERNMENT_HISTORY_REFRESH,
  "/texas-government/court-of-criminal-appeals-history": GOVERNMENT_HISTORY_REFRESH,
  "/texas-government/judicial-selection-elections": GOVERNMENT_HISTORY_REFRESH,
  "/texas-government/texas-county-government-history": LOCAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/commissioners-court-history": LOCAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/county-judge-history": LOCAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/county-commissioner-history": LOCAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/county-sheriff-history": LOCAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/county-district-clerk-history": LOCAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/tax-assessor-collector-history": LOCAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/justice-of-the-peace-constable-history": LOCAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/texas-municipal-government-history": MUNICIPAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/home-rule-general-law-cities-history": MUNICIPAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/mayor-city-council-history": MUNICIPAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/city-manager-government-history": MUNICIPAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/texas-municipal-courts-history": MUNICIPAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/texas-special-district-government-history": MUNICIPAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/municipal-elections-representation-history": MUNICIPAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/texas-government/municipal-finance-tax-debt-history": MUNICIPAL_GOVERNMENT_AUTHORITY_REFRESH,
  "/districts": DISTRICT_REFRESH,
  "/representatives": toIsoDate("2026-12-08T00:00:00-06:00"),
  "/laws": toIsoDate("2026-12-08T00:00:00-06:00"),
  "/laws/topics": LAW_DATA_REFRESH,
  "/laws/constitutional-amendments": toIsoDate("2026-11-24T00:00:00-06:00"),
  "/laws/effective-dates": CITATION_MAGNET_REFRESH,
  "/data": toIsoDate("2026-11-24T00:00:00-06:00"),
  "/civic-tools": CIVIC_TOOLS_REFRESH,
  "/civic-tools/government-authority-finder": CIVIC_TOOLS_REFRESH,
  "/civic-tools/texas-law-finder": CIVIC_TOOLS_REFRESH,
  "/civic-tools/bill-finder": CIVIC_TOOLS_REFRESH,
  "/civic-tools/compare-legislators": CIVIC_TOOLS_REFRESH,
  "/topics": GUIDE_LASTMOD,
  "/issues": ISSUES_HUB_REFRESH,
  "/issues/texas-policy-handbook": HANDBOOK_REFRESH,
  "/issues/texas-government-accountability-handbook": ACCOUNTABILITY_HANDBOOK_REFRESH,
  "/issues/texas-local-government-handbook": LOCAL_GOVERNMENT_HANDBOOK_REFRESH,
  "/tools": TOOLS_HUB_REFRESH,
  "/tools/texas-spending-growth-cap": SPENDING_GROWTH_CAP_REFRESH,
  "/tools/texas-tax-structure-comparison": TAX_STRUCTURE_COMPARISON_REFRESH,
  "/tools/texas-rainy-day-fund": RAINY_DAY_FUND_REFRESH,
  "/tools/texas-budget-headroom": BUDGET_HEADROOM_REFRESH,
  "/texas-politics": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-constitutional-history": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-election-history": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/voting-rights-history": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-redistricting-history": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/republic-of-texas-government-history": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/presidents-of-republic-of-texas": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/congress-of-republic-of-texas": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/constitution-of-1836-republic-of-texas": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/republic-of-texas-capitals-government-seats": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/republic-of-texas-diplomacy-recognition": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-annexation-statehood-history": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/republic-of-texas-debt-finance": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/republic-to-state-government-transition": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-secession-convention-1861": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/constitution-of-1861-texas": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-government-during-civil-war": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-reconstruction-government": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/constitution-of-1866-texas": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/constitution-of-1869-texas": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-constitutional-convention-1875": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-democratic-dominance-1876-1952": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-populist-progressive-era": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/ferguson-era-texas-politics": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-white-primary-history": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-new-deal-politics": POLITICAL_HISTORY_REFRESH,
  "/texas-politics/texas-civil-rights-era-politics": POLITICAL_HISTORY_REFRESH,
  "/texas-political-reference": POLITICAL_REFERENCE_REFRESH,
  "/policy": POLICY_REFRESH,
  "/texas-border-security": GUIDE_LASTMOD,
  "/texas-energy": GUIDE_LASTMOD,
  "/texas-agriculture": GUIDE_LASTMOD,
  "/texas-veterans": GUIDE_LASTMOD,
  "/texas-law-enforcement": GUIDE_LASTMOD,
  "/texas-case": TEXAS_CASE_REFRESH,
  "/texas-case/facts": TEXAS_CASE_REFRESH,
  "/happening-now": toIsoDate("2026-11-24T00:00:00-06:00"),
  "/news/isd-tax-burdens": toIsoDate("2026-11-15T00:00:00-06:00"), // Dedicated rebuilt route, not the retired static article fixture.
  "/find-representative": toIsoDate("2026-11-24T00:00:00-06:00"),
  ...GUIDE_LASTMOD_BY_PATH,
  ...TEXAS_CASE_LASTMOD,
  ...TEXAS_CASE_FACTS_LASTMOD,
  ...POLITICAL_REFERENCE_LASTMOD,
  ...POLICY_TRACKER_LASTMOD,
  ...LAW_TOPIC_LASTMOD,
  ...DATA_SET_LASTMOD,
  ...AGENCY_LASTMOD,
  ...ISSUE_GUIDE_LASTMOD,
};

const STATIC_PATHS:string[]=[
  "/","/news","/happening-now","/keep-texas-red",
  "/houston",
  "/texas-business","/texas-legislature","/texas-legislature/house",
  "/texas-legislature/senate","/texas-legislature/current-session","/texas-legislature/sessions",
  "/texas-legislature/votes","/texas-government/agencies",
  "/texas-government/texas-government-history","/texas-government/texas-legislature-history",
  "/texas-government/governor-history","/texas-government/lieutenant-governor-history",
  "/texas-government/speaker-of-the-house-history","/texas-government/texas-supreme-court-history",
  "/texas-government/court-of-criminal-appeals-history","/texas-government/judicial-selection-elections",
  "/texas-government/texas-county-government-history","/texas-government/commissioners-court-history",
  "/texas-government/county-judge-history","/texas-government/county-commissioner-history",
  "/texas-government/county-sheriff-history","/texas-government/county-district-clerk-history",
  "/texas-government/tax-assessor-collector-history","/texas-government/justice-of-the-peace-constable-history",
  "/texas-government/texas-municipal-government-history","/texas-government/home-rule-general-law-cities-history",
  "/texas-government/mayor-city-council-history","/texas-government/city-manager-government-history",
  "/texas-government/texas-municipal-courts-history","/texas-government/texas-special-district-government-history",
  "/texas-government/municipal-elections-representation-history","/texas-government/municipal-finance-tax-debt-history","/districts",
  "/about","/representatives","/find-representative","/register-to-vote","/contact-legislators",
  "/get-involved","/county-elections","/laws","/laws/topics","/laws/constitutional-amendments","/laws/effective-dates","/data",
  "/civic-tools","/civic-tools/government-authority-finder","/civic-tools/texas-law-finder","/civic-tools/bill-finder","/civic-tools/compare-legislators",
  "/contact","/privacy","/terms-of-service",
  "/shipping-policy","/return-refund-policy","/glossary","/editorial-standards","/citation-guide",
  "/topics","/issues","/issues/texas-policy-handbook","/issues/texas-government-accountability-handbook","/issues/texas-local-government-handbook","/tools","/tools/texas-spending-growth-cap","/tools/texas-tax-structure-comparison","/tools/texas-rainy-day-fund","/tools/texas-budget-headroom","/texas-politics","/texas-politics/texas-constitutional-history","/texas-politics/texas-election-history","/texas-politics/voting-rights-history","/texas-politics/texas-redistricting-history",
  "/texas-politics/republic-of-texas-government-history","/texas-politics/presidents-of-republic-of-texas","/texas-politics/congress-of-republic-of-texas","/texas-politics/constitution-of-1836-republic-of-texas","/texas-politics/republic-of-texas-capitals-government-seats","/texas-politics/republic-of-texas-diplomacy-recognition","/texas-politics/texas-annexation-statehood-history","/texas-politics/republic-of-texas-debt-finance","/texas-politics/republic-to-state-government-transition",
  "/texas-politics/texas-secession-convention-1861","/texas-politics/constitution-of-1861-texas","/texas-politics/texas-government-during-civil-war","/texas-politics/texas-reconstruction-government","/texas-politics/constitution-of-1866-texas","/texas-politics/constitution-of-1869-texas","/texas-politics/texas-constitutional-convention-1875",
  "/texas-politics/texas-democratic-dominance-1876-1952","/texas-politics/texas-populist-progressive-era","/texas-politics/ferguson-era-texas-politics","/texas-politics/texas-white-primary-history","/texas-politics/texas-new-deal-politics","/texas-politics/texas-civil-rights-era-politics",
  "/texas-political-reference","/policy","/texas-economy","/texas-border-security","/texas-energy",
  "/texas-agriculture","/texas-veterans","/texas-law-enforcement","/texas-case","/texas-case/facts",
  "/authors","/shop",
  "/news/isd-tax-burdens",
];

export const Route=createFileRoute("/sitemap-pages.xml")({server:{handlers:{GET:async()=>{const paths=[...STATIC_PATHS,...INDEXABLE_ISSUE_GUIDES.map((guide)=>`/issues/${guide.slug}`),...INDEXABLE_GUIDES.map((guide)=>`/guides/${guide.slug}`),...INDEXABLE_TEXAS_CASE_POSITIONS.map((position)=>`/texas-case/${position.slug}`),...INDEXABLE_TEXAS_CASE_FACTS.map((facts)=>`/texas-case/facts/${facts.slug}`),...INDEXABLE_POLITICAL_SEARCH_GUIDES.map((guide)=>`/texas-political-reference/${guide.slug}`),...INDEXABLE_POLICY_TRACKERS.map((tracker)=>`/policy/${tracker.slug}`),...INDEXABLE_LAW_TOPICS.map((topic)=>`/laws/topic/${topic.slug}`),...INDEXABLE_DATA_SETS.map((dataset)=>`/data/${dataset.slug}`),...INDEXABLE_AGENCY_AUTHORITY_PROFILES.map((agency)=>`/texas-government/agencies/${agency.slug}`)];const entries:UrlEntry[]=paths.map((path)=>({loc:`${BASE_URL}${path}`,lastmod:STATIC_PAGE_LASTMOD_OVERRIDES[path] || undefined}));return xmlResponse(renderUrlset(entries))}}}});