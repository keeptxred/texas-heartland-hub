import { expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";

it("uses the same San Saba crossing without treating snapshots as delivered or authorized water", () => {
  const body = ARTICLE_BODIES["texas-water-rights-explained"];
  const section = body.sections.find(x => x.heading.startsWith("San Saba example"));
  const text = section?.paragraphs?.join(" ");
  expect(body.updated).toBe("2026-12-17");
  expect(text).toContain("0.07 cubic feet per second on July 1, 2013, and 42.41 on April 29, 2026");
  expect(text).toContain("Neither is today's flow, a downstream delivery measurement or the amount any permit allows");
  expect(text).toContain("did not find more water reaching the calling users");
  expect(body.sources.some(x => x.url === "https://www.tceq.texas.gov/downloads/permitting/water-rights/cf-015-c-san-saba-river-report-092026.pdf#page=5")).toBe(true);
});

it("reconciles the same Leander general-fund budget columns without equating them to state aid or actuals", () => {
  const body = ARTICLE_BODIES["texas-school-finance-explained"];
  const section = body.sections.find(x => x.heading.startsWith("Worked example: reconcile"));
  const text = section?.paragraphs?.join(" ");
  const dollars = (x: number) => "$" + x.toLocaleString("en-US");
  expect(body.updated).toBe("2026-12-17");
  expect(section?.table?.rows).toEqual([["Local sources","$340,798,514","$339,770,227"],["State sources","$122,379,307","$119,472,242"],["Federal sources","$2,757,000","$2,757,000"],["Total","$465,934,821","$461,999,469"]]);
  expect(text).toContain(dollars(465934821 - 461999469));
  expect(text).toContain(dollars(340798514 - 339770227));
  expect(text).toContain(dollars(122379307 - 119472242));
  expect(text).toContain("proposed no additional Fund 199 revenue change");
  expect(text).toContain("not a standalone TEA aid payment or Tier One entitlement");
  expect(body.sources.some(x => x.url === "https://meetings.boardbook.org/Public/DownloadAgenda/795?meeting=772668#page=96")).toBe(true);
});
