import { createFileRoute, notFound } from "@tanstack/react-router";
import { getTexasDataSet } from "@/data/texas-data-catalog";
import { getAccountabilityDataSet } from "@/data/accountability-data-catalog";
import { TexasDataPage } from "@/components/texas-data-page";
import { texasDataHead } from "@/lib/texas-data-head";
import { isDataDetailIndexable } from "@/lib/data-detail-indexability";

export const Route = createFileRoute("/data/$slug")({
  loader: ({ params }) => {
    const dataset = getTexasDataSet(params.slug) ?? getAccountabilityDataSet(params.slug);
    if (!dataset) throw notFound();
    return { dataset };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.dataset) return { meta: [{ name: "robots", content: "noindex,follow" }] };
    const head = texasDataHead(loaderData.dataset);
    const robots = isDataDetailIndexable(loaderData.dataset)
      ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
      : "noindex,follow";
    return {
      ...head,
      ...(loaderData.dataset.slug === "border-security" ? { scripts: [] } : {}),
      meta: head.meta.map((item) => item.name === "robots" ? { ...item, content: robots } : item),
    };
  },
  component: TexasDataRoute,
});

function TexasDataRoute() {
  const { dataset } = Route.useLoaderData();
  if (dataset.slug !== "border-security") return <TexasDataPage dataset={dataset} />;
  const scripts = texasDataHead(dataset).scripts;
  const owners = ["border-spending-article-jsonld","border-spending-source-collection-jsonld","border-spending-dataset-jsonld","border-spending-breadcrumb-jsonld"];
  return <>
    {scripts.map((script, index) => <script key={owners[index]} id={owners[index]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: script.children.replace(/</g, "\\u003c") }} />)}
    <TexasDataPage dataset={dataset} />
  </>;
}
