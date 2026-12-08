import { describe, expect, it } from "vitest";
import { getLawTopic, LAW_TOPICS } from "@/data/law-topics";
import { isLawTopicIndexable, isTexasStatuteSource } from "@/lib/law-topic-indexability";

describe("legal authority indexability requires actual official primary sources", () => {
  it("keeps each published authority guide indexable with a cited state statute", () => {
    const published = LAW_TOPICS.filter(isLawTopicIndexable);
    expect(published.length).toBeGreaterThanOrEqual(16);
    for (const topic of published) {
      expect(topic.sources.some((source) => isTexasStatuteSource(source.url))).toBe(true);
      expect(topic.sources.every((source) => source.url.startsWith("https://"))).toBe(true);
      expect(topic.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("noindexes otherwise long-form legal topics that lack an official statute", () => {
    const topic = getLawTopic("consumer-protection-deceptive-trade-law")!;
    const sources = topic.sources.map((source) => ({ ...source, url: "https://example.org/unverified" }));
    expect(isLawTopicIndexable({ ...topic, sources })).toBe(false);
  });
  it("noindexes invalid review dates or insecure legal citations", () => {
    const topic = getLawTopic("family-custody-child-support-law")!;
    expect(isLawTopicIndexable({ ...topic, updated: "not-reviewed" })).toBe(false);
    expect(isLawTopicIndexable({ ...topic, sources: [
      { ...topic.sources[0], url: "http://statutes.capitol.texas.gov/insecure" },
      ...topic.sources.slice(1),
    ] })).toBe(false);
  });
});

describe("direct official Texas code chapter source", () => {
  it("accepts verified direct sources, rejects unrelated or impersonating hosts", () => {
    expect(isTexasStatuteSource("https://tcss.legis.texas.gov/resources/EL/htm/EL.171.htm")).toBe(true);
    expect(isTexasStatuteSource("https://tcss.legis.texas.gov/resources/GV/htm/GV.523.htm")).toBe(true);
    expect(isTexasStatuteSource("https://tcss.legis.texas.gov/")).toBe(false);
    expect(isTexasStatuteSource("https://tcss.legis.texas.gov.evil.invalid/resources/EL/htm/EL.171.htm")).toBe(false);
    expect(isTexasStatuteSource("http://tcss.legis.texas.gov/resources/EL/htm/EL.171.htm")).toBe(false);
  });
});
