import { supabase } from '@/integrations/supabase/client';
import { billSearchPath } from '@/lib/bill-public-path';
import {
  isAuthorityEntityType,
  type AuthorityEntityType,
} from '@/lib/authority-entity';
import { authorityEntityPath } from '@/lib/authority-entity-paths';
import { isPublicArticleReady } from '@/lib/public-article-readiness';
import { isKeepTxRedSearchOwnedStory } from '@/lib/ktr-search-ownership';

const db = supabase as any;

export type AuthorityRelationshipType =
  | AuthorityEntityType
  | 'bill'
  | 'representative'
  | 'election'
  | 'government'
  | 'article'
  | 'session'
  | 'subject';

/** @deprecated Use AuthorityRelationshipType for relationship graph records. */
export type AuthorityType = AuthorityRelationshipType;

export type RelatedAuthorityItem = {
  type: AuthorityRelationshipType;
  key: string;
  relationship: string;
  score: number;
  title: string;
  description?: string | null;
  href: string;
};

const fallback = (row: any): RelatedAuthorityItem => {
  const labels: Record<AuthorityRelationshipType, string> = {
    'statewide-office': 'Statewide office',
    legislator: 'Legislator',
    candidate: 'Candidate',
    race: 'Election race',
    committee: 'Legislative committee',
    agency: 'Texas agency',
    district: 'District',
    representative: 'Representative',
    election: 'Election',
    government: 'Texas government',
    session: 'Legislative session',
    subject: 'Bill subject',
    article: 'Related news',
    bill: 'Related bill',
  };
  const legacyPaths: Partial<Record<AuthorityRelationshipType, string>> = {
    representative: '/representatives/',
    election: '/elections/races/',
    government: '/texas-government/',
    session: '/texas-legislature/sessions/',
    subject: '/bills',
  };
  const type = row.target_type as AuthorityRelationshipType;
  const href = type === 'subject'
    ? `/bills?q=${encodeURIComponent(String(row.target_key).replaceAll('-', ' '))}`
    : isAuthorityEntityType(type)
      ? authorityEntityPath(type, row.target_key)
      : `${legacyPaths[type] || '/'}${row.target_key}`;

  return {
    type,
    key: row.target_key,
    relationship: row.relationship_type,
    score: row.score,
    title: `${labels[type] || 'Related content'}: ${row.target_key.replaceAll('-', ' ')}`,
    href,
  };
};

// Only the public, SECURITY INVOKER graph edges are cached (not hydrated bills
// or articles). The latter still pass their current readership/quality checks
// on every request, including on a graph hit. This small cache is independent
// of the bill-directory/point-read caches so graph traversal cannot evict them.
const AUTHORITY_GRAPH_TTL_MS = 60_000;
const AUTHORITY_GRAPH_MAX_ENTRIES = 128;
type GraphEntry = { expiresAt: number; promise: Promise<any> };
const publicGraphRows = new Map<string, GraphEntry>();

async function loadAuthorityGraphRows(sourceType: AuthorityRelationshipType, sourceKey: string, limit: number) {
  const { data, error } = await db.rpc('related_authority_content', {
    p_source_type: sourceType,
    p_source_key: sourceKey,
    p_limit: limit,
  });
  if (error) throw error;
  return data;
}

async function getAuthorityGraphRows(sourceType: AuthorityRelationshipType, sourceKey: string, limit: number) {
  // Scope to the existing public route callers and valid slug/limit identities.
  // Unusual inputs keep their original direct read semantics, never alias keys.
  if (!['committee', 'government', 'representative', 'district'].includes(sourceType)
    || !/^[a-z0-9][a-z0-9-]{0,127}$/.test(sourceKey)
    || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
    return loadAuthorityGraphRows(sourceType, sourceKey, limit);
  }
  const key = JSON.stringify([sourceType, sourceKey, limit]);
  const now = Date.now();
  const previous = publicGraphRows.get(key);
  if (previous && previous.expiresAt > now) return previous.promise;
  if (previous) publicGraphRows.delete(key);

  const entry: GraphEntry = {
    expiresAt: now + AUTHORITY_GRAPH_TTL_MS,
    promise: Promise.resolve().then(() => loadAuthorityGraphRows(sourceType, sourceKey, limit)),
  };
  publicGraphRows.set(key, entry);
  while (publicGraphRows.size > AUTHORITY_GRAPH_MAX_ENTRIES) {
    const oldest = publicGraphRows.keys().next().value;
    if (oldest === undefined) break;
    publicGraphRows.delete(oldest);
  }
  try {
    const rows = await entry.promise;
    // Successful [] is authoritative. Null or malformed payloads are not
    // retained; preserve the existing caller behavior for the current result.
    if (!Array.isArray(rows) && publicGraphRows.get(key) === entry) publicGraphRows.delete(key);
    return rows;
  } catch (error) {
    if (publicGraphRows.get(key) === entry) publicGraphRows.delete(key);
    throw error;
  }
}

export async function getRelatedAuthorityContent(
  sourceType: AuthorityRelationshipType,
  sourceKey: string,
  limit = 12,
): Promise<RelatedAuthorityItem[]> {
  const rows = (await getAuthorityGraphRows(sourceType, sourceKey, limit)) ?? [];
  const billIds = rows
    .filter((row: any) => row.target_type === 'bill')
    .map((row: any) => row.target_key);
  const articleIds = rows
    .filter((row: any) => row.target_type === 'article')
    .map((row: any) => row.target_key);
  const [bills, articles] = await Promise.all([
    billIds.length
      ? db
          .from('bills')
          .select(
            'id,legislature_number,session_code,bill_type,bill_number,bill_identifier,caption,current_status_label',
          )
          .in('id', billIds)
      : { data: [] },
    articleIds.length
      ? db
          .from('daily_articles')
          .select('id,title,slug,dek,category,discover_category,kind,source_name,source_url,published_at,content_quality_score,body_json,quality_flags')
          .in('id', articleIds)
      : { data: [] },
  ]);
  const billMap = new Map((bills.data ?? []).map((bill: any) => [bill.id, bill]));
  const articleMap = new Map(
    (articles.data ?? [])
      .filter((article: any) =>
        isPublicArticleReady(article)
        && isKeepTxRedSearchOwnedStory({
          title: article.title ?? '',
          description: article.dek,
          category: article.category,
          source: article.source_name,
          kind: article.kind,
        }),
      )
      .map((article: any) => [article.id, article]),
  );

  return rows.flatMap((row: any): RelatedAuthorityItem[] => {
    if (row.target_type === 'bill' && billMap.has(row.target_key)) {
      const bill: any = billMap.get(row.target_key);
      return [{
        type: 'bill',
        key: row.target_key,
        relationship: row.relationship_type,
        score: row.score,
        title: `${bill.bill_identifier}: ${bill.caption}`,
        description: bill.current_status_label,
        href: billSearchPath(bill),
      }];
    }
    if (row.target_type === 'article') {
      if (!articleMap.has(row.target_key)) return [];
      const article: any = articleMap.get(row.target_key);
      return [{
        type: 'article',
        key: row.target_key,
        relationship: row.relationship_type,
        score: row.score,
        title: article.title,
        description: article.dek,
        href: `/news/${article.slug}`,
      }];
    }
    return [fallback(row)];
  });
}
