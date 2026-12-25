import { createFileRoute, Link } from "@tanstack/react-router";
import { HUBS } from "@/data/hubs";
import { HubView } from "@/components/hub-view";
import { AgedFeedSection } from "@/components/aged-feed-section";
import { PillarRelationshipNav } from "@/components/pillar-relationship-nav";
import { getRepublicHistoryDirectory } from "@/lib/republic-history-route.functions";
import { buildSeo, collectionPageScripts } from "@/lib/seo";

const HUB = HUBS.find((h) => h.slug === "texas-politics")!;
const SECTIONS = [
  { title: "County Election Offices & Ballots", description: "Official county election offices, ballot resources, and local election administration.", href: "/county-elections" },
  { title: "Why Texas Is Politically Competitive", description: "How population growth, turnout, metros, suburbs, rural margins and South Texas create different kinds of electoral competition beneath the statewide result.", href: "/texas-politics/why-texas-is-politically-competitive" },
  { title: "Republic of Texas Government", description: "The presidency, Congress, 1836 Constitution, capitals, diplomacy, public finance, annexation and transition from independent republic to state government.", href: "/texas-politics/republic-of-texas-government-history" },
  { title: "Democratic Dominance, 1876–1952", description: "How one-party Democratic control, primary politics and suffrage restrictions shaped Texas after Reconstruction.", href: "/texas-politics/texas-democratic-dominance-1876-1952" },
  { title: "Populist & Progressive Texas", description: "Farm revolt, railroad regulation, political reform and the contradictions of Progressive-era election change.", href: "/texas-politics/texas-populist-progressive-era" },
  { title: "The Ferguson Era", description: "Jim Ferguson's rise and impeachment, Ma Ferguson's governorships, patronage and factional one-party politics.", href: "/texas-politics/ferguson-era-texas-politics" },
  { title: "Texas White Primary History", description: "The Nixon cases, Grovey, Smith v. Allwright and the constitutional fight over racial exclusion from decisive primaries.", href: "/texas-politics/texas-white-primary-history" },
  { title: "Texas New Deal Politics", description: "FDR, federal relief, conservative Democratic resistance and the ideological split that preceded partisan realignment.", href: "/texas-politics/texas-new-deal-politics" },
  { title: "Texas Civil Rights Era Politics", description: "Voting-rights expansion, Lyndon Johnson, federal civil-rights laws and the breakdown of the old one-party system.", href: "/texas-politics/texas-civil-rights-era-politics" },
  { title: "Texas Democratic Party History", description: "How the Texas Democratic Party evolved from early statehood through one-party dominance, factional conflict and modern two-party competition.", href: "/texas-politics/texas-democratic-party-history" },
  { title: "Texas Republican Party History", description: "The Texas GOP from its biracial Reconstruction origins through minority status, conservative realignment and statewide control.", href: "/texas-politics/texas-republican-party-history" },
  { title: "Mexican American Political Organization", description: "LULAC, the American G.I. Forum, voter registration, MAYO, Raza Unida and the growth of Mexican American political representation.", href: "/texas-politics/texas-mexican-american-political-organization-history" },
  { title: "Women in Texas Politics", description: "Women's suffrage, voting-rights expansion and the long growth of women's political representation in Texas government.", href: "/texas-politics/texas-women-suffrage-political-representation-history" },
  { title: "Texas Political Geography", description: "How regions, counties, population growth and party coalitions built the statewide electoral map.", href: "/texas-politics/texas-political-geography-history" },
  { title: "Urban, Suburban & Rural Texas", description: "How cities, suburbs, exurbs and rural counties moved onto different partisan tracks.", href: "/texas-politics/texas-urban-suburban-rural-politics-history" },
  { title: "South Texas & Rio Grande Valley Politics", description: "Machines, voting rights, Mexican American political organization, Democratic strength and recent Republican gains.", href: "/texas-politics/south-texas-rio-grande-valley-political-history" },
  { title: "Texas Metro Realignment", description: "The separate political paths of Dallas-Fort Worth, Houston, Austin and San Antonio and their suburban rings.", href: "/texas-politics/texas-metro-regional-realignment-history" },
  { title: "Texas Election History", description: "How Texas moved from one-party primary dominance to two-party competition, Republican statewide control, modern turnout patterns.", href: "/texas-politics/texas-election-history" },
  { title: "Texas Government During the Civil War", description: "The state executive, Legislature and wartime governmental powers.", href: "/texas-politics/texas-government-during-civil-war" },
  { title: "Texas Constitutional Convention of 1875", description: "The convention that shaped the 1876 Constitution and the distribution of governmental power.", href: "/texas-politics/texas-constitutional-convention-1875" },
  { title: "Texas Constitutional History", description: "The Republic and state constitutions from 1836 through the Constitution of 1876, the plural executive, amendment system and failed 1974 rewrite.", href: "/texas-politics/texas-constitutional-history" },
  { title: "Texas Voting Rights History", description: "Poll taxes, white primaries, women's suffrage, the Voting Rights Act, federal litigation and the changing legal framework for Texas voters.", href: "/texas-politics/voting-rights-history" },
  { title: "Texas Redistricting History", description: "Census-driven maps, one-person-one-vote, the Legislative Redistricting Board, Voting Rights Act litigation and the 2003 mid-decade redraw.", href: "/texas-politics/texas-redistricting-history" },
  { title: "Legislative Districts", description: "Permanent authority pages for all 150 Texas House districts and 31 Texas Senate districts, independent of the current officeholder.", href: "/districts" },
  { title: "Policy Trackers", description: "Permanent trackers for taxes, border security, education, energy, elections, crime, water, housing, healthcare, and the state budget.", href: "/policy" },
  { title: "Texas Law Library", description: "Plain-English guides to the statutes behind property taxes, gun rights, elections, parental rights, open records, property rights, and agency power.", href: "/laws" },
  { title: "Texas Data Center", description: "Official-source maps for taxes, state spending, election results, demographics, energy, water, and public-safety data.", href: "/data" },
  { title: "Political Reference", description: "Permanent election history, government records and policy evidence; detailed search guides remain subject to publication review.", href: "/texas-political-reference" },
  { title: "Political Figures", description: "Evergreen, source-backed profiles connecting major Texas political careers to the state's Republican realignment and governing institutions.", href: "/texas-politics/figures" },
  { title: "Republicans During Reconstruction", description: "The 1867 origins of the Texas GOP, Black political leadership, the Davis administration, and the Black-and-Tan versus Lily-White struggle.", href: "/texas-politics/reconstruction-republicans" },
  { title: "Texas Supreme Court Realignment", description: "How statewide judicial elections, appointments and legal reform transformed Texas's highest civil court beginning in the late 1980s.", href: "/texas-politics/texas-supreme-court-realignment" },
  { title: "How Texas Became Republican", description: "A sourced timeline of Texas's shift from one-party Democratic rule to Republican statewide and legislative control.", href: "/texas-politics/how-texas-became-republican" },
  { title: "State Legislature", description: "Bills, special sessions, and the conservative caucus in Austin.", href: "/texas-legislature" },
  { title: "Governor & Leadership", description: "The Governor, Lt. Governor, AG, and statewide officeholders.", href: "/representatives" },
  { title: "Register to Vote", description: "Texas voter registration information and official resources.", href: "/register-to-vote" },
];

