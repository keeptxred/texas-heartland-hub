import { describe, expect, it } from "vitest";
import { issueGuideBySlug } from "@/data/issue-guides";
import { getGovernmentEntity } from "@/lib/texas-government";
import { issueGuideContentLastModified } from "@/lib/issue-guide-indexability";
import { verifiedIssueGuideReviewDate } from "@/lib/issue-guide-review-evidence";
import { texasEconomyHead } from "@/routes/texas-economy";
import { texasBorderSecurityHead } from "@/routes/texas-border-security";
import { texasPoliticsHead } from "@/routes/texas-politics.index";

describe("404-cohort authority repairs", () => {
  it("distinguishes the lieutenant governor's constitutional classification from Senate duties", () => {
    const entity = getGovernmentEntity("lieutenant-governor")!;
    expect(entity.branch).toBe("Executive");
    expect(entity.constitutionalResponsibilities).toContain("Section 16(b)");
    expect(entity.constitutionalSourceLinks?.map(source => source.href)).toContain("https://senate.texas.gov/rules.php");
  });
  it("uses the existing appropriations series and dated court records, not spending assertions", () => {
    const guide = issueGuideBySlug["texas-border-security-operation-lone-star"];
    const body = guide.sections.flatMap(section => section.body).join(" ");
    expect(body).toContain("$6.5717 billion");
    expect(body).toContain("$3.3517 billion");
    expect(body).toContain("No. 24-50149");
    expect(body).toContain("No. 26-50418");
    expect(guide.quickAnswer).toContain("not actual expenditures");
    expect(verifiedIssueGuideReviewDate(guide, new Date("2026-12-09T12:00:00Z"))).toBe("2026-12-09");
    expect(issueGuideContentLastModified(guide)).toBe("2026-12-09");
  });
  it("describes canonical hubs as collections with breadcrumbs and preserves filtered noindex", () => {
    for (const head of [texasEconomyHead(), texasBorderSecurityHead(), texasPoliticsHead()]) {
      const graph = JSON.parse(head.scripts[0].children)["@graph"];
      expect(graph.map((entry: { "@type": string }) => entry["@type"])).toEqual(["CollectionPage", "BreadcrumbList"]);
      expect(graph[0].url).toBe(head.links[0].href);
      expect(graph[1].itemListElement[1].item).toBe(head.links[0].href);
    }
    expect(texasPoliticsHead("elections").scripts).toEqual([]);
  });
});
