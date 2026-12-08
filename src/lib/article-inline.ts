export type ArticleInlineToken =
  | { kind: "text" | "strong"; text: string }
  | { kind: "link"; text: string; href: string };

/** Render the small inline syntax present in sourced article bodies, not arbitrary HTML. */
export function articleInlineTokens(input: string): ArticleInlineToken[] {
  return input.split(/(\[[^\]\n]+\]\([^)\n]+\)|\*\*[^*\n]+\*\*)/g).filter(Boolean).map(part => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, text, href] = link;
      // Relative same-site and explicit HTTP(S) links only.
      if (/^\/(?!\/)/.test(href) || /^https?:\/\//i.test(href)) {
        return { kind: "link", text, href };
      }
      return { kind: "text", text };
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return { kind: "strong", text: part.slice(2, -2) };
    }
    return { kind: "text", text: part };
  });
}

export function articleInlinePlainText(input: string): string {
  return articleInlineTokens(input).map(token => token.text).join("");
}
