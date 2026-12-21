import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Texas lobbying source refresh protected PR publication", () => {
  const workflow = readFileSync(".github/workflows/texas-lobbying-2026-source-check.yml", "utf8");

  it("uses a non-GITHUB_TOKEN credential for changed-source bot PRs", () => {
    expect(workflow).toContain("secrets.KTR_AUTOMATION_PR_TOKEN || github.token");
    expect(workflow).toContain("PR_AUTH_TOKEN: ${{ secrets.KTR_AUTOMATION_PR_TOKEN }}");
    expect(workflow).toContain("Bot PR credential missing");
    expect(workflow).toContain("if git diff --quiet");
    expect(workflow.indexOf("if git diff --quiet")).toBeLessThan(workflow.indexOf('if [[ -z "$PR_AUTH_TOKEN" ]]'));
  });

  it("uses the actual TEC directory download paths across monitor and public panel", () => {
    const monitor = readFileSync("scripts/lobbying/verify-texas-2026-sources.mjs", "utf8");
    const panel = readFileSync("src/components/lobbying-2026-panel.tsx", "utf8");
    for (const source of [monitor, panel]) {
      expect(source).toContain("/data/search/lobby/2026/2026LobbyGroupByClient.pdf");
      expect(source).toContain("/data/search/lobby/2026/2026LobbyGroupByClient.xlsx");
      expect(source).toContain("/data/search/lobby/LobbyExpendituresByCategory.pdf");
      expect(source).not.toContain("/data/data-reports/lobby/");
    }
  });

  it("provides named, keyboard-focusable scrolling regions for each disclosure table", () => {
    const panel = readFileSync("src/components/lobbying-2026-panel.tsx", "utf8");
    const regions = [...panel.matchAll(/<div role="region" aria-label="([^"]+)" tabIndex=\{0\} className="mt-4 overflow-x-auto rounded-xl border focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">/g)];
    expect(regions.map(region => region[1])).toEqual(["Example client–lobbyist registrations, scroll horizontally","2026 client compensation code ranges, scroll horizontally","2026 reported activity spending, scroll horizontally"]);
    expect(panel.match(/<table /g)).toHaveLength(3);
    expect(panel).not.toContain('<div className="mt-4 overflow-x-auto rounded-xl border">');
  });

  it("preserves weekly TEC checking and protected publication without bypassing required verify", () => {
    expect(workflow).toContain('cron: "23 14 * * 1"');
    expect(workflow).toContain("node scripts/lobbying/verify-texas-2026-sources.mjs");
    expect(workflow).toContain("bash scripts/ci/publish-automation-pr.sh texas-lobbying-2026");
    const publisher = readFileSync("scripts/ci/publish-automation-pr.sh", "utf8");
    expect(publisher).toContain("dispatch_and_watch_verify");
    expect(publisher).toContain("gh pr merge");
    expect(publisher).toContain("Unverifiable early automation merge");
    expect(publisher).toContain('git merge-base --is-ancestor "$merged_sha" origin/main');
    expect(publisher.indexOf("Unverifiable early automation merge")).toBeLessThan(publisher.indexOf("git rebase origin/main"));
    expect(workflow).toContain('"scripts/ci/publish-automation-pr.sh"');
  });
});
