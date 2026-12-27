import { createFileRoute } from "@tanstack/react-router";
import { verifyGitHubActionsOidc } from "@/lib/github-actions-oidc";

const REPOSITORY = "keeptxred/texas-heartland-hub";
const AUDIENCE = "keeptxred-source-readonly-v1";
const WORKFLOWS = [
  ".github/workflows/deploy-cloudflare-after-verify.yml",
  ".github/workflows/live-newsroom-smoke.yml",
] as const;

export async function signedInspectFeedSources(request: Request) {
  const token = /^Bearer ([^\s]+)$/.exec(request.headers.get("authorization") ?? "")?.[1];
  const workflow = request.headers.get("x-ktr-release-source-workflow");
  const sha = request.headers.get("x-ktr-release-source-sha");
  const run = request.headers.get("x-ktr-release-source-run");
  if (!token) return Response.json({ ok: false, error: "Protected source inspection identity required" }, { status: 401 });
  if (!workflow || !WORKFLOWS.includes(workflow as typeof WORKFLOWS[number]) ||
    !sha || !/^[0-9a-f]{40}$/.test(sha) || !run || !/^[1-9][0-9]*$/.test(run)) {
    return Response.json({ ok: false, error: "Protected source inspection identity invalid" }, { status: 403 });
  }
  try {
    const claims = await verifyGitHubActionsOidc({ token, audience: AUDIENCE, repository: REPOSITORY, workflowPath: workflow, allowedEventNames: ["workflow_run"] });
    if (claims.sha !== sha || claims.run_id !== run || String(claims.run_attempt) !== "1") throw new Error("stale source inspection identity");
  } catch {
    return Response.json({ ok: false, error: "Protected source inspection identity refused" }, { status: 403 });
  }
  try {
    const { inspectFeedSources } = await import("./ingest-feeds");
    return await inspectFeedSources();
  } catch {
    return Response.json({ ok: false, error: "Complete read-only source inspection failed" }, { status: 503 });
  }
}

export const Route = createFileRoute("/api/public/hooks/inspect-feed-sources")({
  server: { handlers: { POST: ({ request }) => signedInspectFeedSources(request) } },
});
