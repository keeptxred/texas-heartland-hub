import { createFileRoute, Link } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { buildSeo } from '@/lib/seo';
import { committeeDirectory, COMMITTEE_SOURCE } from '@/lib/committee-directory-reader';

const db = supabase as any;
export const Route = createFileRoute('/texas-legislature/committees/')({
  loader: async () => {
    const { data, error } = await db.from('legislative_committees').select('*').order('chamber').order('committee_name');
    if (error) throw error;
    return { committees: data ?? [] };
  },
  head: () => buildSeo({
    title: 'Texas Legislative Committees',
    description: 'Find Texas House and Senate committee records by chamber, verify hearing notices, witness lists, minutes and legislative actions.',
    path: '/texas-legislature/committees',
  }),
  component: Committees,
});
function Committees() {
  const { committees } = Route.useLoaderData();
  const { cards, excluded } = committeeDirectory(committees);
  return <main className="mx-auto max-w-6xl px-4 py-10">
    <nav className="text-sm text-muted-foreground" aria-label="Breadcrumb"><Link to="/">Home</Link> / <Link to="/texas-legislature">Texas Legislature</Link> / Committees</nav>
    <header className="mt-6 rounded-2xl border bg-card p-5 md:p-8">
      <h1 className="text-4xl font-bold">Texas legislative committees</h1>
      <p className="mt-3 text-lg text-muted-foreground">Explore synchronized committee records by chamber and verify the relevant session and hearing in official legislative records. A committee record from a prior session is not proof of a current committee assignment.</p>
      <a href={COMMITTEE_SOURCE} className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary underline">Official Texas Legislature committee resources</a>
    </header>
    <section aria-labelledby="directory-committee-list" className="mt-8">
      <h2 id="directory-committee-list" className="text-2xl font-bold">Committee records by chamber</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{cards.length} distinct chamber and committee identifiers in the retrieved records. Repeated session records are grouped; this is not a certified complete or current roster.</p>
      {excluded > 0 && <p className="mt-2 text-sm">Some retrieved records lack a usable committee identity and are not presented as links; use the official directory to verify.</p>}
      {cards.length === 0 && <p className="mt-4">No usable synchronized committee records were returned. Check the official directory above.</p>}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {cards.map(card => <article key={card.key} className="rounded-xl border bg-card p-5">
          <p className="text-xs font-bold uppercase text-primary">{card.chamber}</p>
          <h3 className="mt-2 text-xl font-bold">{card.name}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{card.sessionCount} distinct stored session identifiers · newest stored Legislature {card.newestLegislature}</p>
          {card.localHref
            ? <a href={card.localHref} className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary underline">Open linked committee profile</a>
            : <p className="mt-3 text-sm">This identifier is shared with another chamber, a differently named record, or an incomplete record. The local profile URL cannot distinguish them reliably; use the official committee source below.</p>}
          <a href={card.officialHref} className="mt-2 block min-h-11 py-2 text-sm font-semibold text-primary underline">Official {card.chamber} committee meetings and records</a>
        </article>)}
      </div>
    </section>
    <section aria-labelledby="committee-research" className="mt-10 rounded-xl border bg-card p-5 md:p-8">
      <h2 id="committee-research" className="text-2xl font-bold">Follow a committee hearing from notice to action</h2>
      <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7">
        <li>Record the Legislature, regular or called session, chamber, committee name and bill number. Similar names do not mean the same committee.</li>
        <li>Use the <a className="text-primary underline" href={COMMITTEE_SOURCE}>official committee menu</a> to locate the latest hearing notice. Check the date, location, agenda, participation instructions and any revisions before attending.</li>
        <li>After a hearing, read the minutes and witness list separately. The witness list can distinguish people who spoke from those who registered without speaking; written comments are another record.</li>
        <li>Check whether the measure was left pending, reported favorably or otherwise acted upon. A later committee vote may differ from the initial hearing outcome; the full legislative history establishes later steps, not the hearing notice alone.</li>
      </ol>
      <h3 className="mt-6 text-xl font-bold">Worked record: 89th regular-session HB 272</h3>
      <p className="mt-3 leading-7">The <a className="text-primary underline" href="https://capitol.texas.gov/tlodocs/89R/schedules/pdf/C3952025031710001.PDF#page=1">March 17, 2025 hearing notice</a> lists HB 272 before the House Pensions, Investments &amp; Financial Services Committee. The <a className="text-primary underline" href="https://capitol.texas.gov/tlodocs/89R/minutes/pdf/C3952025031710001.PDF#page=2">March 17 minutes</a> record testimony or registration and show that the bill remained pending, without objection. The <a className="text-primary underline" href="https://capitol.texas.gov/tlodocs/89R/publiccomments/meetings/C3952025031710001/C3952025031710001.pdf#page=1">public-comment compilation</a> lists two comments for HB 272; that count is not a witness count or committee vote.</p>
      <p className="mt-3 leading-7">One week later, the <a className="text-primary underline" href="https://capitol.texas.gov/tlodocs/89R/minutes/pdf/C3952025032410001.PDF#page=2">March 24 minutes</a> record a favorable report without amendments, with eight voting in favor, none against and one absent. The distinction: the first hearing did not establish that vote, and the later committee report did not itself enact the bill. The <a className="text-primary underline" href="https://capitol.texas.gov/tlodocs/89R/billtext/pdf/HB00272F.pdf#page=3">enrolled text certification</a> records subsequent House and Senate passage. Use the <Link className="text-primary underline" to="/texas-legislature">Legislature guide</Link> and <a className="text-primary underline" href="/texas-government/reference/how-to-read-a-texas-bill">bill research reference</a> to trace the remaining stages.</p>
      <p className="mt-3 text-sm text-muted-foreground">Historical worked record, not a current hearing schedule. Verify today's committee assignments and participation instructions directly with the appropriate chamber.</p>
    </section>
  </main>;
}
