import {
  BORDER_SECURITY_AGENCY_FUNDING,
  BORDER_SECURITY_DATA_REVIEWED_AT,
  BORDER_SECURITY_SOURCE_REVIEWED_AT,
  BORDER_SECURITY_FISCAL_SIZEUP_2026_27_URL,
  BORDER_SECURITY_GAA_2024_25_URL,
  BORDER_SECURITY_GAA_2026_27_URL,
  BORDER_SECURITY_HISTORICAL_EXPENDITURE_URL,
  BORDER_SECURITY_HISTORICAL_REPORTED_EXPENDITURE,
  BORDER_SECURITY_REIMBURSEMENT_CONTEXT,
  BORDER_SECURITY_REIMBURSEMENT_CONTEXT_URL,
  BORDER_SECURITY_TOTALS,
  borderSecurityFundingChangePercent,
  BORDER_SECURITY_CSV_PATH,
  BORDER_SECURITY_HISTORY,
  BORDER_SECURITY_HISTORY_URL,
  BORDER_SECURITY_REIMBURSEMENT_EVENTS,
} from "@/data/border-security-spending";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" });

function billions(millions: number) {
  return `$${(millions / 1000).toFixed(2)}B`;
}

export function BorderSecuritySpendingPanel() {
  const csvHref = BORDER_SECURITY_CSV_PATH;
  const topThree = BORDER_SECURITY_AGENCY_FUNDING
    .filter((row) => ["Texas Military Department", "Department of Public Safety", "Trusteed Programs within the Office of the Governor"].includes(row.agency))
    .reduce((sum, row) => sum + row.biennium2026_27Millions, 0);
  const topThreeShare = (topThree / BORDER_SECURITY_TOTALS.biennium2026_27Millions) * 100;

  return (
    <section id="agency-funding" className="scroll-mt-24 mt-10 rounded-xl border-2 border-primary/30 bg-primary/5 p-6">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-primary">Texas border security funding</p>
      <h2 className="mt-2 font-display text-3xl tracking-tight">2026–27 appropriations by agency</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        The 2026–27 General Appropriations Act identifies $3.3517 billion in border-security funding across 13 state agencies. These are appropriations—legal spending authority—not proof that every dollar has already been expended. Article IX requires participating agencies to report expended amounts and performance measures to the Legislative Budget Board on a semiannual schedule.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="2026–27 appropriated" value={billions(BORDER_SECURITY_TOTALS.biennium2026_27Millions)} note="All agencies, GAA Article IX" />
        <Metric label="2024–25 budgeted" value={billions(BORDER_SECURITY_TOTALS.biennium2024_25Millions)} note="Prior biennium comparison" />
        <Metric label="Biennial change" value={`${percent.format(borderSecurityFundingChangePercent())}%`} note="Appropriated/budgeted totals, not actual spending" />
        <Metric label="Top three agency share" value={`${topThreeShare.toFixed(1)}%`} note="TMD, DPS and Governor trusteed programs" />
      </div>

      <div className="mt-6 space-y-3 sm:hidden" aria-label="Agency appropriations comparison">
        {BORDER_SECURITY_AGENCY_FUNDING.map((row) => {
          const change = row.biennium2024_25Millions === 0 ? null : ((row.biennium2026_27Millions / row.biennium2024_25Millions) - 1) * 100;
          return <div key={row.agency} className="rounded-lg border bg-background p-3"><h3 className="text-sm font-semibold leading-5">{row.agency}</h3><dl className="mt-2 grid grid-cols-2 gap-2 text-xs"><div><dt className="text-muted-foreground">2024–25</dt><dd className="font-semibold tabular-nums">{money.format(row.biennium2024_25Millions)}M</dd></div><div><dt className="text-muted-foreground">2026–27</dt><dd className="font-semibold tabular-nums">{money.format(row.biennium2026_27Millions)}M</dd></div><div className="col-span-2"><dt className="text-muted-foreground">Change</dt><dd className="font-semibold tabular-nums">{change === null ? "Not applicable" : percent.format(change) + "%"}</dd></div></dl></div>;
        })}
        <div className="rounded-lg border-2 bg-background p-3"><h3 className="text-sm font-bold">Official statewide total</h3><dl className="mt-2 grid grid-cols-2 gap-2 text-xs"><div><dt>2024–25</dt><dd className="font-semibold tabular-nums">{money.format(BORDER_SECURITY_TOTALS.biennium2024_25Millions)}M</dd></div><div><dt>2026–27</dt><dd className="font-semibold tabular-nums">{money.format(BORDER_SECURITY_TOTALS.biennium2026_27Millions)}M</dd></div><div className="col-span-2"><dt>Change</dt><dd className="font-semibold tabular-nums">{percent.format(borderSecurityFundingChangePercent())}%</dd></div></dl></div>
      </div>
      <p className="mt-6 hidden text-xs text-muted-foreground sm:block">If the table exceeds the available width, focus it and use the arrow keys to view every column.</p>
      <div tabIndex={0} role="region" aria-label="Agency appropriations comparison, scroll horizontally" className="mt-2 hidden overflow-x-auto rounded-lg border bg-background focus-visible:outline focus-visible:outline-2 sm:block">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <caption className="sr-only">Texas border-security appropriations by agency, millions of dollars, 2024–25 and 2026–27</caption><thead><tr className="border-b bg-muted/20 text-[10px] uppercase tracking-[0.14em] text-muted-foreground"><th scope="col" className="px-4 py-3 font-bold">Agency</th><th scope="col" className="px-3 py-3 text-right font-bold">2024–25</th><th scope="col" className="px-3 py-3 text-right font-bold">2026–27</th><th scope="col" className="px-4 py-3 text-right font-bold">Change</th></tr></thead>
          <tbody>
            {BORDER_SECURITY_AGENCY_FUNDING.map((row) => {
              const change = row.biennium2024_25Millions === 0 ? null : ((row.biennium2026_27Millions / row.biennium2024_25Millions) - 1) * 100;
              return <tr key={row.agency} className="border-b last:border-b-0"><th scope="row" className="px-4 py-3 font-medium">{row.agency}</th><td className="px-3 py-3 text-right tabular-nums text-muted-foreground">{money.format(row.biennium2024_25Millions)}M</td><td className="px-3 py-3 text-right font-semibold tabular-nums">{money.format(row.biennium2026_27Millions)}M</td><td className="px-4 py-3 text-right tabular-nums">{change === null ? "—" : `${percent.format(change)}%`}</td></tr>;
            })}
          </tbody>
          <tfoot><tr className="border-t-2"><td className="px-4 py-3 font-bold">Official statewide total</td><td className="px-3 py-3 text-right font-bold tabular-nums">{money.format(BORDER_SECURITY_TOTALS.biennium2024_25Millions)}M</td><td className="px-3 py-3 text-right font-bold tabular-nums">{money.format(BORDER_SECURITY_TOTALS.biennium2026_27Millions)}M</td><td className="px-4 py-3 text-right font-bold tabular-nums">{percent.format(borderSecurityFundingChangePercent())}%</td></tr></tfoot>
        </table>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">Agency figures are shown in the LBB/GAA’s rounded millions. Because individual rows are rounded, their displayed sum can differ slightly from the official statewide total.</p>

      <section id="funding-history" className="mt-8 scroll-mt-24 rounded-lg border bg-background p-5">
        <h3 className="font-display text-2xl">Historical appropriations</h3>
        <p className="mt-2 text-sm">Each bar is budget authority in nominal dollars, not cumulative cash spending. Earlier numbers reflect LBB's March 2022 reporting vintage; later transfers and supplemental funding can change the final available amounts.</p>
        <ul className="mt-4 space-y-3">{BORDER_SECURITY_HISTORY.map(row => <li key={row.period}><div className="flex flex-wrap items-baseline justify-between gap-1 text-sm"><strong>{row.period}</strong><span className="tabular-nums">{money.format(row.millions)}M</span></div><div aria-hidden="true" className="mt-1 h-3 rounded bg-muted"><div className="h-full rounded bg-primary" style={{ width: (row.millions / 6571.7 * 100) + "%" }} /></div><p className="mt-1 text-xs text-muted-foreground">{row.note}</p></li>)}</ul>
        <p className="mt-3 text-xs">Sources: <a className="underline" href={BORDER_SECURITY_HISTORY_URL}>March 2022 LBB historical presentation</a>, <a className="underline" href={BORDER_SECURITY_GAA_2024_25_URL}>2024–25 GAA</a>, <a className="underline" href={BORDER_SECURITY_GAA_2026_27_URL}>2026–27 GAA</a>.</p>
      </section>
      <section id="budget-drivers" className="mt-8 scroll-mt-24 rounded-lg border bg-background p-5">
        <h3 className="font-display text-2xl">What changed in the budget?</h3>
        <p className="mt-3 text-sm leading-6">The statewide reduction is $3.22 billion. The Governor's trusteed programs account for $2.6602 billion of that reduction (82.6%); TMD falls by $500 million and DPS by $40 million. Motor Vehicles rises $16.3 million. These are differences between headline appropriations, not independently audited savings.</p>
        <ul className="mt-3 space-y-2 text-sm leading-6"><li><strong>Texas Military Department:</strong> $1.7655 billion supports Guard personnel, patrols, security positions and temporary barriers.</li><li><strong>DPS:</strong> $1.1946 billion retains deployment staffing and covers wages, equipment, trafficking prevention and anti-gang activities.</li><li><strong>Governor:</strong> $228.5 million in the Article IX schedule supports prosecution grants, anti-gang programs and processing centers.</li><li><strong>Other agencies:</strong> courts, corrections, health, wildlife enforcement, jail oversight, training, motor vehicles and conservation functions are included in the wider state definition.</li></ul>
        <figure className="mt-5" aria-label="Largest three agencies' share of 2026–27 appropriations">
          <figcaption className="text-sm font-semibold">Current funding concentration</figcaption>
          <ul className="mt-3 space-y-3">{BORDER_SECURITY_AGENCY_FUNDING.filter(row => ["Texas Military Department", "Department of Public Safety", "Trusteed Programs within the Office of the Governor"].includes(row.agency)).sort((a, b) => b.biennium2026_27Millions - a.biennium2026_27Millions).map(row => <li key={row.agency}><div className="flex flex-wrap justify-between gap-1 text-xs"><span>{row.agency}</span><strong>{(row.biennium2026_27Millions / BORDER_SECURITY_TOTALS.biennium2026_27Millions * 100).toFixed(1)}%</strong></div><div aria-hidden="true" className="mt-1 h-3 rounded bg-muted"><div className="h-full rounded bg-primary" style={{ width: (row.biennium2026_27Millions / BORDER_SECURITY_TOTALS.biennium2026_27Millions * 100) + "%" }} /></div></li>)}</ul>
        </figure>
        <p className="mt-3 text-sm">See the <a className="underline" href={BORDER_SECURITY_FISCAL_SIZEUP_2026_27_URL}>LBB Fiscal Size-Up, printed page 12</a> for program context. Article IX totals are not interchangeable with every agency's broader strategy totals.</p>
      </section>
      <div id="actual-expenditures" className="mt-7 scroll-mt-24 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-background p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Historical reported expenditures</p>
          <p className="mt-2 font-display text-2xl tracking-tight">{BORDER_SECURITY_HISTORICAL_REPORTED_EXPENDITURE.biennium}</p>
          <div className="mt-4 grid grid-cols-2 gap-3"><Metric label="Appropriated" value={`${money.format(BORDER_SECURITY_HISTORICAL_REPORTED_EXPENDITURE.appropriatedMillions)}M`} note="LBB comparison" /><Metric label="Agency-reported expended" value={`${money.format(BORDER_SECURITY_HISTORICAL_REPORTED_EXPENDITURE.agencyReportedExpendedMillions)}M`} note={`${BORDER_SECURITY_HISTORICAL_REPORTED_EXPENDITURE.percentExpended}% of headline appropriation`} /></div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">{BORDER_SECURITY_HISTORICAL_REPORTED_EXPENDITURE.note}</p><p className="mt-3 text-sm"><strong>2022–23 first reporting quarter:</strong> $296.2M reported against $2,926.3M appropriated, or 10.1%, from the March 31, 2022 LBB report. It is not a full-biennium total; the report includes some prior fiscal-year spending and omits unreported DMV data.</p><p className="mt-3 text-sm"><strong>Latest consolidated actuals:</strong> the LBB public-safety report directory still lists the April 2022 historical comparison; no newer comparable statewide semiannual table was found in the December 14 review. Missing records do not indicate zero spending. <a className="underline" href="https://www.lbb.texas.gov/Public_Safety_Criminal_Justice.aspx">LBB report directory</a>.</p>
        </div>
        <div className="rounded-lg border bg-background p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Federal reimbursement treatment</p>
          <h3 className="mt-2 font-display text-2xl tracking-tight">Do not net a request against state spending</h3>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{BORDER_SECURITY_REIMBURSEMENT_CONTEXT.description}</p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{BORDER_SECURITY_REIMBURSEMENT_CONTEXT.treatment}</p>
        </div>
      </div>

      <section id="reimbursement" className="mt-8 scroll-mt-24 rounded-lg border bg-background p-5">
        <h3 className="font-display text-2xl">Federal reimbursement status</h3>
        <p className="mt-2 text-sm font-semibold">Approval announced: $7.5 billion. Cash received: not verified as of December 14, 2026.</p>
        <ol className="mt-4 space-y-4">{BORDER_SECURITY_REIMBURSEMENT_EVENTS.map(event => <li key={event.date} className="border-l-2 border-primary/40 pl-4"><time dateTime={event.date} className="text-xs font-bold text-muted-foreground">{event.date}</time><p className="font-semibold">{event.label}</p><p className="text-sm leading-6">{event.detail} <a href={event.url} aria-label={`Source: ${event.label}`} className="underline">Source</a>.</p></li>)}</ol>
        <p className="mt-4 text-sm">The $11.1 billion claim spans multiple fiscal periods and is not a reconciled Article IX expenditure table. It cannot be added to the biennial totals. An approved amount is not an offset until the actual receipt and accounting treatment are established.</p>
      </section>
      <section id="programs" className="mt-8 scroll-mt-24 rounded-lg border bg-background p-5">
        <h3 className="font-display text-2xl">Wall construction and local grants</h3>
        <p className="mt-3 text-sm leading-6">On February 25, 2026, the Texas Facilities Commission announced that installation of the last panel had completed an 82.2-mile permanent barrier under the state program. Its April 17, 2025 update had identified $2.5 billion in cumulative funding and 61.8 completed miles. Final audited expenditures were not verified; funding divided by completed miles would not establish contractor cost per mile. Consult the <a className="underline" href="https://web.tfc.texas.gov/government/programs-construction-projects/texas-border-wall-construction-status">TFC project status</a> for dated milestones and distinguish contracts, invoices, easements and completed segments.</p>
        <p className="mt-3 text-sm leading-6">Local jurisdictions may receive funds for border policing or prosecution. The LBB's February 2025 recommendations documented $10.2 million appropriated for local border-security grants during 2024–25, distinct from $28 million for prosecution grants; recommendations for the following biennium were not enacted awards. See <a className="underline" href="https://www.lbb.texas.gov/Documents/HAC_Summary_Recs/89R/Agency_300.pdf#page=5">LBB agency 300 recommendations</a> and <a className="underline" href="https://egrants.gov.texas.gov/fundingopp/page/operation-lone-star-grant-program-ols-fy2027">FY2027 OLS grant program</a>. A grant allocation is not a payment to a particular county. Award and utilization records establish individual recipients and their actual spending.</p>
      </section>
      <section id="local-expenditures" className="mt-8 scroll-mt-24 rounded-lg border bg-background p-5">
        <h3 className="font-display text-2xl">What actual records show in FY2025</h3>
        <p className="mt-2 text-sm leading-6">These examples come from agency operating-budget expenditure columns and local audited state-award schedules, not press-release estimates. The local fiscal year ended September 30, 2025; the state fiscal year ended August 31, 2025.</p>
        <dl className="mt-4 space-y-4 text-sm leading-6">
          <div><dt className="font-bold">DPS Project 47 — Operation Drawbridge capital equipment</dt><dd>$7,512,750 spent in FY2024; $9,444,845 in FY2025; $8,500,000 budgeted in FY2026. This is one capital project, not all DPS or OLS spending. <a className="underline" href="https://www.dps.texas.gov/sites/default/files/documents/lbb/2026operatingbudget.pdf">FY2026 operating budget, capital project schedule</a>.</dd></div>
          <div><dt className="font-bold">Medina County — $650,835</dt><dd>FY2025 expenditure across state OLS awards 4578102 ($100,919) and 4578103 ($549,916). <a className="underline" href="https://www.medinatx.gov/upload/page/0086/docs/Financial/Annual%20Financial%20Report%202025.pdf#page=107">Audited financial report, state-award schedule</a>.</dd></div>
          <div><dt className="font-bold">Eagle Pass — $189,612</dt><dd>FY2025 expenditure across OLS awards 4390402 ($181,618) and 4390403 ($7,994); its $82,052 border-zone fire department award expenditure is separately reported. <a className="underline" href="https://www.eaglepasstx.gov/DocumentCenter/View/4300/FY2025-City-of-Eagle-Pass-Audit-Report-PDF?bidId=#page=83">City FY2025 audit, state-award schedule</a>.</dd></div>
          <div><dt className="font-bold">Gonzales County — $216,152</dt><dd>FY2025 OLS award expenditure; the same schedule separately lists $54,995 under the Local Border Security Program. <a className="underline" href="https://newtools.cira.state.tx.us/upload/page/2437/docs/Financials/CAFR/Gonzales%20County%202025%20Financials.pdf#page=88">County FY2025 financial report</a>.</dd></div>
        </dl>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">These are selected, independently sourced examples, not a statewide census. Some local awards originate in state appropriations; adding them to the state total would risk double counting. A complete county comparison requires every participating jurisdiction's grant and expenditure records.</p>
      </section>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <a href={csvHref} download="texas-border-security-funding-2024-2027.csv" className="rounded-lg border bg-background p-4 text-sm hover:border-primary"><span className="font-semibold text-primary">Download KTR CSV</span><p className="mt-1 text-xs leading-5 text-muted-foreground">13 agency rows plus measure, primary source URLs and review date.</p></a>
        <SourceLink href={BORDER_SECURITY_GAA_2026_27_URL} label="2026–27 GAA" note="Enacted Article IX, printed p. IX-42: funding table and semiannual reporting." />
        <SourceLink href={BORDER_SECURITY_FISCAL_SIZEUP_2026_27_URL} label="2026–27 Fiscal Size-Up" note="LBB explanation of major border-security funding and agencies." />
        <SourceLink href={BORDER_SECURITY_HISTORICAL_EXPENDITURE_URL} label="LBB expenditure history" note="Historical appropriation-versus-agency-reported expenditure comparison." />
        <SourceLink href={BORDER_SECURITY_REIMBURSEMENT_CONTEXT_URL} label="Certification Revenue Estimate" note="Comptroller treatment of uncertain federal border-security reimbursement." />
      </div>
      <div id="dataset-use" className="mt-4 scroll-mt-24 rounded-lg border bg-background p-4 text-sm leading-6"><h3 className="font-semibold">Dataset use terms</h3><p className="mt-1 text-muted-foreground">The CSV is available without payment for personal reference. Keep TX Red’s <a className="font-semibold text-primary underline" href="/terms-of-service">Terms of Service</a> govern use of its original protected materials; reproduction or commercial republication of protected material requires permission except where lawful. This notice does not restrict lawful use of the public-source facts or official records and does not grant additional rights to protected site content.</p></div>
      <p className="mt-3 text-xs"><a href={BORDER_SECURITY_GAA_2024_25_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">2024–25 GAA comparison source (printed p. IX-40)</a></p>

      <aside className="mt-5 border-l-2 border-primary/40 pl-4 text-xs leading-5 text-muted-foreground"><strong className="text-foreground">Methodology:</strong> Figures use nominal dollars and the source publication’s reporting period. For a reproducible comparison, retain the CSV source columns and measure label. Do not combine grant pass-throughs with state totals or subtract federal approvals before a receipt is verified.</aside>
      <aside className="mt-4 rounded-lg border bg-background p-4 text-sm leading-6"><h3 className="font-semibold">Research and corrections</h3><p className="mt-2">Keep TX Red Data Desk is an organizational editorial byline, not an independent auditor. The comparisons use enacted budget schedules, agency records and selected audited local reports. See our <a href="/editorial-standards" className="text-primary underline">editorial standards</a> and <a href="/about" className="text-primary underline">publisher information</a>. Report a source or calculation error to <a href="mailto:corrections@keeptxred.com" className="text-primary underline">corrections@keeptxred.com</a>.</p></aside>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">Agency CSV budget data reviewed {BORDER_SECURITY_DATA_REVIEWED_AT}; spending and reimbursement sources reviewed {BORDER_SECURITY_SOURCE_REVIEWED_AT}. The reimbursement timeline is reviewed every 30 days; no balance is presented as live.</p>
    </section>
  );
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="rounded-lg border bg-background p-4"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{label}</p><p className="mt-2 font-display text-2xl tracking-tight text-primary">{value}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{note}</p></div>;
}

function SourceLink({ href, label, note }: { href: string; label: string; note: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="rounded-lg border bg-background p-4 text-sm hover:border-primary"><span className="font-semibold text-primary">{label}</span><p className="mt-1 text-xs leading-5 text-muted-foreground">{note}</p></a>;
}

export default BorderSecuritySpendingPanel;
