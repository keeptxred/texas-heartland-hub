import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  STATE_LEADERSHIP,
  US_HOUSE_DELEGATION,
  US_HOUSE_VACANCIES,
  US_SENATORS,
  TEXAS_HOUSE_MEMBERS,
  TEXAS_SENATE_MEMBERS,
  TEXAS_LEGISLATIVE_VACANCIES,
  findRepresentativeBySlug,
  representativeSlug,
} from "@/data/representatives";
import {
  REPRESENTATIVE_AUTHORITY,
  ALL_REPRESENTATIVE_AUTHORITY,
  US_HOUSE_COMMITTEES,
  getRepresentativeAuthority,
} from "@/data/representative-authority";
import {
  TEXAS_HOUSE_SEATS,
  TEXAS_LEGISLATIVE_SEATS,
  TEXAS_LEGISLATORS,
  TEXAS_SENATE_SEATS,
} from "@/data/texas-legislators.generated";

const profile = readFileSync(
  resolve(process.cwd(), "src/routes/representatives.$representativeSlug.tsx"),
  "utf8",
);
const directory = readFileSync(resolve(process.cwd(), "src/routes/representatives.tsx"), "utf8");
const routeAuthority = readFileSync(resolve(process.cwd(), "src/lib/representative-authority-route.functions.ts"), "utf8");

