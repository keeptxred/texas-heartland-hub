import { describe, expect, it } from "vitest";
import { getAnyPolicyTracker } from "@/data/policy-trackers-all";
import { isPolicyTrackerIndexable, policyTrackerWordCount } from "@/lib/policy-tracker-indexability";
import { Route as Route0 } from "./policy.advanced-nuclear-energy";
import { Route as Route1 } from "./policy.agriculture-family-farms";
import { Route as Route2 } from "./policy.ai-governance";
import { Route as Route3 } from "./policy.app-store-parental-controls";
import { Route as Route4 } from "./policy.assisted-suicide";
import { Route as Route5 } from "./policy.biometric-privacy";
import { Route as Route6 } from "./policy.bitcoin-reserve";
import { Route as Route7 } from "./policy.campus-free-speech";
import { Route as Route8 } from "./policy.career-technical-workforce";
import { Route as Route9 } from "./policy.central-bank-digital-currency";
import { Route as Route10 } from "./policy.charter-schools";
import { Route as Route11 } from "./policy.china-investment-restrictions";
import { Route as Route12 } from "./policy.constitutional-tax-protections";
import { Route as Route13 } from "./policy.consumable-hemp-cannabis";

const searchSnippets: Record<string, { title?: string; description?: string }> = {
  "advanced-nuclear-energy": {
    "description": "Texas advanced-nuclear policy: the state energy office, project development, grants, workforce, federal licensing and grid reliability."
  },
  "agriculture-family-farms": {
    "description": "Texas right-to-farm protections, agricultural property appraisal, working farms and ranches, water, land use and eminent domain."
  },
  "ai-governance": {
    "description": "Texas AI governance law: specified disclosures and prohibited uses, Attorney General enforcement, the regulatory sandbox and state oversight."
  },
  "app-store-parental-controls": {
    "title": "Texas App Store Parental Controls | Keep TX Red",
    "description": "Texas app-store accountability law: age verification, parental approval for minors' downloads and purchases, developer duties and litigation."
  },
  "assisted-suicide": {
    "description": "Texas end-of-life law, criminal liability for aiding suicide, advance directives, hospice and palliative care, and related legislation."
  },
  "biometric-privacy": {
    "description": "Texas biometric privacy: identifier consent, commercial capture and disclosure, retention and destruction duties, and Attorney General enforcement."
  },
  "bitcoin-reserve": {
    "description": "Texas Strategic Bitcoin Reserve: Comptroller authority, eligible assets, custody, audits, appropriations and what to watch in implementation."
  },
  "campus-free-speech": {
    "description": "Texas public-university speech law: expressive activity, campus forums, protest and disruption rules, statutory amendments and litigation."
  },
  "career-technical-workforce": {
    "title": "Texas Career & Technical Workforce Policy | Keep TX Red",
    "description": "Texas career and technical education: workforce credentials, dual credit, rural pathways, career readiness, grant coordination and labor demand."
  },
  "central-bank-digital-currency": {},
  "charter-schools": {
    "title": "Texas Charter School Policy & Oversight | Keep TX Red",
    "description": "Texas charter-school authorization, expansion, accountability, funding, governance, virtual campuses and commissioner oversight."
  },
  "china-investment-restrictions": {
    "description": "Texas Government Code Chapter 809A: restricted entities, state pension and Permanent School Fund divestment, exceptions and implementation."
  },
  "constitutional-tax-protections": {
    "description": "Texas constitutional tax policy: individual capital gains, specified securities transactions, death and inheritance taxes, and amendments."
  },
  "consumable-hemp-cannabis": {
    "description": "Texas consumable hemp regulation: cannabinoid rules, licensing, retail restrictions, court orders and the distinction from medical cannabis."
  }
};

const cases = [
  ["advanced-nuclear-energy", Route0],
  ["agriculture-family-farms", Route1],
  ["ai-governance", Route2],
  ["app-store-parental-controls", Route3],
  ["assisted-suicide", Route4],
  ["biometric-privacy", Route5],
  ["bitcoin-reserve", Route6],
  ["campus-free-speech", Route7],
  ["career-technical-workforce", Route8],
  ["central-bank-digital-currency", Route9],
  ["charter-schools", Route10],
  ["china-investment-restrictions", Route11],
  ["constitutional-tax-protections", Route12],
  ["consumable-hemp-cannabis", Route13],
] as const;

describe("exact policy route registry bindings", () => {
  it("uses the same reviewed record as the hub for actual route content, head and schema", () => {
    for (const [slug, route] of cases) {
      const tracker = getAnyPolicyTracker(slug)!;
      expect(isPolicyTrackerIndexable(tracker)).toBe(true);
      expect(policyTrackerWordCount(tracker)).toBeGreaterThanOrEqual(700);
      const options = route.options as any;
      expect(options.component().props.tracker).toBe(tracker);
      const head = options.head({});
      const canonical = "https://keeptxred.com/policy/" + slug;
      expect(head.links).toEqual([{ rel: "canonical", href: canonical }]);
      expect(head.meta.find((item: any) => item.name === "robots")?.content).toBe("index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1");
      const title = head.meta.find((item: any) => item.title)?.title;
      const description = head.meta.find((item: any) => item.name === "description")?.content;
      expect(title.length).toBeLessThanOrEqual(60);
      expect(title).not.toMatch(/\b(?:and|or|with|for|of) \| Keep TX Red$/);
      expect(description.length).toBeLessThanOrEqual(160);
      expect(description).not.toMatch(/…$/);
      if (searchSnippets[slug].title) expect(title).toBe(searchSnippets[slug].title);
      if (searchSnippets[slug].description) expect(description).toBe(searchSnippets[slug].description);
      expect(head.meta.find((item: any) => item.property === "og:title")?.content).toBe(title);
      expect(head.meta.find((item: any) => item.name === "twitter:title")?.content).toBe(title);
      expect(head.meta.find((item: any) => item.property === "og:description")?.content).toBe(description);
      expect(head.meta.find((item: any) => item.name === "twitter:description")?.content).toBe(description);
      const article = JSON.parse(head.scripts[0].children);
      expect(article.headline).toBe(tracker.title);
      expect(article.dateModified).toBe(tracker.updated);
      expect(article.mainEntityOfPage["@id"]).toBe(canonical);
      expect(JSON.parse(head.scripts[1].children).itemListElement.at(-1).item).toBe(canonical);
    }
  });

  it("fails closed if a current reviewed record falls below the unchanged quality gate", () => {
    for (const [slug, route] of cases) {
      const tracker = getAnyPolicyTracker(slug)!;
      const previous = tracker.keyFacts;
      try {
        tracker.keyFacts = [];
        expect(isPolicyTrackerIndexable(tracker)).toBe(false);
        const head = (route.options as any).head({});
        expect(head.meta.find((item: any) => item.name === "robots")?.content).toBe("noindex,follow");
      } finally {
        tracker.keyFacts = previous;
      }
      expect(isPolicyTrackerIndexable(tracker)).toBe(true);
    }
  });
});
