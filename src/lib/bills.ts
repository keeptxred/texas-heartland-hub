import { supabase } from '@/integrations/supabase/client';
import {
  TEXAS_HOUSE_MEMBERS,
  TEXAS_SENATE_MEMBERS,
  representativeSlug,
} from '@/data/representatives';
import { billSearchPath } from '@/lib/bill-public-path';
import { cachedPublicBill } from '@/lib/public-bill-cache';

import { boundBillDirectoryRequest } from '@/lib/bill-directory-transport';
import { observeDefaultBillDirectoryRead } from '@/lib/bill-directory-diagnostics';

const db = supabase as any;
export const SITE_URL = 'https://keeptxred.com';

export type Bill = {
  id: string;
  legislature_number: number;
  session_code: string;
  bill_type: string;
  bill_number: number;
  bill_identifier: string;
  chamber: 'house' | 'senate' | 'joint';
  caption: string;
  short_title?: string | null;
  description?: string | null;
  summary?: string | null;
  plain_language_summary?: string | null;
  current_status_code: string;
  current_status_label: string;
  current_status_description?: string | null;
  current_chamber?: string | null;
  introduced_date?: string | null;
  last_action_date?: string | null;
  passed_house_date?: string | null;
  passed_senate_date?: string | null;
  sent_to_governor_date?: string | null;
  signed_date?: string | null;
  effective_date?: string | null;
  vetoed_date?: string | null;
  became_law: boolean;
  source_url?: string | null;
  bill_text_url?: string | null;
  fiscal_note_url?: string | null;
  analysis_url?: string | null;
  last_synced_at?: string | null;
};

export type BillListFilters = {
  search?: string;
  status?: string;
  legislature?: number;
  chamber?: string;
  billType?: string;
  sessionCode?: string;
  sponsor?: string;
  sort?: 'latest' | 'oldest' | 'bill-number';
  kind?: 'substantive' | 'resolutions' | 'all';
  limit?: number;
  offset?: number;
};

const STATUS_GROUPS: Record<string, string[]> = {
  filed: ['filed', 'introduced', 'received-by-secretary-of-senate'],
  'in-committee': ['in-committee', 'referred-to-committee', 'scheduled-for-hearing', 'reported-from-committee'],
  passed: ['passed', 'passed-house', 'passed-senate', 'passed-both-chambers', 'enrolled'],
  'sent-to-governor': ['sent-to-governor', 'presented-to-governor'],
  signed: ['signed', 'became-law', 'effective'],
  adopted: ['adopted', 'signed-resolution', 'proposed-amendment'],
  vetoed: ['vetoed'],
};

const STATE_LEGISLATORS = [...TEXAS_HOUSE_MEMBERS, ...TEXAS_SENATE_MEMBERS];

const normalizePersonToken = (value = '') =>
  value
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');

const districtNumber = (value?: string | null) => value?.match(/\d+/)?.[0] ?? null;

function lastNameMatches(fullName: string, storedName: string) {
  const full = normalizePersonToken(fullName);
  const stored = normalizePersonToken(storedName);
  return Boolean(stored) && (full.endsWith(stored) || representativeSlug(fullName).endsWith(`-${representativeSlug(storedName)}`));
}

function resolveSponsorIdentity(sponsor: any) {
  if (!sponsor?.sponsor_name) return sponsor;

  const storedSlug = sponsor.sponsor_slug || representativeSlug(sponsor.sponsor_name);
  const exact = STATE_LEGISLATORS.find((member) => representativeSlug(member.name) === storedSlug);
  if (exact) {
    return {
      ...sponsor,
      sponsor_name: exact.name,
      sponsor_slug: representativeSlug(exact.name),
      party: sponsor.party || exact.party,
      district: sponsor.district || exact.district,
    };
  }

  const allMatches = STATE_LEGISLATORS.filter((member) => lastNameMatches(member.name, sponsor.sponsor_name));
  const storedDistrict = districtNumber(sponsor.district);
  let match: (typeof STATE_LEGISLATORS)[number] | undefined;

  if (storedDistrict) {
    const districtMatches = allMatches.filter((member) => districtNumber(member.district) === storedDistrict);
    if (districtMatches.length === 1) match = districtMatches[0];
  }

  if (!match && sponsor.chamber) {
    const chamberMatches = allMatches.filter((member) =>
      sponsor.chamber === 'senate'
        ? member.office === 'Texas Senate'
        : sponsor.chamber === 'house'
          ? member.office === 'Texas House'
          : true,
    );
    if (chamberMatches.length === 1) match = chamberMatches[0];
  }

  if (!match && allMatches.length === 1) match = allMatches[0];
  if (!match) return sponsor;

  return {
    ...sponsor,
    sponsor_name: match.name,
    sponsor_slug: representativeSlug(match.name),
    party: sponsor.party || match.party,
    district: sponsor.district || match.district,
  };
}

