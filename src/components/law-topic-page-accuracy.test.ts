import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { lawTopicHead } from "./law-topic-page";
import { getLawTopic } from "@/data/law-topics";

const topic = fs.readFileSync(new URL("./law-topic-page.tsx", import.meta.url), "utf8");
const hub = fs.readFileSync(new URL("./laws/law-guide-topic-grid.tsx", import.meta.url), "utf8");
const legacyGuide = fs.readFileSync(new URL("./laws/law-guide-ui.tsx", import.meta.url), "utf8");

describe("Texas law template verification-date accuracy and accessible sources", () => {
  it("labels the actual page modification date without implying complete claim review", () => {
    expect(topic).toContain('>Last updated {new Date(`${topic.updated}T12:00:00-05:00`)');
    expect(topic).not.toContain('>Reviewed {new Date(');
    expect(topic).toContain("Recorded guide-level review");
    expect(topic).toContain("Focused update");
    const election = getLawTopic("election-law")!;
    expect(election.updated).toBe("2026-09-06");
    const head = lawTopicHead(election);
    expect(head.meta).toContainEqual({ property: "article:modified_time", content: "2026-12-17" });
    expect(JSON.parse(head.scripts[0].children).dateModified).toBe("2026-12-17");
    const unchanged = getLawTopic("gun-carry") ?? getLawTopic("property-tax-law")!;
    const unchangedHead = lawTopicHead(unchanged);
    expect(unchangedHead.meta).toContainEqual({ property: "article:modified_time", content: `${unchanged.updated}T12:00:00-05:00` });
    expect(JSON.parse(unchangedHead.scripts[0].children).dateModified).toBe(unchanged.updated);
  });
  it("displays the legal-information disclaimer before substantive guidance", () => {
    const notice = topic.indexOf('aria-label="Legal information disclaimer"');
    expect(notice).toBeGreaterThan(topic.indexOf("<h1"));
    expect(notice).toBeLessThan(topic.indexOf('aria-label="On this page"'));
    expect(notice).toBeLessThan(topic.indexOf('id="law-quick-answer"'));
    expect(topic).toContain("Informational only — not legal advice.");
    expect(topic).toContain("seek advice from a qualified attorney when necessary");
    expect(topic).toContain("does not create an attorney-client relationship");
    expect(topic).toContain("<LegalHelpResources />");
  });
  it("keeps law hub authority text links keyboard-focusable and at least 44px tall", () => {
    expect(hub).toContain('className="inline-flex min-h-11 items-center rounded px-2 font-semibold text-foreground underline');
    expect(hub).toContain("focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary");
  });
  it("keeps primary statute links in legacy guide cards focusable with 44px tap targets", () => {
    expect(legacyGuide).toContain('className="inline-flex min-h-11 items-center rounded px-2 py-2 font-semibold text-primary underline');
    expect(legacyGuide).toContain('hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary');
  });
});
