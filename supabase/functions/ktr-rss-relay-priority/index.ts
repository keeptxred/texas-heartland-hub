import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const FEEDS = new Set([
  "google-airports-travel",
  "google-dps-wanted",
  "google-higher-education",
  "google-police-fire",
  "google-primary-workforce",
  "google-primary-governor",
  "google-workforce-grants",
  "google-texas-business-longtail",
  "google-texas-campus-longtail",
  "google-texas-community-longtail",
  "google-texas-sports-longtail",
  // Bounded two-site discovery extensions; never accept arbitrary upstream URLs.
  "google-local-giving",
  "google-local-utility",
  "google-local-business-change",
  "google-local-investigations",
  "google-space-launches",
  "google-attraction-changes",
  "google-community-art",
]);

const RELAY_BASE = "https://ftkznprjljkhymknvhye.supabase.co/functions/v1/ktr-rss-relay";
// Return an upstream access denial or rate-limit response unchanged; never retry it.
const TRANSIENT = new Set([408, 425, 500, 502, 503, 504]);
// Complete priority relay operation must fit under the Worker's 29s request
// and existing 30s source budget. Base relay allows 15s upstream per attempt.
const PRIORITY_TOTAL_BUDGET_MS = 26000;
const PRIORITY_ATTEMPT_BUDGET_MS = 18000;
const PRIORITY_RETRY_DELAY_MS = 300;

Deno.serve(async (req: Request) => {
  if (req.method !== "GET") return new Response("Method not allowed", { status: 405, headers: { Allow: "GET" } });
  const key = new URL(req.url).searchParams.get("feed") ?? "";
  if (!FEEDS.has(key)) return new Response("Unknown feed", { status: 404 });

  let lastError = "upstream fetch failed";
  const requestedUrl = `${RELAY_BASE}?feed=${encodeURIComponent(key)}`;
  const deadline = Date.now() + PRIORITY_TOTAL_BUDGET_MS;
  const retryFits = () => deadline - Date.now() >= PRIORITY_RETRY_DELAY_MS + PRIORITY_ATTEMPT_BUDGET_MS;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0 || (attempt > 1 && remainingMs < PRIORITY_ATTEMPT_BUDGET_MS)) break;
    try {
      const upstream = await fetch(requestedUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; KeepTXRedBot/1.2; +https://keeptxred.com)",
          Accept: "application/rss+xml,application/atom+xml,application/xml,text/xml,*/*",
          // Allow source/provider edge caching of successful RSS responses.
        },
        redirect: "follow",
        signal: AbortSignal.timeout(Math.min(PRIORITY_ATTEMPT_BUDGET_MS, remainingMs)),
      });
      // Preserve the actual upstream response if another complete attempt
      // cannot fit, rather than discarding it for a truncated retry.
      if (upstream.ok || attempt === 2 || !TRANSIENT.has(upstream.status) || !retryFits()) {
        const body = await upstream.arrayBuffer();
        return new Response(body, {
          status: upstream.status,
          headers: {
            "Content-Type": upstream.headers.get("content-type") || "application/rss+xml; charset=utf-8",
            "Cache-Control": upstream.ok ? "public, max-age=120, s-maxage=120" : "no-store",
            "X-KTR-RSS-Priority-Source": key,
            "X-KTR-RSS-Priority-Attempts": String(attempt),
            // A base relay-generated error has no upstream marker. Forward
            // only exact non-redirected upstream provenance, never invent it.
            ...(upstream.url === requestedUrl && !upstream.redirected && upstream.headers.get("X-KTR-RSS-Source") === key
              ? { "X-KTR-RSS-Source": key }
              : {}),
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
      lastError = `HTTP ${upstream.status}`;
      upstream.body?.cancel().catch(() => {});
    } catch (error) {
      lastError = error instanceof Error ? error.message : "upstream fetch failed";
      if (attempt === 2) break;
    }
    if (!retryFits()) break;
    await new Promise((resolve) => setTimeout(resolve, PRIORITY_RETRY_DELAY_MS));
  }

  return Response.json({ ok: false, error: lastError }, { status: 502, headers: { "Cache-Control": "no-store" } });
});
