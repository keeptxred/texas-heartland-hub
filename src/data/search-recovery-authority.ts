export type SearchRecoveryAuthoritySection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type SearchRecoveryAuthorityGuide = {
  slug: string;
  title: string;
  dek: string;
  eyebrow: string;
  updated: string;
  verified?: string;
  keyTakeaways: string[];
  snapshot?: { label: string; value: string; note?: string }[];
  sections: SearchRecoveryAuthoritySection[];
  faq: { q: string; a: string }[];
  sources: { name: string; url: string; note: string }[];
  related: { label: string; href: string }[];
  methodology: string;
};

export const SEARCH_RECOVERY_AUTHORITY_GUIDES: Record<string, SearchRecoveryAuthorityGuide> = {
  "texas-lobbying-2026": {
    "slug": "texas-lobbying-2026",
    "title": "Texas Lobbyists in 2026: Clients, Disclosures, Compensation and Spending",
    "dek": "Search 2026 Texas lobbying clients and registrants, decode compensation ranges, inspect activity and expenditure reports, and follow a reproducible trail to official Texas Ethics Commission records.",
    "eyebrow": "2026 Texas lobbying records and accountability",
    "updated": "2026-12-03",
    "keyTakeaways": [
      "TEC's 2026 registration lists identify clients and individual lobbyists; the full downloadable client- and lobbyist-sorted files are linked below.",
      "2026 compensation code LOBBCOMP02 means $22,890–$57,219.99, not a known exact payment. Prospective, earned and paid amounts must not be conflated.",
      "TEC's official expenditure-by-category report is quarterly, and a partial 2026 figure must never be presented as annual spending.",
      "Rules effective June 7, 2026 set lobbying registration triggers at more than $650 in quarterly covered expenditures or more than $1,200 in quarterly covered compensation/reimbursement, subject to statutory and regulatory exclusions and exceptions.",
      "Neither a reported client relationship nor a lobbyist registration proves influence over a particular vote, bill or state decision."
    ],
    "snapshot": [
      {
        "label": "2026 records",
        "value": "Client + lobbyist lists",
        "note": "TEC publishes downloadable 2026 lists, with client-sorted and lobbyist-sorted views; records can change."
      },
      {
        "label": "2026 compensation code 02",
        "value": "$22,890–$57,219.99",
        "note": "A disclosed client compensation range, not a verified payment or expenditure total."
      },
      {
        "label": "Dated expenditure reports",
        "value": "2025 + 2026 source rows",
        "note": "Category breakdowns and totals reconcile against the printed date on TEC's official PDF; the 2026 row is a partial-year figure, not an annual total."
      }
    ],
    "sections": [
      {
        "heading": "Find the lobbyist or client in 2026 public records",
        "paragraphs": [
          "Start with the searchable 2026 registration source rather than secondary rankings. TEC provides the client-sorted registration list as both PDF and Excel, plus a separate lobbyist-sorted version. The PDF shows registrant IDs, associated client names, reporting status, compensation codes and reported relationship dates. Search the name in the source document; preserve the filer ID and spelling when citing a record. The same client can appear with several registrants, and names can vary in punctuation or legal-entity form.",
          "The official search interface also allows queries by lobbyist name, client name, filer ID, subject matter, location and compensation. A list describes what was disclosed, including records that can be amended or end during the year; it is not a guaranteed real-time roster of everyone actively lobbying today.",
          "Direct records: [2026 client-sorted PDF](https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.pdf); [2026 client-sorted Excel](https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.xlsx); [official searchable registrations](https://www.ethics.texas.gov/data-reports/lobby/registrations/)."
        ]
      },
      {
        "heading": "Real 2026 client–lobbyist disclosure examples",
        "paragraphs": [
          "The TEC's 2026 client-sorted PDF lists 1A Smart Start LLC with lobbyist Debra Coffey (filer ID 65598), category PAID and code LOBBCOMP01; the displayed disclosure period begins January 1, 2026. It also lists A LifeSafer of Texas Interlock, Inc. with Richard C. Cantella (filer ID 54009), category PROSPECT and code LOBBCOMP03, with a period beginning February 16, 2026. Another listed example is 1AU Technologies, Inc. with Ruth R. Hughs (filer ID 70972), PROSPECT, code LOBBCOMP04, starting May 5, 2026. Those entries are illustrations, not a ranking or an exhaustive directory.",
          "These examples are transcribed from the TEC's 2026 client-sorted report originally checked October 29, 2026 and rechecked December 3, 2026. The same three rows and classification codes were confirmed on the first page of the TEC client-sorted PDF printed December 21, 2026. To reproduce the check, match the filer ID under the specific client name, then compare the displayed start and end dates, classification and code on that row. A match on the name or filer ID alone does not identify the same client relationship. Use the linked source for later additions, terminations or amendments. PROSPECT indicates a prospective compensation category in the published list and must not be described as cash already received. No listed relationship, on its own, implies wrongdoing, policy control or a connection to a specific bill."
        ]
      },
      {
        "heading": "2026 registration thresholds and important exceptions",
        "paragraphs": [
          "TEC adopted amended lobbying rules effective June 7, 2026. Rule 34.41 describes a registration trigger for covered expenditures of more than $650 in a calendar quarter to communicate directly with covered executive- or legislative-branch officials to influence legislation or administrative action. Rule 34.43 specifies more than $1,200 in quarterly covered compensation or reimbursement for qualifying lobbying communications. These are triggers with conditions, not a rule that every person advocating for an issue must register.",
          "The incidental-lobbying exception applies when the compensation or reimbursement threshold is crossed but the expenditure threshold is not: the exception covers compensated lobbying of 40 hours or fewer per calendar quarter, counting preparation. For this calculation, a day with more than eight lobbying hours counts as eight. Exclusions for the registrant's own travel, food, lodging and membership dues, government-official exceptions, allocation rules and the nature of the communications also matter. Earlier 2026 instructions can reflect different thresholds because the rules changed during the year. Separate foreign-adversary lobbying requirements can apply independently. For a compliance determination, consult the current statute, adopted rules and TEC directly."
        ]
      },
      {
        "heading": "Read the 2026 compensation codes correctly",
        "paragraphs": [
          "The 2026 client-compensation schedule is adjusted for inflation. For example LOBBCOMP01 is less than $22,890; LOBBCOMP02 is $22,890–$57,219.99; LOBBCOMP03 is $57,220–$114,429.99; LOBBCOMP04 is $114,430–$228,869.99; and LOBBCOMP13 is $1,144,330 or more. LOBBCOMPEQZERO means zero and LOBBCOMPEXACTAMT refers to a separately disclosed exact amount. The complete code table is provided on this page below.",
          "A compensation code is not a check, a campaign donation, the cost of meals or a payment to a politician. It reflects the applicable client's disclosure classification for a particular filing, and exact amounts cannot generally be calculated from the band. Don't multiply the number of clients by the upper bound to make a supposedly exact 'lobby spending' total. When a source uses an open-ended upper range, any purported maximum is especially misleading.",
          "Reader warning: a key printed within one TEC 2026 registration PDF still shows the prior year's code-band amounts. For 2026 code interpretations, this guide uses the explicit 2026 table on TEC's lobby reports page, rather than the older legend embedded in that PDF."
        ]
      },
      {
        "heading": "Worked example: read the compensation code for the activity year",
        "paragraphs": [
          "A hypothetical $23,000 falls in LOBBCOMP02 under the [TEC 2026 code table](https://www.ethics.texas.gov/wp-content/uploads/2025/07/HowToImportClientsAndAssistants.pdf#page=13), where that band starts at $22,890. Under the [TEC 2027 renewal code table](https://www.ethics.texas.gov/wp-content/uploads/2026/11/LobbyRegistration-2027.pdf#page=1), the same amount falls in LOBBCOMP01 because the next band starts at $23,500.",
          "Use the compensation table for the year of the lobbying activity, even if you file, amend or look up the record in another year. This is a band comparison, not an actual filer payment, estimate of spending, or a registration threshold. The code table does not change the June 2026 quarterly registration rules described above."
        ]
      },
      {
        "heading": "What the official expenditure reports say about spending",
        "paragraphs": [
          "The TEC expenditure-by-category summary separates transportation, food and beverage, entertainment, gifts, awards, events and mass-media spending. TEC says its expenditure summary reports update quarterly. These spending disclosures do not measure all compensation paid to lobbying firms or all political contributions. The by-government-recipient version excludes mass-media spending because it cannot be assigned to a recipient, so do not compare the two reports as identical totals.",
          "The 2025 and 2026 expenditure figures in the table above are taken from the date-stamped official TEC PDF. A scheduled parser checks that the seven category amounts reconcile to each official total. The 2026 row is a partial-year snapshot, NOT a complete annual total. The report's printed timestamp appears with the table. These activity expenditures are not lobbyist compensation or campaign contributions.",
          "Worked example from the December 21, 2026 printout: food and beverages accounted for about 59.7% of the $2,368,973.44 reported in the partial 2026 row ($1,413,219.22 divided by $2,368,973.44). That is the category’s share of this dated snapshot, not the share of all lobbying costs. The PDF lists a lobbyist count of 1,621 for that row; it is not a count of client relationships, and dividing expenditures by it would not tell you what a typical lobbyist spent. If you need a year-over-year comparison, use comparable reporting cutoffs rather than comparing this unfinished row with the full 2025 row.",
          "Direct source: [expenditure-by-category PDF](https://www.ethics.texas.gov/data/search/lobby/LobbyExpendituresByCategory.pdf). Report printed/source date must be recorded whenever a figure is reused."
        ]
      },
      {
        "heading": "Activity reports, reporting deadlines and public-record limits",
        "paragraphs": [
          "Registration forms identify reported relationships; activity reports capture subsequent reportable activity and expenditures. TEC publishes 2026 lobby activity reports by registrant with links to underlying PDFs and a downloadable activity database. TEC says current-year registration and activity lists update daily, while expenditure summary tables update quarterly. A daily file availability claim should not be confused with a promise that every underlying filing is complete or instantly reviewed.",
          "For monthly lobby filers, the 2026 TEC filing schedule generally places a report on the tenth day of the following month, subject to weekend and holiday adjustments. The November 10, 2026 deadline covers October 1–31 for an ongoing monthly filer, or January 1–October 31 if this is the filer's first activity report. Some qualifying lobbyists use a modified annual filing schedule. Verify the schedule and period applicable to the registrant. TEC’s lobby filer page states that 2027 registration opened December 1, 2026; this does not make the 2026 registration and expenditure series a completed annual dataset. Use the official filing calendar and lobby filer guidance in the source panel to distinguish the reporting year from the due date.",
          "TEC cautions that its registration search does not furnish the physical registration PDF; those copies may need an open-records request. When inspecting activity reports, keep the reported period and corrections alongside the filer ID and exact official report link."
        ]
      },
      {
        "heading": "Research a bill, agency rule or campaign contribution separately",
        "paragraphs": [
          "To investigate a possible connection to state policy, start with a documented TEC client–registrant relationship, identify the period covered and subject matter, then independently review a bill's committee records and votes at Texas Legislature Online or agency rules in the Texas Register. For lobbying expenditure claims, use the activity filings and official quarterly category totals, not client compensation bands. For donations, use the separate campaign-finance filing system.",
          "Subject-matter tags show broad disclosed areas of lobbying interest and cannot, on their own, establish advocacy for or against a particular bill. A name match is not proof of direct contact, a promised result, a vote being bought or illicit activity. Report dates, amendments, source URLs and attribution should accompany any claim."
        ]
      }
    ],
    "faq": [
      {
        "q": "Where can I look up a 2026 Texas lobbyist's clients?",
        "a": "Use the TEC 2026 lobbyist-sorted registration list or its name/ID search. The official client-sorted PDF and Excel files are linked on this page. Match on filer ID where possible and check later amendments."
      },
      {
        "q": "What does LOBBCOMP02 mean in 2026?",
        "a": "The official TEC 2026 schedule defines LOBBCOMP02 as $22,890 through $57,219.99. It is a reporting range for client compensation, not an exact transfer or a lobbying expenditure amount."
      },
      {
        "q": "How much did Texas lobbyists spend in 2026?",
        "a": "The official TEC expenditure-by-category PDF includes a 2026 row whose printed date and category totals appear in the table on this page. It is a partial snapshot, not a verified full-year total. Check the quarterly official report before quoting figures."
      },
      {
        "q": "Who must register as a Texas lobbyist in 2026?",
        "a": "Under amended TEC rules effective June 7, 2026, more than $650 in qualifying quarterly expenditures or more than $1,200 in qualifying quarterly compensation or reimbursement can trigger registration. The 40-hour incidental-lobbying exception applies only when the expenditure threshold has not been crossed; preparation counts toward the compensated-time limit. Other statutory exceptions or independent requirements may apply."
      },
      {
        "q": "Does registration mean the client influenced a specific bill?",
        "a": "No. A client relationship and broad disclosed subject matter do not establish which legislation was lobbied on, what a legislator heard or why an agency or elected official acted. Independently check primary legislative or agency records."
      },
      {
        "q": "Are lobbying compensation and campaign contributions the same?",
        "a": "No. Compensation is reported for lobbying services; activity expenditures concern reportable lobbying spending; campaign donations are a separate disclosure category and must be researched through campaign-finance records."
      }
    ],
    "sources": [
      {
        "name": "TEC — 2026 registration lists by client and lobbyist",
        "url": "https://www.ethics.texas.gov/data-reports/lobby/lobby-registration-lists/",
        "note": "Official 2026 PDF/Excel lists with clients, registrants, IDs, compensation codes and subject lists."
      },
      {
        "name": "TEC — 2026 registrants sorted by client (PDF)",
        "url": "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.pdf",
        "note": "Primary source for the specific example relationships reported in this guide; inspect the current file for changes."
      },
      {
        "name": "TEC — 2026 registrants sorted by client (Excel)",
        "url": "https://www.ethics.texas.gov/data/search/lobby/2026/2026LobbyGroupByClient.xlsx",
        "note": "Downloadable full client-sorted registry for independent filtering and source checks."
      },
      {
        "name": "TEC — searchable lobbying registration database",
        "url": "https://www.ethics.texas.gov/data-reports/lobby/registrations/",
        "note": "Official lookup by person, client, filer ID, location, subject and compensation."
      },
      {
        "name": "TEC — 2026 activities report list",
        "url": "https://www.ethics.texas.gov/data-reports/lobby/lobby-activities-lists/",
        "note": "Current-year registrant activity reports and associated filed PDFs."
      },
      {
        "name": "TEC — 2026 compensation code table",
        "url": "https://www.ethics.texas.gov/data-reports/lobby/",
        "note": "2026 client compensation ranges and differences among quarterly and daily TEC data."
      },
      {
        "name": "TEC — expenditure by category (PDF)",
        "url": "https://www.ethics.texas.gov/data/search/lobby/LobbyExpendituresByCategory.pdf",
        "note": "Quarterly expenditure-category summary; read year and source PDF's print date before using totals."
      },
      {
        "name": "TEC — 2026 monthly and annual filing schedule",
        "url": "https://www.ethics.texas.gov/filers/state/filing-schedules/",
        "note": "Due dates and periods for monthly and qualifying annual activity filers."
      },
      {
        "name": "TEC — current lobby filer guidance",
        "url": "https://www.ethics.texas.gov/filers/state/lobby/",
        "note": "Current registration information, including the December 1 opening of 2027 registration."
      },
      {
        "name": "TEC — filing calendar",
        "url": "https://www.ethics.texas.gov/calendar/",
        "note": "Dated filing deadlines and their covered reporting periods."
      },
      {
        "name": "TEC — lobbying rules adopted May 2026, effective June 7",
        "url": "https://www.ethics.texas.gov/legal/rules/proposed-adopted/",
        "note": "Rules 34.41 and 34.43, including the $650/$1,200 quarterly thresholds and exceptions."
      },
      {
        "name": "Texas Government Code Chapter 305",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.305.htm",
        "note": "Texas statutory framework for registration, reporting and exemptions."
      },
      {
        "name": "TEC — 2026 lobbying guide (revised July 23)",
        "url": "https://www.ethics.texas.gov/wp-content/uploads/2026/11/lobby_guide.pdf#page=8",
        "note": "Incidental-lobbying time calculation, preparation and expenditure-threshold limitation."
      },
      {
        "name": "TEC — 2026 monthly and annual lobby schedule (PDF)",
        "url": "https://www.ethics.texas.gov/wp-content/uploads/2026/08/s26lobby.pdf#page=2",
        "note": "November 10 example, including the initial reporting period."
      }
    ],
    "related": [
      {
        "label": "Texas government agencies",
        "href": "/texas-government/agencies"
      },
      {
        "label": "2026 campaign finance research",
        "href": "/texas-government/reference/texas-campaign-finance-2026"
      }
    ],
    "methodology": "Originally verified October 29, 2026; reviewed again December 3, 2026 against the current TEC registration directory, the three example rows, compensation codes, effective rules and the date-stamped expenditure PDF. Filer examples are illustrations, not a comprehensive or ranked database. Code bands reflect TEC's explicit 2026 schedule even if a PDF footer/legend still shows old figures. The expenditure table derives from source-dated TEC PDF rows whose seven categories must reconcile to the reported total. Its 2026 numbers remain partial and separate from client compensation. Subsequent source changes are published through a protected GitHub change rather than silently presented as newly editorially verified. June 7, 2026 registration thresholds are attributed to the adopted rule amendments and may differ from instructions issued earlier in the year. Recheck mutable records and official rules before quoting figures. No filing alone establishes wrongdoing, influence or legislative causation."
  },
  "texas-campaign-finance-2026": {
    "slug": "texas-campaign-finance-2026",
    "title": "Texas Campaign Finance 2026: How to Find Who Is Funding Candidates and PACs",
    "dek": "A practical guide to the Texas Ethics Commission campaign-finance database, including filer IDs, contributions, expenditures, cash on hand, duplicate disclosures, state-versus-local filing limits and reproducible research methods.",
    "eyebrow": "Texas public-record research guide",
    "updated": "2026-11-25",
    "keyTakeaways": [
      "The Texas Ethics Commission publishes campaign-finance reports filed with the commission, searchable reports and downloadable data.",
      "The TEC database is not a complete repository for every local Texas campaign filer; local reports may be held by the applicable local filing authority.",
      "Advanced transaction searches are most reliable when the correct filer ID and report context are preserved.",
      "Contribution totals, expenditure totals and cash on hand answer different questions and should not be used interchangeably.",
      "Record the filer ID, report period, metric, verification date and link to the official filing."
    ],
    "snapshot": [
      {
        "label": "Detailed electronic data",
        "value": "Since July 2000",
        "note": "TEC says detailed electronically filed campaign-finance data is available from July 2000."
      },
      {
        "label": "2026 reporting",
        "value": "Active",
        "note": "TEC publishes 2026 report totals and current filer records."
      },
      {
        "label": "Local filer coverage",
        "value": "Not complete",
        "note": "TEC directs users to local filing authorities for locally filed reports."
      }
    ],
    "sections": [
      {
        "heading": "Start with the filer, not a headline",
        "paragraphs": [
          "Start with the TEC's name search using an individual's surname or an organization's name. A first name or filer type can narrow results. The separate report lookup accepts report number, filer ID or PAC acronym. Once the correct filer is identified, use the unique TEC filer ID for advanced transaction research. That helps distinguish similar names and avoid combining separate candidates and committees. The advanced search distinguishes transactions reported by a selected filer from appearances of a named party in other filers' records.",
          "Record the filer ID and confirm the office or committee before extracting a number. A similarly named person or committee may have a different filer ID. Keep the report date and reporting period with the result. TEC's transaction database has no individual contribution or expenditure details from paper-filed reports; it provides only their reported totals. For missing paper copies, contact the commission."
        ]
      },
      {
        "heading": "Contributions, expenditures and cash on hand are different metrics",
        "paragraphs": [
          "A contribution total describes reported receipts in a reporting context. An expenditure total describes reported spending. Cash on hand is a balance at a point in time. A campaign can raise substantial money and spend substantial money at the same time, so fundraising does not tell a reader what remains available.",
          "Use the [TEC contribution and expenditure totals](https://www.ethics.texas.gov/data-reports/campaign-finance/contribution-expenditure-totals/) and [Total Contributions Maintained](https://www.ethics.texas.gov/data-reports/campaign-finance/contributions-maintained/) for the corresponding reported metric. Contributions maintained at the end of a period are not total receipts during that period. Compare like periods and fields."
        ]
      },
      {
        "heading": "Why the same transaction can appear more than once",
        "paragraphs": [
          "Some transactions disclosed in daily pre-election or special-session filings must also be disclosed later. In TEC's advanced search, leaving the Include Duplicate Reports checkbox unchecked omits these special-report entries. The search returns data from the latest corrected version when a report has been corrected. Keep the default for ordinary totals unless your research requires separate inspection of special reports.",
          "Open the underlying reports and verify the reporting period, amendments and special filings before combining results. Record whether the duplicate-report option was on and compare against official totals rather than assuming every returned row is a separate contribution."
        ]
      },
      {
        "heading": "State database coverage stops where local filing begins",
        "paragraphs": [
          "TEC states that only reports filed with the commission are available on its website. Local candidates or committees can file with a local authority instead. A missing TEC result therefore does not prove that no campaign-finance filing exists.",
          "For a local office, identify the filing authority and request or search its available reports. Record which repositories were checked. A missing search result in the TEC database does not establish that the candidate filed nothing.",
          "Worked example: for a 2026 candidate for a Travis County office, start at the [Travis County Clerk’s campaign-finance page](https://votetravis.gov/candidates-office-holders/campaign-finance/). Under Search for filings, choose November 11, 2021 – Present, not the older archive. Record the office, filer name and reporting period, then note the county document number if a report appears. A state-office search starts instead with the TEC. The county itself warns that a filing missing from its website does not establish that it was not filed. This is a Travis County example, not a directory for all local offices."
        ]
      },
      {
        "heading": "Build a reproducible campaign-finance record",
        "paragraphs": [
          "Save the filer name and ID, report number and type, reporting period, metric, search filters, access date and original filing link. If an amended report supersedes an earlier one, retain the history but do not automatically sum both versions.",
          "For example, suppose a hypothetical report shows $12,000 in contributions, $7,000 in expenditures and $9,000 in contributions maintained at period end. The $9,000 is a reported balance; it does not have to equal the $5,000 difference because starting balances and other reporting details matter. These are illustrative figures, not an actual candidate's disclosure."
        ],
        "bullets": [
          "Record filer ID and reporting period with every calculation.",
          "Do not treat a missing TEC record as proof that no local filing exists.",
          "Check duplicate-report behavior before summing transactions.",
          "Keep contributions, expenditures and cash-on-hand labels distinct.",
          "Link the underlying report whenever a number appears."
        ]
      },
      {
        "heading": "Find the report and check its deadline",
        "paragraphs": [
          "Start at the official campaign-finance search page and open the report for the correct filer. The advanced transaction search and the filing schedules serve different purposes: one retrieves disclosed records, while the other identifies reporting obligations. Check the schedule applicable to the filer and election, not a deadline copied from another race.",
          "Lobbyist registrations and activity reports are separate disclosure systems. A campaign contribution is not proof of a lobbying expenditure. The [Texas lobbying records guide](/texas-government/reference/texas-lobbying-2026) explains the corresponding distinction."
        ]
      }
    ],
    "faq": [
      {
        "q": "Does TEC contain every Texas campaign-finance report?",
        "a": "No. TEC says its site contains reports filed with the commission. Locally filed reports must be obtained from the applicable local filing authority."
      },
      {
        "q": "Why can a contribution appear more than once?",
        "a": "Special pre-election or special-session filings can repeat transactions reported later. TEC's advanced search excludes the special-report entries by default; leave its duplicate-report checkbox unchecked for ordinary totals, confirm underlying reports, and record the query settings."
      },
      {
        "q": "Is cash on hand the same as total contributions?",
        "a": "No. Contributions measure reported receipts in a reporting context, while cash on hand is a balance reported for a point in time."
      },
      {
        "q": "What details make a campaign-finance figure verifiable?",
        "a": "The filer ID, report number or type, report period, metric, query settings, access date and official record link."
      }
    ],
    "sources": [
      {
        "name": "Texas Ethics Commission — Search Campaign Finance Reports",
        "url": "https://www.ethics.texas.gov/data-reports/campaign-finance/",
        "note": "Official campaign-finance search, databases, filer lists and totals."
      },
      {
        "name": "Texas Ethics Commission — Campaign Finance Search Help",
        "url": "https://www.ethics.texas.gov/data-reports/campaign-finance/search/help/",
        "note": "Official explanation of paper-report limits, corrected reports and duplicate data."
      },
      {
        "name": "Texas Ethics Commission — 2026 Contribution and Expenditure Totals",
        "url": "https://www.ethics.texas.gov/data-reports/campaign-finance/contribution-expenditure-totals/",
        "note": "Official 2026 report-total resources."
      },
      {
        "name": "TEC — filing schedules",
        "url": "https://www.ethics.texas.gov/filers/state/filing-schedules/",
        "note": "Official filer-specific schedules."
      },
      {
        "name": "TEC — advanced search",
        "url": "https://www.ethics.texas.gov/data-reports/campaign-finance/search/",
        "note": "Detailed campaign-finance transaction research."
      },
      {
        "name": "TEC — Total Contributions Maintained",
        "url": "https://www.ethics.texas.gov/data-reports/campaign-finance/contributions-maintained/",
        "note": "Official cash-on-hand balance reports, separate from contribution and expenditure totals."
      },
      {
        "name": "TEC — Local campaign-finance filers",
        "url": "https://www.ethics.texas.gov/filers/local/campaign/",
        "note": "Local filing-authority coverage for county, city and other local offices."
      },
      {
        "name": "Travis County Clerk — Campaign Finance",
        "url": "https://votetravis.gov/candidates-office-holders/campaign-finance/",
        "note": "Official county archive and filing-availability caveat for the worked example."
      }
    ],
    "related": [
      {
        "label": "Texas lobbying records",
        "href": "/texas-government/reference/texas-lobbying-2026"
      },
      {
        "label": "Texas county elections",
        "href": "/county-elections"
      },
      {
        "label": "Texas political records",
        "href": "/texas-politics"
      }
    ],
    "methodology": "KeepTXRed treats TEC filings as the primary source for state-level campaign-finance claims and preserves filer IDs, report periods and metric definitions. Derived totals document query settings and duplicate handling. Local filing coverage is checked separately."
  },
  "how-to-read-a-texas-bill": {
    "slug": "how-to-read-a-texas-bill",
    "title": "How to Read a Texas Bill: Bill Text, Amendments, Fiscal Notes, Committee Reports and Votes",
    "dek": "A document-by-document guide to Texas Legislature Online so readers can tell what a bill says now, what changed, what it may cost, where it is in the process and what lawmakers actually voted on.",
    "eyebrow": "Texas legislative research guide",
    "updated": "2026-12-17",
    "keyTakeaways": [
      "A Texas bill number is only unambiguous when the legislative session is known because numbers are reused across sessions.",
      "The latest text may differ materially from the filed version because substitutes and amendments can change a bill.",
      "Bill analyses and committee materials provide context but are not substitutes for the operative bill text.",
      "Fiscal notes estimate financial effects and should be read alongside the bill version and date to which they apply.",
      "Action history and recorded votes answer process questions; neither replaces the text of the measure being considered."
    ],
    "sections": [
      {
        "heading": "Step one: identify the exact bill and session",
        "paragraphs": [
          "Texas reuses bill numbers from one Legislature or session to another. HB 1 in one session is not the same measure as HB 1 in another. A reliable citation needs the Legislature and, when applicable, the called-session identifier in addition to the bill type and number.",
          "Texas Legislature Online provides Bill Lookup when the number is known and additional search tools when it is not. The KTR bill lookup preserves session-aware identifiers; confirm the session before comparing sponsors, actions, documents or outcomes."
        ]
      },
      {
        "heading": "Worked example: identify a prefiled bill without confusing it with current law",
        "paragraphs": [
          "Suppose a reader finds HB 1 in both 89(R) and 90(R). Those are separate legislative records. Select the correct session in the bill lookup, open the record, and confirm its most recent action and text version. A 90(R) filing before the regular session begins is still a proposal; it does not change the law simply by appearing in the database.",
          "For an enacted measure, locate its enrolled text, confirm executive disposition, and read its effective-date language. Then consult the applicable statute to establish current legal requirements. If a news report cites an earlier text, compare the relevant section of that version with the later version before relying on the report."
        ]
      },
      {
        "heading": "Step two: read the text version, not just the caption",
        "paragraphs": [
          "The caption is useful for discovery, but the legal substance is in the bill text. Committee substitutes can replace significant portions of a filed bill and floor amendments can change language later in the process.",
          "When you read a summary or write to a lawmaker, record the version you are referring to: introduced, committee substitute, engrossed or enrolled. Compare the exact section in the later text before relying on a claim about an earlier version."
        ]
      },
      {
        "heading": "Step three: use analyses and committee documents as context",
        "paragraphs": [
          "Bill analyses can explain background, existing law and intended operation. Committee reports can package a reported version with related documents. They are valuable because statutory language can be difficult to interpret without context.",
          "They remain explanatory documents. If an analysis and the operative text appear inconsistent, the text is the language being considered. Use analyses to clarify the proposal; resolve differences by consulting the relevant bill version."
        ]
      },
      {
        "heading": "Step four: pair fiscal notes with the right version",
        "paragraphs": [
          "Texas Legislature Online publishes fiscal notes with bill documents when available, while the Legislative Budget Board explains the fiscal-note process. Notes can estimate costs, savings, revenue gains or revenue losses and can discuss effects on state agencies or local governments.",
          "For a real example, look up HB 2 of the 89th regular session (public education and school finance). The March 4, 2025 fiscal note analyzed the introduced bill; the May 24, 2025 note analyzed the bill as passed by the second chamber. They estimate different fiscal impacts despite having the same bill number. Record both document versions and dates, and read the separate fiscal-note guide for a numerical comparison."
        ]
      },
      {
        "heading": "Step five: separate action history from votes",
        "paragraphs": [
          "The action history provides the procedural timeline: filing, referrals, hearings, committee action, chamber passage, concurrence, enrollment and executive action when applicable. It is the best place to answer where a bill stands.",
          "Votes answer a narrower question: how members voted at a particular stage. The official 89(R) HB 2 history identifies the enrolled version and records the governor's signature on June 20, 2025. A committee or amendment vote is not the same as final passage. For each recorded vote, retain the chamber, date and stage; for legal effect, consult the enacted text and effective-date provision.",
          "Try it with the enrolled HB 2. The signature date is not the start date of every provision. Find Section 1.12(b): the newly added Education Code §48.1581 (support staff retention allotment) took effect September 1, 2025. In Section 1.12(c), changes to Education Code §48.112(c) and (d) took effect September 1, 2026. The official bill stages corroborate the split. To verify a claim about one provision, note the exact code subsection and its date, then check the current code for later changes. Do not copy either date to the bill as a whole."
        ],
        "bullets": [
          "Capture Legislature, session, bill type and bill number.",
          "State the bill-text version used for a substantive summary.",
          "Use analyses for explanation, not as a substitute for the text.",
          "Date fiscal-note claims and check for later notes.",
          "Identify the stage and chamber for every vote."
        ]
      }
    ],
    "faq": [
      {
        "q": "Is the bill caption enough to know what a Texas bill does?",
        "a": "No. The caption is a short description. The operative language is in the bill text, and substitutes or amendments can change it."
      },
      {
        "q": "Why does the legislative session matter?",
        "a": "Texas reuses bill numbers, so the Legislature and session are needed to identify the correct measure and documents."
      },
      {
        "q": "What is the enrolled version?",
        "a": "It is the version prepared after legislative passage for the final stage of the process. Readers should still check the official history for executive action and effective-date information."
      },
      {
        "q": "Are bill analyses legally controlling?",
        "a": "They are explanatory resources. The bill or enacted statutory text is the primary legal language."
      }
    ],
    "sources": [
      {
        "name": "Texas Legislature Online — Bill Lookup",
        "url": "https://capitol.texas.gov/billlookup/billnumber.aspx",
        "note": "Official entry point for bill status, history, text and documents."
      },
      {
        "name": "Legislative Budget Board — Fiscal Notes",
        "url": "https://lbb.texas.gov/Fiscal_Notes.aspx",
        "note": "Official explanation of fiscal-note purpose and resources."
      },
      {
        "name": "Texas Legislative Reference Library — Bill Statistics",
        "url": "https://www.lrl.texas.gov/sessions/billStatistics.cfm",
        "note": "Official session-level legislative reference."
      },
      {
        "name": "Texas Legislature Online — 89(R) HB 2 bill history",
        "url": "https://capitol.texas.gov/billlookup/History.aspx?Bill=HB2&LegSess=89R",
        "note": "Historical action dates, enrolled version and governor's signature."
      },
      {
        "name": "Texas Legislature Online — Enrolled 89(R) HB 2, Section 1.12",
        "url": "https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00002F.HTM",
        "note": "Subsections (b) and (c) give distinct dates for the worked example."
      },
      {
        "name": "Texas Legislature Online — 89(R) HB 2 bill stages",
        "url": "https://capitol.texas.gov/billlookup/BillStages.aspx?Bill=HB2&LegSess=89R",
        "note": "Official effective-date remarks provide a cross-check, not a substitute for the enrolled text."
      },
      {
        "name": "LBB — 89(R) HB 2 as introduced, March 4, 2025",
        "url": "https://capitol.texas.gov/tlodocs/89R/fiscalNotes/html/HB00002I.HTM",
        "note": "Original fiscal note and two-year General Revenue-related estimate."
      },
      {
        "name": "LBB — 89(R) HB 2 as passed by second chamber, May 24, 2025",
        "url": "https://capitol.texas.gov/tlodocs/89R/fiscalnotes/pdf/HB00002A.pdf",
        "note": "Later fiscal note, matching fund and period, and special-education uncertainty."
      }
    ],
    "related": [
      {
        "label": "Texas bill lookup",
        "href": "/bills"
      },
      {
        "label": "Texas Legislature guide",
        "href": "/texas-legislature"
      },
      {
        "label": "Texas laws",
        "href": "/laws"
      },
      {
        "label": "Read Texas bill fiscal notes",
        "href": "/texas-government/reference/texas-bill-fiscal-notes"
      }
    ],
    "methodology": "This guide uses Texas Legislature Online for the official bill history and document versions, and the Legislative Budget Board for fiscal-note methodology. The HB 2 example identifies the actual 89th regular-session record and the dates and versions of two official notes, and traces two provision-level dates to Section 1.12 of the enrolled act. The example is historical, not a claim about a 90th Legislature proposal."
  },
  "texas-bill-fiscal-notes": {
    "slug": "texas-bill-fiscal-notes",
    "title": "What Does a Texas Bill Cost? How to Read Fiscal Notes and Legislative Budget Estimates",
    "dek": "A guide to Legislative Budget Board fiscal notes, five-year estimates, state and local impacts, assumptions, indeterminate effects and the difference between a projected fiscal effect and an actual future cost.",
    "eyebrow": "Texas fiscal research guide",
    "updated": "2026-12-17",
    "keyTakeaways": [
      "The Legislative Budget Board defines a fiscal note as a written estimate of costs, savings, revenue gains or revenue losses that may result from a bill or joint resolution.",
      "Fiscal notes are estimates built on assumptions; they are not invoices and do not guarantee actual future spending or revenue.",
      "Texas Government Code Section 314.002 requires five-year cost projections from the effective date and a statement of whether costs continue; the implementation date can differ.",
      "Local-government impacts can appear separately and may matter even when the direct state effect is small.",
      "When a bill changes, the relevant fiscal analysis can change, so document date and bill version matter."
    ],
    "sections": [
      {
        "heading": "What a fiscal note is designed to answer",
        "paragraphs": [
          "The Legislative Budget Board says state law requires a fiscal-note system for legislation with potential budget effects. In practical terms, a fiscal note estimates what implementation could do to state costs, savings and revenue and, in some cases, what local governments may experience.",
          "That makes the note one of the most useful documents on a bill page, but it remains an estimate based on the bill language and information available at that point in the process."
        ]
      },
      {
        "heading": "Read the assumptions before repeating the headline number",
        "paragraphs": [
          "An estimate can depend on staffing, caseloads, participation, fee collections, federal matching funds, technology costs, implementation dates and agency interpretations. Those assumptions explain how the result was produced.",
          "When quoting a fiscal figure, preserve its material assumptions. If an agency assumes a specific number of employees, cases or transactions, that belongs with the estimate because it is part of the model."
        ]
      },
      {
        "heading": "Worked example: compare one-time and recurring costs",
        "paragraphs": [
          "For illustration only, imagine a proposal that requires $2 million to start a program and $500,000 per year for operations. If the startup cost and first operating year fall in the same fiscal year, the five-year gross cost would be $4.5 million, before offsets. The recurring annual amount would still be $500,000, not $900,000 simply because that is the five-year average.",
          "Actual fiscal notes may show net revenue or savings, separate funds, offsets or indeterminate effects. Read the table headings, implementation date and assumptions before adding any amounts. Do not treat a lack of a quantified estimate as a finding of zero cost."
        ]
      },
      {
        "heading": "Five-year projections show timing, not certainty",
        "paragraphs": [
          "Texas Government Code Section 314.002 requires a five-year cost projection beginning on the effective date and a statement of whether costs or diversions continue afterward. The LBB agency guide separately tells estimators to account for implementation dates, which may differ from the effective date or vary by provision. A table can therefore reveal one-time, recurring or delayed costs.",
          "The five columns should not automatically be called a lifetime cost. If a program continues, the later annual amount can be more informative about ongoing scale than a simple five-year sum."
        ]
      },
      {
        "heading": "State impact and local impact are different questions",
        "paragraphs": [
          "Some bills create duties for counties, cities, school districts or other local governments even when the state impact is limited. Fiscal materials can describe those local effects separately, and a measure can shift a cost from one level of government to another.",
          "Keep state and local estimates separate. When a local effect is indeterminate, that status should be preserved rather than converted into a number that the official analysis did not provide."
        ]
      },
      {
        "heading": "How to compare fiscal notes across versions",
        "paragraphs": [
          "A substitute or amendment can change eligibility, dates, enforcement duties, fees or program scope. Any of those changes can alter the estimate. A useful comparison asks what changed in the bill, what changed in the assumptions and what changed in the fiscal effect.",
          "A real comparison: the March 4, 2025 fiscal note for 89(R) HB 2, as introduced, projected a $7,568,572,060 negative net impact on General Revenue-related funds for the 2026–27 biennium. The May 24 note for the version passed by the second chamber projected a negative net impact of $8,381,506,751 for the same period and fund category. The later projection was $812,934,691 greater in magnitude.",
          "Replicate that difference using the first two rows under General Revenue-Related Funds, Five-Year Impact in each note. For fiscal 2026, the projected negative impact changed from $3,626,701,227 to $4,033,729,029: $407,027,802 larger. For fiscal 2027, it changed from $3,941,870,833 to $4,347,777,722: $405,906,889 larger. Add the two increases to get $812,934,691. Parentheses in those tables indicate a negative impact; do not pull in columns from the separate All Funds table.",
          "Calculation: subtract 7,568,572,060 from 8,381,506,751. Both notes explicitly distinguish fiscal impact estimates from an appropriation. The later note also identifies uncertainty over special-education costs for fiscal years 2028–30 because the eventual tiers and weights were not known. Do not treat the difference as actual money spent or attribute it to a specific provision without comparing the analyses and bill text."
        ],
        "bullets": [
          "Show the fiscal-note date and bill version.",
          "Separate one-time from recurring costs.",
          "Keep state and local impacts separate.",
          "Carry material assumptions with the estimate.",
          "Do not invent a number for an indeterminate effect."
        ]
      }
    ],
    "faq": [
      {
        "q": "Does a fiscal note say exactly what a bill will cost?",
        "a": "No. It is an estimate based on assumptions and information available during the legislative process. Actual future costs or revenues can differ."
      },
      {
        "q": "Why can a later fiscal note be different?",
        "a": "The bill, assumptions or agency information may have changed."
      },
      {
        "q": "What does indeterminate fiscal impact mean?",
        "a": "It means analysts could not produce a reliable numeric estimate from available information or because the result depends on future choices or conditions."
      },
      {
        "q": "Where do I find a fiscal note?",
        "a": "Texas Legislature Online publishes bill documents, including fiscal notes when available, and the Legislative Budget Board explains the system and search methods."
      }
    ],
    "sources": [
      {
        "name": "Legislative Budget Board — Fiscal Notes",
        "url": "https://lbb.texas.gov/Fiscal_Notes.aspx",
        "note": "Official definition, statutory basis and resources."
      },
      {
        "name": "Legislative Budget Board — November 2026 Guide to Fiscal Notes for State Agencies",
        "url": "https://www.lbb.texas.gov/Fiscal_Notes/9633_Guide%20to%20Fiscal%20Notes_Agencies_2027.pdf",
        "note": "Fiscal impact worksheet instructions distinguish estimated implementation timing from a bill’s effective date."
      },
      {
        "name": "Texas Legislature Online — Bill Lookup",
        "url": "https://capitol.texas.gov/billlookup/billnumber.aspx",
        "note": "Official bill-document system."
      },
      {
        "name": "Texas Government Code Chapter 314 — Fiscal Notes and Cost Projections",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.314.htm",
        "note": "Statutory framework for fiscal notes and projections."
      },
      {
        "name": "Texas Legislature Online — 89(R) HB 2 bill history",
        "url": "https://capitol.texas.gov/billlookup/History.aspx?Bill=HB2&LegSess=89R",
        "note": "Historical action dates, enrolled version and governor's signature."
      },
      {
        "name": "LBB — 89(R) HB 2 as introduced, March 4, 2025",
        "url": "https://capitol.texas.gov/tlodocs/89R/fiscalNotes/html/HB00002I.HTM",
        "note": "Original fiscal note and two-year General Revenue-related estimate."
      },
      {
        "name": "LBB — 89(R) HB 2 as passed by second chamber, May 24, 2025",
        "url": "https://capitol.texas.gov/tlodocs/89R/fiscalnotes/pdf/HB00002A.pdf",
        "note": "Later fiscal note, matching fund and period, and special-education uncertainty."
      }
    ],
    "related": [
      {
        "label": "Texas bill lookup",
        "href": "/bills"
      },
      {
        "label": "Texas Legislature guide",
        "href": "/texas-legislature"
      },
      {
        "label": "How to read a Texas bill",
        "href": "/texas-government/reference/how-to-read-a-texas-bill"
      },
      {
        "label": "Texas laws",
        "href": "/laws"
      }
    ],
    "methodology": "KeepTXRed reports fiscal-note figures as estimates, preserves the note date and bill version, separates state from local effects and carries forward material assumptions. The year-by-year HB 2 calculation uses the same General Revenue-related funds column from each dated note, not the All Funds table. Derived comparisons link each source note and do not convert indeterminate effects into invented numbers."
  },
  "texas-state-budget-2026-27": {
    "slug": "texas-state-budget-2026-27",
    "title": "Texas State Budget 2026–27: Where the Money Comes From and Where It Goes",
    "dek": "A primary-source guide to Texas fiscal 2026–27 revenue and appropriations, separating Comptroller revenue certification from Legislative Budget Board appropriations and explaining why General Revenue and All Funds are different measures.",
    "eyebrow": "Texas budget data guide",
    "updated": "2026-09-28",
    "keyTakeaways": [
      "Texas budgets on a two-year biennium; the current General Appropriations Act covers fiscal years 2026 and 2027.",
      "The Comptroller’s Certification Revenue Estimate addresses General Revenue-related resources, while the appropriations act shows authorized spending by article and method of finance.",
      "The 2026–27 CRE reports $203.63 billion in General Revenue-related funds available, supporting $198.97 billion in general-purpose spending and a projected $4.66 billion ending balance.",
      "The final General Appropriations Act recapitulation shows about $176.44 billion in All Funds for fiscal 2026 and $162.01 billion for fiscal 2027 after listed adjustments.",
      "Every KTR budget chart should identify fiscal period, fund category and source document."
    ],
    "snapshot": [
      {
        "label": "GR-related available",
        "value": "$203.63B",
        "note": "2026–27 Certification Revenue Estimate."
      },
      {
        "label": "General-purpose spending",
        "value": "$198.97B",
        "note": "Supported by the certification estimate."
      },
      {
        "label": "Projected ending balance",
        "value": "$4.66B",
        "note": "General Revenue-related certification balance."
      },
      {
        "label": "FY 2026 All Funds",
        "value": "$176.44B",
        "note": "Final GAA grand total after listed adjustments."
      },
      {
        "label": "FY 2027 All Funds",
        "value": "$162.01B",
        "note": "Final GAA grand total after listed adjustments."
      }
    ],
    "sections": [
      {
        "heading": "Texas has more than one correct budget number",
        "paragraphs": [
          "Official Texas documents use different fund categories and different stages of the budget process. The Comptroller’s revenue estimate answers how much General Revenue-related money is expected to be available. The General Appropriations Act answers what the Legislature appropriated by article, agency and method of finance.",
          "Those figures should not be forced into one total. All Funds can include General Revenue, General Revenue-Dedicated accounts, federal funds and other funds. An All Funds appropriation is therefore not the same measure as General Revenue-related resources available for general-purpose spending."
        ]
      },
      {
        "heading": "The current revenue certification",
        "paragraphs": [
          "After the 89th Legislature and two called sessions, the Comptroller’s 2026–27 Certification Revenue Estimate reported $203.63 billion in General Revenue-related funds available. It identified $198.97 billion supporting general-purpose spending and a projected $4.66 billion ending General Revenue-related balance.",
          "The earlier Biennial Revenue Estimate remains useful for showing the revenue picture lawmakers had before the regular session and for comparing how estimates changed. The certification estimate is the better source for the post-session certified resource picture."
        ]
      },
      {
        "heading": "Where appropriations go",
        "paragraphs": [
          "The Legislative Budget Board organizes the General Appropriations Act into articles covering General Government, Health and Human Services, Agencies of Education, the Judiciary, Public Safety and Criminal Justice, Natural Resources, Business and Economic Development, Regulatory agencies and the Legislature.",
          "The final recapitulation shows approximately $176.44 billion in All Funds for fiscal 2026 and $162.01 billion for fiscal 2027 after listed adjustments. Those are annual All Funds appropriation totals and should not be described as the state’s General Revenue balance."
        ]
      },
      {
        "heading": "Where General Revenue-related money comes from",
        "paragraphs": [
          "The Comptroller’s revenue materials show the state sales tax as the largest projected source of General Revenue-related tax revenue. Other sources include motor-vehicle sales and rental taxes, oil production tax, franchise tax, insurance taxes, natural-gas production tax, other state taxes and non-tax revenue.",
          "Revenue composition matters because different sources react differently to economic conditions. Sales taxes move with taxable spending, while severance taxes are sensitive to energy production and prices. Revenue estimates are therefore forecasts built on economic assumptions as well as accounting rules."
        ]
      },
      {
        "heading": "How KTR should present budget data",
        "paragraphs": [
          "Every visualization should label fiscal period, method-of-finance category and source. A generic Texas budget label can mislead if it mixes All Funds appropriations with General Revenue-related revenue or combines an annual number with a biennial total.",
          "KTR can add unique value by linking high-level appropriations to the agencies, programs and bills beneath them. A reader should be able to move from an article total to an agency record and then to the official budget document supporting the number."
        ],
        "bullets": [
          "Never compare All Funds and General Revenue without labeling both.",
          "Distinguish biennial totals from fiscal-year totals.",
          "Mark estimates and projections separately from actual collections.",
          "Preserve veto and supplemental-appropriation context.",
          "Link every chart to Comptroller or LBB source material."
        ]
      }
    ],
    "faq": [
      {
        "q": "Why do official Texas budget totals look different?",
        "a": "They can measure different things: revenue available, General Revenue, dedicated funds, federal funds, other funds, All Funds, annual appropriations or biennial totals."
      },
      {
        "q": "What is the difference between the BRE and CRE?",
        "a": "The Biennial Revenue Estimate is issued before the regular session. The Certification Revenue Estimate reflects legislative action and updated information used for certification after the session."
      },
      {
        "q": "What years does the current budget cover?",
        "a": "The current General Appropriations Act covers fiscal 2026 and 2027, from September 1, 2025 through August 31, 2027."
      },
      {
        "q": "Is the sales tax the largest General Revenue-related tax source?",
        "a": "Yes. The Comptroller’s 2026–27 revenue materials show the sales tax as the largest projected share of General Revenue-related tax revenue."
      }
    ],
    "sources": [
      {
        "name": "Texas Comptroller — 2026–27 Certification Revenue Estimate",
        "url": "https://comptroller.texas.gov/transparency/reports/certification-revenue-estimate/2026-27/",
        "note": "Post-session certification of General Revenue-related resources."
      },
      {
        "name": "Texas Comptroller — 2026–27 Biennial Revenue Estimate",
        "url": "https://comptroller.texas.gov/transparency/reports/biennial-revenue-estimate/2026-27/",
        "note": "Pre-session revenue forecast and source data."
      },
      {
        "name": "Legislative Budget Board — 2026–27 State Budget",
        "url": "https://lbb.texas.gov/Legislative_Session.aspx",
        "note": "Final General Appropriations Act and summaries."
      },
      {
        "name": "Legislative Reference Library — General Appropriations Acts",
        "url": "https://lrl.texas.gov/legis/approbills.cfm",
        "note": "Session-by-session appropriations and veto history."
      }
    ],
    "related": [
      {
        "label": "Texas government",
        "href": "/texas-government"
      },
      {
        "label": "Texas Legislature",
        "href": "/texas-legislature"
      },
      {
        "label": "Texas bills",
        "href": "/bills"
      }
    ],
    "methodology": "KeepTXRed keeps revenue certification and appropriations separate. Figures are labeled by fiscal year, fund category and document stage. The snapshot uses the Comptroller’s 2026–27 Certification Revenue Estimate for General Revenue-related availability and the LBB final General Appropriations Act for All Funds appropriations."
  },
  "texas-rulemaking": {
    "slug": "texas-rulemaking",
    "title": "How Texas State Agencies Make Rules: The Texas Register, Public Comment and the Administrative Code",
    "dek": "A practical guide to Texas agency rulemaking: proposed rules, emergency rules, public comment, adopted rules, effective dates, rule review, the Texas Register and the Texas Administrative Code.",
    "eyebrow": "Texas rulemaking research guide",
    "updated": "2026-12-03",
    "keyTakeaways": [
      "The Texas Register is the state’s weekly journal of agency rulemaking and publishes proposed, adopted, withdrawn and emergency rule actions plus other official notices.",
      "After adoption, rules are codified in the Texas Administrative Code, the organized code of state agency rules.",
      "A proposal is not the same thing as an adopted rule, and an adopted rule may have a future effective date.",
      "Public-comment instructions and deadlines are found in the specific notice and can vary by proceeding.",
      "For ordinary rulemaking, notice normally precedes adoption by at least 30 days, and effectiveness generally follows filing by 20 days; statutory exceptions apply."
    ],
    "sections": [
      {
        "heading": "The Texas Register is the change log",
        "paragraphs": [
          "The Secretary of State describes the Texas Register as the weekly journal of state agency rulemaking. It publishes proposed, adopted, withdrawn and emergency rule actions, rule reviews, governor appointments, attorney general opinions and other notices. For readers asking what an agency is changing now, the Register is usually the first official source.",
          "The Register is chronological, so a reader must follow a proposal forward to learn whether it was adopted, changed, withdrawn or otherwise failed to take effect. An old proposal should not be presented as current law merely because it appears in the archive."
        ]
      },
      {
        "heading": "The Texas Administrative Code is the organized rulebook",
        "paragraphs": [
          "After rulemaking is completed, adopted rules are codified in the Texas Administrative Code. The TAC organizes agency rules by title, part, chapter, subchapter and section. When the question is what rule is currently codified, the TAC is generally more useful than an old proposal notice.",
          "The Register records the sequence of changes; the Administrative Code is the consolidated rulebook. If the versions conflict, Government Code §2001.037 identifies the rule text filed with the Secretary of State as controlling. Check the effective date and the official filing rather than relying on a search-result excerpt."
        ]
      },
      {
        "heading": "Proposed does not mean effective",
        "paragraphs": [
          "Government Code §2001.023 generally requires at least 30 days of notice before adoption, with the proposal filed for publication in the Register. Under §2001.027, a proposal ordinarily lapses six months after publication if the agency has not adopted it, adopted it with changes or withdrawn it. Neither interval is a guarantee that a particular proposal will become a rule.",
          "Under §2001.036, the ordinary effective date is 20 days after filing with the Secretary of State. Exceptions include a later date required by law or stated in the rule, an expedited date supported by the statutory imminent-peril finding, and a prescribed federal implementation date. Read the actual adopted notice for its effective date."
        ]
      },
      {
        "heading": "Public comment is tied to the specific notice",
        "paragraphs": [
          "Government Code §2001.029 requires an opportunity for interested persons to submit information and views and requires the agency to consider those submissions. For a substantive rule, a hearing must be provided if requested by 25 or more people, a governmental subdivision or agency, or an association with at least 25 members. The specific notice identifies how to submit comments and any scheduled hearing.",
          "Read the proposal before commenting: §2001.024 requires specified information, including the proposed language, its statutory basis, estimated public costs and benefits, fiscal implications and requests for comment. Keep a copy of any submission and use the deadline and contact information in the actual notice."
        ]
      },
      {
        "heading": "Emergency rules and how to trace a rule from proposal to effect",
        "paragraphs": [
          "Section 2001.034 allows emergency rulemaking with shortened or no advance notice under specified conditions, including a written finding where imminent peril or a legal requirement calls for adoption in under 30 days. An emergency rule under this provision lasts no more than 120 days and can be renewed once for up to 60 days. The agency may separately pursue ordinary rulemaking.",
          "Start at the SOS Rules & Meetings hub, which links the Register search, issue archives and Administrative Code. Search by the agency and affected TAC citation. Record the filing type, issue date and rule-project identifier; then search later issues for adoption, changes, withdrawal or renewal. Compare the adopted effective date with the current TAC before treating a change as in force.",
          "Questions about the meaning or applicability of a rule should go to the issuing agency identified in the notice. The Register's publication role does not turn every notice into a binding rule or replace legal advice for a specific dispute."
        ],
        "bullets": [
          "Identify the issuing agency and TAC title, chapter and section.",
          "Separate the proposal date, comment deadline, adoption date and filing/effective dates.",
          "Check subsequent Register issues for changes, withdrawal or emergency renewal.",
          "Compare the current TAC text and official filing; retain source links and issue dates.",
          "Do not assume a proposal or an expired emergency rule remains effective."
        ]
      }
    ],
    "faq": [
      {
        "q": "What is the Texas Register?",
        "a": "It is the weekly state publication used for agency rulemaking notices and other official notices, including proposed, adopted, withdrawn and emergency rules."
      },
      {
        "q": "What is the Texas Administrative Code?",
        "a": "It is the organized code of rules adopted by Texas state agencies."
      },
      {
        "q": "Does a proposed rule already have legal effect?",
        "a": "Not merely because it was proposed. The official record must be followed through adoption and the applicable effective date."
      },
      {
        "q": "Where is the public-comment deadline?",
        "a": "Use the specific proposed-rule notice in the Texas Register. It normally identifies the deadline and submission method for that proceeding."
      },
      {
        "q": "When does an adopted Texas rule take effect?",
        "a": "The usual interval under Government Code §2001.036 is 20 days after filing with the Secretary of State, subject to the statutory exceptions and the effective date in the adopted notice."
      },
      {
        "q": "How long can an emergency rule last?",
        "a": "Under §2001.034, up to 120 days, with one renewal of up to 60 days. Check the particular filing and any subsequent ordinary rulemaking."
      }
    ],
    "sources": [
      {
        "name": "Texas Secretary of State — Rules & Meetings",
        "url": "https://www.sos.texas.gov/rules-and-meetings",
        "note": "Current official entry point for Register issues, archives, TAC search and meeting records."
      },
      {
        "name": "Texas Secretary of State — The Texas rulemaking process",
        "url": "https://www.sos.texas.gov/rules-and-meetings/texas-rulemaking-process",
        "note": "Official explanation of filing types, contents of Register issues and agency contact guidance."
      },
      {
        "name": "Texas Secretary of State — Information for Agency Liaisons",
        "url": "https://www.sos.texas.gov/rules-and-meetings/liaison-center",
        "note": "Current official access to filing guidance and publication deadlines."
      },
      {
        "name": "Texas Secretary of State — Texas Administrative Code",
        "url": "https://www.sos.texas.gov/rules-and-meetings/learn-about-the-texas-administrative-code",
        "note": "Official explanation of codified rules and access."
      },
      {
        "name": "Texas Government Code Chapter 2001 — Administrative Procedure",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.2001.htm",
        "note": "Official current statute; §§2001.023–.037 establish notice, comment, withdrawal, emergency provisions, effective dates and authoritative text."
      }
    ],
    "related": [
      {
        "label": "Texas government agencies",
        "href": "/texas-government/agencies"
      },
      {
        "label": "Texas laws",
        "href": "/laws"
      },
      {
        "label": "Texas Legislature",
        "href": "/texas-legislature"
      }
    ],
    "methodology": "KeepTXRed reviewed the current Secretary of State Rules & Meetings resource and Texas Legislative Council's Government Code Chapter 2001 on December 3, 2026. This guide distinguishes proposal, adoption, filing and effective date; verify the particular notice, any statutory exception and the current official rule before applying it."
  },
  "texas-precinct-chairs-county-parties": {
    "slug": "texas-precinct-chairs-county-parties",
    "title": "Texas Precinct Chairs and County Parties Explained: What They Do and How They’re Chosen",
    "dek": "A neutral guide to Texas county and precinct party offices, county executive committees, primary-election duties, conventions, vacancies, eligibility and the difference between a party office and a government office.",
    "eyebrow": "Texas election administration guide",
    "updated": "2026-12-17",
    "verified": "2026-12-08",
    "keyTakeaways": [
      "A precinct chair is a political-party office tied to a county election precinct, not a general county-government office.",
      "County executive committees are chaired by the county chair and include the party’s precinct chairs in that county.",
      "Secretary of State guidance describes county executive committees as performing important primary-election and party-convention duties.",
      "Eligibility and filing rules for party offices are distinct from the general rules for public office.",
      "Party administration and county election administration interact during primaries but are not the same institution."
    ],
    "sections": [
      {
        "heading": "What a precinct chair is",
        "paragraphs": [
          "The Texas Secretary of State describes precinct chairs as political-party representatives for county election precincts. They are normally elected through the party primary and serve with the county chair on that party’s county executive committee. Under Election Code §171.0221, when the only candidate is unopposed and there is no write-in candidate, the election for that office is not held; the otherwise eligible candidate is declared elected at the local canvass. Their role belongs to party organization rather than the general governmental structure of the county.",
          "That distinction matters because the title can sound like a county-government position. A precinct chair does not become a county commissioner, election administrator or justice of the peace by holding the party office."
        ]
      },
      {
        "heading": "How the county executive committee fits together",
        "paragraphs": [
          "The Secretary of State’s county-chair handbook says the county executive committee governs a political party’s activities at the county level. It is chaired by the county chair and consists of the party’s precinct chairs in that county.",
          "The committee has responsibilities connected to the party primary and other party functions, including duties described in the Election Code and SOS guidance. Operational questions should be checked against the current handbook and law because procedures can depend on the election and circumstance."
        ]
      },
      {
        "heading": "What precinct chairs do beyond appearing on the ballot",
        "paragraphs": [
          "SOS guidance says precinct chairs run their party’s precinct conventions in their county election precinct and can serve on other party executive committees when the relevant district includes their precinct. Executive committees can also have roles in certain nomination-vacancy processes.",
          "That is why precinct-chair races can matter inside party organization even though the office does not exercise general governmental authority. The office participates in local party governance and specified election-related functions."
        ]
      },
      {
        "heading": "Eligibility and filing are party-office rules",
        "paragraphs": [
          "The Secretary of State’s 2026 candidate guide says a candidate for county or precinct chair must be a qualified voter of the county, and a precinct-chair candidate must reside in the relevant election precinct. The guide also describes restrictions involving candidacy for or holding certain other elective offices.",
          "The 2026 primary cycle has passed. Do not assume the same filing dates apply to the next cycle. Check the current Secretary of State candidate guide, applicable statute and party filing authority for the particular office."
        ]
      },
      {
        "heading": "Party organization and election administration are connected but separate",
        "paragraphs": [
          "Texas primaries involve both political parties and public election infrastructure. County parties can contract for election services or participate in joint-primary arrangements, while county election officials and other authorities perform duties under the Election Code.",
          "When looking for an official, first determine whether the issue concerns party administration, a county governmental service or an election-administration duty. A county commissioner's office is not interchangeable with the party's county chair."
        ],
        "bullets": [
          "Label precinct chair and county chair as party offices.",
          "Show the county and precinct attached to the office.",
          "Use current SOS guidance for filing deadlines and eligibility.",
          "Separate party executive committees from county government bodies.",
          "Link primary-administration claims to the Election Code or SOS handbook."
        ]
      },
      {
        "heading": "Party affiliation, conventions and vacancies",
        "paragraphs": [
          "Voting in a party primary generally affiliates the voter with that party for that voting year. The Secretary of State's affiliation guidance explains how that affects subsequent primary or runoff participation. The general election is a separate election; primary affiliation does not dictate a voter's general-election choices.",
          "Precinct conventions and county executive committee meetings are party functions governed by applicable law and party rules. A vacancy in a party office and a vacancy in a public nomination can involve different procedures. Identify the exact vacancy and consult the applicable rules; do not assume that the county commissioners court fills it.",
          "For election location, registration or ballot administration, consult the relevant county elections office. For party office records or party meeting information, contact the applicable county party. For filing eligibility, consult official state guidance for the election cycle.",
          "Worked comparison checked December 17, 2026: [Election Code §171.024](https://statutes.capitol.texas.gov/GetStatute.aspx?Code=EL&Value=171.024) makes the county executive committee the appointing body for a vacancy on that committee. For county chair, a majority of the committee membership must participate; for precinct chair, the party’s rule sets the quorum percentage. Both require a favorable majority of the members who vote. Do not use the county-chair participation threshold to decide a precinct-chair quorum. The section also bars filling a vacancy before the affected term begins and calls for the county chair to report the replacement name to the Secretary of State. That is a party-office vacancy rule, not a procedure for filling public office or a public nomination."
        ]
      }
    ],
    "faq": [
      {
        "q": "Is a Texas precinct chair a county-government official?",
        "a": "No. It is a political-party office associated with a county election precinct and the party’s county executive committee."
      },
      {
        "q": "Who sits on a county executive committee?",
        "a": "SOS guidance describes the committee as the county chair plus the party’s precinct chairs in that county."
      },
      {
        "q": "How is a precinct chair chosen?",
        "a": "Ordinarily through the party primary. An otherwise eligible unopposed candidate with no write-in opponent is declared elected at the local canvass without an election for that office under Election Code §171.0221. Vacancies are a separate process."
      },
      {
        "q": "Why do precinct chairs matter?",
        "a": "They participate in county party governance, precinct conventions and other statutory party functions, including certain nomination-vacancy processes."
      }
    ],
    "sources": [
      {
        "name": "Texas Secretary of State — County Chair Handbook",
        "url": "https://www.sos.texas.gov/sites/default/files/form-library/documents/county-chair-handbook.pdf",
        "note": "Official handbook describing county chairs, precinct chairs and party executive committees."
      },
      {
        "name": "Texas Secretary of State — Running for County or Precinct Chair in 2026",
        "url": "https://www.sos.texas.gov/elections/candidates-guide-2026",
        "note": "Historical 2026-cycle eligibility, residency and filing guidance; consult the current cycle for future deadlines."
      },
      {
        "name": "Texas Election Code — Chapter 161",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.161.htm",
        "note": "Statutory requirements for political parties and the eligibility of party officers."
      },
      {
        "name": "Texas Election Code — Chapter 171",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.171.htm",
        "note": "County party executive committee provisions."
      },
      {
        "name": "Texas Election Code — §171.024, county executive committee vacancies",
        "url": "https://statutes.capitol.texas.gov/GetStatute.aspx?Code=EL&Value=171.024",
        "note": "Compare appointment, participation, quorum, voting and reporting rules for the two party offices."
      },
      {
        "name": "Secretary of State — Party affiliation questions",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2020-05",
        "note": "Primary and runoff affiliation guidance."
      }
    ],
    "related": [
      {
        "label": "Texas Politics",
        "href": "/texas-politics"
      },
      {
        "label": "County elections",
        "href": "/county-elections"
      },
      {
        "label": "Register to vote",
        "href": "/register-to-vote"
      }
    ],
    "methodology": "This guide uses current Texas Secretary of State election guidance and distinguishes political-party offices from county governmental offices and election-administration offices. Election-cycle dates or eligibility rules are dated and should be reverified each cycle."
  },
  "texas-governor-veto-power": {
    "slug": "texas-governor-veto-power",
    "title": "How the Texas Governor’s Veto Works: Deadlines, Line-Item Vetoes and Overrides",
    "dek": "A constitutional guide to Texas veto power: what happens when a bill reaches the governor, how reconsideration and overrides work, what changes after adjournment and why appropriation line-item vetoes are different.",
    "eyebrow": "Texas constitutional powers guide",
    "updated": "2026-09-28",
    "keyTakeaways": [
      "Article IV, Section 14 of the Texas Constitution establishes the governor’s approval and veto process for bills.",
      "A vetoed bill can be reconsidered under the constitutional process when the Legislature is available to act, with a two-thirds vote of members present required in each chamber.",
      "The Constitution contains timing rules for bills presented to the governor and separately addresses bills remaining with the governor after adjournment.",
      "The governor has line-item veto authority over items of appropriation, which is different from vetoing an ordinary policy bill.",
      "The Legislative Reference Library maintains session-by-session veto records and governor veto documents."
    ],
    "sections": [
      {
        "heading": "The constitutional starting point",
        "paragraphs": [
          "Article IV, Section 14 of the Texas Constitution provides that bills passed by both houses are presented to the governor. The governor can approve a bill by signing it or disapprove it through the constitutional veto process. If a bill is returned with objections while the Legislature can act, the originating chamber can reconsider it.",
          "The constitutional text, rather than political custom, controls the formal veto mechanics, making it the first source to check for a deadline, override or line-item question."
        ]
      },
      {
        "heading": "How an override works while the Legislature can reconsider",
        "paragraphs": [
          "For a returned veto, Article IV, Section 14 describes reconsideration first in the chamber where the bill originated. If two-thirds of the members present agree to pass it, the measure goes to the other chamber, where the same two-thirds-of-members-present threshold applies.",
          "The Constitution also requires yeas and nays to be entered in the journals for the override votes. A KTR veto record should therefore link the veto document and the recorded legislative action when an override is attempted."
        ]
      },
      {
        "heading": "Why adjournment changes the practical picture",
        "paragraphs": [
          "The Constitution contains timing rules for bills presented to the governor and specifically addresses bills remaining with the governor when the Legislature adjourns. Post-session deadlines matter because the Legislature may no longer be assembled to immediately reconsider a veto.",
          "The Legislative Reference Library tracks session deadlines and final veto outcomes. KTR should use the session-specific official calendar or LRL record rather than applying one generic date to every regular or called session."
        ]
      },
      {
        "heading": "Line-item vetoes apply to appropriations",
        "paragraphs": [
          "Article IV, Section 14 gives the governor authority to object to one or more items of appropriation in a bill containing several appropriation items. This differs from vetoing an ordinary policy bill in full because the constitutional power can target appropriation items while other portions remain.",
          "The Legislative Reference Library identifies line-item vetoes separately in its session records. KTR should preserve that distinction on bill and budget pages rather than labeling every executive objection simply as a veto."
        ]
      },
      {
        "heading": "How to verify a Texas veto",
        "paragraphs": [
          "A complete record includes the bill and session, final legislative action, governor’s veto document, date and any later reconsideration. The Legislative Reference Library maintains veto lists by session and governor-document collections that help assemble those pieces.",
          "KTR should not infer a veto from a political statement or from the absence of a signature. Official bill history and veto records should be checked because the constitutional process also allows circumstances in which a bill becomes law without the governor’s signature."
        ],
        "bullets": [
          "Use the Texas Constitution for the legal framework.",
          "Use official bill history for status and dates.",
          "Use LRL records for veto documents and session history.",
          "Label line-item vetoes separately from full bill vetoes.",
          "Do not assume every unsigned bill was vetoed."
        ]
      }
    ],
    "faq": [
      {
        "q": "Can the Texas Legislature override a governor’s veto?",
        "a": "Yes, when the constitutional reconsideration procedure is available. Article IV, Section 14 provides for passage by two-thirds of the members present in each chamber after reconsideration."
      },
      {
        "q": "Can the governor veto only part of a bill?",
        "a": "The Constitution provides line-item veto authority for items of appropriation in bills containing several appropriation items. That is distinct from a general power to rewrite ordinary policy bills line by line."
      },
      {
        "q": "Does every bill require the governor’s signature?",
        "a": "No. The constitutional process includes circumstances in which a bill can become law without the governor’s signature."
      },
      {
        "q": "Where can I find historical Texas vetoes?",
        "a": "The Texas Legislative Reference Library maintains veto lists by legislative session and links to governor veto documents."
      }
    ],
    "sources": [
      {
        "name": "Texas Constitution — Article IV, Section 14",
        "url": "https://statutes.capitol.texas.gov/Docs/SDocs/THETEXASCONSTITUTION.pdf",
        "note": "Constitutional approval, veto, reconsideration and appropriation-item veto framework."
      },
      {
        "name": "Texas Legislative Reference Library — Vetoes by Session",
        "url": "https://www.lrl.texas.gov/legis/Vetoes/lrlhome.cfm",
        "note": "Session-by-session veto counts and bill lists."
      },
      {
        "name": "Texas Legislative Reference Library — General Appropriations Acts",
        "url": "https://lrl.texas.gov/legis/approbills.cfm",
        "note": "Appropriations acts and line-item-veto history."
      }
    ],
    "related": [
      {
        "label": "Powers of the Texas Governor",
        "href": "/news/powers-of-texas-governor-explained"
      },
      {
        "label": "Texas bill lookup",
        "href": "/bills"
      },
      {
        "label": "Texas laws effective dates",
        "href": "/laws/effective-dates"
      }
    ],
    "methodology": "KeepTXRed uses Article IV, Section 14 as the controlling constitutional framework and the Legislative Reference Library plus official bill histories for session-specific veto records. Full vetoes and appropriation line-item vetoes are labeled separately."
  }
};

export const SEARCH_RECOVERY_AUTHORITY_SLUGS = Object.keys(SEARCH_RECOVERY_AUTHORITY_GUIDES);