export const canonicalBillPath = (
  bill: Pick<Bill, 'legislature_number' | 'bill_type' | 'bill_number'> & Partial<Pick<Bill, 'session_code'>>,
) => billSearchPath(bill);

export const normalizeBillType = (value: string) => value.trim().toLowerCase();
export const normalizeStatus = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const BILL_LIST_COLUMNS = 'id,legislature_number,session_code,bill_type,bill_number,bill_identifier,chamber,caption,current_status_code,current_status_label,last_action_date,became_law,last_synced_at';
const INDEX_FIRST_BILL_PAGE_OFFSET = 480;

/** Coalesce the heavily linked public landing page, not arbitrary searches.
 * Preserve exact counts and fail closed on cold-query failures. Never replay a
 * canceled database statement or substitute fabricated/stale results. */
export async function listBills(filters: BillListFilters = {}): Promise<{ bills: Bill[]; count: number }> {
  const { search = '', status = '', legislature, chamber = '', billType = '', kind = 'all',
    sessionCode = '', sponsor = '', sort = 'latest', limit = 24, offset = 0 } = filters;
  if (!search && !status && !legislature && !chamber && !billType && !sessionCode && !sponsor &&
      kind === 'substantive' && sort === 'latest' && limit === 24 && offset === 0) {
    return cachedPublicBill('directory:substantive:latest:first24', () => observeDefaultBillDirectoryRead(() => loadBills(filters, true)), 60_000,
      value => Number.isSafeInteger(value.count) && value.count > 0 &&
        value.bills.length === Math.min(value.count, 24));
  }
  // Scope the short public cache to the observed committee/chamber cohort.
  // Initially admit only shallow page-aligned 24-row requests.
  if (!search && !legislature && !billType && !sessionCode && !sponsor &&
      status === 'in-committee' && (chamber === 'house' || chamber === 'senate') &&
      kind === 'substantive' && sort === 'latest' && limit === 24 &&
      Number.isSafeInteger(offset) && offset >= 0 && offset < INDEX_FIRST_BILL_PAGE_OFFSET && offset % limit === 0) {
    return cachedPublicBill(`directory:substantive:latest:committee:${chamber}:${offset}`,
      () => loadBills(filters), 15_000,
      value => Number.isSafeInteger(value.count) && value.count > 0 &&
        value.bills.length === Math.max(0, Math.min(value.count - offset, limit)));
  }
  return loadBills(filters);
}

