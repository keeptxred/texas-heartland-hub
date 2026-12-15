import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getLawTopic } from "@/data/law-topics";
import { lawTopicHead } from "@/components/law-topic-page";

const page = readFileSync(new URL("../components/law-topic-page.tsx", import.meta.url), "utf8");
const hub = readFileSync(new URL("../routes/laws.index.tsx", import.meta.url), "utf8");

describe("law topic publication and SEO provenance", () => {
  it("does not mislabel a prior law review as the original publication date", () => {
    const older = getLawTopic("property-tax-law");
    expect(older).toBeDefined();
    expect(older?.published).toBeUndefined();
    expect(page).not.toContain("datePublished: topic.updated");
    const article = JSON.parse(lawTopicHead(older!).scripts[0].children);
    expect(article.datePublished).toBeUndefined();
    expect(article.citation).toEqual(older!.sources.map(source => source.url));
    expect(page).toContain('isPartOf: { "@type": "CollectionPage"');
    expect(page).toContain("topic.published ? { datePublished: topic.published }");
  });
  it("includes and deduplicates inline reference citations in visible article schema", () => {
    const election = getLawTopic("election-law")!;
    const article = JSON.parse(lawTopicHead(election).scripts[0].children);
    const cited = [...election.sources, ...election.referenceSections!.flatMap(section => section.sources)].map(source => source.url);
    expect(article.citation).toEqual([...new Set(cited)]);
    expect(article.citation).toContain("https://www.sos.texas.gov/election-advisories/may-1-2027-election");
  });
  it("exposes direct reference navigation before the long framework and a semantic worked-example table", () => {
    expect(page.indexOf('aria-label="Election-law reference topics"')).toBeLessThan(page.indexOf('id="law-framework"'));
    expect(page).toContain("section.workedExample.caption");
    expect(page).toContain('scope="row"');
    expect(page).toContain("section.workedExample.explanation");
    const election = getLawTopic("election-law")!;
    const article = JSON.parse(lawTopicHead(election).scripts[0].children);
    expect(article.citation.some((url: string) => url.includes("fortbendcountytx.gov") && url.endsWith(".pdf"))).toBe(true);
  });
  it("retains known publication dates and separate review dates for new guides", () => {
    for (const slug of [
      "driving-traffic-insurance-law",
      "landlord-tenant-rentals-law",
      "employment-wages-workplace-rights-law",
      "consumer-protection-deceptive-trade-law",
      "family-custody-child-support-law",
      "wills-probate-inheritance-law",
      "criminal-offenses-penalties-law",
      "business-formation-llc-law",
    ]) {
      const topic = getLawTopic(slug);
      expect(topic?.published).toBe("2026-10-23");
      expect(topic?.updated).toBe("2026-10-23");
    }
  });
  it("keeps the laws hub SEO copy evergreen without claiming every 2026 law is covered", () => {
    expect(hub).not.toContain("every major 2026 law");
    expect(hub).not.toContain("major bills that took effect in 2026");
    expect(hub).toContain("Explore verified Texas law guides");
  });
});
