import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero, SectionCard } from "@/components/page-hero";
import { US_SENATORS, STATE_LEADERSHIP } from "@/data/representatives";
import { PageExpansion } from "@/components/page-expansion";
import { CitationTrustPanel } from "@/components/authority/CitationTrustPanel";

const HB2_NOTICE = "https://capitol.texas.gov/tlodocs/89R/schedules/html/C4002025030608001.htm";
const HB2_MINUTES = "https://capitol.texas.gov/tlodocs/89R/minutes/html/C4002025030608001.htm";
const TLO_CONTACT = "https://capitol.texas.gov/resources/contactText.aspx";
const TLO_FAQ = "https://capitol.texas.gov/resources/FAQ.aspx";
const WHO_REPRESENTS_ME = "https://wrm.capitol.texas.gov/";
const TLO_COMMITTEES = "https://capitol.texas.gov/Committees/Membership.aspx";
const HOUSE_WITNESS = "https://www.house.texas.gov/committees/witness-registration";
const TLO_HOME = "https://capitol.texas.gov/Home.aspx";

// Only publish phone channels verified on current official contact pages.
// The Comptroller has service-specific lines, so link its directory instead.
const OFFICE_CONTACTS: Record<string, { url: string; phone?: string }> = {
  "John Cornyn": { url: "https://www.cornyn.senate.gov/contact-john-cornyn/", phone: "(202) 224-2934" },
  "Ted Cruz": { url: "https://www.cruz.senate.gov/contact", phone: "(202) 224-5922" },
  Governor: { url: "https://gov.texas.gov/contact", phone: "(512) 463-2000" },
  "Lieutenant Governor": { url: "https://www.ltgov.texas.gov/contact/", phone: "(512) 463-0001" },
  "Attorney General": { url: "https://www.texasattorneygeneral.gov/contact-us", phone: "(512) 463-2100" },
  Comptroller: { url: "https://comptroller.texas.gov/about/contact/" },
  "Agriculture Commissioner": { url: "https://texasagriculture.gov/Home/ContactUs.aspx", phone: "(512) 463-7476" },
  "Land Commissioner": { url: "https://www.glo.texas.gov/open-government/glo-agency-directory", phone: "(800) 998-4456" },
};

const CONTACT_STRUCTURED_DATA = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Contact Your Texas Legislators",
  url: "https://keeptxred.com/contact-legislators",
  dateModified: "2026-12-17",
  isBasedOn: [TLO_CONTACT, TLO_FAQ, WHO_REPRESENTS_ME, TLO_COMMITTEES, HOUSE_WITNESS, HB2_NOTICE, HB2_MINUTES],
}).replace(/</g, "\\u003c");

