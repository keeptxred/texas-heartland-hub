import { createFileRoute, Link } from "@tanstack/react-router";
import { LeafOnlyHub } from "@/lib/leaf-only-hub";
import { TEXAS_CASE_POSITIONS } from "@/data/texas-case-all";
import { buildSeo, SITE_URL, webPageJsonLd } from "@/lib/seo";

const TITLE = "The Texas Case: Editorial Positions";
const DESCRIPTION = "Explore Keep TX Red’s editorial positions alongside separately labeled factual guides, primary sources, counterarguments and public records.";

export const Route = createFileRoute("/texas-case")({
  head: () => {
    const seo = buildSeo({ title: TITLE, description: DESCRIPTION, path: "/texas-case" });
    const itemList = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "The Texas Case",
      numberOfItems: TEXAS_CASE_POSITIONS.length,
      itemListElement: TEXAS_CASE_POSITIONS.map((position, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: position.title,
        url: `${SITE_URL}/texas-case/${position.slug}`,
      })),
    };
    return {
      meta: seo.meta,
      links: seo.links,
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(webPageJsonLd({ name: TITLE, description: DESCRIPTION, path: "/texas-case", type: "CollectionPage" })) },
        { type: "application/ld+json", children: JSON.stringify(itemList) },
      ],
    };
  },
  component: () => <LeafOnlyHub routeId="/texas-case" hub={TexasCaseHub} />,
});

