import { createFileRoute, notFound } from "@tanstack/react-router";
import { SearchRecoveryAuthorityPage, searchRecoveryAuthorityHead } from "@/components/search-recovery-authority-page";
import { getSearchRecoveryAuthorityGuide } from "@/lib/search-recovery-authority.functions";

const BODY_SCHEMA_PREFIX: Record<string, string> = {
  "texas-precinct-chairs-county-parties": "precinct-chair",
  "texas-lobbying-2026": "lobbying-disclosure",
  "texas-campaign-finance-2026": "campaign-finance-disclosure",
};
const DATA_SCHEMA_SUFFIXES = ["article", "faq", "breadcrumb"];

export const Route = createFileRoute("/texas-government/reference/$slug")({
  loader: async ({ params }) => {
    const guide = await getSearchRecoveryAuthorityGuide({ data: { slug: params.slug } });
    if (!guide) throw notFound();
    return guide;
  },
  head: ({ loaderData }) => loaderData
    ? (Object.hasOwn(BODY_SCHEMA_PREFIX, loaderData.slug)
      ? { ...searchRecoveryAuthorityHead(loaderData), scripts: [] }
      : searchRecoveryAuthorityHead(loaderData))
    : { meta: [{ title: "Texas government reference not found | Keep TX Red" }, { name: "robots", content: "noindex,follow" }] },
  component: ReferenceGuide,
});

function ReferenceGuide() {
  const guide = Route.useLoaderData();
  if (!Object.hasOwn(BODY_SCHEMA_PREFIX, guide.slug)) return <SearchRecoveryAuthorityPage guide={guide} />;
  const owner = BODY_SCHEMA_PREFIX[guide.slug];
  return <>
    {searchRecoveryAuthorityHead(guide).scripts.map((script, index) => (
      <script key={`${owner}-${DATA_SCHEMA_SUFFIXES[index]}-jsonld`} id={`${owner}-${DATA_SCHEMA_SUFFIXES[index]}-jsonld`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: script.children }} />
    ))}
    <SearchRecoveryAuthorityPage guide={guide} />
  </>;
}
