import { createFileRoute } from "@tanstack/react-router";
import { routeEditorialPillar, scoreEditorialCluster, verifiedEditorialPublisherCounts } from "@/lib/newsroom-editorial-scoring";
import { rankNewsroomStorySelection } from "@/lib/newsroom-story-selection";
import { preserveCandidateResearchRescue, shouldPersistNewsroomScore } from "@/lib/newsroom-score-write-gate";

const LOOKBACK_HOURS = 48;
const CLUSTER_LIMIT = 500;

type ClusterRow = {
  id: string;
  canonical_subject: string;
  status: string;
  source_count: number;
  primary_source_count: number;
  first_seen_at: string;
  last_seen_at: string;
  score: number;
  score_breakdown: unknown;
  pillar_slug: string | null;
};

type MembershipRow = { cluster_id: string; feed_item_id: number; is_primary_source: boolean };
type ExistingCandidateRow = { cluster_id: string; editorial_score: number; score_breakdown: unknown; status: string };
type FeedScoreRow = {
  id: number;
  title: string | null;
  source: string | null;
  link: string | null;
  pillar_slug: string | null;
  texas_relevance_score: number | null;
  source_reputation_score: number | null;
  viral_score: number | null;
  trend_velocity: number | null;
  pub_date: string | null;
  created_at: string;
};

function maxNumber(values: Array<number | null | undefined>, fallback = 0): number {
  const finite = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  return finite.length ? Math.max(...finite) : fallback;
}

