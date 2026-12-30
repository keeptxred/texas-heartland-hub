import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { committeesIndexHead } from "./texas-legislature.committees.index";

const source = readFileSync(new URL("./texas-legislature.committees.index.tsx", import.meta.url), "utf8");

describe("Texas legislative committee index authority", () => {
  it("shares a complete canonical CollectionPage and breadcrumb contract", () => {
    const head = committeesIndexHead();
    expect(head.meta.find((m) => m.title)?.title).toBe("Texas House & Senate Committees | Keep TX Red");
    expect(head.meta.find((m) => m.name === "description")?.content).toContain("official membership and hearing records");
    expect(head.links).toEqual([{ rel: "canonical", href: "https://keeptxred.com/texas-legislature/committees" }]);
    const graph = JSON.parse(head.scripts[0].children)["@graph"];
    expect(graph.map((item: { "@type": string }) => item["@type"])).toEqual(["CollectionPage", "BreadcrumbList"]);
    expect(graph[1].itemListElement.at(-1).item).toBe("https://keeptxred.com/texas-legislature/committees");
  });
  it("gives primary sources and distinguishes procedure and current roster from cached rows", () => {
    for (const marker of [
      "https://capitol.texas.gov/Committees/CommitteesMbrs.aspx?Chamber=H",
      "https://senate.texas.gov/committees.php",
      "https://capitol.texas.gov/",
      "https://capitol.texas.gov/Committees/MeetingsHouse.aspx",
      "A committee referral is not approval",
      "not final chamber passage or enactment",
      "not a certified live roster",
      "No directory records were returned",
      "this does not mean Texas has no committees",
      'to="/texas-government/reference/$slug" params={{ slug: "how-to-read-a-texas-bill" }}',
      'aria-labelledby="committee-directory-heading"',
    ]) expect(source).toContain(marker);
  });
  it("preserves the same sole database read and existing error/record semantics", () => {
    expect(source.match(/db\.from\(/g)).toHaveLength(1);
    expect(source).toContain("db.from('legislative_committees').select('*').order('chamber').order('committee_name'); if (error) throw error; return { committees: data ?? [] };");
    expect(source).toContain("committees.map");
    expect(source).toContain("committee.committee_slug");
  });
});
