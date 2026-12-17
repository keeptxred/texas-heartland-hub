import { createFileRoute, Link } from "@tanstack/react-router";
import TexasLegislaturePage from "@/components/legislature/TexasLegislaturePage";
import { LegislatureHubTrustPanel } from "@/components/legislature/LegislatureHubTrustPanel";
import { legislatureSeo } from "@/lib/legislature-seo";

const EMPTY_BILLS_SEARCH = { q: "", status: "", legislature: 0, chamber: "", billType: "", page: 1 } as const;
const title = "Texas Legislature: House, Senate & Bills";
const description = "Understand the Texas House and Senate, find bills and lawmakers, follow committee work, and locate current and past legislative session records.";

const { scripts: legislatureStructuredData, ...legislatureHead } = legislatureSeo({
  title, description, path: "/texas-legislature", breadcrumb: title,
});

export const Route = createFileRoute("/texas-legislature/")({
  head: () => legislatureHead,
  component: LegislatureHubRoute,
});

function LegislatureHubRoute() {
  return <>
    <script
      id="legislature-hub-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: legislatureStructuredData[0].children.replace(/</g, "\\u003c") }}
    />
    <TexasLegislaturePage page="hub" />
    <section className="mx-auto max-w-6xl px-4 pb-12" aria-labelledby="legislature-search-reference">
      <div className="rounded-xl border bg-card p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Texas Legislature search</p>
        <h2 id="legislature-search-reference" className="mt-2 text-2xl font-bold text-foreground">
          Search Texas bills, sessions, committees and lawmakers
        </h2>
        <p className="mt-3 max-w-4xl leading-7 text-muted-foreground">
          Use KeepTXRed's Texas Legislature bill search when you know a bill number, caption or subject. Use the Legislature hub to move between the House, Senate, current-session reference, committees, votes and lawmakers, then verify official text and actions with Texas Legislature Online.
        </p>
        <p className="mt-3 max-w-4xl leading-7 text-muted-foreground">The <a href="https://tlc.texas.gov/docs/legref/Dates-of-Interest.pdf" className="text-primary underline">Texas Legislative Council calendar</a> identifies November 9, 2026 as the start of 90th Legislature bill filing and January 12, 2027 as the opening of its regular session. A prefiled bill is a proposal, not enacted law; verify its session, versions and action history before relying on it.</p>
        <section className="mt-6 max-w-4xl rounded-lg border p-4" aria-labelledby="legislature-record-example">
          <h3 id="legislature-record-example" className="text-xl font-bold">Which SB 1? Check the session before the bill number</h3>
          <p className="mt-2 leading-7 text-muted-foreground">A bill number is only unique within its session. The 89th Legislature used SB 1 for two unrelated measures:</p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li><a href="https://capitol.texas.gov/billlookup/History.aspx?Bill=SB1&amp;LegSess=89R&amp;Sort=A" className="text-primary underline">89th Regular Session SB 1</a> was the state appropriations bill. Its history records June 22, 2025 signing with line-item vetoes and a September 1, 2025 effective date.</li>
            <li><a href="https://capitol.texas.gov/reports/Report.aspx?ID=senatefiled&amp;LegSess=892" className="text-primary underline">89th Second Called Session SB 1</a> was about campground and youth camp safety. The official filed-bills report shows it took effect immediately on September 5, 2025.</li>
          </ul>
          <p className="mt-3 leading-7 text-muted-foreground">When a report only gives a bill number, look for the session in its linked record, confirm the caption, and then read the action history and applicable text. A matching number or a filed version is not proof the measure became law.</p>
          <p className="mt-2 text-sm text-muted-foreground">The <a href="https://lrl.texas.gov/sessions/sessionYears.cfm" className="text-primary underline">Legislative Reference Library session calendar</a> lists January 12 through May 31, 2027 for the 90th regular session. The session dates and both historical examples were checked <time dateTime="2026-12-17">December 17, 2026</time>; the calendar does not confirm future bill actions.</p>
        </section>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/bills" search={EMPTY_BILLS_SEARCH} className="rounded-lg border px-4 py-3 font-semibold text-primary hover:border-primary">Texas bill search →</Link>
          <Link to="/texas-legislature/current-session" className="rounded-lg border px-4 py-3 font-semibold text-primary hover:border-primary">Current session →</Link>
          <Link to="/texas-legislature/committees" className="rounded-lg border px-4 py-3 font-semibold text-primary hover:border-primary">Committees →</Link>
          <a href="https://capitol.texas.gov/" target="_blank" rel="noopener noreferrer" className="rounded-lg border px-4 py-3 font-semibold text-primary hover:border-primary">Official Legislature site →</a>
        </div>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-4 pb-12" aria-labelledby="legislature-reference-links">
      <div className="rounded-xl border bg-card p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Legislative reference</p>
        <h2 id="legislature-reference-links" className="mt-2 text-2xl font-bold text-foreground">
          Explore the Texas Legislature, lawmakers, and districts
        </h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">
          Explore the Legislature, its districts, serving representatives, and current legislation through permanent reference resources.
        </p>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 font-semibold">
          <Link to="/representatives" className="text-primary hover:underline">Serving Texas Representatives →</Link>
          <a href="/bills" className="text-primary hover:underline">Track Texas Bills →</a>
          <Link to="/districts" className="text-primary hover:underline">Texas legislative districts →</Link>
        </div>
      </div>
    </section>
    <LegislatureHubTrustPanel />
  </>;
}
