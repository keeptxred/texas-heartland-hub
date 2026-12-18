import { createFileRoute, Link } from "@tanstack/react-router";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { PageHero } from "@/components/page-hero";
import { CitationTrustPanel } from "@/components/authority/CitationTrustPanel";
import {
  US_HOUSE_DELEGATION, TEXAS_HOUSE_MEMBERS, TEXAS_SENATE_MEMBERS,
  US_HOUSE_VACANCIES, representativeSlug, type Rep,
} from "@/data/representatives";
import { useActiveElectionCycle, useElectionRaces } from "@/hooks/elections";
import { ElectionRepositoryProvider } from "@/lib/elections/repositories";
import { ELECTION_FEATURE_FLAGS } from "@/lib/elections/featureFlags";
import type { JurisdictionType, RaceSummary } from "@/types/elections";

type DistrictLookupResult = {
  matchedAddress: string;
  districts: {
    congressional: string;
    texasSenate: string;
    texasHouse: string;
  };
};

export const Route = createFileRoute("/find-representative")({
  head: () => ({
    meta: [
      { title: ELECTION_FEATURE_FLAGS.homepagePromotion
        ? "Find Your 2026 Texas Races & Representatives — Keep TX Red"
        : "Find Your Texas Representatives & Legislative Districts — Keep TX Red" },
      {
        name: "description",
        content:
          ELECTION_FEATURE_FLAGS.homepagePromotion
          ? "Enter a Texas address to find your legislative districts, officeholders, and verified election races."
          : "Use a Texas street address to identify your U.S. House, Texas House, and Texas Senate districts and their current representatives.",
      },
      { property: "og:title", content: ELECTION_FEATURE_FLAGS.homepagePromotion
        ? "Find Your 2026 Texas Races & Representatives"
        : "Find Your Texas Representatives & Legislative Districts" },
    ],
    links: [{ rel: "canonical", href: "https://keeptxred.com/find-representative" }],
  }),
  component: FindRepRoute,
});

function FindRepRoute() {
  return (
    <ElectionRepositoryProvider>
      <FindRepPage />
    </ElectionRepositoryProvider>
  );
}

