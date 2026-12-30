import { createFileRoute } from "@tanstack/react-router";
import { getAnyPolicyTracker } from "@/data/policy-trackers-all";
import { isPolicyTrackerIndexable } from "@/lib/policy-tracker-indexability";
import { PolicyTrackerPage, policyTrackerHead } from "@/components/policy-tracker-page";

const tracker = getAnyPolicyTracker("critical-minerals-rare-earths")!;

export const Route = createFileRoute("/policy/critical-minerals-rare-earths")({
  head: () => {
    const head = policyTrackerHead(tracker);
    const robots = isPolicyTrackerIndexable(tracker)
      ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
      : "noindex,follow";
    return { ...head, meta: head.meta.map((item) => {
      if (item.name === "robots") return { ...item, content: robots };
      if (item.title) return { ...item, title: "Texas Critical Minerals & Rare-Earth Policy | Keep TX Red" };
      if (item.property === "og:title" || item.name === "twitter:title") return { ...item, content: "Texas Critical Minerals & Rare-Earth Policy | Keep TX Red" };
      if (item.name === "description" || item.property === "og:description" || item.name === "twitter:description") return { ...item, content: "Texas critical minerals and rare earths: mining, magnet manufacturing, incentives, permitting, supply chains, jobs and investment." };
      return item;
    }) };
  },
  component: () => <PolicyTrackerPage tracker={tracker} />,
});
