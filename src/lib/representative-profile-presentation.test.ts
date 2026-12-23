import { describe, it, expect } from "vitest";
import { getRepresentativeAuthority } from "@/data/representative-authority";
import { findRepresentativeBySlug } from "@/data/representatives";
import { applyPilotEditorial } from "@/lib/representative-quality-gates";
import { presentRepresentativeAuthority } from "./representative-profile-presentation";

describe("two exact source-linked representative presentation corrections", () => {
  it("uses original independently checked House facts and preserves real assignments", () => {
    const slug="joanne-shofner", rep=findRepresentativeBySlug(slug)!, original=applyPilotEditorial(slug,getRepresentativeAuthority(slug)!)!;
    const p=presentRepresentativeAuthority(slug,rep,original);
    expect(p.authority?.biography).toBe(original.biography);
    expect(p.authority?.biography).toContain("including Nacogdoches, Newton, Panola, Rusk, Shelby, and Sabine counties");
    expect(p.authority?.biography).toContain("House Bill 25");
    expect(p.authority?.biography).not.toContain("deeply held values");
    expect(p.authority?.career.join(" ")).not.toContain("legacy of faith-based community leadership");
    expect(p.authority?.committees).toEqual(original.committees);
    expect(p.biographyUrl).toBe("https://house.texas.gov/members/4755/biography");
    expect(p.authority?.sources).toBe(original.sources);
    expect(p.authority?.reviewedAt).toBe(original.reviewedAt);
  });
  it("discloses unavailable Senate committee evidence rather than implying no assignments", () => {
    const slug="robert-nichols", rep=findRepresentativeBySlug(slug)!, original=applyPilotEditorial(slug,getRepresentativeAuthority(slug)!)!;
    const p=presentRepresentativeAuthority(slug,rep,original);
    expect(p.authority?.biography).toContain("he has served since 2007, holds an industrial engineering degree from Lamar University, and worked in plastics manufacturing");
    expect(p.authority?.biography).toContain("The current structured committee list is unavailable");
    expect(p.authority?.biography).not.toContain("lists his roles on Transportation, Finance");
    expect(p.authority?.biography).not.toContain("Chairman of the Senate Transportation Committee");
    expect(p.authority?.career.join(" ")).not.toMatch(/committees?/i);
    expect(p.authority?.committees).toEqual([]);
    expect(p.committeeUnconfirmed).toBe(true);
    expect(p.biographyUrl).toBe("https://senate.texas.gov/member.php?d=3");
    expect(p.authority?.education).toBe(original.education);
    expect(p.authority?.sources).toBe(original.sources);
    expect(p.authority?.reviewedAt).toBe(original.reviewedAt);
    const updated={...original,committees:["Finance"]};
    expect(presentRepresentativeAuthority(slug,rep,updated).authority?.committees).toEqual(["Finance"]);
    expect(presentRepresentativeAuthority(slug,rep,updated).committeeUnconfirmed).toBe(false);
  });
  it("does not infer changed source or affect other profiles", () => {
    const slug="joanne-shofner", rep=findRepresentativeBySlug(slug)!, original=applyPilotEditorial(slug,getRepresentativeAuthority(slug)!)!;
    expect(presentRepresentativeAuthority(slug,rep,{...original,biography:"Changed primary source"}).authority?.biography).toBe("Changed primary source");
    const raw=getRepresentativeAuthority(slug)!;
    expect(presentRepresentativeAuthority(slug,rep,raw).authority?.biography).toContain("six counties served");
    expect(presentRepresentativeAuthority(slug,rep,{...raw,biography:raw.biography.replace("Nacogdoches, Newton, Panola, Rusk, Shelby, and Sabine Counties","changed source")}).authority?.biography).not.toContain("six counties served");
    expect(presentRepresentativeAuthority(slug,{...rep,district:"House District 12"},original).authority).toBe(original);
    expect(presentRepresentativeAuthority(slug,{...rep,status:"former"},original).authority).toBe(original);
    const other=findRepresentativeBySlug("john-cornyn")!, otherAuthority=getRepresentativeAuthority("john-cornyn")!;
    expect(presentRepresentativeAuthority("john-cornyn",other,otherAuthority).authority).toBe(otherAuthority);
  });
});
