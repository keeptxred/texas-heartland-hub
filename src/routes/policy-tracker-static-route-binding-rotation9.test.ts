import { describe, expect, it } from "vitest";
import { getAnyPolicyTracker } from "@/data/policy-trackers-all";
import { isPolicyTrackerIndexable, policyTrackerWordCount } from "@/lib/policy-tracker-indexability";
import { Route as Route0 } from "./policy.consumer-data-privacy";
import { Route as Route1 } from "./policy.critical-minerals-rare-earths";
import { Route as Route2 } from "./policy.data-brokers";
import { Route as Route3 } from "./policy.data-centers-large-loads";
import { Route as Route4 } from "./policy.e-verify-employment";
import { Route as Route5 } from "./policy.election-integrity";
import { Route as Route6 } from "./policy.esg-energy-boycotts";
import { Route as Route7 } from "./policy.faith-based-child-welfare";
import { Route as Route8 } from "./policy.foreign-adversary-property";
import { Route as Route9 } from "./policy.genetic-data-privacy";
import { Route as Route10 } from "./policy.higher-education-dei";
import { Route as Route11 } from "./policy.homeschool-autonomy";
import { Route as Route12 } from "./policy.local-preemption-regulatory-consistency";
import { Route as Route13 } from "./policy.medical-freedom";
import { Route as Route14 } from "./policy.minor-gender-transition-medical-law";
import { Route as Route15 } from "./policy.occupational-licensing-mobility";
import { Route as Route16 } from "./policy.online-age-verification";
import { Route as Route17 } from "./policy.parental-rights";
import { Route as Route18 } from "./policy.public-sector-labor";
import { Route as Route19 } from "./policy.regulatory-reform-treo";

const searchSnippets: Record<string, { title?: string; description?: string }> = {
  "consumer-data-privacy": {
    "description": "Texas Data Privacy and Security Act: consumer rights, controllers and processors, sensitive data, advertising opt-outs and enforcement."
  },
  "critical-minerals-rare-earths": {
    "description": "Texas critical minerals and rare earths: mining, magnet manufacturing, incentives, permitting, supply chains, jobs and investment.",
    "title": "Texas Critical Minerals & Rare-Earth Policy | Keep TX Red"
  },
  "data-brokers": {
    "description": "Texas data-broker registration and privacy: coverage thresholds, consumer notices, security duties, state registry and enforcement."
  },
  "data-centers-large-loads": {
    "description": "Texas data centers and grid demand: SB 6, ERCOT Batch Zero, large-load interconnections, transmission costs, reliability and water concerns.",
    "title": "Texas Data Centers, Large Loads & Grid Policy | Keep TX Red"
  },
  "e-verify-employment": {
    "description": "Texas employment verification: E-Verify, state-agency hiring, federal I-9 rules, employer duties and proposed legislative expansions."
  },
  "election-integrity": {
    "description": "Texas election law: voter eligibility, citizenship, voter ID, registration maintenance, election audits, mail voting and ballot security."
  },
  "esg-energy-boycotts": {
    "description": "Texas ESG and energy-boycott policy: state divestment, public contracts, fiduciary disputes, financial companies and energy industry legislation."
  },
  "faith-based-child-welfare": {
    "description": "Texas Human Resources Code Chapter 45: faith-based child-welfare providers, conscience protections, referrals, contracting and legal limits.",
    "title": "Texas Faith-Based Child Welfare Policy | Keep TX Red"
  },
  "foreign-adversary-property": {
    "description": "Texas foreign-adversary property restrictions: SB 17, designated countries, covered acquisitions, statutory exceptions, enforcement and litigation."
  },
  "genetic-data-privacy": {
    "description": "Texas genetic-testing privacy: DNA consent, deletion and sample destruction, security duties, disclosure restrictions and enforcement.",
    "title": "Texas Genetic Data & DNA Privacy | Keep TX Red"
  },
  "higher-education-dei": {
    "description": "Texas public-university DEI restrictions: governing-board duties, compliance audits, curriculum, faculty governance and litigation."
  },
  "homeschool-autonomy": {
    "description": "Texas homeschool law: attendance exemptions, curriculum, withdrawal, public-school transfers, TEA guidance and home-education proposals."
  },
  "local-preemption-regulatory-consistency": {
    "description": "Texas HB 2127 and local preemption: municipal and county authority, employment and business regulation, litigation and legislative changes.",
    "title": "Texas Local Preemption & HB 2127 | Keep TX Red"
  },
  "medical-freedom": {},
  "minor-gender-transition-medical-law": {
    "description": "Texas SB 14 and specified gender-transition treatment for minors: statutory exceptions, public funding, licensing enforcement and litigation.",
    "title": "Texas Gender-Transition Law for Minors | Keep TX Red"
  },
  "occupational-licensing-mobility": {},
  "online-age-verification": {
    "description": "Texas HB 1181 and Chapter 129B: online pornography age verification, privacy restrictions, Attorney General enforcement and court rulings."
  },
  "parental-rights": {
    "description": "Texas parental rights: constitutional protections, public-school notices and consent, curriculum transparency and education-law implementation."
  },
  "public-sector-labor": {
    "description": "Texas public-employee labor law: collective bargaining, strike restrictions, police and firefighter exceptions, grievances and meet-and-confer.",
    "title": "Texas Public-Sector Labor & Bargaining | Keep TX Red"
  },
  "regulatory-reform-treo": {
    "description": "Texas Regulatory Efficiency Office and SB 14: agency rule reviews, regulatory costs, permits, licensing navigation and rulemaking reform."
  }
};

const cases = [
  ["consumer-data-privacy", Route0],
  ["critical-minerals-rare-earths", Route1],
  ["data-brokers", Route2],
  ["data-centers-large-loads", Route3],
  ["e-verify-employment", Route4],
  ["election-integrity", Route5],
  ["esg-energy-boycotts", Route6],
  ["faith-based-child-welfare", Route7],
  ["foreign-adversary-property", Route8],
  ["genetic-data-privacy", Route9],
  ["higher-education-dei", Route10],
  ["homeschool-autonomy", Route11],
  ["local-preemption-regulatory-consistency", Route12],
  ["medical-freedom", Route13],
  ["minor-gender-transition-medical-law", Route14],
  ["occupational-licensing-mobility", Route15],
  ["online-age-verification", Route16],
  ["parental-rights", Route17],
  ["public-sector-labor", Route18],
  ["regulatory-reform-treo", Route19],
] as const;

describe("exact policy route registry bindings, rotation 9", () => {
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
