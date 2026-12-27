import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { legislatureSeo } from "@/lib/legislature-seo";

const db = supabase as any;
export function committeesIndexHead() {
  return legislatureSeo({
    title: "Texas House & Senate Committees",
    description: "Find Texas House, Senate and joint legislative committees, official membership and hearing records, and how committee referrals and votes fit into the bill process.",
    path: "/texas-legislature/committees",
    breadcrumb: "Legislative committees",
  });
}

export const Route = createFileRoute("/texas-legislature/committees/")({
  loader: async () => { const { data, error } = await db.from('legislative_committees').select('*').order('chamber').order('committee_name'); if (error) throw error; return { committees: data ?? [] }; },
  head: committeesIndexHead,
  component: Committees,
});

function Committees() {
  const { committees } = Route.useLoaderData();
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link to="/">Home</Link> / <Link to="/texas-legislature">Texas Legislature</Link> / Committees
      </nav>
      <header className="mt-6 rounded-2xl border bg-card p-6 sm:p-8">
        <h1 className="text-4xl font-bold">Texas House and Senate legislative committees</h1>
        <p className="mt-3 text-lg text-muted-foreground">Find committee records connected to referred bills, legislative actions, members and related coverage. Texas House, Senate and joint committees have distinct roles and may be organized differently by session.</p>
        <p className="mt-4 leading-7">Committees examine proposed legislation, hear testimony and may report a measure to their chamber. A committee referral is not approval; a favorable report is not final chamber passage or enactment. Check the matching legislative session, action date and bill history before drawing a conclusion.</p>
      </header>
      <section className="mt-8 rounded-2xl border bg-card p-5 sm:p-6" aria-labelledby="committee-primary-records">
        <h2 id="committee-primary-records" className="text-2xl font-bold">Find the official committee records</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 leading-7">
          <li><a href="https://capitol.texas.gov/Committees/CommitteesMbrs.aspx?Chamber=H" className="font-semibold text-primary underline underline-offset-4">Texas House committee directory</a> — Select the legislature and open the corresponding standing, select and investigating committee record.</li>
          <li><a href="https://senate.texas.gov/committees.php" className="font-semibold text-primary underline underline-offset-4">Texas Senate committees</a> — Browse Senate committee assignments and each committee's official meetings, reports and legislative records. The lieutenant governor appoints senators to committees.</li>
          <li><a href="https://capitol.texas.gov/" className="font-semibold text-primary underline underline-offset-4">Texas Legislature Online</a> — Match the session and committee to hearing notices, minutes, witness lists and the bill's recorded actions.</li>
          <li><a href="https://capitol.texas.gov/Committees/MeetingsHouse.aspx" className="font-semibold text-primary underline underline-offset-4">House and joint committee meeting records</a> — Check upcoming notices or review earlier schedules, minutes and witness lists by date or committee.</li>
        </ul>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">The available Keep TX Red directory records below are not a certified live roster. Appointments, names and schedules can change between sessions; verify the relevant chamber's current or archived records. The official links above are the starting points, not a claim that every appointment or hearing has been independently checked.</p>
        <p className="mt-4 text-sm leading-6"><Link to="/texas-government/reference/$slug" params={{ slug: "how-to-read-a-texas-bill" }} className="font-semibold text-primary underline underline-offset-4">How to read a Texas bill and its actions</Link> · <Link to="/texas-legislature" className="font-semibold text-primary underline underline-offset-4">Texas Legislature reference</Link> · <Link to="/editorial-standards" className="font-semibold text-primary underline underline-offset-4">Editorial standards</Link> · <Link to="/contact" className="font-semibold text-primary underline underline-offset-4">Report a factual correction</Link></p>
      </section>
      <section className="mt-8" aria-labelledby="committee-directory-heading">
        <h2 id="committee-directory-heading" className="text-2xl font-bold">Available committee directory records</h2>
        {committees.length === 0 ? <p className="mt-4 text-muted-foreground">No directory records were returned. Use the official House and Senate sources above; this does not mean Texas has no committees.</p> : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {committees.map((committee: any) => <a key={committee.id} href={`/texas-legislature/committees/${committee.committee_slug}`} className="rounded-xl border bg-card p-5 hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><p className="text-xs font-bold uppercase text-primary">{committee.chamber}</p><h3 className="mt-2 text-xl font-bold">{committee.committee_name}</h3>{committee.description ? <p className="mt-2 text-sm text-muted-foreground">{committee.description}</p> : null}</a>)}
          </div>
        )}
      </section>
    </main>
  );
}
