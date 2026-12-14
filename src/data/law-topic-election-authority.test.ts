import { describe, expect, it } from "vitest";
import { ELECTION_LAW_TOPIC } from "@/data/law-topic-election-authority";

describe("2025–26 Texas election equipment and pollbook safeguards", () => {
  const topic = ELECTION_LAW_TOPIC;

  it("protects the statutory 48th-DAY public voting-system test deadline", () => {
    const text = [...topic.framework, ...topic.keyRules].join(" ");
    expect(text).toContain("Section 129.023(b)");
    expect(text).toContain("48th day before election day");
    expect(text).toContain("Section 129.023(b-3)");
    expect(text).toContain("within 24 hours");
    expect(text).toContain("Section 129.023(c-1)");
    expect(topic.questions.some(({ q, a }) =>
      q.includes("both due 48 hours") &&
      a.includes("48th DAY") &&
      a.includes("48 HOURS")
    )).toBe(true);
  });

  it("separates new pollbook testing 48 hours before voting begins", () => {
    const text = [...topic.framework, ...topic.keyRules].join(" ");
    expect(text).toContain("Section 129.0231");
    expect(text).toContain("48 hours before voting begins");
    expect(text).toContain("voter files");
    expect(text).toContain("ballot styles");
    expect(text).toContain("September 1, 2025");
  });

  it("provides sourced, separately navigable practical reference sections", () => {
    const sections = topic.referenceSections!;
    expect(sections).toHaveLength(9);
    expect(sections.every(section => section.sources.length >= 2 && section.paragraphs.length >= 2)).toBe(true);
    const text = JSON.stringify(sections);
    expect(text).toContain("April 21 (San Jacinto Day)");
    expect(text).toContain("15th day after Election Day");
    expect(text).toContain("61st day after Election Day");
    expect(text).toContain("2026-32");
    expect(text).toContain("§13.143");
  });

  it("documents ID cure, limited ballot, accommodation and recount rules", () => {
    const sections = topic.referenceSections!;
    const text = JSON.stringify(sections);
    expect(text).toContain("six-day correction period");
    expect(text).toContain("county voter registrar");
    expect(text).toContain("A limited ballot is not available on Election Day");
    expect(text).toContain("December 12, 2026 runoff date has passed");
    expect(text).toContain("OCA Greater Houston");
    expect(text).toContain("mostly on standing grounds");
    expect(text).toContain("third business day");
    expect(text).toContain("second day after the local canvass");
    expect(topic.questions.some(({ q }) => q.includes("missing ID"))).toBe(true);
  });

  it("preserves 2026 network limits only for covered voting systems", () => {
    const text = [...topic.framework, ...topic.keyRules].join(" ");
    expect(text).toContain("Section 129.054");
    expect(text).toContain("September 1, 2026");
    expect(text).toContain("external or internal communications networks");
    expect(text).toContain("wireless");
    expect(topic.questions.some(({ q, a }) =>
      q.includes("connect to networks") &&
      a.includes("electronic pollbooks") &&
      a.includes("September 1, 2026")
    )).toBe(true);
    expect(topic.sources.some(({ url }) =>
      url === "https://tcss.legis.texas.gov/resources/EL/htm/EL.129.htm"
    )).toBe(true);
  });

  it("separates SB 2753 enactment from the Texas Register implementation trigger", () => {
    const text = topic.framework.join(" ");
    expect(text).toContain("on or after publication");
    expect(text).toContain("Texas Register");
    expect(topic.focusedUpdate?.date).toBe("2026-12-14");
    expect(topic.updated).toBe("2026-09-06");
    expect(text).toContain("August 1, 2027");
    expect(topic.sources.some(source => source.url.includes("SB02753F.HTM"))).toBe(true);
  });

  it("retains distinct 2026 election-day, early-voting, and mail-ballot deadlines", () => {
    const text = [...topic.framework, ...topic.keyRules].join(" ");
    expect(text).toContain("October 19 through October 30");
    expect(text).toContain("October 23, 2026");
    expect(text).toContain("November 3, 2026");
    expect(text).toContain("November 4");
    expect(topic.updated).toBe("2026-09-06");
  });
});