function FindRepPage() {
  const [lookupReady, setLookupReady] = useState(false);
  useEffect(() => setLookupReady(true), []);
  const [address, setAddress] = useState("");
  const [lookup, setLookup] = useState<DistrictLookupResult | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const activeCycle = useActiveElectionCycle("TX", { enabled: ELECTION_FEATURE_FLAGS.homepagePromotion });
  const races = useElectionRaces({
    filters: {
      electionCycleIds: activeCycle.data?.id ? [activeCycle.data.id] : [],
      electionTypes: ["general"],
      jurisdictionTypes: [
        "congressional_district",
        "state_house_district",
        "state_senate_district",
      ],
      publicationStatuses: ["published"],
      verificationStatuses: ["verified"],
      stateCodes: ["TX"],
    },
    pagination: { page: 1, pageSize: 500 },
    sort: [{ field: "name", direction: "asc" }],
  }, { enabled: ELECTION_FEATURE_FLAGS.homepagePromotion });

  const currentOffices = useMemo(() => {
    if (!lookup) return [];
    const findMember = (members: Rep[], district: string) =>
      members.find((rep) => Number(rep.district?.match(/\d+/)?.[0]) === Number(district));
    const congressional = findMember(US_HOUSE_DELEGATION, lookup.districts.congressional);
    const stateHouse = findMember(TEXAS_HOUSE_MEMBERS, lookup.districts.texasHouse);
    const stateSenate = findMember(TEXAS_SENATE_MEMBERS, lookup.districts.texasSenate);
    return [
      { title: "U.S. House", district: lookup.districts.congressional, rep: congressional, official: "https://www.house.gov/representatives", isVacant: US_HOUSE_VACANCIES.some((v) => normalizeDistrictNumber(v.district.replace(/^TX-/, "")) === normalizeDistrictNumber(lookup.districts.congressional)) },
      { title: "Texas House", district: lookup.districts.texasHouse, rep: stateHouse, official: "https://house.texas.gov/members", isVacant: false },
      { title: "Texas Senate", district: lookup.districts.texasSenate, rep: stateSenate, official: "https://senate.texas.gov/members.php", isVacant: false },
    ];
  }, [lookup]);

  const matchedRaces = useMemo(() => {
    if (!lookup) return [];
    return [
      buildMatch(
        "U.S. House",
        "Congressional District",
        "congressional-district",
        "congressional_district",
        lookup.districts.congressional,
        races.data?.items ?? [],
      ),
      buildMatch(
        "Texas House",
        "Texas House District",
        "texas-house-district",
        "state_house_district",
        lookup.districts.texasHouse,
        races.data?.items ?? [],
      ),
      buildMatch(
        "Texas Senate",
        "Texas Senate District",
        "texas-senate-district",
        "state_senate_district",
        lookup.districts.texasSenate,
        races.data?.items ?? [],
      ),
    ];
  }, [lookup, races.data?.items]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lookupReady) return;
    const normalized = address.trim();
    if (normalized.length < 8) {
      setLookup(null);
      setLookupError("Enter a full Texas street address, including city or ZIP code.");
      return;
    }

    setIsLookingUp(true);
    setLookup(null);
    setLookupError(null);
    try {
      const response = await fetch("/api/elections/district-lookup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address: normalized }),
      });
      const payload = (await response.json()) as DistrictLookupResult | { error?: string };
      if (!response.ok || !("districts" in payload)) {
        throw new Error(
          "error" in payload && payload.error
            ? payload.error
            : "The district lookup could not be completed.",
        );
      }
      setLookup(payload);
    } catch (error) {
      setLookupError(
        error instanceof Error ? error.message : "The district lookup could not be completed.",
      );
    } finally {
      setIsLookingUp(false);
    }
  }

  return (
    <>
      <PageHero
        eyebrow={ELECTION_FEATURE_FLAGS.homepagePromotion ? "2026 Election Lookup" : "Texas District Lookup"}
        title="FIND YOUR"
        highlight={ELECTION_FEATURE_FLAGS.homepagePromotion ? "RACES" : "DISTRICTS"}
        description={ELECTION_FEATURE_FLAGS.homepagePromotion
          ? "Enter your Texas street address to identify your congressional, Texas House, and Texas Senate districts and connect them to verified election races."
          : "Enter a Texas street address to find your congressional, Texas House, and Texas Senate districts and current representatives."}
      />
      <div className="mx-auto max-w-5xl px-4 py-14">
        <form onSubmit={submit} className="border-2 border-foreground/10 bg-card p-6 md:p-8">
          <label
            className="text-xs font-bold uppercase tracking-widest text-muted-foreground"
            htmlFor="address"
          >
            Texas Street Address
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id="address"
              maxLength={250}
              disabled={!lookupReady}
              aria-describedby="lookup-privacy"
              required
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              autoComplete="street-address"
              placeholder="e.g. 123 Main St, Houston, TX 77002"
              className="h-12 flex-1 border-2 border-foreground/20 bg-background px-4 focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={!lookupReady || isLookingUp}
              className="h-12 bg-primary px-6 text-xs font-bold uppercase tracking-widest text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {!lookupReady ? "Loading lookup…" : isLookingUp ? "Finding…" : ELECTION_FEATURE_FLAGS.homepagePromotion ? "Find My Races →" : "Find My Representatives →"}
            </button>
          </div>
          <noscript><p className="mt-4 text-sm">This interactive lookup requires JavaScript. Use <a href="https://wrm.capitol.texas.gov/" className="font-semibold text-primary underline">the official Texas Legislature address lookup</a> instead.</p></noscript>
          <p id="lookup-privacy" className="mt-4 text-xs leading-5 text-muted-foreground">
            This lookup sends the address to the U.S. Census Bureau geocoder to identify legislative
            districts. Coordinates are checked against Census district map services; KTR does not create a stored address record in its application database. See our <Link to="/privacy" className="text-primary underline">privacy policy</Link>. Congressional election maps can differ from the districts currently represented; use the official chamber lookup to confirm your sitting member.
          </p>
          {lookupError ? (
            <p role="alert" className="mt-4 border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
              {lookupError}
            </p>
          ) : null}
        </form>

        <section className="mt-8 rounded-xl border bg-card p-6" aria-labelledby="district-lookup-help">
          <h2 id="district-lookup-help" className="font-display text-2xl">Which officials represent my Texas address?</h2>
          <p className="mt-3 leading-7">One residence can belong to a U.S. House district, a Texas House district and a Texas Senate district at the same time. Enter a complete street address to identify those three districts. The two U.S. senators represent the entire state, rather than a single congressional district.</p>
          <p className="mt-3 leading-7">District boundaries may change between elections and the start of a new term. For congressional lookup, KTR selects the Census map for the seated Congress, not a future election map. Member directories and vacancies may change separately. Confirm the officeholder through the chamber's official directory before sending correspondence or requesting casework.</p>
          <h3 className="mt-5 font-bold">Worked example: Two public libraries, three different district numbers</h3>
          <p className="mt-2 text-sm leading-relaxed">Both test addresses are in Houston, but the three legislative districts differ. These are public, non-residential examples checked December 17, 2026. The links let you reproduce the results in the Texas Legislature's official tool.</p>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed">
            <li><a href="https://wrm.capitol.texas.gov/map?address=5300+Caroline+St&city=Houston&zip=77004" className="font-semibold text-primary underline">Clayton Library Campus lookup</a>, 5300 Caroline St., Houston, TX 77004: U.S. House 18, Texas House 147, Texas Senate 13.</li>
            <li><a href="https://wrm.capitol.texas.gov/map?address=609+N+Eldridge+Pkwy&city=Houston&zip=77079" className="font-semibold text-primary underline">Kendall Neighborhood Library lookup</a>, 609 N. Eldridge Pkwy., Houston, TX 77079: U.S. House 38, Texas House 133, Texas Senate 17.</li>
          </ul>
          <p className="mt-2 text-sm leading-relaxed">Verify both street addresses in the <a href="https://houstonlibrary.org/all-locations" className="font-semibold text-primary underline">Houston Public Library location directory</a>. Use your own full street address to identify your districts. The examples do not tell you which officials represent a different address, who is on a future ballot, or where to vote.</p>
          <h3 className="mt-5 font-bold">Official alternatives if an address does not match</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">The Census geocoder estimates coordinates from address ranges; a match is not proof that a building exists or that a boundary-near address is correctly assigned. A ZIP code alone may cover several districts. If the Census geocoder cannot match your address, use the Texas Legislature's official lookup. For city, school board or county offices, consult the appropriate local government. Verify your polling place and ballot with the election authority, not this district tool.</p>
          <h3 className="mt-5 font-bold">Which office can actually help?</h3>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2 text-sm leading-6">
            <div className="rounded border p-3"><dt className="font-semibold">Federal benefits or a passport delay</dt><dd>Contact a U.S. House or U.S. Senate constituent-services office about the federal agency. They can make inquiries, not guarantee an outcome.</dd></div>
            <div className="rounded border p-3"><dt className="font-semibold">A state law or a state agency issue</dt><dd>Start with your Texas House or Senate office; use the responsible agency’s appeal or service process for individual decisions.</dd></div>
            <div className="rounded border p-3"><dt className="font-semibold">City street repairs or school board policy</dt><dd>Identify the city, county or school district responsible for the issue. A legislative district lookup does not identify those local boundaries.</dd></div>
            <div className="rounded border p-3"><dt className="font-semibold">Unconfirmed or vacant seat</dt><dd>Check the official chamber roster. A missing directory entry alone is not evidence of a vacancy; the chamber can provide the correct contact path.</dd></div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm">
            <a href="https://wrm.capitol.texas.gov/" className="font-semibold text-primary underline">Texas Legislature: Who Represents Me?</a>
            <a href="https://www.house.gov/representatives/find-your-representative" className="font-semibold text-primary underline">Official U.S. House lookup</a>
            <Link to="/contact-legislators" className="font-semibold text-primary underline">Contact your legislators</Link>
            <Link to="/county-elections" className="font-semibold text-primary underline">County election offices</Link>
          </div>
        </section>

        {lookup ? (
          <section className="mt-8 space-y-6" aria-live="polite">
            <div className="border-2 border-primary/30 bg-primary/5 p-6 md:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-primary">Districts for</p>
              <h2 className="mt-2 font-display text-2xl">{lookup.matchedAddress}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {ELECTION_FEATURE_FLAGS.homepagePromotion
                  ? "First see the current officeholders in the KTR directory, then see the separate 2026 election races. Verify who represents you today with each official chamber: election district maps can differ from current representation."
                  : "See your legislative districts and current officeholders, then confirm your representation using each official chamber directory. District boundaries and current representation can differ."}
              </p>
              <section className="mt-6" aria-label="Current officeholders">
                <h3 className="font-display text-xl">{ELECTION_FEATURE_FLAGS.homepagePromotion ? "Current representatives — not election candidates" : "Current representatives"}</h3>
                <div className="mt-4 grid gap-4 lg:grid-cols-3">
                  {currentOffices.map((item) => (
                    <article key={item.title} className="border-2 border-foreground/10 bg-background p-5">
                      <p className="text-xs font-bold uppercase tracking-wide text-primary">{item.title} District {item.district}</p>
                      <h4 className="mt-2 font-display text-xl">{item.rep?.name ?? (item.isVacant ? "Vacant seat" : "Officeholder not confirmed")}</h4>
                      {item.rep ? (
                        <a className="mt-3 block text-sm font-bold text-primary hover:underline" href={`/representatives/${representativeSlug(item.rep.name)}`}>View current representative profile →</a>
                      ) : (
                        <p className="mt-2 text-sm text-muted-foreground">No sitting member is listed for this district in the current KTR roster.</p>
                      )}
                      <a className="mt-3 block text-sm font-semibold text-primary hover:underline" href={item.official} target="_blank" rel="noopener noreferrer">Verify with official chamber →</a>
                    </article>
                  ))}
                </div>
              </section>
              {ELECTION_FEATURE_FLAGS.homepagePromotion ? (
                <>
              <h3 className="mt-8 font-display text-xl">2026 general-election races</h3>

              {activeCycle.isLoading || races.isLoading ? (
                <p className="mt-6 text-sm text-muted-foreground">Loading verified 2026 races…</p>
              ) : activeCycle.error || races.error ? (
                <p className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                  Districts were found, but KTR race data could not be loaded. Use the official
                  verification links below.
                </p>
              ) : (
                <div className="mt-6 grid gap-4 lg:grid-cols-3">
                  {matchedRaces.map((item) => (
                    <article key={item.label} className="border-2 border-foreground/10 bg-background p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-primary">{item.label}</p>
                      <h3 className="mt-1 font-display text-xl">{item.districtLabel}</h3>

                      {item.race ? (
                        <>
                          <h4 className="mt-4 font-semibold leading-6">{item.race.name}</h4>
                          {item.race.candidates.length ? (
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                              {item.race.candidates
                                .slice(0, 5)
                                .map((candidate) => candidate.fullName)
                                .join(" · ")}
                            </p>
                          ) : null}
                          <a
                            href="https://www.sos.texas.gov/elections"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-block text-sm font-bold text-primary hover:underline"
                          >
                            Official Texas election information →
                          </a>
                          <a
                            href="/districts"
                            className="mt-3 block text-sm font-semibold text-primary hover:underline"
                          >
                            Browse legislative district references →
                          </a>
                        </>
                      ) : (
                        <p className="mt-4 text-sm leading-6 text-muted-foreground">
                          No published KTR 2026 general-election race matches this district. Texas Senate seats are staggered,
                          so not every Senate district appears on the 2026 ballot.
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}

              <div className="mt-6 border-t border-foreground/10 pt-5">
                <a
                  href="https://www.sos.texas.gov/elections"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-bold text-primary hover:underline"
                >
                  Official statewide Texas election information →
                </a>
              </div>
                </>
              ) : null}
            </div>

            <div className="border-2 border-foreground/10 bg-card p-6">
              <h2 className="font-display text-xl">This is not your complete ballot</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                This tool identifies the major federal and state legislative districts KTR currently
                tracks. County, city, school district, judicial, precinct, special-district, and
                proposition contests can vary by address. Confirm your official ballot with your
                county election authority.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm">
                <a
                  className="font-semibold text-primary underline"
                  href="https://wrm.capitol.texas.gov/home"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Verify Texas districts by address
                </a>
                <a
                  className="font-semibold text-primary underline"
                  href="https://teamrv-mvp.sos.texas.gov/MVP/mvp.do"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Texas SOS voter lookup
                </a>
                <Link to="/county-elections" className="font-semibold text-primary underline">
                  County election offices
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        <CitationTrustPanel
          className="mt-8"
          title="District lookup sources and limitations"
          lastVerified="November 24, 2026"
          methodology="KTR uses the Census Bureau address geocoder and named TIGERweb legislative map layers. Address-range coordinates are approximate. If the required vintage is missing or district matches are ambiguous, the lookup cannot establish the district. The official chamber and Texas Legislature tools are the controlling references for current representation."
          sources={[
            { name: "U.S. Census Bureau — address range and coordinate limitations", url: "https://www.census.gov/programs-surveys/geography/technical-documentation/complete-technical-documentation/census-geocoder.html" },
            { name: "U.S. Census Bureau — geocoding service", url: "https://geocoding.geo.census.gov/geocoder/Geocoding_Services_API.html" },
            { name: "U.S. Census Bureau — legislative map layers", url: "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Legislative/MapServer" },
            { name: "Texas Legislature — official address lookup", url: "https://wrm.capitol.texas.gov/" },
            { name: "U.S. House — current representative lookup", url: "https://www.house.gov/representatives/find-your-representative" },
          ]}
        />

        <div className="mt-10 grid gap-4 text-sm sm:grid-cols-3">
          <Link to="/representatives" className="border-2 border-foreground/10 p-5 hover:border-primary">
            <strong className="font-display text-xl">Representatives</strong>
            <br />
            <span className="text-xs text-muted-foreground">Current officeholders</span>
          </Link>
          <Link to="/register-to-vote" className="border-2 border-foreground/10 p-5 hover:border-primary">
            <strong className="font-display text-xl">Register</strong>
            <br />
            <span className="text-xs text-muted-foreground">Get on the rolls</span>
          </Link>
          <Link to="/texas-politics" className="border-2 border-foreground/10 p-5 hover:border-primary">
            <strong className="font-display text-xl">Texas Politics</strong>
            <br />
            <span className="text-xs text-muted-foreground">Political coverage and policy</span>
          </Link>
        </div>
      </div>
    </>
  );
}

function buildMatch(
  label: string,
  districtLabelPrefix: string,
  districtSlugPrefix: string,
  jurisdictionType: JurisdictionType,
  districtNumber: string,
  races: readonly RaceSummary[],
) {
  const race = findDistrictRace(races, jurisdictionType, districtNumber);
  return {
    label,
    districtLabel: `${districtLabelPrefix} ${districtNumber}`,
    districtSlug: `${districtSlugPrefix}-${districtNumber}`,
    race,
  };
}

function findDistrictRace(
  races: readonly RaceSummary[],
  jurisdictionType: JurisdictionType,
  districtNumber: string,
) {
  return (
    races.find(
      (race) =>
        race.jurisdictionType === jurisdictionType &&
        normalizeDistrictNumber(race.districtNumber) === normalizeDistrictNumber(districtNumber),
    ) ?? null
  );
}

function normalizeDistrictNumber(value: string | null) {
  const raw = String(value ?? "").trim();
  const numeric = Number(raw);
  return Number.isInteger(numeric) && numeric > 0 ? String(numeric) : raw;
}
