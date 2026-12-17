import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { TEXAS_CASE_POSITIONS } from "@/data/texas-case-all";
import { TEXAS_CASE_FACTS } from "@/data/texas-case-facts";

describe("Texas Case reference navigation", () => {
  it("provides one factual companion per editorial slug without duplication", () => {
    const positions = TEXAS_CASE_POSITIONS.map(x => x.slug);
    const facts = TEXAS_CASE_FACTS.map(x => x.slug);
    expect(new Set(positions).size).toBe(positions.length);
    expect(new Set(facts).size).toBe(facts.length);
    expect([...facts].sort()).toEqual([...positions].sort());
  });
  it("uses one root main landmark and identifies factual and editorial destinations", () => {
    const source = readFileSync("src/routes/texas-case.facts.tsx", "utf8");
    expect(source).not.toMatch(/<main\b/);
    expect(source).toContain("{facts.title}</h2>");
    expect(source).toContain("Facts and framework: ");
    expect(source).toContain("Separate editorial: ");
    expect(source).toContain("/texas-case/facts/${facts.slug}");
    expect(source).toContain("/texas-case/${facts.slug}");
    expect(readFileSync("src/routes/__root.tsx", "utf8")).toContain('<main id="main-content"');
  });
});
