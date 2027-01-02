# Federal 119th Congress official representative research

**Scope:** January 3, 2025–January 2, 2027 U.S. House individual recorded floor votes for Texas's 37 serving U.S. House members in the dated KTR candidate roster (Texas District 23 is unfilled in this captured list). The 120th Congress begins January 3, 2027; 119th identities and vote records must not be attributed to future members.

## Verified sources and method

1. [U.S. House Clerk MemberData XML](https://clerk.house.gov/xml/lists/MemberData.xml) and its [official data dictionary](https://clerk.house.gov/member_info/MemberData_UserGuide.pdf). The dataset is only for serving members, not a historical archive. It provides congress number, unique Bioguide ID, state/district, official name, party and committee roles. The importer stores the 119th source SHA-256. It does not carry 120th names into the 119th term.
2. [2025 House Clerk XML roll calls](https://clerk.house.gov/evs/2025/roll001.xml) and [2026 House Clerk XML roll calls](https://clerk.house.gov/evs/2026/roll001.xml). Each recorded member vote includes an official Bioguide ID. Only the exact 119th Congress, expected roll number, source date, vote question, result and original Clerk URL are retained. A non-vote or a bill cosponsorship never becomes a manufactured floor vote.
3. The 37-person KTR snapshot lives at scripts/authority/texas-119th-house-candidate-roster.json. Those names alone are **not** accepted as government identity evidence. The candidate record is matched to official current Clerk MemberData by district, full name and party before source generation.
4. Bounded importer: scripts/authority/import-federal-house-119-votes.py. A scheduled or manually dispatched free GitHub Action ingests at most 250 votes per year per run, with idempotent continuation, official source validation, and protected publishing pull requests. On missing official identity, source corruption, drift, HTTP failure or impossible roll date the importer fails without writing false-zero data.

## What records can add to a representative authority page

An officeholder-specific original filterable timeline of House floor roll calls, displaying the individual's vote, roll number, legislation where known, action date, result, question, and official Clerk link. When the data is complete and individually reviewed, a calculated summary can show counts of Yea, Nay, Present and Not Voting with a stated coverage denominator and the 119th period. Avoid unsubstantiated rankings, partisan scores, speculation about motives, and implying that a vote establishes a position on every bill provision.

These are **roll-call votes**, not voice votes, committee voting, sponsorships, full legislative careers, campaign donations, or votes cast in the 120th Congress. Any partial coverage is explicitly partial, and an absent record never becomes a claim of zero activity.

## Strict quality and indexing gate

The importer itself DOES NOT modify representative profile routes, the six independent A–F editorial quality gates, current roster states, robots directives, canonical URLs, or any XML sitemap. It is independent source-data groundwork. Individual federal profiles remain nonindexable until the source-linked original-value layer, officeholder identity, factual/dated claims, coverage, UX, mobile accessibility and actual two-origin production behavior are independently certified. An internal certification does not prove Google's ranking or indexing verdict.

Congress.gov sponsored/cosponsored legislation, U.S. Senate recorded votes, and FEC campaign finance need separate source integrations. Nothing here permits synthetic bills, funds, political opinions or AI padding.

## Acceptance

- Python XML parser regressions pass offline in protected CI.
- Real Clerk XML MemberData and original roll calls can be fetched, identified and validated on a protected GitHub runner, not merely mocked in unit tests.
- A generated source snapshot has 37 verified 119th Texas House Bioguide identities and individually sourced 2025/2026 recorded votes, with no unsupported Google approval assertions.
- Generated data enters the codebase only by a passing protected pull request, not a direct write to main.
- A separate signed production reader rollout and person-specific A–F approval must occur before indexability is reconsidered.

The master mission stays open at [#3428](https://github.com/keeptxred/texas-heartland-hub/issues/3428), and the unrelated protected Cloudflare deployment-attestation blocker is tracked at [#4504](https://github.com/keeptxred/texas-heartland-hub/issues/4504).
