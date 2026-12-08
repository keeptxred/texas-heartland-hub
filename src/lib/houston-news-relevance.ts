/** Region tags are candidate discovery, not evidence of material local relevance.
 * Require a Houston-area location or institution in the published headline or
 * lead before representing a report as Houston-area coverage. */
export function hasHoustonNewsFocus(article: { title: string; dek: string | null }): boolean {
  const lead = [article.title, article.dek].filter(Boolean).join(" ");
  return /\b(?:houston|harris county|fort bend county|brazoria county|galveston(?: county)?|montgomery county|waller county|chambers county|the woodlands|sugar land|baytown|pearland|port of houston|texas gulf coast)\b/i.test(lead);
}
