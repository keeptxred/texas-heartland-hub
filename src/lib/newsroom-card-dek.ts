/** Present a usable card summary without inventing reporting or passing body JSON to the client. */
export function newsroomCardDek(dek: string, body: unknown): string {
  const normalized = (dek ?? "").replace(/\s+/g, " ").trim();
  if (!normalized || /[.!?…]["”’']?$/.test(normalized)) return normalized;
  const intro = body && typeof body === "object" && "intro" in body ? body.intro : undefined;
  if (Array.isArray(intro)) {
    for (const paragraph of intro) {
      if (typeof paragraph !== "string") continue;
      const plain = paragraph.replace(/\s+/g, " ").trim();
      // A card is plain text. Do not leak structured link syntax or raw markup.
      if (/[\[\]<>]/.test(plain)) continue;
      const sentence = plain.match(/^.{65,240}?[.!?](?:["”’'])?(?=\s|$)/)?.[0];
      if (sentence) return sentence;
    }
  }
  // Source excerpts may have been clipped at the ingestion boundary. Mark
  // them honestly rather than guessing or completing a word or a fact.
  const clipped = normalized.length >= 189 ? normalized.replace(/\s+\S*$/, "").trim() : normalized;
  return clipped.replace(/[\s,;:\-]+$/, "") + "…";
}
