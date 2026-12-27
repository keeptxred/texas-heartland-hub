import type { TexasDataSet } from "@/data/texas-data-catalog";
import { BORDER_SECURITY_CSV_PATH, BORDER_SECURITY_DATA_REVIEWED_AT, BORDER_SECURITY_GAA_2024_25_URL, BORDER_SECURITY_GAA_2026_27_URL } from "@/data/border-security-spending";
import { buildSeo, SITE_URL } from "@/lib/seo";
import { dataReferenceSourceCollectionJsonLd } from "@/lib/data-reference-structured-data";

export function texasDataHead(dataset: TexasDataSet) {
  const path = `/data/${dataset.slug}`;
  const url = `${SITE_URL}${path}`;
  const published = dataset.slug === "border-security" ? "2026-09-06" : (dataset.published ?? dataset.updated);
  const seo = buildSeo({ title: dataset.slug === "border-security" ? "Texas Border Security Spending Tracker" : dataset.title, description: dataset.slug === "crime-public-safety" ? "Texas public-safety data: reported crime, offense rates, clearances, felony court activity, corrections populations and comparison limits." : dataset.dek, path, type: "article", publishedTime: `${published}T12:00:00-05:00`, modifiedTime: `${dataset.updated}T12:00:00-05:00`, section: "Texas Data Center", author: "Keep TX Red Data Desk" });
  return { meta: seo.meta, links: seo.links, scripts: [
    { type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "Article", "@id": `${url}#article`, headline: dataset.title, description: dataset.dek, datePublished: published, dateModified: dataset.updated, articleSection: "Texas Data Center", mainEntityOfPage: { "@type": "WebPage", "@id": url }, hasPart: { "@id": `${url}#source-directory` }, author: { "@type": "Organization", name: "Keep TX Red Data Desk", url: `${SITE_URL}/about` }, publisher: { "@type": "Organization", name: "Keep TX Red", url: SITE_URL } }) },
    { type: "application/ld+json", children: JSON.stringify(dataReferenceSourceCollectionJsonLd(dataset)) },
    ...(dataset.slug === "border-security" ? [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "Dataset", "@id": `${url}#agency-funding-dataset`, name: "Texas border security agency appropriations, 2024–25 and 2026–27", description: "KTR-derived 13-agency comparison of enacted Article IX budget authority in nominal USD millions, not actual spending.", url: `${url}#agency-funding`, creator: { "@type": "Organization", name: "Keep TX Red Data Desk" }, license: { "@type": "CreativeWork", name: "Keep TX Red border-security dataset use terms", url: `${url}#dataset-use` }, dateModified: BORDER_SECURITY_DATA_REVIEWED_AT, temporalCoverage: "2023-09-01/2027-08-31", spatialCoverage: { "@type": "Place", name: "Texas" }, isBasedOn: [BORDER_SECURITY_GAA_2024_25_URL, BORDER_SECURITY_GAA_2026_27_URL], distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE_URL}${BORDER_SECURITY_CSV_PATH}` } }) }] : []),
    { type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", "@id": `${url}#breadcrumbs`, itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Texas Data Center", item: `${SITE_URL}/data` }, { "@type": "ListItem", position: 3, name: dataset.title, item: url }] }) },
  ] };
}

