import { createFileRoute, redirect } from "@tanstack/react-router";
import { resolveInternalRedirectDestination } from "@/lib/canonical-internal-redirects";

export const Route = createFileRoute("/voting-locations")({
  beforeLoad: ({ location }) => {
    const destination = resolveInternalRedirectDestination("/voting-locations") ?? "/county-elections";
    throw redirect({ href: destination + (location.searchStr || ""), statusCode: 301 });
  },
});
