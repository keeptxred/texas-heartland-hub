import { createFileRoute } from "@tanstack/react-router";
import { getAnyPolicyTracker } from "@/data/policy-trackers-all";
import { isPolicyTrackerIndexable } from "@/lib/policy-tracker-indexability";
import { PolicyTrackerPage, policyTrackerHead } from "@/components/policy-tracker-page";

const tracker = getAnyPolicyTracker("violent-offense-bail")!;

export const Route = createFileRoute("/policy/violent-offense-bail")({
  head: () => {
    const head = policyTrackerHead(tracker);
    const robots = isPolicyTrackerIndexable(tracker)
      ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
      : "noindex,follow";
    return { ...head, meta: head.meta.map((item) => {
      if (item.name === "robots") return { ...item, content: robots };
      if (item.title) return { ...item, title: "Texas Violent-Offense Bail & Detention | Keep TX Red" };
      if (item.property === "og:title" || item.name === "twitter:title") return { ...item, content: "Texas Violent-Offense Bail & Detention | Keep TX Red" };
      if (item.name === "description" || item.property === "og:description" || item.name === "twitter:description") return { ...item, content: "Texas constitutional bail rules: Proposition 3, hearings, evidence standards, public-safety findings, implementing law and court decisions." };
      return item;
    }) };
  },
  component: () => <PolicyTrackerPage tracker={tracker} />,
});
