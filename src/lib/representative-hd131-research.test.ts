import { describe, expect, it } from "vitest";
import { findRepresentativeBySlug } from "@/data/representatives";
import { pilotResearchFor } from "@/lib/representative-quality-gates";
import { projectReviewedRepresentativeResearch } from "./representative-reviewed-research";
import { displayReviewedBillOutcome } from "./representative-reviewed-outcomes";

describe("exact 89th Legislature HD131 reviewed display",()=>{
  const slug="alma-allen", rep=findRepresentativeBySlug(slug)!, records=pilotResearchFor(slug);
  const central=records.map(displayReviewedBillOutcome);
  it("matches the complete stored cohort, retains all fields but exact display status, and provides four joint qualifiers",()=>{
    const raw=JSON.stringify(records), result=projectReviewedRepresentativeResearch(slug,rep,records);
    expect(result.review?.status).toBe("matched");
    expect(result.review?.scope).toBe("hd131");
    expect(result.records).toHaveLength(26);
    expect(result.records.filter(r=>r.became_law)).toHaveLength(13);
    expect(new Set(result.records.map(r=>r.bill_id+"|"+r.sponsor_role)).size).toBe(26);
    expect(result.records.filter((r,i)=>r!==records[i]).map(r=>[r.bill_identifier,r.current_status_label])).toEqual([["HR 1322","Adopted (House resolution; not a law)"],["HR 1323","Adopted (House resolution; not a law)"],["HR 1347","Adopted (House resolution; not a law)"],["HR 1488","Adopted (House resolution; not a law)"],["HB 2","House laid on table subject to call; not enacted"],["HB 22","Referred to Senate committee; not enacted"],["HB 3","Senate meeting canceled; not enacted"],["HB 5","House laid on table subject to call; not enacted"],["SB 2","Conference committee stage; not enacted"],["SB 290","House General State Calendar; not enacted"],["SB 570","House General State Calendar; not enacted"]]);
    for(let i=0;i<records.length;i++) expect({...result.records[i],current_status_label:records[i].current_status_label}).toEqual(records[i]);
    expect(JSON.stringify(records)).toBe(raw);
    const keys=result.records.filter(r=>result.review?.rowRoleLabels?.[r.bill_id+"|"+r.sponsor_role]?.startsWith("Joint")).map(r=>[r.session_code,r.bill_identifier,r.sponsor_role]);
    expect(keys).toEqual([["R","HB 2243","author"],["R","HB 2598","author"],["R","HB 3254","author"],["R","HB 824","author"]]);
    expect(new Set(Object.keys(result.review!.rowRoleLabels!)).size).toBe(26);
    expect(result.records.filter(r=>r.current_status_label==="Adopted (House resolution; not a law)")).toHaveLength(4);
  });
  it("does not apply new exact member review or joint qualifiers to drift or wrong identity",()=>{
    const i=records.findIndex(r=>r.bill_identifier==="HR 1322"), target=records[i];
    for(const change of [{bill_id:"different"},{sponsor_slug:"other"},{legislature_number:90},{session_code:"2"},{bill_identifier:"HR 121"},{sponsor_role:"coauthor"},{source_url:"https://invalid.example"},{last_action_date:"2025-09-03"},{current_status_label:"Filed"},{became_law:true},{caption:"changed"},{last_synced_at:"2027-01-01"}]){
      const altered=records.map((r,j)=>j===i?{...target,...change}:r);
      const result=projectReviewedRepresentativeResearch(slug,rep,altered);
      expect(result.review?.status).toBe("recheck");
      expect(result.review?.rowRoleLabels).toBeUndefined();
      expect(result.records[i]).toEqual(altered[i]);
    }
    for(const altered of [records.slice(1),[...records,records[0]],records.map((r,i)=>i===1?records[0]:r)]){
      const result=projectReviewedRepresentativeResearch(slug,rep,altered);
      expect(result.review?.status).toBe("recheck");
      expect(result.review?.rowRoleLabels).toBeUndefined();
    }
    for(const identity of [{...rep,name:"Wrong"},{...rep,office:"Texas Senate"},{...rep,district:"House District 134"},{...rep,party:"R" as const},{...rep,status:"former" as const},{...rep,website:"https://house.texas.gov/members/2101"}]){
      const result=projectReviewedRepresentativeResearch(slug,identity,records);
      expect(result.review).toBeNull();expect(result.records).toEqual(central);
    }
    expect(projectReviewedRepresentativeResearch("tom-oliverson",rep,records).review).toBeNull();
  });
});
