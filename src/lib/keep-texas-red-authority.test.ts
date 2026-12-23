import { readFileSync } from "node:fs";
import { describe,expect,it } from "vitest";
const page=readFileSync("src/routes/keep-texas-red.tsx","utf8");
const about=readFileSync("src/routes/about.tsx","utf8");
const registry=JSON.parse(readFileSync("scripts/authority/indexed-reference-review.json","utf8"));
const sitemap=readFileSync("src/routes/sitemap-pages[.]xml.ts","utf8");
const sources=["https://capitol.texas.gov/billlookup/History.aspx?Bill=HB150&LegSess=89R","https://capitol.texas.gov/billlookup/BillStages.aspx?Bill=HB150&LegSess=89R","https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00150F.HTM","https://keeptxred.com/texas-government/reference/how-to-read-a-texas-bill","https://keeptxred.com/about"];
function verify(s:string) {
 const desc=s.match(/const DESC =\s*"([^"]+)";/)?.[1] || "";
 const worked=s.split('<Section id="verify-a-policy-record"')[1]?.split("</Section>")[0]||"";
 return desc.length>=100 && desc.length<=155 && worked.includes("89th regular-session HB 150") &&
 worked.includes("signature on June 2, 2025") &&
 worked.includes("give September 1, 2025 as the effective date") &&
 worked.includes("Section 50(d) set December 31, 2026") &&
 worked.includes("not proof of actual transfer completion") &&
 worked.includes("Section 50(e) required an interagency memorandum of understanding by January 1, 2026") &&
 sources.slice(0,3).every(u=>worked.includes(u.replaceAll("&","&amp;"))) &&
 worked.includes('to="/texas-government/reference/$slug" params={{ slug: "how-to-read-a-texas-bill" }}') &&
 worked.includes('to="/about"') && !worked.includes("Vote for");
}
describe("Keep Texas Red reader record example",()=>{
 it("retains primary-source boundaries",()=>expect(verify(page)).toBe(true));
 it("rejects false dates, missing sources and unsupported universal claims",()=>{
  for(const [from,to] of [
   ["signature on June 2, 2025","signature on June 20, 2025"],
   ["give September 1, 2025 as the effective date","give June 2, 2025 as the effective date"],
   ["Section 50(d) set December 31, 2026","Section 50(d) set September 1, 2025"],
   ["not proof of actual transfer completion","proof of actual transfer completion"],["Section 50(e) required an interagency memorandum of understanding by January 1, 2026","Section 50(e) required an interagency memorandum of understanding by January 1, 2025"],
   [sources[0]!.replaceAll("&","&amp;"),"https://example.com/"],[sources[1]!.replaceAll("&","&amp;"),"https://example.com/"],
   [sources[2]!,"https://example.com/"],['to="/about"','to="/other"'],
   ['to="/texas-government/reference/$slug" params={{ slug: "how-to-read-a-texas-bill" }}','to="/other"']
  ]) { expect(page).toContain(from);expect(verify(page.replace(from,to))).toBe(false); }
 });
 it("keeps visible modification, structured data, and sitemap consistent",()=>{
  expect(page).toContain('modifiedTime: "2026-12-22"');
  expect(page).toContain('dateModified: "2026-12-22"');
  expect(page).toContain('dateTime="2026-12-22">December 22, 2026');
  expect(page).toContain('datePublished: "2026-06-27"');
  expect(sitemap.match(/"\/keep-texas-red": "2026-12-22",/g)).toHaveLength(1);
 });
 it("preserves publisher reciprocity and one original schedule row",()=>{
  expect(about).toContain('href="/keep-texas-red"');
  const rows=registry.records.filter((r:{path:string})=>r.path==="/keep-texas-red");
  expect(rows).toHaveLength(1);
  expect(rows[0].reviewDays).toBe(90);
  expect(rows[0].reviewed).toBe("2026-11-30");
  expect(rows[0].sources).toEqual(expect.arrayContaining(sources));
 });
});
