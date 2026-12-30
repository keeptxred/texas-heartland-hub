import { createFileRoute } from "@tanstack/react-router";
import { getAnyPolicyTracker } from "@/data/policy-trackers-all";
import { isPolicyTrackerIndexable } from "@/lib/policy-tracker-indexability";
import { PolicyTrackerPage, policyTrackerHead } from "@/components/policy-tracker-page";

const tracker = getAnyPolicyTracker("regulatory-reform-treo")!;

export const Route = createFileRoute("/policy/regulatory-reform-treo")({
  head: () => {
    const head = policyTrackerHead(tracker);
    const robots = isPolicyTrackerIndexable(tracker)
      ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
      : "noindex,follow";
    return { ...head, meta: head.meta.map((item) => {
      if (item.name === "robots") return { ...item, content: robots };
      if (item.name === "description" || item.property === "og:description" || item.name === "twitter:description") return { ...item, content: "Texas Regulatory Efficiency Office and SB 14: agency rule reviews, regulatory costs, permits, licensing navigation and rulemaking reform." };
      return item;
    }) };
  },
  component: () => <PolicyTrackerPage tracker={tracker} />,
});
