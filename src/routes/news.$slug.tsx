import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ARTICLES, isPublished, type Article } from "@/data/articles";
import type { ArticleBody } from "@/data/article-bodies";
import { getNewsStaticMaterials } from "@/lib/news-static-materials.functions";
import { getAuthor } from "@/data/authors";
import { isCompleteAuthorProfile } from "@/lib/author-indexability";
import { articleSearchImage, articleSearchAuthor } from "@/lib/news-article-search-metadata";
import gridImage from "@/assets/article-grid.jpg";
import taxbillImage from "@/assets/article-taxbill.jpg";
import rotundaImage from "@/assets/article-rotunda.jpg";
import {
  getEvergreenBySlug,
  resolveArticleSlugByTail,
  resolveArticleSlugRedirect,
  type EvergreenBody,
} from "@/lib/evergreen.functions";
import { getCloudArticleIndexability } from "@/lib/article-indexability.functions";
import { reviewedNewsMetadata } from "@/lib/reviewed-news-metadata";
import { isBadYearSlug, parseArticleSlug } from "@/lib/article-slug-integrity";
import { normalizeCategoryName, type CategoryName } from "@/lib/articles-by-category";
import { AdSlot } from "@/components/ad-slot";
import { ContextualAffiliatePanel } from "@/components/monetization/contextual-affiliate-panel";
import { NewsletterSignup } from "@/components/newsletter-signup";
import { GooglePreferredSourceCta } from "@/components/google-preferred-source-cta";
import { lawAuthorityForArticle, shouldShowEditorialLawLibrary } from "@/lib/editorial-law-authority-links";
import {
  buildSeo,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_ALT,
  isUsableSeoImage,
  imageObjectJsonLd,
  ORGANIZATION_ID,
  personJsonLd,
  SITE_URL,
  WEBSITE_ID,
} from "@/lib/seo";
import { historicalNewsReferenceContext, historicalNewsReferenceUpdatedAt, historicalNewsReferenceTakeaways } from "@/lib/historical-news-reference-context";
import { dedupeArticleBody } from "@/lib/article-dedupe";
import { articleInlinePlainText, articleInlineTokens } from "@/lib/article-inline";
import { resolveArticleImage } from "@/lib/seo-headline";
import type { HeadlineVariants } from "@/lib/ctr-score";
import { meetsArticleMainWordCount } from "@/lib/article-length";
import {
  LEGACY_SOCCER_ARCHIVE_SLUG, LEGACY_SOCCER_ARCHIVE_TITLE, LEGACY_SOCCER_ARCHIVE_DEK,
  LEGACY_SOCCER_ARCHIVE_AUTHOR, isLegacySoccerArchiveIdentity, projectLegacySoccerArchiveBody,
} from "@/lib/legacy-soccer-archive";
import { isStaticArticleIndexable } from "@/lib/static-article-indexability";
import { formatArticleDate, validArticleDate, visibleArticleDates } from "@/lib/article-visible-dates";
import {
  getArticleImageAttribution,
  getGeneratedArticleImageDisclosure,
  shouldContainArticleImage,
} from "@/lib/article-image-attribution";

type StructuredArticleBody = ArticleBody & { entities?: EvergreenBody["entities"] };
type RenderedArticle = Omit<Article, "category"> & {
  category: CategoryName;
  noindex?: boolean;
  imageAlt?: string;
  contentModifiedAt?: string | null;
  legacyPublicNoindexArchive?: true;
};

const GENERIC_FAQ_PATTERNS = [
  /where can i read more/i,
  /where can i learn more/i,
  /how can i stay updated/i,
  /check back for updates/i,
];

function latestContentUpdate(...values: Array<string | null | undefined>): string | undefined {
  let newest: string | undefined;
  let newestMs = Number.NEGATIVE_INFINITY;
  for (const value of values) {
    const iso = validArticleDate(value);
    if (!iso) continue;
    const ms = Date.parse(iso);
    if (ms > newestMs) {
      newest = iso;
      newestMs = ms;
    }
  }
  return newest;
}

