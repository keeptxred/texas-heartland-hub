import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
import { dedupeArticleBody } from "@/lib/article-dedupe";

const upgraded = dedupeArticleBody(ARTICLE_BODIES["texas-voting-guide-2026"]);
const calendar = upgraded.sections.find((section) => section.heading === "The 2026 Calendar");
const mail = upgraded.sections.find((section) => section.heading.startsWith("Mail Ballots"));

describe("2026 voting guide reviewed corrections", () => {
  it("uses the official filing and primary early-voting dates", () => {
    expect(calendar?.bullets).toContain(
      "Saturday, November 8, 2025 — first day to file for other regularly scheduled primary-ballot offices.",
    );
    expect(calendar?.bullets).toContain("Tuesday, September 9, 2025 — first day to file for precinct chair in the 2026 primary.");
    expect(calendar?.bullets).toContain(
      "Tuesday, February 17 – Friday, February 27, 2026 — early voting by personal appearance for the March primary.",
    );
    expect(calendar?.bullets?.some((bullet) => bullet.includes("Monday, February 16"))).toBe(false);
  });

  it("lists the current statutory vote-by-mail eligibility categories", () => {
    expect(mail?.bullets).toContain("Expected to give birth within three weeks before or after Election Day.");
    expect(mail?.bullets?.join(" ")).toContain("ordered to reside in a Texas Civil Commitment Office-operated or contracted facility when applying (§82.008)");
    expect(mail?.bullets?.join(" ")).toContain("on or after the first day of in-person early voting");
    expect(mail?.bullets?.join(" ")).toContain("misdemeanor sentence ending on or after Election Day");
    expect(mail?.bullets?.join(" ")).toContain("trial or appeal on a bailable offense");
    expect(mail?.bullets?.join(" ")).toContain("submitted their voter registration application by personal delivery");
    expect(mail?.paragraphs?.join(" ")).toContain("https://tcss.legis.texas.gov/resources/SDocs/ELECTIONCODE.pdf#page=374");
    expect(JSON.stringify(upgraded)).not.toContain("https://www.votetexas.gov/voting-by-mail/eligibility-requirements.html");
    expect(mail?.paragraphs?.join(" ")).not.toContain("one of four conditions");
  });

  it("keeps elapsed dates historical and directs voters to current official resources", () => {
    const intro = upgraded.intro.join(" ");
    expect(intro).toContain("Those dates have passed");
    expect(intro).toContain("/register-to-vote");
    expect(intro).toContain("/county-elections");
    const content = JSON.stringify(upgraded);
    expect(content).toContain("Qualifying DPS online transactions");
    expect(content).toContain("Reasonable Impediment Declaration");
    expect(content).not.toContain("November is the formality");
    expect(upgraded.sources.some(source => source.url.includes("sos.texas.gov/elections/research-election-data"))).toBe(true);
  });

  it("records the reviewed correction date after publication", () => {
    expect(upgraded.updated).toBe("2026-12-22");
    expect(ARTICLE_BODIES["texas-voting-guide-2026"].updated).toBe(upgraded.updated);
    expect(upgraded.editorNote).toContain("reviewed December 8, 2026");
    expect(mail?.bullets?.join(" ")).toContain("remaining in-person early-voting period");
    expect(mail?.bullets?.join(" ")).toContain("Address Confidentiality Program");
    expect(JSON.stringify(upgraded)).toContain("registration effective on Election Day is also effective for early voting");
  });

  it("distinguishes the signed December 4 canvass from its dated recount qualification", () => {
    const result = upgraded.sections.find(section => section.heading === "How to research the completed 2026 election");
    const prose = result?.paragraphs?.join(" ") ?? "";
    expect(prose).toContain("December 4, 2026");
    expect(prose).toContain("Texas House District 61");
    expect(prose).toContain("certificate of election would await completion of the recount");
    expect(prose).toContain("not a statement of the latest recount outcome");
    expect(prose).toContain("https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=2");
    expect(prose).toContain("state final canvass for district, federal and statewide contests");
    expect(upgraded.sources.some(source => source.url === "https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf")).toBe(true);
    expect(upgraded.sources.some(source => source.url === "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-28")).toBe(true);
  });
});
