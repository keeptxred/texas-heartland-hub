import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TEXAS_POLITICAL_GEOGRAPHY_AUTHORITY_PAGES } from "./texas-political-geography-authority";
import { TEXAS_ELECTION_HISTORY } from "./texas-political-history-authority";

const PILLAR_PATH = "/keep-texas-red";
const COMPETITIVENESS_PATH = "/texas-politics/why-texas-is-politically-competitive";

const keepTexasRedSource = readFileSync(
  new URL("../routes/keep-texas-red.tsx", import.meta.url),
  "utf8",
);
const competitivenessSource = readFileSync(
  new URL("../routes/texas-politics.why-texas-is-politically-competitive.tsx", import.meta.url),
  "utf8",
);
const realignmentSource = readFileSync(
  new URL("../routes/texas-politics.how-texas-became-republican.tsx", import.meta.url),
  "utf8",
);

const productionSmoke = readFileSync(
  new URL("../../scripts/authority/verify-political-geography-production.py", import.meta.url),
  "utf8",
);
const verifiedDeployWorkflow = readFileSync(
  new URL("../../.github/workflows/deploy-cloudflare-after-verify.yml", import.meta.url),
  "utf8",
);

describe("Keep Texas Red supporting-content cluster", () => {
  it("keeps every political-geography authority page linked back to the pillar", () => {
    expect(TEXAS_POLITICAL_GEOGRAPHY_AUTHORITY_PAGES).toHaveLength(4);

    for (const page of TEXAS_POLITICAL_GEOGRAPHY_AUTHORITY_PAGES) {
      expect(
        page.relatedLinks.some((link) => link.href === PILLAR_PATH),
        `${page.slug} should link back to ${PILLAR_PATH}`,
      ).toBe(true);
    }
  });

  it("keeps Texas election history linked back to the pillar", () => {
    expect(
      TEXAS_ELECTION_HISTORY.relatedLinks.some((link) => link.href === PILLAR_PATH),
    ).toBe(true);
  });

  it("keeps route-based supporting pages linked back to the pillar", () => {
    expect(realignmentSource).toContain('href="/keep-texas-red"');
    expect(competitivenessSource).toContain('href: "/keep-texas-red"');
  });

  it("keeps the pillar linked to the five guides and the Texas Politics hub", () => {
    for (const href of [
      "/texas-politics/texas-political-geography-history",
      "/texas-politics/texas-election-history",
      "/texas-politics/how-texas-became-republican",
      "/texas-politics/texas-urban-suburban-rural-politics-history",
      COMPETITIVENESS_PATH,
      "/texas-politics",
    ]) {
      expect(keepTexasRedSource).toContain(`href: "${href}"`);
    }
  });

  it("keeps the competitiveness guide on the September 25 publication contract", () => {
    expect(competitivenessSource).toContain('publishedTime: "2026-09-25"');
    expect(competitivenessSource).toContain('modifiedTime: "2026-09-25"');
    expect(competitivenessSource).toContain('datePublished: "2026-09-25"');
    expect(competitivenessSource).toContain('dateModified: "2026-09-25"');
    expect(competitivenessSource).toContain(
      '<time dateTime="2026-09-25">September 25, 2026</time>',
    );
    expect(competitivenessSource).not.toContain("2026-09-24");
    expect(competitivenessSource).not.toContain("September 24, 2026");
  });

  it("keeps the production smoke date contract synchronized with the pillar", () => {
    const published = keepTexasRedSource.match(/datePublished: "([0-9-]+)"/)?.[1];
    const modified = keepTexasRedSource.match(/dateModified: "([0-9-]+)"/)?.[1];
    expect(published).toBeTruthy();
    expect(modified).toBeTruthy();
    expect(productionSmoke).toContain(`PILLAR_PUBLICATION_DATE = "${published}"`);
    expect(productionSmoke).toContain(`PILLAR_MODIFICATION_DATE = "${modified}"`);
    const visible = keepTexasRedSource.match(/<time dateTime="[^"]+">([^<]+)<\/time>/)?.[1];
    expect(visible).toBeTruthy();
    expect(productionSmoke).toContain(`PILLAR_VISIBLE_MODIFICATION_DATE = "${visible}"`);
  });

  it("keeps the full political-geography cluster in the verified deploy path", () => {
    expect(verifiedDeployWorkflow).toContain("Verify Keep Texas Red political-geography cluster");
    expect(verifiedDeployWorkflow).toContain("SITE_URL: ${{ env.PREVIEW_URL }}");
    expect(verifiedDeployWorkflow).toContain(
      "python3 scripts/authority/verify-political-geography-production.py",
    );
  });
});
