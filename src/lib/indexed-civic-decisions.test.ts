import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
const checks = [
  ["texas-school-board-powers", "Three different routes for a school complaint", "45-calendar-day", "https://tea.texas.gov/families-students/resolving-concerns-and-complaints"],
  ["texas-governor-powers", "Veto deadlines and special-session limits in practice", "excluding Sundays", "https://tcss.legis.texas.gov/resources/CN/htm/CN.3.htm"],
  ["texas-attorney-general-powers", "Where to take a specific complaint or records dispute", "may be public records", "https://www.texasattorneygeneral.gov/consumer-protection/file-consumer-complaint"],
  ["what-local-governments-control", "Worked example: a road, a water bill and a school tax notice", "potential district boundaries", "https://www.tceq.texas.gov/gis/iwudview.html"],
] as const;
describe("Indexed civic decision guidance", () => {
  it.each(checks)("%s includes distinct procedural guidance and official sources", (slug, heading, marker, source) => {
    const body = ARTICLE_BODIES[slug];
    const verifiedDates = {
      "texas-school-board-powers": "2026-12-17",
      "texas-governor-powers": "2026-12-17",
      "texas-attorney-general-powers": "2026-12-17",
      "what-local-governments-control": "2026-12-17",
    } as const;
    expect(body.updated).toBe(verifiedDates[slug]);
    expect(body.sections.some(section => section.heading === heading)).toBe(true);
    expect(JSON.stringify(body)).toContain(marker);
    expect(body.sources.some(item => item.url === source)).toBe(true);
  });
  it("routes nonemergency road requests by maintenance authority", () => {
    const body = ARTICLE_BODIES["what-local-governments-control"];
    expect(JSON.stringify(body)).toContain("A Houston mailing address is not proof");
    for (const url of ["https://www.txdot.gov/about/contact-us/report-an-issue/roadneedsrepair.html","https://www.houstontx.gov/311/about","https://hcus.harriscountytx.gov/HCUS-Services/Harris-County-311"]) {
      expect(body.sources.some(source => source.url === url)).toBe(true);
    }
  });
});