describe("representative authority pages", () => {
  it("provides stable representative slugs", () => {
    expect(representativeSlug("Dan Crenshaw")).toBe("dan-crenshaw");
    expect(findRepresentativeBySlug("greg-abbott")?.office).toBe("Governor");
  });

  it("links the directory and bill sponsors to real profile routes", () => {
    expect(directory).toContain('to="/representatives/$representativeSlug"');
    expect(profile).toContain("getRepresentativeLegislation");
    expect(profile).toContain("canonicalBillPath");
  });

  it("publishes appropriate webpage, person and breadcrumb schema", () => {
    for (const type of ["WebPage", "Person", "BreadcrumbList"]) {
      expect(profile).toContain(`"@type": "${type}"`);
    }
  });

  it("cross-links official election archives, permanent districts, bills, and legislative resources", () => {
    for (const path of [
      "https://www.sos.texas.gov/elections/research-election-data",
      "/districts/texas-house-",
      "/districts/texas-senate-",
      "/bills",
      "/texas-legislature",
      "/find-representative",
      "/contact-legislators",
    ]) {
      expect(profile).toContain(path);
    }
    for (const retired of ["/elections/candidates", "/elections/districts", "/elections/statewide"]) {
      expect(profile).not.toContain(retired);
    }
  });

  it("preserves source-backed office transitions without claiming legislative roles as current", () => {
    for (const [slug, term] of [
      ["sarah-eckhardt", "January 1, 2027"],
      ["nathan-johnson", "January 1, 2027"],
      ["clayton-tucker", "January 1, 2027"],
      ["benjamin-flores", "January 2027"],
    ]) {
      const authority = getRepresentativeAuthority(slug);
      expect(authority?.biography, slug).toContain(term);
      expect(authority?.sources.length, slug).toBeGreaterThanOrEqual(3);
      expect(authority?.reviewedAt).toBe("2027-01-02");
    }
    expect(new Set(ALL_REPRESENTATIVE_AUTHORITY.map(x => x.slug)).size).toBe(ALL_REPRESENTATIVE_AUTHORITY.length);
    expect(getRepresentativeAuthority("sarah-eckhardt")?.committees).toEqual([]);
    expect(getRepresentativeAuthority("nathan-johnson")?.committees).toEqual([]);
  });

  it("publishes complete, sourced authority sections for statewide officials", () => {
    expect(getRepresentativeAuthority("john-cornyn")?.committees.length).toBeGreaterThan(0);
    expect(getRepresentativeAuthority("greg-abbott")?.education.length).toBeGreaterThan(0);
    expect(
      getRepresentativeAuthority("kelly-hancock")?.sources.some((source) =>
        source.url.includes("comptroller.texas.gov"),
      ),
    ).toBe(true);
    expect(
      REPRESENTATIVE_AUTHORITY.every(
        (authority) =>
          authority.biography &&
          authority.career.length &&
          Array.isArray(authority.education) &&
          Array.isArray(authority.committees) &&
          authority.electionHistory.length &&
          authority.districtOverview &&
          authority.financeUrl &&
          authority.sources.length,
      ),
    ).toBe(true);
    for (const id of [
      "biography",
      "career",
      "education",
      "committees",
      "elections",
      "finance",
      "district",
      "news",
      "sources",
    ]) {
      expect(profile).toContain(`id="${id}"`);
    }
  });

  it("covers every representative exposed in the original authority directory", () => {
    const enrichedRepresentatives = [
      ...US_SENATORS,
      ...STATE_LEADERSHIP,
      ...US_HOUSE_DELEGATION,
    ].filter((representative) =>
      getRepresentativeAuthority(representativeSlug(representative.name)),
    );
    expect(REPRESENTATIVE_AUTHORITY.length).toBeGreaterThanOrEqual(enrichedRepresentatives.length);
    expect(REPRESENTATIVE_AUTHORITY).toHaveLength(50);
    expect(enrichedRepresentatives).toHaveLength(45);
  });

  it("uses verified official statewide public contact channels", () => {
    const comptroller = STATE_LEADERSHIP.find(rep => rep.office === "Comptroller");
    const land = STATE_LEADERSHIP.find(rep => rep.office === "Land Commissioner");
    expect(comptroller?.phoneTX).toBeUndefined();
    expect(comptroller?.website).toBe("https://comptroller.texas.gov/about/bio.php");
    expect(land?.phoneTX).toBeUndefined();
    expect(land?.website).toBe("https://www.glo.texas.gov/about-glo");
  });

  it("publishes the complete current Texas House delegation and vacancy status", () => {
    expect(US_HOUSE_DELEGATION).toHaveLength(37);
    expect(US_HOUSE_VACANCIES).toEqual([
      expect.objectContaining({ district: "TX-23", label: "Vacant" }),
    ]);
    const districts = US_HOUSE_DELEGATION.map((representative) =>
      Number(/^TX-(\d+)/.exec(representative.district ?? "")?.[1]),
    );
    expect(new Set(districts).size).toBe(37);
    expect(districts).not.toContain(23);
    expect(directory).toContain("U.S. House — Current Texas Delegation");
    expect(directory).toContain("Current U.S. House vacancies");
    expect(directory).not.toContain("U.S. House — Complete Texas Delegation");
    expect(directory).not.toContain("Texas Republican Delegation");
    const directoryRepresentatives = [...US_SENATORS, ...STATE_LEADERSHIP, ...US_HOUSE_DELEGATION];
    for (const representative of directoryRepresentatives) {
      expect(findRepresentativeBySlug(representativeSlug(representative.name))).toEqual(
        representative,
      );
    }
  });

  it("publishes authority coverage for all 181 Texas legislative seats", () => {
    expect(TEXAS_LEGISLATIVE_SEATS).toHaveLength(181);
    expect(TEXAS_HOUSE_SEATS).toHaveLength(150);
    expect(TEXAS_SENATE_SEATS).toHaveLength(31);
    expect(TEXAS_LEGISLATORS).toHaveLength(TEXAS_LEGISLATIVE_SEATS.filter((seat) => !seat.vacant).length);
    expect(TEXAS_HOUSE_MEMBERS).toHaveLength(TEXAS_HOUSE_SEATS.filter((seat) => !seat.vacant).length);
    expect(TEXAS_SENATE_MEMBERS).toHaveLength(TEXAS_SENATE_SEATS.filter((seat) => !seat.vacant).length);
    expect(TEXAS_LEGISLATIVE_VACANCIES).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ district: "House District 1", label: "Vacant" }),
        expect.objectContaining({ district: "House District 93", label: "Vacant" }),
        expect.objectContaining({ district: "House District 96", label: "Vacant" }),
      ]),
    );
    expect(TEXAS_LEGISLATIVE_VACANCIES).toHaveLength(TEXAS_LEGISLATIVE_SEATS.filter((seat) => seat.vacant).length);
    expect(new Set(TEXAS_LEGISLATORS.map((seat) => seat.slug)).size).toBe(TEXAS_LEGISLATORS.length);
    // A former senator who assumes a statewide office keeps one canonical person profile.
    expect(ALL_REPRESENTATIVE_AUTHORITY).toHaveLength(
      new Set([...REPRESENTATIVE_AUTHORITY, ...TEXAS_LEGISLATORS.map(seat => seat.authority)].map(item => item.slug)).size
    );

    for (const seat of TEXAS_LEGISLATORS) {
      const currentIdentity = findRepresentativeBySlug(seat.slug);
      if (currentIdentity?.office !== "Texas Senate" && currentIdentity?.office !== "Texas House") {
        // Historical Senate identity cannot displace a verified new statewide
        // office. The newly refreshed roster will correctly mark the seat vacant.
        expect(["sarah-eckhardt", "nathan-johnson"]).toContain(seat.slug);
        expect(["Comptroller", "Attorney General"]).toContain(currentIdentity?.office);
        continue;
      }
      expect(currentIdentity?.district).toContain(String(seat.district));
      const authority = getRepresentativeAuthority(seat.slug);
      expect(authority?.biography).toBeTruthy();
      expect(authority?.career.length).toBeGreaterThan(0);
      expect(authority?.education.length).toBeGreaterThan(0);
      expect(authority?.committees.length).toBeGreaterThan(0);
      expect(authority?.electionHistory.length).toBeGreaterThan(0);
      expect(authority?.sources.length).toBeGreaterThanOrEqual(3);
    }
    expect(directory).toContain("Texas Senate — Current Members");
    expect(directory).toContain("Texas House — Current Members");
    expect(directory).toContain("Current Texas Legislature vacancies");
  });

  it("has current committee authority data for every seated House member", () => {
    expect(Object.keys(US_HOUSE_COMMITTEES)).toHaveLength(37);
    for (const representative of US_HOUSE_DELEGATION) {
      expect(US_HOUSE_COMMITTEES[representativeSlug(representative.name)]?.length).toBeGreaterThan(
        0,
      );
    }
    expect(profile).toContain("houseCommittees");
    expect(routeAuthority).toContain("getHouseCommitteeAssignments");
    expect(routeAuthority).toContain("getRepresentativeAuthority");
    expect(routeAuthority).toContain('import("@/data/representative-authority")');
    expect(routeAuthority).toContain('import("@/lib/representative-quality-gates")');
    expect(routeAuthority).toContain("certifyRepresentative({");
    expect(profile).toContain("RepresentativePrimarySourceResearch");
    expect(profile).toContain("certification, primarySourceResearch");
    expect(profile).toContain("getRepresentativeAuthorityRouteData({");
    expect(profile).not.toContain('"@type": "ProfilePage"');
  });

  it("replaces verification notices with sourced editorial profiles for the first expansion batch", () => {
    for (const slug of [
      "nathaniel-moran",
      "keith-self",
      "jake-ellzey",
      "lizzie-fletcher",
      "morgan-luttrell",
      "al-green",
      "michael-mccaul",
      "august-pfluger",
      "craig-goldman",
      "randy-weber",
    ]) {
      const authority = getRepresentativeAuthority(slug);
      expect(authority?.education.length).toBeGreaterThan(0);
      expect(authority?.career.length).toBeGreaterThan(1);
      expect(authority?.electionHistory.length).toBeGreaterThan(0);
      expect(authority?.sources.some((source) => source.url.includes("house.gov"))).toBe(true);
    }
  });

  it("publishes the second sourced congressional editorial batch", () => {
    for (const slug of [
      "veronica-escobar",
      "pete-sessions",
      "christian-menefee",
      "jodey-arrington",
      "joaquin-castro",
      "troy-nehls",
      "roger-williams",
      "brandon-gill",
      "michael-cloud",
      "henry-cuellar",
    ]) {
      const authority = getRepresentativeAuthority(slug);
      expect(authority?.education.length).toBeGreaterThan(0);
      expect(authority?.career.length).toBeGreaterThan(1);
      expect(authority?.electionHistory.length).toBeGreaterThan(0);
      expect(authority?.sources.some((source) => source.url.includes("house.gov"))).toBe(true);
    }
  });

  it("publishes the final sourced congressional editorial batch", () => {
    for (const slug of [
      "sylvia-garcia",
      "jasmine-crockett",
      "john-carter",
      "julie-johnson",
      "marc-veasey",
      "vicente-gonzalez",
      "greg-casar",
      "brian-babin",
      "lloyd-doggett",
    ]) {
      const authority = getRepresentativeAuthority(slug);
      expect(authority?.education.length).toBeGreaterThan(0);
      expect(authority?.career.length).toBeGreaterThan(1);
      expect(authority?.electionHistory.length).toBeGreaterThan(0);
      expect(authority?.sources.some((source) => source.url.includes("house.gov"))).toBe(true);
    }
  });
});
