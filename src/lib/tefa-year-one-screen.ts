/**
 * Educational first-year (2026–27) screen only; not official eligibility,
 * award determination or a future-year prediction.
 */
export type IncomeTier = "under200" | "200to500" | "at500" | "over500";
export type Setting = "private" | "homeschool" | "other";
export type TefaYearOneInput = {
  texasResident: boolean;
  lawfulPresence: boolean;
  schoolEligible: boolean;
  incomeTier: IncomeTier;
  disability: boolean;
  iep: boolean;
  setting: Setting;
};

export const EXACT_THRESHOLD_PRIORITY = "Exactly 500% FPL — confirm the applicable priority with the official program";

export function screenTefaYearOne({ texasResident, lawfulPresence, schoolEligible, incomeTier, disability, iep, setting }: TefaYearOneInput) {
  const basicallyEligible = texasResident && lawfulPresence && schoolEligible;
  // Keep the documented inclusive disability threshold. The non-disability
  // exact threshold is not assigned a definitive tier by this screen.
  const priority = disability && incomeTier !== "over500"
    ? "Tier 1 — disability and household income at or below 500% FPL"
    : incomeTier === "at500"
      ? EXACT_THRESHOLD_PRIORITY
      : incomeTier === "under200"
        ? "Tier 2 — household income at or below 200% FPL"
        : incomeTier === "200to500"
          ? "Tier 3 — household income above 200% and below 500% FPL"
          : "Tier 4 — household income at or above 500% FPL";

  let funding = "$2,000 annually for homeschool/other students";
  if (setting === "private") funding = "$10,474 for an approved private-school student in 2026–27";
  if (setting === "private" && disability && iep) funding = "Up to $30,000 for a qualifying private-school student with an IEP on file; the actual amount depends on the services in the IEP";

  return { basicallyEligible, priority, funding };
}
