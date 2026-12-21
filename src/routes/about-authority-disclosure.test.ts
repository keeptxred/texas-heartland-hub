import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INDEXED_RECOVERY_LASTMOD } from "@/lib/indexed-recovery-lastmod";
import { aboutHead } from "@/routes/about";

const page = readFileSync("src/routes/about.tsx", "utf8");
const standards = readFileSync("src/routes/editorial-standards.tsx", "utf8");
const desks = readFileSync("src/routes/authors.index.tsx", "utf8");
const contact = readFileSync("src/routes/contact.tsx", "utf8");

describe("About publisher transparency and contextual reader guidance", () => {
  it("keeps honest perspective and desk disclosures without inventing people or credentials", () => {
    for (const text of [
      "has a conservative editorial perspective",
      "distinct from the factual record",
      "Desk bylines identify the publication and its subject area",
      "not evidence of an individual author’s credentials, a separate staff member, or a personal review of each article",
      "Automated validation is not represented as human editorial review",
      "not authorized by any candidate",
      "Our work is informational and explanatory",
      "Card payments at checkout are processed through Stripe; do not email payment-card details",
    ]) expect(page).toContain(text);
    expect(page).not.toContain("Card payments are processed securely");
    expect(page).not.toContain("every article is personally reviewed");
    expect(desks).toContain("subject-matter editorial bylines");
    expect(standards).toContain("Passing an automated check does not establish that a claim is true, that an editor personally reviewed it");
  });
  it("routes the reader to the exact existing worked-example anchor, source and contact pathways", () => {
    for (const link of ["/keep-texas-red", "/authors", "/sources", "/editorial-standards#verify-an-effective-date", "/contact", "/shop"]) expect(page).toContain('href="' + link + '"');
    expect(standards).toContain('id="verify-an-effective-date"');
    expect(page).toContain("A signature date and an effective date answer different questions");
    expect(contact).toContain('to="/about"');
  });
  it("retains the exact canonical and AboutPage type with an accurate substantive date and complete description", () => {
    const head = aboutHead();
    expect(head.links).toEqual([{ rel: "canonical", href: "https://keeptxred.com/about" }]);
    const description = head.meta.find(item => "name" in item && item.name === "description")?.content;
    expect(description).toBe("Learn who publishes Keep TX Red, its conservative editorial perspective, source and AI disclosures, corrections process, shop and contact options.");
    expect(description!.length).toBeLessThanOrEqual(160);
    const schema = JSON.parse(head.scripts[0].children);
    expect(schema["@type"]).toBe("AboutPage");
    expect(schema.dateModified).toBe("2026-12-21");
    expect(INDEXED_RECOVERY_LASTMOD["/about"]).toBe(schema.dateModified);
    expect(page).toContain('<time dateTime={ABOUT_MODIFIED}>December 21, 2026</time>');
  });
});
