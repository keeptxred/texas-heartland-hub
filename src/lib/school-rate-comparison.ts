/** Integer ten-thousandths of dollars per $100 keep displayed differences exact. */
export function summarizeSchoolRates(rows: readonly { mcr: string }[], taxableValue: number) {
  if (!rows.length || !Number.isFinite(taxableValue) || taxableValue < 0) throw new Error("Invalid rate comparison input");
  const units = rows.map(row => {
    if (!/^0\.\d{4}$/.test(row.mcr)) throw new Error("Invalid compressed rate");
    return Math.round(Number(row.mcr) * 10000);
  });
  const low = Math.min(...units);
  const high = Math.max(...units);
  const countAt = (rate: number) => units.filter(unit => unit === rate).length;
  const amount = (rate: number) => rate * taxableValue / 1000000;
  return { count: rows.length, low: low / 10000, high: high / 10000, lowCount: countAt(low), highCount: countAt(high), lowAmount: amount(low), highAmount: amount(high), difference: amount(high - low) };
}
