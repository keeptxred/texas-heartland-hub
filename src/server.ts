import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { installDirectAiFetch } from "./lib/direct-ai-fetch";
import { buildVehicleHandoffLocation } from "./lib/vehicle-handoff-redirect";
import { resolveInternalRedirectDestination } from "./lib/canonical-internal-redirects";
import { shopAnalyticsResponse } from "./lib/shop-analytics.server";
import { publisherResponse } from "./lib/publisher/mcp.server";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

type HtmlRewriterElement = {
  getAttribute: (name: string) => string | null;
  setAttribute: (name: string, value: string) => void;
  remove: () => void;
};

type HtmlRewriterConstructor = new () => {
  on: (
    selector: string,
    handlers: { element: (element: HtmlRewriterElement) => void },
  ) => {
    transform: (response: Response) => Response;
  };
};

declare const HTMLRewriter: HtmlRewriterConstructor;

const CANONICAL_HOST = "keeptxred.com";
const WWW_HOST = `www.${CANONICAL_HOST}`;
const DIRECT_WORKER_HOST = "keeptxred-site.freddy-coppola.workers.dev";
const DEPLOYMENT_SMOKE_HEADER = "x-keeptxred-deployment-smoke";
const ADS_TXT = "google.com, pub-1891256141359926, DIRECT, f08c47fec0942fa0\n";
const TEXAS_DEFINED_ORIGIN = "https://texasdefined.com";
const LEGACY_ABOUT_PATH = "/about-keep-texas-red";
const CANONICAL_ABOUT_URL = `https://${CANONICAL_HOST}/about`;
const LEGACY_CONSTITUTIONAL_AMENDMENTS_PATH = "/news/texas-constitutional-amendments-guide";
const CANONICAL_CONSTITUTIONAL_AMENDMENTS_URL = `https://${CANONICAL_HOST}/laws/constitutional-amendments`;
const CITY_MIGRATION_REDIRECTS: Readonly<Record<string, string>> = {
  "/austin": "https://texasdefined.com/article/moving-to-austin-guide",
  "/dallas-fort-worth": "https://texasdefined.com/article/moving-to-dallas-fort-worth-guide",
  "/san-antonio": "https://texasdefined.com/article/moving-to-san-antonio-guide",
  "/el-paso": "https://texasdefined.com/article/moving-to-el-paso-guide",
};

export function canonicalizeDeploymentSmokeRequest(request: Request): Request {
  const url = new URL(request.url);
  const canSmoke = request.method === "GET" || request.method === "HEAD";
  const isDirectDeploymentSmoke =
    canSmoke
    && url.host.toLowerCase() === DIRECT_WORKER_HOST
    && request.headers.get(DEPLOYMENT_SMOKE_HEADER)?.trim().toLowerCase() === "canonical";

  if (!isDirectDeploymentSmoke) return request;

  url.protocol = "https:";
  url.host = CANONICAL_HOST;
  return new Request(url.toString(), {
    method: request.method,
    headers: request.headers,
    redirect: request.redirect,
    signal: request.signal,
  });
}

export function canonicalHostRedirect(request: Request): Response | null {
  const url = new URL(request.url);

  // Google explicitly crawls ads.txt over both HTTP and HTTPS and may begin at
  // either the apex or www host. Keep this machine-readable file out of the
  // normal canonical-host redirect path so every KTR hostname the Worker owns
  // can answer it directly with HTTP 200.
  if (url.pathname === "/ads.txt") return null;

  const isSiteHost = url.hostname === CANONICAL_HOST || url.hostname === WWW_HOST;
  if (!isSiteHost) return null;
  if (url.hostname === CANONICAL_HOST && url.protocol === "https:") return null;

  // These exact dated aliases already have a governed same-origin mapping in
  // the app's URL cleanup. Let that middleware combine path, host, protocol,
  // and tracking normalization in one permanent response instead of emitting
  // a hostname-only 308 followed by a second 301 on the apex.
  const normalizedPath = url.pathname.replace(/\/+$/, "").toLowerCase();
  if ((request.method === "GET" || request.method === "HEAD")
    && /^\/news\/(?:live-)?\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(normalizedPath)) {
    const destination = resolveInternalRedirectDestination(normalizedPath);
    if (destination?.startsWith("/") && !destination.startsWith("//") && destination !== normalizedPath) {
      return null;
    }
  }

  url.protocol = "https:";
  url.hostname = CANONICAL_HOST;
  url.port = "";
  return Response.redirect(url.toString(), 308);
}

export function normalizeCanonicalHref(href: string): string {
  const value = href.trim();
  if (!value) return href;

  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    const isSiteHost = hostname === CANONICAL_HOST || hostname === WWW_HOST;
    const isHttpProtocol = url.protocol === "http:" || url.protocol === "https:";
    if (!isSiteHost || !isHttpProtocol) return href;

    url.protocol = "https:";
    url.hostname = CANONICAL_HOST;
    url.port = "";
    if (url.pathname !== "/" && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.replace(/\/+$/, "");
    }
    return url.toString();
  } catch {
    return href;
  }
}