const POLITICS_TOPICS = [
  { id: "elections", label: "Elections" },
  { id: "legislature", label: "State Legislature" },
  { id: "governor-leadership", label: "Governor & Leadership" },
  { id: "voting-policy", label: "Voting & Policy" },
];
const POLITICS_TITLE = "Texas Politics, Elections & Political History";
const POLITICS_DESCRIPTION = "Explore Texas politics from statehood and redistricting to present-day elections, political geography, voting rights and government accountability.";
const POLITICS_UPDATED = "2026-12-24";
const POLITICS_HISTORICAL_CHECKED = "2026-12-21";
const DISTRICT_MAP_RECORD = "https://redistricting.capitol.texas.gov/current-districts";
const DISTRICT_COURT_RECORD = "https://www.supremecourt.gov/docket/docketfiles/html/public/25-845.html";
const TEXAS_ADMISSION_RECORD = "https://www.tsl.texas.gov/ref/abouttx/annexation/dec1845.html";
const REPUBLIC_HANDOVER_RECORD = "https://www.tsl.texas.gov/treasures/earlystate/nomore-1.html";

export function texasPoliticsHead(topic = "") {
  const seo = buildSeo({
    title: POLITICS_TITLE,
    description: POLITICS_DESCRIPTION,
    path: "/texas-politics",
    type: "website",
    imageAlt: "Keep TX Red Texas politics, elections, and political history coverage",
    noindex: Boolean(topic.trim()),
  });
  return { ...seo, scripts: topic.trim() ? [] : collectionPageScripts({ url: seo.url, title: POLITICS_TITLE, description: POLITICS_DESCRIPTION, modifiedAt: POLITICS_UPDATED, sources: ["https://www.sos.texas.gov/elections/research-election-data", "https://wrm.capitol.texas.gov/", "https://capitol.texas.gov/", TEXAS_ADMISSION_RECORD, REPUBLIC_HANDOVER_RECORD, DISTRICT_MAP_RECORD, DISTRICT_COURT_RECORD] }) };
}

