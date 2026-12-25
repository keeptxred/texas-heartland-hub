import { createFileRoute } from "@tanstack/react-router";
import { PageHero, SectionCard } from "@/components/page-hero";
import { CitationTrustPanel } from "@/components/authority/CitationTrustPanel";

const VOTE_TEXAS_REGISTER = "https://www.votetexas.gov/register-to-vote/";
const VOTE_TEXAS_FAQ = "https://www.votetexas.gov/faq/index.html";
const SOS_ID_GUIDANCE = "https://www.votetexas.gov/voting/need-id";
const SOS_STATUS = "https://teamrv-mvp.sos.texas.gov/MVP/mvp.do";
const ELECTION_CALENDAR = "https://www.sos.texas.gov/elections/important-election-dates";
const UPDATE_REGISTRATION = "https://www.votetexas.gov/register-to-vote/update-voter-registration";
const REGISTRATION_FAQ = "https://www.votetexas.gov/faq/registration";
const REGISTRATION_REVIEWED = "2026-12-08";
const REGISTRATION_UPDATED = "2026-12-24";
const FILING_REVIEWED = "2026-12-21";
const REGISTRATION_CODE = "https://tcss.legis.texas.gov/resources/EL/htm/EL.13.htm";
const INCOMPLETE_NOTICE = "https://www.sos.texas.gov/sites/default/files/form-library/documents/21-27f.pdf";
const MAY_2027_ELECTION = "https://www.sos.texas.gov/election-advisories/may-1-2027-election";
const MOVED_WITHIN_COUNTY = "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2025-16";
const REGISTRATION_FUNDAMENTALS = "https://www.sos.texas.gov/sites/default/files/form-library/documents/voter-reg-fundamental.pdf";

