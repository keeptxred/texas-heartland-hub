import { describe, expect, it } from "vitest";
import { ARTICLE_BODIES } from "@/data/article-bodies";
import { ARTICLES } from "@/data/articles";
import { isStaticArticleIndexable } from "@/lib/static-article-indexability";

const slugs = ["texas-open-meetings-public-info", "texas-water-rights-explained", "school-choice-esa-guide", "texas-grid-ercot-explained"];
describe("November 25 civic and policy authority revisions", () => {
  it.each(slugs)("preserves original indexable article and substantive source-backed review for %s", slug => {
    const body = ARTICLE_BODIES[slug];
    const article = ARTICLES.find(item => item.slug === slug);
    expect(article).toBeDefined();
    expect(isStaticArticleIndexable(article!)).toBe(true);
    expect(body.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(body.updated! >= "2026-11-25").toBe(true);
    expect(body.sources.length).toBeGreaterThanOrEqual(5);
    expect(body.sections.length).toBeGreaterThanOrEqual(6);
    expect(body.faq.length).toBeGreaterThanOrEqual(5);
  });
  it("distinguishes meeting notice, open final action, and public-record production", () => {
    const body = JSON.stringify(ARTICLE_BODIES["texas-open-meetings-public-info"]);
    expect(body).toContain("three business days");
    expect(body).toContain("September 1, 2025");
    expect(body).toContain("§551.102");
    expect(body).toContain("Section 552.221");
    expect(body).toContain("§552.301");
    expect(body).not.toContain("Written notice posted at least 72 hours");
    expect(body).not.toContain("has 10 business days to produce records");
  });
  it("separates the Austin budget proposal estimates from the executed budget", () => {
    const body = ARTICLE_BODIES["texas-open-meetings-public-info"];
    const text = body.sections.find(section => section.heading === "Read the meeting notice before attending")?.paragraphs?.join(" ");
    expect(body.updated).toBe("2026-12-17");
    expect(text).toContain("$" + ((224815 - 207146) / 100).toFixed(2));
    expect(text).toContain("$2,071.46 at the no-new-revenue rate");
    expect(text).toContain("The prior-year $2,074.28 is in a separate column");
    expect(text).toContain("not a personalized bill or evidence of adoption");
    expect(text).toContain("Ordinance No. 20260812-007");
    expect(text).toContain("does not establish exactly when notice was continuously available");
    for (const url of ["https://tcss.legis.texas.gov/resources/GV/htm/GV.551.htm","https://www.austintexas.gov/council/2026/20260716-reg","https://services.austintexas.gov/edims/document.cfm?id=476625","https://www.austintexas.gov/council/2026/20260812-reg"]) {
      expect(body.sources.some(source => source.url === url)).toBe(true);
    }
    expect(JSON.stringify(body)).toContain("not advice about a particular dispute");
  });
  it("qualifies groundwater ownership and exemption", () => {
    const body = JSON.stringify(ARTICLE_BODIES["texas-water-rights-explained"]);
    expect(body).toContain("larger than ten acres");
    expect(body).toContain("25,000 gallons a day");
    expect(body).toContain("does not establish an unconditional right");
    expect(body).toContain("registration");
  });
  it("distinguishes the closed first cycle, announced Year 2 window and award categories", () => {
    const body = JSON.stringify(ARTICLE_BODIES["school-choice-esa-guide"]);
    expect(body).toContain("2026–27 school year are closed");
    expect(body).toContain("December 8, 2026");
    expect(body).toContain("11:59 p.m. Central on March 4, 2027");
    expect(body).toContain("more than 111,000 children served");
    expect(body).toContain("the next state budget will determine program funding");
    expect(body).toContain("A published standard amount is not an appropriation");
    expect(body).toContain("March 4, 2027");
    expect(body).toContain("not first-come, first-served");
    expect(body).not.toContain("has not yet determined the 2027–28 standard private-school award");
    expect(body).toContain("$10,673 as TEA’s standard 2027–28 amount");
    expect(body).toContain("20261203-comptroller-huffines-announces-2027-28-application-window");
    expect(body).not.toContain("not an announced opening date");
    expect(body).toContain("$10,474");
    expect(body).toContain("$2,000");
    expect(body).toContain("$30,000");
    expect(body).toContain("10%");
    expect(body).not.toContain("zoned to underperforming campuses");
    expect(body).toContain("2025 or 2026 federal Form 1040");
    expect(body).toContain("Previously waitlisted students must apply");
    expect(body).toContain("2027 guidelines");
    expect(body).toContain("2027-28-TEFA-Webinar.pdf");
  });
  it("shows a reproducible hypothetical retail comparison rather than a quote", () => {
    const body = ARTICLE_BODIES["texas-grid-ercot-explained"];
    expect(body.updated).toBe("2026-12-17");
    const comparison = body.sections.find(x => x.heading === "Electricity bills versus wholesale prices");
    expect(comparison?.table?.rows).toEqual([["500 kWh", "$75", "$70"], ["1,000 kWh", "$130", "$140"], ["2,000 kWh", "$240", "$280"]]);
    expect(comparison?.paragraphs?.join(" ")).toContain("not current rates, supplier rankings, or a complete bill");
    expect(body.sources.some(s => s.url.endsWith("/25.475.pdf#page=8"))).toBe(true);
  });
  it("distinguishes ERCOT wholesale jurisdiction from reliability and retail bills", () => {
    const body = JSON.stringify(ARTICLE_BODIES["texas-grid-ercot-explained"]);
    expect(body).toContain("sections 203, 205 and 206");
    expect(body).toContain("applicable NERC standards");
    expect(body).toContain("https://www.txenergyfund.texas.gov/");
    expect(body).not.toContain("TEF.aspx");
    expect(body).toContain("200 MWh");
    expect(body).toContain("91,155 MW for July 22, 2026 as provisional");
    expect(body).toContain("https://www.ercot.com/static-assets/data/news/content/a-peak-demand/all-time-records.htm");
    expect(body).not.toContain("Objectively yes");
    expect(body).not.toContain("federal integration would not have prevented");
  });
});
