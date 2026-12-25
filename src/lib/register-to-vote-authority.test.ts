import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("../routes/register-to-vote.tsx", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("../routes/sitemap-pages[.]xml.ts", import.meta.url), "utf8");

describe("Texas voter registration authority page", () => {
  it("distinguishes the official May 2027 local-election deadline from other possible election dates", () => {
    expect(source).toContain("For local elections held on Saturday, May 1, 2027");
    expect(source).toContain("Thursday, April 1, 2027 as the registration and effective address-change deadline");
    expect(source).toContain("A local or special election can have a different date.");
    expect(source).toContain("https://www.sos.texas.gov/election-advisories/may-1-2027-election");
    expect(source).not.toContain("November 3 general election is past");
    expect(source).toContain("30th day before Election Day");
    expect(source).toContain("ELECTION_CALENDAR");
    expect(source).toContain("UPDATE_REGISTRATION");
    expect(source).toContain("VOTE_TEXAS_REGISTER");
    expect(source).toContain("VOTE_TEXAS_FAQ");
    expect(source).toContain("CitationTrustPanel");
    expect(source).toContain('const REGISTRATION_REVIEWED = "2026-12-08";');
    expect(source).toContain('const REGISTRATION_UPDATED = "2026-12-24";');
    expect(source).toContain("dateModified: REGISTRATION_UPDATED");
    expect(source).toContain("general guide; filing, deadline and move guidance separately checked December 21, 2026; incomplete-application guidance checked December 24, 2026");
    expect(sitemap).toContain('"/register-to-vote": "2026-12-24"');
  });

  it("separates required identification alternatives and incomplete-application receipt protection from the general registration deadline", () => {
    expect(source).toContain("§13.002(c)(8)");
    expect(source).toContain("or a statement that none of those numbers has been issued to you");
    expect(source).toContain("§13.073(c) preserves the original submission date");
    expect(source).toContain("no later than the 10th day after the written notice was delivered or the incomplete application was returned in person");
    expect(source).toContain("deadline is for receipt, not merely a postmark");
    expect(source).toContain("does not guarantee approval, establish eligibility, or create a new general registration deadline");
    expect(source).toContain("Do not send identification numbers to this website.");
    expect(source).toContain("https://www.sos.texas.gov/sites/default/files/form-library/documents/21-27f.pdf");
  });

  it("keeps the complete current Texas photo-ID list and reasonable-impediment caveat", () => {
    expect(source).toContain("Texas Personal Identification Card issued by DPS");
    expect(source).toContain("Texas Election Identification Certificate issued by DPS");
    expect(source).toContain("Texas Handgun License issued by DPS");
    expect(source).toContain("Reasonable Impediment Declaration");
  });

  it("keeps the corrected eligibility language and sitemap discovery", () => {
    expect(source).toContain("incarceration, parole, supervision or probation");
    expect(source).toContain("partially mentally incapacitated without the right to vote");
    expect(sitemap).toContain('"/register-to-vote"');
  });
});
