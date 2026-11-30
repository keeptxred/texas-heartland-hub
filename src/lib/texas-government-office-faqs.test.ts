import { describe, expect, it } from "vitest";
import { GOVERNMENT_ENTITIES } from "@/lib/texas-government";

const term = (slug: string) => GOVERNMENT_ENTITIES.find(e => e.slug === slug)?.faqs.find(f => f.question === "How long is the term?")?.answer;

describe("government FAQ constitutional accuracy", () => {
  it("distinguishes appointed, elected, judicial and legislative terms", () => {
    expect(term("secretary-of-state")).toContain("governor's term");
    expect(term("comptroller")).toContain("Four years");
    expect(term("land-commissioner")).toContain("Four years");
    expect(term("railroad-commission")).toContain("six-year");
    expect(term("texas-house")).toContain("Two years");
    expect(term("texas-senate")).toContain("four years");
    expect(term("supreme-court")).toContain("Six years");
    expect(term("court-of-criminal-appeals")).toContain("Six years");
    expect(GOVERNMENT_ENTITIES.find(e => e.slug === "texas-house")?.faqs.find(f => f.question.includes("make laws"))?.answer).toMatch(/^Yes/);
  });
});