export const Route = createFileRoute("/register-to-vote")({
  head: () => ({
    meta: [
      { title: "Register to Vote in Texas: Eligibility, Deadlines & Status" },
      { name: "description", content: "Texas voter registration requirements, how to apply, update a registration, check your status and find official election deadlines." },
      { name: "robots", content: "index,follow,max-image-preview:large,max-snippet:-1" },
      { property: "og:title", content: "Register to Vote in Texas" },
      { property: "og:description", content: "Texas registration rules, official application links, status lookup and election-specific deadlines." },
    ],
    links: [{ rel: "canonical", href: "https://keeptxred.com/register-to-vote" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Register to Vote in Texas",
        url: "https://keeptxred.com/register-to-vote",
        dateModified: REGISTRATION_UPDATED,
        isBasedOn: [VOTE_TEXAS_REGISTER, VOTE_TEXAS_FAQ, SOS_ID_GUIDANCE, ELECTION_CALENDAR, UPDATE_REGISTRATION, REGISTRATION_FAQ, MAY_2027_ELECTION, MOVED_WITHIN_COUNTY, REGISTRATION_FUNDAMENTALS, REGISTRATION_CODE, INCOMPLETE_NOTICE],
        about: { "@type": "Thing", name: "Texas voter registration" },
      }),
    }],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  return (
    <>
      <PageHero eyebrow="Texas Elections" title="REGISTER" highlight="TO VOTE" description="Use the current Texas Secretary of State rules and official portals below to register, verify your status, and prepare to vote." />
      <div className="mx-auto max-w-5xl px-4 py-14">
        <section className="mb-8 rounded-2xl border bg-card p-6" aria-labelledby="current-deadline">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Registration deadline rule</p>
          <h2 id="current-deadline" className="mt-2 text-3xl font-bold">Register at least 30 days before the election</h2>
          <p className="mt-3 leading-7 text-muted-foreground">Texas generally requires registration by the 30th day before Election Day. For local elections held on Saturday, May 1, 2027, the Secretary of State lists Thursday, April 1, 2027 as the registration and effective address-change deadline. If mailing the application, a postmark by that deadline is timely; allow enough time to obtain it. A local or special election can have a different date. Confirm which election applies to your address.</p>
          <a className="mt-4 inline-block font-semibold text-primary underline underline-offset-4" href={VOTE_TEXAS_REGISTER} target="_blank" rel="noopener noreferrer">Check the official registration page →</a>
          <a className="mt-4 block font-semibold text-primary underline underline-offset-4" href={MAY_2027_ELECTION} target="_blank" rel="noopener noreferrer">Official May 1, 2027 election law calendar →</a>
          <a className="mt-4 block font-semibold text-primary underline underline-offset-4" href={ELECTION_CALENDAR} target="_blank" rel="noopener noreferrer">All official election dates →</a>
          <p className="mt-3 text-xs text-muted-foreground">Filing, deadline and move-after-deadline guidance checked <time dateTime={FILING_REVIEWED}>December 21, 2026</time>.</p>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <SectionCard title="Are You Eligible?">
            <ul className="list-disc space-y-1 pl-5">
              <li>U.S. citizen.</li>
              <li>Resident of the Texas county where you submit the application.</li>
              <li>At least 17 years and 10 months old when you apply, and 18 by Election Day.</li>
              <li>Not finally convicted of a felony, unless you have completed the punishment, including incarceration, parole, supervision or probation, or have been pardoned or otherwise released from the disability to vote.</li>
              <li>Not finally adjudged totally mentally incapacitated, or partially mentally incapacitated without the right to vote, by a court exercising probate jurisdiction.</li>
            </ul>
            <a className="mt-3 inline-block text-sm font-semibold text-primary underline" href={VOTE_TEXAS_FAQ} target="_blank" rel="noopener noreferrer">Official eligibility and registration FAQ →</a>
          </SectionCard>

          <SectionCard title="How to Register">
            <ol className="list-decimal space-y-2 pl-5">
              <li>Start with the official Texas voter-registration application at <a className="text-primary underline" href={VOTE_TEXAS_REGISTER} target="_blank" rel="noopener noreferrer">VoteTexas.gov</a>.</li>
              <li>If you complete the standard online application form, print, sign and send the completed application to your county voter registrar. The online form by itself does not complete a new registration.</li>
              <li>You can also obtain an application from your county voter registrar and other locations identified by the Secretary of State. If submitting by fax, the registrar must receive the copy with the original signature within four business days after the fax is received for the fax date to count as the filing date. Ordinary email is not a valid submission method. See <a className="text-primary underline" href={REGISTRATION_FUNDAMENTALS}>official registration fundamentals</a>.</li>
              <li>Eligible people may also register when renewing, replacing or updating a Texas driver license or state identification card through DPS. Check the official online options; filling out the standalone application is not the same as submitting it.</li>
              <li>An approved registration generally takes effect on the later of the 30th day after submission or your 18th birthday. For early voting, it is effective if it will be effective on Election Day. See <a className="text-primary underline" href="https://tcss.legis.texas.gov/resources/EL/htm/EL.13.htm">Election Code §13.143</a>; weekend and holiday exceptions may apply. Verify your record through the state portal.</li>
            </ol>
          </SectionCard>

          <SectionCard title="Photo ID for In-Person Voting">
            <p className="mb-3 text-sm text-muted-foreground">Registration and in-person voter identification are separate steps. Texas currently lists seven acceptable photo IDs for voters who possess one:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Texas Driver License issued by DPS.</li>
              <li>Texas Election Identification Certificate issued by DPS.</li>
              <li>Texas Personal Identification Card issued by DPS.</li>
              <li>Texas Handgun License issued by DPS.</li>
              <li>U.S. Military Identification Card containing the voter&apos;s photograph.</li>
              <li>U.S. Citizenship Certificate containing the voter&apos;s photograph.</li>
              <li>U.S. Passport, book or card.</li>
            </ul>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">A voter who does not possess and cannot reasonably obtain one of the approved photo IDs may be able to use the state&apos;s Reasonable Impediment Declaration process with supporting identification. Check the official rules before voting.</p>
            <a className="mt-3 inline-block text-sm font-semibold text-primary underline" href={SOS_ID_GUIDANCE} target="_blank" rel="noopener noreferrer">Official Texas voter-ID guidance →</a>
          </SectionCard>

          <SectionCard title="Check or Update Your Record">
            <p>Verify your registration before an election, especially after a move or name change. The Secretary of State&apos;s My Voter Portal shows your statewide registration record and election information.</p>
            <a className="mt-3 inline-block bg-primary px-4 py-2 text-xs font-bold uppercase tracking-widest text-primary-foreground" href={SOS_STATUS} target="_blank" rel="noopener noreferrer">SOS Status Lookup →</a>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">Use the state&apos;s official update service after a move or name change. If you moved to a different county, your registration must be updated for your new county of residence. Check the new county and precinct in the state portal, rather than assuming a driver-license address change automatically updated your voting record.</p>
          </SectionCard>
        </div>

        <section className="mt-8 rounded-2xl border bg-card p-6" aria-labelledby="moved-after-deadline">
          <h2 id="moved-after-deadline" className="text-2xl font-bold">What if I moved after the registration deadline?</h2>
          <p className="mt-3 leading-7">A late address change and a first-time registration are different situations. The options below apply to previously registered voters who otherwise qualify. They do not create same-day registration or guarantee an individual ballot.</p>
          <ul className="mt-3 list-disc space-y-3 pl-5 leading-7">
            <li><strong>Same county:</strong> You may still qualify to vote based on your former registered precinct after completing a Statement of Residence. For a city, school district or other local election, you must still live in the jurisdiction or territory covered by that election. Ask the county elections office which polling place and ballot apply.</li>
            <li><strong>Different county:</strong> If your new county registration is not effective for the election, ask whether you qualify for a limited ballot. This option is available only during early voting at the main early voting location in the new county, not on Election Day. It does not include every contest from either county.</li>
          </ul>
          <a href={MOVED_WITHIN_COUNTY} className="mt-4 inline-block font-semibold text-primary underline underline-offset-4">Secretary of State advisory on moves and limited ballots →</a>
        </section>

        <section className="mt-8 rounded-2xl border bg-card p-6" aria-labelledby="registration-incomplete">
          <h2 id="registration-incomplete" className="text-2xl font-bold">What if your voter registration application is incomplete?</h2>
          <p className="mt-3 leading-7">An application returned for missing information is not the same as a completed, approved registration. The county voter registrar’s notice should explain the reason. Under Election Code §13.002(c)(8), the application asks for a Texas driver license or personal identification card number; if neither was issued, it asks for the last four digits of your Social Security number, or a statement that none of those numbers has been issued to you. Follow the official form instructions rather than inventing a number.</p>
          <p className="mt-3 leading-7">For a rejection solely because the application is incomplete, §13.073(c) preserves the original submission date for calculating registration effectiveness if the registrar receives the completed application no later than the 10th day after the written notice was delivered or the incomplete application was returned in person, as applicable. This deadline is for receipt, not merely a postmark. A challenge to eligibility or another rejection reason may have a different procedure.</p>
          <p className="mt-3 leading-7">For example, an applicant who originally submitted before the 30-day cutoff but receives an incomplete-application notice should promptly ask the registrar how to correct the missing item and confirm the resulting effective date. The ten-day rule does not guarantee approval, establish eligibility, or create a new general registration deadline. Do not send identification numbers to this website.</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-primary">
            <a href={REGISTRATION_CODE} className="underline">Official Election Code, Chapter 13 (§§13.002 and 13.073)</a>
            <a href={INCOMPLETE_NOTICE} className="underline">Secretary of State’s standard notice of incomplete registration (PDF)</a>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Focused incomplete-application guidance checked <time dateTime={REGISTRATION_UPDATED}>December 24, 2026</time>.</p>
        </section>

        <section className="mt-8 rounded-2xl border bg-card p-6" aria-labelledby="registration-next-steps">
          <h2 id="registration-next-steps" className="text-2xl font-bold">Which office can resolve a registration problem?</h2>
          <p className="mt-3 leading-7">If your record is missing, your certificate has not arrived, or your address is wrong, contact the voter registrar in your county of residence. If you are already registered and moved, use the official update instructions; if an election is close, ask the registrar which options apply to your circumstances. For ballot and polling-place questions, consult the local election office.</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-primary">
            <a href="/county-elections" className="underline">Find county election offices</a>
            <a href="/texas-politics" className="underline">Texas political history and civic resources</a>
            <a href="/news/texas-voter-registration-guide" className="underline">Voter registration and ID explainer</a>
            <a href={UPDATE_REGISTRATION} className="underline">Official registration update options</a>
            <a href={REGISTRATION_FAQ} className="underline">Official registration FAQ</a>
          </div>
        </section>

        <CitationTrustPanel
          className="mt-8"
          sources={[
            { name: "VoteTexas — Register to Vote", url: VOTE_TEXAS_REGISTER, note: "Registration deadline rule and application guidance." },
            { name: "VoteTexas — Frequently Asked Questions", url: VOTE_TEXAS_FAQ, note: "Registration effectiveness and eligibility." },
            { name: "Texas Secretary of State — Acceptable Forms of Identification", url: SOS_ID_GUIDANCE, note: "State voter-identification reference." },
            { name: "Secretary of State — Important Election Dates", url: ELECTION_CALENDAR, note: "Check election-specific dates, including special and runoff elections." },
            { name: "VoteTexas — Update your voter registration", url: UPDATE_REGISTRATION, note: "Address and name changes and eligible DPS registration transactions." },
            { name: "VoteTexas — Registration FAQ", url: REGISTRATION_FAQ, note: "County registrar and registration status questions." },
            { name: "Secretary of State — May 1, 2027 Election Law Calendar", url: MAY_2027_ELECTION, note: "April 1 registration and address-change deadline for that election." },
            { name: "Secretary of State — Election Advisory 2025-16", url: MOVED_WITHIN_COUNTY, note: "Same-county fail-safe procedures and different-county limited ballots during early voting." },
            { name: "Secretary of State — Voter Registration Fundamentals", url: REGISTRATION_FUNDAMENTALS, note: "Filing methods, original signature and fax delivery requirements." },
            { name: "Texas Election Code, Chapter 13", url: REGISTRATION_CODE, note: "Required application information and incomplete-application filing-date protection." },
            { name: "Secretary of State — Notice of Incomplete Information", url: INCOMPLETE_NOTICE, note: "Prescribed registrar notice explaining how to correct missing registration information." },
          ]}
          methodology="Keep TX Red treats the Texas Secretary of State and VoteTexas as the controlling public sources for statewide voter-registration and voter-identification guidance. Election deadlines are date-sensitive and should be rechecked against the official election calendar before each election."
          lastVerified={`${REGISTRATION_REVIEWED} (general guide; filing, deadline and move guidance separately checked December 21, 2026; incomplete-application guidance checked December 24, 2026)`}
          title="Voter registration sources and verification"
        />
      </div>
    </>
  );
}
