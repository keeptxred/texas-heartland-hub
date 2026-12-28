import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { politicalHistoryAuthorityHead } from "@/components/political-history-authority-page";
import { TEXAS_POLITICAL_HISTORY_AUTHORITY_PAGES } from "@/data/texas-political-history-authority";
import { TEXAS_REPUBLIC_GOVERNMENT_AUTHORITY_PAGES } from "@/data/texas-republic-government-authority";
import { buildSeo } from "@/lib/seo";
import { TEXAS_CIVIL_WAR_RECONSTRUCTION_AUTHORITY_PAGES } from "@/data/texas-civil-war-reconstruction-authority";
import { TEXAS_POLITICAL_ERAS_AUTHORITY_PAGES } from "@/data/texas-political-eras-authority";

const histories = [
  [
    "texas-constitutional-history",
    "Texas Constitutional History | Keep TX Red",
    "Explore Texas constitutions from the Republic through 1876, later amendments, the plural executive and the unsuccessful 1974 rewrite."
  ],
  [
    "texas-election-history",
    "Texas Election History | Keep TX Red",
    "Trace Texas election history, including primaries, runoffs, party realignment, early voting and changes in turnout."
  ],
  [
    "voting-rights-history",
    "Texas Voting Rights History | Keep TX Red",
    "Trace Texas suffrage history, poll taxes, white primaries, women's suffrage, court cases, the Voting Rights Act and election administration."
  ],
  [
    "texas-redistricting-history",
    "Texas Redistricting History | Keep TX Red",
    "Explore Texas congressional and legislative redistricting, census cycles, one-person-one-vote, map disputes and Voting Rights Act litigation."
  ],
  [
    "republic-of-texas-government-history",
    "Republic of Texas Government History | Keep TX Red",
    "Explore the Republic of Texas government, its constitution, presidency, Congress, courts and transfer to state government."
  ],
  [
    "presidents-of-republic-of-texas",
    "Presidents of the Republic of Texas | Keep TX Red",
    "Trace the Republic of Texas presidents, their terms, constitutional powers, diplomacy, finance and approaches to annexation."
  ],
  [
    "congress-of-republic-of-texas",
    "Congress of the Republic of Texas | Keep TX Red",
    "Explore the Republic's Senate and House, election rules, annual Congresses, lawmaking, impeachment and presidential relations."
  ],
  ["constitution-of-1836-republic-of-texas","Texas Constitution of 1836 | Keep TX Red","Explore the Republic's 1836 Constitution: presidential powers, Congress, courts, rights, land provisions and its legal legacy."],
  ["republic-of-texas-capitals-government-seats","Republic of Texas Capitals | Keep TX Red","Trace the Republic's seats of government from Columbia and Houston to Austin, Washington-on-the-Brazos and the Archives War."],
  ["republic-of-texas-diplomacy-recognition","Republic of Texas Diplomacy | Keep TX Red","Explore Republic-era recognition, diplomacy with Britain, France and Mexico, trade treaties, peace efforts and annexation."],
  ["texas-annexation-statehood-history","Texas Annexation and Statehood, 1836–46 | Keep TX Red","Trace annexation from the 1836 vote through the 1845 joint resolution, statehood and the February 1846 transfer of government."],
  ["republic-of-texas-debt-finance","Republic of Texas Debt and Finance | Keep TX Red","Explore Republic-era taxes, customs duties, redbacks, public debt, foreign loans and the financial terms of annexation."],
  ["republic-to-state-government-transition","Texas Republic to State, 1845–46 | Keep TX Red","Trace the 1845 convention, new state constitution, federal admission and February 1846 transfer of Texas government offices."],
  ["texas-secession-convention-1861","Texas Secession Convention of 1861 | Keep TX Red","Explore the 1861 secession convention, delegates, ordinance, referendum and conflict with Sam Houston over Confederate allegiance."],
  ["constitution-of-1861-texas","Texas Constitution of 1861 | Keep TX Red","Learn how the 1861 Constitution changed the 1845 charter for Confederate allegiance and how Texas institutions operated."],
  ["texas-government-during-civil-war","Texas Government During the Civil War | Keep TX Red","Explore Civil War-era Texas governors, conscription, frontier defense, public finance and Confederate coordination."],
  ["texas-reconstruction-government","Texas Reconstruction Government | Keep TX Red","Trace provisional rule, the 1866 convention, military administration, the 1869 Constitution and Texas readmission in 1870."],
  ["constitution-of-1866-texas","Texas Constitution of 1866 | Keep TX Red","Explore the 1866 Constitution and the first postwar attempt to restore civil government after Confederate defeat and emancipation."],
  ["constitution-of-1869-texas","Texas Constitution of 1869 | Keep TX Red","Explore Texas's Reconstruction-era constitution, public education, suffrage, state authority and the government of Edmund J. Davis."],
  ["texas-constitutional-convention-1875","Texas Constitutional Convention of 1875 | Keep TX Red","Learn why delegates rejected Reconstruction-era centralization and how they designed the governmental framework in the 1876 Constitution."],
  ["texas-democratic-dominance-1876-1952","Texas Democratic Dominance, 1876–1952 | Keep TX Red","Explore one-party elections, factional contests, suffrage restrictions and the roots of later political realignment in Texas."],
  ["texas-populist-progressive-era","Texas Populist and Progressive Politics | Keep TX Red","Explore the People's Party, railroad regulation, election reforms, prohibition, suffrage and changes in Texas Democratic politics."],
  ["ferguson-era-texas-politics","Texas Ferguson Era Politics | Keep TX Red","Trace the political history of James and Miriam Ferguson, impeachment, patronage and the movement's impact on Texas government."],
  ["texas-white-primary-history","Texas White Primary History | Keep TX Red","Explore the Nixon and Grovey cases, Smith v. Allwright and the legal struggle against racial exclusion from Texas Democratic primaries."],
  ["texas-new-deal-politics","Texas New Deal Politics | Keep TX Red","Explore Roosevelt support, federal programs, conservative Democratic resistance and the roots of postwar Texas political realignment."],
  ["texas-civil-rights-era-politics","Texas Civil Rights Era Politics | Keep TX Red","Explore Smith v. Allwright, the 1964 Civil Rights Act, the 1965 Voting Rights Act and Texas political realignment."]
] as const;
const routeInputs = [
  [
    "issues/texas-policy-handbook.tsx",
    "Texas Policy Handbook | Keep TX Red",
    "Source-first Texas policy guide to government, taxes, energy, border security, schools, public safety, elections, healthcare and local authority."
  ],
  [
    "issues/texas-government-accountability-handbook.tsx",
    "Texas Government Accountability Handbook | Keep TX Red",
    "Trace Texas public records, open meetings, budgets, procurement, campaign finance, audits and evidence timelines."
  ],
  [
    "issues/texas-local-government-handbook.tsx",
    "Texas Local Government Handbook | Keep TX Red",
    "Explore Texas counties, cities, school districts, MUDs, PIDs, ESDs, appraisal districts and other special-purpose governments."
  ],
  [
    "tools/texas-spending-growth-cap.tsx",
    "Texas Spending Growth Calculator | Keep TX Red",
    "Compare Texas spending with a population-plus-inflation benchmark using your entered prior budget, population growth and inflation."
  ],
  [
    "tools/texas-tax-structure-comparison.tsx",
    "Texas Tax Structure Comparison Tool | Keep TX Red",
    "Compare your entered property taxes, sales taxes and fees with a hypothetical income-tax scenario, rather than a statewide average."
  ],
  [
    "tools/texas-rainy-day-fund.tsx",
    "Texas Rainy Day Fund Explorer | Keep TX Red",
    "Test a hypothetical Texas Economic Stabilization Fund withdrawal against the reviewed official-source-backed state-budget projection."
  ],
  [
    "tools/texas-budget-headroom.tsx",
    "Texas Budget Headroom Calculator | Keep TX Red",
    "Model changes in certified Texas GR-related revenue, spending and one-time appropriations against the projected ending balance."
  ]
] as const;
describe("rotation three exact reader metadata", () => {
  for (const [slug, title, description] of histories) it(slug, () => {
    const page = [...TEXAS_POLITICAL_HISTORY_AUTHORITY_PAGES, ...TEXAS_REPUBLIC_GOVERNMENT_AUTHORITY_PAGES, ...TEXAS_CIVIL_WAR_RECONSTRUCTION_AUTHORITY_PAGES, ...TEXAS_POLITICAL_ERAS_AUTHORITY_PAGES].find(p => p.slug === slug)!;
    const head = politicalHistoryAuthorityHead(page);
    expect(head.meta.find(m => m.title)?.title).toBe(title);
    expect(head.meta.find(m => m.name === "description")?.content).toBe(description);
    expect(head.meta.find(m => m.name === "twitter:card")?.content).toBe("summary");
    expect(head.meta.find(m => m.name === "twitter:title")?.content).toBe(title);
    expect(head.meta.find(m => m.name === "twitter:description")?.content).toBe(description);
    expect(head.meta.find(m => m.property === "og:image")).toBeUndefined();
    expect(head.links).toEqual([{ rel: "canonical", href: "https://keeptxred.com/texas-politics/" + slug }]);
    expect(head.meta.find(m => m.name === "robots")?.content).toBe("index, follow, max-image-preview:large");
  });
  it("retains the default card for an unselected template slug", () => {
    const page = { ...TEXAS_REPUBLIC_GOVERNMENT_AUTHORITY_PAGES[0], slug: "unselected-history-control" };
    expect(politicalHistoryAuthorityHead(page).meta.find(m => m.name === "twitter:card")?.content).toBe("summary_large_image");
  });
  it("keeps the political reference canonical and complete metadata", () => {
    const title = "Texas Political Reference: Maps and Policy";
    const description = "Explore Texas political reference guides on redistricting, voter trends, policy, campaign finance and civic institutions.";
    const source = readFileSync(new URL("./texas-political-reference.tsx", import.meta.url), "utf8");
    expect(source).toContain(title);
    expect(source).toContain(description);
    const head = buildSeo({ path: "/texas-political-reference", title, description });
    expect(head.title).toBe(title + " | Keep TX Red");
    expect(head.description).toBe(description);
    expect(head.links).toEqual([{ rel: "canonical", href: "https://keeptxred.com/texas-political-reference" }]);
  });
  for (const [path, title, description] of routeInputs) it(path, () => {
    const source = readFileSync(new URL("./"+path, import.meta.url), "utf8");
    expect(source).toContain('{ title: "'+title+'" }');
    expect(source).toContain('{ name: "description", content: "'+description+'" }');
    expect(source).toContain('{ name: "twitter:card", content: "summary" }');
    expect(source).toContain('{ name: "twitter:title", content: "'+title+'" }');
    expect(source).toContain('{ name: "twitter:description", content: "'+description+'" }');
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeLessThanOrEqual(160);
  });
  it("preserves the district canonical and complete metadata input", () => {
    const title = "Texas Legislative Districts: House & Senate";
    const description = "Find all 150 Texas House and 31 Senate districts, current member records, official maps, legislative references and election history.";
    const source = readFileSync(new URL("./districts.index.tsx", import.meta.url), "utf8");
    expect(source).toContain(title);
    expect(source).toContain(description);
    const head = buildSeo({ path: "/districts", title, description });
    expect(head.title).toBe(title + " | Keep TX Red");
    expect(head.description).toBe(description);
    expect(head.links).toEqual([{ rel: "canonical", href: "https://keeptxred.com/districts" }]);
  });
});