function articleDates(
  article: Pick<RenderedArticle, "publishedAt" | "contentModifiedAt">,
  body: ArticleBody,
) {
  const visible = visibleArticleDates(
    article.publishedAt,
    latestContentUpdate(body.updated, article.contentModifiedAt),
  );
  return {
    published: visible.publishedIso,
    modified: visible.updatedIso ?? visible.publishedIso,
  };
}

function isSpecificFaq(faq: { q: string; a: string }) {
  const question = faq.q.trim();
  const answer = faq.a.trim();
  if (question.length < 12 || answer.length < 30) return false;
  return !GENERIC_FAQ_PATTERNS.some((pattern) => pattern.test(`${question} ${answer}`));
}

export const Route = createFileRoute("/news/$slug")({
  loader: async ({ params }): Promise<{
    article: RenderedArticle;
    body: StructuredArticleBody;
    relatedArticles: Article[];
    ctr?: { variants: HeadlineVariants | null; score: number | null } | null;
  }> => {
    const exactLegacyArchive = params.slug === LEGACY_SOCCER_ARCHIVE_SLUG;
    const article = ARTICLES.find((a) => a.slug === params.slug);
    if (!exactLegacyArchive && article && isStaticArticleIndexable(article)) {
      if (!isPublished(article)) throw notFound();
      const materials = await getNewsStaticMaterials({ data: { slug: params.slug, category: article.category } });
      const explicitBody = materials.authoredBody;
      const rawBody = explicitBody ?? buildDefaultBody(article, materials.defaultRelatedSlugs);
      const body = dedupeArticleBody(rawBody) as ArticleBody;
      const renderedArticle: RenderedArticle = {
        ...article,
        // Preserve the retired-content guard and keep generated fallback bodies
        // out of search until they have explicit, substantive article content.
        noindex: !isStaticArticleIndexable(article) || !explicitBody,
      };
      return { article: renderedArticle, body, relatedArticles: materials.relatedArticles, ctr: null };
    }
    const mapped = await resolveArticleSlugRedirect({ data: { slug: params.slug } });
    if (mapped.slug && mapped.slug !== params.slug) {
      throw redirect({ href: `/news/${encodeURIComponent(mapped.slug)}`, statusCode: 301 });
    }
    const ever = await getEvergreenBySlug({ data: { slug: params.slug } });
    // This one archival route is accepted only on the server-verified exact
    // record; no static/chat/slug fallback, promotion, extra detail query or
    // generic floor exception. Recheck the guarded main/source projection here.
    if (exactLegacyArchive) {
      if (!ever?.legacyPublicNoindexArchive || !isLegacySoccerArchiveIdentity(ever)) throw notFound();
      const body = await projectLegacySoccerArchiveBody(ever.body);
      if (!body) throw notFound();
      return {
        article: {
          slug: ever.slug, category: normalizeCategoryName(ever.category), noindex: true,
          legacyPublicNoindexArchive: true, title: LEGACY_SOCCER_ARCHIVE_TITLE,
          dek: LEGACY_SOCCER_ARCHIVE_DEK, author: LEGACY_SOCCER_ARCHIVE_AUTHOR,
          date: new Date(ever.published_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
          publishedAt: ever.published_at, contentModifiedAt: ever.updated_at, image: "/og/default.jpg",
        },
        body: { ...body, related: [] }, relatedArticles: [], ctr: null,
      };
    }
    if (!ever || !ever.body) {
      if (article) {
        if (!isPublished(article)) throw notFound();
        const materials = await getNewsStaticMaterials({ data: { slug: params.slug, category: article.category } });
        const rawBody = materials.authoredBody ?? buildDefaultBody(article, materials.defaultRelatedSlugs);
        const body = dedupeArticleBody(rawBody) as ArticleBody;
        return { article: { ...article, noindex: true }, body, relatedArticles: materials.relatedArticles, ctr: null };
      }
      const parsed = parseArticleSlug(params.slug);
      if (parsed && isBadYearSlug(params.slug)) {
        const { slug } = await resolveArticleSlugByTail({ data: { tail: parsed.tail } });
        if (slug && slug !== params.slug) {
          throw redirect({ href: `/news/${slug}`, statusCode: 301 });
        }
      }
      throw notFound();
    }
    const stubPattern = /affects Texans and is being tracked by the Keep TX Red newsroom/i;
    const introText = (ever.body.intro ?? []).join(" ").trim();
    const nonStubSections = (ever.body.sections ?? []).filter(
      (s) => !(s.paragraphs ?? []).some((p) => stubPattern.test(p)),
    );
    if (nonStubSections.length === 0 && introText.length < 200) throw notFound();
    if (!meetsArticleMainWordCount(ever.kind, ever.body)) throw notFound();
    const { noindex } = await getCloudArticleIndexability({ data: { slug: params.slug } });
    const cat = normalizeCategoryName(ever.category);
    const displayTitle = (ever.seo_headline ?? "").trim() || ever.title;
    const synth: RenderedArticle = {
      slug: ever.slug,
      category: cat,
      noindex,
      title: displayTitle,
      dek: ever.dek,
      author: ever.author,
      date: new Date(ever.published_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
      publishedAt: ever.published_at,
      contentModifiedAt: ever.updated_at,
      image: resolveArticleImage({
        slug: ever.slug,
        title: ever.title,
        dek: ever.dek,
        seo_headline: ever.seo_headline,
        discover_category: ever.discover_category,
        image_url: ever.image_url,
        image_category: ever.image_category,
        category: ever.category,
        keywords: ever.keywords,
        seo_keywords: ever.seo_keywords,
        featured_image_url: ever.featured_image_url,
        image_alt_text: ever.image_alt_text,
      }),
      imageAlt: (ever.image_alt_text ?? "").trim() || displayTitle,
    };
    const materials = await getNewsStaticMaterials({ data: { slug: params.slug, category: ever.category } });
    const historicalContext = ever.kind === "news" ? historicalNewsReferenceContext(ever.slug) : undefined;
    const historicalSections = ever.kind === "news" ? ever.body.sections?.filter((section) => !/^Permanent KTR Context$/i.test(section.heading?.trim() ?? "")) : ever.body.sections;
    const rawBody: StructuredArticleBody = {
      updated: historicalNewsReferenceUpdatedAt(ever.slug, ever.kind, ever.body.updated),
      intro: ever.body.intro,
      // Old auto-generated context sections were populated by substring matches.
      // Never render them from historical rows; curated topical context is
      // independently validated by the article router.
      sections: historicalContext ? [...(historicalSections ?? []), historicalContext] : historicalSections,
      faq: ever.body.faq,
      sources: ever.body.sources,
      related: materials.defaultRelatedSlugs,
      cta: { label: "Browse the Newsroom", href: "/news" },
      keyTakeaways: historicalNewsReferenceTakeaways(ever.slug, ever.kind, ever.body.keyTakeaways),
      entities: ever.body.entities,
    };
    return {
      article: synth,
      body: dedupeArticleBody(rawBody, { preserveNewsSources: ever.kind === "news" }) as StructuredArticleBody,
      relatedArticles: materials.relatedArticles,
      ctr: { variants: ever.headline_variants, score: ever.ctr_score },
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Article not found — Keep TX Red" },
          { name: "robots", content: "noindex,follow" },
        ],
      };
    }
    const { article, body } = loaderData;
    const path = `/news/${article.slug}`;
    const { published, modified } = articleDates(article, body);
    const authorIdentity = articleSearchAuthor(article.author, isCompleteAuthorProfile(getAuthor(article.author)) ? getAuthor(article.author)?.slug : undefined);
    const authorUrl = authorIdentity.profilePath ? `${SITE_URL}${authorIdentity.profilePath}` : undefined;
    const articleFaq = body.faq.filter(isSpecificFaq);
    const imageEvidence = articleSearchImage(article.image, isUsableSeoImage(article.image), [gridImage, taxbillImage, rotundaImage]);
    const imageAlt = article.imageAlt ?? article.title;
    // Preserve full editorial headlines in the H1 and article schema, but use
    // complete, intentional search titles for these long indexed references.
    const indexedGuideTitle: Record<string, string> = {
      "why-texas-has-no-income-tax": "Why Texas Has No Income Tax: Revenue Sources",
      "texas-border-geography-101": "Texas Border Geography: Ports & Sectors",
      "texas-border-policy-full-guide": "Texas Border Policy: Lone Star & SB 4",
      "texas-school-finance-explained": "Texas School Finance: Recapture & Funding",
      "texas-energy-economy-overview": "Texas Energy Economy: Oil, Gas, Power & ERCOT",
    };
    const reviewedMetadata = reviewedNewsMetadata(article);
    const seo = buildSeo({
      title: article.legacyPublicNoindexArchive ? "Texas Soccer and the 2026 World Cup Archive" : reviewedMetadata?.title ?? indexedGuideTitle[article.slug] ?? article.title,
      description: article.legacyPublicNoindexArchive ? "Archived 2026 World Cup coverage: Texas fan culture, FC Dallas youth participation and the original source links. Not a current news report." : reviewedMetadata?.description ?? article.dek,
      path,
      image: imageEvidence.representative ? article.image : undefined,
      imageAlt: imageEvidence.representative ? imageAlt : DEFAULT_OG_ALT,
      imageWidth: imageEvidence.width,
      imageHeight: imageEvidence.height,
      type: article.legacyPublicNoindexArchive ? "website" : "article",
      publishedTime: published,
      modifiedTime: modified,
      section: article.category,
      author: article.author,
      noindex: article.noindex === true,
    });
    const articleImage = imageEvidence.representative && seo.image !== DEFAULT_OG_IMAGE ? imageObjectJsonLd({
      url: seo.image,
      width: imageEvidence.width,
      height: imageEvidence.height,
      caption: article.title,
      alt: imageAlt,
      representativeOfPage: true,
    }) : undefined;
    return {
      meta: seo.meta,
      links: seo.links,
      // A visitor-accessible noindex archive is not independently published
      // Google News reporting. Avoid emitting NewsArticle/FAQ schema that can
      // misrepresent syndicated or draft content as original KTR reporting.
      scripts: article.noindex ? [] : [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            "@id": `${seo.url}#article`,
            url: seo.url,
            headline: article.title,
            description: seo.description,
            ...(articleImage ? { image: articleImage, thumbnailUrl: seo.image } : {}),
            datePublished: published,
            dateModified: modified,
            ...(authorUrl ? { author: personJsonLd({ name: article.author, url: authorUrl }) } : authorIdentity.fallbackOrganization ? {
              author: { "@type": "Organization", name: article.author, parentOrganization: { "@id": ORGANIZATION_ID } },
            } : {}),
            publisher: { "@id": ORGANIZATION_ID },
            isPartOf: { "@id": WEBSITE_ID },
            mainEntityOfPage: { "@type": "WebPage", "@id": `${seo.url}#webpage` },
            articleSection: article.category,
            inLanguage: "en-US",
            about: body.entities?.map((entity) => ({
              "@type": entity.type,
              name: entity.name,
              ...(entity.identifier ? { identifier: entity.identifier } : {}),
              ...(entity.url ? { url: entity.url } : {}),
              ...(entity.sameAs ? { sameAs: entity.sameAs } : {}),
            })),
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Newsroom", item: `${SITE_URL}/news` },
              { "@type": "ListItem", position: 3, name: article.title, item: seo.url },
            ],
          }),
        },
        articleFaq.length > 0
          ? {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "@id": `${seo.url}#faq`,
                mainEntity: articleFaq.map((f) => ({
                  "@type": "Question",
                  name: articleInlinePlainText(f.q),
                  acceptedAnswer: { "@type": "Answer", text: articleInlinePlainText(f.a) },
                })),
              }),
            }
          : null,
      ].filter(Boolean) as { type: string; children: string }[],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl mb-3">Article Not Found</h1>
      <p className="text-muted-foreground mb-6">That article may have moved or never existed.</p>
      <Link to="/news" className="text-primary underline">Back to the newsroom</Link>
    </div>
  ),
  errorComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl mb-3">Something went wrong</h1>
      <Link to="/news" className="text-primary underline">Back to the newsroom</Link>
    </div>
  ),
  component: ArticlePage,
});

