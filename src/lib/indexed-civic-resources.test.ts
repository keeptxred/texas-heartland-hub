import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const register = readFileSync("src/routes/register-to-vote.tsx", "utf8");
const county = readFileSync("src/routes/county-elections.tsx", "utf8");
const sitemap = readFileSync("src/routes/sitemap-pages[.]xml.ts", "utf8");
const review = JSON.parse(readFileSync("scripts/authority/indexed-reference-review.json", "utf8"));
describe("year-round civic resource accuracy", () => {
  it("uses the official election calendar instead of advertising an expired 2026 deadline", () => {
    expect(register).toContain("Register at least 30 days before the election");
    expect(register).toContain("For local elections held on Saturday, May 1, 2027");
    expect(register).toContain("Thursday, April 1, 2027 as the registration and effective address-change deadline");
    expect(register).toContain("A local or special election can have a different date.");
    expect(register).toContain("href={MAY_2027_ELECTION}");
    expect(register).not.toContain("The October 5, 2026 deadline for the November 3 general election is past");
    expect(register).not.toContain("Current deadline · verified August 20, 2026");
    expect(register).toContain("href={ELECTION_CALENDAR}");
    expect(register).toContain("href={UPDATE_REGISTRATION}");
  });
  it("links to the official county-filtered directory and offers useful filtering", () => {
    expect(county).toContain("COUNTIES.filter");
    expect(county).toContain("not individual county webpages");
    expect(county).toContain("href={COUNTY_DIRECTORY}");
    expect(county).toContain("href={countyElectionDirectoryHref(county.name)}");
    expect(county).toContain("new URLSearchParams({ county: name.replace");
    expect(county).not.toContain("{county.name} County");
    expect(county).toContain('aria-live="polite"');
    expect(county).toContain('href="/register-to-vote"');
    expect(register).toContain('href="/county-elections"');
  });
  it("distinguishes the official May calendar from a local election order and actual ballot", () => {
    for (const phrase of ["does not establish that a particular election is being held at your address", "subdivision’s official election order", "odd-numbered-year May date permits county-ordered elections", "April 1, 2027 is the registration or effective address-change deadline", "designated runoff date is June 12, 2027", "does not establish that every county holds an election", "select the county and relevant role manually", "Focused review of the May 2027 calendar: December 21, 2026. General county directory source review remains December 8, 2026."]) expect(county).toContain(phrase);
    expect(county).toContain('https://www.sos.texas.gov/election-advisories/may-1-2027-election');
    expect(county).toContain('href="/news/beginners-guide-texas-elections"');
    expect(county).toContain('modifiedAt: MODIFIED');
    expect(county).not.toContain("every county will hold an election");
    expect(county).not.toContain("every voter has a ballot on May 1");
  });
  it("uses the state early-voting FAQ for procedures rather than stale election dates", () => {
    const earlyCard = county.slice(county.indexOf('<div><dt className="font-semibold">Early voting'), county.indexOf('<div><dt className="font-semibold">Next election'));
    expect(earlyCard).toContain('href={EARLY_VOTING}>state early-voting FAQ</a> for general voting procedures');
    expect(earlyCard).toContain("The FAQ may still display dates for a prior election, not an upcoming election.");
    expect(earlyCard).toContain('href={ELECTION_CALENDAR}>official election calendar</a> and the administering election office');
    expect(earlyCard).toContain("dates, locations and hours that apply to your election");
    expect(county).toContain("General voting procedures. Dates displayed may be from a prior election; confirm election-specific dates and local details separately.");
    expect(county).toContain('const MODIFIED = "2026-12-21";');
    expect(review.records.find((record: {path:string}) => record.path === "/county-elections")).toMatchObject({reviewed:"2026-12-08",reviewDays:30});
  });
  it("requires receipt of a completed incomplete application and preserves original review scope", () => {
    for (const phrase of ["Election Code §13.002(c)(8)", "a statement that none of those numbers has been issued to you", "no later than the 10th day after the written notice was delivered", "or the incomplete application was returned in person", "This deadline is for receipt, not merely a postmark.", "does not guarantee approval", "Do not send identification numbers to this website."]) expect(register).toContain(phrase);
    expect(register).toContain('href={INCOMPLETE_NOTICE}');
    expect(register).toContain('const FILING_REVIEWED = "2026-12-21";');
    expect(review.records.find((r:{path:string})=>r.path==="/register-to-vote").sources).toContain("https://www.sos.texas.gov/sites/default/files/form-library/documents/21-27f.pdf");
  });
  it("assigns meaningful sitemap dates and recurring review intervals to the revised resources", () => {
    for (const path of ["/register-to-vote", "/county-elections"]) {
      const exactModified = path === "/county-elections"
        ? '"/county-elections": toIsoDate("2026-12-21T00:00:00-06:00")'
        : '"/register-to-vote": "2026-12-24"';
      expect(sitemap).toContain(exactModified);
      expect(review.records.find((record: {path:string}) => record.path === path)).toMatchObject({reviewed:"2026-12-08",reviewDays:30});
    }
  });
});
