import { createFileRoute, Link, notFound, stripSearchParams } from '@tanstack/react-router';
import { useCallback, useEffect, useState } from 'react';
import { billSearchKey, parseBillSearchKey } from '@/lib/bill-public-path';
import { BillDetailPanel } from '@/components/bills/BillDetailPanel';
import { Search, Landmark, Scale, FileCheck2 } from 'lucide-react';
import { listBills, getBillFilterOptions, SITE_URL } from '@/lib/bills';
import { loadBillDirectoryData, loadOptionalBillFilterOptions } from '@/lib/bills-filter-resilience';

type BillSearch = {
  q: string;
  status: string;
  legislature: number;
  chamber: string;
  billType: string;
  // Optional in the typed URL contract so existing cross-site /bills links
  // do not have to repeat default values. validateSearch populates defaults.
  session?: string;
  sponsor?: string;
  sort?: 'latest' | 'oldest' | 'bill-number';
  kind?: 'substantive' | 'resolutions' | 'all';
  page: number;
};

const DEFAULT_SEARCH: BillSearch = {
  q: '',
  status: '',
  legislature: 0,
  chamber: '',
  billType: '',
  session: '',
  sponsor: '',
  sort: 'latest',
  kind: 'substantive',
  page: 1,
};

function hasBillFilters(search: BillSearch) {
  return Boolean(search.q || search.status || search.legislature || search.chamber || search.billType || search.session || search.sponsor || (search.sort && search.sort !== 'latest') || (search.kind && search.kind !== 'substantive'));
}

function paginationPages(current: number, total: number): number[] {
  return [...new Set([1, current - 2, current - 1, current, current + 1, current + 2, total])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
}

const billSessionLabel = (legislature: number, sessionCode?: string | null) => {
  const code = String(sessionCode || 'R').trim().toUpperCase() || 'R';
  if (code === 'R') return `${legislature}(R) · Regular Session`;
  if (/^\d+$/.test(code)) {
    const number = Number(code);
    const suffix = number % 100 >= 11 && number % 100 <= 13 ? 'th' : number % 10 === 1 ? 'st' : number % 10 === 2 ? 'nd' : number % 10 === 3 ? 'rd' : 'th';
    return `${legislature}(${code}) · ${number}${suffix} Called Session`;
  }
  return `${legislature}(${code}) · Session ${code}`;
};

export const Route = createFileRoute('/bills/')({
  validateSearch: (search: Record<string, unknown>): BillSearch => ({
    q: typeof search.q === 'string' ? search.q.slice(0, 100) : '',
    status: typeof search.status === 'string' ? search.status.slice(0, 60) : '',
    legislature: Math.max(0, Number(search.legislature) || 0),
    chamber: typeof search.chamber === 'string' ? search.chamber.slice(0, 20) : '',
    billType: typeof search.billType === 'string' ? search.billType.slice(0, 20) : '',
    sponsor: typeof search.sponsor === 'string' ? search.sponsor.trim().slice(0, 90) : '',
    session: typeof search.session === 'string' && /^(R|[1-9])$/i.test(search.session) ? search.session.toUpperCase() : '',
    sort: search.sort === 'oldest' || search.sort === 'bill-number' ? search.sort : 'latest',
    kind: search.kind === 'all' || search.kind === 'resolutions' ? search.kind : 'substantive',
    page: Math.max(1, Number(search.page) || 1),
  }),
  search: {
    middlewares: [stripSearchParams(DEFAULT_SEARCH)],
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    // Canonical first-page results must be valid before optional facets:
    // a failed cold cache miss must not launch unnecessary optional work.
    // The existing healthy cache hit resolves immediately, retaining its TTL.
    // Deep default, status-only and house/senate-only latest substantive
    // pages validate mandatory exact results before optional facets.
    // Combined filters and other shallow filters retain concurrency.
    const defaultFirstPage = deps.page === 1 && !hasBillFilters(deps);
    const deepMandatoryFirst = Number.isSafeInteger(deps.page) && deps.page >= 21 &&
      (!hasBillFilters({ ...deps, status: '' }) ||
        (!deps.status && (deps.chamber === 'house' || deps.chamber === 'senate') &&
          !hasBillFilters({ ...deps, chamber: '' })));
    const mandatoryFirst = defaultFirstPage || deepMandatoryFirst;
    const loadRequired = async () => {
      const results = await listBills({
        search: deps.q,
        status: deps.status,
        legislature: deps.legislature || undefined,
        chamber: deps.chamber,
        billType: deps.billType,
        sessionCode: deps.session,
        sponsor: deps.sponsor,
        sort: deps.sort,
        kind: deps.kind,
        limit: 24,
        offset: (deps.page - 1) * 24,
      });
      const maxPage = Math.max(1, Math.ceil(results.count / 24));
      if (deps.page > maxPage) throw notFound();
      return results;
    };
    const [results, options] = await loadBillDirectoryData(
      loadRequired, () => loadOptionalBillFilterOptions(getBillFilterOptions), mandatoryFirst,
    );
    return { ...results, options, search: deps };
  },
  pendingComponent: () => (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">Loading Texas bills…</div>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-destructive/40 bg-card p-8">
        <h1 className="text-2xl font-bold">Texas bills are temporarily unavailable</h1>
        <p className="mt-3 text-muted-foreground">The synchronized bill records could not be loaded. Try again shortly, or use <a href="https://capitol.texas.gov/billlookup/billnumber.aspx" className="font-semibold text-primary underline underline-offset-4">Texas Legislature Online’s official bill lookup</a> for the authoritative record.</p>
        {import.meta.env.DEV ? <pre className="mt-4 overflow-auto rounded bg-muted p-3 text-xs">{error instanceof Error ? error.message : String(error)}</pre> : null}
      </div>
    </div>
  ),
  head: ({ loaderData }) => {
    const search = loaderData?.search ?? DEFAULT_SEARCH;
    const filtered = hasBillFilters(search);
    const canonical = `${SITE_URL}/bills`;
    const title = 'Texas Bill Lookup & Legislature Bill Search | KeepTXRed';
    const description = 'Look up and search Texas Legislature bills by bill number, subject, chamber, session and status. Review sponsors, committees, actions, documents and bill history.';

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        {
          name: 'robots',
          content: filtered || search.page > 1
            ? 'noindex,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'
            : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1',
        },
        { property: 'og:title', content: title },
        { property: 'og:description', content: 'Look up Texas bills and track legislation by bill number, session, status, sponsor, committee and subject.' },
        { property: 'og:url', content: canonical },
      ],
      links: [{ rel: 'canonical', href: canonical }],
      scripts: [{ type: 'application/ld+json', children: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Texas Bill Lookup and Legislature Bill Search',
        url: canonical,
        description,
        breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Texas Bills', item: `${SITE_URL}/bills` },
        ] },
      }) }],
    };
  },
  component: BillsPage,
});

