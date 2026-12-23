import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { TEXAS_CASE_POSITIONS } from "@/data/texas-case-all";
import { TEXAS_CASE_FACTS } from "@/data/texas-case-facts";
import { INDEXED_RECOVERY_LASTMOD } from "@/lib/indexed-recovery-lastmod";

type ReviewRecord = { path: string; reviewDays: number; group: string; reviewed: string | null; sources: string[] };
function assertWorkedExample(route: string, records: ReviewRecord[], lastmod: Readonly<Record<string,string>>, positionSlugs: string[], factSlugs: string[], components: string[]) {
  const sectionMatches = [...route.matchAll(/<section aria-labelledby="check-a-case"[\s\S]*?<\/section>/g)];
  assert.equal(sectionMatches.length, 1);
  const section = sectionMatches[0][0];
  const required = [
    "a policy proposal, not a notice that your tax bill has been canceled",
    "bars state-level property taxes",
    "Local school districts, cities, counties and certain special districts can still impose their own taxes",
    "not evidence that local taxes have been abolished",
    "general $140,000 school residence-homestead exemption, subject to applicable statutory qualifications",
    "in a school district where it applies",
    "no other adjustments",
    "That is a tax base, not a tax bill",
    "Other units can have different exemptions and rates",
    "does not determine anyone's eligibility or amount owed",
    "not individualized tax or legal advice",
    'dateTime="2026-12-22"',
  ];
  for (const phrase of required) assert.ok(section.includes(phrase), phrase);
  const amounts = section.match(/has a \$([\d,]+) appraised value[\s\S]*?subtracting \$([\d,]+) leaves \$([\d,]+) in school taxable value/);
  assert.ok(amounts);
  const [appraisal, deduction, base] = amounts.slice(1).map(s=>Number(s.replaceAll(",", "")));
  assert.equal(appraisal, 250000);
  assert.equal(deduction, 140000);
  assert.equal(appraisal-deduction, base);
  const exactLinks = [
    "/texas-case/eliminate-property-taxes",
    "/texas-case/facts/eliminate-property-taxes",
    "https://tcss.legis.texas.gov/resources/CN/htm/CN.8.htm",
    "https://comptroller.texas.gov/taxes/property-tax/basics.php",
    "https://tcss.legis.texas.gov/resources/TX/htm/TX.11.htm",
    "https://comptroller.texas.gov/taxes/property-tax/exemptions/",
  ];
  assert.deepEqual([...section.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),exactLinks);
  const row = records.filter(record => record.path === "/texas-case");
  assert.equal(row.length,1);
  assert.equal(row[0].reviewDays,90);
  assert.equal(row[0].group,"editorial-disclosure");
  for(const url of exactLinks.slice(2)) assert.ok(row[0].sources.includes(url),url);
  assert.equal(new Set(row[0].sources).size,row[0].sources.length);
  assert.equal(lastmod["/texas-case"],"2026-12-22");
  assert.equal(positionSlugs.length,18);
  assert.equal(new Set(positionSlugs).size,18);
  assert.deepEqual([...positionSlugs].sort(),[...factSlugs].sort());
  assert.ok(positionSlugs.includes("eliminate-property-taxes"));
  assert.ok(route.includes('href={`/texas-case/${position.slug}`}'));
  assert.ok(route.includes('href={`/texas-case/facts/${position.slug}`}'));
  assert.ok(components.every(source => source.includes('href="/texas-case"')));
}

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const route = read("../routes/texas-case.tsx");
const records: ReviewRecord[] = JSON.parse(read("../../scripts/authority/indexed-reference-review.json")).records;
const positions = TEXAS_CASE_POSITIONS.map(p => p.slug);
const facts = TEXAS_CASE_FACTS.map(f => f.slug);
const components = [read("../components/texas-case-position-page.tsx"), read("../components/texas-case-facts-page.tsx")];
const run = (r=route, v=records, m=INDEXED_RECOVERY_LASTMOD, p=positions, f=facts, c=components) =>
  assertWorkedExample(r,v,m,p,f,c);

describe("Texas Case scoped authority evidence", () => {
  it("keeps current law, editorial position, exact official sources and worked arithmetic distinct", () => run());
  it("refuses numerical and taxing-unit scope drift", () => {
    assert.throws(()=>run(route.replace("$110,000 in school taxable value", "$100,000 in school taxable value")));
    assert.throws(()=>run(route.replace("Other units can have different exemptions and rates", "All local units must use this exemption")));
  });
  it("refuses lost legal caveats and wrong source or reciprocal destination", () => {
    assert.throws(()=>run(route.replace("not individualized tax or legal advice", "individualized tax advice")));
    assert.throws(()=>run(route.replace("https://comptroller.texas.gov/taxes/property-tax/exemptions/", "https://example.org/")));
    assert.throws(()=>run(route.replace('href="/texas-case/facts/eliminate-property-taxes"', 'href="/texas-case/eliminate-property-taxes"')));
  });
  it("refuses missing/duplicate refresh coverage, stale lastmod or missing companion/backlink", () => {
    assert.throws(()=>run(route,records.map(r=>r.path==="/texas-case"?{...r,sources:r.sources.slice(0,-1)}:r)));
    assert.throws(()=>run(route,[...records,records.find(r=>r.path==="/texas-case")!]));
    assert.throws(()=>run(route,records,{...INDEXED_RECOVERY_LASTMOD,"/texas-case":"2026-12-14"}));
    assert.throws(()=>run(route,records,INDEXED_RECOVERY_LASTMOD,positions,facts.filter(f=>f!=="eliminate-property-taxes")));
    assert.throws(()=>run(route,records,INDEXED_RECOVERY_LASTMOD,positions,facts,components.map(t=>t.replaceAll('href="/texas-case"','href="/news"'))));
  });
});
