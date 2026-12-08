import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/page-hero";
import { buildSeo } from "@/lib/seo";
import { getCivicActionLinks } from "@/lib/civic-action-links";

const GET_INVOLVED_TITLE = "Get Involved: Texas Voting & Civic Action";
const GET_INVOLVED_DESCRIPTION =
  "Register to vote, contact your legislators, find your representative, and find your polling place.";

export function getInvolvedHead() {
  return buildSeo({
    title: GET_INVOLVED_TITLE,
    description: GET_INVOLVED_DESCRIPTION,
    path: "/get-involved",
    type: "website",
    imageAlt: "Keep TX Red Texas voting and civic action resources",
  });
}

export const Route = createFileRoute("/get-involved")({
  head: getInvolvedHead,
  component: GetInvolvedPage,
});

const ACTIONS = getCivicActionLinks();

function GetInvolvedPage() {
  return (
    <>
      <PageHero eyebrow="Take Action" title="GET" highlight="INVOLVED" description="The Republican majority in Texas is built by engaged citizens, not consultants. Pick a job and get started today." />
      <div className="mx-auto max-w-6xl px-4 py-14 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ACTIONS.map((a) => (
          <Link key={a.to} to={a.to} className="block border-2 border-foreground/10 bg-card p-6 hover:border-primary transition-colors">
            <h2 className="font-display text-2xl tracking-tight">{a.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{a.desc}</p>
            <span className="mt-4 inline-block text-xs font-bold uppercase tracking-widest text-primary">Go →</span>
          </Link>
        ))}
      </div>
    </>
  );
}