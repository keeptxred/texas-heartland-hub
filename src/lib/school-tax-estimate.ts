export type SchoolTaxValueBasis = "appraised" | "taxable";

/** Illustrative arithmetic only; does not determine eligibility, caps or ceilings. */
export function estimateSchoolTax(basis: SchoolTaxValueBasis, valueInput: string, exemptionInput: string, moInput: string, debtInput: string) {
  const fields = basis === "taxable" ? [valueInput, moInput, debtInput] : [valueInput, exemptionInput, moInput, debtInput];
  if (fields.some(field => field.trim() === "")) return null;
  const numbers = fields.map(Number);
  if (numbers.some(n => !Number.isFinite(n) || n < 0)) return null;
  const value = Number(valueInput);
  const mo = Number(moInput);
  const debt = Number(debtInput);
  if (mo > 5 || debt > 5) return null;
  const taxable = basis === "taxable" ? value : Math.max(0, value - Number(exemptionInput));
  const moTax = taxable * mo / 100;
  const debtTax = taxable * debt / 100;
  const total = taxable * (mo + debt) / 100;
  return [moTax, debtTax, total].every(Number.isFinite) ? { taxable, moTax, debtTax, total } : null;
}
