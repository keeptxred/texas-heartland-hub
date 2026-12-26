import type { Rep } from "@/data/representatives";
import type { RepresentativeAuthority } from "@/data/representative-authority";
import { districtCommitteePresentation, districtMemberContext } from "@/lib/state-districts";

/** Presentation-only correction for individually verified records. Keep
 * source objects, certification, roster and other members unchanged.
 */
export function presentRepresentativeAuthority(slug: string, rep: Rep | undefined, authority: RepresentativeAuthority | null | undefined) {
  const unchanged = { authority, committeeUnconfirmed: false, biographyUrl: null as string | null };
  if (!rep || !authority || authority.slug !== slug || rep.status === "former") return unchanged;
  if (slug === "tom-oliverson" && rep.name === "Tom Oliverson" && rep.office === "Texas House" && rep.district === "House District 130" && rep.website === "https://house.texas.gov/members/3535" && authority.reviewedAt === "2026-12-21" && authority.biography.startsWith("Tom Oliverson represents Texas’ 130th State House District")) {
    const member = "https://house.texas.gov/members/3535";
    const report = (role: string, session: string) => `https://capitol.texas.gov/reports/report.aspx?Code=A3535&ID=${role}&LegSess=${session}`;
    return { authority: { ...authority,
      biography: "Tom Oliverson represents House District 130 in northwest Harris County and is an anesthesiologist. The Legislative Reference Library records his House service beginning January 10, 2017. The legislative directory identifies his medical and undergraduate degrees. The linked 89th Legislature records distinguish committee assignments and bill roles from floor votes. House identity, historical committee assignments and the selected bill-role sample were checked December 26, 2026; this profile remains under review.",
      career: ["Texas House service began January 10, 2017, according to the Legislative Reference Library.", "The recorded 89th Legislature term runs January 14, 2025 through January 12, 2027.", "Official legislative directory occupation: anesthesiologist."],
      education: ["B.S., Sam Houston State University.", "M.D., Baylor College of Medicine."],
      committees: ["89th Legislature — Appropriations", "89th Legislature — Appropriations, Subcommittee on Article II", "89th Legislature — Environmental Regulation", "89th Legislature — Health Care Affordability, Select", "89th Legislature — Redistricting"],
      districtOverview: "House District 130 covers part of northwest Harris County, including communities around Tomball, Cypress, Waller and Hockley. Use the linked official district information to confirm address-level representation.",
      electionHistory: authority.electionHistory,
      sources: [
        {label: "Official Texas House member record", url: member},
        {label: "Official Texas House biography", url: member+"/biography"},
        {label: "89th Legislature member and committee record", url: "https://capitol.texas.gov/Members/MemberInfo.aspx?Chamber=H&Code=A3535&Leg=89"},
        {label: "Official Legislative Directory education and profession", url: "https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A3535"},
        {label: "Legislative Reference Library service history", url: "https://www.lrl.texas.gov/legeLeaders/members/memberdisplay.cfm?memberID=5812"},
        {label: "Second called session author and joint-author report", url: report("author","892")},
        {label: "Second called session coauthor report", url: report("coauthor","892")},
        {label: "Regular session sponsor and joint-sponsor report", url: report("sponsor","89R")},
        {label: "Regular session cosponsor report", url: report("cosponsor","89R")},
        {label: "Second called session cosponsor report", url: report("cosponsor","892")},
        {label: "SB 2595 official history", url: "https://capitol.texas.gov/BillLookup/History.aspx?LegSess=89R&Bill=SB2595"},
        {label: "SB 2703 official history", url: "https://capitol.texas.gov/BillLookup/History.aspx?LegSess=89R&Bill=SB2703"},
        {label: "House Journal: September 3 resolution adoption", url: "https://journals.house.texas.gov/HJRNL/892/PDF/89C2DAY11CFINAL.PDF#page=78"},
      ],
    }, committeeUnconfirmed: false, biographyUrl: member+"/biography" };
  }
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
