import sourceStatus from "@/data/lobbying-2026-source-status.json";

/** Source-first, date-bound 2026 lobbying reference tools.
 * Sample entries are from TEC's 2026 client-sorted list; not a complete register.
 * No estimate of pay, influence, or total 2026 annual expenditure is inferred.
 */
const original = "https://www.ethics.texas.gov";
const registrationList = original + "/data-reports/lobby/lobby-registration-lists/";
const reportPdf = original + "/data/search/lobby/2026/2026LobbyGroupByClient.pdf";

const resources = [
  { label: "Search by lobbyist or client", description: "Name, filer ID, subject, location or compensation", href: original + "/data-reports/lobby/registrations/" },
  { label: "2026 client-sorted registry (PDF)", description: "Client–registrant relationships, report dates and filing codes", href: reportPdf },
  { label: "2026 client-sorted registry (Excel)", description: "Download the current full TEC list and filter in a spreadsheet", href: original + "/data/search/lobby/2026/2026LobbyGroupByClient.xlsx" },
  { label: "2026 lobbyist-sorted and other lists", description: "Registrant-sorted records and subject matter lists", href: registrationList },
  { label: "2026 activity filings", description: "Registrants and activity-report PDFs, with current-year updates", href: original + "/data-reports/lobby/lobby-activities-lists/" },
  { label: "Quarterly expenditure report (PDF)", description: "Transportation, food, entertainment, gifts, events and media", href: original + "/data/search/lobby/LobbyExpendituresByCategory.pdf" },
];

const sample = [
  { client: "1A Smart Start LLC", lobbyist: "Coffey, Debra", filer: "65598", classification: "PAID", code: "LOBBCOMP01", start: "Jan. 1, 2026" },
  { client: "A LifeSafer of Texas Interlock, Inc.", lobbyist: "Cantella, Richard C.", filer: "54009", classification: "PROSPECT", code: "LOBBCOMP03", start: "Feb. 16, 2026" },
  { client: "1AU Technologies, Inc.", lobbyist: "Hughs, Ruth R.", filer: "70972", classification: "PROSPECT", code: "LOBBCOMP04", start: "May 5, 2026" },
] as const;

/** These bands are the TEC 2026 values, NOT the stale key in the 2026 registration PDF. */
export const TEXAS_2026_LOBBY_COMPENSATION_CODES = [
  ["LOBBCOMPEQZERO", "$0"],
  ["LOBBCOMP01", "Less than $22,890"],
  ["LOBBCOMP02", "$22,890–$57,219.99"],
  ["LOBBCOMP03", "$57,220–$114,429.99"],
  ["LOBBCOMP04", "$114,430–$228,869.99"],
  ["LOBBCOMP05", "$228,870–$343,299.99"],
  ["LOBBCOMP06", "$343,300–$457,729.99"],
  ["LOBBCOMP07", "$457,730–$572,159.99"],
  ["LOBBCOMP08", "$572,160–$686,599.99"],
  ["LOBBCOMP09", "$686,600–$801,029.99"],
  ["LOBBCOMP10", "$801,030–$915,459.99"],
  ["LOBBCOMP11", "$915,460–$1,029,889.99"],
  ["LOBBCOMP12", "$1,029,890–$1,144,329.99"],
  ["LOBBCOMP13", "$1,144,330 or more"],
  ["LOBBCOMPEXACTAMT", "Exact amount — inspect original registration"],
] as const;

/** Render authoritative source values; never infer missing 2026 reporting periods. */
const usd = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

