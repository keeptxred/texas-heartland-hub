import { ELECTION_FEATURE_FLAGS } from "./elections/featureFlags";

/** Keep the evergreen civic directory useful even when Election Central is retired. */
export function getCivicActionLinks(electionCentralEnabled = ELECTION_FEATURE_FLAGS.homepagePromotion) {
  const evergreen = [
    { to: "/register-to-vote", title: "Register to Vote", desc: "Eligibility, deadlines, and how to file your application." },
    { to: "/find-representative", title: "Find Your Representative", desc: "Look up federal and state districts by address or ZIP." },
    { to: "/contact-legislators", title: "Contact Your Legislators", desc: "Phone scripts, email templates, and direct lines." },
    { to: "/county-elections", title: "County Election Offices", desc: "Find local election offices and check current voting dates, locations and procedures." },
    { to: "/civic-tools", title: "Texas Civic Tools", desc: "Find legislation, compare lawmakers and identify which public body controls an issue." },
  ] as const;
  return electionCentralEnabled
    ? [...evergreen, { to: "/elections/voting", title: "Voting Information", desc: "Find polling-place guidance, early voting information, and election resources." } as const]
    : [...evergreen];
}
