import { createFileRoute } from "@tanstack/react-router";

const EXPECTED_REPOSITORY = "keeptxred/texas-heartland-hub";
const EXPECTED_WORKFLOW = ".github/workflows/sync-texas-legislation.yml";
const VERIFIED_MAINTENANCE_WORKFLOWS = new Set([
  ".github/workflows/quarterly-texas-legislation.yml",
  ".github/workflows/recover-texas-bill-subjects.yml",
]);
function permittedLegislativeRun(run: Record<string, any>) {
  // A job's short-lived GITHUB_TOKEN must identify a live run on protected main.
  // Do not authorize pull_request events, other workflows or arbitrary references.
  const event = String(run?.event || "");
  const allowedEvent = run?.path === EXPECTED_WORKFLOW
    ? ["schedule", "workflow_dispatch"].includes(event)
    : VERIFIED_MAINTENANCE_WORKFLOWS.has(String(run?.path || ""))
      && ["schedule", "workflow_dispatch", "push"].includes(event);
  return run?.repository?.full_name === EXPECTED_REPOSITORY
    && run?.head_branch === "main"
    && allowedEvent
    && ["queued", "in_progress"].includes(String(run?.status || ""));
}
const PROXY_PREFIX = "/api/admin/legislation-sync-proxy/rest/v1/";
const ALLOWED_METHODS = new Set(["GET", "POST", "PATCH", "DELETE"]);
const ALLOWED_RPCS = new Set([
  "upsert_bidirectional_authority_relationship",
  "refresh_bill_relationships",
  "refresh_bill_committee_activity_edges",
  "prune_unapproved_bill_article_authority_edges",
]);

function allowedResource(resource: string, method: string) {
  if (!resource || resource.includes("..") || resource.includes("\\")) return false;
  const pathname = resource.split("?", 1)[0];
  const rpc = /^rpc\/([a-z0-9_]+)$/i.exec(pathname);
  if (rpc) return method === "POST" && ALLOWED_RPCS.has(rpc[1]);
  return /^(?:bills|bill_[a-z0-9_]+|legislative_[a-z0-9_]+)$/i.test(pathname);
}

function parseWorkflowCredential(request: Request) {
  const authorization = request.headers.get("authorization") ?? "";
  const bearer = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  const directRunId = request.headers.get("x-github-run-id") ?? "";
  const directRepository = request.headers.get("x-github-repository") ?? "";
  if (bearer && /^\d+$/.test(directRunId) && directRepository === EXPECTED_REPOSITORY) {
    return { token: bearer, runId: directRunId };
  }

  // Backward-compatible fallback for an in-flight older runner while current
  // workflows use explicit identity headers like the proven GSC sync path.
  const separator = bearer.lastIndexOf("::");
  if (separator <= 0) return null;
  const token = bearer.slice(0, separator);
  const runId = bearer.slice(separator + 2);
  if (!token || !/^\d+$/.test(runId)) return null;
  return { token, runId };
}

// Store only bounded conditional-validation proof, never credentials or a
// cache-only authorization. Every request still asks GitHub about the run.
const VERIFIED_RUN_ETAG_TTL_MS = 30_000;
const VERIFIED_RUN_ETAG_MAX = 32;
const verifiedRunEtags = new Map<string,{ etag: string; headSha: string; expiresAt: number }>();

