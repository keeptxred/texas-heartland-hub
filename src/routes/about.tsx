import { createFileRoute } from "@tanstack/react-router";
import heroImg from "@/assets/about-hero.png.asset.json";
import { SocialLinks } from "@/components/social-links";
import { BrandIdentity } from "@/components/brand-identity";
import { buildSeo, SITE_URL } from "@/lib/seo";

const PAGE_URL = `${SITE_URL}/about`;
const ABOUT_TITLE = "About: Texas News & Editorial Standards | Keep TX Red";
const ABOUT_DESCRIPTION = "Learn who publishes Keep TX Red, its conservative editorial perspective, source and AI disclosures, corrections process, shop and contact options.";
const ABOUT_MODIFIED = "2026-12-21";
const ACCESSIBLE_STORE_LINK = "text-foreground underline underline-offset-4 hover:decoration-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export function aboutHead() {
  const seo = buildSeo({
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
    path: "/about",
    type: "website",
    image: heroImg.url,
    imageAlt: "Keep TX Red banner",
  });

  return {
    meta: seo.meta,
    links: seo.links,
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "About Keep TX Red",
        description: "Keep TX Red delivers Texas political news, commentary, government accountability, common-sense analysis, and a direct-to-consumer branded merchandise shop.",
        url: PAGE_URL,
        dateModified: ABOUT_MODIFIED,
        isPartOf: { "@type": "WebSite", name: "Keep TX Red", url: SITE_URL },
        about: {
          "@type": "Organization",
          name: "Keep TX Red",
          url: SITE_URL,
          email: "admin@keeptxred.com",
          description: "Independent Texas political news and analysis publication with a branded merchandise storefront on keeptxred.com.",
        },
      }),
    }],
  };
}