function buildDefaultBody(a: Article, relatedSlugs: readonly string[]): ArticleBody {
  return {
    updated: (a.publishedAt ?? new Date().toISOString()).slice(0, 10),
    intro: [a.dek],
    sections: [
      {
        heading: "What This Means for Texans",
        paragraphs: [
          "Keep TX Red is tracking this story as it develops. Check back for updates and follow our daily newsroom coverage for related reporting.",
        ],
      },
    ],
    faq: [],
    sources: [
      { label: "Texas Legislature Online", url: "https://capitol.texas.gov/" },
      { label: "Texas Secretary of State", url: "https://www.sos.state.tx.us/" },
    ],
    related: [...relatedSlugs],
    cta: { label: "Browse the Newsroom", href: "/news" },
  };
}

function ArticlePage() {
  const { article, body, relatedArticles: related } = Route.useLoaderData() as {
    article: RenderedArticle;
    body: ArticleBody;
    relatedArticles: Article[];
    ctr?: { variants: HeadlineVariants | null; score: number | null } | null;
  };

  const wordCount =
    body.intro.join(" ").split(/\s+/).length +
    body.sections.reduce(
      (n, s) =>
        n +
        (s.paragraphs?.join(" ").split(/\s+/).length ?? 0) +
        (s.bullets?.join(" ").split(/\s+/).length ?? 0),
      0,
    );
  const readingMinutes = Math.max(2, Math.round(wordCount / 230));

  const visibleDates = visibleArticleDates(
    article.publishedAt,
    latestContentUpdate(body.updated, article.contentModifiedAt),
  );
  const publishedDisplay = formatArticleDate(visibleDates.publishedIso);
  const updatedDisplay = visibleDates.updatedIso ? formatArticleDate(visibleDates.updatedIso) : null;
  const author = getAuthor(article.author);
  const authorIdentity = articleSearchAuthor(article.author, isCompleteAuthorProfile(author) ? author.slug : undefined);
  const imageEvidence = articleSearchImage(article.image, isUsableSeoImage(article.image), [gridImage, taxbillImage, rotundaImage]);
  const imageAlt = article.imageAlt ?? article.title;
  const imageAttribution = getArticleImageAttribution(article.image);
  const generatedImageDisclosure = getGeneratedArticleImageDisclosure(article.image);
  const containHero = shouldContainArticleImage(article.image);
  const isKeepTxRedEditorialGraphic = String(article.image ?? "").startsWith("/images/news/editorial/");
  const lawAuthority = lawAuthorityForArticle(article);
  const isTexasLawExplainer = !article.legacyPublicNoindexArchive && shouldShowEditorialLawLibrary(article);
  const isLegacyArchive = article.legacyPublicNoindexArchive === true;


  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14" data-legacy-soccer-archive={isLegacyArchive ? "true" : undefined} data-adsense-ineligible={isLegacyArchive ? "true" : undefined}>
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-6">
        <Link to="/news" className="hover:text-primary">Newsroom</Link>
        <span className="mx-2">/</span>
        <span className="text-primary">{article.category}</span>
      </nav>

      <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-primary">{isLegacyArchive ? "Historical archive" : <>★ {article.category}</>}</span>
      <h1 className="font-display text-4xl md:text-6xl tracking-tight leading-[1.05] mt-2">{article.title}</h1>
      <p className="mt-4 max-w-3xl text-lg md:text-xl text-muted-foreground leading-7 md:leading-8 font-serif italic">{article.dek}</p>
      {isLegacyArchive ? <aside className="mt-5 rounded-lg border border-border bg-muted/20 p-4 text-sm leading-6 text-foreground">Archived historical reporting. This article preserves the earlier source-backed record and its original dates for readers following historical links. It is not current sports coverage or a newly published report.</aside> : null}

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground border-y border-border py-3">
        {isLegacyArchive || !authorIdentity.profilePath ? <span className="font-semibold text-foreground">By {article.author}</span> : <Link to={authorIdentity.profilePath} className="font-semibold text-foreground hover:text-primary underline-offset-2 hover:underline">
          By {article.author}
        </Link>}
        <span>•</span>
        <span>Published <time dateTime={visibleDates.publishedIso}>{publishedDisplay}</time></span>
        {visibleDates.updatedIso && updatedDisplay ? (
          <>
            <span>•</span>
            <span>Updated <time dateTime={visibleDates.updatedIso}>{updatedDisplay}</time></span>
          </>
        ) : null}
        <span>•</span>
        <span>{readingMinutes} min read</span>
        <span>•</span>
        <span className="uppercase tracking-wider text-[10px] font-semibold text-primary">{article.category}</span>
        {article.pillar ? (
          <>
            <span>•</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-primary">★ Pillar Guide</span>
          </>
        ) : null}
      </div>

      {isTexasLawExplainer ? (
        <aside className="mt-6 rounded-lg border border-border bg-muted/20 p-5" aria-label="Texas law library">
          <h2 className="font-display text-lg tracking-tight">Research the governing Texas law</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            This article is an editorial explainer. For the underlying legal framework, official citations,
            effective dates and related guides, consult the Texas law library and controlling statutes.
            Bills and policy proposals are not enacted law.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <Link to="/laws" className="text-primary underline underline-offset-4">Texas laws hub →</Link>
            {lawAuthority ? (
              <Link to="/laws/topic/$slug" params={{ slug: lawAuthority.slug }} className="text-primary underline underline-offset-4">
                {lawAuthority.title} →
              </Link>
            ) : null}
            <Link to="/laws/topics" className="text-primary underline underline-offset-4">Law-topic directory →</Link>
            <a href="https://statutes.capitol.texas.gov/" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Official Texas statutes ↗</a>
          </div>
        </aside>
      ) : null}

      {!isLegacyArchive ? <GooglePreferredSourceCta /> : null}

      {body.editorNote ? (
        <p className="mt-5 text-sm bg-accent/10 border-l-4 border-accent px-4 py-3 italic text-foreground/80 leading-6">
          <strong className="not-italic font-semibold text-foreground uppercase tracking-wider text-[10px] block mb-1">Editor's Note</strong>
          {body.editorNote}
        </p>
      ) : null}

      <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-muted-foreground border-l-2 border-primary/40 pl-3 leading-5">
        {isLegacyArchive ? "The preserved historical text retains its original source references and is not presented as a new update. See our " : "Reporting is based on the sources and public records cited or linked in this article. Opinion and analysis are labeled and follow our "}<Link to="/editorial-standards" className="text-foreground underline decoration-2 underline-offset-2 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">editorial standards</Link>. {!isLegacyArchive && article.noindex !== true ? <>Explore our <Link to="/sources" className="text-foreground underline decoration-2 underline-offset-2">sources and primary records</Link> or <Link to="/contact" className="text-foreground underline decoration-2 underline-offset-2">report a factual correction</Link>.</> : null}
      </p>
      {!isLegacyArchive && article.noindex !== true && article.slug === "texas-border-policy-full-guide" ? <p className="mt-3 text-sm leading-6 text-muted-foreground">For the connected reference, compare the <Link to="/texas-border-security" className="font-semibold text-primary underline underline-offset-4">Texas border security hub: authority, enacted appropriations, court chronology and crossing records</Link>.</p> : null}

      {article.image !== "/og/default.jpg" ? <figure className="my-8 md:my-10">
        <div className={`${article.slug === "texas-policing-agencies-compared" ? "aspect-[40/21]" : "aspect-[16/9]"} overflow-hidden bg-muted border-2 border-foreground/10`}>
          <img
            src={article.image}
            alt={imageAlt}
            className={`size-full ${article.slug === "texas-policing-agencies-compared" || containHero ? "object-contain" : "object-cover"} ${containHero ? "bg-white p-6 sm:p-10" : ""}`}
            width={imageEvidence.width}
            height={imageEvidence.height}
          />
        </div>
        {imageAlt.startsWith("Illustrative archival image") ? (
          <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Illustrative archival photograph of the reported subject, not a photograph of the event described.
          </figcaption>
        ) : null}
        {imageAttribution ? (
          <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {imageAttribution.caption ? <span>{imageAttribution.caption} </span> : null}
            <span>
              {isKeepTxRedEditorialGraphic ? "Graphic by " : "Photo by "}
              <a
                href={imageAttribution.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-foreground"
              >
                {imageAttribution.credit}
              </a>
              {isKeepTxRedEditorialGraphic ? (
                <>. {imageAttribution.licenseName}. {imageAttribution.usageNote}</>
              ) : (
                <>
                  {" "}via Wikimedia Commons, licensed{" "}
                  <a
                    href={imageAttribution.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-foreground"
                  >
                    {imageAttribution.licenseName}
                  </a>
                  . {imageAttribution.usageNote}
                </>
              )}
            </span>
          </figcaption>
        ) : null}
        {!imageAttribution && generatedImageDisclosure ? (
          <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {generatedImageDisclosure}
          </figcaption>
        ) : null}
      </figure> : null}

      <div className="prose prose-neutral mx-auto max-w-2xl prose-a:font-medium prose-a:text-primary prose-a:underline prose-a:underline-offset-2 prose-blockquote:my-8 prose-blockquote:border-l-4 prose-blockquote:pl-5 prose-blockquote:font-serif prose-blockquote:text-lg prose-blockquote:leading-8 prose-li:my-1.5">
        {body.intro.map((p, i) => (
          <p key={i} className="font-serif text-[17px] md:text-lg leading-8 text-foreground first:first-letter:text-5xl first:first-letter:font-bold first:first-letter:float-left first:first-letter:mr-2 first:first-letter:leading-none first:first-letter:text-primary mb-7">
            {renderInline(p)}
          </p>
        ))}

        {!isLegacyArchive ? <AdSlot placement="top" /> : null}

        {!isLegacyArchive ? <ContextualAffiliatePanel
          pathname={`/news/${article.slug}`}
          title={article.title}
          dek={article.dek}
          category={article.category}
        /> : null}

        {body.sections.map((sec, i) => (
          <section key={i} className="mt-12 md:mt-14 first:mt-10">
            <h2 className="font-display text-2xl md:text-3xl tracking-tight leading-tight mb-6 border-b border-border pb-3 text-balance">{sec.heading}</h2>
            {sec.image ? (
              <figure className="my-7 md:my-8">
                <div className="aspect-[16/9] overflow-hidden bg-muted border border-foreground/10">
                  <img src={sec.image.src} alt={sec.image.alt} loading="lazy" className="size-full object-cover" />
                </div>
                {sec.image.caption ? (
                  <figcaption className="mt-3 text-xs leading-5 text-muted-foreground italic text-center">{sec.image.caption}</figcaption>
                ) : null}
              </figure>
            ) : null}
            {sec.paragraphs?.map((p, j) => (
              <p key={j} className="font-serif text-[17px] md:text-lg leading-8 text-foreground mb-6 last:mb-0">
                {renderInline(p)}
              </p>
            ))}
            {sec.bullets ? (
              <ul className="list-disc pl-6 space-y-3 my-6">
                {sec.bullets.map((b, j) => (
                  <li key={j} className="font-serif text-[17px] md:text-lg leading-8 pl-1">{renderInline(b)}</li>
                ))}
              </ul>
            ) : null}
            {sec.table ? (
              <div className="overflow-x-auto my-7">
                <table className="w-full text-sm border-collapse border border-border">
                  <thead className="bg-secondary text-secondary-foreground">
                    <tr>
                      {sec.table.headers.map((h, j) => (
                        <th key={j} className="text-left font-semibold px-3 py-2 border border-border">{renderInline(h)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sec.table.rows.map((row, j) => (
                      <tr key={j} className="odd:bg-muted/40">
                        {row.map((cell, k) => (
                          <td key={k} className="px-3 py-2 border border-border align-top">{renderInline(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>
        ))}

        {!isLegacyArchive ? <AdSlot placement="in-content" /> : null}

        {body.faq.length > 0 ? (
          <section className="mt-14 md:mt-16">
            <h2 className="font-display text-2xl md:text-3xl tracking-tight leading-tight mb-6 border-b border-border pb-3">Frequently Asked Questions</h2>
            <dl className="space-y-7">
              {body.faq.map((f, i) => (
                <div key={i}>
                  <dt className="font-semibold text-foreground mb-2 text-base md:text-lg leading-7">{renderInline(f.q)}</dt>
                  <dd className="font-serif text-[17px] md:text-lg text-muted-foreground leading-8">{renderInline(f.a)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {body.sources.length > 0 ? (
          <section className="mt-14 md:mt-16">
            <h2 className="font-display text-xl md:text-2xl tracking-tight mb-4">Sources</h2>
            <ul className="space-y-2 text-sm leading-6">
              {body.sources.map((s, i) => (
                <li key={i}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:no-underline">
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {body.keyTakeaways && body.keyTakeaways.length > 0 ? (
          <aside className="mt-14 md:mt-16 border-2 border-primary/60 bg-primary/5 p-5 md:p-6">
            <h2 className="font-display text-xl md:text-2xl tracking-tight mb-4 text-primary">Key Takeaways</h2>
            <ul className="list-disc pl-6 space-y-3">
              {body.keyTakeaways.map((t, i) => (
                <li key={i} className="font-serif text-[17px] md:text-lg leading-8">{renderInline(t)}</li>
              ))}
            </ul>
          </aside>
        ) : null}
      </div>

      {!isLegacyArchive && body.cta ? (
        <div className="mx-auto max-w-2xl mt-14 border-2 border-primary bg-primary/5 p-6 md:p-8 text-center">
          <p className="font-display text-xl md:text-2xl tracking-tight mb-3">Take the next step</p>
          <Link
            to={body.cta.href}
            className="inline-block bg-primary text-primary-foreground px-6 py-3 font-semibold uppercase tracking-widest text-xs hover:bg-primary/90"
          >
            {body.cta.label} →
          </Link>
        </div>
      ) : null}

      {!isLegacyArchive && related.length > 0 ? (
        <section className="mt-14 pt-8 border-t-2 border-foreground">
          <h2 className="font-display text-2xl tracking-tight mb-5">Related Articles</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((r) => (
              <Link key={r.slug} to="/news/$slug" params={{ slug: r.slug }} className="group block">
                <div className="aspect-[4/3] overflow-hidden bg-muted mb-3">
                  <img src={r.image} alt={r.title} loading="lazy" className="size-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-primary">{r.category}</span>
                <h3 className="font-serif font-bold text-base leading-snug mt-1 group-hover:underline underline-offset-4">{r.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {!isLegacyArchive ? <>
        <AdSlot placement="footer" />
        <div className="mt-10">
          <NewsletterSignup sourcePage={`/news/${article.slug}`} compact />
        </div>
      </> : null}
    </article>
  );
}

function renderInline(text: string) {
  return articleInlineTokens(text).map((token, i) => {
    if (token.kind === "strong") return <strong key={i}>{token.text}</strong>;
    if (token.kind !== "link") return token.text;
    const { text: label, href } = token;
    if (href.startsWith("/")) {
      return <Link key={i} to={href} className="text-primary font-medium underline underline-offset-2 hover:no-underline">{label}</Link>;
    }
    return <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="text-primary font-medium underline underline-offset-2 hover:no-underline">{label}</a>;
  });
}
