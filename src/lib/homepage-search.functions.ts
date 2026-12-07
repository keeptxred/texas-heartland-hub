import { createServerFn } from "@tanstack/react-start";
import { normalizeHomeSearch, matchesHomeSearch, matchesNewsSearch, billSearchSession, SEARCH_RESOURCES, type SearchResult } from "./homepage-search";
import { homepageNewsReports } from "./newsroom-presentation";

export const searchKtr = createServerFn({ method: "GET" })
  .validator((input: unknown) => normalizeHomeSearch(input))
  .handler(async ({ data: q }): Promise<SearchResult[]> => {
    if (!q) return [];
    const [{ getDailyArticles, getRecentNewsArchive }, { US_SENATORS, STATE_LEADERSHIP, US_HOUSE_DELEGATION, TEXAS_HOUSE_MEMBERS, TEXAS_SENATE_MEMBERS, representativeSlug }, { getLawsHubSummaries }, { lawGuideCanonicalPath }, { LAW_TOPICS }, { isLawTopicIndexable }, { lawTopicMatchesQuery }, { listBills, canonicalBillPath }] = await Promise.all([
      import("./daily-news.functions"), import("@/data/representatives"), import("./laws-hub-summaries.functions"), import("./law-guides"), import("@/data/law-topics"), import("./law-topic-indexability"), import("./law-topic-search"), import("./bills"),
    ]);
    const [current, archive, laws, billResults] = await Promise.all([getDailyArticles(), getRecentNewsArchive(), getLawsHubSummaries(), listBills({ search: q, kind: "all", limit: 8 }).catch(() => ({ bills: [], count: 0 }))]);
    const billRows = billResults.bills.map(b => ({ title: b.bill_identifier || `${b.bill_type.toUpperCase()} ${b.bill_number}`, href: canonicalBillPath(b), description: `${billSearchSession(b.legislature_number, b.session_code)} · ${b.caption}`, group: "Bills" as const }));
    const news = [...homepageNewsReports(current.articles, 30), ...archive.articles]
      .filter(a => matchesNewsSearch(q, a)).slice(0, 20)
      .map(a => ({ title: a.title, description: a.dek, href: `/news/${a.slug}`, group: "News" as const, date: a.published_at }));
    const officials = [...US_SENATORS, ...STATE_LEADERSHIP, ...US_HOUSE_DELEGATION, ...TEXAS_HOUSE_MEMBERS, ...TEXAS_SENATE_MEMBERS]
      .filter(r => r.status !== "former" && matchesHomeSearch(q, r.name, r.office, r.district))
      .slice(0, 15).map(r => ({ title: r.name, href: `/representatives/${representativeSlug(r.name)}`, description: [r.office, r.district].filter(Boolean).join(" · "), group: "Officials" as const }));
    const guides = laws.topics.flatMap(topic => topic.guides).filter(g => matchesHomeSearch(q, g.title, g.dek)).slice(0, 15)
      .map(g => ({ title: g.title, href: lawGuideCanonicalPath(g.slug), description: g.dek, group: "Reference" as const }));
    const lawTopics = LAW_TOPICS.filter(isLawTopicIndexable).filter(t => lawTopicMatchesQuery(t, q)).slice(0, 12)
      .map(t => ({ title: t.title, href: `/laws/topic/${t.slug}`, description: t.dek, group: "Reference" as const }));
    const resources = SEARCH_RESOURCES.filter(r => matchesHomeSearch(q, r.title, r.description));
    return [...new Map([...news, ...officials, ...billRows, ...lawTopics, ...guides, ...resources].map(row => [row.href, row])).values()];
  });
