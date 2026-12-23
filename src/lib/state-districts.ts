export type StateDistrictChamber = "house" | "senate";

export type StateDistrictSummary = {
  slug: string;
  chamber: StateDistrictChamber;
  district: number;
  title: string;
  currentMember: string | null;
  currentMemberSlug: string | null;
  party: "R" | "D" | null;
  vacant: boolean;
  reviewedAt: string;
};

export type StateDistrictBill = {
  id: string;
  identifier: string;
  caption: string;
  status: string | null;
  path: string;
};

export type StateDistrictDetail = StateDistrictSummary & {
  planId: string;
  planEffective: string;
  ideal2020Population: number;
  memberWebsite: string | null;
  memberImageUrl: string | null;
  memberPhone: string | null;
  capitolAddress: string | null;
  districtAddress: string | null;
  biography: string | null;
  districtOverview: string;
  committees: string[];
  electionHistory: { year: string; result: string }[];
  financeUrl: string | null;
  financeLabel: string | null;
  sources: { label: string; url: string }[];
  bills: StateDistrictBill[];
};

export const STATE_DISTRICT_PLANS = {
  house: {
    chamberLabel: "Texas House",
    memberLabel: "State Representative",
    seats: 150,
    planId: "PLANH2316",
    planEffective: "January 2023",
    ideal2020Population: 194_303,
  },
  senate: {
    chamberLabel: "Texas Senate",
    memberLabel: "State Senator",
    seats: 31,
    planId: "PLANS2168",
    planEffective: "January 2023",
    ideal2020Population: 940_178,
  },
} as const;

export const STATE_DISTRICT_OFFICIAL_LINKS = {
  currentDistricts: "https://redistricting.capitol.texas.gov/Current-districts",
  whoRepresentsMe: "https://wrm.capitol.texas.gov/",
  legislature: "https://capitol.texas.gov/",
} as const;

export const TEXAS_SENATE_2026_ELECTION_DISTRICTS = new Set([1, 2, 3, 4, 5, 9, 11, 13, 18, 19, 21, 22, 24, 26, 28, 31]);

export function stateDistrictSlug(chamber: StateDistrictChamber, district: number) {
  return `texas-${chamber}-${district}`;
}

export function electionDistrictSlug(chamber: StateDistrictChamber, district: number) {
  return `texas-${chamber}-district-${district}`;
}

export function has2026ElectionDistrict(chamber: StateDistrictChamber, district: number) {
  return chamber === "house" || TEXAS_SENATE_2026_ELECTION_DISTRICTS.has(district);
}

export function partyLabel(party: "R" | "D" | null) {
  if (party === "R") return "Republican";
  if (party === "D") return "Democratic";
  return "Not published";
}

/** Source placeholders are unavailable assignment evidence, not actual roles. */
export function districtCommitteePresentation(district: Pick<StateDistrictDetail,"committees"|"biography">) {
  const committees = district.committees.filter((entry) => !/^(?:No committee assignments to display at this time\.|No current committee assignment is published by the Texas (?:House|Senate)(?: as of [A-Za-z]+ \d{1,2}, \d{4})?\.)$/i.test(entry.trim()));
  const biography = committees.length > 0 ? district.biography : district.biography?.split(/(?<=[.!?])\s+/).filter((sentence) => !/\bcommittees?\b/i.test(sentence)).join(" ");
  return { committees, biography };
}


/** District-first original factual context; do not republish source biographies or portraits.
 * For the two independently checked geographic examples, require the same official
 * evidence in the current refreshed record; a source change withdraws the claim.
 */
export function districtMemberContext(district: Pick<StateDistrictDetail, "currentMember"|"currentMemberSlug"|"chamber"|"district"|"biography"|"electionHistory"|"sources">) {
  const chamber = district.chamber === "house" ? "House" : "Senate";
  const firstService = district.electionHistory.find((event) => /^\d{4}$/.test(event.year) && event.result === "Began service in the Texas " + chamber + ".");
  const service = firstService && district.currentMember ? "The current member's recorded " + chamber + " service began in " + firstService.year + "." : null;
  const biographyUrl = district.sources.find((source) => {
    try {
      const url = new URL(source.url);
      if (url.protocol !== "https:") return false;
      if (source.label === "Official Texas House biography") return district.chamber === "house" && /^(?:www\.)?house\.texas\.gov$/.test(url.hostname);
      if (source.label === "Official Texas Senate member page and biography") return district.chamber === "senate" && /^(?:www\.)?senate\.texas\.gov$/.test(url.hostname);
      return false;
    } catch { return false; }
  })?.url ?? null;
  let coverage: string | null = null;
  if (district.chamber === "house" && district.district === 11 && district.currentMemberSlug === "joanne-shofner" && district.currentMember === "Joanne Shofner" &&
      biographyUrl === "https://house.texas.gov/members/4755/biography" &&
      district.biography?.includes("Nacogdoches, Newton, Panola, Rusk, Shelby, and Sabine Counties")) {
    coverage = "The official House biography identifies six counties served: Nacogdoches, Newton, Panola, Rusk, Shelby and Sabine. Use the address search to confirm the applicable district.";
  }
  if (district.chamber === "senate" && district.district === 3 && district.currentMemberSlug === "robert-nichols" && district.currentMember === "Robert Nichols" &&
      biographyUrl === "https://senate.texas.gov/member.php?d=3" &&
      district.biography?.includes("represents 18 counties including the greater part of East and Southeast Texas")) {
    coverage = "The official Senate biography describes an 18-county constituency in East and Southeast Texas. The district map and address lookup are the sources for individual boundaries.";
  }
  return { service, coverage, biographyUrl };
}
