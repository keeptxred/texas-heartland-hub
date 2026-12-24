export type CurrentNewsReadStatus = "complete" | "partial" | "unavailable";

export type CurrentNewsSnapshot<T> = {
  articles: T[];
  readStatus: CurrentNewsReadStatus;
  checkedAt: string | null;
};

/** The retrieval status is not a claim about what happened in Texas.
 * Never retain previous article cards after a failed read: withdrawn reports
 * cannot be revalidated until the next successful response.
 */
export async function loadCurrentNewsSnapshot<T>(
  load: () => Promise<{ articles: T[]; readStatus: CurrentNewsReadStatus; checkedAt: string }>,
  select: (articles: T[]) => T[],
): Promise<CurrentNewsSnapshot<T>> {
  try {
    const result = await load();
    if (!["complete", "partial", "unavailable"].includes(result.readStatus)
      || !Array.isArray(result.articles)
      || !Number.isFinite(Date.parse(result.checkedAt))) {
      throw new Error("Unrecognized current-news read receipt");
    }
    return {
      articles: result.readStatus === "unavailable" ? [] : select(result.articles),
      readStatus: result.readStatus,
      checkedAt: result.checkedAt,
    };
  } catch {
    return { articles: [], readStatus: "unavailable", checkedAt: null };
  }
}

export function currentNewsStatusMessage(status: CurrentNewsReadStatus, count: number): string | null {
  if (status === "unavailable") return "The latest-news feed is temporarily unavailable. We cannot establish whether new verified reports are available.";
  if (status === "partial") return "The latest-news feed is incomplete because part of the read did not succeed. Other verified reports may be unavailable.";
  return count === 0 ? "No newly verified reports are available in the past seven days." : null;
}