async function loadBills({ search = '', status = '', legislature, chamber = '', billType = '', kind = 'all', sessionCode = '', sponsor = '', sort = 'latest', limit = 24, offset = 0 }: BillListFilters = {}, requireExactDefaultFirst = false): Promise<{ bills: Bill[]; count: number }> {
  // Official subjects and sponsors are matched in the database, under RLS.
  // An exact windowed count accompanies the paginated result set.
  if (search.trim() || sponsor.trim()) {
    const safeSearch = search.replace(/[,%()]/g, ' ').trim().slice(0, 120);
    const safeSponsor = sponsor.replace(/[,%()]/g, ' ').trim().slice(0, 120);
    const statusCodes = status ? (STATUS_GROUPS[status] ?? [status]) : null;
    // The search/sponsor RPC is also required page data: use the same bounded
    // no-replay transport contract as ordinary listings. An abort may not
    // interrupt an already-started database statement.
    const searchSignal = AbortSignal.timeout(10_000);
    const { data: rows, error } = await db.rpc('ktr_bill_search_page', {
      p_query: safeSearch,
      p_sponsor: safeSponsor,
      p_status_codes: statusCodes,
      p_legislature: legislature || null,
      p_session: sessionCode,
      p_chamber: chamber,
      p_bill_type: billType,
      p_kind: kind,
      p_sort: sort,
      p_limit: limit,
      p_offset: offset,
    }).retry(false).abortSignal(searchSignal);
    searchSignal.throwIfAborted();
    if (error) throw error;
    return {
      bills: ((rows ?? []) as Array<{ bill: Bill; total_count: number }>).map((row) => row.bill),
      count: Number(rows?.[0]?.total_count ?? 0),
    };
  }

  // One snapshot for the observed deep substantive committee cohort.
  // A successful empty page retains the exact total; never replay failures.
  if (!search && !sponsor && !legislature && !billType && !sessionCode &&
      status === 'in-committee' && (chamber === 'house' || chamber === 'senate') &&
      kind === 'substantive' && sort === 'latest' && limit === 24 &&
      Number.isSafeInteger(offset) && offset >= INDEX_FIRST_BILL_PAGE_OFFSET && offset % limit === 0) {
    const signal = AbortSignal.timeout(10_000);
    const { data, error } = await db.rpc('ktr_bill_deep_committee_page', {
      p_chamber: chamber,
      p_offset: offset,
    }).retry(false).abortSignal(signal);
    signal.throwIfAborted();
    if (error) throw error;
    if (!data || !Number.isSafeInteger(data.count) || data.count < 0 ||
        !Array.isArray(data.bills) || data.bills.length !== Math.max(0, Math.min(limit, data.count - offset)) ||
        data.bills.some((bill: Bill) => !bill?.id) ||
        new Set(data.bills.map((bill: Bill) => bill.id)).size !== data.bills.length) {
      throw new Error('Invalid exact deep committee page response');
    }
    return { bills: data.bills as Bill[], count: data.count };
  }

  // Use indexed IDs for deep directory, legislature, chamber/status and
  // status-only pages where measured index scans avoid thousands of wide
  // row fetches. Preserve exact counts for correct final-page navigation.
  // Searches, bill-type filters and unprofiled combinations stay unchanged.
  const indexedDirectory = !status && !legislature && !billType && kind === 'all';
  const indexedLegislature = Boolean(legislature) && !status && !chamber && !billType && kind === 'all';
  const indexedChamberStatus = Boolean(status && chamber) && !legislature && !billType && kind === 'all';
  const indexedStatusOnly = Boolean(status) && !chamber && !legislature && !billType && kind === 'all';
  // The public /bills route defaults to substantive HB/SB measures. On deep
  // pages its filters were using a full wide-row range rather than the tested
  // index-first ID/hydration path, even for page 315+ requests. Project only
  // the ordered IDs first; the 24-row hydration preserves exact page content.
  const indexedSubstantive = kind === 'substantive' && !billType;
  const indexFirst = sort === 'latest' && !sessionCode && offset >= INDEX_FIRST_BILL_PAGE_OFFSET && !search &&
    (indexedDirectory || indexedLegislature || indexedChamberStatus || indexedStatusOnly || indexedSubstantive);
  // One deadline covers selection, the known 416 count recovery, and
  // hydration for every ordinary public directory listing. Search RPCs use
  // their own equivalent one-request deadline above.
  // There is no retry for a timeout or gateway/unknown error. Transport abort
  // does not guarantee cancellation of already-started database work.
  const directorySignal = AbortSignal.timeout(10_000);
  let query = db
    .from('bills')
    .select(indexFirst ? 'id' : BILL_LIST_COLUMNS, { count: 'exact' })
    .eq('is_active', true)
    .order(sort === 'bill-number' ? 'bill_number' : 'last_action_date', { ascending: sort !== 'latest', nullsFirst: false })
    .order('id', { ascending: true })
    .range(offset, offset + limit - 1);
  if (status) {
    const codes = STATUS_GROUPS[status];
    query = codes?.length ? query.in('current_status_code', codes) : query.eq('current_status_code', status);
  }
  // A direct HCR/SJR/SR identifier must work even when the home directory defaults to statutes.
  const directResolutionLookup = /^(?:hcr|scr|hjr|sjr|hr|sr)\s*\d+\b/i.test(search.trim());
  if (kind === 'substantive' && !directResolutionLookup) query = query.in('bill_type', ['hb', 'sb']);
  if (kind === 'resolutions') query = query.in('bill_type', ['hcr', 'scr', 'hr', 'sr', 'hjr', 'sjr']);
  if (legislature) query = query.eq('legislature_number', legislature);
  if (sessionCode) query = query.eq('session_code', sessionCode.toUpperCase());
  if (chamber) query = query.eq('chamber', chamber);
  if (billType) query = query.eq('bill_type', normalizeBillType(billType));
  if (search) {
    const safe = search.replace(/[,%()]/g, ' ').trim();
    query = query.or(`bill_identifier.ilike.%${safe}%,caption.ilike.%${safe}%`);
  }
  const { data, error, count } = await query.retry(false).abortSignal(directorySignal);
  // A response that arrives after the budget cannot become a healthy page.
  directorySignal.throwIfAborted();
  const validCount = (value: unknown): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
  if (error) {
    // PGRST103 alone denotes a potentially out-of-range page. Use the same
    // deadline and exact count; an in-range or incomplete probe is not a 404.
    if (offset > 0 && error.code === 'PGRST103') {
      const probe = await query.range(0, 0).retry(false).abortSignal(directorySignal);
      directorySignal.throwIfAborted();
      if (probe.error) throw probe.error;
      if (!validCount(probe.count) || offset < probe.count) {
        throw error;
      }
      return { bills: [], count: probe.count };
    }
    throw error;
  }
  if (!indexFirst) {
    // A canonical default cache miss must not render a fabricated empty or
    // partial page when the exact count/rows are missing or inconsistent.
    // A legitimate zero is valid and remains uncached by the existing policy.
    if (requireExactDefaultFirst && (!validCount(count) || !Array.isArray(data) || data.length !== Math.min(count, limit))) {
      throw new Error("Default Bills exact result incomplete");
    }
    return { bills: (data ?? []) as Bill[], count: count ?? 0 };
  }

  const ids = (data ?? []).map((row: { id: string }) => row.id);
  if (!ids.length) return { bills: [] as Bill[], count: count ?? 0 };

  const hydration = db
    .from('bills')
    .select(BILL_LIST_COLUMNS)
    .in('id', ids);
  const { data: fullRows, error: hydrationError } = await hydration.retry(false).abortSignal(directorySignal);
  directorySignal.throwIfAborted();
  if (hydrationError) throw hydrationError;

  // PostgREST .in() does not promise ID order. Keep the original stable
  // last_action_date DESC NULLS LAST, id ASC order from the indexed page.
  const byId = new Map<string, Bill>(((fullRows ?? []) as Bill[]).map((row) => [row.id, row]));
  const bills = ids.map((id: string) => byId.get(id)).filter((row: Bill | undefined): row is Bill => Boolean(row));
  return { bills, count: count ?? 0 };
}

