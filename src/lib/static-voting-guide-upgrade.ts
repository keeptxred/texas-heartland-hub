type VotingGuideBody = {
  updated?: string;
  intro?: string[];
  sections?: Array<{ heading?: string; paragraphs?: string[]; bullets?: string[]; [key: string]: unknown }>;
  [key: string]: unknown;
};

const INTRO_FINGERPRINT = "This is the Keep TX Red voter guide for 2026";
const SUBSTANTIVE_UPDATED = "2026-12-22";
const CALENDAR = "https://www.sos.texas.gov/elections/important-election-dates";
const PRIMARY_DATES = "https://www.sos.texas.gov/elections/candidates-guide-2026";
const REGISTRATION = "https://www.votetexas.gov/register-to-vote/";
const REGISTRATION_UPDATE = "https://www.votetexas.gov/register-to-vote/update-voter-registration";
const VOTER_ID = "https://www.votetexas.gov/voting/need-id";
const MAIL_ELIGIBILITY = "https://tcss.legis.texas.gov/resources/SDocs/ELECTIONCODE.pdf#page=374";
const COUNTYWIDE = "https://www.sos.texas.gov/elections/find-current-election-information";
const RESULTS = "https://www.sos.texas.gov/elections/research-election-data";

export function applyVotingGuide2026Upgrade<T extends VotingGuideBody>(body: T): T {
  const isGuide = body.intro?.some(paragraph => paragraph.includes(INTRO_FINGERPRINT))
    && body.sections?.some(section => section.heading === "The 2026 Calendar")
    && body.sections?.some(section => section.heading?.startsWith("Mail Ballots"));
  if (!isGuide) return body;
  return {
    ...body,
    updated: SUBSTANTIVE_UPDATED,
    editorNote: "Historical 2026 election calendar, reviewed December 8, 2026 against official Texas election records and statutory eligibility rules; clarified early voting for voters turning 18 by Election Day and mail-ballot eligibility. December 22 adds a worked reading of the December 4 signed canvass and dated recount addendum. For future elections use the current registration and county election resources, not an elapsed deadline.",
    intro: [
      "Texas held its 2026 party primaries on March 3, primary runoffs on May 26 and general election for state and county officers on November 3. Those dates have passed. This guide preserves the 2026 timetable and explains how registration, identification, mail ballots and polling locations fit together.",
      "For an upcoming election, start with [Texas voter registration](/register-to-vote), [county election offices](/county-elections) and the [official election calendar](" + CALENDAR + "). For research about the completed 2026 contests, use the [state election results archive](" + RESULTS + "). Local runoff and special-election schedules can differ."
    ],
    sections: [
      {
        heading: "The 2026 Calendar",
        paragraphs: ["These dates describe the historical statewide primary and general-election cycle. They are not registration or voting deadlines for future elections. Candidate filing dates are included to distinguish when a candidate can seek a ballot place from when a resident must register to vote."],
        bullets: [
          "Tuesday, September 9, 2025 — first day to file for precinct chair in the 2026 primary.",
          "Saturday, November 8, 2025 — first day to file for other regularly scheduled primary-ballot offices.",
          "Monday, December 8, 2025 — primary candidate filing deadline at 6 p.m.",
          "Monday, February 2, 2026 — primary registration deadline.",
          "Tuesday, February 17 – Friday, February 27, 2026 — early voting by personal appearance for the March primary.",
          "Tuesday, March 3, 2026 — general primary.",
          "Saturday, May 2, 2026 — limited uniform election date for eligible local elections.",
          "Tuesday, May 26, 2026 — primary runoff.",
          "Monday, October 5, 2026 — registration deadline for the November general election.",
          "Monday, October 19 – Friday, October 30, 2026 — general-election early voting.",
          "Tuesday, November 3, 2026 — general election."
        ]
      },
      {
        heading: "How to Register",
        paragraphs: [
          "Texas generally requires an eligible resident to register in the county of residence by the 30th day before the election; weekends and legal holidays can affect the deadline. The ordinary standalone application must be completed, printed, signed and submitted to the registrar. A properly mailed application has statutory submission and postmark rules; it is not always required to arrive 30 days in advance.",
          "There are limited electronic pathways: qualifying driver-license or state-ID renewals, replacements and updates through DPS can include a registration option. Existing registered voters can use the official state service to change their name or address. See [the detailed Texas voter registration guide](/news/texas-voter-registration-guide) and the [state update service guidance](" + REGISTRATION_UPDATE + ").",
          "Age, citizenship, county residence and individual legal eligibility matter. Applicants may apply from age 17 years and 10 months and must be 18 by Election Day. Under Election Code §13.143(b), a registration effective on Election Day is also effective for early voting. A final felony conviction can affect eligibility until the full sentence is discharged or other statutory relief applies; particular court findings of incapacity can also affect eligibility. Contact your county registrar about individual circumstances."
        ]
      },
      {
        heading: "Accepted Photo ID at the Polls",
        paragraphs: [
          "A voter who possesses an accepted photo ID generally presents it for in-person voting. Registration and polling-place identification are separate requirements. Texas identifies seven forms: Texas driver license, election identification certificate, personal identification card or handgun license; U.S. military ID with photo; U.S. citizenship certificate with photo; and U.S. passport book or card.",
          "If a voter does not possess and cannot reasonably obtain an accepted photo ID, the Reasonable Impediment Declaration procedure may allow voting with an eligible supporting document. Simply forgetting an ID or losing it does not automatically qualify someone for this alternative.",
          "A provisional ballot may be available if identification requirements are unresolved. Follow the election official's instructions and any applicable six-calendar-day cure period. The [official ID guidance](" + VOTER_ID + ") explains additional procedures for disability exemptions, certain religious objections and qualifying natural disasters."
        ]
      },
      {
        heading: "Mail Ballots: Eligibility and deadlines",
        paragraphs: [
          "Texas mail voting is limited by statute. The eligibility categories below are distinct from ordinary in-person early voting. Read [Texas Election Code Chapter 82, §§82.001–82.008](" + MAIL_ELIGIBILITY + ") in the official code and confirm the deadline for the election being held."
        ],
        bullets: [
          "Age 65 or older on Election Day.",
          "A sickness or physical condition that prevents an Election Day polling-place appearance without likely need for personal assistance or risk of injury to the voter’s health (§82.002); the disability statement is required.",
          "Expected to give birth within three weeks before or after Election Day.",
          "Expect to be absent from the county on Election Day and during the regular hours of the remaining in-person early-voting period after the application is submitted; if applying on or after the first day of in-person early voting, the voter must also be absent when applying (Election Code §82.001).",
          "Civilly committed under Chapter 841 of the Texas Health and Safety Code and ordered to reside in a Texas Civil Commitment Office-operated or contracted facility when applying (§82.008).",
          "Otherwise qualified and confined in jail when applying: serving a misdemeanor sentence ending on or after Election Day, awaiting trial after denial of bail, appealing a felony conviction without bail, or awaiting trial or appeal on a bailable offense where release on bail before Election Day is unlikely (§82.004).",
          "Certified participants in the Attorney General’s Address Confidentiality Program who submitted their voter registration application by personal delivery as required by §13.002(e) and are certified when submitting their mail-ballot application (§82.007). Consult the [SOS confidentiality guidance](https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-01). Military and overseas voters have separate federal postcard application (FPCA) provisions."
        ]
      },
      {
        heading: "Primary and general elections decide different things",
        paragraphs: [
          "A party primary selects nominees; the general election fills offices among the candidates who qualified for that ballot. A primary runoff may be necessary when no candidate wins the required majority. Texas does not register voters by party, but participating in a party primary generally creates affiliation for that voting year and limits participation in another party's primary or runoff.",
          "Do not assume every general election is uncontested or that a primary winner necessarily takes office. See [primary versus general elections](/news/primary-vs-general-election) for the legal distinction and [the beginner's guide](/news/beginners-guide-texas-elections) for local, special and proposition elections."
        ]
      },
      {
        heading: "Find a polling place and verify your ballot",
        paragraphs: [
          "During ordinary county-administered early voting, voters generally may choose a location serving their election within their county. Election Day rules depend on whether the county is approved for the Countywide Polling Place Program for that particular election and on local arrangements. Check the [official current-election resources for the countywide program list](" + COUNTYWIDE + ") and the administering office before relying on a location.",
          "Use [the county election directory](/county-elections) for official offices and sample-ballot links. A city, school district or special district may administer a separate election, and a statewide date does not guarantee a contest at every address."
        ]
      },
      {
        heading: "How to research the completed 2026 election",
        paragraphs: [
          "Use official results to distinguish nominations from election winners and unofficial election-night totals from certified canvasses. Record the exact jurisdiction, office, election date and reporting stage before calculating turnout or comparing results. A statewide aggregate does not establish the result in a particular district.",
          "Start with the state results archive for statewide and legislative contests and the county or local administering authority for local contests. To identify current officeholders, use [find your representative](/find-representative) and official member directories rather than treating a candidate list or historical result as a current office roster.",
          "Worked record check: the [Governor’s statement of canvass, PDF page 1](https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=1) is dated December 4, 2026 and identifies the November 3 general election for state and district officers. The [October 23 Secretary of State advisory](https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-28) distinguishes the local final canvass for county and precinct contests from the state final canvass for district, federal and statewide contests. It also explains why eligible ballots may be processed after election night before the canvass.",
          "Read the [December 4 addendum, PDF page 2](https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=2) before relying on an individual race in the tabulation. That dated document records a recount petition for Texas House District 61 and states that the certificate of election would await completion of the recount. It is evidence of the status on December 4, not a statement of the latest recount outcome or who currently holds the office. Do not treat a result table alone as proof that a certificate has been issued. Check the appropriate election authority for any later official record."
        ]
      }
    ],
    faq: [
      {q:"Can I use the 2026 dates for a future election?",a:"No. The November 3 general election and its October 5 registration deadline are historical. Use the official calendar for the election in which you are eligible to participate."},
      {q:"Can I register to vote online in Texas?",a:"A standalone new registration generally requires a printed signed application. Qualifying DPS online transactions may include registration; already registered Texans may update eligible information online."},
      {q:"Does voting in a primary require voting for its nominee in the general election?",a:"No. Party affiliation rules apply to primary participation, not to a voter's choice among qualified candidates in the general election."},
      {q:"Can I vote at any polling place in my county on Election Day?",a:"Check whether the county is approved to use countywide polling for that election and whether the location serves your ballot. The county election office has the applicable locations and rules."},
      {q:"Where are official 2026 results?",a:"Use the Secretary of State’s results archive and the linked December 4 signed canvass for the November statewide and district contests, and the local election authority’s canvass for county, precinct and other local contests. Read any later official amendments or recount records."}
    ],
    sources: [
      {label:"Secretary of State — important election dates",url:CALENDAR},
      {label:"Secretary of State — 2026 candidate and primary dates",url:PRIMARY_DATES},
      {label:"VoteTexas — registration",url:REGISTRATION},
      {label:"VoteTexas — update voter registration",url:REGISTRATION_UPDATE},
      {label:"VoteTexas — voter identification",url:VOTER_ID},
      {label:"Texas Election Code — Chapters 13, 82 (mail eligibility) and 101",url:"https://tcss.legis.texas.gov/resources/SDocs/ELECTIONCODE.pdf"},
      {label:"Secretary of State — voter confidentiality and mail ballot procedures",url:"https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-01"},
      {label:"Secretary of State — current election information and countywide polling resources",url:COUNTYWIDE},
      {label:"Secretary of State — official election results archive",url:RESULTS},
      {label:"Governor’s signed November 3 canvass and December 4 recount addendum",url:"https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf"},
      {label:"Secretary of State — November 3, 2026 canvass and recount advisory",url:"https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-28"}
    ],
    related: ["texas-voter-registration-guide","primary-vs-general-election","beginners-guide-texas-elections"],
    cta: {label:"Find current county election resources",href:"/county-elections"}
  } as T;
}
