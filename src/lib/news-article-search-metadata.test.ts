import { describe, expect, it } from "vitest";
import { getAuthor } from "@/data/authors";
import { isCompleteAuthorProfile } from "@/lib/author-indexability";
import { articleSearchAuthor, articleSearchImage } from "./news-article-search-metadata";

const square = ["/assets/article-grid-X.jpg", "/assets/article-taxbill-X.jpg", "/assets/article-rotunda-X.jpg"];

describe("article search metadata reflects real image and byline evidence", () => {
  it("never claims a generic publisher logo or invalid image represents a report", () => {
    for (const image of ["/og/default.jpg", "https://keeptxred.com/og/default.jpg?x=1", "/assets/hero-flag-X.jpg", "/keep-tx-red-icon.svg"]) {
      expect(articleSearchImage(image, true, square)).toEqual({ representative: false });
    }
    expect(articleSearchImage("data:invalid", false, square)).toEqual({ representative: false });
  });

  it("uses physically verified originals and never assumes other image dimensions", () => {
    for (const image of square) expect(articleSearchImage(image, true, square)).toEqual({ representative: true, width: 1024, height: 1024 });
    const policing = "/images/news/texas-policing-agencies-compared-seven-role-0c284fef115e.webp";
    expect(articleSearchImage(policing, true, square)).toEqual({ representative: true, width: 1280, height: 672 });
    expect(articleSearchImage("https://keeptxred.com" + policing, true, square)).toEqual({ representative: true, width: 1280, height: 672 });
    for (const image of ["/images/news/other.webp", "https://example.com" + policing, policing + "?revision=2", "/assets/article-grid-other.jpg", "/images/military-honors/purple-heart.svg"]) {
      expect(articleSearchImage(image, true, square)).toEqual({ representative: true });
    }
  });

  it("links genuine complete desks and aliases, never an invented person or author profile", () => {
    for (const name of ["Keep TX Red Newsroom", "Keep TX Red Civics Desk", "Keep TX Red Editorial Staff"]) {
      const author = getAuthor(name);
      expect(isCompleteAuthorProfile(author)).toBe(true);
      expect(articleSearchAuthor(name, author?.slug)).toEqual({ profilePath: "/authors/" + author?.slug, fallbackOrganization: false });
    }
    expect(articleSearchAuthor("Keep TX Red Editorial Team")).toEqual({ fallbackOrganization: true });
    for (const name of ["Unknown author", "Relocation Desk", "Keep TX Red Data Desk", "", "keep tx red editorial team"]) {
      expect(articleSearchAuthor(name)).toEqual({ fallbackOrganization: false });
    }
    expect(articleSearchAuthor("Unknown author", "../unverified")).toEqual({ fallbackOrganization: false });
  });
});