let filterOptionsPromise: Promise<any> | null = null;
let filterOptionsExpiresAt = 0;

export async function getBillFilterOptions() {
  if (filterOptionsPromise && Date.now() < filterOptionsExpiresAt) return filterOptionsPromise;
  const request = (async () => {
  const { data, error } = await boundBillDirectoryRequest(db.rpc('list_active_bill_filter_options'), 2_000);
  if (error) throw error;
  const rows = data ?? [];
  const legislatures = [...new Map(rows.map((row: any) => [row.legislature_number, { value: row.legislature_number, label: `${row.legislature_number}th Legislature${row.session_code ? ` · ${row.session_code}` : ''}` }])).values()];
  const billTypes = [...new Set(rows.map((row: any) => row.bill_type).filter(Boolean))].sort();
  const chambers = [...new Set(rows.map((row: any) => row.chamber).filter(Boolean))].sort();
  const sessions = [...new Set(rows.map((row: any) => String(row.session_code ?? '').toUpperCase()).filter(Boolean))].sort();
  return { legislatures, billTypes, chambers, sessions };
  })();
  filterOptionsPromise = request;
  filterOptionsExpiresAt = Date.now() + 5 * 60 * 1000;
  try { return await request; }
  catch (error) {
    if (filterOptionsPromise === request) filterOptionsPromise = null;
    throw error;
  }
}

export async function getBill(legislature: number, billType: string, billNumber: number) {
  // Public records are shared across readers. Short TTL reduces repeated
  // point-lookups while retaining updates during an active session.
  return cachedPublicBill(`bill:${legislature}:${normalizeBillType(billType)}:${billNumber}`, async () => {
    const { data, error } = await db
      .from('bills')
      .select('*')
      .eq('legislature_number', legislature)
      .eq('session_code', 'R')
      .eq('bill_type', normalizeBillType(billType))
      .eq('bill_number', billNumber)
      .eq('is_active', true)
      .maybeSingle();
    if (error) throw error;
    return (data as Bill | null) ?? null;
  }, 120_000);
}

export type BillEditorialEnrichment = {
  plain_language_summary?: string | null;
  what_changes?: string | null;
  who_is_affected?: string | null;
  effective_date_explanation?: string | null;
  limitations?: string | null;
  source_urls?: string[] | null;
  source_notes?: string | null;
  reviewed_at?: string | null;
};

