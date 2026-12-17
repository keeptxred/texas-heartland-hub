// Legislative Experience on the Senate site can describe past House service
// before the current Senate term. Never read the first year as the Senate's.
export function officialSenateStartYear(experience) {
  return Number(/\bSenate\s+Member\s*[:,]?\s*((?:19|20)\d{2})\b/i.exec(experience)?.[1] ?? 0);
}

const COOK_SITE = "https://senate.texas.gov/member.php?d=22";
const isCookSenateSeat = (seat) =>
  seat?.chamber === "senate" && seat.district === 22 && !seat.vacant &&
  seat.slug === "david-cook" && seat.name === "David Cook" && seat.website === COOK_SITE;
const noPublishedCommittee = (items) =>
  items.length === 1 &&
  /^(?:No committee assignments to display at this time\.|No current committee assignment is published by the Texas Senate\.)$/.test(items[0]);

// Prior editorial acceptance covers this verified change of chamber, oath,
// official contact and historical House evidence. A routine roster scrape
// is not a new editorial review. Keep it only for the exact same member.
export function preserveSenateTransition(seat, official, previousSeats) {
  if (!isCookSenateSeat(seat)) return seat;
  if (officialSenateStartYear(official.legislativeExperience) !== 2026)
    throw new Error("Unable to confirm David Cook's Senate start in the official District 22 experience");
  const prior = previousSeats.find(isCookSenateSeat);
  if (!prior?.authority || prior.authority.reviewedAt !== "2026-12-08")
    throw new Error("David Cook's verified December 8 transition record is missing; reconcile before publishing");
  if (!official.committees.length)
    throw new Error("David Cook's official committee section is missing; do not infer an empty roster");

  const unchangedCommitteeState = noPublishedCommittee(official.committees);
  return {
    ...seat,
    home: official.home || prior.home,
    phone: prior.phone,
    capitolAddress: prior.capitolAddress,
    districtAddress: prior.districtAddress,
    authority: {
      ...prior.authority,
      // Newly published named assignments should not be hidden by the
      // historical transition record. Keep its real editorial review date.
      ...(!unchangedCommitteeState ? {
        committees: official.committees,
        biography: prior.authority.biography.replace(
          "His Senate profile currently lists no committee assignments. ",
          "",
        ),
      } : {}),
    },
  };
}
