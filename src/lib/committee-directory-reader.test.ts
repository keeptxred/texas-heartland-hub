import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildSeo } from "./seo";
import { isOriginalValueHeld } from "./original-value-holds";
import { committeeDirectory } from "./committee-directory-reader";

const row = (id: string, chamber = "house", slug = "state-affairs", legislature = 89, session = "R", name = "State Affairs") => ({
  id, chamber, committee_name: name, committee_slug: slug, legislature_number: legislature, session_code: session, updated_at: "2026-12-01T00:00:00Z",
});
describe("committee directory canonical safety", () => {
  it("collapses repeated chamber/session records and keeps explicit session count", () => {
    const result = committeeDirectory([row("a"), row("b", "house", "state-affairs", 89, "R"), row("c", "house", "state-affairs", 89, "1"),row("d", "house", "state-affairs", 90)]);
    expect(result.cards).toHaveLength(1);
    expect(result.cards[0].recordCount).toBe(4);
    expect(result.cards[0].sessionCount).toBe(3);
    expect(result.cards[0].newestLegislature).toBe(90);
    expect(result.cards[0].localHref).toBe("/texas-legislature/committees/state-affairs");
  });
  it("never sends two different chambers to one slug-only profile", () => {
    const result = committeeDirectory([row("a"), row("b","senate"),row("c","house","state-affairs",88),row("d","senate","state-affairs",88)]);
    expect(result.cards).toHaveLength(2);
    expect(result.cards.map(c=>c.chamber)).toEqual(["house","senate"]);
    expect(result.cards.map(c=>c.localHref)).toEqual([null,null]);
    expect(result.cards.map(c=>c.officialHref)).toEqual(["https://capitol.texas.gov/Committees/MeetingsHouse.aspx","https://capitol.texas.gov/Committees/MeetingsSenate.aspx"]);
  });
  it("fails closed on incomplete siblings, unknown chambers, differently named groups and invalid slug", () => {
    const invalid = committeeDirectory([row("a"),row("x","unknown"),row("y","house","bad/slug"),row("z","house","state-affairs",89,"")]);
    expect(invalid.excluded).toBe(3);
    expect(invalid.cards).toHaveLength(1);
    expect(invalid.cards[0].localHref).toBe(null);
    const renamed=committeeDirectory([row("a"),row("b","house","state-affairs",90,"R","Different Name")]);
    expect(renamed.cards[0].localHref).toBe(null);
    expect(committeeDirectory([])).toEqual({cards:[],excluded:0});
  });
  it("preserves distinct unrelated chamber identifiers and deterministic output", () => {
    const inputs=[row("a","house","agriculture",89,"R","Agriculture"),row("b","senate","finance",89,"1","Finance"),row("c","joint","example-joint",89,"R","Joint")];
    expect(committeeDirectory(inputs).cards.map(c=>c.localHref)).toEqual(["/texas-legislature/committees/agriculture","/texas-legislature/committees/example-joint","/texas-legislature/committees/finance"]);
    expect(committeeDirectory(inputs)).toEqual(committeeDirectory([...inputs].reverse()));
  });
});

describe("committee main-section source owner", () => {
  it("validates exact eight primary source links and leaves the 78-record indexed registry unchanged", () => {
    const read=(path:string)=>readFileSync(path,"utf8");
    const routes=JSON.parse(read("scripts/authority/main-section-refresh.json")).routes;
    const sourceRecords=JSON.parse(read("scripts/authority/indexed-reference-review.json")).records;
    const code=read("scripts/authority/review-main-sections.mjs");
    const validate=new Function("routes","sourceRecords",code.slice(code.indexOf("const sourceByPath"),code.indexOf('if (process.argv.includes("--validate"))'))+"; return sourceByPath");
    const path="/texas-legislature/committees";
    const found=routes.find((r:{path:string})=>r.path===path);
    expect(found.reviewDays).toBe(30);
    expect(found.sourceReview.reviewed).toBe(null);
    expect(sourceRecords).toHaveLength(78);
    expect(validate(routes,sourceRecords).get(path).sources).toHaveLength(8);
    for(const mutate of [(r:any)=>{delete r.sourceReview},(r:any)=>{r.sourceReview.sources[0]="https://example.org/"},(r:any)=>{r.sourceReview.sources[0]=r.sourceReview.sources[1]},(r:any)=>{r.sourceReview.reviewed="9999-01-01"},(r:any)=>{r.reviewDays=7}]){
      const bad=JSON.parse(JSON.stringify(routes));mutate(bad.find((r:{path:string})=>r.path===path));
      expect(()=>validate(bad,sourceRecords)).toThrow();
    }
  });
});


describe("directory hold keeps metadata and HTTP policy aligned", () => {
  it("uses the exact shared SEO hold instead of inheriting the root index directive", () => {
    const route=readFileSync("src/routes/texas-legislature.committees.index.tsx","utf8");
    expect(route).toContain("head: () => buildSeo({");
    expect(route).toContain("path: '/texas-legislature/committees'");
    const seo=(path:string)=>buildSeo({title:"Committee records",description:"Official source records",path});
    const directory="/texas-legislature/committees";
    expect(isOriginalValueHeld(directory)).toBe(true);
    const held=seo(directory);
    expect(held.meta.filter(m=>m.name==="robots")).toHaveLength(1);
    expect(held.meta.find(m=>m.name==="robots")?.content).toMatch(/^noindex,follow(?:,|$)/);
    expect(held.links).toEqual([{rel:"canonical",href:"https://keeptxred.com"+directory}]);
    for (const path of ["/texas-legislature","/texas-legislature/committees/natural-resources"]) {
      expect(isOriginalValueHeld(path)).toBe(false);
      expect(seo(path).meta.find(m=>m.name==="robots")?.content).toMatch(/^index,follow(?:,|$)/);
    }
  });
});