async function handler() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // New newsroom tables and recent feed columns intentionally lead the generated Database type.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const newsroomDb = supabaseAdmin as any;
  const since = new Date(Date.now() - LOOKBACK_HOURS * 60 * 60 * 1000).toISOString();

  const { data: clusterData, error: clusterError } = await newsroomDb
    .from("news_story_clusters")
    .select("id,canonical_subject,status,source_count,primary_source_count,first_seen_at,last_seen_at,score,score_breakdown,pillar_slug")
    .in("status", ["DISCOVERED", "READY"])
    .gte("last_seen_at", since)
    .order("last_seen_at", { ascending: false })
    .limit(CLUSTER_LIMIT);
  if (clusterError) return Response.json({ ok: false, error: clusterError.message }, { status: 500 });
  const clusters = (clusterData ?? []) as ClusterRow[];
  if (!clusters.length) return Response.json({ ok: true, scored: 0, candidates: 0, clusterWrites: 0, candidateWrites: 0, aiCalls: 0, quotaEnforced: false });

  const clusterIds = clusters.map((cluster) => cluster.id);
  const [
    { data: membershipData, error: membershipError },
    { data: existingCandidateData, error: existingCandidateError },
  ] = await Promise.all([
    newsroomDb
      .from("news_story_cluster_items")
      .select("cluster_id,feed_item_id,is_primary_source")
      .in("cluster_id", clusterIds),
    newsroomDb
      .from("news_publish_candidates")
      .select("cluster_id,editorial_score,score_breakdown,status")
      .in("cluster_id", clusterIds),
  ]);
  if (membershipError) return Response.json({ ok: false, error: membershipError.message }, { status: 500 });
  if (existingCandidateError) return Response.json({ ok: false, error: existingCandidateError.message }, { status: 500 });
  const memberships = (membershipData ?? []) as MembershipRow[];
  const existingCandidates = (existingCandidateData ?? []) as ExistingCandidateRow[];
  const existingCandidateByCluster = new Map(existingCandidates.map((candidate) => [candidate.cluster_id, candidate]));

  const feedIds = [...new Set(memberships.map((row) => row.feed_item_id))];
  let feedRows: FeedScoreRow[] = [];
  if (feedIds.length) {
    const { data: feedData, error: feedError } = await newsroomDb
      .from("texas_news_feed")
      .select("id,title,source,link,pillar_slug,texas_relevance_score,source_reputation_score,viral_score,trend_velocity,pub_date,created_at")
      .in("id", feedIds);
    if (feedError) return Response.json({ ok: false, error: feedError.message }, { status: 500 });
    feedRows = (feedData ?? []) as FeedScoreRow[];
  }

  const feedById = new Map<number, FeedScoreRow>(feedRows.map((row) => [row.id, row]));
  const membersByCluster = new Map<string, MembershipRow[]>();
  for (const membership of memberships) {
    membersByCluster.set(membership.cluster_id, [...(membersByCluster.get(membership.cluster_id) ?? []), membership]);
  }

  const now = Date.now();
  const scored = clusters.map((cluster) => {
    const members = membersByCluster.get(cluster.id) ?? [];
    const feeds = members
      .map((member) => feedById.get(member.feed_item_id))
      .filter((feed): feed is FeedScoreRow => Boolean(feed));
    const ageHours = Math.max(0, (now - Date.parse(cluster.first_seen_at)) / 3_600_000);
    const { sourceCount: verifiedSourceCount, primarySourceCount } = verifiedEditorialPublisherCounts(
      members.map((member) => ({
        url: feedById.get(member.feed_item_id)?.link,
        name: feedById.get(member.feed_item_id)?.source,
        title: feedById.get(member.feed_item_id)?.title,
        flaggedPrimary: member.is_primary_source,
      })),
    );
    const score = scoreEditorialCluster({
      texasRelevance: maxNumber(feeds.map((feed) => feed.texas_relevance_score), 50),
      sourceReputation: maxNumber(feeds.map((feed) => feed.source_reputation_score), 50),
      viralScore: maxNumber(feeds.map((feed) => feed.viral_score), 0),
      trendVelocity: maxNumber(feeds.map((feed) => feed.trend_velocity), 0),
      sourceCount: verifiedSourceCount,
      primarySourceCount,
      ageHours,
    });
    const pillarSlug = routeEditorialPillar({
      canonicalSubject: cluster.canonical_subject,
      persistedPillars: feeds.map((feed) => feed.pillar_slug),
      sourceNames: feeds.map((feed) => feed.source),
      sourceUrls: feeds.map((feed) => feed.link),
    });
    return { cluster, score, pillarSlug, primarySourceCount, verifiedSourceCount };
  });

  // Phase 12: compare clusters against one another after their independent editorial
  // scores are known. This is selection ordering only; later readiness, verification,
  // synthesis quality, and publication lifecycle gates remain authoritative.
  const ranked = rankNewsroomStorySelection(scored.map(({ cluster, score, pillarSlug, primarySourceCount, verifiedSourceCount }) => ({
    id: cluster.id,
    canonicalSubject: cluster.canonical_subject,
    editorialScore: score.score,
    sourceCount: verifiedSourceCount,
    primarySourceCount,
    firstSeenAt: cluster.first_seen_at,
    lastSeenAt: cluster.last_seen_at,
    pillarSlug,
  })));
  const selectionByCluster = new Map(ranked.map((row) => [row.id, row]));

  const clusterUpdates = scored.map(({ cluster, score, pillarSlug, verifiedSourceCount }) => {
    const selection = selectionByCluster.get(cluster.id)!;
    return {
      id: cluster.id,
      canonical_subject: cluster.canonical_subject,
      score: selection.selectionScore,
      score_breakdown: {
        ...score.breakdown,
        baseEditorialScore: score.score,
        verifiedPublisherFamilies: verifiedSourceCount,
        selectionScore: selection.selectionScore,
        selectionRank: selection.selectionRank,
        selectionTier: selection.selectionTier,
        redundancyPenalty: selection.redundancyPenalty,
        redundancyOf: selection.redundancyOf,
        breakingOverride: selection.breakingOverride,
        selectionReasons: selection.reasons,
      },
      pillar_slug: pillarSlug,
      status: "READY",
    };
  });
  const clusterById = new Map(clusters.map((cluster) => [cluster.id, cluster]));
  const clusterUpdatesToWrite = clusterUpdates.filter((update) => {
    const prior = clusterById.get(update.id);
    return prior?.pillar_slug !== update.pillar_slug
      || shouldPersistNewsroomScore(prior ? {
        score: prior.score,
        breakdown: prior.score_breakdown as Record<string, unknown> | null,
        status: prior.status,
      } : null, {
        score: update.score,
        breakdown: update.score_breakdown,
        status: update.status,
      });
  });
  if (clusterUpdatesToWrite.length) {
    const { error: updateError } = await newsroomDb
      .from("news_story_clusters")
      .upsert(clusterUpdatesToWrite, { onConflict: "id" });
    if (updateError) return Response.json({ ok: false, error: updateError.message }, { status: 500 });
  }

  const candidates = scored.map(({ cluster, score, verifiedSourceCount }) => {
    const selection = selectionByCluster.get(cluster.id)!;
    const prior = existingCandidateByCluster.get(cluster.id);
    return {
      cluster_id: cluster.id,
      editorial_score: selection.selectionScore,
      status: prior?.status ?? "PENDING",
      score_breakdown: preserveCandidateResearchRescue(prior?.score_breakdown, {
        ...score.breakdown,
        baseEditorialScore: score.score,
        verifiedPublisherFamilies: verifiedSourceCount,
        selectionScore: selection.selectionScore,
        selectionRank: selection.selectionRank,
        selectionTier: selection.selectionTier,
        redundancyPenalty: selection.redundancyPenalty,
        redundancyOf: selection.redundancyOf,
        breakingOverride: selection.breakingOverride,
        selectionReasons: selection.reasons,
      }),
    };
  });
  const candidatesToWrite = candidates.filter((candidate) => {
    const prior = existingCandidateByCluster.get(candidate.cluster_id);
    // Lifecycle state is authoritative even when the numeric score is steady.
    if (prior && prior.status !== candidate.status) return true;
    return shouldPersistNewsroomScore(prior ? {
      score: prior.editorial_score,
      breakdown: prior.score_breakdown as Record<string, unknown> | null,
      status: prior.status,
    } : null, {
      score: candidate.editorial_score,
      breakdown: candidate.score_breakdown,
      status: candidate.status,
    });
  });
  if (candidatesToWrite.length) {
    const { error: candidateError } = await newsroomDb
      .from("news_publish_candidates")
      .upsert(candidatesToWrite, { onConflict: "cluster_id" });
    if (candidateError) return Response.json({ ok: false, error: candidateError.message }, { status: 500 });
  }

  return Response.json({
    ok: true,
    scored: scored.length,
    candidates: candidates.length,
    clusterWrites: clusterUpdatesToWrite.length,
    unchangedClusters: clusterUpdates.length - clusterUpdatesToWrite.length,
    candidateWrites: candidatesToWrite.length,
    unchangedCandidates: candidates.length - candidatesToWrite.length,
    topScore: Math.max(0, ...ranked.map((row) => row.selectionScore)),
    urgent: ranked.filter((row) => row.selectionTier === "urgent").length,
    highPriority: ranked.filter((row) => row.selectionTier === "high").length,
    deprioritized: ranked.filter((row) => row.selectionTier === "deprioritized").length,
    redundancySuppressed: ranked.filter((row) => row.redundancyPenalty > 0).length,
    aiCalls: 0,
    quotaEnforced: false,
  });
}

export const Route = createFileRoute("/api/public/hooks/score-newsroom-stories")({
  server: { handlers: { GET: handler, POST: handler } },
});