export async function getBillEditorialEnrichment(billId: string) {
  try {
    return await cachedPublicBill(`bill-approved-editorial:${billId}`, async () => {
      const { data, error } = await db
        .from('bill_editorial_enrichments')
        .select('plain_language_summary,what_changes,who_is_affected,effective_date_explanation,limitations,source_urls,source_notes,reviewed_at')
        .eq('bill_id', billId)
        .eq('review_status', 'approved')
        .maybeSingle();
      if (error) throw error;
      return (data as BillEditorialEnrichment | null) ?? null;
    }, 120_000);
  } catch (error: any) {
    console.error(`getBillEditorialEnrichment failed for bill ${billId}:`, error?.message ?? error);
    return null;
  }
}

export type BillRelationLoadOptions = {
  includeEditorialRelations?: boolean;
};

async function loadBillRelations(billId: string, options: BillRelationLoadOptions = {}) {
  const includeEditorialRelations = options.includeEditorialRelations ?? true;
  let failed = false;
  const safe = async (label: string, build: () => any) => {
    try {
      const { data, error } = await build();
      if (error) { failed = true; console.error(`getBillRelations(${label}) failed for bill ${billId}:`, error.message ?? error); return { data: [] }; }
      return { data: data ?? [] };
    } catch (error: any) {
      failed = true;
      console.error(`getBillRelations(${label}) threw for bill ${billId}:`, error?.message ?? error);
      return { data: [] };
    }
  };
  const [sponsors, actions, committees, documents, subjects, articles] = await Promise.all([
    safe('sponsors', () => db.from('bill_sponsors').select('*').eq('bill_id', billId).order('sequence')),
    safe('actions', () => db.from('bill_actions').select('*,legislative_committees(committee_name,committee_slug,chamber)').eq('bill_id', billId).order('action_date', { ascending: false }).order('action_sequence', { ascending: false })),
    safe('committees', () => db.from('bill_committee_history').select('*,legislative_committees(committee_slug)').eq('bill_id', billId).order('sequence')),
    safe('documents', () => db.from('bill_documents').select('*').eq('bill_id', billId).order('document_date', { ascending: false })),
    includeEditorialRelations
      ? safe('subjects', () => db.from('bill_subject_relationships').select('bill_subjects(*)').eq('bill_id', billId))
      : Promise.resolve({ data: [] }),
    includeEditorialRelations
      ? safe('articles', () => db.from('bill_article_relationships').select('relationship_type,confidence,is_manual,daily_articles(id,title,slug,dek,published_at,image_url)').eq('bill_id', billId).order('is_manual', { ascending: false }).order('confidence', { ascending: false }).limit(8))
      : Promise.resolve({ data: [] }),
  ]);
  return {
    sponsors: (sponsors.data ?? []).map(resolveSponsorIdentity),
    actions: actions.data ?? [],
    committees: committees.data ?? [],
    documents: documents.data ?? [],
    subjects: (subjects.data ?? []).map((row: any) => row.bill_subjects).filter(Boolean),
    articles: (articles.data ?? [])
      .map((row: any) => (row.daily_articles ? { ...row.daily_articles, excerpt: row.daily_articles.dek, relationship_type: row.relationship_type } : null))
      .filter((row: any) => row?.id),
    _failed: failed,
  };
}

export async function getBillRelations(billId: string, options: BillRelationLoadOptions = {}) {
  const includeEditorial = options.includeEditorialRelations ?? true;
  const result = await cachedPublicBill(
    `bill-relations:${billId}:${includeEditorial}`,
    () => loadBillRelations(billId, options),
    120_000,
    (value) => !value._failed,
  );
  const { _failed, ...relations } = result;
  return relations;
}

