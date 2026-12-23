import { createFileRoute, Link } from "@tanstack/react-router";
import heroFlag from "@/assets/hero-flag.jpg";
import { buildSeo, PUBLISHER_LOGO, SITE_URL } from "@/lib/seo";

const URL = `${SITE_URL}/keep-texas-red`;
const SEO_TITLE = "Keep Texas Red: Elections, Policy & Government";
const ARTICLE_TITLE = "Keep Texas Red: Elections, Policy and Conservative Government";
const DESC =
  "What Keep Texas Red means: elections, legislation, Texas public policy, and how readers can check official records and hold government accountable.";
const EMPTY_BILLS_SEARCH = { q: "", status: "", legislature: 0, chamber: "", billType: "", page: 1 } as const;

const SUPPORTING_GUIDES = [
  {
    href: "/texas-politics/texas-political-geography-history",
    title: "Texas Political Geography",
    description: "How regions, counties, metros and population change built the statewide electoral map.",
  },
  {
    href: "/texas-politics/texas-election-history",
    title: "Texas Election History",
    description: "The transition from one-party primary dominance to modern two-party statewide and district competition.",
  },
  {
    href: "/texas-politics/how-texas-became-republican",
    title: "How Texas Became Republican",
    description: "A source-backed chronology of the state's modern partisan realignment and governing transition.",
  },
  {
    href: "/texas-politics/texas-urban-suburban-rural-politics-history",
    title: "Urban, Suburban and Rural Texas Politics",
    description: "How cities, suburbs, exurbs and rural counties developed different electoral patterns.",
  },
  {
    href: "/texas-politics/why-texas-is-politically-competitive",
    title: "Why Texas Is Politically Competitive",
    description: "How population growth, turnout and regional margins can produce competition beneath statewide results.",
  },
  {
    href: "/texas-politics",
    title: "Texas Politics",
    description: "Texas political reporting, government and policy context.",
  },
] as const;

export function keepTexasRedHead() {
  const seo = buildSeo({
    title: SEO_TITLE,
    description: DESC,
    path: "/keep-texas-red",
    type: "article",
    image: heroFlag,
    imageAlt: "Texas state flag waving against a clear sky",
    publishedTime: "2026-06-27",
    modifiedTime: "2026-12-22",
    section: "Texas Politics",
    author: "Keep TX Red Editorial Team",
  });

  return {
    meta: seo.meta,
    links: seo.links,
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: ARTICLE_TITLE,
          description: DESC,
          image: [heroFlag],
          datePublished: "2026-06-27",
          dateModified: "2026-12-22",
          author: { "@type": "Organization", name: "Keep TX Red Editorial Team" },
          publisher: {
            "@type": "NewsMediaOrganization",
            name: "Keep TX Red",
            url: `${SITE_URL}/`,
            logo: { "@type": "ImageObject", url: PUBLISHER_LOGO },
          },
          mainEntityOfPage: { "@type": "WebPage", "@id": URL },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Keep Texas Red", item: URL },
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Keep Texas Red supporting guides",
          itemListElement: SUPPORTING_GUIDES.map((guide, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: guide.title,
            url: `${SITE_URL}${guide.href}`,
          })),
        }),
      },
    ],
  };
}

export const Route = createFileRoute("/keep-texas-red")({
  head: keepTexasRedHead,
  component: KeepTexasRedPage,
});

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="font-display text-3xl md:text-4xl tracking-tight border-b border-border pb-2">
        {title}
      </h2>
      <div className="mt-4 space-y-4 font-serif text-base md:text-lg leading-relaxed text-foreground">
        {children}
      </div>
    </section>
  );
}

function KeepTexasRedPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <nav aria-label="Breadcrumb" className="mb-6 text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-primary">Keep Texas Red</span>
      </nav>

      <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-primary">Pillar Guide</span>
      <h1 className="mt-2 font-display text-4xl md:text-6xl tracking-tight leading-[1.05]">
        Keep Texas Red: Elections, Policy and Conservative Government
      </h1>
      <p className="mt-4 text-lg md:text-xl text-muted-foreground leading-snug font-serif italic">
        A guide to the elections, institutions, laws and policy debates that shape conservative government in Texas.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-border py-3 text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">By Keep TX Red Editorial Team</span>
        <span>•</span>
        <span>Updated <time dateTime="2026-12-22">December 22, 2026</time></span>
      </div>

      <div className="my-8 aspect-[16/9] overflow-hidden border-2 border-foreground/10 bg-muted">
        <img src={heroFlag} alt="Texas state flag waving against a clear sky" className="size-full object-cover" width={1280} height={720} />
      </div>

      <p className="font-serif text-base md:text-lg leading-relaxed text-foreground">
        “Keep Texas Red” is a political objective: maintain conservative governing majorities while holding elected officials accountable for the policies they campaign on. It involves more than party labels. Voters judge candidates and officeholders on border security, taxation and spending, energy reliability, education policy, constitutional rights, public safety, election administration and the proper limits of government.
      </p>

      <Section id="elections" title="Elections Are the Foundation">
        <p>
          Texas voters choose statewide officials, legislators, judges, members of Congress, county officials, school-board members and local leaders. Primary elections help determine the direction of the Republican Party, especially in districts where a primary winner faces little or no general-election competition. Compare the official primary and general-election results for the specific district. Runoffs, low-turnout local elections and constitutional-amendment elections can therefore matter as much as the most visible statewide race.
        </p>
        <p>
          Keep TX Red covers campaigns, elections, governance, and policy through <Link to="/texas-politics" className="text-primary underline">Texas Politics</Link>. Voters can also use the <Link to="/representatives" className="text-primary underline">representatives directory</Link> to connect campaign promises with an official’s actual record.
        </p>
        <p>
          For the geographic and demographic forces beneath those statewide results, see <Link to="/texas-politics/why-texas-is-politically-competitive" className="text-primary underline">Why Texas Is Politically Competitive</Link>, which connects population growth, turnout, metro and rural margins, changing suburbs, South Texas and redistricting to the statewide electoral map.
        </p>
      </Section>

      <Section id="legislature" title="The Legislature Turns Campaigns Into Law">
        <p>
          The Texas Legislature meets in regular session every two years, with special sessions called by the governor. The House and Senate consider thousands of bills, but committee chairs, calendars, deadlines and procedural rules determine which proposals receive a vote. The lieutenant governor exercises substantial control over the Senate, while the House speaker shapes committee assignments and floor access in the lower chamber.
        </p>
        <p>
          Readers can search legislation in the <Link to="/bills" search={EMPTY_BILLS_SEARCH} className="text-primary underline">Texas bills database</Link>, review the <Link to="/texas-legislature" className="text-primary underline">Texas Legislature guide</Link> and follow the committees that decide whether legislation advances.
        </p>
      </Section>

      <Section id="verify-a-policy-record" title="How to Check a Policy Claim Against the Record">
        <p>
          Start with the exact session and bill number, not just a headline or a sponsor’s description. The legislative record answers three different questions: whether the proposal became law, when its authority took effect, and whether the agencies completed the required implementation. The answers need not share a date.
        </p>
        <p>
          For example, <a href="https://capitol.texas.gov/billlookup/History.aspx?Bill=HB150&amp;LegSess=89R" className="text-primary underline">89th regular-session HB 150</a> established the Texas Cyber Command and directed a transfer of specified Department of Information Resources duties. The official action history records the governor’s signature on June 2, 2025. The <a href="https://capitol.texas.gov/billlookup/BillStages.aspx?Bill=HB150&amp;LegSess=89R" className="text-primary underline">bill stages</a> give September 1, 2025 as the effective date.
        </p>
        <p>
          The <a href="https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00150F.HTM" className="text-primary underline">enrolled law</a> gives a separate transition schedule. Section 50(e) required an interagency memorandum of understanding by January 1, 2026 to plan the transfer; Section 50(d) set December 31, 2026 as the deadline for transferring the specified functions and related resources. Those statutory deadlines are not proof of actual transfer completion. To establish completion, look for a dated agency implementation record rather than relying on the signature or the statutory dates alone.
        </p>
        <p>
          When evaluating a news claim, record the exact provision, its implementation requirements, and any applicable later changes before drawing a conclusion. See our <Link to="/texas-government/reference/$slug" params={{ slug: "how-to-read-a-texas-bill" }} className="text-primary underline">guide to reading a Texas bill</Link> for a longer explanation. Our <Link to="/about" className="text-primary underline">publisher information</Link> explains how we separate documented facts from our editorial perspective.
        </p>
      </Section>

      <Section id="border" title="Border Policy and State Authority">
        <p>
          The Texas–Mexico boundary follows about 1,255 miles of the Rio Grande, as shown on the official IBWC boundary map. Immigration enforcement is primarily federal, but state government controls the Department of Public Safety, the Texas National Guard, criminal law, state spending and many operations affecting border counties. That division of authority creates recurring legal disputes over what Texas may do when state leaders believe federal enforcement is inadequate.
        </p>
        <p>
          Serious coverage must distinguish political claims from legal authority, appropriated spending, court orders and measurable outcomes. Keep TX Red follows those records rather than treating every announcement as a completed policy result.
        </p>
      </Section>

      <Section id="energy" title="Energy Reliability and Regulation">
        <p>
          Texas is a leading producer of oil, natural gas, wind and solar power. State policy must balance production, transmission, affordability and grid reliability. ERCOT manages most of the state’s electric grid, while the Public Utility Commission, the Railroad Commission, the Legislature and other agencies hold different regulatory responsibilities.
        </p>
        <p>
          Energy debates often turn on who pays for reliability, how dispatchable generation is encouraged, how transmission is built and how regulators measure performance. Those are government and legislative questions, not merely market stories.
        </p>
      </Section>

      <Section id="taxes" title="Taxes, Spending and Accountability">
        <p>
          Texas has no individual state income tax, but state and local government rely on sales taxes, property taxes, severance taxes, franchise taxes, fees and federal funds. Property-tax policy involves school finance, appraisal rules, exemptions, tax rates and local government budgets. The Legislature can change parts of that system, but counties, cities, school districts and special districts retain important responsibilities.
        </p>
        <p>
          Keep TX Red covers the policy choices, voting records, appropriations and official fiscal documents behind tax-relief claims. Household planning calculators and nonpolitical property-tax guidance belong on TexasDefined; Keep TX Red focuses on the government decisions that create or change the rules.
        </p>
      </Section>

      <Section id="education" title="Education Policy and Parental Authority">
        <p>
          Texas education policy includes school finance, curriculum standards, testing, teacher policy, school safety, parental rights, charter schools, education savings accounts and oversight of local districts. Authority is divided among the Legislature, governor, Texas Education Agency, State Board of Education and locally elected school boards.
        </p>
        <p>
          Because school-board and legislative elections directly affect those policies, education coverage belongs within the site’s civic and political mission when it is grounded in official actions, public records and accountable decision-makers.
        </p>
      </Section>

      <Section id="rights" title="Constitutional Rights and the Courts">
        <p>
          Gun rights, religious liberty, speech, due process, property rights and limits on administrative power remain central Texas political issues. Legislation is only one part of the story. State and federal courts determine whether laws survive constitutional challenges, while the attorney general and local governments frequently shape how disputes reach the judiciary.
        </p>
        <p>
          The <Link to="/laws" className="text-primary underline">Texas laws hub</Link> provides plain-language context, while current reporting connects legal disputes to elections, officeholders and legislative action.
        </p>
      </Section>

      <Section id="accountability" title="Keeping Red Government Accountable">
        <p>
          Supporting conservative government does not require accepting every claim from a Republican officeholder. In practice, government accountability means checking bill text, votes, budgets, contracts, agency rules, court filings, campaign-finance records and official results. It also means distinguishing proposals from enacted laws and announcements from measurable implementation.
        </p>
        <p>
          Keep TX Red exists to connect political news to the institutions and records behind it. The goal is to help Texans understand who made a decision, what authority they used, what the policy actually does and what voters can do next.
        </p>
      </Section>

      <section className="mt-12 rounded-2xl border border-primary/20 bg-primary/[0.03] p-6 md:p-8" aria-labelledby="supporting-guides">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Supporting content</p>
        <h2 id="supporting-guides" className="mt-2 font-display text-3xl tracking-tight">Understand the Texas political landscape</h2>
        <p className="mt-3 leading-7 text-muted-foreground">
          These guides provide the historical, geographic and current-election context behind the Keep Texas Red pillar.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {SUPPORTING_GUIDES.map((guide) => (
            <a key={guide.href} href={guide.href} className="rounded-xl border bg-card p-5 transition hover:border-primary hover:shadow-sm">
              <h3 className="font-bold text-primary">{guide.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{guide.description}</p>
            </a>
          ))}
        </div>
      </section>

<section className="mt-8 rounded-xl border bg-card p-5 md:p-7" aria-label="Evidence and editorial viewpoint"><h2 className="font-display text-2xl tracking-tight">Evidence and editorial viewpoint</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">Keep TX Red publishes a conservative editorial perspective. A stated position is not itself a factual record. Readers can check the underlying bill, vote, budget, agency record or court decision regardless of whether they share that viewpoint. Policy arguments should be distinguished from reported events and verified official findings.</p><ul className="mt-4 space-y-2 text-sm"><li><a href="https://www.sos.texas.gov/elections/research-election-data" className="font-semibold text-primary underline underline-offset-4">Texas Secretary of State election records</a> — Compare district-level primary and general results.</li><li><a href="https://tcss.legis.texas.gov/resources/CN/htm/CN.3.htm" className="font-semibold text-primary underline underline-offset-4">Texas Constitution, Article III</a> — Legislative structure and regular sessions.</li><li><a href="https://www.ibwc.gov/wp-content/uploads/2023/06/US-Mx_Boundary_Map.pdf" className="font-semibold text-primary underline underline-offset-4">IBWC boundary map</a> — International river boundary mileage.</li><li><a href="https://www.eia.gov/electricity/state/Texas/" className="font-semibold text-primary underline underline-offset-4">EIA Texas electricity profile</a> — Generation and energy data.</li><li><a href="https://comptroller.texas.gov/taxes/property-tax/basics.php" className="font-semibold text-primary underline underline-offset-4">Texas Comptroller property tax</a> — Local and state responsibilities.</li><li><a href="/editorial-standards" className="font-semibold text-primary underline underline-offset-4">Editorial standards</a> — Our distinction between reporting, synthesis, opinion and corrections.</li><li><a href="/texas-legislature" className="font-semibold text-primary underline underline-offset-4">Texas Legislature</a> — Find official chamber and committee records.</li><li><a href="/data" className="font-semibold text-primary underline underline-offset-4">Texas Data Center</a> — Locate official measurements and their limitations.</li><li><a href="/contact" className="font-semibold text-primary underline underline-offset-4">Contact</a> — Send documented factual corrections.</li></ul></section>
      <section className="mt-12 border-t border-border pt-8">
        <h2 className="font-display text-2xl tracking-tight">Continue exploring</h2>
        <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <li><Link to="/news" className="text-primary hover:underline">Latest Texas news →</Link></li>
          <li><Link to="/texas-politics" className="text-primary hover:underline">Texas politics →</Link></li>
          <li><Link to="/texas-politics/why-texas-is-politically-competitive" className="text-primary hover:underline">Why Texas is politically competitive →</Link></li>
          <li><Link to="/texas-economy" className="text-primary hover:underline">Texas economic policy →</Link></li>
          <li><Link to="/bills" search={EMPTY_BILLS_SEARCH} className="text-primary hover:underline">Search Texas bills →</Link></li>
          <li><Link to="/about" className="text-primary hover:underline">About Keep TX Red →</Link></li>
        </ul>
      </section>
    </article>
  );
}
