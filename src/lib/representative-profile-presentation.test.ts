import { describe, it, expect } from "vitest";
import { getRepresentativeAuthority, ALL_REPRESENTATIVE_AUTHORITY } from "@/data/representative-authority";
import { HD130_REVIEWED_AUTHORITY } from "@/data/representative-hd130-reviewed";
import { HD133_REVIEWED_AUTHORITY } from "@/data/representative-hd133-reviewed";
import { HD131_REVIEWED_AUTHORITY } from "@/data/representative-hd131-reviewed";
import { TEXAS_LEGISLATOR_AUTHORITY } from "@/data/texas-legislators.generated";
import { findRepresentativeBySlug, representativePortraitForDisplay } from "@/data/representatives";
import { applyPilotEditorial, certifyRepresentative } from "@/lib/representative-quality-gates";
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

it("certifies exact shared HD130 original authority only after signed staged acceptance", ()=>{
  const slug="tom-oliverson", rep=findRepresentativeBySlug(slug)!, authority=getRepresentativeAuthority(slug)!;
  expect(authority).toBe(HD130_REVIEWED_AUTHORITY);
  expect(ALL_REPRESENTATIVE_AUTHORITY.filter(x=>x.slug===slug)).toEqual([authority]);
  const raw=TEXAS_LEGISLATOR_AUTHORITY.find(x=>x.slug===slug)!;
  expect(raw.reviewedAt).toBe("2026-12-21");
  expect(raw.biography).not.toBe(authority.biography);
  for(const profile of TEXAS_LEGISLATOR_AUTHORITY.filter(x=>x.slug!==slug&&x.slug!=="mano-deayala"&&x.slug!=="alma-allen")) expect(getRepresentativeAuthority(profile.slug)).toBe(profile);
  const editorial=applyPilotEditorial(slug,authority);
  const p=presentRepresentativeAuthority(slug,rep,editorial);
  expect(editorial).toBe(authority);
  expect(p.authority).toBe(authority);
  expect(p.authority?.biography).toContain("January 10, 2017");
  expect(p.authority?.education).toEqual(["B.S., Sam Houston State University.","M.D., Baylor College of Medicine."]);
  expect(p.authority?.committees).toHaveLength(5);
  expect(p.authority?.reviewedAt).toBe("2026-12-26");
  expect(p.authority?.sources.length).toBe(18);
  expect(p.authority?.electionHistory.map(x=>x.year)).toEqual(["2016","2017","2018","2021","2022","2024","2025–2027"]);
  expect(p.biographyUrl).toBeNull();
  expect(presentRepresentativeAuthority(slug,{...rep,district:"House District 131"},authority).authority).toBe(authority);
  expect(presentRepresentativeAuthority(slug,rep,{...authority,reviewedAt:"2027-01-01"}).authority?.biography).toBe(authority.biography);
  const certified=certifyRepresentative({slug,representative:rep,authority});
  expect(certified.state).toBe("AUTHORITY_READY");
  expect(Object.values(certified.gates).every(Boolean)).toBe(true);
  for(const changed of [{...authority,biography:authority.biography+" Drift"},{...authority,reviewedAt:"2027-01-01"},{...authority,sources:authority.sources.slice(1)},{...authority,sources:[...authority.sources].reverse()}]) expect(certifyRepresentative({slug,representative:rep,authority:applyPilotEditorial(slug,changed)}).state).not.toBe("AUTHORITY_READY");
  for(const changed of [{...rep,district:"House District 131"},{...rep,website:"https://house.texas.gov/members/1234"},{...rep,status:"former" as const}]) expect(certifyRepresentative({slug,representative:changed,authority}).state).not.toBe("AUTHORITY_READY");
});

it("certifies the exact HD133 reviewed identity only after independently signed staged acceptance", ()=>{
  const slug="mano-deayala", rep=findRepresentativeBySlug(slug)!, authority=getRepresentativeAuthority(slug)!;
  expect(authority).toBe(HD133_REVIEWED_AUTHORITY);
  expect(ALL_REPRESENTATIVE_AUTHORITY.filter(x=>x.slug===slug)).toEqual([authority]);
  const raw=TEXAS_LEGISLATOR_AUTHORITY.find(x=>x.slug===slug)!;
  expect(raw.reviewedAt).toBe("2026-12-21");
  expect(raw.biography).not.toBe(authority.biography);
  for(const profile of TEXAS_LEGISLATOR_AUTHORITY.filter(x=>x.slug!==slug&&x.slug!=="tom-oliverson"&&x.slug!=="alma-allen")) expect(getRepresentativeAuthority(profile.slug)).toBe(profile);
  expect(getRepresentativeAuthority("tom-oliverson")).toBe(HD130_REVIEWED_AUTHORITY);
  expect(getRepresentativeAuthority("alma-allen")).toBe(HD131_REVIEWED_AUTHORITY);
  expect(rep.district).toBe("House District 133");
  expect(rep.phoneTX).toBeFalsy();
  expect(representativePortraitForDisplay(rep)).toBeUndefined();
  expect(representativePortraitForDisplay({name:"Mano DeAyala",imageUrl:"https://house.texas.gov/images/members/4135.jpg?v=1"})).toBeUndefined();
  expect(applyPilotEditorial(slug,authority)).toBe(authority);
  expect(authority.biography).not.toContain("global headquarters");
  expect(authority.biography).toContain("January 10, 2023");
  expect(authority.education).toEqual(["University of Texas at Austin, 1988 (his House biography identifies finance studies).","Southern Methodist University, law degree, 1992."]);
  expect(authority.committees).toHaveLength(3);
  expect(authority.sources).toHaveLength(24);
  expect(authority.electionHistory.map(x=>x.year)).toEqual(["2022","2023","2024","2025–2027"]);
  expect(authority.districtOverview).toContain("different room numbers");
  expect(presentRepresentativeAuthority(slug,rep,authority).authority).toBe(authority);
  const certified=certifyRepresentative({slug,representative:rep,authority});
  expect(certified.state).toBe("AUTHORITY_READY");
  expect(Object.values(certified.gates).every(Boolean)).toBe(true);
  for(const changed of [{...authority,biography:authority.biography+" Drift"},{...authority,reviewedAt:"2027-01-01"},{...authority,sources:authority.sources.slice(1)},{...authority,sources:[...authority.sources].reverse()},{...authority,education:["Wrong"]},{...authority,committees:[]},{...authority,districtOverview:"Changed location"}]) expect(certifyRepresentative({slug,representative:rep,authority:applyPilotEditorial(slug,changed)}).state).not.toBe("AUTHORITY_READY");
  for(const changed of [{...rep,district:"House District 134"},{...rep,website:"https://house.texas.gov/members/4136"},{...rep,status:"former" as const}]) expect(certifyRepresentative({slug,representative:changed,authority}).state).not.toBe("AUTHORITY_READY");
});

it("keeps exact reviewed HD131 staged until independently signed promotion",()=>{
  const slug="alma-allen", rep=findRepresentativeBySlug(slug)!, authority=getRepresentativeAuthority(slug)!;
  expect(authority).toBe(HD131_REVIEWED_AUTHORITY);
  expect(certifyRepresentative({slug,representative:rep,authority}).state).toBe("NOT_READY");
  expect(representativePortraitForDisplay(rep)).toBeUndefined();
});
