import { describe, expect, it } from "vitest";
import rawPilot from "@/data/representative-research-pilot.json";
import rawScript2 from "@/data/representative-research-script2.json";
import { findRepresentativeBySlug } from "@/data/representatives";
import { getRepresentativeAuthority } from "@/data/representative-authority";
import { pilotResearchFor, applyPilotEditorial, certifyRepresentative, type PilotResearchRecord } from "@/lib/representative-quality-gates";
import { projectReviewedRepresentativeResearch } from "./representative-reviewed-research";
import { displayReviewedBillOutcome } from "./representative-reviewed-outcomes";
import ledger from "../../scripts/authority/representative-reviewed-outcomes-ledger.json";

const histogram=(values:string[])=>Object.fromEntries([...new Set(values)].sort().map(v=>[v,values.filter(x=>x===v).length]));
describe("ten exact official histories across all existing sampled evidence",()=>{
  it("changes 255 of 5170 rows only and leaves raw evidence byte-identical",()=>{
    const source=[...rawPilot.records,...rawScript2.records] as PilotResearchRecord[], raw=JSON.stringify(source);
    expect(source).toHaveLength(5170);
    const output=source.map(displayReviewedBillOutcome);
    const changes=output.filter((row,i)=>row!==source[i]);
    expect(changes).toHaveLength(255);
    expect(new Set(changes.map(r=>r.sponsor_slug)).size).toBe(111);
    expect(histogram(changes.map(r=>r.current_status_label))).toEqual({"Received by Senate; not enacted":47,"Senate meeting canceled; not enacted":32,"Conference committee stage; not enacted":75,"Failed adoption in House":4,"House laid on table subject to call; not enacted":63,"Referred to Senate committee; not enacted":27,"House General State Calendar; not enacted":3,"Senate intent calendar; not adopted":4});
    for(let i=0;i<source.length;i++) expect({...output[i],current_status_label:source[i].current_status_label}).toEqual(source[i]);
    expect(JSON.stringify(source)).toBe(raw);
    for(const r of source.filter((row,i)=>row!==output[i])) {
      for(const change of [{legislature_number:88},{session_code:"R?"},{bill_identifier:"HB 999"},{source_url:"https://invalid.example"},{last_action_date:"2025-01-01"},{current_status_label:"Vetoed"},{became_law:true},{sponsor_slug:"not-approved"},{sponsor_role:"not-approved"}]){
        const altered={...r,...change};
        expect(displayReviewedBillOutcome(altered)).toBe(altered);
      }
    }
  });
  it("preserves each of 111 exact route identities and certification outputs",()=>{
    for(const r of ledger.routes){
      const raw=pilotResearchFor(r.slug), rendered=raw.map(displayReviewedBillOutcome);
      const representative=findRepresentativeBySlug(r.slug), authority=applyPilotEditorial(r.slug,getRepresentativeAuthority(r.slug)??null);
      const projected=projectReviewedRepresentativeResearch(r.slug,representative,raw);
      if(r.slug==="mano-deayala"){
        // The exact HD133 stage adds seven independently journal-confirmed resolution
        // labels and role qualifiers on top of the original 255 central corrections.
        // The central output, every stored row, prior certification and ledger stay exact.
        const exactResolutions=new Set(["HR 114","HR 115","HR 116","HR 117","HR 118","HR 119","HR 128"]);
        expect(projected.review?.status).toBe("matched");
        expect(projected.review?.scope).toBe("hd133");
        expect(projected.records).toEqual(rendered.map(row=>exactResolutions.has(row.bill_identifier)&&row.session_code==="2"&&row.current_status_label==="Adopted"&&!row.became_law?{...row,current_status_label:"Adopted (House resolution; not a law)"}:row));
        expect(projected.records.filter((row,i)=>row.current_status_label!==rendered[i].current_status_label).map(row=>row.bill_identifier)).toEqual(["HR 114","HR 115","HR 116","HR 117","HR 118","HR 119","HR 128"]);
        expect(Object.values(projected.review?.rowRoleLabels??{}).filter(label=>label.startsWith("Joint"))).toHaveLength(7);
      }else if(r.slug==="alma-allen"){
        const exactResolutions=new Set(["HR 1322","HR 1323","HR 1347","HR 1488"]);
        expect(projected.review?.status).toBe("matched");
        expect(projected.review?.scope).toBe("hd131");
        expect(projected.records).toEqual(rendered.map(row=>exactResolutions.has(row.bill_identifier)&&row.session_code==="R"&&row.current_status_label.startsWith("Reported enrolled:")&&!row.became_law?{...row,current_status_label:"Adopted (House resolution; not a law)"}:row));
        expect(projected.records.filter((row,i)=>row.current_status_label!==rendered[i].current_status_label).map(row=>row.bill_identifier)).toEqual(["HR 1322","HR 1323","HR 1347","HR 1488"]);
        expect(Object.values(projected.review?.rowRoleLabels??{}).filter(label=>label.startsWith("Joint"))).toHaveLength(4);
      }else{
        expect(projected.records).toEqual(rendered);expect(projected.review).toBeNull();
      }
      const before=certifyRepresentative({slug:r.slug,representative,authority});
      if(r.slug==="mano-deayala"||r.slug==="alma-allen"){
        // The original central ledger remains historical and immutable. This one
        // protected current-only promotion is independently evidenced elsewhere.
        expect(r.baselineCertification).toBe("NOT_READY");
        expect(Object.values(r.baselineGates).every(v=>!v)).toBe(true);
        expect(r.baselineSitemap).toBe(false);
        expect(before.state).toBe("AUTHORITY_READY");
        expect(Object.values(before.gates).every(Boolean)).toBe(true);
      }else{
        expect(before.state,r.slug).toBe(r.baselineCertification);
        expect(before.gates,r.slug).toEqual(r.baselineGates);
      }
      expect(rendered.length,r.slug).toBe(r.recordCount);
      expect(rendered.filter(x=>x.became_law).length).toBe(r.becameLawCount);
      expect(histogram(raw.map(x=>x.sponsor_role))).toEqual(r.roles);
      expect(histogram(raw.map(x=>x.current_status_label))).toEqual(r.beforeOutcome);
      expect(histogram(rendered.map(x=>x.current_status_label))).toEqual(r.afterOutcome);
      for(const e of r.affected){
        const matches=rendered.filter(x=>x.sponsor_slug===r.slug&&x.source_url===e.source&&x.bill_identifier===e.bill&&x.legislature_number===e.legislature&&x.session_code===e.session&&x.last_action_date===e.lastActionDate&&x.sponsor_role===e.role&&x.became_law===e.becameLaw);
        expect(matches.length,r.slug+" "+e.bill).toBe(1);
        expect(matches[0].current_status_label).toBe(e.expected);
      }
      expect(certifyRepresentative({slug:r.slug,representative,authority}).state).toBe(before.state);
    }
  });
});
