import { createFileRoute } from "@tanstack/react-router";
import { buildSeo } from "@/lib/seo";

const EDITORIAL_STANDARDS_TITLE = "Editorial Standards";
const EDITORIAL_STANDARDS_DESCRIPTION =
  "How Keep TX Red verifies, attributes, analyzes, and adds original Texas political-intelligence context to news, elections, legislation, public records, and visual media.";

export function editorialStandardsHead() {
  const seo = buildSeo({
    title: EDITORIAL_STANDARDS_TITLE,
    description: EDITORIAL_STANDARDS_DESCRIPTION,
    path: "/editorial-standards",
    type: "website",
    imageAlt: "Keep TX Red editorial standards",
  });
  return { meta: seo.meta, links: seo.links };
}

export const Route = createFileRoute("/editorial-standards")({
  head: editorialStandardsHead,
  component: EditorialStandardsPage,
});

function EditorialStandardsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <div className="border-b-2 border-foreground pb-4 mb-10">
        <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-primary">★ Our Standards</span>
        <h1 className="font-display text-5xl md:text-6xl tracking-tight mt-1">Editorial Standards</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          How we verify, attribute, analyze, and add durable Texas public-affairs context to our coverage.
        </p>
      </div>

      <div className="prose-like space-y-10 font-serif text-base leading-relaxed text-foreground/90">
        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">What Keep TX Red Is</h2>
          <p>
            Keep TX Red is a Texas political-intelligence and public-affairs publication. We combine current news coverage with permanent reference pages for elections, candidates, officeholders, legislative districts, bills, laws, government institutions, policy issues, and public data so readers can move from a headline to the underlying Texas record.
          </p>
          <p className="mt-2">
            Some news articles begin with publicly available reporting, RSS feeds, government releases, public records, and other linked source material. When we synthesize or rewrite source-based reporting, we identify that sourcing rather than presenting it as original on-the-ground reporting. Our editorial goal is not to reproduce another publisher's article; it is to verify the event, preserve the source trail, connect it to primary records, and add Texas-specific context that remains useful after the news cycle moves on.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Original Value Standard</h2>
          <p>
            Publication is not justified by paraphrase alone. Indexable Keep TX Red content should provide meaningful value beyond the source material through one or more of the following: primary-record verification, multi-source synthesis, Texas legal or institutional context, entity and district connections, legislative history, election context, data interpretation, timelines, clearly labeled analysis, or links into our permanent government reference graph.
          </p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>Thin summaries and mechanically repetitive pages are held back from search indexing until they meet the relevant content standard.</li>
            <li>Permanent authority pages are maintained separately from short-lived news articles so candidate, officeholder, district, bill, law, and election information can be updated without creating duplicate pages.</li>
            <li>When a page cannot add durable value, our preferred remedies are expansion, consolidation, noindex, redirect, or removal rather than publishing more near-duplicate text.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Accuracy &amp; Verification</h2>
          <p>Our publishing systems are designed to preserve the underlying source trail and reject content that does not meet our evidence and publication checks.</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>When an exact government record or official source is available, we identify it separately from third-party reporting.</li>
            <li>We do not treat a general agency homepage as proof of a specific claim.</li>
            <li>We retain published-source URLs so readers can inspect the material behind a source-based story. External publishers may move, restrict or remove their records; send a correction if a link no longer works.</li>
            <li>Publishing workflows use source-sufficiency, article-length, ownership, and quality validation gates. Passing an automated check does not establish that a claim is true, that an editor personally reviewed it, or that a search engine indexed it.</li>
          </ul>
        </section>

        <section aria-labelledby="verify-an-effective-date">
          <h2 id="verify-an-effective-date" className="font-display text-2xl tracking-tight mb-2 text-foreground">How to verify an effective-date claim</h2>
          <p>Start with the session and bill number. Use the action history to verify what happened and the enrolled text to verify what took effect. They answer different questions.</p>
          <ol className="list-decimal pl-6 space-y-2 mt-2">
            <li><strong>Find the action.</strong> The <a href="https://capitol.texas.gov/billlookup/History.aspx?Bill=HB4&amp;LegSess=88R" className="text-primary underline underline-offset-4">Texas Legislature Online history for HB 4, 88th Regular Session</a> records the governor’s signature on June 18, 2023.</li>
            <li><strong>Check the clause and its exception.</strong> Section 7 of the <a href="https://capitol.texas.gov/tlodocs/88R/billtext/html/HB00004F.htm" className="text-primary underline underline-offset-4">enrolled Texas Data Privacy and Security Act</a> gives July 1, 2024 as the general effective date. It sets January 1, 2025 separately for Business &amp; Commerce Code § 541.055(e), an authorized-agent provision.</li>
            <li><strong>Report the precise date.</strong> In this example the signature preceded the general effective date by more than a year, and the exception took effect six months after that. A note claiming that the entire act took effect on the signing date could be checked against both records. This is a historical sourcing example, not a summary of current privacy rights.</li>
          </ol>
          <p className="mt-2 text-sm text-muted-foreground">Worked example added <time dateTime="2026-12-17">December 17, 2026</time>.</p>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Source Roles</h2>
          <p>
            A source can play different roles in a story. A government filing, bill text, election result, or official system notice is different from a news report or policy analysis. We label those roles instead of presenting every link as equivalent evidence.
          </p>
          <p className="mt-2">
            Our public <a href="/sources" className="text-primary underline underline-offset-4">Sources &amp; Primary Records directory</a> explains how major sources are classified and used. Inclusion of a source does not imply endorsement of its viewpoint or conclusions.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Single-Source vs. Multi-Source Articles</h2>
          <p>
            We distinguish source-based single-report coverage from multi-source synthesis. Generated articles carry provenance metadata and visible sourcing language. Our clustered newsroom pipeline can combine multiple independent reports and primary records about the same event; when it does, the article identifies the number and role of the linked sources and may include a coverage timeline.
          </p>
          <p className="mt-2">
            Single-source generated articles are tagged internally so we can audit them, strengthen them with primary records and additional context, or keep them out of the index when they do not provide enough independent value.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Use of AI-Assisted Tools</h2>
          <p>We use AI-assisted tools in parts of our aggregation, rewriting, summarization, classification, research, and media workflow.</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>AI output must stay grounded in the source material supplied to the generation step.</li>
            <li>Our automated validators reject drafts that fail required structure, evidence, length, or publication rules.</li>
            <li>AI-generated wording does not convert source-based reporting into original reporting.</li>
            <li>AI tools do not change the role of the underlying source: reporting remains reporting, analysis remains analysis, and primary records remain primary records.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Images, Illustrations &amp; AI-Generated Media</h2>
          <p>
            Some imagery on Keep TX Red may be created or enhanced using artificial intelligence. Generated imagery is used for illustrative or editorial purposes when appropriate and should not be interpreted as documentary photography of an actual person, place, event, or moment unless the page specifically identifies it as such.
          </p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>We preserve source and generation provenance in our internal media records.</li>
            <li>We do not require a repetitive “AI-generated” label on every generated image when this sitewide disclosure adequately explains the practice.</li>
            <li>An individual image may receive an additional disclosure when a synthetic depiction of a specific real-world person, place, or event could reasonably be mistaken for documentary evidence.</li>
            <li>Third-party photography remains subject to its own source, rights, and licensing requirements.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Entity &amp; Topic Context</h2>
          <p>
            News articles are connected to permanent Keep TX Red resources where relevant, including Texas Legislature, officeholder and district references, laws, government pages, policy trackers, and public-data references. Links should help explain the subject, not merely match a keyword. The goal is to make each useful article an entry point into a durable Texas public-affairs reference network rather than an isolated rewrite.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Editorial Independence</h2>
          <p>Keep TX Red is an independent publication. We are not authorized by any candidate or candidate’s committee.</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>We do not accept payment for favorable news treatment.</li>
            <li>Sponsored content, if used, will be clearly labeled.</li>
            <li>Source inclusion is not an endorsement of a publisher, organization, candidate, agency, or viewpoint.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Corrections Policy</h2>
          <p>If we publish an error, we correct it as quickly as possible.</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>Minor corrections such as typos or formatting may be made without a correction note.</li>
            <li>Substantive factual corrections should be identified on the affected article when appropriate. If a historical article cannot be substantiated from surviving sources, it may be withdrawn rather than reconstructed as if it were the original reporting.</li>
            <li>Readers may submit correction requests through our <a href="/contact" className="text-primary underline underline-offset-4">Contact page</a>.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Reader Trust</h2>
          <p>Our goal is to make the source trail easier—not harder—to inspect. Our <a href="/authors" className="text-primary underline underline-offset-4">editorial desk directory</a> identifies coverage areas and links to source guides where available. Desk bylines describe editorial functions, not independently verified individual staff or physical bureaus.</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>Articles retain linked sources and publication/update dates. A review or technical deployment does not become the original publication date. Historical reporting is not relabeled as new simply because it has been reviewed.</li>
            <li>Known source types are labeled as government, official, reporting, or analysis sources.</li>
            <li>Related Keep TX Red resources provide durable context around bills, elections, laws, government, districts, officeholders, and Texas issues.</li>
            <li>Our <a href="/glossary" className="text-primary underline underline-offset-4">glossary</a> helps explain Texas political terminology.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl tracking-tight mb-2 text-foreground">Contact Us</h2>
          <p>
            We welcome feedback, corrections, and sourcing questions through our <a href="/contact" className="text-primary underline underline-offset-4">Contact page</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
