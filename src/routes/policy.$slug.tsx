import { createFileRoute, notFound } from "@tanstack/react-router";
import { getAnyPolicyTracker } from "@/data/policy-trackers-all";
import { PolicyTrackerPage, policyTrackerHead } from "@/components/policy-tracker-page";
import { isPolicyTrackerIndexable } from "@/lib/policy-tracker-indexability";

export const Route = createFileRoute("/policy/$slug")({
  loader: ({ params }) => {
    const tracker = getAnyPolicyTracker(params.slug);
    if (!tracker) throw notFound();
    return { tracker };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.tracker) return { meta: [{ name: "robots", content: "noindex,follow" }] };
    const head = policyTrackerHead(loaderData.tracker);
    const robots = isPolicyTrackerIndexable(loaderData.tracker)
      ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
      : "noindex,follow";
    return {
      ...head,
      ...(loaderData.tracker.slug === "border-security" ? { scripts: [] } : {}),
      meta: head.meta.map((item) => item.name === "robots" ? { ...item, content: robots } : item),
    };
  },
  component: PolicyTrackerRoute,
});

function PolicyTrackerRoute() {
  const { tracker } = Route.useLoaderData();
  if (tracker.slug !== "border-security") return <PolicyTrackerPage tracker={tracker} />;
  const scripts = policyTrackerHead(tracker).scripts;
  const owners = ["border-policy-article-jsonld","border-policy-breadcrumb-jsonld"];
  return <>
    {scripts.map((script, index) => <script key={owners[index]} id={owners[index]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: script.children.replace(/</g, "\\u003c") }} />)}
    <PolicyTrackerPage tracker={tracker} />
  </>;
}
