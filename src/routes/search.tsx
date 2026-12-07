import { createFileRoute } from "@tanstack/react-router";
import { searchKtr } from "@/lib/homepage-search.functions";
import { normalizeHomeSearch, SEARCH_RESOURCES } from "@/lib/homepage-search";
import { newsroomPublicationDate } from "@/lib/newsroom-presentation";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({ q: normalizeHomeSearch(search.q) }),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => searchKtr({ data: deps.q }),
  head: () => buildSeo({ title: "Search Keep TX Red", description: "Find Texas reporting, officials and source-backed government references.", path: "/search", noindex: true }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const results = Route.useLoaderData();
  return <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
    <h1 className="font-display text-4xl">Search Keep TX Red</h1>
    <p className="mt-2 text-sm text-muted-foreground">Search recent and archived reporting, elected officials, bills and verified legal guides. For complete results and legislative filters, use the dedicated bill search.</p>
    <form action="/search" method="get" role="search" className="mt-5 flex flex-wrap gap-2">
      <label htmlFor="site-search" className="sr-only">Search news and public records</label>
      <input id="site-search" name="q" type="search" defaultValue={q} maxLength={100} placeholder="Search Texas politics and public records" className="min-w-0 flex-1 basis-52 rounded border bg-background px-3 py-3" />
      <button className="min-h-11 rounded bg-primary px-5 font-semibold text-primary-foreground" type="submit">Search</button>
    </form>
    <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-primary">
      <a className="underline" href={`/bills?q=${encodeURIComponent(q)}`}>Search all Texas bills →</a>
      <a className="underline" href="/laws/topics">Full law-topic library →</a>
      <a className="underline" href="/representatives">Officials directory →</a>
    </div>
    {q ? <div className="mt-8"><h2 className="font-display text-2xl">{results.length} results for “{q}”</h2>
      {results.length === 0 && <p className="mt-3 text-muted-foreground">No matching results in this search. Try a broader term or one of the full directories above.</p>}
      {(["News", "Officials", "Bills", "Reference"] as const).map(group => {
        const rows = results.filter(row => row.group === group);
        return rows.length ? <section key={group} className="mt-6" aria-label={group}><h3 className="border-b pb-2 font-display text-xl">{group}</h3><ul className="divide-y">{rows.map(row => <li key={row.href} className="py-4"><a href={row.href} className="font-serif text-lg font-bold hover:underline">{row.title}</a>{row.date && <p className="text-xs text-muted-foreground"><time dateTime={row.date}>{newsroomPublicationDate(row.date)}</time></p>}<p className="mt-1 text-sm text-muted-foreground">{row.description}</p></li>)}</ul></section> : null;
      })}
    </div> : <section className="mt-8"><h2 className="font-display text-2xl">Browse public resources</h2><ul className="mt-3 grid gap-3 sm:grid-cols-2">{SEARCH_RESOURCES.map(row => <li key={row.href}><a href={row.href} className="block rounded border p-3 font-semibold hover:underline">{row.title}</a></li>)}</ul></section>}
  </div>;
}