const statuses = [
  ['filed', 'Filed'], ['in-committee', 'In committee'], ['passed', 'Passed'],
  ['sent-to-governor', 'Sent to governor'], ['signed', 'Signed / law'], ['vetoed', 'Vetoed'],
  ['adopted', 'Adopted resolutions'],
] as const;

const chamberLabel = (value: string) => value === 'house' ? 'Texas House' : value === 'senate' ? 'Texas Senate' : value === 'joint' ? 'Joint measures' : value;
const billTypeLabel = (value: string) => value.toUpperCase().replace(/([A-Z])([A-Z])/g, '$1$2');

function BillsPage() {
  const { bills, count, options } = Route.useLoaderData();
  const search = Route.useSearch();
  const [selectedBill, setSelectedBill] = useState<string | null>(null);
  useEffect(() => {
    const syncHash = () => {
      const match = window.location.hash.match(/^#bill=(.+)$/);
      let key = '';
      try { key = match ? decodeURIComponent(match[1]) : ''; } catch { key = ''; }
      setSelectedBill(parseBillSearchKey(key) ? key : null);
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('popstate', syncHash);
    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('popstate', syncHash);
    };
  }, []);
  const openBill = (bill: any) => {
    const key = billSearchKey(bill);
    window.history.pushState(null, '', `#bill=${key}`);
    setSelectedBill(key);
    requestAnimationFrame(() => document.getElementById('bill-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const closeBill = useCallback(() => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setSelectedBill(null);
  }, []);
  const pages = Math.max(1, Math.ceil(count / 24));
  const visiblePages = paginationPages(search.page, pages);
  const hasFilters = hasBillFilters(search);
  const preserved = { q: search.q, status: search.status, legislature: search.legislature, chamber: search.chamber, billType: search.billType, session: search.session, sponsor: search.sponsor, sort: search.sort, kind: search.kind };
  const legislatures = options.legislatures as Array<{ value: number; label: string }>;
  const chambers = options.chambers as string[];
  const billTypes = options.billTypes as string[];
  const sessions = ('sessions' in options ? options.sessions : []) as string[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-5 text-sm text-muted-foreground" aria-label="Breadcrumb"><Link to="/">Home</Link> / Bills</nav>
      <header className="rounded-2xl border bg-card p-6 md:p-10">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">Texas Legislature</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">Texas Bill Lookup and Legislature Bill Search</h1>
        <p className="mt-4 max-w-3xl text-lg text-muted-foreground">Search Texas House and Senate bills by bill number, caption or subject, then review official legislative status, sponsors, committee history, actions and documents. Resolutions and proposed constitutional amendments can be explored separately.</p>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground">Bill identifiers are tied to a legislative session. Texas can reuse a bill number in a regular session and a called session, so results identify the session as 89(R), 89(1), 89(2), and so on, and selecting a result opens its official record inside this search page.</p>
        <form className="mt-7 space-y-3" action="/bills" method="get">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1"><span className="sr-only">Search Texas bills</span><Search className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground"/><input name="q" defaultValue={search.q} placeholder="Search HB 1, SB 21, caption or subject" className="h-12 w-full rounded-md border bg-background pl-10 pr-4"/></label>
            <button className="h-12 rounded-md bg-primary px-6 font-semibold text-primary-foreground">Search bills</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label><span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Legislature</span><select name="legislature" defaultValue={search.legislature || ''} className="h-11 w-full rounded-md border bg-background px-3"><option value="">All legislatures</option>{legislatures.map((item) => <option key={item.value} value={item.value}>{item.label.replace(/\s+·\s+.+$/, '')}</option>)}</select></label>
            <label><span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Chamber</span><select name="chamber" defaultValue={search.chamber} className="h-11 w-full rounded-md border bg-background px-3"><option value="">All chambers</option>{chambers.map((value) => <option key={value} value={value}>{chamberLabel(value)}</option>)}</select></label>
            <label><span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Measure category</span><select name="kind" defaultValue={search.kind} className="h-11 w-full rounded-md border bg-background px-3"><option value="substantive">House &amp; Senate bills</option><option value="resolutions">Resolutions &amp; amendments</option><option value="all">All measures</option></select></label>
            <label><span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bill type</span><select name="billType" defaultValue={search.billType} className="h-11 w-full rounded-md border bg-background px-3"><option value="">All bill types</option>{billTypes.map((value) => <option key={value} value={value}>{billTypeLabel(value)}</option>)}</select></label>
            <label><span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Session</span><select name="session" defaultValue={search.session} className="h-11 w-full rounded-md border bg-background px-3"><option value="">All sessions</option>{sessions.map((code) => <option key={code} value={code}>{code === 'R' ? 'Regular session' : `Called session ${code}`}</option>)}</select></label>
            <label><span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sponsor or author</span><input name="sponsor" defaultValue={search.sponsor} maxLength={90} placeholder="e.g. Bettencourt" className="h-11 w-full rounded-md border bg-background px-3" /></label>
            <label><span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sort results</span><select name="sort" defaultValue={search.sort} className="h-11 w-full rounded-md border bg-background px-3"><option value="latest">Latest action first</option><option value="oldest">Oldest action first</option><option value="bill-number">Bill number ascending</option></select></label>
          </div>
          {search.status && <input type="hidden" name="status" value={search.status} />}
          <p className="text-xs text-muted-foreground">House and Senate bills can become statutes. Simple and concurrent resolutions are not statutes; joint resolutions may propose constitutional amendments.</p>
        </form>
      </header>

      <section className="mt-8 grid gap-4 md:grid-cols-3" aria-label="Texas legislation resources">
        {[['Current status', 'See where legislation stands now.', Scale], ['Sponsors', 'Connect bills to Texas representatives.', Landmark], ['Official history', 'Review each recorded legislative action.', FileCheck2]].map(([title, text, Icon]: any) => <div key={title} className="rounded-xl border bg-card p-5"><Icon className="h-6 w-6 text-primary"/><h2 className="mt-3 font-bold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{text}</p></div>)}
      </section>

      <section className="mt-10 rounded-2xl border bg-card p-6 md:p-8" aria-labelledby="bill-lookup-help-heading">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Texas bill lookup</p>
            <h2 id="bill-lookup-help-heading" className="mt-2 text-2xl font-bold">How to find a Texas Legislature bill</h2>
            <div className="mt-4 space-y-4 leading-7 text-muted-foreground">
              <p>If you know the bill number, enter the chamber, bill type and number, such as <strong className="text-foreground">HB 4</strong> or <strong className="text-foreground">SJR 56</strong>. If you do not know the number, search a caption or subject and narrow the results by Legislature, chamber, bill type or status.</p>
              <p>A bill number alone is not always enough to identify legislation across sessions. Use the session label on each result before relying on a bill’s status, history or documents.</p>
              <h3 className="font-bold text-foreground">How to tell whether a filed bill is law</h3>
              <p>A filing is a proposal, including bills filed before the next regular session begins. A bill passed by one chamber is not yet law. Check the legislative session, the latest official action, the final text, the governor’s disposition and the effective-date provision before treating a proposal as an enforceable requirement.</p>
              <h3 className="font-bold text-foreground">Which bill document should you read?</h3>
              <dl className="space-y-3">
                <div><dt className="font-semibold text-foreground">Introduced text</dt><dd>Shows the original proposal. Compare it with later committee substitutes or amended versions before drawing conclusions.</dd></div>
                <div><dt className="font-semibold text-foreground">Engrossed and enrolled text</dt><dd>Engrossed text reflects passage by the originating chamber; enrolled text is the final version passed by both chambers. Verify the governor’s action separately.</dd></div>
                <div><dt className="font-semibold text-foreground">Bill analysis and fiscal note</dt><dd>The analysis explains the proposal; a fiscal note estimates its budget effects. Neither replaces the actual bill text. Check that the documents correspond to the version you are reading.</dd></div>
              </dl>
              <p className="text-sm">Document references: <a className="font-semibold text-primary underline" href="https://capitol.texas.gov/Resources/FAQ.aspx">Texas Legislature Online help</a> and the <a className="font-semibold text-primary underline" href="https://lbb.texas.gov/Fiscal_Notes.aspx">Legislative Budget Board fiscal-note explanation</a>.</p>
              <p>KeepTXRed’s bill records are designed for discovery and cross-reference. For the state’s official legislative record, verify the bill on <a href="https://capitol.texas.gov/billlookup/billnumber.aspx" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Texas Legislature Online</a>.</p>
            </div>
          </div>
          <aside className="rounded-xl bg-muted/30 p-5" aria-label="Related Texas legislative resources">
            <h3 className="font-bold">Continue your research</h3>
            <div className="mt-4 space-y-3 text-sm">
              <p><Link to="/texas-legislature" className="font-semibold text-primary underline underline-offset-4">Texas Legislature guide</Link><span className="text-muted-foreground"> — chambers, sessions, votes and legislative structure.</span></p>
              <p><Link to="/laws" className="font-semibold text-primary underline underline-offset-4">Texas laws</Link><span className="text-muted-foreground"> — statutes, legal guides and enacted-law explainers.</span></p>
              <p><Link to="/committees" className="font-semibold text-primary underline underline-offset-4">Texas committees</Link><span className="text-muted-foreground"> — committee structure and legislative work.</span></p>
              <p><a href="/texas-government/reference/how-to-read-a-texas-bill" className="font-semibold text-primary underline underline-offset-4">How to read a Texas bill</a><span className="text-muted-foreground"> — interpret versions and legislative documents.</span></p>
              <p><a href="/texas-government/reference/texas-bill-fiscal-notes" className="font-semibold text-primary underline underline-offset-4">Texas bill fiscal notes</a><span className="text-muted-foreground"> — understand the budget estimate and its limitations.</span></p>
              <p><Link to="/representatives" className="font-semibold text-primary underline underline-offset-4">Texas representatives</Link><span className="text-muted-foreground"> — connect legislation to elected officials and districts.</span></p>
            </div>
          </aside>
        </div>
      </section>

      <p className="mt-8 text-sm text-muted-foreground">Choose a Legislature using the filters above to explore the records currently synchronized to KeepTXRed. Records may lag the official source; for a missing bill or the latest action, use Texas Legislature Online.</p>

      {selectedBill ? <BillDetailPanel key={selectedBill} billKey={selectedBill} onClose={closeBill} /> : null}

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="text-2xl font-bold">{hasFilters ? 'Matching Texas bills' : 'Recently updated Texas bills'}</h2><p className="text-sm text-muted-foreground">{count.toLocaleString('en-US')} bill{count === 1 ? '' : 's'}</p></div>
          <div className="flex flex-wrap gap-2">
            <Link to="/bills" search={{ ...preserved, status: '', page: 1 }} className={`rounded-full border px-3 py-1.5 text-sm ${!search.status ? 'bg-primary text-primary-foreground' : 'bg-background hover:border-primary'}`}>All statuses</Link>
            {statuses.map(([value,label]) => <Link key={value} to="/bills" search={{ ...preserved, kind: value === 'adopted' ? 'resolutions' : (value === 'signed' && search.kind === 'resolutions' ? 'substantive' : search.kind), status: value, page: 1 }} className={`rounded-full border px-3 py-1.5 text-sm ${search.status === value ? 'bg-primary text-primary-foreground' : 'bg-background hover:border-primary'}`}>{label}</Link>)}
            {hasFilters && <Link to="/bills" search={{ q: '', status: '', legislature: 0, chamber: '', billType: '', session: '', sponsor: '', sort: 'latest', kind: 'substantive', page: 1 }} className="rounded-full border border-dashed px-3 py-1.5 text-sm hover:border-primary">Clear filters</Link>}
          </div>
        </div>
        {bills.length ? <div className="mt-6 grid gap-4 lg:grid-cols-2">{bills.map((bill: any) => <article key={bill.id} className="rounded-xl border bg-card p-5 transition hover:border-primary"><div className="flex items-start justify-between gap-4"><div><button type="button" onClick={() => openBill(bill)} aria-controls="bill-detail" aria-expanded={selectedBill === billSearchKey(bill)} className="text-left text-xl font-bold text-primary hover:underline">{bill.bill_identifier}</button><p className="mt-2 font-medium leading-snug">{bill.caption}</p></div><span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-semibold">{bill.current_status_label}</span></div><div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground"><span>{bill.chamber === 'house' ? 'Texas House' : bill.chamber === 'senate' ? 'Texas Senate' : 'Joint'}</span><span className="font-semibold text-foreground/80">{billSessionLabel(bill.legislature_number, bill.session_code)}</span><span>{bill.bill_type.toUpperCase()}</span>{bill.last_synced_at && <span title="Last record synchronization">Synced {new Date(bill.last_synced_at).toLocaleDateString('en-US', { timeZone: 'America/Chicago' })} (CT)</span>}{bill.last_action_date && <span>Last official action {new Date(`${bill.last_action_date}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC' })}</span>}</div></article>)}</div> : <div className="mt-6 rounded-xl border border-dashed p-10 text-center"><h3 className="font-semibold">No matching bills</h3><p className="mt-2 text-sm text-muted-foreground">Clear one or more filters or try a broader bill number, caption or subject search.</p></div>}
        {pages > 1 && (
          <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Bill results pages">
            {search.page > 1 ? <Link to="/bills" search={{ ...search, page: search.page - 1 }} className="rounded-md border px-4 py-2">Previous</Link> : <span aria-disabled="true" className="rounded-md border bg-muted px-4 py-2 text-foreground cursor-not-allowed">Previous</span>}
            {visiblePages.map((target, index) => {
              const previousTarget = visiblePages[index - 1];
              return (
                <span key={target} className="contents">
                  {previousTarget && target - previousTarget > 1 ? <span aria-hidden="true" className="px-1 text-muted-foreground">…</span> : null}
                  {target === search.page ? (
                    <span aria-current="page" className="rounded-md border border-primary bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">{target}</span>
                  ) : (
                    <Link to="/bills" search={{ ...search, page: target }} aria-label={`Page ${target}`} className="rounded-md border px-3 py-2 text-sm hover:border-primary">{target}</Link>
                  )}
                </span>
              );
            })}
            {search.page < pages ? <Link to="/bills" search={{ ...search, page: search.page + 1 }} className="rounded-md border px-4 py-2">Next</Link> : <span aria-disabled="true" className="rounded-md border bg-muted px-4 py-2 text-foreground cursor-not-allowed">Next</span>}
          </nav>
        )}
      </section>
    </div>
  );
}
