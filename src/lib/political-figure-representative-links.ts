import { findRepresentativeBySlug, representativeSlug, type Rep } from "@/data/representatives";

// Explicit canonical identity pairs: no alias guessing or duplicate biography routes.
// The regression test checks each against the current directory and canonical figure registry.
export const POLITICAL_FIGURE_REPRESENTATIVE_LINKS = [
  ["ted-cruz", "ted-cruz-texas-senator-profile"],
  ["john-cornyn", "john-cornyn-texas-senator-profile"],
  ["greg-abbott", "greg-abbott-texas-governor-profile"],
  ["dan-patrick", "dan-patrick-texas-lieutenant-governor-profile"],
  ["ken-paxton", "ken-paxton-texas-attorney-general-profile"],
  ["tom-craddick", "tom-craddick-texas-house-speaker"],
  ["don-huffines", "don-huffines-texas-comptroller-profile"],
  ["sid-miller", "sid-miller-texas-agriculture-commissioner-profile"],
  ["dawn-buckingham", "dawn-buckingham-texas-land-commissioner-profile"],
  ["chip-roy", "chip-roy-texas-congressman-profile"],
  ["dan-crenshaw", "dan-crenshaw-texas-congressman-profile"],
  ["michael-mccaul", "michael-mccaul-texas-congressman-profile"],
  ["jodey-arrington", "jodey-arrington-texas-congressman-profile"],
  ["ronny-jackson", "ronny-jackson-texas-congressman-profile"],
  ["pete-sessions", "pete-sessions-texas-congressman-profile"],
  ["beth-van-duyne", "beth-van-duyne-texas-congresswoman-profile"],
  ["monica-de-la-cruz", "monica-de-la-cruz-texas-congresswoman-profile"],
  ["troy-nehls", "troy-nehls-texas-congressman-profile"],
  ["pat-fallon", "pat-fallon-texas-congressman-profile"],
  ["august-pfluger", "august-pfluger-texas-congressman-profile"],
  ["lance-gooden", "lance-gooden-texas-congressman-profile"],
  ["roger-williams", "roger-williams-texas-congressman-profile"],
  ["keith-self", "keith-self-texas-congressman-profile"],
  ["nathaniel-moran", "nathaniel-moran-texas-congressman-profile"],
  ["morgan-luttrell", "morgan-luttrell-texas-congressman-profile"],
  ["jake-ellzey", "jake-ellzey-texas-congressman-profile"],
  ["randy-weber", "randy-weber-texas-congressman-profile"],
  ["michael-cloud", "michael-cloud-texas-congressman-profile"],
  ["john-carter", "john-carter-texas-congressman-profile"],
  ["brian-babin", "brian-babin-texas-congressman-profile"],
  ["craig-goldman", "craig-goldman-texas-congressman-profile"],
  ["brandon-gill", "brandon-gill-texas-congressman-profile"],
  ["dade-phelan", "dade-phelan-texas-house-speaker-profile"],
  ["bryan-hughes", "bryan-hughes-texas-senator-profile"],
  ["bob-hall", "bob-hall-texas-senator-profile"],
  ["mayes-middleton", "mayes-middleton-texas-senator-profile"],
  ["briscoe-cain", "briscoe-cain-texas-house-profile"],
  ["steve-toth", "steve-toth-texas-house-profile"],
  ["brian-harrison", "brian-harrison-texas-house-profile"],
  ["tony-tinderholt", "tony-tinderholt-texas-house-profile"],
  ["joan-huffman", "joan-huffman-texas-senator-finance-profile"],
  ["paul-bettencourt", "paul-bettencourt-texas-senator-property-tax-profile"],
] as const;

export function politicalBiographyForCurrentRepresentative(rep: Pick<Rep, "name" | "status"> | undefined) {
  if (!rep || rep.status === "former") return undefined;
  const slug = representativeSlug(rep.name);
  const current = findRepresentativeBySlug(slug);
  if (!current || current.status === "former") return undefined;
  return POLITICAL_FIGURE_REPRESENTATIVE_LINKS.find(([representative]) => representative === slug)?.[1];
}

export function currentRepresentativeForPoliticalFigure(figure: { slug: string; name: string }) {
  const pair = POLITICAL_FIGURE_REPRESENTATIVE_LINKS.find(([, biography]) => biography === figure.slug);
  if (!pair || representativeSlug(figure.name) !== pair[0]) return undefined;
  const rep = findRepresentativeBySlug(pair[0]);
  return rep && rep.status !== "former" ? pair[0] : undefined;
}