async function loadRepresentativeLegislation(sponsorSlug: string) {
  const directoryRepresentative = STATE_LEGISLATORS.find((member) => representativeSlug(member.name) === sponsorSlug);
  const possibleSlugs = new Set([sponsorSlug]);
  if (directoryRepresentative) {
    const nameParts = directoryRepresentative.name.trim().split(/\s+/);
    possibleSlugs.add(representativeSlug(nameParts[nameParts.length - 1]));
  }

  const query = db
    .from('bill_sponsors')
    .select('id,bill_id,sponsor_name,sponsor_slug,sponsor_role,chamber,party,district')
    .in('sponsor_slug', [...possibleSlugs])
    .order('date_added', { ascending: false })
    .limit(100);
  let { data, error } = await query;
  if (error && (error.code === '57014' || error.message?.includes('statement timeout'))) {
    const retry = await query;
    data = retry.data;
    error = retry.error;
  }
  if (error) throw error;
  // Apply ORDER BY/LIMIT before fetching bill details. The former embedded
  // relation joined every matching sponsor before limiting to 100 records.
  const sponsorRows = data ?? [];
  const ids = [...new Set(sponsorRows.map((row: any) => row.bill_id).filter(Boolean))];
  let billsById = new Map<string, any>();
  if (ids.length) {
    const hydration = db
      .from('bills')
      .select('id,legislature_number,session_code,bill_type,bill_number,bill_identifier,caption,current_status_label,last_action_date,became_law')
      .in('id', ids);
    let { data: billRows, error: billError } = await hydration;
    if (billError && (billError.code === '57014' || billError.message?.includes('statement timeout'))) {
      const retry = await hydration;
      billRows = retry.data;
      billError = retry.error;
    }
    if (billError) throw billError;
    billsById = new Map((billRows ?? []).map((bill: any) => [bill.id, bill]));
  }
  const rows = sponsorRows.map((row: any) =>
    resolveSponsorIdentity({ ...row, bills: billsById.get(row.bill_id) ?? null })
  );
  const identity = rows[0] ?? (directoryRepresentative ? resolveSponsorIdentity({
    sponsor_name: directoryRepresentative.name,
    sponsor_slug: representativeSlug(directoryRepresentative.name),
    chamber: directoryRepresentative.office === 'Texas Senate' ? 'senate' : 'house',
    party: directoryRepresentative.party,
    district: directoryRepresentative.district,
  }) : null);
  const bills = [...new Map(
    rows
      .map((row: any) => row.bills)
      .filter(Boolean)
      .map((bill: any) => [bill.id, bill]),
  ).values()];
  return { identity, bills };
}

export async function getRepresentativeLegislation(sponsorSlug: string) {
  return cachedPublicBill(
    `representative-legislation:${sponsorSlug}`,
    () => loadRepresentativeLegislation(sponsorSlug),
    120_000,
  );
}

export function billJsonLd(bill: Bill, sponsors: any[], actions: any[]) {
  const url = `${SITE_URL}${canonicalBillPath(bill)}`;
  const billType = bill.bill_type.toLowerCase();
  const people = sponsors.map((sponsor) => ({
    '@type': 'Person',
    '@id': sponsor.sponsor_slug ? `${SITE_URL}/representatives/${sponsor.sponsor_slug}#person` : undefined,
    name: sponsor.sponsor_name,
    url: sponsor.sponsor_slug ? `${SITE_URL}/representatives/${sponsor.sponsor_slug}` : undefined,
  }));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': `${url}#webpage`, url,
        name: `${bill.bill_identifier} Texas Legislature: Status, Sponsors and History`,
        description: bill.plain_language_summary || bill.summary || bill.caption,
        dateModified: bill.last_synced_at || bill.last_action_date || undefined,
        breadcrumb: { '@id': `${url}#breadcrumb` },
        mainEntity: { '@id': `${url}#legislation` },
      },
      {
        '@type': 'Legislation', '@id': `${url}#legislation`, name: bill.caption,
        alternateName: bill.bill_identifier, legislationIdentifier: bill.bill_identifier,
        legislationType: bill.bill_type.toUpperCase(), legislationJurisdiction: { '@type': 'AdministrativeArea', name: 'Texas' },
        description: bill.plain_language_summary || bill.summary || bill.caption,
        dateCreated: bill.introduced_date || undefined, dateModified: bill.last_action_date || undefined,
        legislationDate: bill.signed_date || bill.last_action_date || undefined,
        sponsor: people.length ? people : undefined, url, sameAs: bill.source_url || undefined,
        subjectOf: actions.length ? actions.slice(0, 10).map((action) => ({ '@type': 'Event', name: action.action_text, startDate: action.action_date })) : undefined,
      },
      {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Bills', item: `${SITE_URL}/bills` },
          { '@type': 'ListItem', position: 3, name: `${bill.legislature_number}th Legislature`, item: `${SITE_URL}/bills/texas/${bill.legislature_number}` },
          { '@type': 'ListItem', position: 4, name: `${bill.bill_type.toUpperCase()} bills`, item: `${SITE_URL}/bills/texas/${bill.legislature_number}/${billType}` },
          { '@type': 'ListItem', position: 5, name: bill.bill_identifier, item: url },
        ],
      },
      ...people,
    ].map((entry) => Object.fromEntries(Object.entries(entry).filter(([, value]) => value !== undefined))),
  };
}
