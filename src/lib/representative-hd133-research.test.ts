import { describe, expect, it } from "vitest";
import { findRepresentativeBySlug } from "@/data/representatives";
import { pilotResearchFor } from "@/lib/representative-quality-gates";
import { projectReviewedRepresentativeResearch } from "./representative-reviewed-research";
import { displayReviewedBillOutcome } from "./representative-reviewed-outcomes";

describe("exact 89th Legislature HD133 reviewed display",()=>{
  const slug="mano-deayala", rep=findRepresentativeBySlug(slug)!, records=pilotResearchFor(slug);
  const central=records.map(displayReviewedBillOutcome);
  it("matches the complete stored cohort, retains all fields but exact display status, and provides seven joint qualifiers",()=>{
    const raw=JSON.stringify(records), result=projectReviewedRepresentativeResearch(slug,rep,records);
    expect(result.review?.status).toBe("matched");
    expect(result.review?.scope).toBe("hd133");
    expect(result.records).toHaveLength(32);
    expect(result.records.filter(r=>r.became_law)).toHaveLength(17);
    expect(new Set(result.records.map(r=>r.bill_id+"|"+r.sponsor_role)).size).toBe(32);
    expect(result.records.filter((r,i)=>r!==records[i]).map(r=>[r.bill_identifier,r.current_status_label])).toEqual([["HR 114","Adopted (House resolution; not a law)"],["HR 115","Adopted (House resolution; not a law)"],["HR 116","Adopted (House resolution; not a law)"],["HR 117","Adopted (House resolution; not a law)"],["HR 118","Adopted (House resolution; not a law)"],["HR 119","Adopted (House resolution; not a law)"],["HB 265","Received by Senate; not enacted"],["HB 3","Senate meeting canceled; not enacted"],["HR 128","Adopted (House resolution; not a law)"],["SB 2","Conference committee stage; not enacted"],["SJR 1","Failed adoption in House"]]);
    for(let i=0;i<records.length;i++) expect({...result.records[i],current_status_label:records[i].current_status_label}).toEqual(records[i]);
    expect(JSON.stringify(records)).toBe(raw);
    const keys=result.records.filter(r=>result.review?.rowRoleLabels?.[r.bill_id+"|"+r.sponsor_role]?.startsWith("Joint")).map(r=>[r.session_code,r.bill_identifier,r.sponsor_role]);
    expect(keys).toEqual([["2","HB 1","author"],["2","HB 26","author"],["2","SB 1","sponsor"],["2","SB 16","sponsor"],["R","SB 8","sponsor"],["R","SJR 1","sponsor"],["R","SJR 5","sponsor"]]);
    expect(new Set(Object.keys(result.review!.rowRoleLabels!)).size).toBe(32);
    expect(result.records.filter(r=>r.current_status_label==="Adopted (House resolution; not a law)")).toHaveLength(7);
  });
  it("does not apply new exact member review or joint qualifiers to drift or wrong identity",()=>{
    const i=records.findIndex(r=>r.bill_identifier==="HR 114"), target=records[i];
    for(const change of [{bill_id:"different"},{sponsor_slug:"other"},{legislature_number:90},{session_code:"R"},{bill_identifier:"HR 121"},{sponsor_role:"coauthor"},{source_url:"https://invalid.example"},{last_action_date:"2025-09-03"},{current_status_label:"Filed"},{became_law:true},{caption:"changed"},{last_synced_at:"2027-01-01"}]){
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
    for(const identity of [{...rep,name:"Wrong"},{...rep,office:"Texas Senate"},{...rep,district:"House District 134"},{...rep,party:"D" as const},{...rep,status:"former" as const},{...rep,website:"https://house.texas.gov/members/4136"}]){
      const result=projectReviewedRepresentativeResearch(slug,identity,records);
      expect(result.review).toBeNull();expect(result.records).toEqual(central);
    }
    expect(projectReviewedRepresentativeResearch("tom-oliverson",rep,records).review).toBeNull();
  });
});