export const Route = createFileRoute("/about")({
  head: aboutHead,
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-primary">★ About</span>
      <h1 className="mt-2 font-display text-5xl leading-none tracking-tight md:text-6xl">ABOUT <br /><span className="text-primary">KEEP TX RED</span></h1>

      <p className="mt-4 text-sm text-muted-foreground">Editorial transparency and reader guidance updated <time dateTime={ABOUT_MODIFIED}>December 21, 2026</time>.</p>
      <div className="mt-10 space-y-8 text-base leading-relaxed">
        <section>
          <h2 className="font-display text-3xl tracking-tight">Mission</h2>
          <p className="mt-3 text-lg"><strong>Keep TX Red delivers Texas political news, commentary, government accountability, and common-sense analysis.</strong></p>
          <p className="mt-3 text-muted-foreground">We cover politics, elections, legislation, public officials, policy debates, and major statewide developments with an emphasis on clear context, primary sources, and the decisions that affect Texans.</p>
          <p className="mt-3 text-muted-foreground">We are not a political action committee, campaign, or candidate organization. We do not raise money for candidates or coordinate with campaigns. Our work is informational and explanatory.</p>
          <p className="mt-3 text-muted-foreground">Keep TX Red has a conservative editorial perspective, explained in <a href="/keep-texas-red" className="text-primary underline">our statement of purpose</a>. That perspective is distinct from the factual record: readers should be able to check reported claims independently and distinguish those claims from commentary or interpretation.</p>
        </section>

        <div className="aspect-video overflow-hidden bg-muted"><img src={heroImg.url} alt="Keep TX Red banner" width="1200" height="675" loading="lazy" decoding="async" className="size-full object-cover" /></div>

        <section>
          <h2 className="font-display text-3xl tracking-tight">What We Cover</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
            <li>Texas election reporting, voting guidance, and historical election records</li>
            <li>The Texas Legislature, committees, bills, votes, and special sessions</li>
            <li>Statewide officials, agencies, ethics, investigations, and government accountability</li>
            <li>Texas law, courts, border policy, energy, education, regulation, taxes, and public policy</li>
            <li>Major statewide political news, Texas business, and economic developments with public-policy significance</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-3xl tracking-tight">Editorial Standards</h2>
          <p className="mt-3 text-muted-foreground">Our reporting prioritizes verifiable facts and primary sources, including Texas Legislature Online, the Secretary of State, the Comptroller, state agencies, court records, and county filings. Opinion and analysis are labeled. We do not publish anonymous attacks, fabricated quotations, or sponsored content disguised as reporting.</p>
          <p className="mt-3"><a href="/editorial-standards" className="text-primary underline">Read our full Editorial Standards</a> and <a href="/authors" className="text-primary underline">our editorial desks and source guidance</a>.</p>
          <h3 className="mt-5 font-display text-xl tracking-tight">Who is identified by an editorial desk?</h3>
          <p className="mt-3 text-muted-foreground">Desk bylines identify the publication and its subject area. A desk name is not evidence of an individual author’s credentials, a separate staff member, or a personal review of each article. Check the article’s own byline, source notes and review disclosures for what is actually identified.</p>
          <h3 className="mt-5 font-display text-xl tracking-tight">How can readers check a claim?</h3>
          <p className="mt-3 text-muted-foreground">Start with the article’s publication date and source links; then use the underlying record rather than another summary. Our <a href="/sources" className="text-primary underline">Sources &amp; Primary Records directory</a> explains source roles. For a concrete example, the <a href="/editorial-standards#verify-an-effective-date" className="text-primary underline">effective-date check in our editorial standards</a> compares official legislative action history with enrolled bill text. A signature date and an effective date answer different questions. If you find a discrepancy, send the article URL, precise statement and evidence through our <a href="/contact" className="text-primary underline">correction contact route</a>.</p>
        </section>

        <section>
          <h2 className="font-display text-3xl tracking-tight">AI Disclosure</h2>
          <p className="mt-3 text-muted-foreground">Keep TX Red may use AI tools to help organize, summarize, classify, research, or draft material based on public information. AI-assisted material is subject to the same sourcing, structure, evidence, publication, and corrections standards as other content. Automated validation is not represented as human editorial review; where a page has received manual editorial review, that review is tracked separately.</p>
        </section>

        <section>
          <h2 className="font-display text-3xl tracking-tight">Corrections</h2>
          <p className="mt-3 text-muted-foreground">To report a factual error, email <a href="mailto:corrections@keeptxred.com" className="text-primary underline">corrections@keeptxred.com</a> with the article URL and the specific correction. We review correction requests and add a dated note when a published article is materially changed.</p>
        </section>

        <section>
          <h2 className="font-display text-3xl tracking-tight">Editorial Independence</h2>
          <p className="mt-3 text-muted-foreground">Keep TX Red operates an independent publication and a merchandise storefront. It is not authorized by any candidate or candidate&apos;s committee. We do not accept money from campaigns or political action committees in exchange for editorial coverage.</p>
        </section>

        <section id="store-business-information" className="rounded-xl border border-border bg-secondary/30 p-6">
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-foreground">Store &amp; Business Information</span>
          <h2 className="mt-2 font-display text-3xl tracking-tight">How the Keep TX Red Shop Works</h2>
          <p className="mt-3 text-muted-foreground">Keep TX Red operates the branded merchandise storefront at <a href="/shop" className={`font-semibold ${ACCESSIBLE_STORE_LINK}`}>keeptxred.com/shop</a> alongside this publication. Products offered there are ordinary retail merchandise purchases; they are not political donations or campaign contributions.</p>
          <p className="mt-3 text-muted-foreground">Most merchandise is made to order after checkout and is manufactured and fulfilled by third-party print-on-demand production partners. Keep TX Red provides the storefront and customer-support relationship for orders placed on keeptxred.com. Card payments at checkout are processed through Stripe; do not email payment-card details.</p>
          <p className="mt-3 text-muted-foreground">For order questions, damaged or incorrect products, delivery issues, or refund requests, contact <a href="mailto:admin@keeptxred.com" className={ACCESSIBLE_STORE_LINK}>admin@keeptxred.com</a>. Our public customer-service location is Texas, United States. We currently ship merchandise only to U.S. addresses.</p>
          <p className="mt-3 text-muted-foreground">Keep TX Red is not a government entity, political party, campaign, candidate organization, or political action committee, and the shop does not imply endorsement by the State of Texas or any public office.</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <a href="/shipping-policy" className={ACCESSIBLE_STORE_LINK}>Shipping Policy</a>
            <a href="/return-refund-policy" className={ACCESSIBLE_STORE_LINK}>Return &amp; Refund Policy</a>
            <a href="/terms-of-service" className={ACCESSIBLE_STORE_LINK}>Terms of Service</a>
            <a href="/privacy" className={ACCESSIBLE_STORE_LINK}>Privacy Policy</a>
            <a href="/contact" className={ACCESSIBLE_STORE_LINK}>Customer Support</a>
          </div>
        </section>

        <section>
          <h2 className="font-display text-3xl tracking-tight">Nonpolitical Texas Resources</h2>
          <p className="mt-3 text-muted-foreground">TexasDefined is a nonpolitical sister publication from the same publisher. It covers Texas travel, relocation, food, events, culture, sports and fan culture, property-tax planning, household calculators, county and city directories, and other lifestyle resources separately from Keep TX Red&apos;s political and public-affairs coverage.</p>
          <p className="mt-3"><a href="https://texasdefined.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">Visit TexasDefined</a>.</p>
        </section>

        <section>
          <h2 className="font-display text-3xl tracking-tight">Contact</h2>
          <p className="mt-3 text-muted-foreground">General inquiries and shop support: <a href="mailto:admin@keeptxred.com" className="text-primary underline">admin@keeptxred.com</a>. Send tips to <a href="mailto:tips@keeptxred.com" className="text-primary underline">tips@keeptxred.com</a> and corrections to <a href="mailto:corrections@keeptxred.com" className="text-primary underline">corrections@keeptxred.com</a>. See the <a href="/contact" className="text-primary underline">Contact page</a> for what to include.</p>
        </section>

        <div className="border-l-4 border-primary bg-muted/40 p-5"><a href="/keep-texas-red" className="font-semibold text-primary hover:underline">Read what “Keep Texas Red” means →</a></div>
        <BrandIdentity />
        <SocialLinks />
      </div>
    </div>
  );
}
