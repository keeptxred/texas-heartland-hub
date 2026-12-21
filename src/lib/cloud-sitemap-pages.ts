export type CloudSitemapPage<Row> = { data: readonly Row[] | null; error: unknown };
export type CloudSitemapRows<Row> = { complete: true; rows: Row[] } | { complete: false; rows: [] };

/**
 * A retryable page failure must never masquerade as a complete, empty sitemap.
 * Preserve the existing bounded range traversal and do not retry a failed page.
 */
export async function readCompleteCloudSitemapRows<Row>(
  readPage: (from: number, to: number) => PromiseLike<CloudSitemapPage<Row>>,
  pageSize: number,
  maxRows: number,
): Promise<CloudSitemapRows<Row>> {
  const rows: Row[] = [];
  for (let from = 0; from < maxRows; from += pageSize) {
    const capacity = Math.min(pageSize, maxRows - from);
    const finalPage = from + capacity === maxRows;
    try {
      // PostgREST ranges are inclusive. Read one extra row only on the last
      // page to distinguish an exact-size dataset from an over-cap dataset.
      const { data, error } = await readPage(from, from + capacity - (finalPage ? 0 : 1));
      if (error || !data || data.length > capacity) return { complete: false, rows: [] };
      rows.push(...data);
      if (data.length < capacity) break;
    } catch {
      return { complete: false, rows: [] };
    }
  }
  return { complete: true, rows };
}
