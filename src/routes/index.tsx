import { createFileRoute, Link } from "@tanstack/react-router";
import { getAuthor } from "@/data/authors";
import { GooglePreferredSourceCta } from "@/components/google-preferred-source-cta";
import { getDailyArticles, type DailyArticle } from "@/lib/daily-news.functions";
import { loadCurrentNewsSnapshot, type CurrentNewsSnapshot } from "@/lib/current-news-snapshot";
import { CurrentNewsReadNotice } from "@/components/current-news-read-notice";
import { homepageNewsReports, newsroomPublicationDate } from "@/lib/newsroom-presentation";
import { homepageStoryTopic, legislativeRecordContext, selectHomepageStories, homepageDisplayHeadline, homepageBeatStories, HOMEPAGE_BEATS, type HomepageVisual } from "@/lib/homepage-editorial";
import { AdSlot } from "@/components/ad-slot";
import { ELECTION_FEATURE_FLAGS } from "@/lib/elections/featureFlags";
import { buildSeo, SITE_URL, webPageJsonLd, websiteJsonLd } from "@/lib/seo";
import { shouldContainArticleImage } from "@/lib/article-image-attribution";

const EMPTY_SHOP_SEARCH = { category: undefined, collection: undefined, q: undefined, sort: undefined } as const;

const HOMEPAGE_FAQS = [
  {
    question: "What does Keep TX Red cover?",
    answer: "Keep TX Red covers Texas news, elections, the Legislature, bills, public officials, government accountability, business and the economy, and major policy debates affecting Texans.",
  },
  {
    question: "Is Keep TX Red news, commentary, or both?",
    answer: "Both. Keep TX Red publishes source-backed reporting and reference pages as well as clearly labeled commentary. The Texas Case section contains the site's permanent editorial positions, while factual reference resources preserve source and methodology context.",
  },
  {
    question: "How does Keep TX Red source government and election information?",
    answer: "Reference pages prioritize official Texas records, election authorities, legislative sources, government agencies, and other attributable primary sources. Keep TX Red separates sourced facts from forecasts, model output, and editorial conclusions.",
  },
  {
    question: "How can I find my Texas representatives or track a bill?",
    answer: "Use the Representatives and Find Your Representative resources for elected officials, and the Texas Bill Tracker for legislation, actions, sponsors, committees, and official documents.",
  },
  {
    question: "How can I request a correction or send Keep TX Red a tip?",
    answer: "Use the Contact page to send questions, tips, or correction requests. Keep TX Red's Editorial Standards explain the site's sourcing, accuracy, corrections, and AI-use practices.",
  },
] as const;

const FEATURED_RESEARCH = [
  {
    label: "Texas tax analysis",
    title: "Where Texas government gets its money",
    description: "Review official revenue sources and the important distinction between state taxes and local property taxes.",
    href: "/news/why-texas-has-no-income-tax",
  },
  {
    label: "Texas law reference",
    title: "Find Texas laws and official statutes",
    description: "Browse Texas legal topics and cross-check the controlling statutes, effective dates and official source records.",
    href: "/laws",
  },
  {
    label: "Public-record research",
    title: "Trace a bill through the Legislature",
    description: "Search legislative sessions, sponsors, status, actions and documents, then verify details with Texas Legislature Online.",
    href: "/bills",
  },
] as const;

function homepageFaqJsonLd() {
  return {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: HOMEPAGE_FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

function homepageHead() {
  const title = "Keep TX Red | Texas Politics, Government & Accountability";
  const description = "Keep Texas Red (Keep TX Red) covers Texas politics, elections, government accountability, legislation, public officials, policy, business, and the economy.";
  const seo = buildSeo({ title, description, path: "/", image: "/og/ktr-homepage.jpg", imageWidth: 1200, imageHeight: 630, imageAlt: "Keep TX Red — Texas news, politics and accountability", type: "website" });
  return {
    meta: seo.meta,
    links: seo.links,
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          { ...websiteJsonLd(), "@context": undefined },
          { ...webPageJsonLd({ name: title, description, path: "/", image: { url: "/og/ktr-homepage.jpg", caption: "Keep TX Red", alt: "Keep TX Red — Texas news, politics and accountability" } }), "@context": undefined, url: `${SITE_URL}/` },
          homepageFaqJsonLd(),
        ],
      }),
    }],
  };
}

