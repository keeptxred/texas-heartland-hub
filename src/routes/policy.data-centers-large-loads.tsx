import { createFileRoute } from "@tanstack/react-router";
import { getAnyPolicyTracker } from "@/data/policy-trackers-all";
import { isPolicyTrackerIndexable } from "@/lib/policy-tracker-indexability";
import { PolicyTrackerPage, policyTrackerHead } from "@/components/policy-tracker-page";

const tracker = getAnyPolicyTracker("data-centers-large-loads")!;

export const Route = createFileRoute("/policy/data-centers-large-loads")({
  head: () => {
    const head = policyTrackerHead(tracker);
    const robots = isPolicyTrackerIndexable(tracker)
      ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
      : "noindex,follow";
    return { ...head, meta: head.meta.map((item) => {
      if (item.name === "robots") return { ...item, content: robots };
      if (item.title) return { ...item, title: "Texas Data Centers, Large Loads & Grid Policy | Keep TX Red" };
      if (item.property === "og:title" || item.name === "twitter:title") return { ...item, content: "Texas Data Centers, Large Loads & Grid Policy | Keep TX Red" };
      if (item.name === "description" || item.property === "og:description" || item.name === "twitter:description") return { ...item, content: "Texas data centers and grid demand: SB 6, ERCOT Batch Zero, large-load interconnections, transmission costs, reliability and water concerns." };
      return item;
    }) };
  },
  component: () => <PolicyTrackerPage tracker={tracker} />,
});
