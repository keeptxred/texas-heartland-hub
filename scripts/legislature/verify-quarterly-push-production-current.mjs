
import { pathToFileURL } from "node:url";

const REPO = "keeptxred/texas-heartland-hub";
const API = "https://api.github.com/repos/" + REPO;
const CONTEXT = "keeptxred-production-current";

export async function verifyQuarterlyPushReadiness({
  env, request = fetch, wait = (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  report = console.log, checkOnly = false,
}) {
  const { GITHUB_EVENT_NAME, GITHUB_REPOSITORY, GITHUB_REF, GITHUB_SHA, GH_TOKEN } = env;
  if (GITHUB_EVENT_NAME !== "push" || GITHUB_REPOSITORY !== REPO ||
      GITHUB_REF !== "refs/heads/main" || !/^[0-9a-f]{40}$/.test(GITHUB_SHA || "") || !GH_TOKEN) {
    throw new Error("Quarterly push guard requires the exact authenticated main push context");
  }
  const get = async (path) => {
    const response = await request(API + path, {
      headers: {
        authorization: "Bearer " + GH_TOKEN,
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "user-agent": "ktr-quarterly-production-current",
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error("Quarterly push guard cannot verify GitHub (HTTP " + response.status + "); no retries");
    return response.json();
  };
  const stillCurrent = async () => {
    if ((await get("/commits/main")).sha !== GITHUB_SHA)
      throw new Error("Quarterly push SHA is no longer current main; no import");
  };
  for (let attempt = 1, max = checkOnly ? 1 : 20; attempt <= max; attempt++) {
    await stillCurrent();
    const snapshot = await get("/commits/" + GITHUB_SHA + "/status");
    if (snapshot.sha !== GITHUB_SHA || !Array.isArray(snapshot.statuses))
      throw new Error("Quarterly push guard received nonmatching status data");
    const selected = snapshot.statuses.find(item => item?.context === CONTEXT);
    const state = selected?.state;
    if (state === "success") {
      const target = selected.target_url;
      if (typeof target !== "string" ||
          !/^https:\/\/github\.com\/keeptxred\/texas-heartland-hub\/actions\/runs\/[1-9][0-9]*$/.test(target))
        throw new Error("Quarterly push production-current lacks a trusted GitHub deployment run URL; no import");
      await stillCurrent();
      report("Quarterly push approved by protected production-current for exact current SHA: " + target);
      return;
    }
    if (selected && state !== "pending")
      throw new Error("Quarterly push production-current failed or returned an unknown state; no import");
    if (attempt === max) throw new Error("Quarterly push production-current not verified within the allowed wait; no import");
    report("Awaiting protected production-current (" + attempt + " of " + max + ")");
    await wait(60_000);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  verifyQuarterlyPushReadiness({ env:process.env, checkOnly:process.argv.includes("--check-only") })
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