export const Route = createFileRoute("/texas-politics/")({
  loader: () => getRepublicHistoryDirectory(),
  validateSearch: (search: Record<string, unknown>): { topic?: string } =>
    typeof search.topic === "string" && search.topic ? { topic: search.topic } : {},
  head: ({ match }) => {
    const topic = (match.search as { topic?: string } | undefined)?.topic ?? "";
    return texasPoliticsHead(topic);
  },
  component: TexasPoliticsPage,
});

function TexasPoliticsPage() {
  const { topic } = Route.useSearch();
  const republicHistoryPages = Route.useLoaderData();
  return (
    <>
      <HubView hub={HUB} sections={SECTIONS} filterTopic={topic}>
        <section className="mt-10">
          <h2 className="font-display text-2xl tracking-tight mb-3">Filter Coverage by Topic</h2>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/texas-politics"
              search={{ topic: "" }}
              className={`text-[11px] font-semibold uppercase tracking-widest px-3 py-1.5 border ${
                !topic ? "bg-foreground text-background border-foreground" : "border-border hover:border-primary hover:text-primary"
              }`}
            >
              All
            </Link>
            {POLITICS_TOPICS.map((t) => {
              const active = topic === t.id;
              return (
                <Link
                  key={t.id}
                  to="/texas-politics"
                  search={{ topic: active ? "" : t.id }}
                  className={`text-[11px] font-semibold uppercase tracking-widest px-3 py-1.5 border ${
                    active ? "bg-foreground text-background border-foreground" : "border-border hover:border-primary hover:text-primary"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-primary/20 bg-primary/[0.03] p-6 md:p-8" aria-labelledby="republic-government-authority">
          <div className="max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Republic and state formation</p>
            <h2 id="republic-government-authority" className="mt-2 font-display text-3xl tracking-tight md:text-4xl">How independent Texas built a government and became a state</h2>
            <p className="mt-3 leading-7 text-muted-foreground">Follow the Republic of Texas as a functioning national government: its presidency, Congress, 1836 Constitution, changing capitals, foreign diplomacy, debt and currency, annexation and the institutional handoff from President Anson Jones to Governor J. Pinckney Henderson.</p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {republicHistoryPages.map((page) => (
              <a key={page.slug} href={`/texas-politics/${page.slug}`} className="rounded-xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-sm">
                <h3 className="font-bold text-primary">{page.title}</h3>
                <p className="mt-2 line-clamp-4 text-sm leading-6 text-muted-foreground">{page.description}</p>
                <span className="mt-4 inline-flex text-sm font-bold text-primary">Read authority guide →</span>
              </a>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-xl border bg-card p-5 md:p-7" aria-labelledby="statehood-record-example">
          <h2 id="statehood-record-example" className="font-display text-2xl tracking-tight">When did Texas become a state?</h2>
          <p className="mt-3 leading-7">Texas was admitted to the United States on <strong>December 29, 1845</strong>. The Republic’s formal transfer of government took place later, on <strong>February 19, 1846</strong>. Both dates appear in Texas history because the congressional act and the transfer ceremony record different events.</p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6">
            <li>Read the <a href={TEXAS_ADMISSION_RECORD} className="font-semibold text-primary underline underline-offset-4">Congressional admission resolution, approved December 29, 1845</a>, preserved by the Texas State Library and Archives Commission.</li>
            <li>Compare the <a href={REPUBLIC_HANDOVER_RECORD} className="font-semibold text-primary underline underline-offset-4">February 19, 1846 Anson Jones valedictory address and ceremony record</a>. It documents the transfer of governing institutions, not a second admission to the Union.</li>
          </ol>
          <p className="mt-3 text-sm leading-6">The same record-reading distinction matters today: distinguish the legal event that creates authority from the date a person actually assumes office. For the historical sequence, see the <a href="/texas-politics/republic-of-texas-government-history" className="font-semibold text-primary underline underline-offset-4">Republic government guide</a>.</p>
          <p className="mt-3 text-xs text-muted-foreground">Historical example checked <time dateTime={POLITICS_HISTORICAL_CHECKED}>December 21, 2026</time>; other records retain their own dates.</p>
        </section>

        <section className="mt-8 rounded-xl border bg-card p-5 md:p-7" aria-labelledby="district-map-vintage">
          <h2 id="district-map-vintage" className="font-display text-2xl tracking-tight">Can you compare Texas district election returns across different maps?</h2>
          <p className="mt-3 leading-7">Not by district number alone. The same numbered seat can cover different communities after redistricting. A change in its reported vote total or turnout can reflect a change in boundaries as well as a change among voters.</p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6">
            <li>Start with the election year and office in the <a href="https://www.sos.texas.gov/elections/research-election-data" className="font-semibold text-primary underline underline-offset-4">Secretary of State election-data archive</a>. Its 2019–2024 results archive and 2025–present results archive are separate; distinguish the canvassed return from an election-night update.</li>
            <li>Match the map identifier on the <a href={DISTRICT_MAP_RECORD} className="font-semibold text-primary underline underline-offset-4">Texas Legislative Council's official district-plan page</a>. The 2022 and 2024 congressional elections used Plan C2193; the Council identifies Plan C2333 for the 2026 congressional elections. The state House (H2316), state Senate (S2168) and State Board of Education (E2106) have separate plans in effect since the 2022 elections. Congressional and state legislative district numbers are not interchangeable.</li>
            <li>Read the relevant court record rather than treating an old headline as the present map status. The <a href={DISTRICT_COURT_RECORD} className="font-semibold text-primary underline underline-offset-4">Supreme Court docket, No. 25-845</a>, records reversal of the challenged lower-court judgment on April 27, 2026 and issuance of judgment on May 29, 2026. That appeal concerned the injunction; it is not evidence that every separate redistricting dispute has been resolved.</li>
          </ol>
          <p className="mt-3 text-sm leading-6">For example, the district number on a 2024 congressional return alone does not establish that the 2026 return describes the same geographic electorate. Keep the year and plan identifier with each figure; for a geographically comparable measure use a documented common-boundary reconstruction, not an unqualified subtraction of totals. See our <a href="/texas-politics/texas-redistricting-history" className="font-semibold text-primary underline underline-offset-4">Texas redistricting history</a> for context. This is a record-reading example, not an election forecast or new result.</p>
          <p className="mt-3 text-xs text-muted-foreground">Focused map-record example checked <time dateTime={POLITICS_UPDATED}>December 24, 2026</time>; the historical statehood example retains its own review date.</p>
        </section>

        <section className="mt-10 max-w-3xl">
          <h2 className="font-display text-2xl tracking-tight mb-3">The Map of Texas Politics</h2>
          <div className="space-y-4 font-serif text-base text-foreground/90 leading-relaxed">
            <p>
              Texas primary elections and runoffs can be particularly consequential in districts where one party has a durable electoral advantage. However, party nominations are not the same as election to office: general elections determine who wins contested seats. Compare district-level primary and general-election returns in the <a href="https://www.sos.texas.gov/elections/research-election-data" className="font-semibold text-primary underline underline-offset-4">official election results archive</a> before drawing conclusions about turnout or competitiveness.
            </p>
            <p>
              Texas divides authority among independently elected executive officers, the legislature and the courts. The lieutenant governor presides over the Senate, while the House elects its speaker; both chambers operate under their own rules. The governor has constitutional veto and appointment powers, and the attorney general performs legal duties. Our <a href="/texas-government" className="font-semibold text-primary underline underline-offset-4">government authority directory</a> explains these separate powers and limits.
            </p>
            <p>
              KTR's <a href="/texas-politics/republic-of-texas-government-history" className="font-semibold text-primary underline underline-offset-4">Republic of Texas Government</a> authority cluster goes back to the institutional starting point: the 1836 presidency and Congress, the founding constitution, the capital fight, foreign recognition, national debt, annexation and the 1845–1846 transition from a sovereign republic to a state inside the United States.
            </p>
            <p>
              The <a href="/texas-politics/texas-democratic-dominance-1876-1952" className="font-semibold text-primary underline underline-offset-4">Texas Political Eras</a> sequence fills the long bridge from the 1876 constitutional reset to modern realignment: Democratic dominance, Populist and Progressive insurgencies, Ferguson-era factional politics, the white-primary court fight, New Deal divisions and the civil-rights transformation of the electorate.
            </p>
            <p>
              The <a href="/texas-politics/texas-political-geography-history" className="font-semibold text-primary underline underline-offset-4">Texas Political Geography</a> cluster shows how that chronology played out on the map: county returns, urban-suburban-rural divergence, South Texas and Rio Grande Valley political development, and the separate realignment paths of Dallas-Fort Worth, Houston, Austin and San Antonio.
            </p>
            <p>
              The <a href="/texas-politics/why-texas-is-politically-competitive" className="font-semibold text-primary underline underline-offset-4">Why Texas Is Politically Competitive</a> guide connects those historical patterns to the modern electoral arithmetic: rapid population growth, urban and rural margins, varied suburban trajectories, South Texas movement, turnout and redistricting.
            </p>
            <p>
              KTR's <a href="/texas-politics/texas-constitutional-history" className="font-semibold text-primary underline underline-offset-4">Texas Constitutional History</a> explains why that power is divided in the first place: the sequence from the Republic constitution through the 1845, 1861, 1866, 1869 and 1876 charters, the post-Reconstruction reaction against concentrated authority, the plural executive and the amendment system voters still use today.
            </p>
            <p>
              The <a href="/texas-politics/texas-election-history" className="font-semibold text-primary underline underline-offset-4">Texas Election History</a> guide supplies the electoral chronology, from the era when the Democratic primary usually decided statewide office through presidential ticket-splitting, Republican breakthroughs, the 1998 statewide sweep and the 2002 Texas House takeover.
            </p>
            <p>
              Our <a href="/texas-politics/voting-rights-history" className="font-semibold text-primary underline underline-offset-4">Texas Voting Rights History</a> keeps the legal history distinct from present partisan disputes: poll taxes, white-primary litigation, women's suffrage, federal voting-rights law, language access and the post-2013 preclearance framework are sourced and explained as institutional changes.
            </p>
            <p>
              The <a href="/texas-politics/texas-redistricting-history" className="font-semibold text-primary underline underline-offset-4">Texas Redistricting History</a> guide connects census-driven population change to political geography, the Legislative Redistricting Board, federal voting-rights constraints, the 2003 mid-decade congressional redraw and the map cycles behind today's races.
            </p>
            <p>
              KTR's <a href="/districts" className="font-semibold text-primary underline underline-offset-4">Texas Legislative Districts</a> give every state House and Senate seat a permanent identity. Candidate pages can come and go with election cycles and representatives can change, but the district page remains stable and reconnects the seat to the new officeholder, bills, committees, campaign-finance records, election history, and official map sources.
            </p>
            <p>
              Our <a href="/policy" className="font-semibold text-primary underline underline-offset-4">Texas Policy Trackers</a> are the permanent layer beneath the news — taxes, border security, education, school choice, energy, water, housing, immigration, gun rights, elections, criminal justice, transportation, life policy, healthcare, and the state budget. Each tracker connects the issue to official sources, laws, legislation, KTR's editorial position, and related search guides.
            </p>
            <p>
              The <a href="/laws" className="font-semibold text-primary underline underline-offset-4">Texas Law Library</a> explains the controlling statutes, while the <a href="/data" className="font-semibold text-primary underline underline-offset-4">Texas Data Center</a> identifies the authoritative datasets, methodology, and limitations behind KTR's factual claims. Together they give daily stories a permanent legal and evidentiary backbone.
            </p>
            <p>
              Our <a href="/texas-political-reference" className="font-semibold text-primary underline underline-offset-4">Texas Political Reference</a> connects election and policy questions to the permanent government, legal and evidence libraries. Detailed guides are listed only when they clear the publication review; use official records for current races, map changes, campaign activity and finance.
            </p>
            <p>
              The <a href="/texas-politics/figures" className="font-semibold text-primary underline underline-offset-4">Texas Political Figures</a> library supplies the historical people layer: source-backed evergreen profiles of governors, senators, speakers, congressional leaders and other figures who shaped Texas's partisan realignment and governing institutions.
            </p>
            <p>
              The <a href="/texas-politics/reconstruction-republicans" className="font-semibold text-primary underline underline-offset-4">Texas Republicans During Reconstruction</a> guide reaches further back to the party's 1867 origins, the central role of Black voters and organizers, Edmund J. Davis's administration, and the later fight between Black-and-Tan and Lily-White Republicans. It keeps that nineteenth-century history distinct from the modern conservative coalition while showing the institutional continuity of the party organization.
            </p>
            <p>
              The <a href="/texas-politics/texas-supreme-court-realignment" className="font-semibold text-primary underline underline-offset-4">Texas Supreme Court Realignment</a> guide explains another part of that transition: how judicial elections and appointments, tort-law politics and statewide partisan change turned the state's highest civil court into a durable Republican institution beginning in the late 1980s. It also separates the politics of selecting judges from the legal reasoning used to decide individual cases.
            </p>
            <p>
              Our <a href="/texas-politics/how-texas-became-republican" className="font-semibold text-primary underline underline-offset-4">How Texas Became Republican</a> guide connects those individual careers to the larger chronology, from the 1952 Shivercrat split and John Tower's 1961 Senate victory through the 1998 statewide sweep and the Republican takeover of the Texas House after the 2002 election.
            </p>
          </div>
        </section>
<section className="mt-8 rounded-xl border bg-card p-5 md:p-7" aria-label="Verify a Texas political claim"><h2 className="font-display text-2xl tracking-tight">Verify a Texas political claim</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">Separate a campaign statement, official election result, legislative action and enacted policy. Historical voting patterns describe past outcomes; they do not certify the winner of a new election or establish why individual voters made a choice. For an upcoming legislative term, separate the canvassed result from the identity of the person currently serving; a member-elect is not necessarily the current officeholder. The official district lookup identifies the offices that currently represent an address. Use the source archive for reported election results and the official chamber or district directory for current service.</p><p className="mt-3 text-xs text-muted-foreground">Source-navigation review: <time dateTime="2026-12-09">December 9, 2026</time> (Secretary of State election-records portal and Texas Legislature Online). Individual result and officeholder records have their own effective and verification dates.</p><ul className="mt-4 space-y-2 text-sm"><li><a href="https://www.sos.texas.gov/elections/research-election-data" className="font-semibold text-primary underline underline-offset-4">Secretary of State — official election history</a> — Use the dated result for the specific election and office.</li><li><a href="https://wrm.capitol.texas.gov/" className="font-semibold text-primary underline underline-offset-4">Official Who Represents Me?</a> — Confirm current representation for a specific address, then use the <a href="/representatives" className="text-primary underline">representative directory</a> for context.</li><li><a href="https://capitol.texas.gov/" className="font-semibold text-primary underline underline-offset-4">Texas Legislature Online</a> — Read bills, journals and official chamber action.</li><li><a href="/texas-government" className="font-semibold text-primary underline underline-offset-4">Texas government offices</a> — Distinguish elected, appointed and local authority.</li><li><a href="/glossary" className="font-semibold text-primary underline underline-offset-4">Political terminology</a> — Check the procedural meaning of terms used in coverage.</li><li><a href="/editorial-standards" className="font-semibold text-primary underline underline-offset-4">Editorial standards</a> — Distinguish KTR commentary from sourced reporting.</li></ul></section>
        <PillarRelationshipNav pillarSlug="texas-politics-government" />
      </HubView>
      <AgedFeedSection
        section="politics"
        title="Latest from Austin"
        blurb="Governor's Office press releases and statewide political updates from the Happening Now feed, filed here once they're more than 24 hours old."
      />
    </>
  );
}
