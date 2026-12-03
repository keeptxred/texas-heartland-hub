import { createFileRoute, redirect } from "@tanstack/react-router";
import { resolveInternalRedirectDestination } from "@/lib/canonical-internal-redirects";

export const Route = createFileRoute("/texas")({
  beforeLoad: ({ location }) => {
    if (location.pathname.replace(/\/+$/, "") === "/texas/no-state-income-tax-2026") {
      const destination = resolveInternalRedirectDestination("/texas/no-state-income-tax-2026") ?? "/news/why-texas-has-no-income-tax";
      throw redirect({ href: destination + (location.searchStr || ""), statusCode: 301 });
    }
    const suffix = location.pathname === "/texas" ? "/texas-living" : location.pathname.replace(/^\/texas/, "");
    throw redirect({ href: `https://texasdefined.com${suffix}${location.searchStr || ""}`, statusCode: 301 });
  },
});