export const Route = createFileRoute("/contact-legislators")({
  head: () => ({
    meta: [
      { title: "Contact Texas Legislators: Official Channels | Keep TX Red" },
      { name: "description", content: "Find your Texas lawmakers, use official Legislature contact channels, prepare a concise bill-specific message, and locate House committee witness-registration guidance." },
      { name: "robots", content: "index,follow,max-image-preview:large,max-snippet:-1" },
      { property: "og:title", content: "Contact Your Texas Legislators" },
      { property: "og:description", content: "Official Texas Legislature contact and committee links, member directory access, and a practical constituent message template." },
    ],
    links: [{ rel: "canonical", href: "https://keeptxred.com/contact-legislators" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <>
      <script id="contact-legislators-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: CONTACT_STRUCTURED_DATA }} />
      <PageHero eyebrow="Texas Legislature" title="CONTACT YOUR" highlight="LEGISLATORS" description="Find the right member or committee, identify the bill or issue, and use an official contact channel. Keep the message specific enough that an office can understand exactly what you are asking for." />
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-14">
        <SectionCard title="Start With the Right Office">
          <p>Texas Legislature Online directs people who want to request legislative action or express an opinion on an issue to identify their representatives and use member contact information. For committee-specific questions, use the House or Senate committee pages. Use your street address in the official lookup to resolve a district when a ZIP code crosses district boundaries. The Legislature Online website feedback form is for website issues; it does not deliver a constituent message to legislators or committees.</p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
            <a href="/find-representative" className="text-primary underline underline-offset-4">Find who represents you →</a>
            <a href={WHO_REPRESENTS_ME} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Official address-based district lookup ↗</a>
            <a href={TLO_CONTACT} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Official TLO contact guidance ↗</a>
            <a href={TLO_COMMITTEES} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Official committee directory ↗</a>
          </div>
        </SectionCard>

        <SectionCard title="A Concise Constituent Script">
          <p className="border-l-4 border-primary pl-4 italic">
            "Hi, my name is [Name], and I live in [City / ZIP]. I&apos;m contacting [Senator / Representative Last Name] about [Bill Number or specific issue]. I&apos;m asking the member to <strong>support / oppose / review</strong> [specific action]. This matters to me because [one short reason]. Could you tell me the member&apos;s current position or the best place to follow up? Thank you."
          </p>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">A bill number, committee name, district, and concise request make the message easier to route. Do not assume any particular contact method guarantees a response or changes a vote.</p>
        </SectionCard>

        <SectionCard title="Phone, Written Message, or Committee Hearing?">
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>Phone:</strong> useful when you want to speak with or leave a concise message for the member&apos;s office.</li>
            <li><strong>Official contact form or email:</strong> useful when you need to include a bill number, supporting details, or a written record of your message. Not every legislator accepts email feedback; check the member’s official page for the available method. See the <a href={TLO_FAQ} className="text-primary underline">Legislature FAQ</a>.</li>
            <li><strong>Committee:</strong> if the issue is before a committee, use the committee page for hearing notices, clerk information, membership, and related records.</li>
            <li><strong>House testimony:</strong> the Texas House uses electronic witness registration for committee hearings. Creating an online witness profile in advance does not register you for a specific hearing item. The House instructs witnesses to complete item-specific registration on site using Capitol Extension kiosks or the Capitol public Wi-Fi; availability is controlled by the committee clerk. Check the hearing notice and bring the correct bill number and committee information before traveling.</li>
          </ul>
          <a href={HOUSE_WITNESS} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">Official House witness-registration guidance →</a>
        </SectionCard>

        <SectionCard title="Worked example: Read the hearing notice, then check what happened">
          <p>The House Public Education Committee's March 6, 2025 notice listed 89th Regular Session HB 2 for public testimony. It set that hearing's speaking limit at two minutes per witness and offered Texas residents a separate option to submit electronic comments until adjournment. Creating a witness profile was not the same as registering to speak, and submitting written comments was not in-person testimony.</p>
          <p className="mt-3">The notice tells you what was scheduled and which options were available at the time. The minutes document testimony and show HB 2 was left pending that day. Neither record alone establishes the bill's final disposition. This is a closed hearing, not a current signup link. For a new hearing, read its own notice instead of carrying these limits or deadlines forward.</p>
          <p className="mt-3 text-sm"><a href={HB2_NOTICE} className="text-primary underline">March 6 hearing notice</a> · <a href={HB2_MINUTES} className="text-primary underline">March 6 committee minutes</a> · Records checked <time dateTime="2026-12-17">December 17, 2026</time>.</p>
        </SectionCard>

        <section className="border-2 border-foreground/10 bg-card p-6 md:p-7" aria-labelledby="direct-lines">
          <h2 id="direct-lines" className="mb-4 font-display text-3xl tracking-tight">Other Statewide and Federal Offices</h2>
          <p className="mb-5 text-sm leading-6 text-muted-foreground">These are selected statewide and federal offices, not your local state House or Senate member. The linked official contact pages list available contact channels. Confirm the appropriate department and current number before calling; where an agency has service-specific phone numbers, use its contact directory. Use the full directory to find the lawmaker for your district.</p>
          <div className="grid gap-4 text-sm md:grid-cols-2">
            {[...US_SENATORS, ...STATE_LEADERSHIP].map((r) => {
              const contact = OFFICE_CONTACTS[r.office] ?? OFFICE_CONTACTS[r.name];
              return (
              <div key={r.name} className="flex justify-between gap-4 border-b border-foreground/10 pb-2">
                <div>
                  <a href={contact?.url ?? r.website} className="font-semibold text-primary underline underline-offset-4">{r.name} — official contact</a>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">{r.office}</p>
                </div>
                {contact?.phone && <a href={`tel:+1${contact.phone.replace(/\D/g, "")}`} aria-label={`Call ${r.name}’s office`} className="whitespace-nowrap font-mono text-sm text-primary underline">{contact.phone}</a>}
              </div>
            ); })}
          </div>
          <Link to="/representatives" className="mt-5 inline-block text-xs font-bold uppercase tracking-widest text-primary hover:underline">Full Directory →</Link>
        </section>

        <PageExpansion
          perspectiveTitle="A Better Way to Prepare Before You Contact an Office"
          perspective={<>The most defensible way to make a legislative contact useful is to identify the correct office, name the bill or policy question, state the action you want, and verify the legislative status before you call or write. Texas Legislature Online provides the official bill, committee, calendar, member, and hearing records needed to do that preparation.</>}
          blocks={[
            { heading: "Verify the bill first", body: <>Open the bill record and confirm the bill number, chamber, author or sponsor, current status, and committee referral. A message about the wrong bill number or an old version is harder for an office to act on.</> },
            { heading: "Contact the member who represents you", body: <>Use the representative lookup or member directory to identify your own district&apos;s lawmakers. If your question concerns a committee proceeding, the official committee page also provides membership and clerk information.</> },
            { heading: "Follow committee notices", body: <>Committee hearing notices can change. Use Texas Legislature Online for the current date, time, location, agenda, and later records such as minutes or witness lists rather than relying on a copied schedule.</> },
            { heading: "Prepare testimony from the official hearing record", body: <>For Texas House committee testimony, review the House witness-registration instructions and the hearing notice. Bring the correct bill number and committee information and follow the committee clerk&apos;s registration process.</> },
            { heading: "Keep advocacy claims separate from official facts", body: <>You can make a forceful argument without presenting undocumented claims about how offices count calls, which day of the week is most persuasive, or how many contacts will change a vote. Use official records for process claims and clearly label opinion as opinion.</> },
          ]}
          faqs={[
            { q: "How do I find my Texas legislators?", a: <>Use the <a href="/find-representative" className="text-primary underline">Find Your Representative</a> tool, then verify the member&apos;s official contact information.</> },
            { q: "Where should I ask about a committee hearing?", a: <>Use the official House or Senate committee page. Texas Legislature Online specifically directs legislative-issue questions to members and relevant committees rather than its website feedback form.</> },
            { q: "How do I testify at a Texas House committee hearing?", a: <>The House uses electronic witness registration. Review the official witness-registration page and the specific hearing notice because registration is tied to the committee hearing.</> },
            { q: "Can I track a bill before contacting an office?", a: <>Yes. Use <a href="/bills" className="text-primary underline">KTR&apos;s bill search</a> for an organized record and Texas Legislature Online for the controlling official documents, calendars, and actions.</> },
          ]}
          summary={<>Identify the right legislator or committee, verify the current bill record, make one specific request, and use the official contact or hearing process. That advice is durable because it is grounded in the Legislature&apos;s published process rather than undocumented claims about office behavior.</>}
          related={[
            { to: "/find-representative", label: "Find your Texas representative" },
            { to: "/representatives", label: "Full directory of Texas representatives" },
            { to: "/bills", label: "Track Texas legislation" },
            { to: "/register-to-vote", label: "Register to vote in Texas" },
          ]}
        />

        <section className="rounded-xl border bg-card p-5" aria-label="Legislative questions versus constituent services"><h2 className="font-display text-2xl">Legislative questions versus constituent services</h2><p className="mt-3 text-sm leading-7">An issue about a pending state bill belongs with the relevant state legislative office or committee; a federal agency case belongs with a federal congressional office or the agency involved. A local tax, utility or school issue may instead belong with the responsible local body. Verify the office and use its official contact channel. Do not send sensitive case documents to a public hearing or a general website feedback address.</p><p className="mt-3 text-sm"><a href="/texas-government" className="text-primary underline">Texas government authority directory</a> · <a href="/texas-government/reference/how-to-read-a-texas-bill" className="text-primary underline">Bill research guide</a> · <a href="https://capitol.texas.gov/resources/contactText.aspx" className="text-primary underline">Official legislative contact guidance</a></p></section>

        <CitationTrustPanel
          sources={[
            { name: "Texas Legislature Online — Contact", url: TLO_CONTACT, note: "Official guidance for contacting members or committees about legislative issues." },
            { name: "Texas Legislature Online — Frequently asked questions", url: TLO_FAQ, note: "Official guidance on district lookup and which legislators provide email feedback." },
            { name: "Texas Legislative Council — Who Represents Me?", url: WHO_REPRESENTS_ME, note: "Official address-based district and officeholder lookup." },
            { name: "Texas Legislature Online — Committees", url: TLO_COMMITTEES, note: "Official committee membership, meetings, notices and records." },
            { name: "Texas House — Witness Registration", url: HOUSE_WITNESS, note: "Official House committee witness-registration process." },
            { name: "Texas Legislature Online", url: TLO_HOME, note: "Official bills, calendars, committees, journals and legislative records." },
          ]}
          methodology="Keep TX Red uses official Legislature sources for contact, committee and witness-registration process claims. The sample script is practical editorial guidance, not a claim that any particular method, timing or volume of contacts will produce a legislative outcome."
          lastVerified="December 3, 2026"
          title="Legislator contact sources and methodology"
        />
      </div>
    </>
  );
}
