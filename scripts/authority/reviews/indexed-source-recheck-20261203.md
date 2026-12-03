# Dec 3 source recheck — indexed cohort #3772

Scope: current main 34cfc0e (including #3924); 87 unique live URLs from the 15 previously flagged paths, nine undated reviews, and their source registry. Direct GET followed redirects (20s timeout, ordinary browser UA). 75 HTTP 200, two 403, ten 503. This is a focused replacement check, not a full cohort acceptance or a claim that every HTTP 200 establishes a fact.

## Election guidance
Fresh 200 responses with the actual expected page titles/content: SOS /elections/important-election-dates; /elections/election-officials-and-officeholders (county officials directory); VoteTexas /register-to-vote/, /faq/registration, /faq/early-voting, /register-to-vote/update-voter-registration, /voting-by-mail/eligibility-requirements.html. Live registration and county directory pages and historical 2026 voting guide already rendered the #3924 replacement links; the beginner, voter-registration and primary/general guides still exposed legacy calendar/advisory paths. Replace them with the matching official current calendar and date-specific 2026-02, 2026-21, 2026-27 and 2025-16 advisory pages, independently retrieved HTTP 200 with matching titles and substantive bodies. New VoteTexas application instructions link the new applicant form, specify print/sign/mail, and distinguish DPS renewal/update and existing voter registration updates. The application itself returns a Cloudflare challenge to automated retrieval; preserve the official instruction page rather than substituting a guessed form. No election deadlines or retirement decisions altered.

## Statutes
Legacy interactive statutes URLs for ED.48 and WA.11 and WA 36.351 returned identical 250874-byte generic HTML shells, not readable chapter text. The Legislative Council's resources endpoints for ED.48 (Foundation School Program), ED.49 (local revenue in excess of entitlement), WA.11 (water rights) and WA.36 (groundwater conservation districts) returned 200 with matching actual chapter headings and text. Align article citations, registry and content evidence; verify deployment before dating any outstanding editorial review. Other interactive statute links may require individual review; do not assume they are broken merely because they require JavaScript.

## Environmental source access
Direct GET to all ten distinct TCEQ URLs below returned the same upstream reset/connection-failure response (503), rather than an origin 404. Independently retrieved current indexed issuer content for each exact URL; preserve links and keep the automated monitoring alert visible until direct checks recover.

- /agency/about-the-tceq: agency overview and organizational information.
- /agency/decisions/cc/cc_db.html: pending matters database tracks permits, enforcement, rules, notices and status.
- /agency/decisions/participation/permitting-participation/permit-histories: how to use Central Registry to inspect applicant and facility history.
- /compliance/complaints: where and how to submit environmental complaints and investigation process.
- /gis/iwudview.html: water district viewer; not a legal boundary survey.
- /permitting/central_registry/: core regulated entity information and query.
- /permitting/permit_data.html: permit/application and registration status by program.
- /permitting/water_rights: surface water rights, permitting and availability.
- /permitting/water_rights/wr-permitting/wr_amiregulated.html: surface water definition, permits and exempt uses, priority dates.
- /response/drought/waterrights.html/: water use during drought, authorization and priority.

CBP sector-list URL returned explicit Akamai access denial (403), not a missing page. CBP's official Texas tactical infrastructure environmental assessment PDF confirms five applicable named sectors including El Paso extending into New Mexico; CBP's official recruitment sector directory also confirms the geographic distinction. Preserve the direct sector URL pending normal browser access. Bloomsbury Canadian book page returned 403; current U.S. publisher record confirms Albert Y. Bimper Jr. and the book title/subtitle. UNT official profile and leadership pages returned 200; preserve provenance and separately investigate the original exact publisher URL.

ERCOT about/grid info, PUC, FERC market/reliability, Texas Energy Fund; TEA school-board framework/complaint/appeal pages; Texas Comptroller tax pages; and governor's September 18 reimbursement announcement returned 200. Governor's announcement supports approval of $7.5 billion, not receipt in a state account. No claim of independent cash receipt. Review each source against the associated article before final acceptance.

## Legislator contact review
Fresh live page showed self canonical, substantive guidance and named official sources, but the selected statewide/federal contacts were beside state-legislator process guidance and phone numbers were plain text. TLO Contact confirms website feedback does not reach lawmakers; its FAQ confirms email feedback is member-dependent; the official Who Represents Me lookup supports address-based office identification; official House witness registration confirms on-site item registration and clerk discretion. Clarify distinctions, link directly to official lookup and individual office websites, provide accessible phone links with explicit verification advice. Retain existing committee and witness guidance, and keep registry review date null until deployed acceptance. No claim that each static phone value was newly verified.

Pending: full individual editorial acceptance for all undated routes and final browser and 92-record acceptance on exact release. Do not treat this source/markup recheck as completion.
