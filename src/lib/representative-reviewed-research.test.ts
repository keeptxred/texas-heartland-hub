import { describe, expect, it } from "vitest";
import { findRepresentativeBySlug } from "@/data/representatives";
import { pilotResearchFor } from "@/lib/representative-quality-gates";
import { projectReviewedRepresentativeResearch } from "./representative-reviewed-research";
describe("exact 89th HD130 historical display evidence",()=>{
  const slug="tom-oliverson", rep=findRepresentativeBySlug(slug)!, records=pilotResearchFor(slug);
  it("corrects only three exact display statuses without mutating underlying sources",()=>{
    const raw=JSON.stringify(records), result=projectReviewedRepresentativeResearch(slug,rep,records);
    expect(result.review?.status).toBe("matched");
    expect(result.records).toHaveLength(32);
    expect(result.records.filter(r=>r.became_law)).toHaveLength(23);
    expect(result.records.filter((r,i)=>r!==records[i]).map(r=>[r.bill_identifier,r.current_status_label])).toEqual([
      ["HR 128","Adopted (House resolution; not a law)"],
      ["SB 2595","House postponed; not enacted"],
      ["SB 2703","House failed to pass to third reading; not enacted"],
    ]);
    for(let i=0;i<records.length;i++) expect({...result.records[i],current_status_label:records[i].current_status_label}).toEqual(records[i]);
    expect(JSON.stringify(records)).toBe(raw);
  });
  it("fails closed upon exact preimage or cohort mismatch, keeps other member scopes untouched",()=>{
    const i=records.findIndex(r=>r.bill_identifier==="SB 2703"), target=records[i];
    for (const change of [{sponsor_role:"coauthor"},{source_url:"https://invalid.example"},{last_action_date:"2025-05-28"},{current_status_label:"Effective"},{became_law:true},{bill_id:"different"},{sponsor_slug:"another"}]) {
      const altered=records.map((r,j)=>j===i?{...target,...change}:r);
      const result=projectReviewedRepresentativeResearch(slug,rep,altered);
      expect(result.review?.status).toBe("recheck");
      expect(result.records[i].current_status_label).toBe("Source outcome or role requires recheck");
    }
    expect(projectReviewedRepresentativeResearch(slug,rep,records.slice(1)).review?.status).toBe("recheck");
    expect(projectReviewedRepresentativeResearch(slug,rep,[...records,records[0]]).review?.status).toBe("recheck");
    expect(projectReviewedRepresentativeResearch("alma-allen",rep,records)).toEqual({records,review:null});
    expect(projectReviewedRepresentativeResearch(slug,{...rep,district:"House District 131"},records)).toEqual({records,review:null});
  });
});