export function normalizeCanonicalLinksInHtmlText(html: string): string {
  // Remove duplicate normalized canonicals without hiding conflicting URLs.
  const seenCanonicalHrefs = new Set<string>();
  return html.replace(/<link\b[^>]*>/gi, (tag) => {
    const relMatch = tag.match(/\brel\s*=\s*(["'])([^"']*)\1/i);
    const relTokens = relMatch?.[2]?.trim().toLowerCase().split(/\s+/) ?? [];
    if (!relTokens.includes("canonical")) return tag;

    const normalizedTag = tag.replace(/\bhref\s*=\s*(["'])([^"']*)\1/i, (hrefAttribute, quote: string, href: string) => {
      const normalized = normalizeCanonicalHref(href);
      return normalized === href ? hrefAttribute : `href=${quote}${normalized}${quote}`;
    });
    const match = normalizedTag.match(/\bhref\s*=\s*(["'])([^"']*)\1/i);
    const href = match?.[2];
    if (href && seenCanonicalHrefs.has(href)) return "";
    if (href) seenCanonicalHrefs.add(href);
    return normalizedTag;
  });
}

function cloudflareHtmlRewriter(): HtmlRewriterConstructor | undefined {
  // Cloudflare documents HTMLRewriter as a runtime global (`new HTMLRewriter()`),
  // not as an optional property lookup on globalThis. `typeof` keeps non-Worker
  // runtimes safe while ensuring the production binding is actually exercised.
  return typeof HTMLRewriter === "function" ? HTMLRewriter : undefined;
}

function responseWithHtml(response: Response, html: string): Response {
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function normalizeCanonicalLinksInHtml(response: Response): Promise<Response> {
  if (response.status < 200 || response.status >= 300 || !response.body) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("text/html")) return response;

  const Rewriter = cloudflareHtmlRewriter();
  if (Rewriter) {
    const seenCanonicalHrefs = new Set<string>();
    return new Rewriter()
      .on('link[rel~="canonical"]', {
        element(element) {
          const href = element.getAttribute("href");
          if (!href) return;
          const normalized = normalizeCanonicalHref(href);
          if (seenCanonicalHrefs.has(normalized)) {
            element.remove();
            return;
          }
          seenCanonicalHrefs.add(normalized);
          if (normalized !== href) element.setAttribute("href", normalized);
        },
      })
      .transform(response);
  }

  // Deterministic fallback for runtimes that do not provide Cloudflare's
  // HTMLRewriter. This is also what makes the exact response-body contract
  // testable in Vitest instead of relying on source-string assertions alone.
  const html = await response.text();
  return responseWithHtml(response, normalizeCanonicalLinksInHtmlText(html));
}

export function adsTxtResponse(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.pathname !== "/ads.txt") return null;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD" },
    });
  }

  return new Response(request.method === "HEAD" ? null : ADS_TXT, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=300, s-maxage=300",
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function legacyAboutRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.pathname !== LEGACY_ABOUT_PATH) return null;

  const destination = new URL(CANONICAL_ABOUT_URL);
  destination.search = url.search;
  return Response.redirect(destination.toString(), 301);
}

export function constitutionalAmendmentsLegacyRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.pathname !== LEGACY_CONSTITUTIONAL_AMENDMENTS_PATH) return null;

  const destination = new URL(CANONICAL_CONSTITUTIONAL_AMENDMENTS_URL);
  destination.search = url.search;
  return Response.redirect(destination.toString(), 301);
}

export function vehicleAuthorityHandoffRedirect(request: Request): Response | null {
  const location = buildVehicleHandoffLocation(request.url);
  if (!location) return null;

  return new Response(null, {
    status: 301,
    headers: {
      location,
      "cache-control": "public, max-age=86400",
    },
  });
}

export function cityMigrationRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  const target = CITY_MIGRATION_REDIRECTS[url.pathname];
  if (!target) return null;

  const destination = new URL(target);
  destination.search = url.search;
  return Response.redirect(destination.toString(), 301);
}

export function exploreMigrationRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.pathname !== "/explore" && !url.pathname.startsWith("/explore/")) return null;

  const destination = new URL(TEXAS_DEFINED_ORIGIN);
  destination.pathname = url.pathname;
  destination.search = url.search;
  return Response.redirect(destination.toString(), 301);
}

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (module) => (module.default ?? module) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('\"unhandled\":true') || !body.includes('\"message\":\"HTTPError\"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const appRequest = canonicalizeDeploymentSmokeRequest(request);

    // Retired ownership routes must hand off before KTR host/path/query cleanup.
    // This keeps the redirect one-hop and preserves tracking plus ordinary query state.
    const vehicleRedirect = vehicleAuthorityHandoffRedirect(appRequest);
    if (vehicleRedirect) return vehicleRedirect;

    const canonicalRedirect = canonicalHostRedirect(appRequest);
    if (canonicalRedirect) return canonicalRedirect;

    const publisher = await publisherResponse(appRequest, env);
    if (publisher) return publisher;

    const shopAnalytics = await shopAnalyticsResponse(appRequest, env);
    if (shopAnalytics) return shopAnalytics;

    const adsTxt = adsTxtResponse(appRequest);
    if (adsTxt) return adsTxt;

    const aboutRedirect = legacyAboutRedirect(appRequest);
    if (aboutRedirect) return aboutRedirect;

    const constitutionalRedirect = constitutionalAmendmentsLegacyRedirect(appRequest);
    if (constitutionalRedirect) return constitutionalRedirect;

    const cityRedirect = cityMigrationRedirect(appRequest);
    if (cityRedirect) return cityRedirect;

    const exploreRedirect = exploreMigrationRedirect(appRequest);
    if (exploreRedirect) return exploreRedirect;

    try {
      installDirectAiFetch();
      const handler = await getServerEntry();
      const response = await handler.fetch(appRequest, env, ctx);
      const normalizedResponse = await normalizeCatastrophicSsrResponse(response);
      return await normalizeCanonicalLinksInHtml(normalizedResponse);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
