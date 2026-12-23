/** Keep core bill results available when the optional facet RPC times out. */
export type BillDirectoryFilters = {
  legislatures: Array<{ value: number; label: string }>;
  billTypes: string[];
  chambers: string[];
};

export async function loadOptionalBillFilterOptions<T extends BillDirectoryFilters>(
  loader: () => Promise<T>,
): Promise<T | BillDirectoryFilters> {
  try {
    return await loader();
  } catch (error) {
    console.error("[bills] optional filter options failed; preserving core bill results", error);
    return { legislatures: [], billTypes: [], chambers: [] };
  }
}

/** Selected deep directory cohorts get their mandatory exact result before optional facets. */
export async function loadBillDirectoryData<R, O>(
  required: () => Promise<R>, optional: () => Promise<O>, mandatoryFirst: boolean,
): Promise<[R, O]> {
  if (!mandatoryFirst) return Promise.all([required(), optional()]);
  const result = await required();
  return [result, await optional()];
}