function TexasCaseHub() {
  return (
    <div className="bg-background">
      <section className="border-b bg-secondary text-secondary-foreground">
        <div className="mx-auto max-w-[1100px] px-6 py-16 md:py-20">
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-primary">Keep TX Red Editorial</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-none tracking-tight md:text-7xl">The Texas Case</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-white/80 md:text-xl">Clear arguments about the policies and principles we believe make Texas freer, safer, stronger, and more accountable.</p>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-white/65">These are permanent editorial positions, not breaking-news articles. Each case states KTR's view plainly and links to a separately labeled factual companion so readers can inspect the legal framework, primary sources, and key questions without adopting the editorial conclusion.</p>
          <a href="/texas-case/facts" className="mt-7 inline-flex rounded-md border border-white/25 px-4 py-2.5 text-sm font-bold text-white hover:border-primary hover:text-primary">Browse Facts & Framework →</a>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-6 py-14">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TEXAS_CASE_POSITIONS.map((position) => (
            <article key={position.slug} className="group rounded-xl border bg-card p-6 transition hover:border-primary hover:shadow-md">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary">The Texas Case for</p>
              <h2 className="mt-2 font-display text-3xl tracking-tight group-hover:text-primary">{position.shortTitle}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{position.dek}</p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm font-bold">
                <a href={`/texas-case/${position.slug}`} aria-label={`Read the case: ${position.shortTitle}`} className="text-primary hover:underline">Read the case →</a>
                <a href={`/texas-case/facts/${position.slug}`} aria-label={`Facts and framework: ${position.shortTitle}`} className="text-muted-foreground hover:text-primary">Facts →</a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y bg-muted/30">
        <div className="mx-auto grid max-w-[1100px] gap-8 px-6 py-14 md:grid-cols-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-primary">How this section works</p>
            <h2 className="mt-2 font-display text-4xl tracking-tight">Opinion on top. Evidence underneath.</h2>
            <p className="mt-4 leading-7 text-muted-foreground">KTR does not pretend to be viewpoint-free. The Texas Case is where the editorial position is explicit. But the position does not get to rewrite the statute, invent a vote, alter a budget number, or ignore a court ruling. The factual layer remains independently labeled and verifiable.</p>
            <p className="mt-3 leading-7 text-muted-foreground">To evaluate a case, read the factual companion first. Check the date and status of the cited law, distinguish an enacted law from a proposal, and compare evidence with the editorial conclusion. See our <a href="/editorial-standards" className="text-primary underline">editorial standards</a> for sourcing and corrections.</p>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <h3 className="font-display text-2xl tracking-tight">Our editorial rules</h3>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
              <li>• State the KTR position clearly.</li>
              <li>• Make the strongest affirmative case for it.</li>
              <li>• Present the strongest serious counterargument fairly.</li>
              <li>• Separate normative claims from factual claims.</li>
              <li>• Link readers to primary laws, records, data, and KTR reference pages.</li>
              <li>• Update the page when the law or evidence materially changes.</li>
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="check-a-case" className="mx-auto max-w-[1100px] px-6 py-14">
        <div className="max-w-3xl space-y-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-primary">Worked fact check</p>
          <h2 id="check-a-case" className="font-display text-3xl tracking-tight">How to check a policy claim against current law</h2>
          <p className="leading-7 text-muted-foreground">For example, an editorial calling for the elimination of property taxes is a policy proposal, not a notice that your tax bill has been canceled. Here is how to separate the argument from the legal and financial facts.</p>
          <ol className="list-decimal space-y-4 pl-6 leading-7">
            <li><strong>Identify the claim.</strong> Read our <a href="/texas-case/eliminate-property-taxes" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">property-tax editorial</a> for the position, then open its <a href="/texas-case/facts/eliminate-property-taxes" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">separately labeled factual companion</a> for the tax system and funding questions.</li>
            <li><strong>Find the binding rule.</strong> <a href="https://tcss.legis.texas.gov/resources/CN/htm/CN.8.htm" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Texas Constitution, Article VIII, Section 1-e</a> bars state-level property taxes. Local school districts, cities, counties and certain special districts can still impose their own taxes within their authority. The <a href="https://comptroller.texas.gov/taxes/property-tax/basics.php" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Comptroller's property tax system guide</a> explains that local distinction. It is not evidence that local taxes have been abolished.</li>
            <li><strong>Test the scope of a real exemption.</strong> <a href="https://tcss.legis.texas.gov/resources/TX/htm/TX.11.htm" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Tax Code Section 11.13(b)</a> and the <a href="https://comptroller.texas.gov/taxes/property-tax/exemptions/" className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Comptroller's exemption guide</a> describe the general $140,000 school residence-homestead exemption, subject to applicable statutory qualifications. Suppose a residence qualifying for that full exemption has a $250,000 appraised value in a school district where it applies. With no other adjustments, subtracting $140,000 leaves $110,000 in school taxable value. That is a tax base, not a tax bill. Other units can have different exemptions and rates; this example does not determine anyone's eligibility or amount owed.</li>
          </ol>
          <p className="leading-7 text-muted-foreground">Use the same method for another case: identify the claim, read the actual source and its effective date, identify the government or institution affected, and check any proposed change against what is actually in force. A factual correction does not require agreement with an editorial conclusion.</p>
          <p className="text-sm text-muted-foreground">Official sources for this example checked <time dateTime="2026-12-22">December 22, 2026</time>. This is general information, not individualized tax or legal advice.</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-6 py-14">
        <div className="rounded-xl border bg-card p-7 md:flex md:items-center md:justify-between md:gap-10">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary">Follow the evidence</p>
            <h2 className="mt-2 font-display text-3xl tracking-tight">From argument to public record</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Use the Facts & Framework library plus KTR's permanent government resources to check the laws, agencies, bills, lawmakers, and official actions behind current policy debates.</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 md:mt-0">
            <a href="/texas-case/facts" className="rounded-md border px-4 py-2.5 text-sm font-bold hover:border-primary">Facts & Framework</a>
            <Link to="/laws" className="rounded-md border px-4 py-2.5 text-sm font-bold hover:border-primary">Texas laws</Link>
            <Link to="/texas-legislature" className="rounded-md border px-4 py-2.5 text-sm font-bold hover:border-primary">Legislature</Link>
            <Link to="/representatives" className="rounded-md border px-4 py-2.5 text-sm font-bold hover:border-primary">Representatives</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
