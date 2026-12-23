import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/page-hero";
import { LawGuideTopicGrid } from "@/components/laws/law-guide-topic-grid";
import { getLawsHubSummaries } from "@/lib/laws-hub-summaries.functions";
import { ARTICLES, isPublished } from "@/data/articles";
import { isStaticArticleIndexable } from "@/lib/static-article-indexability";
import { SITE_URL } from "@/lib/seo";

const EMPTY_BILLS_SEARCH = { q: "", status: "", legislature: 0, chamber: "", billType: "", page: 1 } as const;

export const Route = createFileRoute("/laws/")({
  loader: () => getLawsHubSummaries(),
  head: () => ({
    meta: [
      { title: "Texas Laws Explained: Rights, Statutes & Updates" },
      {
        name: "description",
        content:
          "Explore verified Texas law guides on rights, driving, housing, elections, employment, consumer protections, statutory sources, effective dates, and legislation.",
      },
      { property: "og:title", content: "Texas Laws Explained: Rights, Statutes & Legislative Updates" },
      { property: "og:description", content: "Browse source-backed Texas statutes and everyday legal topics, with current law separated from proposals and linked official references." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/laws` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Texas Laws Explained",
          url: `${SITE_URL}/laws`,
          description: "Evergreen guide to Texas statutes, everyday laws, and legislative updates.",
          isPartOf: { "@type": "WebSite", name: "Keep TX Red", url: `${SITE_URL}/` },
          about: [
            { "@type": "Thing", name: "Texas gun laws" },
            { "@type": "Thing", name: "Texas property tax laws" },
            { "@type": "Thing", name: "Texas election laws" },
            { "@type": "Thing", name: "Texas legislative updates" },
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Texas Laws", item: `${SITE_URL}/laws` },
          ],
        }),
      },
    ],
  }),
  component: LawsHubPage,
});

type LinkedArticle = { slug: string; title: string; blurb: string };

function articleLink(slug: string): LinkedArticle | null {
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a || !isPublished(a) || !isStaticArticleIndexable(a)) return null;
  return { slug: a.slug, title: a.title, blurb: a.dek };
}

const SECTIONS: {
  key: string;
  eyebrow: string;
  heading: string;
  intent: string;
  description: string;
  hubHref?: string;
  articleSlugs: string[];
}[] = [
  {
    key: "explained",
    eyebrow: "Section 1",
    heading: "Texas Laws Explained",
    intent: "For residents who want to understand the major statutes.",
    description:
      "The bills that decide how Texans carry, how homeowners pay, how voters cast a ballot, and what the state can do at the border. Each guide is written in plain English with citations to the actual code.",
    hubHref: "/laws/topics",
    articleSlugs: [
      "texas-gun-laws-explained",
      "texas-property-tax-laws-explained",
      "texas-election-laws-explained",
      "constitutional-carry-one-year-later",
      "how-a-bill-becomes-texas-law",
    ],
  },
  {
    key: "know",
    eyebrow: "Section 2",
    heading: "Laws You Should Know",
    intent: "For anyone who lives in Texas and just wants to stay out of trouble.",
    description:
      "Open-records rights, voting rules, school-board authority, and carry law — durable legal explainers for Texans who want the governing rules without mixing in homeowner tax-service content.",
    articleSlugs: [
      "texas-open-meetings-public-info",
      "texas-voter-registration-guide",
      "texas-school-board-powers",
      "constitutional-carry-one-year-later",
    ],
  },
  {
    key: "updates",
    eyebrow: "Section 3",
    heading: "Legislative Updates",
    intent: "For readers tracking what's changing in Austin right now.",
    description:
      "Enacted Texas laws, verified effective dates, legislative proposals, and constitutional amendments scheduled through the official election process.",
    hubHref: "/bills",
    articleSlugs: [
      "texas-new-laws-2026",
      "property-tax-relief-package",
      "speaker-special-session",
      "texas-constitutional-amendments-guide",
    ],
  },
];

const INTRO_FAQ = [
  {
    q: "How are laws actually created in Texas?",
    a: "The Texas Legislature meets in regular session for up to 140 days every odd-numbered year. A bill generally must pass both chambers in identical form, then be signed, allowed to become law without signature, or enacted over a veto. Each enacted law's effective-date provision controls.",
  },
  {
    q: "What is the difference between a Texas statute, a regulation, and a local rule?",
    a: "A statute is a law passed by the Legislature. A regulation is a rule adopted by a state agency under its statutory authority; proposed and adopted rules are generally published in the Texas Register. Local ordinances, orders and policies operate within the authority state law allows.",
  },
  {
    q: "How can Texans stay informed about legal changes?",
    a: "Check official Secretary of State notices for amendment elections and actual ballot measures, follow bill trackers during legislative sessions, and review appraisal and tax notices when issued.",
  },
  {
    q: "Do federal laws override Texas laws?",
    a: "Where federal and state law directly conflict on a matter within federal authority, federal law controls under the Supremacy Clause. Many areas — property, criminal law, elections administration, family law — are primarily state responsibilities where Texas law is the operative rule.",
  },
];

function LawsHubPage() {
  const lawHubSummaries = Route.useLoaderData();
  const sections = SECTIONS.map((s) => ({
    ...s,
    articles: s.articleSlugs.map(articleLink).filter((x): x is LinkedArticle => Boolean(x)),
  }));

  return (
    <>
      <PageHero
        eyebrow="Know Your Rights"
        title="Texas Laws Explained:"
        highlight="Rights, Statutes & Updates"
        description="Important Texas laws, everyday rights, and legislative updates — written in plain English for residents, homeowners, and voters."
      />

<div className="mx-auto max-w-6xl px-4"><section className="mt-8 rounded-xl border bg-card p-5 md:p-7" aria-label="Check whether a legal rule is still in force"><h2 className="font-display text-2xl tracking-tight">Check whether a legal rule is still in force</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">A bill's passage date, effective date and later amendments can differ. Read the current code, check the bill history, and consider applicable court orders and agency guidance. General legal information cannot determine an individual's rights or obligations in a particular case.</p><ul className="mt-4 space-y-2 text-sm"><li><a href="https://statutes.capitol.texas.gov/" className="font-semibold text-primary underline underline-offset-4">Texas Constitution and statutes</a> — Current codified law.</li><li><a href="https://www.sll.texas.gov/" className="font-semibold text-primary underline underline-offset-4">Texas State Law Library</a> — Public legal research guides.</li><li><a href="/texas-government/reference/how-to-read-a-texas-bill" className="font-semibold text-primary underline underline-offset-4">Bill research</a> — Track versions, action and effective dates.</li><li><a href="/news/texas-gun-laws-explained" className="font-semibold text-primary underline underline-offset-4">Texas firearm law</a> — Current statutory and court guidance distinctions.</li></ul></section></div>
      <nav aria-label="Find Texas law by category" className="mx-auto max-w-6xl px-4 pt-10">
        <h2 className="font-display text-3xl tracking-tight">Find Texas laws by topic</h2>
        <p className="mt-2 text-muted-foreground">Start with an everyday legal question, browse the complete law library, or consult the controlling code.</p>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["Driving & Traffic", "/laws/topic/driving-traffic-insurance-law"],
            ["Landlord & Tenant", "/laws/topic/landlord-tenant-rentals-law"],
            ["Firearms & Self-Defense", "/laws/topic/self-defense-use-of-force"],
            ["Family & Child Support", "/laws/topic/family-custody-child-support-law"],
            ["Employment", "/laws/topic/employment-wages-workplace-rights-law"],
            ["Consumer Rights", "/laws/topic/consumer-protection-deceptive-trade-law"],
            ["Elections", "/laws/topic/election-law"],
            ["Criminal Law", "/laws/topic/criminal-offenses-penalties-law"],
            ["Wills & Probate", "/laws/topic/wills-probate-inheritance-law"],
            ["Business Formation", "/laws/topic/business-formation-llc-law"],
            ["Property Tax Law", "/laws/topic/property-tax-law"],
            ["Public Records", "/laws/topic/open-records-public-information"],
            ["Parental Rights", "/laws/topic/parental-rights-education-law"],
          ].map(([label, href]) => <a key={href} href={href} className="border-2 border-border bg-card px-4 py-4 text-sm font-bold hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{label} →</a>)}
        </div>
        <div className="mt-5 flex flex-wrap gap-5 text-sm">
          <Link to="/laws/topics" className="inline-flex min-h-11 items-center px-2 py-2 font-semibold text-primary underline underline-offset-4">Browse full Texas law-topic library →</Link>
          <Link to="/laws/topic/$slug" params={{ slug: "property-tax-law" }} className="inline-flex min-h-11 items-center px-2 py-2 font-semibold text-primary underline underline-offset-4">Texas property tax law →</Link>
          <a href="https://statutes.capitol.texas.gov/" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-2 py-2 font-semibold underline underline-offset-4">Official Texas statutes ↗</a>
          <a href="https://www.sos.texas.gov/elections" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-2 py-2 font-semibold underline underline-offset-4">Official elections and ballot notices ↗</a>
        </div>
      </nav>



      <LawGuideTopicGrid topic="driving" summaries={lawHubSummaries} />

      <article className="mx-auto max-w-4xl px-4 py-10 space-y-6 text-base leading-relaxed">
        <p className="text-lg font-serif text-muted-foreground">
          Texas law is one of the most consequential things about living in Texas, and one of the least
          taught. Between the Texas Constitution, the biennial statutes passed by the Legislature, the
          rules adopted by state agencies, municipal ordinances, legally authorized county orders, and
          special-district rules, most residents encounter a piece of Texas law every day without recognizing
          it as such — the property tax bill, the driver's license renewal, the ballot in March, the
          restaurant that posts a 30.06 sign on the front door. This page is the Keep TX Red index of the
          Texas statutes that matter most, organized so a homeowner, a new resident, a voter, or a small
          business owner can find what they need in one place.
        </p>

        <h2 className="font-display text-2xl md:text-3xl tracking-tight pt-6 border-b-2 border-foreground pb-2">
          How Texas Laws Are Created
        </h2>
        <p>
          The Texas Legislature is a bicameral body of 31 state senators and 150 state representatives
          that meets in regular session for up to 140 days every odd-numbered year. In the usual process, a legislator files a bill, the bill is referred to a committee,
          and it may receive a hearing, a committee vote, floor consideration, amendments, and a chamber vote.
          The other chamber considers the bill under its own rules. Differences may be resolved through
          concurrence or a conference committee. A bill approved in identical form is sent to the governor. The governor may sign, may
          veto, or may allow the bill to become law without signature. September 1 is a common effective date, but each act's effective-date provision controls;
          some measures take effect immediately with the constitutionally required vote, and others take effect later.
        </p>
        <p>
          Between sessions, the governor may call a special session limited to topics the governor
          designates. That mechanism has been used repeatedly in recent years to address property tax
          relief, border security, and school choice. For the full walkthrough, see our guide to{" "}
          <Link to="/news/$slug" params={{ slug: "how-a-bill-becomes-texas-law" }} className="text-primary underline underline-offset-4">
            How a Bill Becomes Texas Law
          </Link>
          .
        </p>

        <h2 className="font-display text-2xl md:text-3xl tracking-tight pt-6 border-b-2 border-foreground pb-2">
          Statutes, Regulations, and Local Rules — The Three Levels of Texas Law
        </h2>
        <p>
          A Texas statute is a law enacted through the legislative process. Bills can also become law
          over a veto when the Legislature overrides it. Statutes are collected in the Texas codes — Penal, Property, Tax, Election, Family,
          Government, Health & Safety, Labor, Transportation, and dozens more — each searchable through
          Texas Legislature Online.
        </p>
        <p>
          A regulation is a rule adopted by a state agency under statutory authority. Ordinarily, proposed rules are published
          in the Texas Register for public comment before adoption; emergency rules and certain other actions have separate requirements.
          Valid adopted rules carry the force of law within their statutory grant. Property tax administration rules from
          the Comptroller, election forms from the Secretary of State, and firearm license rules from the
          Department of Public Safety all live at the regulation layer.
        </p>
        <p>
          Local rules — ordinances, resolutions, orders, and policies adopted by city councils,
          commissioners courts, school boards, MUD boards, and other local bodies — operate within the
          space state law allows. Counties, general-law cities, and home-rule cities have different sources of power. Counties
          and general-law cities generally rely on authority granted expressly or necessarily implied by
          the state constitution and statutes. Home-rule municipalities instead exercise broad local
          self-government under a voter-adopted charter, subject to the Texas Constitution,
          state law, and valid preemption. See{" "}
          <Link to="/laws/topic/$slug" params={{ slug: "local-government-authority" }} className="text-primary underline underline-offset-4">
            Texas local-government law
          </Link>
          {" "}and{" "}
          <a href="https://tcss.legis.texas.gov/resources/LG/htm/LG.5.htm" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
            Local Government Code Chapter 5
          </a>
          {" "}for the governing municipal classifications and rules.
        </p>

        <section aria-labelledby="read-a-texas-rule" className="rounded-xl border bg-card p-5 md:p-7 space-y-4">
          <h3 id="read-a-texas-rule" className="font-display text-2xl tracking-tight">Worked example: proposed, adopted and effective can be different dates</h3>
          <p>In the <a href="https://www.sos.texas.gov/sites/default/files/register/issue-3b0315d4-2026-08-21/html/August212026/Proposed%20Rules/13.CULTURAL%20RESOURCES.html" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">August 21, 2026 Texas Register (51 TexReg 5504 and 5506)</a>, the Texas State Library and Archives Commission proposed expanding 13 TAC §2.60 to explicitly cover private donors and repealing §2.61. The notice listed September 20, 2026 as the earliest possible adoption date, not a date when either change took effect.</p>
          <p>The <a href="https://www.sos.texas.gov/sites/default/files/register/issue-4801c81b-2026-11-27/html/November272026/Adopted%20Rules/13.CULTURAL%20RESOURCES.html" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">November 27, 2026 adopted-rules notice</a> identifies the same two actions, TRD-202604839 and TRD-202604840. The adoption filings were submitted November 13, 2026; both list December 3, 2026 as the effective date. The amendment was adopted without changes to the proposed text, so the Register does not print it again in the adoption notice. The repeal of §2.61 accompanied a rule amendment covering private donors; it did not repeal the underlying <a href="https://tcss.legis.texas.gov/resources/GV/htm/GV.2255.htm" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Government Code §2255.001 requirements for covered state agencies</a>.</p>
          <p><a href="https://tcss.legis.texas.gov/resources/GV/htm/GV.2001.htm" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Government Code §2001.036</a> generally places effectiveness 20 days after filing with the secretary of state, with exceptions for later dates, qualifying emergency timing and certain federal requirements. In this example November 13 to December 3 is 20 days, whereas publication on November 27 was six days before effectiveness. Section 2001.037 makes the filed official text controlling if copies conflict. Do not calculate an effective date from a notice's publication date alone.</p>
          <p>For another rule, note the full TAC title and section, compare its proposed and adopted records for any change in text, and use the effective date and current or historical text from the <a href="https://www.sos.texas.gov/rules-and-meetings" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Secretary of State's Texas Administrative Code and Register tools</a>. See our <a href="/laws/topic/administrative-rulemaking" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Texas administrative-rulemaking reference</a> for the broader process. If researching a past event, find the version that applied then, and account for any later amendment or relevant court order.</p>
          <p className="text-sm text-muted-foreground">Source records for this example checked <time dateTime="2026-12-22">December 22, 2026</time>. This is an illustration of public rule records, not a full review of every guide in the library or legal advice.</p>
        </section>

        <h2 className="font-display text-2xl md:text-3xl tracking-tight pt-6 border-b-2 border-foreground pb-2">
          Who Texas Law Actually Affects
        </h2>
        <p>
          Residents encounter Texas law most directly through the Penal Code (criminal offenses), the
          Transportation Code (driving, licensing, insurance), and the Family Code (marriage, divorce,
          custody). Homeowners are governed by the Tax Code and the Property Code, which set
          out everything from residence homestead protections to landlord-tenant obligations. Families
          rely on the Education Code and the Family Code for the schools their children attend and the
          protections they receive. Voters operate under the Election Code, one of the most detailed
          election statutes in the country. Businesses navigate the Business Organizations Code, the Tax
          Code (franchise tax), the Occupations Code (licensing), and the Labor Code.
        </p>
        <p>
          Two structural features distinguish Texas from most other states. First, the state has no
          personal income tax, subject to a constitutional prohibition on individual income tax adopted in 2019; state and local revenue instead includes sales taxes and other sources, with property taxes levied locally. Second, important public functions are administered by counties and school
          districts — 254 counties, more than 1,000 ISDs, plus municipal utility and emergency-services
          districts. What your neighbors ten miles away actually pay, and how their schools operate, can
          look nothing like what you pay and how yours does.
        </p>

        <h2 className="font-display text-2xl md:text-3xl tracking-tight pt-6 border-b-2 border-foreground pb-2">
          How Texans Stay Informed About Legal Changes
        </h2>
        <p>
          The <a href="https://lrl.texas.gov/" className="text-primary underline">Legislative Reference Library</a>, <a href="https://capitol.texas.gov/" className="text-primary underline">Texas Legislature Online</a>, and <a href="https://www.sos.texas.gov/rules-and-meetings" className="text-primary underline">Texas Register</a> are the primary official sources. Individual guides carry their own dated source reviews; this directory does not certify that every statute or case was checked on a single date. Use the <a href="https://tcss.legis.texas.gov/" className="text-primary underline">official statutes and Constitution</a> for operative text and the <a href="/editorial-standards" className="text-primary underline">editorial standards</a> for sourcing and corrections. Texas Legislature Online provides filed text, recorded actions and available votes; only measures that reach enrollment have enrolled text. A proposed constitutional amendment appears on the ballot only when submitted to voters
          under the process in Article XVII of the Texas Constitution; check the Secretary of State
          for the actual election date and certified ballot measures. Local truth-in-taxation resources provide proposed and adopted rate information for taxing units within the applicable legal requirements.
        </p>
        <p>
          For a working reader, three habits cover most of it: check the Secretary of State's official constitutional-amendment election calendar,
          review your appraisal notice when issued, and follow ongoing coverage from a
          state-focused newsroom during session. Keep TX Red maintains the{" "}
          <Link to="/bills" search={EMPTY_BILLS_SEARCH} className="text-primary underline underline-offset-4">
            Texas bill tracker
          </Link>{" "}
          during and after each session and maintains the evergreen guides below.
        </p>
      </article>

      {sections.map((section) => (
        <section key={section.key} className="border-t-4 border-foreground/10 bg-secondary/5">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-primary">★ {section.eyebrow}</span>
            <h2 className="font-display text-4xl md:text-5xl tracking-tight mt-2">{section.heading}</h2>
            <p className="mt-3 max-w-3xl font-serif text-lg text-muted-foreground">{section.description}</p>
            <p className="mt-1 max-w-3xl text-sm font-semibold uppercase tracking-wide text-primary">{section.intent}</p>

            <div className="grid md:grid-cols-2 gap-5 mt-8">
              {section.articles.map((a) => (
                <Link
                  key={a.slug}
                  to="/news/$slug"
                  params={{ slug: a.slug }}
                  className="block border-2 border-foreground/10 bg-card p-6 hover:border-primary transition-colors"
                >
                  <h3 className="font-display text-xl tracking-tight leading-snug group-hover:underline">{a.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{a.blurb}</p>
                  <span className="mt-4 inline-block text-[10px] font-bold uppercase tracking-widest text-primary">Read the guide →</span>
                </Link>
              ))}
            </div>

            {section.hubHref === "/bills" ? (
              <Link
                to="/bills"
                search={EMPTY_BILLS_SEARCH}
                className="mt-6 inline-block text-xs font-bold uppercase tracking-widest text-primary hover:underline"
              >
                Full {section.heading} hub →
              </Link>
            ) : section.hubHref ? (
              <Link
                to={section.hubHref}
                className="mt-6 inline-block text-xs font-bold uppercase tracking-widest text-primary hover:underline"
              >
                Full {section.heading} hub →
              </Link>
            ) : null}
          </div>
        </section>
      ))}

      <section className="mx-auto max-w-4xl px-4 py-14">
        <h2 className="font-display text-3xl tracking-tight border-b-2 border-foreground pb-2">Frequently Asked Questions</h2>
        <div className="mt-6 space-y-6">
          {INTRO_FAQ.map((f) => (
            <div key={f.q}>
              <h3 className="font-display text-lg tracking-tight">{f.q}</h3>
              <p className="mt-1 text-muted-foreground leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: INTRO_FAQ.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />
    </>
  );
}