export function Lobbying2026Panel() {
  const sourceCheckedAt: string | null = sourceStatus.checkedAt;
  const registrationChangedSinceReview: boolean = sourceStatus.registrationChangedSinceEditorialReview;
  const expenditures = sourceStatus.expenditures;
  return (
    <section className="mt-10 space-y-8" aria-labelledby="lobbying-2026-resources">
      <div>
        <h2 id="lobbying-2026-resources" className="text-2xl font-bold">Explore the official 2026 lobbying records</h2>
        <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">
          Open the current Texas Ethics Commission registries, original activity reports and expenditure summaries.
          These source files can change after a client's registration, amendment or termination.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {sourceCheckedAt
            ? `Latest published TEC source fingerprint snapshot: ${new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(sourceCheckedAt))}. Unchanged weekly checks run without rebuilding this page; the date is not the latest check time or a guarantee every filing is current.`
            : "Automated weekly source checking is configured; first successful check pending."}
        </p>
        {registrationChangedSinceReview ? (
          <p role="status" className="mt-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
            TEC registration source files changed after the December 3, 2026 editorial review.
            Example names and classifications below may have been amended. Use the current official registry links.
          </p>
        ) : null}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {resources.map((source) => (
            <a key={source.href} href={source.href} rel="noopener noreferrer"
              className="rounded-xl border bg-card p-4 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <span className="block font-semibold text-primary underline underline-offset-2">{source.label} ↗</span>
              <span className="mt-1 block text-sm leading-6 text-muted-foreground">{source.description}</span>
            </a>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold">Example client–lobbyist registrations</h2>
        <p className="mt-2 leading-7 text-muted-foreground">
          Three examples from the 2026 TEC client-sorted registry reviewed December 3, 2026.
          These are illustrative records, not a complete or ranked directory. PROSPECT is not proof money was paid.
        </p>
        <div role="region" aria-label="Example client–lobbyist registrations, scroll horizontally" tabIndex={0} className="mt-4 overflow-x-auto rounded-xl border focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <table className="w-full min-w-[680px] text-left text-sm">
            <caption className="sr-only">Examples from 2026 TEC lobbying registrations, including client, lobbyist, filer ID and disclosed compensation classification</caption>
            <thead className="bg-muted/70">
              <tr>{["Client", "Registered lobbyist / ID", "Classification", "2026 code", "Relationship start"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {sample.map((row) => (
                <tr key={row.filer} className="border-t align-top">
                  <td className="px-4 py-3 font-medium">{row.client}</td>
                  <td className="px-4 py-3">{row.lobbyist}<span className="block text-muted-foreground">Filer {row.filer}</span></td>
                  <td className="px-4 py-3">{row.classification}</td>
                  <td className="px-4 py-3 font-mono text-xs">{row.code}</td>
                  <td className="px-4 py-3">{row.start}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          <a href={reportPdf} className="font-semibold text-primary underline underline-offset-2">Verify every entry in the TEC source PDF</a>.
          Check the current registry for later changes.
        </p>
      </div>

      <div>
        <h2 className="text-2xl font-bold">2026 client compensation codes, decoded</h2>
        <p className="mt-2 leading-7 text-muted-foreground">
          A client compensation band is not an exact payment, reportable activity expenditure or campaign contribution.
          The highest tier is open-ended; summing band upper bounds cannot produce a valid exact total.
        </p>
        <div role="region" aria-label="2026 client compensation code ranges, scroll horizontally" tabIndex={0} className="mt-4 overflow-x-auto rounded-xl border focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <table className="w-full min-w-[350px] text-left text-sm">
            <caption className="sr-only">Texas Ethics Commission 2026 lobby registration compensation code ranges</caption>
            <thead className="bg-muted/70"><tr><th scope="col" className="px-4 py-3">2026 TEC code</th><th scope="col" className="px-4 py-3">Disclosed range</th></tr></thead>
            <tbody>{TEXAS_2026_LOBBY_COMPENSATION_CODES.map(([code, range]) => (
              <tr key={code} className="border-t"><th scope="row" className="px-4 py-2 font-mono text-xs font-medium">{code}</th><td className="px-4 py-2">{range}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Source: <a href={original + "/data-reports/lobby/"} className="font-semibold text-primary underline underline-offset-2">TEC 2026 compensation table</a>.
          A key embedded in the TEC's 2026 client-sorted PDF displays older band figures; this table follows TEC's explicitly labeled 2026 schedule.
        </p>
      </div>

      <div>
        <h2 className="text-2xl font-bold">2026 reported activity spending — dated source snapshot</h2>
        <p className="mt-2 leading-7 text-muted-foreground">
          The Texas Ethics Commission expenditure-by-category PDF was printed <strong>{expenditures.reportPrintedAt}</strong>.
          Its 2026 row contains the following reported activity expenditure amounts. <strong>The current-year
          figure is a partial snapshot, not complete 2026 annual spending, not lobbyist compensation, and
          not campaign contributions.</strong> TEC says the spending summary is updated quarterly. Each category
          must reconcile to the published total before an automated source update is proposed.
        </p>
        <div role="region" aria-label="2026 reported activity spending, scroll horizontally" tabIndex={0} className="mt-4 overflow-x-auto rounded-xl border focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">TEC 2026 lobbying expenditure categories in the PDF printed {expenditures.reportPrintedAt}</caption>
            <thead className="bg-muted/70"><tr><th scope="col" className="px-4 py-3">2026 reported expenditure category</th><th scope="col" className="px-4 py-3 text-right">Amount in dated report</th></tr></thead>
            <tbody>
              {expenditures.year2026.categories.map(({ category, amount }) => (
                <tr key={category} className="border-t">
                  <th scope="row" className="px-4 py-2 font-normal">{category}</th>
                  <td className="px-4 py-2 text-right tabular-nums">{usd(amount)}</td>
                </tr>
              ))}
              <tr className="border-t bg-muted/50 font-bold"><th scope="row" className="px-4 py-3">Dated 2026 partial total</th><td className="px-4 py-3 text-right tabular-nums">{usd(expenditures.year2026.total)}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          <a href={original + "/data/search/lobby/LobbyExpendituresByCategory.pdf"} className="font-semibold text-primary underline underline-offset-2">
            View TEC source and verify its print date
          </a>. The same dated report lists <strong>{usd(expenditures.year2025.total)}</strong> for 2025.
          The 2025 and 2026 rows represent different reporting periods. Neither is a client compensation total.
        </p>
      </div>
    </section>
  );
}
