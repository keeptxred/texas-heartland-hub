import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CitationTrustPanel } from "@/components/authority/CitationTrustPanel";
import { PageHero } from "@/components/page-hero";
import { collectionPageScripts } from "@/lib/seo";
import { COUNTIES } from "@/data/counties";

const URL = "https://keeptxred.com/county-elections";
const COUNTY_DIRECTORY = "https://www.sos.texas.gov/elections/election-officials-and-officeholders";
const ELECTION_CALENDAR = "https://www.sos.texas.gov/elections/important-election-dates";
const VOTER_PORTAL = "https://teamrv-mvp.sos.texas.gov/MVP/mvp.do";
const EARLY_VOTING = "https://www.votetexas.gov/faq/early-voting";
const MODIFIED = "2026-12-21";
const MAY_2027_CALENDAR = "https://www.sos.texas.gov/election-advisories/may-1-2027-election";
const ELECTION_ROLES = "https://www.sos.texas.gov/elections/conduct-an-election/elections-roles-and-responsibilities";

/** The SOS directory exposes the county name (without its County suffix) as a GET filter. */
export function countyElectionDirectoryHref(name: string): string {
  return COUNTY_DIRECTORY + "?" + new URLSearchParams({ county: name.replace(/\s+County$/i, "") }).toString();
}

