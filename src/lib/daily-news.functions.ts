import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { dedupeByTitle } from "@/lib/title-similarity";
import { meetsArticleMainWordCount } from "@/lib/article-length";
import { isPublicArticleReady } from "@/lib/public-article-readiness";
import { isKeepTxRedSearchOwnedStory } from "@/lib/ktr-search-ownership";
import { isPublicBreaking, PUBLIC_BREAKING_WINDOW_MS } from "@/lib/public-breaking";
import { isCurrentNewsCandidate, CURRENT_NEWS_WINDOW_DAYS } from "@/lib/current-news-freshness";
import { isEligiblePreviousReport } from "@/lib/newsroom-presentation";
import { newsroomCardDek } from "@/lib/newsroom-card-dek";

export type DailyArticle = {
  slug: string;
  category: string;
  title: string;
  dek: string;
  cardDek?: string;
  author: string;
  source_name: string | null;
  source_url: string | null;
  image_url: string | null;
  image_hash: string | null;
  image_generation_status?: string | null;
  image_category: string | null;
  featured_image_url: string | null;
  image_alt_text?: string | null;
  seo_headline: string | null;
  discover_category: string | null;
  seo_keywords: string[] | null;
  ctr_score: number | null;
  headline_variants: { a: string; b: string } | null;
  published_at: string;
  kind?: string | null;
  score?: number | null;
  is_breaking?: boolean | null;
};

type DailyArticleRow = DailyArticle & {
  body_json?: unknown;
  quality_flags?: string[] | null;
  content_quality_score?: number | null;
};

const ARTICLE_PAGE_SIZE = 100;
const DAILY_ARTICLE_SELECT = "slug,category,title,dek,author,source_name,source_url,image_url,image_hash,image_category,image_generation_status,featured_image_url,image_alt_text,seo_headline,discover_category,seo_keywords,ctr_score,headline_variants,published_at,kind,score,is_breaking,body_json,quality_flags,content_quality_score";

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function stripPrivateFields(rows: DailyArticleRow[], currentNewsOnly = false, includeCardDek = currentNewsOnly): DailyArticle[] {
  return rows
    .filter((article) =>
      (!currentNewsOnly || isCurrentNewsCandidate(article))
      && isPublicArticleReady(article)
      && isKeepTxRedSearchOwnedStory({
        title: article.title,
        description: article.dek,
        category: article.category,
        source: article.source_name,
        kind: article.kind,
      })
      && meetsArticleMainWordCount(article.kind, article.body_json as never),
    )
    .map(({ body_json: bodyJson, quality_flags: _qualityFlags, content_quality_score: _qualityScore, ...article }) => ({
      ...article,
      ...(includeCardDek ? { cardDek: newsroomCardDek(article.dek, bodyJson) } : {}),
    }));
}

async function loadPublishedDailyArticles(limit: number, currentNewsOnly = false, onUnavailable?: () => void): Promise<DailyArticle[]> {
  const supabase = getSupabaseClient();
  if (limit <= 0) return [];
  if (!supabase) { onUnavailable?.(); return []; }

  const rows: DailyArticleRow[] = [];
  const cutoff = currentNewsOnly
    ? new Date(Date.now() - CURRENT_NEWS_WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString()
    : null;
  for (let from = 0; from < limit; from += ARTICLE_PAGE_SIZE) {
    const pageSize = Math.min(ARTICLE_PAGE_SIZE, limit - from);
    let query = supabase.from("daily_articles").select(DAILY_ARTICLE_SELECT);
    if (cutoff) query = query.gte("published_at", cutoff);
    const { data, error } = await query
      .order("published_at", { ascending: false })
      .order("slug", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      console.error("loadPublishedDailyArticles failed", error);
      onUnavailable?.();
      return [];
    }

    const page = (data ?? []) as DailyArticleRow[];
    rows.push(...page);
    if (page.length < pageSize) break;
  }

  return stripPrivateFields(rows, currentNewsOnly);
}

async function loadFreshBreakingArticles(limit = 12, onUnavailable?: () => void): Promise<DailyArticle[]> {
  const supabase = getSupabaseClient();
  if (limit <= 0) return [];
  if (!supabase) { onUnavailable?.(); return []; }

  const cutoff = new Date(Date.now() - PUBLIC_BREAKING_WINDOW_MS).toISOString();
  const { data, error } = await supabase
    .from("daily_articles")
    .select(DAILY_ARTICLE_SELECT)
    .eq("is_breaking", true)
    .gte("published_at", cutoff)
    .order("published_at", { ascending: false })
    .order("slug", { ascending: true })
    .limit(limit);

  if (error) {
    console.error("loadFreshBreakingArticles failed", error);
    onUnavailable?.();
    return [];
  }

  return stripPrivateFields((data ?? []) as DailyArticleRow[], true).filter((article) => isPublicBreaking(article));
}

export const getDailyArticles = createServerFn({ method: "GET" }).handler(async () => {
  let dailyUnavailable = false;
  let breakingUnavailable = false;
  const [rawDaily, freshBreaking] = await Promise.all([
    loadPublishedDailyArticles(80, true, () => { dailyUnavailable = true; }),
    loadFreshBreakingArticles(12, () => { breakingUnavailable = true; }),
  ]);

  const dailyRotated = rawDaily.map((article) => ({
    ...article,
    is_breaking: isPublicBreaking(article),
  }));

  const merged = dedupeByTitle([...freshBreaking, ...dailyRotated]).slice(0, 30);
  return {
    articles: merged,
    readStatus: dailyUnavailable && breakingUnavailable ? "unavailable" as const
      : dailyUnavailable || breakingUnavailable ? "partial" as const : "complete" as const,
    checkedAt: new Date().toISOString(),
  };
});


// Separate, bounded historical discovery. Only already-published, source-backed
// and public-ready newsroom reporting is returned; this never changes its date
// or allows restored URLs into the latest feed. Query strictly before the 7-day
// current-news window to avoid merging current and historical products.
export const getRecentNewsArchive = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = getSupabaseClient();
  if (!supabase) return { articles: [] as DailyArticle[] };

  const currentCutoff = new Date(Date.now() - CURRENT_NEWS_WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const historyFloor = new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("daily_articles")
    .select(DAILY_ARTICLE_SELECT)
    .eq("kind", "news")
    .gte("published_at", historyFloor)
    .lt("published_at", currentCutoff)
    .order("published_at", { ascending: false })
    .order("slug", { ascending: true })
    .limit(120);

  if (error) {
    console.error("getRecentNewsArchive failed", error);
    return { articles: [] as DailyArticle[] };
  }

  const eligible = ((data ?? []) as DailyArticleRow[]).filter(isEligiblePreviousReport);
  return { articles: dedupeByTitle(stripPrivateFields(eligible, false, true)).slice(0, 36) };
});

export const getPublishedAuthorArticles = createServerFn({ method: "GET" }).handler(async () => {
  const articles = dedupeByTitle(await loadPublishedDailyArticles(5000));
  return { articles };
});
