import { verifiedNewsroomImage } from "./newsroom-presentation";

type EditorialItem = {
  kind?: string | null;
  source_url?: string | null;
  image_generation_status?: string | null;
  featured_image_url?: string | null;
  image_alt_text?: string | null;
};

// Public-domain archive photographs by WhisperToMe, Wikimedia Commons.
// These depict the actual respective chambers, not the event being reported.
// They are homepage context only, never an article's approved featured image.
const CHAMBER_ARCHIVES = {
  Senate: {
    src: "/images/news/editorial/context/texas-senate-chamber.webp",
    creditUrl: "https://commons.wikimedia.org/wiki/File:TexasSenateChamberinAustin.jpg",
    alt: "Texas Senate chamber (archive photograph)",
  },
  House: {
    src: "/images/news/editorial/context/texas-house-chamber.webp",
    creditUrl: "https://commons.wikimedia.org/wiki/File:TexasHouseofRepresentativesChamber.jpg",
    alt: "Texas House chamber (archive photograph)",
  },
} as const;

export function legislativeRecordContext(article: EditorialItem) {
  if (article.kind !== "news" || !article.source_url) return null;
  try {
    const url = new URL(article.source_url);
    if (url.protocol !== "https:" || !["capitol.texas.gov", "www.capitol.texas.gov"].includes(url.hostname)
      || url.username || url.password || url.port) return null;
    const match = /^\/tlodocs\/\d{2}(?:R|[1-9])\/billtext\/html\/(SB|HB|SJ|HJ)(\d+)I\.htm$/i.exec(url.pathname);
    if (!match) return null;
    const prefix = match[1].toUpperCase();
    const number = Number(match[2]);
    if (!Number.isSafeInteger(number) || number < 1) return null;
    const chamber = prefix.startsWith("S") ? "Senate" : "House";
    return { chamber: chamber as "Senate" | "House", bill: `${prefix.endsWith("J") ? prefix + "R" : prefix} ${number}`, url: url.href };
  } catch {
    return null;
  }
}

export function homepageLeadVisual(article: EditorialItem) {
  const image = verifiedNewsroomImage(article);
  if (image) return { kind: "article" as const, src: image, alt: article.image_alt_text?.trim() || "" };
  const context = legislativeRecordContext(article);
  return context ? { kind: "archive" as const, ...CHAMBER_ARCHIVES[context.chamber] } : null;
}

export function splitHomepageNews<T>(articles: T[]) {
  return { lead: articles[0], headlines: articles.slice(1, 5), more: articles.slice(5) };
}
