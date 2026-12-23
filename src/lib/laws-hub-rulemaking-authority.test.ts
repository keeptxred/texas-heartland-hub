import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { getLawTopic } from "@/data/law-topics";
import { isLawTopicIndexable } from "@/lib/law-topic-indexability";

type RecordRow = { path: string; reviewed: string | null; reviewDays: number; group: string; sources: string[] };
function verifyLawsExample(route: string, records: RecordRow[], sitemap: string, companionExists: boolean, companionSource: string) {
  const blocks = [...route.matchAll(/<section aria-labelledby="read-a-texas-rule"[\s\S]*?<\/section>/g)];
  assert.equal(blocks.length,1);
  const block = blocks[0][0];
  const required = [
    "August 21, 2026 Texas Register (51 TexReg 5504 and 5506)",
    "proposed expanding 13 TAC §2.60",
    "repealing §2.61",
    "September 20, 2026 as the earliest possible adoption date, not a date when either change took effect",
    "November 27, 2026 adopted-rules notice",
    "TRD-202604839 and TRD-202604840",
    "adoption filings were submitted November 13, 2026; both list December 3, 2026 as the effective date",
    "adopted without changes to the proposed text",
    "did not repeal the underlying",
    "Government Code §2255.001 requirements for covered state agencies",
    "Government Code §2001.036",
    "20 days after filing with the secretary of state",
    "exceptions for later dates, qualifying emergency timing and certain federal requirements",
    "November 13 to December 3 is 20 days",
    "publication on November 27 was six days before effectiveness",
    "Section 2001.037 makes the filed official text controlling if copies conflict",
    "Do not calculate an effective date from a notice's publication date alone",
    "find the version that applied then",
    "not a full review of every guide in the library or legal advice",
    'dateTime="2026-12-22"',
  ];
  for (const marker of required) assert.ok(block.includes(marker),marker);
  const links = ["https://www.sos.texas.gov/sites/default/files/register/issue-3b0315d4-2026-08-21/html/August212026/Proposed%20Rules/13.CULTURAL%20RESOURCES.html","https://www.sos.texas.gov/sites/default/files/register/issue-4801c81b-2026-11-27/html/November272026/Adopted%20Rules/13.CULTURAL%20RESOURCES.html","https://tcss.legis.texas.gov/resources/GV/htm/GV.2255.htm","https://tcss.legis.texas.gov/resources/GV/htm/GV.2001.htm","https://www.sos.texas.gov/rules-and-meetings","/laws/topic/administrative-rulemaking"];
  assert.deepEqual([...block.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),links);
  const dateDiff = (a: string,b: string)=>(Date.parse(b+"T00:00:00Z")-Date.parse(a+"T00:00:00Z"))/86400000;
  assert.equal(dateDiff("2026-11-13","2026-12-03"),20);
  assert.equal(dateDiff("2026-11-27","2026-12-03"),6);
  assert.ok(route.includes('{ title: "Texas Laws Explained: Rights, Statutes & Updates" }'));
  assert.ok(!route.includes("https://www.sos.texas.gov/texreg/index.shtml"));
  assert.ok(route.includes('href="https://www.sos.texas.gov/rules-and-meetings"'));
  assert.ok(companionExists);
  assert.ok(companionSource.includes('to="/laws"'));
  const row = records.filter(x=>x.path==="/laws");
  assert.equal(row.length,1);
  assert.equal(row[0].reviewDays,90);
  assert.equal(row[0].group,"legal-reference");
  for (const url of links.slice(0,-1)) assert.ok(row[0].sources.includes(url),url);
  assert.ok(row[0].sources.includes("https://keeptxred.com/laws/topic/administrative-rulemaking"));
  assert.equal(new Set(row[0].sources).size,row[0].sources.length);
  assert.equal([...sitemap.matchAll(/^ {2}"\/laws": "([^"]+)",$/gm)].length,1);
  assert.ok(sitemap.includes('  "/laws": "2026-12-22",'));
}

const read = (path: string) => readFileSync(new URL(path, import.meta.url),"utf8");
const route = read("../routes/laws.index.tsx");
const records: RecordRow[] = JSON.parse(read("../../scripts/authority/indexed-reference-review.json")).records;
const sitemap = read("../routes/sitemap-pages[.]xml.ts");
const companionExists = isLawTopicIndexable(getLawTopic("administrative-rulemaking"));
const companionSource = read("../components/law-topic-page.tsx");
const run=(r=route,v=records,s=sitemap,e=companionExists,c=companionSource)=>verifyLawsExample(r,v,s,e,c);

describe("Texas laws hub source-backed rulemaking example",()=>{
  it("distinguishes proposal, filing, publication, effectiveness, current text and retained statute",()=>run());
  it("rejects wrong dates, conflated publication and lost statutory caveats",()=>{
    assert.throws(()=>run(route.replace("December 3, 2026 as the effective date","November 27, 2026 as the effective date")));
    assert.throws(()=>run(route.replace("earliest possible adoption date, not a date when either change took effect","effective date")));
    assert.throws(()=>run(route.replace("did not repeal the underlying","repealed the underlying")));
    assert.throws(()=>run(route.replace("20 days after filing with the secretary of state","20 days after publication")));
    assert.throws(()=>run(route.replace("exceptions for later dates, qualifying emergency timing and certain federal requirements","in all cases")));
  });
  it("rejects wrong direct source, old redirect and inaccessible missing reciprocal route",()=>{
    assert.throws(()=>run(route.replace("https://www.sos.texas.gov/sites/default/files/register/issue-3b0315d4-2026-08-21/html/August212026/Proposed%20Rules/13.CULTURAL%20RESOURCES.html","https://example.org/proposal")));
    assert.throws(()=>run(route+"https://www.sos.texas.gov/texreg/index.shtml"));
    assert.throws(()=>run(route,records,sitemap,false));
    assert.throws(()=>run(route,records,sitemap,true,companionSource.replaceAll('to="/laws"','to="/news"')));
  });
  it("rejects missing source watch, duplicate row and stale sitemap date",()=>{
    assert.throws(()=>run(route,records.map(r=>r.path==="/laws"?{...r,sources:r.sources.filter(u=>u!=="https://www.sos.texas.gov/sites/default/files/register/issue-4801c81b-2026-11-27/html/November272026/Adopted%20Rules/13.CULTURAL%20RESOURCES.html")}:r)));
    assert.throws(()=>run(route,[...records,records.find(r=>r.path==="/laws")!]));
    assert.throws(()=>run(route,records,sitemap.replace('  "/laws": "2026-12-22",','  "/laws": "2026-12-10",')));
  });
});
