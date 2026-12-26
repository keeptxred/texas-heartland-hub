import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "./article-bodies";
const docket="https://www.govinfo.gov/app/details/USCOURTS-txnd-4_21-cv-01245/USCOURTS-txnd-4_21-cv-01245-0";
const opinion="https://www.govinfo.gov/content/pkg/USCOURTS-txnd-4_21-cv-01245/pdf/USCOURTS-txnd-4_21-cv-01245-0.pdf";
describe("final reader authority evidence",()=>{
 for(const slug of ["texas-gun-laws-explained","constitutional-carry-one-year-later"]){
  it("pins original judicial evidence and maintains narrow review limits: "+slug,()=>{
   const a=ARTICLE_BODIES[slug],p=a.sections.flatMap(s=>s.paragraphs??[]).join(" ");
   expect(a.updated).toBe("2026-11-25");
   expect(a.editorNote).toMatch(/broader November 25 review date unchanged/);
   expect(a.editorNote).toMatch(/not individualized legal advice/);
   expect(p).toContain("August 25, 2022 federal district court opinion");
   expect(p).toContain(opinion);expect(p).toContain("No. 4:21-cv-1245-P");
   expect(a.sources.filter(s=>s.url===docket)).toHaveLength(1);
   expect(a.sources.some(s=>s.url==="https://sll.texas.gov/faqs/permitless-carry-guns/")).toBe(true);
   expect(a.sources.some(s=>s.url==="https://www.dps.texas.gov/section/handgun-licensing/faq/eligibility-faqs")).toBe(true);
  });
 }
 it("does not advance the distinct border review or convert approvals into receipts",()=>{
  const b=ARTICLE_BODIES["texas-border-policy-full-guide"],p=b.sections.flatMap(s=>s.paragraphs??[]).join(" ");
  expect(b.updated).toBe("2026-12-24");
  expect(b.editorNote).toMatch(/broader December 3 source review is not advanced/);
  expect(p).toContain("approval should not be represented as cash already received");
  expect(p).toContain("procedural decision was not a final merits determination");
  expect(p).toContain("competent legal advice");
  expect(p).toContain("https://www.govinfo.gov/content/pkg/PLAW-119publ21/html/PLAW-119publ21.htm");
  expect(p).toContain("https://www.cornyn.senate.gov/wp-content/uploads/2026/12/Border-Reimbursement-Letter-Final.pdf");
 });
});
