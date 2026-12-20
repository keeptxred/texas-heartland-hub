import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { buildArticleSourceTransparency, canonicalSourceUrl } from "@/lib/article-source-transparency";

describe("article source transparency", () => {
  it("prefers durable provenance and puts primary records first", () => {
    const result = buildArticleSourceTransparency({
      durableSourceCount: 3,
      durableIndependentSourceCount: 2,
      durableSources: [
        {
          source_name: "Local TV",
          source_family: "local-tv",
          source_url: "https://example.com/report?utm_source=x",
          headline: "Local report",
          relationship_type: "supporting",
          is_primary_record: false,
          is_independent_source: true,
        },
        {
          source_name: "Texas Secretary of State",
          source_family: "texas.gov",
          canonical_url: "https://www.sos.state.tx.us/official-record",
          headline: "Official filing",
          relationship_type: "primary",
          is_primary_record: true,
          is_independent_source: true,
        },
      ],
      fallbackSources: [{ label: "Fallback", url: "https://fallback.example/story" }],
    });

    expect(result.provenanceMode).toBe("durable_cluster");
    expect(result.sourceCount).toBe(3);
    expect(result.independentSourceCount).toBe(2);
    expect(result.primaryRecordCount).toBe(1);
    expect(result.singleSource).toBe(false);
    expect(result.sources[0]?.label).toBe("Texas Secretary of State");
    expect(result.sources.some((source) => source.label === "Fallback")).toBe(false);
  });

  it("deduplicates tracking variants of the same source URL", () => {
    const result = buildArticleSourceTransparency({
      fallbackSources: [
        { label: "Report A", url: "https://example.com/story?utm_source=facebook&fbclid=123" },
        { label: "Report A duplicate", url: "https://example.com/story" },
      ],
    });
    expect(result.sources).toHaveLength(1);
    expect(canonicalSourceUrl(result.sources[0]?.url)).toBe("https://example.com/story");
  });

  it("flags one independent source even when same-lineage copies are retained", () => {
    const result = buildArticleSourceTransparency({
      durableSourceCount: 2,
      durableIndependentSourceCount: 1,
      durableSources: [
        { source_name: "Wire", source_url: "https://wire.example/a", is_independent_source: true },
        { source_name: "Syndicated copy", source_url: "https://paper.example/a", is_independent_source: false },
      ],
    });
    expect(result.sourceCount).toBe(2);
    expect(result.independentSourceCount).toBe(1);
    expect(result.singleSource).toBe(true);
  });

  it("falls back to body_json sources when no durable cluster is available", () => {
    const result = buildArticleSourceTransparency({
      fallbackSources: [{ label: "Texas Tribune", url: "https://example.com/story" }],
    });
    expect(result.provenanceMode).toBe("body_json_fallback");
    expect(result.sourceCount).toBe(1);
    expect(result.sources[0]?.label).toBe("Texas Tribune");
  });

  it("distinguishes verified curated primary, independent reports, and a locator without relying on labels", () => {
    const fallbackSources = [
      { label: "City recording", url: "https://www.youtube.com/watch?v=oCcgfzqyUYo&t=1786s", sourceRole: "primary_record" as const },
      { label: "KTRE", url: "https://www.ktre.com/2026/12/16/lufkin-city-council-votes-against-zoning-change-47-home-affordable-housing-proposal/", sourceRole: "independent_report" as const },
      { label: "The936", url: "https://the936.com/local-government/lufkin-council-denies-rezoning-for-47-home-development-approves-12-million-street-plan", sourceRole: "independent_report" as const },
      { label: "City archive", url: "https://www.cityoflufkin.com/government/council_webcasts.php", sourceRole: "record_locator" as const },
    ];
    const result = buildArticleSourceTransparency({ fallbackSources });
    expect([result.sourceCount, result.independentSourceCount, result.primaryRecordCount, result.unclassifiedSourceCount]).toEqual([4,2,1,0]);
    expect(result.sources[0]?.primaryRecord).toBe(true);
    expect(result.sources.find(s=>s.curatedRole==="record_locator")?.independent).toBe(false);
    const legacy = buildArticleSourceTransparency({ fallbackSources: fallbackSources.map(({label,url})=>({label,url})) });
    expect([legacy.sourceCount,legacy.independentSourceCount,legacy.primaryRecordCount,legacy.unclassifiedSourceCount]).toEqual([4,0,0,4]);
    expect(legacy.singleSource).toBe(false);
    const bogus = buildArticleSourceTransparency({fallbackSources:[{label:"Official primary / independent",url:"https://example.gov/a",sourceRole:"invalid" as any}]});
    expect([bogus.primaryRecordCount,bogus.independentSourceCount,bogus.unclassifiedSourceCount]).toEqual([0,0,1]);
    const conflict = buildArticleSourceTransparency({fallbackSources:[fallbackSources[0],{...fallbackSources[0],sourceRole:"independent_report"},fallbackSources[0]]});
    expect([conflict.sourceCount,conflict.primaryRecordCount,conflict.independentSourceCount,conflict.unclassifiedSourceCount]).toEqual([1,0,0,1]);
  });

  it("keeps internal clustering diagnostics out of the public server selection", () => {
    const source = fs.readFileSync("src/lib/article-source-transparency.functions.ts", "utf8");
    const publicSelect = source.match(/news_event_cluster_sources[\s\S]*?\.select\("([^"]+)"\)/)?.[1] ?? "";
    expect(publicSelect).toContain("source_name");
    expect(publicSelect).toContain("is_primary_record");
    expect(publicSelect).not.toContain("raw_text");
    expect(publicSelect).not.toContain("normalized_text");
    expect(publicSelect).not.toContain("match_score");
    expect(publicSelect).not.toContain("match_reason");
  });
});
