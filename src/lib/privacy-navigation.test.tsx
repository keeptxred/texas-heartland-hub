import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { PrivacyPage } from "@/routes/privacy";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (definition: unknown) => definition,
  Link: ({ to, className, children }: { to: string; className?: string; children: React.ReactNode }) =>
    React.createElement("a", { href: to, className }, children),
}));
vi.mock("@/lib/seo", () => ({ buildSeo: () => ({ meta: [], links: [] }) }));

const sections = [
  ["privacy-choices", "Your Choices"],
  ["privacy-cookies", "Cookies, Analytics, and Advertising"],
  ["privacy-address-lookup", "Representative Lookup and Browser Storage"],
  ["privacy-google-reviews", "Google Customer Reviews"],
  ["privacy-contact", "Contact"],
] as const;

function validNavigation(html: string) {
  const nav = html.split('aria-label="Privacy policy sections"')[1]?.split("</nav>")[0];
  if (!nav) return false;
  const links = [...nav.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
  if (links.join("|") !== sections.map(([id]) => id).join("|")) return false;
  return sections.every(([id, heading]) => {
    if (html.split('id="' + id + '"').length !== 2) return false;
    const h2 = html.split('<h2 id="' + id + '"')[1]?.split("</h2>")[0];
    return Boolean(h2 && h2.includes('tabindex="-1"') && h2.includes("scroll-mt-32") && h2.includes(">" + heading));
  });
}

describe("Privacy policy topic navigation and contextual lookup link", () => {
  it("renders five distinct native fragment links to focusable headings", () => {
    const html = renderToStaticMarkup(<PrivacyPage />);
    expect(validNavigation(html)).toBe(true);
    expect(validNavigation(html.replace('id="privacy-contact"', 'id="privacy-choices"'))).toBe(false);
    expect(validNavigation(html.replace('href="#privacy-contact"', 'href="#privacy-unknown"'))).toBe(false);
    expect(validNavigation(html.replace('tabindex="-1"', 'tabindex="0"'))).toBe(false);
    const nav = html.split('aria-label="Privacy policy sections"')[1]!.split("</nav>")[0];
    expect(nav.match(/<a /g)).toHaveLength(5);
    expect(nav.match(/focus-visible:outline-foreground/g)).toHaveLength(5);
    expect(nav).not.toContain("tabindex=");
  });

  it("links directly back to the existing privacy-aware lookup without changing policy date or disclosures", () => {
    const html = renderToStaticMarkup(<PrivacyPage />);
    expect(html).toContain('href="/find-representative">representative page</a>');
    expect(html).toContain("Last updated: December 9, 2026");
    expect(html).toContain("U.S. Census Bureau geocoder");
    expect(html).toContain("The lookup does not create a stored address record in our application database.");
    expect(html).toContain("Census services and network infrastructure may retain their own technical records");
    expect(html).toContain("targeted advertising, sale of personal data, or certain profiling");
    expect(html).toContain("request review");
    const lookup = readFileSync("src/routes/find-representative.tsx", "utf8");
    expect(lookup).toContain('id="lookup-privacy"');
    expect(lookup).toContain('to="/privacy"');
    expect(lookup).toContain('href="https://wrm.capitol.texas.gov/"');
  });
});
