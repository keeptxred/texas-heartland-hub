import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ARTICLE_BODIES } from "./article-bodies";
import { BORDER_SECURITY_AGENCY_FUNDING, BORDER_SECURITY_TOTALS } from "./border-security-spending";
import { ARTICLES } from "./articles";

const slug = "texas-border-policy-full-guide";
const path = "/news/" + slug;
const guide = ARTICLE_BODIES[slug];
const text = JSON.stringify(guide);
const sources = [
  "https://www.govinfo.gov/content/pkg/PLAW-119publ21/html/PLAW-119publ21.htm",
  "https://www.cornyn.senate.gov/wp-content/uploads/2026/12/Border-Reimbursement-Letter-Final.pdf#page=1",
  "https://comptroller.texas.gov/about/media-center/news/20260921-texas-comptroller-huffines-announces-75-billion-border-reimbursement-calls-it-step-one-in-repaying-texas-1789754054460",
  "https://www.lbb.texas.gov/Documents/Appropriations_Bills/89/Final/General_Appropriations_Act_2026_2027.pdf#page=972",
];

describe("Texas border-policy focused fiscal authority update", () => {
  it("keeps nationwide statutory pools separate from the Texas approval and dated cash-receipt status", () => {
    const facts = guide.sections.find(s => s.heading === "Federal reimbursement: September approval and December follow-up")!.paragraphs!.join(" ");
    for (const claim of ["§90005(b)", "nationwide DHS program with $10 billion", "September 30, 2034", "Section 100055", "up to $3.5 billion", "September 30, 2028", "January 20, 2021", "The national ceilings are not Texas-specific awards.", "preserves federal-exclusive immigration and border authority", "$11.1 billion is the officials' stated cumulative cost", "$7.5 billion DHS approval was still unpaid at the date of that letter", "a separate DOJ application remained undecided", "do not establish a current treasury receipt"]) expect(facts).toContain(claim);
    expect(facts).not.toMatch(/Texas (?:received|has received|was awarded) \$13\.5 billion/i);
  });

  it("reconciles the worked example to the exact canonical state dataset without equating appropriation and expenditure", () => {
    const tmd = BORDER_SECURITY_AGENCY_FUNDING.find(r=>r.agency==="Texas Military Department")!;
    const dps = BORDER_SECURITY_AGENCY_FUNDING.find(r=>r.agency==="Department of Public Safety")!;
    expect(BORDER_SECURITY_AGENCY_FUNDING).toHaveLength(13);
    expect(tmd.biennium2026_27Millions).toBe(1765.5);
    expect(dps.biennium2026_27Millions).toBe(1194.6);
    expect(BORDER_SECURITY_TOTALS.biennium2026_27Millions).toBe(3351.7);
    expect((tmd.biennium2026_27Millions+dps.biennium2026_27Millions).toFixed(1)).toBe("2960.1");
    expect(((tmd.biennium2026_27Millions+dps.biennium2026_27Millions)/BORDER_SECURITY_TOTALS.biennium2026_27Millions*100).toFixed(1)).toBe("88.3");
    for(const claim of ["$3,351.7 million","$1,765.5 million","$1,194.6 million","$2,960.1 million","about 88.3% of that budget authority","not the amount spent","cannot be subtracted","February 28 and August 31","due March 31 and September 30"])expect(text).toContain(claim);
  });

  it("preserves dated historical publication, litigation and broader review", () => {
    expect(guide.updated).toBe("2026-12-24");
    expect(guide.editorNote).toContain("the broader December 3 source review is not advanced");
    expect(text).toContain("September 18, 2026");
    expect(text).toContain("September 25 motion and September 28 order concern withdrawal of counsel, not a merits ruling");
    expect(text).toContain("not a guarantee about the enforceability of any provision today");
    const article=ARTICLES.find(a=>a.slug===slug)!;
    expect(article.date).toBe("June 27, 2026");
    expect(article.publishedAt).toBe("2026-06-27T09:00:00");
  });

  it("enrolls official source documents in the existing 30-day review without date restamping or duplicate schedule",()=>{
    const review=JSON.parse(readFileSync("scripts/authority/indexed-reference-review.json","utf8"));
    expect(review.records).toHaveLength(78);
    const row=review.records.find((r:{path:string})=>r.path===path);
    expect(row.reviewed).toBe("2026-12-03");
    expect(row.reviewDays).toBe(30);
    expect(new Set(row.sources).size).toBe(row.sources.length);
    const evidence=JSON.parse(readFileSync("scripts/authority/indexed-authority-content-evidence.json","utf8")).checks.find((r:{url:string})=>r.url==="https://keeptxred.com"+path);
    for(const url of sources){expect(guide.sources.filter(s=>s.url===url)).toHaveLength(1);expect(row.sources).toContain(url);expect(evidence.requiredLinks).toContain(url);}
    const workflow=readFileSync(".github/workflows/review-indexed-reference.yml","utf8");
    expect(workflow).toContain('cron: "26 14 * * 2"');
    expect(workflow).toContain("gh issue comment 3772");
  });

  it("provides a useful neutral answer and genuine reciprocal contextual destination",()=>{
    expect(guide.faq.find(q=>q.q==="Is the $13.5 billion federal funding total an award to Texas?")?.a).toContain("No. Public Law");
    expect(guide.faq.find(q=>q.q==="Where can I verify border-related state spending?")?.a).toContain("March 31 and September 30");
    expect(text).toContain("](/data/border-security)");
    expect(text).toContain("](/policy/border-security)");
    const tracker=readFileSync("src/data/policy-trackers.ts","utf8");
    expect(tracker).toContain('href: "/news/texas-border-policy-full-guide"');
  });
});