export const Route = createFileRoute("/")({ head: homepageHead, loader: async () => ({ ...await loadCurrentNewsSnapshot(() => getDailyArticles(), (articles) => articles), editorialAsOf: new Date().toISOString() }), component: Index });

function BreakingStrip({ articles }: { articles: DailyArticle[] }) {
  const breaking = articles.filter((article) => article.slug && article.title && article.is_breaking).slice(0, 3);
  if (breaking.length === 0) return null;

  return (
    <section className="border-b bg-primary text-primary-foreground" aria-label="Breaking news">
      <div className="mx-auto max-w-[1200px] px-6 py-4 sm:py-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:gap-6">
          <p className="shrink-0 text-xs font-extrabold uppercase tracking-[0.22em]">Breaking</p>
          <div className="grid flex-1 gap-3 md:grid-cols-3 md:gap-5">
            {breaking.map((article) => (
              <Link key={article.slug} to="/news/$slug" params={{ slug: article.slug }} className="font-semibold leading-snug hover:underline">
                {article.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ElectionSeasonSpotlight() {
  if (!ELECTION_FEATURE_FLAGS.homepagePromotion) return null;

  return (
    <section className="border-b bg-primary/5" aria-labelledby="election-central-spotlight">
      <div className="mx-auto grid max-w-[1200px] gap-6 px-6 py-8 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-primary">2026 election season</p>
          <h2 id="election-central-spotlight" className="mt-2 font-display text-3xl tracking-tight">Election Central is KTR's dedicated election authority destination</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">Follow Texas races, candidate profiles, polls, forecasts, voting logistics, methodology, district pages, and sourced results from one canonical destination.</p>
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <Link to="/elections/2026" className="rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Open Election Central →</Link>
          <Link to="/elections/voting" className="rounded-md border bg-background px-5 py-3 text-sm font-semibold">Voting guide</Link>
        </div>
      </div>
    </section>
  );
}

function ResearchSpotlight() {
  return (
    <section className="border-t bg-background" aria-labelledby="ktr-research-spotlight">
      <div className="mx-auto max-w-[1200px] px-6 py-14 sm:py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Research & public records</p>
        <h2 id="ktr-research-spotlight" className="mt-2 font-display text-3xl sm:text-4xl">Understand the Texas record</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">
          Use dated explanations and practical government-record tools to examine the laws, taxes and legislative decisions behind political claims. These are not presented as today's breaking news.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {FEATURED_RESEARCH.map((item) => (
            <a key={item.href} href={item.href} className="group rounded-xl border bg-card p-6 transition hover:border-primary hover:shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">{item.label}</p>
              <h3 className="mt-3 text-xl font-semibold leading-snug group-hover:text-primary">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.description}</p>
              <span className="mt-5 block text-sm font-semibold text-primary">Explore the source-backed resource →</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomepageFaqs() {
  return (
    <section className="border-t bg-muted/30" aria-labelledby="keep-tx-red-faq">
      <div className="mx-auto max-w-[1200px] px-6 py-8 sm:py-10">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Keep TX Red FAQ</p>
          <h2 id="keep-tx-red-faq" className="mt-2 font-display text-3xl sm:text-4xl">Questions about Keep TX Red</h2>
          <p className="mt-3 leading-7 text-muted-foreground">A quick guide to KTR coverage, sourcing, government resources, and corrections.</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {HOMEPAGE_FAQS.map((item) => (
            <details key={item.question} className="rounded-md border bg-card p-4"><summary className="cursor-pointer font-semibold">{item.question}</summary><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.answer}</p></details>
          ))}
        </div>
        <p className="mt-7 text-sm text-muted-foreground">
          Need more detail? <Link to="/editorial-standards" className="font-semibold text-primary hover:underline">Read the Editorial Standards</Link> or <Link to="/contact" className="font-semibold text-primary hover:underline">contact Keep TX Red</Link>.
        </p>
      </div>
    </section>
  );
}

function Index() {
  return <PoliticalHomepage />;
}

function StoryMetadata({ article }: { article: DailyArticle }) {
  const record = legislativeRecordContext(article);
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs">
      <span className="font-bold uppercase tracking-wider text-primary">{homepageStoryTopic(article)}</span>
      <time dateTime={article.published_at} className="text-muted-foreground">{newsroomPublicationDate(article.published_at)}</time>
      {record && <span className="border-l pl-2 font-semibold text-muted-foreground">{record.bill}</span>}
    </p>
  );
}

function StoryVisual({ article, visual, lead = false }: { article: DailyArticle; visual: HomepageVisual; lead?: boolean }) {
  return (
    <figure>
      <Link to="/news/$slug" params={{ slug: article.slug }} aria-label={`Read: ${article.title}`} className="block overflow-hidden rounded-sm bg-muted">
        <img src={visual.src} alt={visual.alt} width={1440} height={960}
          srcSet={visual.kind === "archive" ? `${visual.src.replace(".webp", "-640.webp")} 640w, ${visual.src.replace(".webp", "-960.webp")} 960w, ${visual.src} 1440w` : undefined}
          sizes={lead ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
          fetchPriority={lead ? "high" : "auto"} loading={lead ? "eager" : "lazy"}
          className={`w-full aspect-[16/9] ${lead ? "max-h-[340px]" : "max-h-[190px]"} ${shouldContainArticleImage(visual.src) ? "object-contain bg-white p-3" : "object-cover object-center"}`} />
      </Link>
      {visual.kind === "archive" && (
        <figcaption className="mt-1.5 text-[11px] leading-4 text-muted-foreground">Archive: {visual.subject}; not the reported event. <a href={visual.creditUrl} className="underline underline-offset-2 hover:text-primary">{visual.author} / Wikimedia Commons</a> · <a href={visual.licenseUrl} className="underline underline-offset-2">{visual.license}</a> (resized/cropped for display).</figcaption>
      )}
    </figure>
  );
}

function StoryByline({ author }: { author: string }) {
  const name = author || "Keep TX Red Newsroom";
  const desk = getAuthor(name);
  return <span>By <a href={desk ? `/authors/${desk.slug}` : "/authors"} className="font-medium underline underline-offset-2">{name}</a></span>;
}

function StoryContext({ article }: { article: DailyArticle }) {
  const record = legislativeRecordContext(article);
  if (!record) return null;
  return <p className="mt-2 text-xs leading-relaxed text-muted-foreground"><strong>Legislative status:</strong> the source is the introduced version, not proof of enactment. <a href={record.url} className="font-semibold text-primary underline underline-offset-2">Read the introduced text</a>.</p>;
}

function LeadStory({ article, visual }: { article: DailyArticle; visual: HomepageVisual | null }) {
  return (
    <article data-homepage-lead className="min-w-0">
      {visual && <StoryVisual article={article} visual={visual} lead />}
      <div className={visual ? "mt-3" : ""}><StoryMetadata article={article} /></div>
      <h3 className="mt-2 font-serif text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
        <Link to="/news/$slug" params={{ slug: article.slug }} className="hover:text-primary focus-visible:underline">{homepageDisplayHeadline(article)}</Link>
      </h3>
      {(article.cardDek ?? article.dek) && <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">{article.cardDek ?? article.dek}</p>}
      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs leading-5 text-muted-foreground">
        <StoryByline author={article.author} />
        {article.source_name && <span>Source: {article.source_name}</span>}
      </div>
      <StoryContext article={article} />
      <Link to="/news/$slug" params={{ slug: article.slug }} className="mt-3 inline-block text-sm font-bold text-primary hover:underline">Read the full story →</Link>
    </article>
  );
}

function FeaturedStory({ article, visual }: { article: DailyArticle; visual: HomepageVisual | null }) {
  return (
    <article data-homepage-featured className="min-w-0 border-t pt-4">
      {visual && <StoryVisual article={article} visual={visual} />}
      <div className={visual ? "mt-3" : ""}><StoryMetadata article={article} /></div>
      <h3 className="mt-1.5 font-serif text-xl font-bold leading-snug"><Link to="/news/$slug" params={{ slug: article.slug }} className="hover:text-primary focus-visible:underline">{homepageDisplayHeadline(article)}</Link></h3>
      {(article.cardDek ?? article.dek) && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{article.cardDek ?? article.dek}</p>}
      <p className="mt-2 text-xs leading-5 text-muted-foreground"><StoryByline author={article.author} />{article.source_name && ` · Source: ${article.source_name}`}</p>
    </article>
  );
}

function HeadlineStory({ article }: { article: DailyArticle }) {
  return (
    <article className="min-w-0" data-homepage-headline>
      <StoryMetadata article={article} />
      <h3 className="mt-1.5 font-serif text-lg font-bold leading-snug"><Link to="/news/$slug" params={{ slug: article.slug }} className="hover:text-primary focus-visible:underline">{homepageDisplayHeadline(article)}</Link></h3>
      <p className="mt-1.5 text-xs leading-4 text-muted-foreground"><StoryByline author={article.author} />{article.source_name && ` · Source: ${article.source_name}`}</p>
    </article>
  );
}

const CASE_LABELS: Record<string, string> = {
  "lower-taxes-limited-government": "Taxes & limited government",
  "law-order-public-safety": "Public safety",
  "secure-texas-border": "Border security",
  "parental-rights-school-choice": "Parental rights & school choice",
  "reliable-affordable-energy": "Reliable, affordable energy",
  "election-integrity": "Election integrity",
};

function HomepageTexasCase({ articles, asOf }: { articles: DailyArticle[]; asOf: string }) {
  const week = Math.floor(Date.parse(asOf) / (7 * 86_400_000));
  const byBeat = HOMEPAGE_BEATS.map(beat => ({
    slug: beat.caseSlug,
    count: articles.filter(article => (beat.topics as readonly string[]).includes(homepageStoryTopic(article))).length,
  }));
  const rotated = [...byBeat.slice(week % byBeat.length), ...byBeat.slice(0, week % byBeat.length)];
  const features = rotated.sort((a, b) => b.count - a.count).slice(0, 3);
  return (
    <section data-homepage-commentary className="border-y bg-secondary text-secondary-foreground" aria-labelledby="homepage-commentary">
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">Opinion & analysis</p>
            <h2 id="homepage-commentary" className="mt-2 font-display text-3xl">The Texas Case</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/80">Permanent editorial positions, separate from news reporting. Read the argument and inspect the factual companion independently.</p>
          </div>
          <a href="/texas-case" className="text-sm font-bold text-white underline underline-offset-4">Explore The Texas Case →</a>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {features.map((item) => (
            <article key={item.slug} className="rounded-sm border border-white/25 p-4">
              <p className="text-xs uppercase tracking-wider text-white/70">Editorial position</p>
              <h3 className="mt-1.5 font-serif text-xl font-bold"><a href={`/texas-case/${item.slug}`} className="hover:underline">{CASE_LABELS[item.slug]}</a></h3>
              <a href={`/texas-case/facts/${item.slug}`} className="mt-2 inline-block text-sm text-white/80 underline underline-offset-4">Facts & framework →</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const CIVIC_RESOURCES = [
  { title: "Find your representatives", href: "/find-representative", description: "Find the lawmakers who represent you." },
  { title: "Election policy", href: "/policy/elections", description: "Election procedures, rules and source records." },
  { title: "Texas Data Center", href: "/data", description: "Explore public data and reporting periods." },
  { title: "Sources & primary records", href: "/sources", description: "Verify the evidence behind coverage." },
  { title: "Texas Legislature", href: "/texas-legislature", description: "Sessions, chambers and committees." },
  { title: "Legislative districts", href: "/districts", description: "Explore House and Senate district records." },
  { title: "Policy trackers", href: "/policy", description: "Browse the issues shaping Texas." },
  { title: "Texas politics", href: "/texas-politics", description: "Officials, public decisions and accountability." },
  { title: "Representatives directory", href: "/representatives", description: "Browse federal and state officials." },
  { title: "Texas government offices", href: "/texas-government", description: "Find offices, responsibilities and agencies." },
  { title: "Coverage topics", href: "/topics", description: "Browse the subjects and issues KTR tracks." },
] as const;

function HomepageResources() {
  return (
    <section data-homepage-resources className="border-b bg-muted/30" aria-labelledby="homepage-resources">
      <div className="mx-auto max-w-[1320px] px-4 py-9 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Public records & research tools</p>
        <h2 id="homepage-resources" className="mt-2 font-display text-3xl">Explore Texas government</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">Keep TX Red examines Texas government decisions, legislative votes, public spending and policy. Read source-backed reporting, explore official records, and see clearly labeled conservative commentary without confusing opinion with the underlying facts.</p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-primary"><a href="/bills" className="underline underline-offset-2">Texas bill tracker</a><a href="/laws" className="underline underline-offset-2">Texas laws</a></div>
        <nav className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Texas public records and tools">
          {CIVIC_RESOURCES.map((item) => <a key={item.href} href={item.href} className="group rounded-sm border bg-background p-4 hover:border-primary focus-visible:outline-primary"><span className="flex items-start justify-between gap-2 font-semibold group-hover:text-primary">{item.title}<span aria-hidden>→</span></span><span className="mt-1 block text-sm leading-5 text-muted-foreground">{item.description}</span></a>)}
        </nav>
      </div>
    </section>
  );
}

function HomepageTopics({ articles, excluded }: { articles: DailyArticle[]; excluded: ReadonlySet<string> }) {
  return <section className="border-t bg-background" aria-labelledby="homepage-topics">
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      <h2 id="homepage-topics" className="font-display text-3xl">Inside Texas politics</h2>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">Browse coverage by issue, or use the permanent source-backed guides when there is no new reporting.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {homepageBeatStories(articles, excluded).map(beat => <article key={beat.label} className="border-t-2 border-primary bg-card p-4">
          <h3 className="font-serif text-xl font-bold">{beat.label}</h3>
          {beat.story ? <><p className="mt-2 text-xs text-muted-foreground"><time dateTime={beat.story.published_at}>{newsroomPublicationDate(beat.story.published_at)}</time></p><a className="mt-1 block font-semibold hover:underline" href={`/news/${beat.story.slug}`}>{homepageDisplayHeadline(beat.story)}</a></> : <p className="mt-2 text-sm text-muted-foreground">{beat.description}</p>}
          <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-primary">
            <a href={`/search?q=${encodeURIComponent(beat.label)}`} className="underline underline-offset-2">Find coverage →</a>
            <a href={beat.href} className="underline underline-offset-2">Reference guide →</a>
          </div>
        </article>)}
      </div>
    </div>
  </section>;
}

function HomepageBriefing({ articles }: { articles: DailyArticle[] }) {
  return <section className="border-y bg-muted/35" aria-labelledby="homepage-briefing">
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-5 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Return for the week's coverage</p>
          <h2 id="homepage-briefing" className="mt-1 font-display text-3xl">The KTR Weekly Briefing</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{articles.length ? "Browse the week's published Texas political reports in one place." : "Browse prior Texas political reporting and check back for new coverage."} Free to read online; email delivery is not available yet.</p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-primary"><a href="/briefing" className="underline underline-offset-2">Read the weekly briefing →</a><a href="/briefing.xml" className="underline underline-offset-2">Follow the RSS feed →</a></div>
        </div>
        <GooglePreferredSourceCta compact />
      </div>
    </div>
  </section>;
}

function PoliticalHomepage() {
  const { articles, readStatus, checkedAt, editorialAsOf } = Route.useLoaderData() as CurrentNewsSnapshot<DailyArticle> & { editorialAsOf: string };
  const reports = homepageNewsReports(articles, 30);
  const { lead, supporting, latest } = selectHomepageStories(reports, editorialAsOf);
  const featuredSlugs = new Set([lead?.article.slug, ...supporting.map(item => item.article.slug), ...latest.map(item => item.slug)].filter((slug): slug is string => Boolean(slug)));
  const hasNews = reports.length > 0;

  return (
    <div className="bg-background">
      <section className="border-b" aria-label="Keep TX Red masthead">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-display text-4xl leading-none tracking-tight sm:text-5xl">Keep Texas Red <span className="sr-only">(Keep TX Red)</span></h1>
            <p className="text-sm font-medium text-muted-foreground">Texas politics, elections, government and public affairs</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <time dateTime={editorialAsOf} className="text-xs font-semibold text-muted-foreground">{new Date(editorialAsOf).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "America/Chicago" })}</time>
            <Link to="/news" className="text-sm font-bold text-primary hover:underline">{hasNews ? "Latest Texas News" : "Browse dated Texas reporting"} →</Link>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-[1320px] px-4 pt-3 sm:px-6 lg:px-8">
        <CurrentNewsReadNotice readStatus={readStatus} checkedAt={checkedAt} count={reports.length} completeEmptyMessage="No verified reports were retrieved for the current-news view in the past seven days." />
      </div>
      <BreakingStrip articles={reports} />

      {!hasNews && <ResearchSpotlight />}

      {lead ? (
        <section data-homepage-news className="mx-auto max-w-[1320px] px-4 pb-9 pt-4 sm:px-6 lg:px-8" aria-labelledby="homepage-latest-news">
          <div className="flex items-center justify-between gap-4 border-t-[3px] border-primary pb-3 pt-3">
            <h2 id="homepage-latest-news" className="font-display text-2xl tracking-tight sm:text-3xl">Texas political news <span className="sr-only">— top stories</span></h2>
            <Link to="/news" className="shrink-0 text-sm font-semibold text-primary hover:underline">View all news →</Link>
          </div>
          <div className="grid gap-7 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start">
            <div data-homepage-top-stories className="min-w-0">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-primary">Top stories</p>
              <LeadStory article={lead.article} visual={lead.visual} />
            </div>
            <aside data-homepage-latest aria-labelledby="homepage-more-headlines" className="min-w-0 border-t pt-4 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
              <h3 id="homepage-more-headlines" className="border-b pb-2 font-display text-xl tracking-tight">Latest news</h3>
              <p className="mt-2 text-xs text-muted-foreground">More recent reports, newest first; featured stories shown separately</p>
              {latest.length === 0 && <p className="mt-3 text-sm text-muted-foreground">{readStatus === "complete" ? "All recent reports shown here are featured. For previous coverage, visit the news archive." : "All retrieved reports shown here are featured; the current-news feed is incomplete."}</p>}
              <div className="divide-y [&>article]:py-3">
                {latest.map((article) => <HeadlineStory key={article.slug} article={article} />)}
              </div>
              <Link to="/news" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">All Texas news →</Link>
            </aside>
            {supporting.length > 0 && <div className="grid gap-5 sm:grid-cols-2 lg:col-start-1">
              {supporting.map(({ article, visual }) => <FeaturedStory key={article.slug} article={article} visual={visual} />)}
            </div>}
          </div>
          <AdSlot placement="banner" />
        </section>
      ) : (
        <section className="mx-auto max-w-[1200px] px-6 pb-12 pt-4" aria-labelledby="ktr-previous-reporting">
          <div className="border-t pt-8">
            <h2 id="ktr-previous-reporting" className="font-display text-2xl">Previous verified reporting</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Read previously published news with its original dates and attributed sources. Older reports are not presented as new developments.</p>
            <Link to="/news" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">Browse the dated news archive →</Link>
          </div>
        </section>
      )}

      <HomepageTopics articles={reports} excluded={featuredSlugs} />
      <HomepageTexasCase articles={reports} asOf={editorialAsOf} />
      <ElectionSeasonSpotlight />
      <HomepageResources />

      {hasNews && <ResearchSpotlight />}
      <HomepageBriefing articles={reports} />

      <section className="mx-auto grid max-w-[1200px] gap-8 px-6 py-16 md:grid-cols-[1fr_0.8fr] md:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Support independent coverage</p>
          <h2 className="mt-2 font-display text-4xl">Help make Texas coverage more useful</h2>
          <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">Follow our dated reporting, share a documented tip or correction, and explore the Keep TX Red shop. Store purchases support independent reporting and platform operations.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/contact" className="rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Send a tip or correction</Link>
            <Link to="/shop" search={EMPTY_SHOP_SEARCH} className="rounded-md border px-5 py-3 text-sm font-semibold">Visit the shop</Link>
          </div>
        </div>
        <aside className="rounded-xl border bg-muted/30 p-6">
          <h3 className="text-lg font-semibold">Our sourcing commitment</h3>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">We identify reported sources, distinguish commentary from records, and welcome corrections with supporting evidence.</p>
          <Link to="/editorial-standards" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">Read editorial standards →</Link>
        </aside>
      </section>

      <HomepageFaqs />
    </div>
  );
}
