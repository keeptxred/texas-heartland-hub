import type { Rep } from "@/data/representatives";
import type { RepresentativeAuthority } from "@/data/representative-authority";
import { districtCommitteePresentation, districtMemberContext } from "@/lib/state-districts";

/** Presentation-only correction for two individually verified records. Keep
 * source objects, certification, roster and other members unchanged.
 */
export function presentRepresentativeAuthority(slug: string, rep: Rep | undefined, authority: RepresentativeAuthority | null | undefined) {
  const unchanged = { authority, committeeUnconfirmed: false, biographyUrl: null as string | null };
  if (!rep || !authority || authority.slug !== slug || rep.status === "former") return unchanged;
  const house = slug === "joanne-shofner" && rep.name === "Joanne Shofner" && rep.office === "Texas House" && rep.district === "House District 11";
  const senate = slug === "robert-nichols" && rep.name === "Robert Nichols" && rep.office === "Texas Senate" && rep.district === "Senate District 3";
  if (!house && !senate) return unchanged;
  const context = districtMemberContext({
    currentMember: rep.name, currentMemberSlug: slug, chamber: house ? "house" : "senate", district: house ? 11 : 3,
    biography: authority.biography, electionHistory: authority.electionHistory, sources: authority.sources,
  });
  const { committees } = districtCommitteePresentation(authority);
  const committeeUnconfirmed = committees.length === 0;
  // The released pilot biography is already original editorial research.
  // Preserve it, replacing only the specific obsolete current-role claim or a
  // known raw promotional fallback. Do not erase independently sourced details.
  let biography = authority.biography;
  if (house && biography.includes("deeply held values of faith, family, freedom, and service")) {
    biography = [`${rep.name} represents ${rep.district} in the ${rep.office}.`, context.service, context.coverage].filter(Boolean).join(" ");
  }
  if (senate && committeeUnconfirmed) {
    const oldRole = "The Senate identifies transportation policy as a central part of his legislative service and lists his roles on Transportation, Finance, Local Government, and Business and Commerce; official bill histories below identify specific recorded legislative roles.";
    if (biography.includes(oldRole)) {
      biography = biography.replace(oldRole, "His official biography describes earlier transportation-related public service. The current structured committee list is unavailable; the linked official bill histories document specific recorded legislative roles.");
    } else if (biography.includes("currently serves as Chairman of the Senate Transportation Committee")) {
      biography = [`${rep.name} represents ${rep.district} in the ${rep.office}.`, context.service, context.coverage].filter(Boolean).join(" ");
    }
  }
  const career = authority.career.flatMap((entry) => {
    // These exact copied promotional phrases are not independent career evidence.
    if (house && entry === "A seventh-generation Texan, Representative Shofner embodies the district’s deeply held values of faith, family, freedom, and service.") return ["Her official biography describes her as a seventh-generation Texan."];
    if (house && entry === "Guided by her multi-generational values of God, family, and service, Representative Shofner continues her family’s legacy of faith-based community leadership.") return [];
    if (senate && committeeUnconfirmed && /\bcommittees?\b/i.test(entry)) return [];
    if (senate && entry === "He was designated as a Top Legislator by Texas Insider, a Champion of Free Enterprise by the Texas Association of Business, a Courageous Conservative by the Texas Conservative Coalition, and a Top 10 Best Legislator for the 85th and 88th Legislative Sessions by Texas Monthly Magazine.") return [];
    if (senate && entry === "Before running for Senate, Nichols served as transportation commissioner for eight years where he established a reputation for increasing efficiency without compromising quality.") return ["His official biography records eight years as a transportation commissioner before running for Senate."];
    return [entry];
  });
  return { authority: { ...authority, biography, career, committees }, committeeUnconfirmed, biographyUrl: context.biographyUrl };
}
