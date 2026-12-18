import { createFileRoute, notFound } from "@tanstack/react-router";
import { SearchRecoveryAuthorityPage, searchRecoveryAuthorityHead } from "@/components/search-recovery-authority-page";
import { getSearchRecoveryAuthorityGuide } from "@/lib/search-recovery-authority.functions";

const PRECINCT_VACANCY_GUIDE = "texas-precinct-chairs-county-parties";
const PRECINCT_DATA_OWNERS = ["precinct-chair-article-jsonld", "precinct-chair-faq-jsonld", "precinct-chair-breadcrumb-jsonld"];

export const Route = createFileRoute("/texas-government/reference/$slug")({
  loader: async ({ params }) => {
    const guide = await getSearchRecoveryAuthorityGuide({ data: { slug: params.slug } });
    if (!guide) throw notFound();
    return guide;
  },
  head: ({ loaderData }) => loaderData
    ? (loaderData.slug === PRECINCT_VACANCY_GUIDE
      ? { ...searchRecoveryAuthorityHead(loaderData), scripts: [] }
      : searchRecoveryAuthorityHead(loaderData))
    : { meta: [{ title: "Texas government reference not found | Keep TX Red" }, { name: "robots", content: "noindex,follow" }] },
  component: ReferenceGuide,
});

function ReferenceGuide() {
  const guide = Route.useLoaderData();
  if (guide.slug !== PRECINCT_VACANCY_GUIDE) return <SearchRecoveryAuthorityPage guide={guide} />;
  return <>
    {searchRecoveryAuthorityHead(guide).scripts.map((script, index) => (
      <script key={PRECINCT_DATA_OWNERS[index]} id={PRECINCT_DATA_OWNERS[index]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: script.children }} />
    ))}
    <SearchRecoveryAuthorityPage guide={guide} />
  </>;
}
