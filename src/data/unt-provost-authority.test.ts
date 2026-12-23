import { test } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ARTICLE_BODIES } from "./article-bodies";
const slug = "2026-07-11-unt-appoints-scholar-focused-on-race-and-neoliberalism-as-interim-provost";
const row = ARTICLE_BODIES[slug];
const check = (record: typeof row) => {
  assert.equal(record.updated, "2026-12-22");
  assert.match(record.editorNote ?? "", /Reviewed December 8, 2026/);
  const scholarship = record.sections.find(x => x.heading === "His scholarship and the public debate")?.paragraphs?.join(" ") ?? "";
  assert.match(scholarship, /UNT-hosted curriculum vitae, page 9/);
  assert.match(scholarship, /2020 book Black Collegiate Athletes and the Neoliberal State: Dreaming from Bended Knee/);
  assert.match(scholarship, /do not establish the findings of the book or policies adopted by UNT/);
  assert.ok(!scholarship.includes("bloomsbury.com"));
  assert.equal(record.sources.filter(x=>x.url==="https://class.unt.edu/images/class.unt.edu/files/albert_bimper_cv.pdf").length,1);
  const section = record.sections.find(x => x.heading === "Reading the scheduling reports: what the numbers measure");
  assert.ok(section);
  const p = section.paragraphs?.join(" ") ?? "";
  assert.match(p, /October 16, 2026[\s\S]*66 additional sections[\s\S]*more than 1,100 additional students/);
  assert.match(p, /approximately 5,000 first-year students[\s\S]*more than 17,000 course seats/);
  assert.match(p, /different terms and populations[\s\S]*do not add the figures/);
  assert.match(p, /about 500 sections were temporarily hidden/);
  assert.match(p, /not independent verification[\s\S]*graduation rates improved/);
  assert.match(record.faq.find(x=>x.q.includes("17,000 individual students"))?.a ?? "", /A seat is not a unique student or a measured graduation outcome/);
  for (const url of ["https://vpaa.unt.edu/about/meet-the-provost.html", "https://vpaa.unt.edu/about/communications/eight-weeks-lasting-possibilities.html", "https://vpaa.unt.edu/about/communications/smart-scheduling-a-message-from-the-provost.html"]) {
    assert.equal(record.sources.filter(x=>x.url===url).length, 1);
  }
};
test("preserves distinct institutional measures and dated review scope",()=>check(row));
test("rejects misleading seat, term, outcomes and freshness claims",()=>{
  for (const [a,b] of [
    ["66 additional sections","66 additional students"],
    ["approximately 5,000 first-year students","approximately 17,000 first-year students"],
    ["more than 17,000 course seats","more than 17,000 students"],
    ["different terms and populations","same term and population"],
    ["temporarily hidden","cancelled"],
    ["not independent verification","independent verification"],
    ["Reviewed December 8, 2026","Reviewed December 22, 2026"],
  ]) {
    const value = JSON.parse(JSON.stringify(row).replace(a,b));
    assert.throws(()=>check(value));
  }
});
test("preserves existing 90-day review and enrolls direct UNT sources",()=>{
  const records=JSON.parse(readFileSync("scripts/authority/indexed-reference-review.json","utf8")).records;
  assert.equal(records.length,78);
  const rec=records.find((x: {path:string})=>x.path==="/news/"+slug);
  assert.ok(rec);
  assert.equal(rec.reviewed,"2026-11-30");
  assert.equal(rec.reviewDays,90);
  assert.equal(rec.group,"historical-institutional-news");
  assert.equal(rec.sources.length,9);
  assert.equal(rec.sources.filter((x:string)=>x==="https://class.unt.edu/images/class.unt.edu/files/albert_bimper_cv.pdf").length,1);
  assert.equal(rec.sources.filter((x:string)=>x.includes("bloomsbury.com")).length,0);
  for (const s of ["https://vpaa.unt.edu/about/meet-the-provost.html","https://vpaa.unt.edu/about/communications/eight-weeks-lasting-possibilities.html"]) assert.equal(rec.sources.filter((x:string)=>x===s).length,1);
});