export const Route = createFileRoute("/county-elections")({
  head: () => ({
    meta: [
      { title: "Texas County Election Offices & Ballot Resources | Keep TX Red" },
      {
        name: "description",
        content:
          "Find Texas county election resources, official ballot links, county election offices, registration resources, and district information.",
      },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { property: "og:title", content: "Texas County Election Offices & Ballot Resources" },
      {
        property: "og:description",
        content:
          "Browse Texas counties and continue to official county election offices, ballot research, voter registration, and district information.",
      },
      { property: "og:url", content: URL },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Keep TX Red" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: collectionPageScripts({ url: URL, title: "Texas county election offices", description: "Official county election offices, registration, ballot and polling-place resources.", modifiedAt: MODIFIED, sources: [COUNTY_DIRECTORY, ELECTION_CALENDAR, VOTER_PORTAL, EARLY_VOTING, ELECTION_ROLES, MAY_2027_CALENDAR] }),
  }),
  component: CountyElectionsPage,
});

function CountyElectionsPage() {
  const [query, setQuery] = useState("");
  const counties = useMemo(() => {
    const term = query.trim().toLowerCase().replace(/\s+county$/, "");
    return COUNTIES.filter((county) => !term || county.name.toLowerCase().includes(term));
  }, [query]);
  return (
    <>
      <PageHero
        eyebrow="Local Elections"
        title="TEXAS COUNTY"
        highlight="ELECTION RESOURCES"
        description="Texas counties administer elections locally. Find your county and continue to official election-office, ballot, and voter resources."
      />
      <div className="mx-auto max-w-6xl px-4 py-14">
        <section className="mb-10 rounded-2xl border bg-card p-6" aria-labelledby="which-office">
          <h2 id="which-office" className="text-2xl font-bold">Which election office should you contact?</h2>
          <p className="mt-3 leading-7">Start with your county of residence. The county voter registrar handles registration records and address changes. The office administering the election can answer questions about polling places, sample ballots and election administration. In some local elections, a city, school district or other political subdivision may administer its own election.</p>
          <dl className="mt-5 grid gap-4 md:grid-cols-2">
            <div><dt className="font-semibold">Registration or address problem</dt><dd className="mt-1 text-sm leading-6">Check the <a className="text-primary underline" href={VOTER_PORTAL}>state voter portal</a>, then contact your county registrar.</dd></div>
            <div><dt className="font-semibold">Polling place or sample ballot</dt><dd className="mt-1 text-sm leading-6">Use the county website listed in the official directory. Confirm your specific election and address.</dd></div>
            <div><dt className="font-semibold">Early voting</dt><dd className="mt-1 text-sm leading-6">Use the <a className="text-primary underline" href={EARLY_VOTING}>state early-voting FAQ</a> for general voting procedures. The FAQ may still display dates for a prior election, not an upcoming election. Check the <a className="text-primary underline" href={ELECTION_CALENDAR}>official election calendar</a> and the administering election office for the dates, locations and hours that apply to your election.</dd></div>
            <div><dt className="font-semibold">Next election</dt><dd className="mt-1 text-sm leading-6">Check the <a className="text-primary underline" href={ELECTION_CALENDAR}>official election calendar</a>. A statewide calendar date does not mean every county or voter has a contest on that date.</dd></div>
          </dl>
        </section>
        <section className="mb-10 rounded-2xl border bg-card p-6" aria-labelledby="verify-local-election">
          <h2 id="verify-local-election" className="text-2xl font-bold">How to confirm a local election before planning to vote</h2>
          <p className="mt-3 leading-7">A county directory identifies the responsible officials; it does not establish that a particular election is being held at your address. Use the administering county, city, school district or other subdivision’s official election order and notice. Compare the election date, offices or measures, and designated main early-voting location; then verify current polling hours and your own sample ballot with that election office.</p>
          <p className="mt-3 leading-7">For example, the <a className="text-primary underline" href={MAY_2027_CALENDAR}>Secretary of State’s May 1, 2027 election law calendar (Advisory 2026-34)</a> explains that the odd-numbered-year May date permits county-ordered elections under the general rules, unlike the generally restricted even-year May date. April 1, 2027 is the registration or effective address-change deadline for elections held on May 1; if a local political subdivision’s election on that uniform date requires a runoff, the designated runoff date is June 12, 2027. This calendar does not establish that every county holds an election or that any particular voter has a ballot.</p>
          <p className="mt-3 leading-7">For the actual ballot and district distinctions, use our <a className="text-primary underline" href="/news/beginners-guide-texas-elections">beginner’s guide to Texas elections</a>. If a directory filter does not show the intended records, open the official directory and select the county and relevant role manually.</p>
          <p className="mt-3 text-sm text-muted-foreground">Focused review of the May 2027 calendar: December 21, 2026. General county directory source review remains December 8, 2026.</p>
        </section>
        <section className="mb-10 grid gap-5 md:grid-cols-3" aria-label="County election resources">
          <ElectionResource
            href="/issues/texas-election-law"
            title="Texas election law"
            description="Understand the laws behind elections and voting in Texas."
          />
          <ElectionResource
            href="/districts"
            title="Texas legislative districts"
            description="Browse congressional, Texas House, and Texas Senate district pages."
          />
          <ElectionResource
            href="/register-to-vote"
            title="Texas voter registration"
            description="Learn about voter registration and official ballot resources."
          />
        </section>

        <section aria-labelledby="county-directory-heading">
          <h2 id="county-directory-heading" className="font-display text-3xl tracking-tight">
            Texas county directory
          </h2>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            Select the official Texas county-election-office directory to locate the responsible
            election authority for any of Texas&apos; 254 counties.
          </p>
          <a
            href={COUNTY_DIRECTORY}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground"
          >
            Open the official Texas county election office directory
          </a>

          <p className="mt-4 text-sm text-muted-foreground">The county list below helps you identify the correct county name. County links open the Secretary of State’s official directory filtered to the selected county, not individual county webpages. In the official directory, select the role you need, such as voter registration official or early voting clerk.</p>
          <label htmlFor="county-filter" className="mt-6 block font-semibold">Find a county by name</label>
          <input id="county-filter" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Example: Harris" className="mt-2 w-full max-w-md rounded-md border bg-background px-4 py-3" />
          <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">{counties.length} of {COUNTIES.length} counties</p>
          {counties.length === 0 ? <p className="mt-4">No matching county. Try a shorter name.</p> : null}
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {counties.map((county) => (
              <article key={county.slug} className="rounded-md border bg-card p-4">
                <h3 className="font-display text-lg tracking-tight">{county.name}</h3>
                <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
                  {county.region}
                </p>
                <a
                  href={countyElectionDirectoryHref(county.name)}
                  aria-label={`Official election directory for ${county.name}`}
                  className="mt-4 inline-block text-xs font-bold uppercase tracking-widest text-primary hover:underline"
                >
                  County election officials →
                </a>
              </article>
            ))}
          </div>
        </section>
        <CitationTrustPanel className="mt-10" title="Official election sources" lastVerified="December 8, 2026" sources={[
          { name: "Texas Secretary of State — County officials directory", url: COUNTY_DIRECTORY, note: "County election-office contact details and roles." },
          { name: "Texas Secretary of State — Election roles and responsibilities", url: ELECTION_ROLES, note: "Which offices administer different elections and registration." },
          { name: "Texas Secretary of State — Important election dates", url: ELECTION_CALENDAR, note: "Statewide election calendar." },
          { name: "Texas Secretary of State — My Voter Portal", url: VOTER_PORTAL, note: "Registration and election information." },
          { name: "Texas Secretary of State — Early voting FAQ", url: EARLY_VOTING, note: "General voting procedures. Dates displayed may be from a prior election; confirm election-specific dates and local details separately." },
          { name: "Texas Secretary of State — May 1, 2027 election law calendar", url: MAY_2027_CALENDAR, note: "Election-specific county authority, dates and notice/order fields; focused review December 21, 2026." },
        ]} methodology="County names are drawn from the site’s county inventory. County names match the official SOS directory options; each link uses its official county filter. Contact details remain with the official state directory rather than being duplicated and allowed to become outdated. Election-specific information must be confirmed with the administering office." />
      </div>
    </>
  );
}

function ElectionResource({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <a href={href} className="rounded-xl border bg-card p-6 shadow-sm hover:border-primary">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
    </a>
  );
}