async function verifyGithubRun(request: Request, recoveryRead: boolean) {
  const credential = parseWorkflowCredential(request);
  if (!credential) return false;
  const keyBytes = await crypto.subtle.digest("SHA-256",
    new TextEncoder().encode(credential.runId + "\\0" + credential.token));
  const key = Array.from(new Uint8Array(keyBytes)).map(v=>v.toString(16).padStart(2,"0")).join("");
  const prior = verifiedRunEtags.get(key);
  const stored = prior && prior.expiresAt > Date.now() ? prior : undefined;
  if (prior && !stored) verifiedRunEtags.delete(key);
  const endpoint = `https://api.github.com/repos/${EXPECTED_REPOSITORY}/actions/runs/${credential.runId}`;
  // At most one extra read-only full validation on initial transport failure
  // or an unusable conditional response (not both).
  // Neither a 304 lacking exact proof nor a failed fallback authorizes any DB request.
  const getRun = (etag?: string) => fetch(endpoint, {
    method: "GET", cache: "no-store", redirect: "error",
    signal: AbortSignal.timeout(5000),
    headers: {
      Authorization: `Bearer ${credential.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "KeepTXRed-legislation-sync",
      ...(etag ? { "If-None-Match": etag } : {}),
    },
  });
  let response: Response;
  let transportFallback = false;
  let conditionalFallback = false;
  try {
    response = await getRun(stored?.etag);
  } catch (initialError) {
    // A fetch exception before an HTTP response is not a verified identity.
    // Revoke conditional proof and use one fresh read-only validation, sharing
    // the existing one-extra-read budget. Never retry any database request.
    verifiedRunEtags.delete(key);
    transportFallback = true;
    console.warn("legislation_proxy_github_transport_revalidate");
    try {
      response = await getRun();
    } catch (fallbackError) {
      verifiedRunEtags.delete(key);
      console.warn("legislation_proxy_github_transport_denied");
      recoveryTransportDenied(recoveryRead, initialError, fallbackError);
      return false;
    }
  }
  if (response.status === 304) {
    if (transportFallback) {
      verifiedRunEtags.delete(key);
      console.warn("legislation_proxy_github_transport_denied", {
        reason: "unexpected_unconditional_304",
        rateLimited: response.headers.get("x-ratelimit-remaining") === "0" || response.headers.has("retry-after"),
      });
      return false;
    }
    const current = verifiedRunEtags.get(key);
    const responseEtag = response.headers.get("etag");
    const now = Date.now();
    const reason = !stored ? "no_conditional_sent" :
      !responseEtag ? "missing_response_etag" :
      responseEtag !== stored.etag ? "response_etag_mismatch" :
      !current ? "current_proof_missing" :
      stored.expiresAt <= now || current.expiresAt <= now ? "proof_expired" :
      current.etag !== stored.etag || current.headSha !== stored.headSha ? "concurrent_proof_changed" : null;
    if (reason === null) return true;
    const rateLimited = response.headers.get("x-ratelimit-remaining") === "0" || response.headers.has("retry-after");
    if (!stored || rateLimited) {
      verifiedRunEtags.delete(key);
      console.warn("legislation_proxy_github_conditional_denied", { reason, rateLimited });
      return false;
    }
    // A conditional was actually sent, but its response cannot authenticate it.
    // Discard this proof; validate the same exact run and credential from scratch.
    verifiedRunEtags.delete(key);
    conditionalFallback = true;
    console.warn("legislation_proxy_github_conditional_revalidate", { reason });
    try {
      response = await getRun();
    } catch {
      verifiedRunEtags.delete(key);
      console.warn("legislation_proxy_github_conditional_denied", { reason: "full_validation_transport" });
      return false;
    }
  }
  if (response.status !== 200) {
    verifiedRunEtags.delete(key);
    const rateLimited = response.status === 429 ||
      (response.status === 403 && (response.headers.get("x-ratelimit-remaining") === "0" ||
        response.headers.has("retry-after")));
    console.warn("legislation_proxy_github_verification_denied", {
      githubStatus: response.status, rateLimited, conditionalFallback, transportFallback,
    });
    return false;
  }
  let run: Record<string, any>;
  try { run = await response.json() as Record<string, any>; }
  catch {
    verifiedRunEtags.delete(key);
    console.warn("legislation_proxy_run_identity_denied", { reason: "invalid_run_response", conditionalFallback });
    return false;
  }
  const headSha = String(run?.head_sha || "");
  if (!permittedLegislativeRun(run) ||
      String(run?.id ?? "") !== credential.runId ||
      run?.head_repository?.full_name !== EXPECTED_REPOSITORY ||
      !/^[0-9a-f]{40}$/.test(headSha) ||
      (stored && headSha !== stored.headSha)) {
    verifiedRunEtags.delete(key);
    console.warn("legislation_proxy_run_identity_denied", { reason: "run_identity_mismatch", conditionalFallback });
    return false;
  }
  const etag = response.headers.get("etag");
  if (etag && etag.length <= 256) {
    verifiedRunEtags.delete(key);
    verifiedRunEtags.set(key, { etag, headSha, expiresAt: Date.now() + VERIFIED_RUN_ETAG_TTL_MS });
    while (verifiedRunEtags.size > VERIFIED_RUN_ETAG_MAX) {
      const oldest = verifiedRunEtags.keys().next().value;
      if (oldest !== undefined) verifiedRunEtags.delete(oldest);
    }
  } else verifiedRunEtags.delete(key);
  return true;
}

function databaseHeaders(serviceKey: string, request: Request) {
  const headers: Record<string, string> = {
    apikey: serviceKey,
    "Content-Type": request.headers.get("content-type") || "application/json",
  };
  if (!serviceKey.startsWith("sb_secret_")) headers.Authorization = `Bearer ${serviceKey}`;
  const prefer = request.headers.get("prefer");
  if (prefer) headers.Prefer = prefer;
  return headers;
}

const RECOVERY_READ_CODES = new Set([
  "57014", "53300", "57P01", "57P02", "57P03", "08000", "08001", "08003", "08004", "08006",
  "42501", "40P01", "40001", "55P03", "PGRST000", "PGRST001", "PGRST002", "PGRST003",
]);

function startupRecoveryRead(request: Request) {
  try {
    const url = new URL(request.url), q = url.searchParams;
    return request.method.toUpperCase() === "GET" &&
      url.pathname === PROXY_PREFIX + "legislative_sync_runs" &&
      [...q.keys()].length === 4 &&
      /^eq\.\d+$/.test(q.get("legislature_number") ?? "") &&
      /^eq\.(?:R|\d+)$/.test(q.get("session_code") ?? "") &&
      q.get("order") === "started_at.desc" && q.get("limit") === "25";
  } catch { return false; }
}

function recoveryReadObservation(
  applies: boolean, stage: "github_verification_throw" | "database_fetch_throw" | "database_body_throw" | "database_http",
  status?: number, contentType?: string, body?: string,
) {
  if (!applies) return;
  try {
    let code = "unclassified";
    if (stage === "database_http" && body && body.length <= 4096 &&
        /^application\/(?:json|[^;\s]+\+json)(?:\s*;|\s*$)/i.test(contentType ?? "")) {
      try {
        const candidate = JSON.parse(body)?.code;
        if (typeof candidate === "string" && RECOVERY_READ_CODES.has(candidate)) code = candidate;
      } catch { /* unclassified, never log provider text */ }
    }
    console.warn("legislation_proxy_startup_recovery_failure", { stage, status: status ?? null, code });
  } catch { /* telemetry cannot alter the original response or throw */ }
}

const STARTUP_TRANSPORT_NAMES = new Set([
  "Error", "TypeError", "DOMException", "AbortError", "TimeoutError", "NetworkError", "SecurityError",
]);
const STARTUP_TRANSPORT_CODES = new Set([
  "ETIMEDOUT", "ECONNRESET", "ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN", "EPIPE",
  "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_HEADERS_TIMEOUT", "UND_ERR_SOCKET",
  "ERR_NETWORK", "ERR_TLS_CERT_ALTNAME_INVALID", "ERR_SSL_PROTOCOL_ERROR",
]);

function boundedStartupTransport(error: unknown) {
  try {
    const e = error as { name?: unknown; code?: unknown; cause?: { code?: unknown } } | null;
    const name = typeof e?.name === "string" && STARTUP_TRANSPORT_NAMES.has(e.name) ? e.name : "unclassified";
    const codeCandidate = e?.cause?.code ?? e?.code;
    const code = typeof codeCandidate === "string" && STARTUP_TRANSPORT_CODES.has(codeCandidate)
      ? codeCandidate : "unclassified";
    return { name, code };
  } catch { return { name: "unclassified", code: "unclassified" }; }
}

function recoveryTransportDenied(applies: boolean, initialError: unknown, fallbackError: unknown) {
  if (!applies) return;
  try {
    console.warn("legislation_proxy_startup_recovery_failure", {
      stage: "github_transport_denied", status: 401, code: "unclassified",
      initial: boundedStartupTransport(initialError), fallback: boundedStartupTransport(fallbackError),
    });
  } catch { /* diagnostics cannot change the intended denial */ }
}

async function handle(request: Request) {
  const method = request.method.toUpperCase();
  if (!ALLOWED_METHODS.has(method)) return Response.json({ error: "Method not allowed" }, { status: 405 });
  const recoveryRead = startupRecoveryRead(request);
  let verified: boolean;
  try { verified = await verifyGithubRun(request, recoveryRead); }
  catch (error) {
    recoveryReadObservation(recoveryRead, "github_verification_throw");
    throw error;
  }
  if (!verified) return Response.json({ error: "Unauthorized GitHub Actions run" }, { status: 401 });

  const url = new URL(request.url);
  if (!url.pathname.startsWith(PROXY_PREFIX)) return Response.json({ error: "Invalid proxy path" }, { status: 400 });
  const resourcePath = `${url.pathname.slice(PROXY_PREFIX.length)}${url.search}`;
  if (!allowedResource(resourcePath, method)) return Response.json({ error: "Legislative resource is not allowed" }, { status: 403 });

  const supabaseUrl = String(process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const serviceKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "");
  if (!supabaseUrl || !serviceKey) return Response.json({ error: "Server database credentials are unavailable" }, { status: 503 });

  const body = method === "GET" ? undefined : await request.text();
  let upstream: Response;
  try {
    upstream = await fetch(`${supabaseUrl}/rest/v1/${resourcePath}`, {
      method,
      headers: databaseHeaders(serviceKey, request),
      body,
    });
  } catch (error) {
    recoveryReadObservation(recoveryRead, "database_fetch_throw");
    throw error;
  }
  if (upstream.status === 401) console.warn("legislation_proxy_database_auth_denied");
  let text: string;
  try { text = await upstream.text(); }
  catch (error) {
    recoveryReadObservation(recoveryRead, "database_body_throw", upstream.status);
    throw error;
  }
  if (recoveryRead && upstream.status >= 500)
    recoveryReadObservation(true, "database_http", upstream.status, upstream.headers.get("content-type") ?? undefined, text);
  return new Response(text, {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("content-type") || "application/json" },
  });
}

export const Route = createFileRoute("/api/admin/legislation-sync-proxy/$")({
  server: {
    handlers: {
      GET: ({ request }) => handle(request),
      POST: ({ request }) => handle(request),
      PATCH: ({ request }) => handle(request),
      DELETE: ({ request }) => handle(request),
    },
  },
});
