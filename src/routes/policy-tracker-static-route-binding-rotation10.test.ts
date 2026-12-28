import { describe, expect, it } from "vitest";
import { getAnyPolicyTracker } from "@/data/policy-trackers-all";
import { isPolicyTrackerIndexable, policyTrackerWordCount } from "@/lib/policy-tracker-indexability";
import { Route as Route0 } from "./policy.religious-liberty";
import { Route as Route1 } from "./policy.right-to-work";
import { Route as Route2 } from "./policy.school-library-materials";
import { Route as Route3 } from "./policy.school-safety-security";
import { Route as Route4 } from "./policy.scope-act-online-minors";
import { Route as Route5 } from "./policy.semiconductor-manufacturing";
import { Route as Route6 } from "./policy.state-federal-power";
import { Route as Route7 } from "./policy.tanf-work-participation";
import { Route as Route8 } from "./policy.texas-cyber-command";
import { Route as Route9 } from "./policy.violent-offense-bail";
import { Route as Route10 } from "./policy.womens-sports";

const searchSnippets: Record<string, { title?: string; description?: string }> = {
  "religious-liberty": {
    "description": "Texas religious liberty law: constitutional and statutory protections for worship, conscience, government burdens, schools and employment."
  },
  "right-to-work": {
    "description": "Texas right-to-work law: union membership, public-sector bargaining, employment freedom, labor legislation and worker and employer rights."
  },
  "school-library-materials": {
    "description": "Texas school-library rules: SB 13, acquisition, parental access, material challenges, advisory councils, board approval and TEA guidance.",
    "title": "Texas School Libraries & Parental Review | Keep TX Red"
  },
  "school-safety-security": {
    "description": "Texas school safety: campus security requirements, resource officers, emergency plans, exceptions, oversight, grants and audits."
  },
  "scope-act-online-minors": {
    "description": "Texas SCOPE Act: online service duties for minors, parental controls, content and advertising provisions, enforcement and litigation."
  },
  "semiconductor-manufacturing": {
    "description": "Texas CHIPS Act: semiconductor incentives, grants, manufacturing investment, workforce development, research and domestic supply chains.",
    "title": "Texas Semiconductor Manufacturing & CHIPS | Keep TX Red"
  },
  "state-federal-power": {
    "description": "Texas state and federal power: state sovereignty, federal preemption, constitutional limits and disputes over government authority."
  },
  "tanf-work-participation": {
    "description": "Texas TANF work participation and Choices: employment plans, education, training, good-cause rules, support services and time limits."
  },
  "texas-cyber-command": {
    "description": "Texas Cyber Command: incident response, cybersecurity standards and training, digital forensics, threat intelligence and agency coordination."
  },
  "violent-offense-bail": {
    "description": "Texas constitutional bail rules: Proposition 3, hearings, evidence standards, public-safety findings, implementing law and court decisions.",
    "title": "Texas Violent-Offense Bail & Detention | Keep TX Red"
  },
  "womens-sports": {
    "description": "Texas law governing sex-based athletic competition in schools and public colleges, implementation rules, litigation and legislation."
  }
};

const cases = [
  ["religious-liberty", Route0],
  ["right-to-work", Route1],
  ["school-library-materials", Route2],
  ["school-safety-security", Route3],
  ["scope-act-online-minors", Route4],
  ["semiconductor-manufacturing", Route5],
  ["state-federal-power", Route6],
  ["tanf-work-participation", Route7],
  ["texas-cyber-command", Route8],
  ["violent-offense-bail", Route9],
  ["womens-sports", Route10],
] as const;

describe("exact policy route registry bindings, rotation 10", () => {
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
