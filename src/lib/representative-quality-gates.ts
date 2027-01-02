import pilot from "@/data/representative-research-pilot.json";
import expansion from "@/data/representative-research-script2.json";
import type { Rep } from "@/data/representatives";
import { speakerActivityFor } from "@/data/representative-speaker-activity";
import type { RepresentativeAuthority } from "@/data/representative-authority";
import { projectReviewedRepresentativeResearch } from "@/lib/representative-reviewed-research";

/** Internal publishing states, not Google's assessment of search quality. */
export type RepresentativeCertificationState =
  | "AUTHORITY_READY"
  | "NOT_READY"
  | "VERIFICATION_FAILED";

export type PilotResearchRecord = (typeof pilot.records)[number];

type EditorialReview = {
  name: string;
  office: "Texas Senate" | "Texas House";
  district: string;
  party: "R" | "D";
  officialUrl: string;
  biography: string;
  identityChecked: string;
  source: string;
};

/**
 * Explicit, dated identity reviews for the pilot. The summaries are written
 * against linked House/Senate primary biographies, not LLM-generated fillers.
 * A synchronized roster change that disagrees with a review FAILS CLOSED.
 */
export const EDITORIAL_REVIEWS: Record<string, EditorialReview> = {
  "alma-allen": {
    name: "Alma Allen", office: "Texas House", district: "House District 131", party: "D",
    officialUrl: "https://house.texas.gov/members/2100",
    biography: "Alma Allen is the Democratic member of Texas House District 131, covering part of Harris County. The Legislative Reference Library records eleven consecutive terms, beginning January 11, 2005, and her current 89th Legislature term from January 14, 2025. Her education and school administration background predates her House service. During the 89th Legislature she serves on Corrections and Public Education. In her September 2, 2025 farewell remarks, she announced retirement while stating that she would serve until the end of her term. Her current office is distinct from the historical legislative bill roles displayed below; those roles do not establish how she voted.",
    identityChecked: "2026-12-26", source: "https://lrl.texas.gov/legeLeaders/members/memberDisplay.cfm?memberID=5611",
  },
  "mano-deayala": {
    name: "Mano DeAyala", office: "Texas House", district: "House District 133", party: "R",
    officialUrl: "https://house.texas.gov/members/4135",
    biography: "Mano DeAyala is the Republican member of Texas House District 133, covering part of Harris County in west Houston. The Legislative Reference Library dates his first House term to January 10, 2023. His current 89th Legislature term began January 14, 2025. The official committee record lists three assignments, including the vice chairmanship of the appropriations subcommittee responsible for general government, the judiciary, and criminal justice and public safety. In the second called session, he was a joint author of HB 1 on youth camp emergency preparedness, effective September 5, 2025. His regular-session sponsorship of SB 827 concerned electronic voting system audits; the official report records an effective date of September 1, 2025. These historical bill roles do not by themselves establish how he voted.",
    identityChecked: "2026-12-26", source: "https://lrl.texas.gov/legeleaders/members/memberDisplay.cfm?memberID=5901",
  },
  "tom-oliverson": {
    name: "Tom Oliverson", office: "Texas House", district: "House District 130", party: "R",
    officialUrl: "https://house.texas.gov/members/3535",
    biography: "Tom Oliverson is the Republican member for Texas House District 130 in Harris County. The Legislative Reference Library records five consecutive terms beginning January 10, 2017. The official Legislative Directory lists his occupation as anesthesiologist and his degrees from Sam Houston State University and Baylor College of Medicine. The 89th Legislature record names five committee assignments, including the Article II appropriations subcommittee and a select committee on health care affordability. The role-linked examples below distinguish official historical bill dispositions from personal voting records; sponsorship does not establish whether legislation became law.",
    identityChecked: "2026-12-26", source: "https://lrl.texas.gov/legeLeaders/members/memberDisplay.cfm?memberID=5812",
  },
  "marc-lahood": {
    name: "Marc LaHood", office: "Texas House", district: "House District 121", party: "R",
    officialUrl: "https://house.texas.gov/members/4595",
    biography: "Marc LaHood began serving San Antonio's House District 121 in January 2025. The Texas House biography page contains no substantive text; the official Legislative Directory identifies him as a lawyer and lists a law degree from St. Mary's School of Law. In the 89th Legislature he was appointed to Judiciary and Civil Jurisprudence, its Family and Fiduciary Relationships subcommittee, and Transportation. He authored HB 1193 addressing confidentiality of particular information in a declaration of informal marriage; the 2025 official bill history records it as effective. The documented office, training and bill outcome stand on distinct government sources rather than assumptions from an empty biography.",
    identityChecked: "2026-11-06", source: "https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A4595",
  },
  "mark-dorazio": {
    name: "Mark Dorazio", office: "Texas House", district: "House District 122", party: "R",
    officialUrl: "https://house.texas.gov/members/4145",
    biography: "Mark Dorazio serves House District 122 in Bexar County. His official House biography describes a construction career that began in residential carpentry and grew into Dorazio Enterprises, a San Antonio-area industrial and civil construction business. The published 89th Legislature committee roster places him on Homeland Security, Public Safety and Veterans' Affairs and Human Services, with the vice chairmanship of the Defense and Veterans' Affairs subcommittee. He authored HB 1056 concerning recognition of gold and silver specie as legal tender and a gold-and-silver transactional currency; the official 2025 history records the measure as effective, not merely introduced.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/4145/biography",
  },
  "diego-bernal": {
    name: "Diego Bernal", office: "Texas House", district: "House District 123", party: "D",
    officialUrl: "https://house.texas.gov/members/3110",
    biography: "Diego Bernal represents House District 123 in San Antonio. A graduate of the University of Michigan's undergraduate, social-work and law programs, he previously served as a social worker and as a MALDEF staff attorney in San Antonio, according to his official House biography. His 89th Legislature appointments were Public Education, where he was vice chair, and Ways and Means with its Property Tax Appraisals subcommittee. He authored HB 2 on public education and school finance; the official 89th Legislature history records that bill as signed by the governor. That dated result is distinguishable from earlier legislation and from his other sponsored measures.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3110/biography",
  },
  "josey-garcia": {
    name: "Josey Garcia", office: "Texas House", district: "House District 124", party: "D",
    officialUrl: "https://house.texas.gov/members/4170",
    biography: "Josey Garcia represents House District 124 on San Antonio's west side. Her Texas House biography documents 20 years of U.S. Air Force service, including deployments overseas, followed by community organizing and cofounding Uniting America Outreach in 2020. The 89th Legislature committee assignment document places her on Energy Resources, Natural Resources and Redistricting. She authored HB 1875 directing a General Land Office study concerning Texas veterans cemeteries; the official bill history records the 2025 measure as effective. That source-backed example is more precise than treating all activity under the broad category of veterans policy as enacted legislation.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/4170/biography",
  },
  "ray-lopez": {
    name: "Ray Lopez", office: "Texas House", district: "House District 125", party: "D",
    officialUrl: "https://house.texas.gov/members/3915",
    biography: "Reynaldo T. 'Ray' Lopez represents House District 125 in west and northwest San Antonio. His Texas House biography records a telecommunications career at AT&T, service in the Army Reserve, and earlier election to the Northside Independent School District board, including its presidency. His 89th Legislature assignments were Homeland Security, Public Safety and Veterans' Affairs, where he was vice chair, and Land and Resource Management. He authored HB 132 regarding confidentiality of information connected with prevention and investigation of hostile acts by foreign adversaries; the official 2025 bill history records it as effective. The profile retains separate bill roles and recorded statuses rather than a claimed vote tally.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3915/biography",
  },
  "sam-harless": {
    name: "Sam Harless", office: "Texas House", district: "House District 126", party: "R",
    officialUrl: "https://house.texas.gov/members/3775",
    biography: "Sam Harless represents House District 126 in northwest Harris County. His official House biography describes ownership of Fred Fincher Motors with his wife Patricia, service on local law-enforcement training advisory boards, and support for community education and arts organizations in the Spring area. The dated 89th Legislature committee roster names him chair of Corrections, alongside House Administration and Licensing and Administrative Procedures. He authored HB 2282 concerning reimbursement fees for peace officers' services in processing arrests; the official 2025 legislative history lists it as effective. These specific committee and bill records are not interchangeable with unsupported campaign claims.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3775/biography",
  },
  "charles-cunningham": {
    name: "Charles Cunningham", office: "Texas House", district: "House District 127", party: "R",
    officialUrl: "https://house.texas.gov/members/4130",
    biography: "Charles Cunningham first won House District 127 in 2022, representing Humble, Huffman, Kingwood and Atascocita. The Texas House biography documents long-standing service in the area including leadership with Humble Area Assistance Ministries and community school organizations, as well as U.S. Army service. During the 89th Legislature he sat on Local and Consent Calendars, Public Education and Public Health, including its Disease Prevention and Women's and Children's Health subcommittee. He authored HB 1178 creating a temporary certification path for teachers certified in other states; the official bill history lists it as effective. This outcome is grounded in the dated source, not inferred from its introduction.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/4130/biography",
  },
  "briscoe-cain": {
    name: "Briscoe Cain", office: "Texas House", district: "House District 128", party: "R",
    officialUrl: "https://house.texas.gov/members/3265",
    biography: "Briscoe Cain represents House District 128 in east Harris County. The official Texas House biography documents his University of Houston-Downtown degree, South Texas College of Law training, private law practice and service in the Texas State Guard. For the 89th Legislature he was assigned to Agriculture and Livestock and Delivery of Government Efficiency. The legislative record illustrates why outcomes must be checked separately: Cain authored HB 1397 on state custody and display of historic founding documents, listed as effective, while his separate HB 2520 on open meetings was vetoed. Neither authorship nor the bill's subject should be mistaken for a personal roll-call vote.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3265/biography",
  },
  "dennis-paul": {
    name: "Dennis Paul", office: "Texas House", district: "House District 129", party: "R",
    officialUrl: "https://house.texas.gov/members/3090",
    biography: "Dennis Paul represents House District 129 in the Houston–Clear Lake area. His official House biography documents engineering degrees from the University of Houston, including a structural-engineering master's degree, and founding Paul Engineering in Webster after earlier private-sector engineering work. In the 89th Legislature he served on Insurance and Transportation and was vice chair of the Transportation Funding subcommittee. His authored HB 138 established the Health Impact, Cost and Coverage Analysis Program and is recorded as effective in the official 2025 bill history. The linked legislative sample differentiates individual sponsorship, committee assignments and the recorded disposition of each measure.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3090/biography",
  },
  "rhetta-bowers": {
    name: "Rhetta Bowers", office: "Texas House", district: "House District 113", party: "D",
    officialUrl: "https://house.texas.gov/members/3565",
    biography: "Rhetta Andrews Bowers has represented Dallas County's House District 113 since 2019, covering parts of Rowlett, Garland, Mesquite and Seagoville. Her official House biography details work as a broadcast journalist and educational-services coordinator at KERA, followed by local service on the Rowlett Parks and Recreation Advisory Board. Her dated 89th Legislature committee record includes Criminal Jurisprudence, Delivery of Government Efficiency and the vice chairmanship of Local and Consent Calendars. Her authored HB 1734 concerned transfers of certain parent-child court files and is recorded as effective in the state bill history; other measures have different outcomes.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3565/biography",
  },
  "john-bryant": {
    name: "John Bryant", office: "Texas House", district: "House District 114", party: "D",
    officialUrl: "https://house.texas.gov/members/4120",
    biography: "John Wiley Bryant represents Dallas County House District 114. The Legislative Reference Library documents House terms from 1974 through 1983 and a return in 2023, a significant break that a routine first-election date would obscure. The state Legislative Directory lists him as an attorney with a Southern Methodist University B.A. and J.D.; the official House biography page contains no substantive text. In the 89th Legislature he served on Public Education and Pensions, Investments and Financial Services. His authored HB 2703 designating July as American Patriotism Month is recorded as effective. This session-specific work is kept distinct from earlier decades.",
    identityChecked: "2026-11-06", source: "https://www.lrl.texas.gov/legeLeaders/members/memberDisplay.cfm?memberID=499",
  },
  "cas-garcia-hernandez": {
    name: "Cas Garcia Hernandez", office: "Texas House", district: "House District 115", party: "D",
    officialUrl: "https://house.texas.gov/members/4495",
    biography: "Cassandra Garcia Hernandez began representing House District 115 in Dallas County in January 2025, with Farmers Branch listed as her home city in the Legislative Reference Library. The House biography page is empty, so the official Legislative Directory supplies the documented qualifications: lawyer, University of Houston B.B.A., and South Texas College of Law J.D. Her 89th Legislature committee assignments were Appropriations and Intergovernmental Affairs, including vice chairmanship of the State-Federal Relations subcommittee. She authored HB 4325 on civil liability for prohibited barratry, which the official 2025 history records as effective. No additional personal history is assumed.",
    identityChecked: "2026-11-06", source: "https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A4495",
  },
  "trey-martinez-fischer": {
    name: "Trey Martinez Fischer", office: "Texas House", district: "House District 116", party: "D",
    officialUrl: "https://house.texas.gov/members/2835",
    biography: "Trey Martinez Fischer serves San Antonio's House District 116 and previously led both the House Democratic Caucus and Mexican American Legislative Caucus. His House biography documents studies at UT San Antonio, a Baruch College master's degree in public administration, and a law degree from the University of Texas. The official 89th Legislature roster lists him as vice chair of Ways and Means and a member of Culture, Recreation and Tourism. His authored HB 20 established an Applied Sciences Pathway program and is recorded as effective. The profile distinguishes that measure's actual status and authorship from any unverified lifetime claim.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/2835/biography",
  },
  "philip-cortez": {
    name: "Philip Cortez", office: "Texas House", district: "House District 117", party: "D",
    officialUrl: "https://house.texas.gov/members/2365",
    biography: "Philip Cortez represents House District 117 on San Antonio's south and west sides. Before entering the House in 2013, he was a San Antonio city councilmember; the official biography also documents a University of Texas at Austin doctorate in educational administration and 20 years of U.S. Air Force service ending in 2019. His 89th Legislature committees were Homeland Security, Public Safety and Veterans' Affairs and Intergovernmental Affairs, including chairmanship of the Defense and Veterans' Affairs subcommittee. His authored HB 1052 addressed telemedicine, teledentistry and telehealth coverage and is recorded as effective in the official bill history.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/2365/biography",
  },
  "john-lujan": {
    name: "John Lujan", office: "Texas House", district: "House District 118", party: "R",
    officialUrl: "https://house.texas.gov/members/3145",
    biography: "John Lujan serves House District 118 in South, East and Northeast Bexar County. His Texas House biography records five years as a Bexar County sheriff's deputy and more than 25 years with the San Antonio Fire Department, alongside work developing an IT business. During the 89th Legislature he served on Appropriations, Local and Consent Calendars, and Trade, Workforce and Economic Development, and chaired the International Relations subcommittee. He authored HB 1211 about tuition and fee exemptions for certain students attending Texas public higher-education institutions. The official bill history marks it effective; coauthored measures are separately identified.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3145/biography",
  },
  "liz-campos": {
    name: "Liz Campos", office: "Texas House", district: "House District 119", party: "D",
    officialUrl: "https://house.texas.gov/members/3950",
    biography: "Elizabeth 'Liz' Campos represents House District 119 around east San Antonio. Her official House biography records decades as a legal administrator, service in legislative staff jobs including Senate chief of staff, and her status as the first woman elected to the district. The 89th Legislature assigned her to Delivery of Government Efficiency and Public Health, where she served as vice chair. Her authored HB 1866 on state law-enforcement authority for certain National Park Service officers is recorded as effective, but her separate HB 3772 electronic-cigarette proposal remained in committee. The difference matters when evaluating an officeholder's actual legislative outcomes.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3950/biography",
  },
  "barbara-gervin-hawkins": {
    name: "Barbara Gervin-Hawkins", office: "Texas House", district: "House District 120", party: "D",
    officialUrl: "https://house.texas.gov/members/3445",
    biography: "Barbara Gervin-Hawkins represents House District 120 in parts of San Antonio, Converse, Windcrest and Kirby. Her official biography documents helping found the George Gervin Youth Center and George Gervin Academy and earlier service on the San Antonio Zoning Commission. In the 89th Legislature the published House roster assigns her to Appropriations, Redistricting and Ways and Means. Her authored HB 2894 concerns state aid for certain local governments affected by property-tax provisions and is recorded as effective in the official history. Other sponsored bills are not automatically described as enacted.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3445/biography",
  },
  "chris-turner": {
    name: "Chris Turner", office: "Texas House", district: "House District 101", party: "D",
    officialUrl: "https://house.texas.gov/members/4680",
    biography: "Chris Turner serves House District 101 in Tarrant County, including Arlington and Grand Prairie. The House biography documents work on veterans benefits, school finance and earlier Democratic Caucus leadership. The 89th Legislature official committee list records State Affairs and Ways and Means, including chairmanship of the Property Tax Appraisals subcommittee, not the older assignments still described in his biography. The sourced bill histories below distinguish actual 89th-session legislative roles and outcomes from unverifiable roll-call totals.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/4680/biography",
  },
  "ana-maria-rodriguez-ramos": {
    name: "Ana-Maria Rodriguez Ramos", office: "Texas House", district: "House District 102", party: "D",
    officialUrl: "https://house.texas.gov/members/3735",
    biography: "Ana-María Rodríguez Ramos represents Dallas County House District 102 and was first elected in 2018. Her official House biography identifies a law and community-revitalization career, with education at UT Arlington, Texas Woman's University and Southern Methodist University. The 89th Legislature committee record lists Criminal Jurisprudence and Delivery of Government Efficiency, superseding earlier committee references in her biography. Official histories on this profile distinguish recorded individual sponsor roles and bill status without implying that every measure became law.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3735/biography",
  },
  "rafael-anchia": {
    name: "Rafael Anchía", office: "Texas House", district: "House District 103", party: "D",
    officialUrl: "https://house.texas.gov/members/2150",
    biography: "Rafael Anchía represents House District 103 across western Dallas County communities. His House biography records previous Dallas ISD trustee service, Tulane legal education and leadership of the Mexican American Legislative Caucus. During the 89th Legislature he served on Environmental Regulation and State Affairs and chaired the Telecommunications and Broadband subcommittee, according to the official committee roster. Linked bill histories identify individual author or sponsor roles and their recorded outcomes, not a comprehensive collection of votes.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/2150/biography",
  },
  "jessica-gonzalez": {
    name: "Jessica González", office: "Texas House", district: "House District 104", party: "D",
    officialUrl: "https://house.texas.gov/members/3335",
    biography: "Jessica González represents Dallas County House District 104. Her official House biography records criminology and criminal-justice studies at UT Arlington, legal education and practice, and earlier public-policy work in Washington, D.C. The 89th Legislature committee roster lists Insurance, Judiciary and Civil Jurisprudence with Family and Fiduciary Relationships, and Local and Consent Calendars. The source-linked bill research distinguishes the documented role on each measure and its legislative status, rather than presenting all introductions as successful laws.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3335/biography",
  },
  "terry-meza": {
    name: "Terry Meza", office: "Texas House", district: "House District 105", party: "D",
    officialUrl: "https://house.texas.gov/members/3455",
    biography: "Terry Meza represents House District 105 in the Irving area. Her House biography documents prior teaching, nonprofit economic-development and workforce work, and two decades of legal practice. Because that biography still names committee assignments from 2023, the 89th Legislature committee record is used for current-session scope: Corrections and Trade, Workforce and Economic Development. The dated government bill histories below record specific legislative sponsor roles and outcomes, not a complete lifetime total.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3455/biography",
  },
  "jared-patterson": {
    name: "Jared Patterson", office: "Texas House", district: "House District 106", party: "R",
    officialUrl: "https://house.texas.gov/members/3655",
    biography: "Jared Patterson serves House District 106 in Denton County and was first elected in 2018. His official House biography cites Texas A&M University and describes legislative work related to school libraries, taxes, public safety and transportation. The published 89th Legislature committee roster records his chairmanship of Local and Consent Calendars and membership on Licensing and Administrative Procedures, Transportation and its Transportation Funding subcommittee. The linked bill histories distinguish recorded roles and outcomes from an unsupported assertion of floor votes.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3655/biography",
  },
  "linda-garcia": {
    name: "Linda Garcia", office: "Texas House", district: "House District 107", party: "D",
    officialUrl: "https://house.texas.gov/members/4485",
    biography: "Linda Garcia represents Dallas County House District 107 from Mesquite. Her House biography is blank; the official Texas Legislative Directory instead identifies her occupation as author and records business and marketing education. The Texas Legislature's 89th-session member record confirms Delivery of Government Efficiency and Pensions, Investments and Financial Services committee assignments. This page does not invent a personal history from a missing biography. The official bill histories below document dated individual sponsorship roles and legislative outcomes.",
    identityChecked: "2026-11-06", source: "https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A4485",
  },
  "morgan-meyer": {
    name: "Morgan Meyer", office: "Texas House", district: "House District 108", party: "R",
    officialUrl: "https://house.texas.gov/members/3075",
    biography: "Morgan Meyer represents House District 108 in Dallas County, including University Park and Highland Park. First elected in 2014, his official biography discusses prior Texas tax legislation and human-trafficking laws. The published 89th Legislature committee roster lists him as chair of Ways and Means and a member of House Administration. This profile separately links its own 89th-session records to distinguish authored or sponsored measures and their recorded status; older achievements are not automatically assigned to a later legislative session.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3075/biography",
  },
  "aicha-davis": {
    name: "Aicha Davis", office: "Texas House", district: "House District 109", party: "D",
    officialUrl: "https://house.texas.gov/members/4465",
    biography: "Aicha Davis represents House District 109 in Dallas County and began legislative service in 2025, according to the Texas Legislative Reference Library. Because her official House biography is blank, this profile uses official Legislative Directory records documenting an education career, a Southern Mississippi bachelor's degree and a University of North Texas education master's degree. The 89th Legislature committee roster lists Higher Education and Human Services. Actual source-linked bill histories supply the dated activity instead of invented biography or voting totals.",
    identityChecked: "2026-11-06", source: "https://lrl.texas.gov/legeleaders/members/memberdisplay.cfm?memberID=5921",
  },
  "toni-rose": {
    name: "Toni Rose", office: "Texas House", district: "House District 110", party: "D",
    officialUrl: "https://house.texas.gov/members/2555",
    biography: "Toni Rose represents House District 110 in Dallas County, including Oak Cliff, Pleasant Grove and Balch Springs. Her official House biography describes health and mental-health policy work and a Paul Quinn College education. In the 89th Legislature she served as vice chair of Calendars and on Appropriations and Human Services, with Article II budget-subcommittee work documented in her House-issued newsletter. Official bill histories below distinguish individual legislative roles and enacted outcomes without relying on unsupported aggregate performance claims.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/2555/biography",
  },
  "yvonne-davis": {
    name: "Yvonne Davis", office: "Texas House", district: "House District 111", party: "D",
    officialUrl: "https://house.texas.gov/members/2625",
    biography: "Yvonne Davis represents House District 111 in Dallas County, where Texas Legislative Reference Library service records date her House tenure to 1993. The Library's official 89th Legislature committee history lists Land and Resource Management and State Affairs, which differ from her Judiciary and Transportation work in earlier sessions. Her linked 89th-session histories identify individual bill roles and recorded statuses rather than mixing decades of service into an unverified lifetime count or claiming every measure passed.",
    identityChecked: "2026-11-06", source: "https://lrl.texas.gov/legeleaders/members/memberdisplay.cfm?memberID=116",
  },
  "angie-button": {
    name: "Angie Button", office: "Texas House", district: "House District 112", party: "R",
    officialUrl: "https://house.texas.gov/members/2510",
    biography: "Angie Chen Button serves House District 112 in Dallas County communities including Garland, Richardson and Rowlett. Her House biography documents international marketing work at Texas Instruments, service with Dallas Area Rapid Transit, CPA credentials and graduate training in public finance and management science. The official 89th Legislature committee roster identifies her as chair of Trade, Workforce and Economic Development and a member of House Administration and Ways and Means. The sourced bill histories below identify particular legislative roles and recorded results rather than a complete voting record.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/2510/biography",
  },
  "david-lowe": {
    name: "David Lowe", office: "Texas House", district: "House District 91", party: "R",
    officialUrl: "https://house.texas.gov/members/4643",
    biography: "David Lowe represents Texas House District 91 in Tarrant County. His official House biography records U.S. Army military-police service, multiple overseas deployments including Afghanistan, and later law-enforcement work after Texas Peace Officer Academy training. The published 89th Legislature committee roster places him on Corrections and Intergovernmental Affairs and its County and Regional Government subcommittee. Linked official bill histories below document individual roles and the recorded outcomes of measures, rather than a lifetime bill total or roll-call voting history.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/4643/biography",
  },
  "salman-bhojani": {
    name: "Salman Bhojani", office: "Texas House", district: "House District 92", party: "D",
    officialUrl: "https://house.texas.gov/members/4115",
    biography: "Salman Bhojani represents House District 92 in Tarrant County. The official House biography describes his immigration to Texas as a teenager, legal and business career and previous service on the Euless City Council as mayor pro tem. The 89th Legislature's published standing-committee roster lists him as vice chair of Delivery of Government Efficiency and a Trade, Workforce and Economic Development member, including its workforce subcommittee. The official bill-history records below distinguish his separate recorded sponsorship roles and statuses without treating introduced legislation as enacted law.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/4115/biography",
  },
  "tony-tinderholt": {
    name: "Tony Tinderholt", office: "Texas House", district: "House District 94", party: "R",
    officialUrl: "https://house.texas.gov/members/3065",
    biography: "Tony Tinderholt represents House District 94, serving parts of Arlington, Fort Worth and surrounding Tarrant County communities. His official biography describes prior U.S. Air Force and Army service, a later teaching career and business ownership. The 89th Legislature standing-committee roster records Delivery of Government Efficiency and Higher Education, unlike older committee appointments still mentioned in parts of his biography; this dated roster governs the 89th-session summary. His cited bill histories identify actual legislative roles and outcomes, not presumed votes or complete lifetime activity.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/3065/biography",
  },
  "nicole-collier": {
    name: "Nicole Collier", office: "Texas House", district: "House District 95", party: "D",
    officialUrl: "https://house.texas.gov/members/2360",
    biography: "Nicole Collier represents House District 95 in Fort Worth. Her official biography documents a legal career and degrees from the University of Houston and Texas Wesleyan University School of Law, as well as earlier leadership of the Criminal Jurisprudence committee. The House's published 89th Legislature standing-committee assignments list Appropriations and Public Health, distinct from prior-session committee positions mentioned in the biography. The profile's linked 89th-session records trace actual individual bill roles and recorded status; they do not assume every bill passed or every legislative action was a personal floor vote.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/2360/biography",
  },
  "david-cook": {
    name: "David Cook", office: "Texas Senate", district: "Senate District 22", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=22",
    biography: "David Cook took the oath of office for Texas Senate District 22 on December 7, 2026, following a special election. The official Senate biography records his three terms in House District 96 from 2021 to 2026, Mansfield mayoral service from 2008 through 2021, and legal career. His Senate profile currently lists no committee assignments. The linked earlier 89th-session House bill histories document historical legislative roles, not Senate activity or a comprehensive voting record.",
    identityChecked: "2026-12-08", source: "https://senate.texas.gov/member.php?d=22",
  },
  "john-mcqueeney": {
    name: "John McQueeney", office: "Texas House", district: "House District 97", party: "R",
    officialUrl: "https://house.texas.gov/members/4665",
    biography: "John McQueeney was first elected in 2024 to represent House District 97 in southwest Tarrant County, including areas of Fort Worth. His official House biography documents a Texas Christian University business education and an earlier career in logistics, retail development and restaurant operations. The 89th Legislature standing-committee roster lists State Affairs, Licensing and Administrative Procedures, and the Telecommunications and Broadband subcommittee. Linked official 89th-session bill histories show documented individual sponsor roles and outcomes, not fabricated votes or a full legislative career inventory.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/4665/biography",
  },
  "giovanni-capriglione": {
    name: "Giovanni Capriglione", office: "Texas House", district: "House District 98", party: "R",
    officialUrl: "https://house.texas.gov/members/2345",
    biography: "Giovanni Capriglione represents House District 98 in northeast Tarrant County, including communities such as Keller, Southlake and Grapevine. His House biography documents a physics degree, finance MBA, a technology and investment career and ownership of a business-services company. The 89th Legislature committee assignment document lists him as chair of Delivery of Government Efficiency, and as a member of Ways and Means and its Property Tax Appraisals subcommittee. The individually cited bill histories distinguish recorded legislative roles from actual passage and do not claim to capture all votes.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/2345/biography",
  },
  "charlie-geren": {
    name: "Charlie Geren", office: "Texas House", district: "House District 99", party: "R",
    officialUrl: "https://house.texas.gov/members/2945",
    biography: "Charlie Geren represents Texas House District 99 in Tarrant County and was first elected in November 2000. His official biography documents earlier service on the Texas Water Development Board and Tarrant Regional Water District, along with commercial real estate work. The 89th Legislature's standing-committee assignment document identifies him as House Administration chair and a member of General Investigating, Licensing and Administrative Procedures, and State Affairs. This dated roster differs from some committee roles described in his biographical page. The official legislative histories below show individual sponsor roles and actual outcomes, not an unverified lifetime total.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/2945/biography",
  },
  "venton-jones": {
    name: "Venton Jones", office: "Texas House", district: "House District 100", party: "D",
    officialUrl: "https://house.texas.gov/members/4275",
    biography: "Venton Jones represents House District 100, which includes portions of South, West and East Dallas and Oak Cliff. First elected in 2022, his official House biography describes a nonprofit health-policy advocacy career and academic training in community health and health care administration. The published 89th Legislature standing-committee roster lists him as vice chair of Corrections and a member of Appropriations. The 89th-session bill histories linked below are dated examples of distinct recorded legislative roles and outcomes; they are not a complete roll-call voting record or proof that every measure became law.",
    identityChecked: "2026-11-06", source: "https://house.texas.gov/members/4275/biography",
  },
  "carl-tepper": {
    name: "Carl Tepper", office: "Texas House", district: "House District 84", party: "R",
    officialUrl: "https://house.texas.gov/members/4360",
    biography: "Carl Tepper represents House District 84, confined to Lubbock County. The official Texas House biography documents his service as an Air Force C-130 flight engineer during the Persian Gulf War, graduation from Texas Tech in 1995, and later commercial-real-estate and downtown Lubbock redevelopment work. His 89th House committee assignments include Appropriations, Calendars, Redistricting and Intergovernmental Affairs, including chairing its State-Federal Relations subcommittee. The source-linked 89th-session records below distinguish authorship from other sponsorship roles and recorded outcomes, rather than presenting an unverified total of votes or bills.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4360/biography",
  },
  "stan-kitzman": {
    name: "Stan Kitzman", office: "Texas House", district: "House District 85", party: "R",
    officialUrl: "https://house.texas.gov/members/4280",
    biography: "Stan Kitzman represents House District 85, which includes Austin, Colorado, Fayette, Waller and Wharton counties and part of Fort Bend County. His official House biography identifies a former Waller County commissioner, public-school teacher and Texas A&M Agricultural Systems Management graduate. Kitzman served 21 years in the Texas Army National Guard, with three deployments. For the 89th Legislature he served on Appropriations, Agriculture and Livestock and the Sunset Advisory Commission, with additional leadership of the Appropriations Article III subcommittee and the Water Caucus. The dated bill-role histories below are samples of documented 89th-session work, not a complete voting or lifetime record.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4280/biography",
  },
  "john-smithee": {
    name: "John Smithee", office: "Texas House", district: "House District 86", party: "R",
    officialUrl: "https://house.texas.gov/members/4530",
    biography: "John T. Smithee represents House District 86, comprising Armstrong, Dallam, Deaf Smith, Hartley, Oldham, Parmer and Randall counties in the Panhandle. The official Legislative Reference Library records his Texas House service beginning in 1985, including multiple committee chairmanships. The current Legislative Directory identifies his occupation as attorney and confirms a business degree from West Texas A&M and a law degree from Texas Tech. In the 89th Legislature he chairs Criminal Jurisprudence and serves on State Affairs. The House biography page itself contains no substantive biography, so this review relies on the official Legislative Directory, Legislative Reference Library and actual bill histories, and does not invent educational or personal claims.",
    identityChecked: "2026-11-05", source: "https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A4530",
  },
  "caroline-fairly": {
    name: "Caroline Fairly", office: "Texas House", district: "House District 87", party: "R",
    officialUrl: "https://house.texas.gov/members/4480",
    biography: "Caroline Fairly represents House District 87 in the Amarillo area. Her official House biography identifies an Abilene Christian University Business Marketing graduate, previous congressional constituent-service work in Washington, D.C., and medical-negotiation experience with The OccuNet Company. In the 89th House, her committees include Appropriations, Local and Consent Calendars, Natural Resources and the Select Committee on Civil Discourse and Freedom of Speech in Higher Education. The official House member identifier is 4480, not district number 87; this source review corrects the permanent roster link. Specific official bill-history entries below distinguish recorded roles, legislative status and actual passage rather than treating introductions as laws.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4480/biography",
  },
  "ken-king": {
    name: "Ken King", office: "Texas House", district: "House District 88", party: "R",
    officialUrl: "https://house.texas.gov/members/2455",
    biography: "Ken King represents House District 88, covering 19 counties across the Texas Panhandle and South Plains. His official House biography identifies earlier service as Canadian ISD school-board president and Hemphill County Appraisal District board chair, alongside his leadership of Black Gold Pump and Supply in Canadian. In the 89th Legislature he chaired State Affairs and participated in House Administration, the Energy Council and the House Research Organization board. These public office, district and committee facts are distinct from the 89th bill-role source histories displayed below; the sample does not claim to include his entire legislative record or all floor votes.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/2455/biography",
  },
  "candy-noble": {
    name: "Candy Noble", office: "Texas House", district: "House District 89", party: "R",
    officialUrl: "https://house.texas.gov/members/3740",
    biography: "Candy Noble represents House District 89 in eastern Collin County, including communities such as Lucas, Murphy, Princeton and Wylie. Her official House biography identifies an education degree from Hardin-Simmons University, where she also serves as a trustee, and long involvement in Collin County. For the 89th Legislature she serves on Human Services and Ways and Means and is vice chair of the Ways and Means subcommittee on Property Tax Appraisals. The source-linked official histories below separate each recorded bill-author, coauthor, sponsor or cosponsor role from the outcome, avoiding unsupported claims that a filing necessarily became law or reflected a recorded floor vote.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/3740/biography",
  },
  "ramon-romero": {
    name: "Ramon Romero", office: "Texas House", district: "House District 90", party: "D",
    officialUrl: "https://house.texas.gov/members/3060",
    biography: "Ramon Romero represents House District 90 in Fort Worth; the official Texas House biography styles his name Ramón Romero, Jr. and records a 2014 first election after service on the Fort Worth Zoning and Planning commissions. He founded A-Fast Tile and Coping and also owns Stone Mason Supply. In the 89th Legislature he chairs the Mexican American Legislative Caucus and serves on Calendars, Natural Resources and Licensing and Administrative Procedures. The bill-history section below draws individual roles from official 89th-session records and does not assume that all coauthored measures, sponsorships, amendments or floor votes are interchangeable.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/3060/biography",
  },
  "dustin-burrows": {
    name: "Dustin Burrows", office: "Texas House", district: "House District 83", party: "R",
    officialUrl: "https://house.texas.gov/members/3055",
    biography: "Dustin Burrows represents House District 83 and was elected by his House colleagues as the 77th Speaker in January 2025. His official House biography documents earlier leadership of the Calendars and Ways and Means committees and work on investigations of the Uvalde school shooting and Panhandle wildfires. The Speaker presides over floor debate and appoints committee members; those powers differ from authoring or sponsoring legislation. The dated 89th-Legislature Speaker records below show specific committee appointments, interim charges, House proceedings and public statements, without attributing another member’s bill or vote to Burrows.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/speaker",
  },
  "bryan-hughes": {
    name: "Bryan Hughes", office: "Texas Senate", district: "Senate District 1", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=1",
    biography: "Bryan Hughes represents Texas Senate District 1. The official Senate biography records his House service from 2003 to 2017 and his Senate service from 2017 onward. It lists his occupation as an attorney and his hometown as Mineola.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=1",
  },
  "judith-zaffirini": {
    name: "Judith Zaffirini", office: "Texas Senate", district: "Senate District 21", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=21",
    biography: "Judith Zaffirini represents Texas Senate District 21. The official Senate member biography dates her service to 1987 and describes professional experience in communications and education, including 13 years of teaching.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=21",
  },
  "terri-leo-wilson": {
    name: "Terri Leo-Wilson", office: "Texas House", district: "House District 23", party: "R",
    officialUrl: "https://house.texas.gov/members/4290",
    biography: "Terri Leo-Wilson represents Texas House District 23, which includes Chambers County and part of Galveston County. Her official House biography describes prior work in elementary and special education and educational administration.",
    identityChecked: "2026-11-04", source: "https://www.house.texas.gov/members/4290/biography",
  },
  "mihaela-plesa": {
    name: "Mihaela Pleșa", office: "Texas House", district: "House District 70", party: "D",
    officialUrl: "https://house.texas.gov/members/4345",
    biography: "Mihaela Pleșa represents Texas House District 70 in parts of Collin County. The official House biography describes her as a vice chair of the Pensions, Investments and Financial Services committee and a member of the Elections committee.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4345/biography",
  },
  "shelley-luther": {
    name: "Shelley Luther", office: "Texas House", district: "House District 62", party: "R",
    officialUrl: "https://house.texas.gov/members/4645",
    biography: "Shelley Luther represents House District 62, covering Delta, Fannin, Franklin and Grayson counties. The official Legislative Directory identifies her as a business owner with a B.A. degree, while the Texas House member record lists her Sherman district office. Her 89th Legislature committee assignments include Health Care Affordability (Select), Intergovernmental Affairs, and Trade, Workforce and Economic Development. The linked official bill histories below distinguish individual sponsorship roles and recorded legislative outcomes without claiming to show all votes or complete career activity.",
    identityChecked: "2026-11-05", source: "https://legdir.capitol.texas.gov/memberInfo.aspx?Chamber=H&Code=A4645",
  },
  "mitch-little": {
    name: "Mitch Little", office: "Texas House", district: "House District 65", party: "R",
    officialUrl: "https://house.texas.gov/members/4615",
    biography: "Mitch Little represents House District 65 in Denton County. The official Legislative Directory lists his occupation as attorney and records a bachelor's degree from Harvard University and a law degree from the University of Texas. The Texas Legislative Reference Library lists his 89th Legislature committee work on Criminal Jurisprudence, Governmental Oversight (Select) and Transportation. The linked legislative histories below identify particular bill roles and recorded outcomes rather than a complete voting record or a lifetime sponsorship total.",
    identityChecked: "2026-11-05", source: "https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A4615",
  },
  "matt-shaheen": {
    name: "Matt Shaheen", office: "Texas House", district: "House District 66", party: "R",
    officialUrl: "https://house.texas.gov/members/2995",
    biography: "Matt Shaheen represents Texas House District 66 in western Collin County, including portions of Plano, Frisco, Prosper, Celina and McKinney. His current House biography records five years of earlier service on the Collin County Commissioners Court and a technology career focused on corporate digital transformation. The House identifies him as chair of the Elections Committee and a member of Higher Education and the Sunset Advisory Commission. His separately cited 89th Legislature bill records identify authored or sponsored measures and their recorded outcomes, not a complete voting record.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/2995/biography",
  },
  "jeff-leach": {
    name: "Jeff Leach", office: "Texas House", district: "House District 67", party: "R",
    officialUrl: "https://house.texas.gov/members/2475",
    biography: "Jeff Leach represents Texas House District 67 in Collin County. His House biography documents undergraduate study at Baylor University and a law degree from Southern Methodist University, followed by a career in commercial and civil litigation. For the 89th Legislature, the House identifies him as chair of Judiciary and Civil Jurisprudence, with assignments to Public Education and Calendars. His public legislative history includes work on the judiciary, property taxes, water and education. Individual source-linked bills below distinguish his recorded authorship or sponsorship roles from enactment and voting records.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/2475/biography",
  },
  "david-spiller": {
    name: "David Spiller", office: "Texas House", district: "House District 68", party: "R",
    officialUrl: "https://house.texas.gov/members/4075",
    biography: "David Spiller represents a twelve-county North and Central Texas House District 68, with communities stretching from the Red River south toward Lampasas. His official biography identifies him as a Jacksboro resident who earned a business degree at the University of Texas at Austin and a law degree at St. Mary's University, then practiced law and served as a Jacksboro school board trustee for 26 years. The district includes substantial rural communities, making school, hospital, infrastructure and water questions locally consequential. The linked bill histories show specific legislative roles and statuses rather than unverified claims of successful passage.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4075/biography",
  },
  "james-frank": {
    name: "James Frank", office: "Texas House", district: "House District 69", party: "R",
    officialUrl: "https://house.texas.gov/members/2385",
    biography: "James Frank represents Texas House District 69, which includes Wichita Falls and a broad group of North and Northwest Texas counties. According to his House biography, he earned a finance degree from Texas A&M University, worked in banking and later helped grow manufacturing businesses in Wichita Falls. First elected in 2012, he previously chaired Human Services and served during the 89th Legislature on Public Education and Public Health, including leadership of a Public Health subcommittee. Separately cited official bill records identify measures linked to his author or sponsor roles, the recorded outcomes and primary legislative sources.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/2385/biography",
  },
  "keresa-richardson": {
    name: "Keresa Richardson", office: "Texas House", district: "House District 61", party: "R",
    officialUrl: "https://house.texas.gov/members/4735",
    biography: "Keresa Richardson represents Texas House District 61, including part of Collin County. Her official Texas House biography identifies her as chief executive of The Lawton Group, which operates plumbing, HVAC, electrical, refrigeration and pest-control services in Texas. It describes more than forty years of business experience and her work advocating for small businesses and women in skilled trades. The linked 89th Legislature records below separately identify her recorded bill roles and legislative outcomes, not floor votes or an exhaustive career history.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4735/biography",
  },
  "ben-bumgarner": {
    name: "Ben Bumgarner", office: "Texas House", district: "House District 63", party: "R",
    officialUrl: "https://house.texas.gov/members/4125",
    biography: "Ben Bumgarner represents House District 63 in southern Denton County, including parts of Flower Mound and Lewisville. His official Texas House biography documents earlier service on the Flower Mound Town Council and as mayor pro tem, a history degree from Austin College, and small-business ownership. During the 89th Legislature he served on Environmental Regulation and Pensions, Investments and Financial Services committees. This profile's separately linked official bill histories show specific authorship or sponsorship roles and recorded outcomes rather than claiming every bill passed.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4125/biography",
  },
  "andy-hopper": {
    name: "Andy Hopper", office: "Texas House", district: "House District 64", party: "R",
    officialUrl: "https://house.texas.gov/members/4555",
    biography: "Andy Hopper represents House District 64, covering Wise County and part of Denton County, and began House service in 2025. His official Texas House biography records graduating from the University of North Texas in 2000, working in defense-industry software engineering, owning a software company, and serving in the Texas State Guard since 2014. The 89th Legislature records below link particular measures to his documented bill roles and statuses; they are not presented as his voting history or the complete set of bills on which he worked.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4555/biography",
  },
  "sheryl-cole": {
    name: "Sheryl Cole", office: "Texas House", district: "House District 46", party: "D",
    officialUrl: "https://house.texas.gov/members/3625",
    biography: "Sheryl Cole represents House District 46 in the East Austin, Manor and Pflugerville communities. Her official Texas House biography describes previous service on the Austin City Council as mayor pro tem, community organizing for Austin schools, and accounting and law degrees from the University of Texas. First elected to the House in 2018, she serves as vice chair of House Administration and the County and Regional Government subcommittee while participating in Culture, Recreation and Tourism and Intergovernmental Affairs. Official bill histories below distinguish her individual roles and recorded outcomes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3625/biography",
  },
  "vikki-goodwin": {
    name: "Vikki Goodwin", office: "Texas House", district: "House District 47", party: "D",
    officialUrl: "https://house.texas.gov/members/3820",
    biography: "Vikki Goodwin represents Texas House District 47 in western Travis County, including communities around southwest Austin, Bee Cave and Lakeway. Her official biography documents a business-administration degree and master's in public affairs from the University of Texas at Austin, followed by work in real estate and small business. Elected in 2018, she has worked on child-care safety, domestic-violence protections, food resilience and housing policy. The 89th Legislature bill research on this page separates authorship and coauthor roles from recorded legislative status and does not imply every listed bill became law.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3820/biography",
  },
  "donna-howard": {
    name: "Donna Howard", office: "Texas House", district: "House District 48", party: "D",
    officialUrl: "https://house.texas.gov/members/3310",
    biography: "Donna Howard represents House District 48 in Travis County and has served in the Texas House since 2006. Her official biography records nursing and health-education degrees from the University of Texas, experience as a critical-care nurse in Austin and a term on the Eanes ISD board. During the 89th Legislature she is vice chair of the Appropriations Article II subcommittee and vice chair of Higher Education, and she chairs the Texas Women's Health Caucus. The linked official bill histories separately identify individual sponsorship roles and the outcomes recorded for each measure.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3310/biography",
  },
  "gina-hinojosa": {
    name: "Gina Hinojosa", office: "Texas House", district: "House District 49", party: "D",
    officialUrl: "https://house.texas.gov/members/3210",
    biography: "Gina Hinojosa represents Texas House District 49 in central Austin. Her House biography documents growing up in the Rio Grande Valley, attending the University of Texas and George Washington University law school, and practicing civil-rights and labor law. She served on the Austin ISD school board and became its president before her 2016 election to the House. Her House assignments have included Public Education and Business and Industry, reflecting an education-policy focus; specific bill authorship and sponsorship claims below are limited to source-linked 89th Legislature records.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3210/biography",
  },
  "james-talarico": {
    name: "James Talarico", office: "Texas House", district: "House District 50", party: "D",
    officialUrl: "https://house.texas.gov/members/3685",
    biography: "James Talarico represents Texas House District 50 in Travis County. According to his official Texas House biography, he was born in Round Rock, attended McNeil High School and studied at the University of Texas at Austin and Harvard University. Before his 2018 election he taught middle school in San Antonio. His House committee service includes Public Education, Juvenile Justice and Family Issues and Calendars, while legislative priorities have included school finance, child care and prescription-drug costs. Linked official histories document particular bill roles and recorded outcomes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3685/biography",
  },
  "lulu-flores": {
    name: "Lulu Flores", office: "Texas House", district: "House District 51", party: "D",
    officialUrl: "https://house.texas.gov/members/4150",
    biography: "Maria Luisa 'Lulu' Flores represents Texas House District 51 in Travis County and was first elected in 2022. Her official Texas House biography records government and law degrees from the University of Texas at Austin and early legislative work for Representative Irma Rangel, including domestic-violence legislation. She later held policy roles with the State Bar of Texas and Texas Railroad Commission and worked in private law practice. In the House she serves on Judiciary and Civil Jurisprudence and is vice chair of Culture, Recreation and Tourism; linked histories identify distinct bill roles and results.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4150/biography",
  },
  "caroline-harris-davila": {
    name: "Caroline Harris Davila", office: "Texas House", district: "House District 52", party: "R",
    officialUrl: "https://house.texas.gov/members/4205",
    biography: "Caroline Harris Davila represents House District 52 in Williamson County, including Round Rock. Her official House biography identifies her upbringing in Round Rock, communications education at Thomas Edison State College and a master's in public affairs from the University of Texas at Austin's LBJ School. Elected at age 28, she entered the House as its youngest female Republican elected to that point. Her recorded legislative activity includes a focus on healthcare billing transparency and small businesses; 89th Legislature source-linked records on this page distinguish each documented role and outcome.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4205/biography",
  },
  "brad-buckley": {
    name: "Brad Buckley", office: "Texas House", district: "House District 54", party: "R",
    officialUrl: "https://house.texas.gov/members/3585",
    biography: "Brad Buckley represents House District 54 in Bell County and the Fort Hood area. His official Texas House biography identifies him as a Killeen-area veterinarian who earned undergraduate and veterinary degrees from Texas A&M University in 1989 and 1993. He previously served on the Killeen ISD board and in the Greater Killeen Chamber of Commerce. During the 89th Legislature he chairs the House Public Education Committee and serves on Natural Resources; the legislative research table cites recorded bill roles and outcomes from official sources rather than treating them as his full career totals.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3585/biography",
  },
  "hillary-hickland": {
    name: "Hillary Hickland", office: "Texas House", district: "House District 55", party: "R",
    officialUrl: "https://house.texas.gov/members/4520",
    biography: "Hillary Hickland represents Texas House District 55 in central Bell County, which includes Temple, Belton and Harker Heights. Her official House biography describes a bachelor's degree from Baylor University, a master's degree in criminal justice from Boston University and earlier work teaching English in Mexico. She began House service in 2025 after organizing and advocating on family issues. In the 89th Legislature she serves on Ways and Means, Redistricting, Homeland Security, Public Safety and Veterans' Affairs and related defense subcommittees; official bill-role histories provide measure-specific outcomes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4520/biography",
  },
  "shelby-slawson": {
    name: "Shelby Slawson", office: "Texas House", district: "House District 59", party: "R",
    officialUrl: "https://house.texas.gov/members/4055",
    biography: "Shelby Slawson represents Texas House District 59 in Central Texas. Her official House biography identifies her as a Stephenville attorney and entrepreneur who attended Tarleton State University, graduated from the University of Texas at Dallas and earned her law degree at the University of Texas at Austin. Her legislative career includes committee service on Calendars, State Affairs and Pensions, Investments and Financial Services, though the official biography describes earlier-session appointments rather than the complete current committee roster. The linked 89th Legislature bill records give separate measure-specific roles and outcomes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4055/biography",
  },
  "erin-gamez": {
    name: "Erin Gámez", office: "Texas House", district: "House District 38", party: "D",
    officialUrl: "https://house.texas.gov/members/4095",
    biography: "Erin Gámez represents Texas House District 38 in part of Cameron County. Her official House biography records that she grew up in Brownsville, graduated from the University of Texas at Austin in 2010 and earned a law degree from South Texas College of Law in 2014. She has worked as a Brownsville attorney, including in the county's mental-health diversion court, and took office following a March 2022 special election. During the 89th Legislature she serves on General Investigating, Transportation and Natural Resources; the linked bill histories distinguish specific roles and results.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4095/biography",
  },
  "mando-martinez": {
    name: "Mando Martinez", office: "Texas House", district: "House District 39", party: "D",
    officialUrl: "https://house.texas.gov/members/3780",
    biography: "Armando 'Mando' Martinez represents House District 39 in Hidalgo County, including Weslaco, Mercedes and Donna. The official House biography records his first election in 2004, work as a firefighter, licensed paramedic and critical-care flight paramedic, and education at the University of Texas–Pan American and UTRGV. His public service includes medical training, fire instruction and small-business ownership. He has held appointments on the House Transportation and Culture, Recreation and Tourism committees; official bill histories below attribute each recorded legislative role separately.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3780/biography",
  },
  "terry-canales": {
    name: "Terry Canales", office: "Texas House", district: "House District 40", party: "D",
    officialUrl: "https://house.texas.gov/members/2340",
    biography: "Terry Canales represents House District 40 in the Hidalgo County area and was first elected in 2012. His official House biography documents a degree from the University of the Incarnate Word and a law degree from St. Mary's University, followed by legal practice in Edinburg. He previously chaired the Transportation Committee and in 2025 was appointed chair of Transportation Funding, while also serving on Calendars and Homeland Security, Public Safety and Veterans' Affairs. The legislative table below links individual bill roles to original state histories instead of implying a voting record.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/2340/biography",
  },
  "bobby-guerra": {
    name: "Bobby Guerra", office: "Texas House", district: "House District 41", party: "D",
    officialUrl: "https://house.texas.gov/members/2325",
    biography: "R.D. 'Bobby' Guerra represents Texas House District 41 in Hidalgo County, including areas around McAllen, Mission and Edinburg. His official Texas House biography describes studying biology and chemistry at Pan American University, working as a television reporter, and earning a law degree from Texas Southern University in 1985. Before his election to the House in 2012, he served as Hidalgo County Democratic Party chair. House committee appointments have included Energy Resources, Environmental Regulation and Resolutions Calendars; source-backed records below identify distinct bill roles and outcomes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/2325/biography",
  },
  "richard-raymond": {
    name: "Richard Raymond", office: "Texas House", district: "House District 42", party: "D",
    officialUrl: "https://house.texas.gov/members/4215",
    biography: "Richard Peña Raymond represents Texas House District 42 in the Laredo area of Webb County. The official House biography describes growing up in Benavides, earning government and law degrees at the University of Texas at Austin and working for U.S. Senators Lloyd Bentsen and Paul Simon. Initially elected to the Texas House in 1992, he returned to House service in 2001 after an unsuccessful statewide campaign. His committee work includes chairing Defense and Veterans' Affairs and serving on State Affairs, while linked state bill histories record his legislative activity by role and outcome.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4215/biography",
  },
  "alan-schoolcraft": {
    name: "Alan Schoolcraft", office: "Texas House", district: "House District 44", party: "R",
    officialUrl: "https://house.texas.gov/members/4745",
    biography: "Alan Schoolcraft represents Texas House District 44, which includes Guadalupe and Gonzales counties. According to his official House biography, he served six terms from 1981 through 1993 and returned to the House in 2024. He is a U.S. Air Force veteran and an attorney who studied at the University of Texas at Austin and St. Mary's University School of Law. His 89th Legislature assignments include Public Education and Pensions, Investments and Financial Services, as well as the Academic and Career-Oriented Education subcommittee; linked bill research separates sponsor roles and statuses.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4745/biography",
  },
  "erin-zwiener": {
    name: "Erin Zwiener", office: "Texas House", district: "House District 45", party: "D",
    officialUrl: "https://house.texas.gov/members/3710",
    biography: "Erin Zwiener represents Texas House District 45 in part of Hays County. Her official House biography describes her background as an author, lawyer and conservationist, with degrees in natural-resource conservation, creative writing and law. She is vice chair of the Intergovernmental Affairs Committee and also serves on Natural Resources, Local and Consent Calendars, and the County and Regional Government subcommittee. She founded the Texas Energy and Climate Caucus in 2021; individual 89th Legislature bill-role and outcome sources accompany this summary without treating recorded roles as votes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3710/biography",
  },
  "denise-villalobos": {
    name: "Denise Villalobos", office: "Texas House", district: "House District 34", party: "R",
    officialUrl: "https://house.texas.gov/members/4770",
    biography: "Denise Villalobos represents Texas House District 34 in part of Nueces County, where she grew up in Corpus Christi. Her official Texas House biography describes her engineering education at Texas A&M University–Kingsville and master's degree in business at Texas Tech University, followed by refinery reliability and oil-and-gas project management. She previously served on the Tuloso-Midway school board and joined the House in 2025. Her 89th-session committee appointments include Appropriations, Natural Resources and Local and Consent Calendars; separate source-linked records document individual bill roles and outcomes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4770/biography",
  },
  "oscar-longoria": {
    name: "Oscar Longoria", office: "Texas House", district: "House District 35", party: "D",
    officialUrl: "https://house.texas.gov/members/2485",
    biography: "Oscar Longoria represents House District 35 in parts of Hidalgo and Cameron counties. His official Texas House biography records degrees from the University of Texas at Austin and UT School of Law, work as an attorney, and previous service on an area utility district and South Texas College board. In the 89th Legislature he chairs the Workforce subcommittee and serves as vice chair of the International Relations subcommittee, in addition to Licensing and Trade, Workforce and Economic Development committees. Official bill histories below identify individual recorded legislative roles and outcomes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/2485/biography",
  },
  "sergio-munoz": {
    name: "Sergio Muñoz", office: "Texas House", district: "House District 36", party: "D",
    officialUrl: "https://house.texas.gov/members/2060",
    biography: "Sergio Muñoz Jr. represents Texas House District 36 in Hidalgo County and was first elected in March 2010. His official Texas House biography describes graduating from Mission High School, earning a business administration degree at the University of Texas at Austin, then a law degree with honors from Thurgood Marshall School of Law. His committee experience includes Insurance, Land and Resource Management and Appropriations, with documented work on regional healthcare and infrastructure. The separate legislative research supplies original bill-role and status citations rather than assuming each bill was his sole sponsorship.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/2060/biography",
  },
  "janie-lopez": {
    name: "Janie Lopez", office: "Texas House", district: "House District 37", party: "R",
    officialUrl: "https://house.texas.gov/members/4295",
    biography: "Janie Lopez represents Texas House District 37, which includes Willacy County and part of Cameron County. Her official Texas House biography records her 2022 election, graduation from San Benito High School in 1997, graduate education in mental health and work as a mental healthcare professional serving children, veterans and first responders. Before taking state office she worked in San Benito school district leadership and focused on student achievement and discipline. The linked 89th Legislature research differentiates documented authored, coauthored and sponsored measures and their recorded outcomes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4295/biography",
  },
  "ryan-guillen": {
    name: "Ryan Guillen", office: "Texas House", district: "House District 31", party: "R",
    officialUrl: "https://house.texas.gov/members/3045",
    biography: "Ryan Guillen represents House District 31, a South Texas district including Brooks, Duval, Starr and other counties. His Texas House biography describes six generations of South Texas family ties, work on a cattle ranch and feed store, an agriculture degree from Texas A&M University and experience teaching high-school agriculture. He chairs the House Homeland Security and Public Safety Committee and serves on State Affairs. The official legislative histories below distinguish recorded authored, coauthored and sponsored bills and their outcomes, not floor votes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3045/biography",
  },
  "todd-hunter": {
    name: "Todd Hunter", office: "Texas House", district: "House District 32", party: "R",
    officialUrl: "https://house.texas.gov/members/3365",
    biography: "Todd Hunter represents Texas House District 32, covering Aransas County and part of Nueces County. His official House biography records that he studied at the University of Kansas and Southern Methodist University law school and began practicing law in Corpus Christi in 1978. First elected in 1988 and returning in 2008, he chairs the House Calendars Committee during the 89th Legislature and serves on Land and Resource Management and Public Education. The linked research provides individual bill-role and outcome sources without claiming a complete career voting record.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3365/biography",
  },
  "katrina-pierson": {
    name: "Katrina Pierson", office: "Texas House", district: "House District 33", party: "R",
    officialUrl: "https://house.texas.gov/members/4715",
    biography: "Katrina Pierson represents Texas House District 33 in Rockwall County and part of Collin County. Her official Texas House biography describes graduating from Forney High School, earning a biology degree from the University of Texas at Dallas and building a career in healthcare, communications and public-affairs consulting. She served as a national spokesperson for Donald Trump's 2016 presidential campaign and as a senior adviser in 2020. The separate 89th Legislature research table documents individual legislative roles and recorded bill outcomes against official records.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4715/biography",
  },
  "greg-bonnen": {
    name: "Greg Bonnen", office: "Texas House", district: "House District 24", party: "R",
    officialUrl: "https://house.texas.gov/members/2875",
    biography: "Greg Bonnen represents House District 24 in Galveston County and serves as chair of the Texas House Appropriations Committee. The official House biography and Legislative Directory identify him as a practicing neurosurgeon who studied biochemistry at Texas A&M University and medicine at the University of Texas Medical Branch. His legislative work includes budget oversight and disaster preparedness, with original 89th Legislature bill-role and outcome histories available below.",
    identityChecked: "2026-11-04", source: "https://www.house.texas.gov/index.php/members/2875/biography",
  },
  "cody-vasut": {
    name: "Cody Vasut", office: "Texas House", district: "House District 25", party: "R",
    officialUrl: "https://house.texas.gov/members/4065",
    biography: "Cody Vasut represents Texas House District 25, which covers southern and western Brazoria County. The official House biography identifies him as an Angleton attorney educated at Texas A&M University and the University of Houston Law Center who previously served on the Angleton City Council. In the 89th Legislature he chairs the House Redistricting Committee and serves on Culture, Recreation and Tourism and Ways and Means; original bill-role records below distinguish his specific sponsorship and coauthor activities.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4065/biography",
  },
  "matt-morgan": {
    name: "Matt Morgan", office: "Texas House", district: "House District 26", party: "R",
    officialUrl: "https://house.texas.gov/members/4675",
    biography: "Matt Morgan represents Texas House District 26 in Fort Bend County, taking office in January 2025. His official House biography describes a business degree from Sam Houston State University and work as a public insurance adjuster, including founding an independent claims-services business in 2015. The official Legislative Directory lists his committee appointments to Insurance and Land and Resource Management; linked 89th Legislature records identify his individual legislative roles and recorded outcomes.",
    identityChecked: "2026-11-04", source: "https://www.house.texas.gov/index.php/members/4675/biography",
  },
  "ron-reynolds": {
    name: "Ron Reynolds", office: "Texas House", district: "House District 27", party: "D",
    officialUrl: "https://house.texas.gov/members/2040",
    biography: "Ron Reynolds represents Texas House District 27 in Fort Bend County and began his legislative service in January 2011. His official Texas House biography describes previous service as an associate municipal judge in Houston, leadership in the Texas Legislative Black Caucus and prior House minority-whip responsibilities. The official Legislative Directory lists Energy Resources, Environmental Regulation and House Administration among his committee assignments; linked legislative histories distinguish bill authorship, sponsorship and recorded outcomes.",
    identityChecked: "2026-11-04", source: "https://www.house.texas.gov/members/2040/biography",
  },
  "gary-gates": {
    name: "Gary Gates", office: "Texas House", district: "House District 28", party: "R",
    officialUrl: "https://house.texas.gov/members/3920",
    biography: "Gary Gates represents Texas House District 28 in Fort Bend County and has served in the Texas House since 2020. The official Texas House biography describes his work building a family-operated apartment business and his role chairing the Land and Resource Management Committee. His office's documented work connects to land-use, housing and energy matters; original 89th Legislature bill records below provide sources for specific author, coauthor, sponsor and cosponsor roles without presenting them as votes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3920/biography",
  },
  "angelia-orr": {
    name: "Angelia Orr", office: "Texas House", district: "House District 13", party: "R",
    officialUrl: "https://house.texas.gov/members/4340",
    biography: "Angelia Orr represents Texas House District 13, covering Hill, Bosque, Falls, Limestone, Freestone, Leon and part of McLennan counties. Her official House biography describes running small businesses, prior work on the Itasca school board and service as Hill County district clerk. She graduated from Texas A&M University in 1992 and began House service in 2023. Her official member page links individual authored and sponsored bills; the research below identifies the recorded role on each linked measure.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4340/biography",
  },
  "paul-dyson": {
    name: "Paul Dyson", office: "Texas House", district: "House District 14", party: "R",
    officialUrl: "https://house.texas.gov/members/4475",
    biography: "Paul Dyson represents Texas House District 14 in Brazos County and began service in January 2025. The official Texas Legislative Directory identifies him as an attorney educated at Texas A&M University and South Texas College of Law. His recorded House committee assignments include Energy Resources, Judiciary and Civil Jurisprudence, and the July 2025 flooding investigation. His official legislative and member sources provide traceable bill histories rather than unsupported voting or lifetime sponsorship totals.",
    identityChecked: "2026-11-04", source: "https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A4475",
  },
  "janis-holt": {
    name: "Janis Holt", office: "Texas House", district: "House District 18", party: "R",
    officialUrl: "https://house.texas.gov/members/4535",
    biography: "Janis Holt represents Texas House District 18 and began her first legislative term in January 2025. Her official House biography describes her Silsbee roots, ownership of an air-purification business, prior work in education and service on the Silsbee Independent School District board. Texas legislative records identify her appointments to the Homeland Security, Public Safety and Veterans' Affairs and Pensions, Investments and Financial Services committees; individual 89th Legislature bill roles and outcomes are documented in the source-linked research below.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4535/biography",
  },
  "brent-money": {
    name: "Brent Money", office: "Texas House", district: "House District 2", party: "R",
    officialUrl: "https://house.texas.gov/members/4670",
    biography: "Brent Money represents House District 2, covering Hunt, Hopkins, and Van Zandt counties. His official Texas House biography describes his work as an attorney and business owner. His House member record lists his capitol and district offices and links directly to authored and sponsored legislation; the separate research table on this page distinguishes his different legislative roles and recorded bill outcomes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4670/biography",
  },
  "will-metcalf": {
    name: "Will Metcalf", office: "Texas House", district: "House District 16", party: "R",
    officialUrl: "https://house.texas.gov/members/2900",
    biography: "Will Metcalf represents House District 16, including the Conroe area of Montgomery County. According to his official Texas House biography, his professional background includes banking and business development, and he earned a criminal-justice degree from Sam Houston State University. The official House record provides legislative and district sources; the searchable 89th Legislature research below separates his authored and sponsored measures from coauthor and cosponsor roles.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/2900/biography",
  },
  "tan-parker": {
    name: "Tan Parker", office: "Texas Senate", district: "Senate District 12", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=12",
    biography: "Tan Parker represents Senate District 12. His official Texas Senate biography records service in the Texas House from 2007 through 2023, followed by Senate service beginning in 2023, along with business experience and education at the University of Dallas and the London School of Economics. His Senate page documents transportation and criminal-justice committee leadership, while the linked legislative histories distinguish each 89th Legislature bill role.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=12",
  },
  "royce-west": {
    name: "Royce West", office: "Texas Senate", district: "Senate District 23", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=23",
    biography: "Royce West represents Senate District 23 in the Dallas area and has served in the Texas Senate since 1993, according to the official Senate member record. An attorney and managing partner of West & Associates, he has pursued education and higher-education legislation and is listed as vice chair of the Senate Transportation Committee. This page separates source-recorded authorship, sponsorship, and other legislative roles rather than treating all participation as a vote.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=23",
  },
  "joanne-shofner": {
    name: "Joanne Shofner", office: "Texas House", district: "House District 11", party: "R",
    officialUrl: "https://house.texas.gov/members/4755",
    biography: "Joanne Shofner represents House District 11, including Nacogdoches, Newton, Panola, Rusk, Shelby, and Sabine counties. Her official Texas House biography identifies her 89th Legislature committee appointments to Higher Education and Public Health, and describes work on House Bill 25. The accompanying bill-research records use the original Texas Legislature histories to distinguish individual bill roles and outcomes from statements about votes or overall legislative totals.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4755/biography",
  },
  "lois-kolkhorst": {
    name: "Lois Kolkhorst", office: "Texas Senate", district: "Senate District 18", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=18",
    biography: "Lois Kolkhorst represents Senate District 18 and is based in Brenham. The official Senate biography documents her Texas House service from 2001 to 2014, Senate service since 2014, a business background, and a degree from Texas Christian University. Her Senate responsibilities include Health and Human Services, and the official member page links legislative activity to independently checkable Texas Legislature bill histories and recorded outcomes.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=18",
  },
  "richard-hayes": {
    name: "Richard Hayes", office: "Texas House", district: "House District 57", party: "R",
    officialUrl: "https://house.texas.gov/members/4165",
    biography: "Richard Hayes represents House District 57 in Denton County. The official Texas House biography describes his election in 2022, work as a business and real-estate attorney, and education at Texas Christian University, Texas A&M University, and St. Mary's University School of Law. During the 89th Legislature he was appointed to the Judiciary and Civil Jurisprudence, pensions and financial-services, and Governmental Oversight committees; linked bill histories document his distinct legislative roles.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4165/biography",
  },
  "cesar-blanco": {
    name: "César Blanco", office: "Texas Senate", district: "Senate District 29", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=29",
    biography: "César Blanco represents Senate District 29, covering El Paso and several West Texas counties. His official Senate biography describes his Navy service, degree from the University of Texas at El Paso, Texas House service from 2015 through 2021, and Senate service beginning in 2021. His official committee work spans business, health, natural resources, and disaster preparedness; the legislative sample provides primary-source links for specific bills and distinguishes each recorded role.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=29",
  },
  "bob-hall": {
    name: "Bob Hall", office: "Texas Senate", district: "Senate District 2", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=2",
    biography: "Bob Hall represents Texas Senate District 2, and the official Texas Senate member page lists his service in the Senate beginning in 2015. A retired U.S. Air Force captain, he also worked as an aerospace systems engineer and established a business consulting company. His Senate committee work includes chairing Administration and participation in Finance, Health and Human Services, and State Affairs; individual legislative roles and outcomes are documented below against official bill histories.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=2",
  },
  "robert-nichols": {
    name: "Robert Nichols", office: "Texas Senate", district: "Senate District 3", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=3",
    biography: "Robert Nichols represents Texas Senate District 3, an East Texas district. According to the official Texas Senate biography, he has served since 2007, holds an industrial engineering degree from Lamar University, and worked in plastics manufacturing. The Senate identifies transportation policy as a central part of his legislative service and lists his roles on Transportation, Finance, Local Government, and Business and Commerce; official bill histories below identify specific recorded legislative roles.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=3",
  },
  "charles-schwertner": {
    name: "Charles Schwertner", office: "Texas Senate", district: "Senate District 5", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=5",
    biography: "Charles Schwertner represents Texas Senate District 5, covering parts of Central and East Texas. The official Senate biography identifies him as an orthopedic surgeon who earned a pharmacy degree from the University of Texas at Austin and a medical degree from the University of Texas Medical Branch. After serving in the Texas House from 2011 to 2013, he joined the Senate in 2013 and chairs Business and Commerce, with other responsibilities in Finance, State Affairs, and Economic Development.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=5",
  },
  "carol-alvarado": {
    name: "Carol Alvarado", office: "Texas Senate", district: "Senate District 6", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=6",
    biography: "Carol Alvarado represents Texas Senate District 6 in Harris County. Her official Texas Senate biography documents previous Houston City Council service from 2002 through 2008 and Texas House service beginning in 2009 before she won a 2018 Senate special election. She holds a political-science bachelor's degree and MBA from the University of Houston, chairs the Senate Democratic Caucus, and serves on committees covering finance, economic development, and natural resources.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=6",
  },
  "paul-bettencourt": {
    name: "Paul Bettencourt", office: "Texas Senate", district: "Senate District 7", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=7",
    biography: "Paul Bettencourt represents Texas Senate District 7 in the Houston area and has served since 2015. According to the Texas Senate's official member biography, he previously served as Harris County tax assessor-collector from 1998 through 2008 and earned an industrial-distribution degree from Texas A&M University. His Senate work includes chairing Local Government and work on property tax, education, finance and transportation legislation; each bill role in the research sample is linked to its original history.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=7",
  },
  "angela-paxton": {
    name: "Angela Paxton", office: "Texas Senate", district: "Senate District 8", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=8",
    biography: "Angela Paxton represents Texas Senate District 8 and was elected in 2018, beginning service in 2019. Her official Senate biography describes more than two decades as a secondary mathematics teacher and school counselor, a degree from Baylor University, and a graduate education degree from the University of Houston–Clear Lake. She chairs Economic Development and serves as vice chair of State Affairs and the Religious Liberty select committee, with additional duties in finance and education.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=8",
  },
  "phil-king": {
    name: "Phil King", office: "Texas Senate", district: "Senate District 10", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=10",
    biography: "Phil King represents Texas Senate District 10. The official Texas Senate member biography records his Texas House service from 1999 through 2022 and his Senate service beginning in 2023. An attorney and former Fort Worth police officer, he served in law enforcement for 15 years and holds degrees from Dallas Baptist University and Texas A&M University School of Law. His district encompasses parts of North and West Texas, including Brown and Parker counties.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=10",
  },
  "mayes-middleton": {
    name: "Mayes Middleton", office: "Texas Senate", district: "Senate District 11", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=11",
    biography: "Mayes Middleton represents Texas Senate District 11, covering portions of Brazoria, Galveston and Harris counties. The Texas Senate biography identifies him as president of an independent oil and gas company, with bachelor's and law degrees from the University of Texas at Austin. He served two terms in the Texas House before joining the Senate in 2023 and was formerly chair of the Texas House Freedom Caucus; his recorded bill roles and outcomes are traceable to individual Texas Legislature histories.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=11",
  },
  "borris-miles": {
    name: "Borris Miles", office: "Texas Senate", district: "Senate District 13", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=13",
    biography: "Borris L. Miles represents Texas Senate District 13 in Houston. The official Texas Senate biography records previous Texas House service from 2007 to 2017 and Senate service beginning in 2017. A graduate of Sam Houston State University, Miles works in insurance and real estate development and has served on the Health and Human Services, Criminal Justice, Nominations and Transportation committees. This profile distinguishes recorded legislative authorship and sponsorship from other coauthor or cosponsor roles.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=13",
  },
  "sarah-eckhardt": {
    name: "Sarah Eckhardt", office: "Texas Senate", district: "Senate District 14", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=14",
    biography: "Sarah Eckhardt represents Texas Senate District 14 in Travis County. According to the official Senate biography, she entered the Senate in 2020 after serving as Travis County commissioner from 2006 through 2013 and county judge from 2015 through 2020. She earned a public affairs master's degree and law degree from the University of Texas at Austin and previously worked in the Travis County Attorney's Office. Official bill histories below allow readers to verify her different legislative roles and outcomes.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=14",
  },
  "molly-cook": {
    name: "Molly Cook", office: "Texas Senate", district: "Senate District 15", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=15",
    biography: "Molly Cook represents Texas Senate District 15 in Houston and joined the Senate in 2024. Her official Senate biography identifies her as an emergency-room nurse and public-health organizer with a bachelor's degree in nursing from the University of Texas at Austin and graduate nursing and public-health degrees from Johns Hopkins University. The Senate member page also documents her Health and Human Services committee work and research on health and transportation issues; the linked bill-history sample identifies specific legislative roles.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=15",
  },
  "nathan-johnson": {
    name: "Nathan Johnson", office: "Texas Senate", district: "Senate District 16", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=16",
    biography: "Nathan Johnson represents Texas Senate District 16 in Dallas County and has served since 2019. The official Senate biography identifies his work as an attorney, a physics degree from the University of Arizona, and a law degree from the University of Texas. It describes legislative priorities spanning the electric grid, health care, government transparency and state infrastructure. This page supplies bill-by-bill Texas Legislature Online links so readers can distinguish measure authorship and sponsorship from floor voting.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=16",
  },
  "joan-huffman": {
    name: "Joan Huffman", office: "Texas Senate", district: "Senate District 17", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=17",
    biography: "Joan Huffman represents Texas Senate District 17 in the Houston region and has served in the Senate since 2008. The official Senate biography recounts her earlier work as a Harris County prosecutor and criminal district court judge, and lists degrees from Louisiana State University and South Texas College of Law. She chairs the Senate Finance Committee and has served on Criminal Justice and the Legislative Budget Board. The 89th Legislature research below records the role and status of specific bills without implying a roll-call voting record.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=17",
  },
  "roland-gutierrez": {
    name: "Roland Gutierrez", office: "Texas Senate", district: "Senate District 19", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=19",
    biography: "Roland Gutierrez represents Texas Senate District 19, covering a substantial South Texas area. His official Senate biography lists Texas House service from 2008 to 2021 and Senate service beginning in 2021. A San Antonio attorney with degrees from the University of Texas at San Antonio and St. Mary's University School of Law, he has worked on rural mental health, defense and veterans' affairs, and firearm safety following the Uvalde school shooting. Original bill histories document each sampled legislative role.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=19",
  },
  "chuy-hinojosa": {
    name: "Chuy Hinojosa", office: "Texas Senate", district: "Senate District 20", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=20",
    biography: "Juan 'Chuy' Hinojosa represents Texas Senate District 20. His official Senate biography documents service in the U.S. Marine Corps during the Vietnam War, a political science degree from the University of Texas–Pan American, and a law degree from Georgetown University. He served in the Texas House from 1981 to 1991 and again from 1997 to 2003 before entering the Senate in 2003. The related Texas Legislature histories identify individual sponsorship and authorship records, not inferred voting behavior.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=20",
  },
  "pete-flores": {
    name: "Pete Flores", office: "Texas Senate", district: "Senate District 24", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=24",
    biography: "Pete Flores represents Texas Senate District 24, serving first from 2018 to 2021 and again from 2023. His official Senate biography documents 27 years as a Texas game warden, including service as a colonel overseeing statewide operations, and his studies at Texas A&M University. He chaired Criminal Justice during the 89th Regular Legislature and served in a leadership role investigating the July 2025 Hill Country flooding. The research records below distinguish his separate bill roles and outcomes.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=24",
  },
  "donna-campbell": {
    name: "Donna Campbell", office: "Texas Senate", district: "Senate District 25", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=25",
    biography: "Donna Campbell represents Texas Senate District 25, which covers parts of the Texas Hill Country, and has served in the Senate since 2013. The official Texas Senate biography identifies her as a board-certified emergency-room physician with nursing degrees from Central State University and Texas Woman's University and a medical degree from Texas Tech University. It documents service on education, nominations and veterans committees. Each sampled 89th Legislature bill links to a primary-source history and its recorded status.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=25",
  },
  "jose-menendez": {
    name: "José Menéndez", office: "Texas Senate", district: "Senate District 26", party: "D",
    officialUrl: "https://senate.texas.gov/member.php?d=26",
    biography: "José Menéndez represents Texas Senate District 26 in San Antonio and has served since 2015, after Texas House service from 2001 through 2015. The Senate's official biography documents earlier work on the San Antonio City Council and professional experience in title insurance and multicultural markets. His legislative work has addressed public schools, cyberbullying prevention through David's Law, veterans' services and local development. The source-linked research sample distinguishes authored measures from sponsorship and other bill roles.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=26",
  },
  "adam-hinojosa": {
    name: "Adam Hinojosa", office: "Texas Senate", district: "Senate District 27", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=27",
    biography: "Adam Hinojosa represents Texas Senate District 27 along the southern Gulf Coast. Elected in 2024, he began Senate service in 2025; the official biography identifies experience as a small-business owner and finance executive, and education at Del Mar College. The Senate's March 2026 press materials report his appointment as chair of the Committee on Nominations. The 89th Legislature research below connects his specific bill roles and recorded outcomes to original Texas Legislature histories.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=27",
  },
  "charles-perry": {
    name: "Charles Perry", office: "Texas Senate", district: "Senate District 28", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=28",
    biography: "Charles Perry represents Texas Senate District 28 and is based in Lubbock. According to the official Texas Senate biography, he is a certified public accountant with an accounting and management-information degree from Texas Tech University. Following Texas House service from 2010 to 2014, he entered the Senate in 2014 and chairs Water, Agriculture and Rural Affairs while working on health, finance and infrastructure matters. The searchable legislative sample provides direct primary-source bill histories.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=28",
  },
  "brent-hagenbuch": {
    name: "Brent Hagenbuch", office: "Texas Senate", district: "Senate District 30", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=30",
    biography: "Brent Hagenbuch represents Texas Senate District 30 and began Senate service in 2025. The official member biography identifies him as chairman of a transportation and logistics company, a former U.S. Navy Civil Engineer Corps officer, and a graduate of the U.S. Naval Academy, Stanford University and UCLA. His business career includes transport operations and management roles. This page presents historical 89th Legislature authored and sponsored bill examples separately from coauthor and cosponsor records.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=30",
  },
  "kevin-sparks": {
    name: "Kevin Sparks", office: "Texas Senate", district: "Senate District 31", party: "R",
    officialUrl: "https://senate.texas.gov/member.php?d=31",
    biography: "Kevin Sparks represents Texas Senate District 31 in West Texas and has served since 2023. His official Senate biography identifies him as an oil and gas operator based in Midland and a University of Texas at Austin business graduate. His public 89th Legislature agenda includes electric-grid reliability, water supply, child-welfare reform, and efforts against oilfield theft. The research records below use Texas Legislature Online bill histories to distinguish each formal legislative role and recorded outcome.",
    identityChecked: "2026-11-04", source: "https://senate.texas.gov/member.php?d=31",
  },
  "cecil-bell": {
    name: "Cecil Bell", office: "Texas House", district: "House District 3", party: "R",
    officialUrl: "https://house.texas.gov/members/2335",
    biography: "Cecil Bell, Jr. represents House District 3. His official Texas House biography identifies him as a sixth-generation Texan who grew up in several parts of the state and works as chief executive of nine active businesses. It also describes his cattle-ranching operations in Leon and Freestone counties and his recognition as a Southwest regional entrepreneurship award finalist. The distinct 89th Legislature bill research below identifies source-linked authorship, sponsorship, and other recorded legislative roles.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/2335/biography",
  },
  "keith-bell": {
    name: "Keith Bell", office: "Texas House", district: "House District 4", party: "R",
    officialUrl: "https://house.texas.gov/members/3695",
    biography: "Keith Bell represents House District 4 and lives in Forney. According to his official Texas House biography, he served for twenty years on the Forney Independent School District board, founded Intex Electrical Contractors in 1983 and holds a Texas master electrician's license. He also led state and Dallas-area Independent Electrical Contractors organizations. The official bill-history research below connects individual 89th Legislature measures to their recorded roles and outcomes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3695/biography",
  },
  "cole-hefner": {
    name: "Cole Hefner", office: "Texas House", district: "House District 5", party: "R",
    officialUrl: "https://house.texas.gov/members/3505",
    biography: "Cole Hefner represents House District 5, covering Camp, Rains, Titus, Upshur, Wood and part of Smith counties. His official House biography says he has served since 2017, previously represented Upshur County as a commissioner, operated a construction business for sixteen years and subsequently worked in commercial construction and insurance. The 89th Legislature activity section links each sampled legislative role and its recorded outcome to an official Texas Legislature history.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3505/biography",
  },
  "daniel-alders": {
    name: "Daniel Alders", office: "Texas House", district: "House District 6", party: "R",
    officialUrl: "https://house.texas.gov/members/4395",
    biography: "Daniel Alders serves House District 6, a Smith County district including Tyler, Whitehouse, Troup and several nearby communities. The official Texas House biography identifies his election to a first term in the 89th Legislature, a liberal arts degree from New Saint Andrews College and a real-estate career begun after returning to East Texas. This page distinguishes the legislation on which he served as an author, sponsor, coauthor or cosponsor and links individual recorded outcomes to official bill histories.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4395/biography",
  },
  "jay-dean": {
    name: "Jay Dean", office: "Texas House", district: "House District 7", party: "R",
    officialUrl: "https://house.texas.gov/members/3515",
    biography: "Jay Dean represents Texas House District 7, which has included Gregg, Harrison and Marion counties since the 2023 district configuration. His official Texas House biography dates his state service to 2017 and describes a decade as Longview mayor preceded by five years on the city council. His local-government background and work on public education and economic development provide context for the source-linked 89th Legislature bill roles and outcomes presented below.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3515/biography",
  },
  "cody-harris": {
    name: "Cody Harris", office: "Texas House", district: "House District 8", party: "R",
    officialUrl: "https://house.texas.gov/members/3580",
    biography: "Cody Harris represents House District 8 across Anderson, Cherokee, Henderson and Navarro counties. His official House biography describes his family's longstanding East Texas ties along the Trinity River and his emphasis on the needs of rural communities. The House member page supplies direct links to legislative activity, while this profile's searchable 89th Legislature research distinguishes authored measures from coauthorship, sponsorship and cosponsorship without claiming these entries represent his floor votes.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3580/biography",
  },
  "trent-ashby": {
    name: "Trent Ashby", office: "Texas House", district: "House District 9", party: "R",
    officialUrl: "https://house.texas.gov/members/2330",
    biography: "Trent Ashby represents House District 9, including Angelina, Houston, Polk, San Augustine, Trinity and Tyler counties. The official Texas House biography dates his service to January 2013 and identifies him as chair of Culture, Recreation and Tourism and a member of Transportation during the 89th Legislature. He previously held roles on Appropriations, Public Education and Natural Resources committees. This profile connects those responsibilities to individual source-linked bill-role examples rather than an invented voting history.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/2330/biography",
  },
  "brian-harrison": {
    name: "Brian Harrison", office: "Texas House", district: "House District 10", party: "R",
    officialUrl: "https://house.texas.gov/members/4085",
    biography: "Brian Harrison represents Texas House District 10, covering Ellis County. His official House biography recounts his service as chief of staff at the U.S. Department of Health and Human Services during the first Trump administration and his upbringing in the Ellis County area. His prior federal executive-branch work provides distinct career context; the separate 89th Legislature source records document the bills on which he appeared as author, coauthor, sponsor or cosponsor and their recorded statuses.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4085/biography",
  },
  "trey-wharton": {
    name: "Trey Wharton", office: "Texas House", district: "House District 12", party: "R",
    officialUrl: "https://house.texas.gov/members/4795",
    biography: "Trey Wharton represents House District 12, which includes Grimes, Madison, Robertson, Walker, Washington and part of Brazos counties. His official House biography documents service on the Huntsville Independent School District board, including three years as its president, and the founding of an insurance business in 1991 after earning a finance degree at Texas Christian University. In his first House term he served on Corrections, Insurance, and Health Care Affordability committees; specific bill roles are linked below.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4795/biography",
  },
  "steve-toth": {
    name: "Steve Toth", office: "Texas House", district: "House District 15", party: "R",
    officialUrl: "https://house.texas.gov/members/2825",
    biography: "Steve Toth represents Texas House District 15 in southern Montgomery County. The official Texas House biography describes him as a small-business owner from the Woodlands area who has served on the Appropriations Committee since 2019. His legislative work includes county-government ethics, school visitation rights and support tools for students with dyslexia. This page links individual 89th Legislature bill histories and carefully separates recorded bill roles from actual votes or comprehensive legislative totals.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/2825/biography",
  },
  "stan-gerdes": {
    name: "Stan Gerdes", office: "Texas House", district: "House District 17", party: "R",
    officialUrl: "https://house.texas.gov/members/4195",
    biography: "Stan Gerdes represents House District 17 and resides in Smithville. His official Texas House biography documents more than a decade working with Rick Perry, first while Perry served as Texas governor and later during his service as U.S. secretary of energy. The biography also describes Gerdes's work on rural law-enforcement funding and the Texas Water Fund. Official Texas Legislature links below show the distinct legislative roles and recorded outcomes associated with his 89th Legislature bill activity.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4195/biography",
  },
  "ellen-troxclair": {
    name: "Ellen Troxclair", office: "Texas House", district: "House District 19", party: "R",
    officialUrl: "https://house.texas.gov/members/4385",
    biography: "Ellen Troxclair represents House District 19 across Blanco, Burnet, Gillespie, Kendall and western Travis counties. Elected to the Texas House in 2022, she previously served on Austin City Council and worked in residential real estate. The official House biography identifies past committee responsibilities in Homeland Security, Culture and Recreation, community safety and property-tax relief. The searchable official bill histories below document particular legislative roles rather than asserting complete voting or sponsorship totals.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/4385/biography",
  },
  "terry-wilson": {
    name: "Terry Wilson", office: "Texas House", district: "House District 20", party: "R",
    officialUrl: "https://house.texas.gov/members/3525",
    biography: "Terry Wilson represents House District 20. The official Texas House biography identifies him as a retired United States Army colonel who served more than thirty years and holds a business degree from Texas A&M University and a graduate degree in strategic logistics. He chaired the House Higher Education Committee and served on Elections and Redistricting during the 89th Legislature, with previous Defense and Veterans' Affairs and Appropriations leadership. The activity records below link to the original Texas Legislature bill histories.",
    identityChecked: "2026-11-04", source: "https://house.texas.gov/members/3525/biography",
  },
  "stan-lambert": {
    name: "Stan Lambert", office: "Texas House", district: "House District 71", party: "R",
    officialUrl: "https://house.texas.gov/members/3225",
    biography: "Stan Lambert represents House District 71, covering Callahan, Jones, Nolan and Taylor counties around Abilene. A former community banker, he earned a business degree at Abilene Christian University and previously served as mayor of Ennis and on the Abilene ISD board. The official Legislative Directory lists him as chair of Pensions, Investments and Financial Services and as a member of Higher Education during the 89th Legislature. The individually linked bill histories below identify his recorded author, coauthor, sponsor and cosponsor roles; they do not constitute a roll-call voting record.",
    identityChecked: "2026-11-05", source: "https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A3225",
  },
  "drew-darby": {
    name: "Drew Darby", office: "Texas House", district: "House District 72", party: "R",
    officialUrl: "https://house.texas.gov/members/2645",
    biography: "Drew Darby represents House District 72 across ten West Texas counties, including San Angelo and communities in the Concho Valley and Permian Basin. A University of Texas at Austin business and law graduate, he has worked in real estate and title services. His official 89th Legislature biography identifies him as chair of Energy Resources and a member of House Administration and State Affairs. The recorded bills linked below allow readers to distinguish his specific sponsorship roles from bill passage or enactment; they are a limited historical sample, not his full legislative career.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/2645/biography",
  },
  "carrie-isaac": {
    name: "Carrie Isaac", office: "Texas House", district: "House District 73", party: "R",
    officialUrl: "https://house.texas.gov/members/4265",
    biography: "Carrie Isaac represents House District 73, covering Comal County and part of Hays County. Her official House biography describes earlier work with nonprofit organizations and states that she earned a bachelor's degree from Stephen F. Austin State University and a master's degree from Purdue University Global. For the 89th Legislature her recorded committee assignments include Elections and Homeland Security, Public Safety and Veterans' Affairs. The cited bill histories below separate individual legislative roles and reported outcomes, without presenting a complete voting history or assuming a bill became law from her involvement.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4265/biography",
  },
  "eddie-morales": {
    name: "Eddie Morales", office: "Texas House", district: "House District 74", party: "D",
    officialUrl: "https://house.texas.gov/members/4000",
    biography: "Eddie Morales represents House District 74, an eleven-county West Texas and border district that includes Maverick County and part of El Paso County. Born in Eagle Pass, he earned a political science degree from the University of Texas at Austin and a law degree from St. Mary's University, then worked as an attorney. His 89th Legislature committee assignments include Energy Resources as vice chair, Governmental Oversight (Select), and Transportation. The independently linked Texas Legislature histories below describe specific recorded bill roles and results rather than an unverified lifetime total or roll-call voting pattern.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4000/biography",
  },
  "mary-gonzalez": {
    name: "Mary González", office: "Texas House", district: "House District 75", party: "D",
    officialUrl: "https://house.texas.gov/members/2410",
    biography: "Mary González represents House District 75 in eastern El Paso County. Raised in Clint, she was first elected in 2012 and earned a doctorate in curriculum and instruction from the University of Texas at Austin after earlier study at UT Austin and St. Edward's. During the 89th Legislature she served as vice chair of House Appropriations and as a Natural Resources committee member. The source-linked bill records below identify specific author, coauthor, sponsor and cosponsor roles and recorded outcomes, rather than a complete roll-call voting history.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/2410/biography",
  },
  "suleman-lalani": {
    name: "Suleman Lalani", office: "Texas House", district: "House District 76", party: "D",
    officialUrl: "https://house.texas.gov/members/4285",
    biography: "Suleman Lalani represents Texas House District 76, covering parts of Fort Bend County around Sugar Land, Stafford, Richmond and Meadows Place. A physician practicing in the area for nearly thirty years, he holds certifications in internal medicine, geriatric medicine, and hospice and palliative care. The 89th Legislature lists him as vice chair of Land and Resource Management and as a member of Higher Education and the Health Care Affordability select committee. Individual historical bill links below distinguish legislative roles and outcomes from unsupported claims of a complete record.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4285/biography",
  },
  "vince-perez": {
    name: "Vince Perez", office: "Texas House", district: "House District 77", party: "D",
    officialUrl: "https://house.texas.gov/members/4710",
    biography: "Vince Perez represents Texas House District 77 in El Paso, including downtown and the University of Texas at El Paso. His official biography describes two earlier terms as an El Paso County commissioner and undergraduate and graduate government degrees from Georgetown University. In the 89th Legislature his assignments include Higher Education, Ways and Means, and Local and Consent Calendars. The links below provide original Texas Legislature bill histories for his individual recorded legislative roles; they are a bounded sample, not evidence of how he voted on every bill.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/4710/biography",
  },
  "joe-moody": {
    name: "Joe Moody", office: "Texas House", district: "House District 78", party: "D",
    officialUrl: "https://house.texas.gov/members/3850",
    biography: "Joe Moody represents Texas House District 78 in El Paso and serves as Speaker Pro Tempore of the Texas House. A practicing attorney, he founded and co-chairs the Criminal Justice Reform Caucus, with work focused on criminal justice and indigent access to counsel. His 89th Legislature assignments include Criminal Jurisprudence, Judiciary and Civil Jurisprudence, House Administration and multiple investigating committees. Original bill history links below distinguish his recorded sponsorship activities from floor votes or claims about all legislation during his career.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/3850/biography",
  },
  "claudia-ordaz": {
    name: "Claudia Ordaz", office: "Texas House", district: "House District 79", party: "D",
    officialUrl: "https://house.texas.gov/members/4015",
    biography: "Claudia Ordaz represents House District 79 in eastern and northeastern El Paso, including areas around Fort Bliss and the international airport. Before serving in the Texas Legislature she was an El Paso city council member, and the Legislative Directory records a political science degree from the University of Texas at El Paso. For the 89th Legislature, Texas Legislature Online—not the outdated committee list on her House biography—identifies her as vice chair of Environmental Regulation and a member of Trade, Workforce and Economic Development. The linked records below describe recorded bill roles and outcomes, not a complete voting record.",
    identityChecked: "2026-11-05", source: "https://capitol.texas.gov/Committees/MembershipMbr.aspx?LegCode=A4015&LegSess=89R",
  },
  "don-mclaughlin": {
    name: "Don McLaughlin", office: "Texas House", district: "House District 80", party: "R",
    officialUrl: "https://house.texas.gov/members/4655",
    biography: "Don McLaughlin represents House District 80, encompassing Atascosa, Dimmit, Frio, Uvalde and Zavala counties and part of Webb County. He previously served as mayor of Uvalde; the official Legislative Directory describes his occupation as sales. His 89th Legislature assignments are Agriculture and Livestock and Homeland Security, Public Safety and Veterans' Affairs. Because his official House biography contains no substantive text, this profile relies on separately identified institutional and official legislative records and does not attribute unverified education or accomplishments to him.",
    identityChecked: "2026-11-05", source: "https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A4655",
  },
  "brooks-landgraf": {
    name: "Brooks Landgraf", office: "Texas House", district: "House District 81", party: "R",
    officialUrl: "https://house.texas.gov/members/3040",
    biography: "Brooks Landgraf represents the Permian Basin's House District 81, comprising Ector, Loving, Ward and Winkler counties. An Odessa native from a longtime West Texas ranching family, he studied at Texas A&M University and St. Mary's University School of Law and has practiced law in energy and healthcare matters. In the 89th Legislature he chaired Environmental Regulation and served on Governmental Oversight (Select) and Judiciary and Civil Jurisprudence. The official bill links below are role-specific historical examples, not a complete voting or career-total claim.",
    identityChecked: "2026-11-05", source: "https://house.texas.gov/members/3040/biography",
  },
  "tom-craddick": {
    name: "Tom Craddick", office: "Texas House", district: "House District 82", party: "R",
    officialUrl: "https://house.texas.gov/members/2610",
    biography: "Tom Craddick represents House District 82, covering Dawson, Martin and Midland counties. Texas legislative records identify the Midland lawmaker as the longest-serving member in the Legislature's history and a former Speaker of the House. His Legislative Directory credentials include a B.B.A. and M.B.A. from Texas Tech University. For the 89th Legislature he chaired Transportation and served on Energy Resources. Individual bill histories below provide dated author and sponsorship roles, not unsupported lifetime bill totals or a complete account of roll-call votes.",
    identityChecked: "2026-11-05", source: "https://lrl.texas.gov/legeLeaders/members/memberDisplay.cfm?memberID=109",
  },
};

export const SIX_PROFILE_PILOT = [
  "bryan-hughes", "judith-zaffirini",
  "terri-leo-wilson", "mihaela-plesa",
  "dan-crenshaw", "john-cornyn",
] as const;

/** Checked against current official member pages 2026-11-04. Each entry must
 * independently pass all A-F gates before appearing in the representative sitemap. */
export const SCRIPT2_REVIEWED_SLUGS = [
  "brent-money", "will-metcalf", "tan-parker", "royce-west",
  "joanne-shofner", "lois-kolkhorst", "richard-hayes", "cesar-blanco",
  "bob-hall", "robert-nichols", "charles-schwertner", "carol-alvarado",
  "paul-bettencourt", "angela-paxton", "phil-king", "mayes-middleton",
  "borris-miles", "sarah-eckhardt", "molly-cook", "nathan-johnson",
  "joan-huffman", "roland-gutierrez", "chuy-hinojosa", "pete-flores",
  "donna-campbell", "jose-menendez", "adam-hinojosa", "charles-perry",
  "brent-hagenbuch", "kevin-sparks",
  "angelia-orr", "paul-dyson", "janis-holt",
  "greg-bonnen", "cody-vasut", "matt-morgan", "ron-reynolds", "gary-gates",
  "ryan-guillen", "todd-hunter", "katrina-pierson",
  "denise-villalobos", "oscar-longoria", "sergio-munoz", "janie-lopez",
  "erin-gamez", "mando-martinez", "terry-canales", "bobby-guerra",
  "richard-raymond", "alan-schoolcraft", "erin-zwiener",
  "sheryl-cole", "vikki-goodwin", "donna-howard", "gina-hinojosa", "james-talarico",
  "lulu-flores", "caroline-harris-davila", "brad-buckley", "hillary-hickland", "shelby-slawson",
  "cecil-bell", "keith-bell", "cole-hefner", "daniel-alders", "jay-dean",
  "cody-harris", "trent-ashby", "brian-harrison", "trey-wharton",
  "steve-toth", "stan-gerdes", "ellen-troxclair", "terry-wilson",
  "keresa-richardson", "ben-bumgarner", "andy-hopper",
  "shelley-luther", "mitch-little",
  "matt-shaheen", "jeff-leach", "david-spiller", "james-frank",
  "stan-lambert", "drew-darby", "carrie-isaac", "eddie-morales",
  "mary-gonzalez", "suleman-lalani", "vince-perez", "joe-moody",
  "claudia-ordaz", "don-mclaughlin", "brooks-landgraf", "tom-craddick",
  "dustin-burrows",
  "carl-tepper", "stan-kitzman", "john-smithee", "caroline-fairly",
  "ken-king", "candy-noble", "ramon-romero",
  "david-lowe", "salman-bhojani", "tony-tinderholt", "nicole-collier",
  "david-cook", "john-mcqueeney", "giovanni-capriglione", "charlie-geren", "venton-jones",
  "chris-turner", "ana-maria-rodriguez-ramos", "rafael-anchia", "jessica-gonzalez", "terry-meza", "jared-patterson", "linda-garcia", "morgan-meyer", "aicha-davis", "toni-rose", "yvonne-davis", "angie-button",
  "rhetta-bowers", "john-bryant", "cas-garcia-hernandez", "trey-martinez-fischer", "philip-cortez", "john-lujan", "liz-campos", "barbara-gervin-hawkins",
  "marc-lahood", "mark-dorazio", "diego-bernal", "josey-garcia", "ray-lopez", "sam-harless", "charles-cunningham", "briscoe-cain", "dennis-paul",
  "tom-oliverson", "mano-deayala", "alma-allen",
] as const;

export const CERTIFICATION_CANDIDATE_SLUGS = [
  ...SIX_PROFILE_PILOT,
  ...SCRIPT2_REVIEWED_SLUGS,
] as const;

// Staged, member-specific official research verified against House membership
// on 2027-01-02. This is NOT an A–F approval ledger. Profile content improves
// while noindex remains enforced until separate signed, individual acceptance.
const STAGED_HOUSE_SOURCE_RESEARCH: Record<string, { biography: string; officialSource: string; bill: string; specialSession?: boolean; specialRole?: "author" | "coauthor" }> = {
  "ana-hernandez": { biography: "Ana Hernandez represents House District 143, covering several east Houston and Baytown-area communities. Her official House biography describes a long legislative tenure and ties to neighborhoods including Second Ward, Magnolia Park and Galena Park. The 89th regular-session record lists her among the authors of HB 1445, addressing compensation for appointed counsel representing indigent criminal and juvenile defendants, and HB 1562 on massage student permits; both records show an effective outcome. An enrolled congratulatory House resolution, HR 1081, has a different legislative status and is not treated as a statute. The distinction between compensation policy, professional licensing and ceremonial work provides a sourced way to examine her activities without suggesting that every authored measure became law.", officialSource: "https://house.texas.gov/members/3155", bill: "HB1445" },
  "christian-manuel": { biography: "Christian Manuel represents a Southeast Texas House district centered on the Port Arthur area. His official House biography identifies his upbringing in Nederland and family connections to Port Arthur. In the 89th regular session, he was listed as an author of HB 1193, concerning privacy of information on declarations of informal marriage, and HB 1403, concerning collection and confidentiality of firearm information in agency foster homes. Both histories identify the measures as effective, but those records do not by themselves establish how Manuel voted on unrelated legislation or prove a position on every aspect of family or firearm policy. The source-linked legislative table distinguishes the two enacted measures from other authored or supported bills and provides their actual official bill histories.", officialSource: "https://house.texas.gov/members/4255", bill: "HB1193" },
  "christina-morales": { biography: "Christina Morales serves Texas House District 145 in Houston. Her official legislative biography recounts the Morales family's long involvement in the city's funeral and neighborhood community institutions. A concrete 89th regular-session example is HB 2492, governing how long a defendant accused of specified family-violence crimes may be detained after posting bond; the official history reports an effective outcome. Morales also authored HCR 9 establishing a recurring Small Business Saturday observance, which was signed as a concurrent resolution rather than enacted as a general statute. Her first-called-session HB 150 proposal on English and Spanish alert messages was filed, not enacted. Those differences are material when comparing her public-safety, small-business and access-to-information legislative records.", officialSource: "https://house.texas.gov/members/3910", bill: "HB2492" },
  "dade-phelan": { biography: "Dade Phelan represents House District 21 in the Beaumont area and previously served as speaker of the Texas House. His House biography records earlier committee leadership in State Affairs and Natural Resources; past speaker status must not be mistaken for current House leadership. The 89th regular-session record includes his authored HB 2854 concerning authorization of specified hospital visits as a condition of parole or mandatory-supervision release, reported effective. By contrast, his special-session HB 141 proposal restricting certain out-of-state political contributions and HB 142 proposal about altered-media campaign advertising were filed, not enacted. Comparing these verified outcomes gives visitors a clearer picture of his legislation than generic claims about legislative influence or the fact that a proposal was introduced.", officialSource: "https://house.texas.gov/members/2905", bill: "HB2854" },
  "harold-dutton": { biography: "Harold Dutton represents a Houston House district and has longstanding ties to the Fifth Ward community. The official Texas House biography identifies his education at Texas Southern University and long public-service career. For the 89th regular session, the recorded history of his authored HB 100 on how public schools purchase, adopt and use instructional materials shows an effective outcome. HB 1532 on establishing the Lake Houston Dredging and Maintenance District also shows an effective record. In the first called session, his HB 293 proposal to create a Texas Redistricting Commission was only filed. Keeping those education, regional infrastructure and redistricting items separate prevents the site from treating a proposed new commission as an existing agency or equating a filed bill with enacted law.", officialSource: "https://house.texas.gov/members/2650", bill: "HB100" },
  "helen-kerwin": { biography: "Helen Kerwin serves a Texas House district in the Glen Rose and Johnson County region. Her official House biography discusses her family and work in local communities, but those personal details are not substitutes for a legislative record. During the 89th second-called session, Kerwin authored HB 160 on restricting application of biosolids to certain land; the available official history marks it filed rather than enacted. She also coauthored HB 1 on youth-camp emergency preparedness, a measure recorded effective September 5, 2025. HR 153, a memorial House resolution she authored, was adopted, which is distinct from passage of a statute. This profile compares the roles and legal outcomes without claiming that her HB 160 proposal became a binding restriction.", officialSource: "https://house.texas.gov/members/4575", bill: "HB160", specialSession: true, specialRole: "author" },
  "hubert-vo": { biography: "Hubert Vo represents House District 149 in southwest Houston, including Alief and surrounding neighborhoods. The Texas House biography identifies his longstanding involvement with the Alief community. In the 89th regular session, his authored HB 1052 addressed health-benefit coverage for telehealth and teledentistry appointments and was recorded effective. He also authored HB 3698 concerning participation in reemployment services as an unemployment-benefits eligibility condition, marked effective. His HB 4401 proposal on certain transportation fee collections remained in committee, while HR 1132 recognizing Vietnamese American Day at the Capitol was an enrolled resolution rather than a state law. The distinct source-linked dispositions allow a reader to distinguish enacted health and workforce measures from unpassed fee proposals and commemorations.", officialSource: "https://house.texas.gov/members/4900", bill: "HB1052" },
  "j-m-lozano": { biography: "J. M. Lozano represents House District 43 across several South Texas and coastal counties, including Bee, Kleberg and San Patricio. The official member biography describes his upbringing in Premont and small-business background. His 89th regular-session HB 2193, directing a Texas Veterans Commission study of veterans-benefit delivery, is recorded effective. In contrast, a first-called-session HB 112 proposal and second-called-session HB 210 proposal dealing with the definition of residence homestead for property-tax exemptions were, respectively, filed and left in committee. These records show both a completed study mandate and proposed tax changes that did not share the same legislative outcome; a proposed exemption is not presented as an existing entitlement.", officialSource: "https://house.texas.gov/members/2065", bill: "HB2193" },
  "jo-jones": { biography: "Jolanda 'Jo' Jones represents a Houston-area House district. Her official biography describes work in athletics, law, Houston municipal government and school-board service before or alongside legislative office. The 89th regular-session history lists her as an author of HB 109 on certain inpatient mental-health facilities, recorded effective, and HB 1778 concerning human trafficking, prostitution and specified assaultive offenses, also recorded effective. By contrast, her first-called-session HB 233 proposing revised federal congressional district boundaries was filed rather than enacted. HR 275 memorializing Houston Judge Zinetta Arceneaux Burney is recorded as an enrolled resolution, not a statute. This evidence permits readers to compare enacted health and criminal-justice items with unfinished redistricting proposals without substituting unsourced political commentary.", officialSource: "https://house.texas.gov/members/4105", bill: "HB109" },
  "lauren-simmons": { biography: "Lauren Ashley Simmons represents House District 146, including parts of southwest Houston and the Sunnyside neighborhood. Her official House biography identifies a background as a labor organizer and a first-term state representative in the 89th Legislature. The regular-session record names her among the authors of HB 107 establishing a sickle-cell disease registry and HB 163 involving possession and administration of epinephrine delivery systems by certain organizations; both are marked effective. During the first called session, HB 132 on the composition of the Texas Maternal Mortality and Morbidity Review Committee was filed without an enacted outcome. The distinction between actual enacted health measures and a filed maternal-health proposal is more informative than a generic statement that she supports healthcare.", officialSource: "https://house.texas.gov/members/4765", bill: "HB107" },
  "mary-ann-perez": { biography: "Mary Ann Perez represents House District 144 in southeast Harris County. Her official House biography identifies previous service as chair of the Houston Community College Board of Trustees and a business degree from the University of Houston–Downtown. During the 89th regular session, her authored HB 201 on the Financial Crimes Intelligence Center was recorded effective, as was HB 2688 on public retirement systems of specified municipalities. Her HB 2983 proposal affecting impoundment, storage and notification fees at vehicle storage facilities remained in committee. These three different areas—financial-crime enforcement, retirement administration and towing fees—illustrate a documented range of work, but only the first two are counted as laws with effective outcomes in the cited records.", officialSource: "https://house.texas.gov/members/2535", bill: "HB201" },
  "penny-morales-shaw": { biography: "Penny Morales Shaw represents House District 148 in Houston, including portions of Spring Branch, Garden Oaks and the Cypress-Fairbanks area. Her official House biography identifies a legal career and prior committee work in environmental regulation and government oversight. In the 89th regular session, the recorded history of her authored HB 1875 requiring a General Land Office study of veterans cemeteries shows an effective outcome. During the first called session she filed HB 165 on state and local disaster preparedness and HB 166 on opportunities for public comments during government rulemaking; those two filings are not shown as enacted. Comparing one completed statutory study with separate unfinished disaster and administrative transparency proposals provides concrete policy information rather than attributing outcomes she did not secure.", officialSource: "https://house.texas.gov/members/4035", bill: "HB1875" },
  "senfronia-thompson": { biography: "Senfronia Thompson has long represented a Houston-area House district, and her official Texas House biography traces her roots to Booth and Houston. In the 89th regular session she was an author of HB 109 involving inpatient mental-health facility capacity and designated residential treatment, marked effective. In the first called session her HB 10 proposed an affirmative defense for certain trafficking victims and was filed, while her second-called-session HB 21 concerning penalty and interest calculations for delinquent property tax remained in committee. Those legal proposals address distinctly different subjects and had different recorded outcomes; none of the unfinished bills should be described as current law. The official record is useful without inventing floor-vote histories or personal motives.", officialSource: "https://house.texas.gov/members/4630", bill: "HB109" },
  "valoree-swanson": { biography: "Valoree Swanson represents House District 150 in north Harris County. The official House biography records that she entered the Legislature in January 2017 and previously spent years involved with homeschooling and family support. In the 89th Legislature's second called session she authored HB 18 on restrictions relating to political contributions or expenditures by certain officials, which the Texas Legislature lists as effective. Her authored HB 23 concerned property-tax treatment of property held by certain nonprofit corporations and also became effective. In contrast, HB 295 on voter-address procedures remained in committee. That source-based distinction between effective political-finance and tax measures and a pending elections proposal prevents readers from mistaking an introduced bill for an implemented voting rule.", officialSource: "https://house.texas.gov/members/3425", bill: "HB18", specialSession: true, specialRole: "author" },
  "a-j-louderback": {
    biography: "AJ Louderback represents Texas House District 30 in the Victoria region. The official Texas House committee record identifies service on Homeland Security, Public Safety and Veterans' Affairs and the Juvenile Justice subcommittee. During the 89th Legislature's second called session he authored HB 20, addressing fraudulent charitable solicitations and theft following declared disasters; the official history marks that measure effective September 17, 2025. He coauthored HB 1 on youth camp emergency preparedness, also marked effective, while his HB 149 on public-safety radio purchasing is reported as passed rather than enacted. The distinction between authorship, coauthorship and each separate session is important for evaluating the representative's record without counting proposed legislation as law.",
    officialSource: "https://house.texas.gov/members/4620", bill: "HB20", specialSession: true, specialRole: "author",
  },
  "jeff-barry": {
    biography: "Jeff Barry represents House District 29, with an official district office in Pearland. His Texas House legislative history documents distinct work on flooding, charitable disaster solicitations and groundwater administration. In the 89th Legislature's first called session, the authored HB 19 campground flood-plan proposal remained in committee, while special-session HB 20 on disaster-related fraudulent solicitations became effective September 17, 2025. His HB 216 through HB 218 addressed groundwater permitting, conservation district liability and transfers; those measures were recorded as filed, not enacted. Showing those different outcomes and separating his author role from coauthorship makes the historic record more informative than a list of bill titles.",
    officialSource: "https://house.texas.gov/members/4405", bill: "HB20", specialSession: true, specialRole: "author",
  },
  "mike-olcott": {
    biography: "Mike Olcott represents House District 60, which includes the Weatherford and Parker County area. During the 89th Legislature's second called session, he authored HB 186 concerning political subdivision expenditures on lobbying and HB 187 concerning emergency environmental orders following severe weather; the available histories put both in committee, not in force. His HJR 31 sought to change approval thresholds for school-district bonds and was filed without adoption. Separately, he coauthored HB 25 on pharmacists' authority to dispense ivermectin, recorded effective September 17, 2025, and authored HR 161 honoring flood-recovery responders, an adopted House resolution rather than a statute. These distinct roles and dispositions should not be collapsed into a misleading lawmaking total.",
    officialSource: "https://house.texas.gov/members/4705", bill: "HB186", specialSession: true, specialRole: "author",
  },
  "pat-curry": {
    biography: "Pat Curry represents House District 56, including Waco-area constituents in McLennan County. His 89th Legislature second-called-session bill work included authored HB 194 on municipal and county flood-safety signs, HB 195 on certain controlled-substance schedules, and HB 197 on proposed testing standards for THC intoxication. Those bills remained in committee in the recorded histories. In contrast, he authored HR 107 commemorating the 175th anniversary of McLennan County, which was adopted as a resolution, and coauthored HB 1 on youth-camp emergency preparedness, marked effective September 5, 2025. This sourced comparison distinguishes policy proposals, ceremonial resolutions and legislation that became law.",
    officialSource: "https://house.texas.gov/members/4415", bill: "HB194", specialSession: true, specialRole: "author",
  },
  "wes-virdell": {
    biography: "Wes Virdell represents House District 53 in the Texas Hill Country, with an official district office in Kerrville. The 89th Legislature's special-session record ties several authored proposals to the July 2025 floods: HB 164 proposed a Flood Recovery, Reimbursement and Reconstruction Program but remained in committee, while HCR 2 honored flood victims and was signed by the governor as a resolution, not a general statute. His HR 22 recognizing first responders was adopted by the House. Separately, Virdell authored HB 25 concerning pharmacists' authority to dispense ivermectin, which became effective September 17, 2025. These outcomes are distinct and the profile should explain rather than inflate them.",
    officialSource: "https://house.texas.gov/members/4775", bill: "HB164", specialSession: true, specialRole: "author",
  },
  "mike-schofield": { biography: "Mike Schofield represents Katy, Cy-Fair and Waller areas in House District 132. His official biography records eleven years advising former Governor Rick Perry, including on property rights, eminent domain and election integrity, and prior state income-tax amendment work. The 89th Legislature committee roster lists Judiciary and Civil Jurisprudence and Public Health. The state's source-linked bill history records his authorship of HB 1445 regarding payment for appointed counsel serving indigent defendants in criminal and juvenile proceedings; that measure is listed as effective. Prior-session work is not counted as a current-session vote or law.", officialSource: "https://house.texas.gov/members/3095/biography", bill: "HB1445" },
  "ann-johnson": { biography: "Ann Johnson serves Houston's House District 134. Her official House biography documents legal training at South Texas College of Law Houston, service as the Harris County chief human-trafficking prosecutor and involvement with a specialty juvenile court assisting trafficking survivors. The 89th Legislature committee assignments include Calendars, Judiciary and Civil Jurisprudence as vice chair, and Public Health. She authored HB 1481 governing student personal communication devices on school campuses, recorded effective by the Texas Legislature. Her separate HB 2520 open-meetings proposal was vetoed, so source-backed outcomes must remain distinct.", officialSource: "https://house.texas.gov/members/3985/biography", bill: "HB1481" },
  "jon-rosenthal": { biography: "Jon E. Rosenthal serves House District 135 in northwest Houston, Cypress and Katy. The official House biography records a mechanical-engineering degree from the University of Texas at Austin, postgraduate subsea-engineering studies at the University of Houston, and over 25 years of oil-and-gas engineering and project-management work. In the 89th Legislature he served on Energy Resources and Intergovernmental Affairs and was vice chair of Redistricting. His authored HB 367 addresses verification of excused school absences for children with serious illnesses and was recorded effective. A separate firefighters employment proposal, HB 3977, passed but is not reported here as enacted.", officialSource: "https://house.texas.gov/members/3635/biography", bill: "HB367" },
  "john-bucy": { biography: "John H. Bucy III represents Williamson County House District 136, including portions of Cedar Park, Round Rock, Pflugerville and northwest Austin. First elected in 2018, he runs a business providing academic, athletic and arts competitions for public-school students, according to his official biography. The dated 89th Legislature roster names him vice chair of Elections and the Disease Prevention and Women's and Children's Health subcommittee, plus a member of Public Health and Local and Consent Calendars. He authored HB 2421 on the dissolution date of the Save Historic Muny District; the official bill history marks it effective.", officialSource: "https://house.texas.gov/members/3595/biography", bill: "HB2421" },
  "gene-wu": { biography: "Gene Wu represents southwest Houston's House District 137. His official biography documents former work as a Harris County assistant district attorney, private practice and court-appointed guardian ad litem work representing minors. He has pursued juvenile justice and child-welfare issues in the House since election in 2012. The 89th Legislature committee roster records Appropriations, Redistricting and Criminal Jurisprudence, with Wu serving as vice chair, and its Juvenile Justice subcommittee. For HB 107 establishing a sickle-cell disease registry, the official 2025 legislative record lists Wu as coauthor, not original author, and the measure as effective; this profile preserves that precise distinction.", officialSource: "https://house.texas.gov/members/2865/biography", bill: "HB107" },
  "lacey-hull": { biography: "Lacey Hull represents House District 138 in northwest Houston and Spring Branch. The Texas House biography documents local Spring Branch schooling, a University of Houston bachelor's degree in political science and history, and election to the Legislature in 2020. She later served on the Sunset Advisory Commission and a legislative study of media effects on minors. The official 89th Legislature roster lists her as chair of Human Services and a member of State Affairs, including its Telecommunications and Broadband subcommittee. Her authored HB 138 creating the Health Impact, Cost and Coverage Analysis Program is recorded effective by the legislature; separate unfinished proposals are not counted as laws.", officialSource: "https://house.texas.gov/members/3975/biography", bill: "HB138" },
  "charlene-ward-johnson": { biography: "Charlene Ward Johnson represents House District 139 in north Houston and began Texas House service on January 14, 2025, according to the Legislative Reference Library. Her Texas House biography is blank; the official Legislative Directory identifies her as a claims manager with a University of Houston B.S. and University of Arizona M.B.A. The official 89th Legislature roster confirms Culture, Recreation and Tourism and Higher Education committee assignments. She authored HB 1105 concerning tuition and laboratory fee exemptions for eligible paramedics; the state history lists it as effective. Her separate HB 123 proposal on kindergarten readiness remained in committee, illustrating different recorded legislative outcomes.", officialSource: "https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A4785", bill: "HB1105" },
  "armando-walle": { biography: "Armando Walle has represented House District 140 since 2009, serving north Houston and Aldine-area communities where he grew up and graduated from MacArthur High School. His official Texas House biography documents his work on maternal-health data, water utility protections and the Institute for a Disaster Resilient Texas. The official 89th Legislature committee roster lists Appropriations and Licensing and Administrative Procedures, not a generic claim about legislative influence. He authored HB 1532 creating the Lake Houston Dredging and Maintenance District with bond authority; the official state bill history lists the measure as effective.", officialSource: "https://house.texas.gov/members/4930/biography", bill: "HB1532" },
};

export function applyPilotEditorial(
  slug: string,
  authority: RepresentativeAuthority | null,
): RepresentativeAuthority | null {
  const review = EDITORIAL_REVIEWS[slug];
  const staged = STAGED_HOUSE_SOURCE_RESEARCH[slug];
  const narrative = review?.biography ?? staged?.biography;
  if (!authority || !narrative) return authority;
  // HD130 already has the exact individually reviewed shared authority. Do not
  // overwrite a divergent biography before gate D can reject it.
  if (slug === "tom-oliverson" || slug === "mano-deayala" || slug === "alma-allen") return authority;
  const official89RCommittees = "https://www.house.texas.gov/pdfs/committees/89R-Assignments-by-Member.pdf";
  const cohort = ["david-lowe","salman-bhojani","tony-tinderholt","nicole-collier","david-cook","john-mcqueeney","giovanni-capriglione","charlie-geren","venton-jones","chris-turner","ana-maria-rodriguez-ramos","rafael-anchia","jessica-gonzalez","terry-meza","jared-patterson","linda-garcia","morgan-meyer","aicha-davis","toni-rose","yvonne-davis","angie-button","rhetta-bowers","john-bryant","cas-garcia-hernandez","trey-martinez-fischer","philip-cortez","john-lujan","liz-campos","barbara-gervin-hawkins","marc-lahood","mark-dorazio","diego-bernal","josey-garcia","ray-lopez","sam-harless","charles-cunningham","briscoe-cain","dennis-paul","ana-hernandez","christian-manuel","christina-morales","dade-phelan","harold-dutton","helen-kerwin","hubert-vo","j-m-lozano","jo-jones","lauren-simmons","mary-ann-perez","penny-morales-shaw","senfronia-thompson","valoree-swanson", "a-j-louderback","jeff-barry","mike-olcott","pat-curry","wes-virdell","mike-schofield","ann-johnson","jon-rosenthal","john-bucy","gene-wu","lacey-hull","charlene-ward-johnson","armando-walle"] as readonly string[];
  const reviewedBillHighlights: Record<string, string> = {
    "rhetta-bowers": "HB1734",
    "john-bryant": "HB2703",
    "cas-garcia-hernandez": "HB4325",
    "trey-martinez-fischer": "HB20",
    "philip-cortez": "HB1052",
    "john-lujan": "HB1211",
    "liz-campos": "HB1866",
    "barbara-gervin-hawkins": "HB2894",
    "marc-lahood": "HB1193",
    "mark-dorazio": "HB1056",
    "diego-bernal": "HB2",
    "josey-garcia": "HB1875",
    "ray-lopez": "HB132",
    "sam-harless": "HB2282",
    "charles-cunningham": "HB1178",
    "briscoe-cain": "HB1397",
    "dennis-paul": "HB138",
    "ana-hernandez": "HB1445",
    "christian-manuel": "HB1193",
    "christina-morales": "HB2492",
    "dade-phelan": "HB2854",
    "harold-dutton": "HB100",
    "hubert-vo": "HB1052",
    "j-m-lozano": "HB2193",
    "jo-jones": "HB109",
    "lauren-simmons": "HB107",
    "mary-ann-perez": "HB201",
    "penny-morales-shaw": "HB1875",
    "senfronia-thompson": "HB109",
    "mike-schofield": "HB1445",
    "ann-johnson": "HB1481",
    "jon-rosenthal": "HB367",
    "john-bucy": "HB2421",
    "gene-wu": "HB107",
    "lacey-hull": "HB138",
    "charlene-ward-johnson": "HB1105",
    "armando-walle": "HB1532",
  };
  const sourceList = cohort.includes(slug) && !authority.sources.some((item) => item.url === official89RCommittees)
    ? [...authority.sources, { label: "Official House 89th Legislature standing committee assignment roster", url: official89RCommittees }]
    : authority.sources;
  const billNumber = reviewedBillHighlights[slug];
  const billHistory = billNumber ? `https://capitol.texas.gov/BillLookup/History.aspx?LegSess=89R&Bill=${billNumber}` : null;
  const contrastingVetoUrl = slug === "briscoe-cain" ? "https://capitol.texas.gov/BillLookup/History.aspx?LegSess=89R&Bill=HB2520" : null;
  return {
    ...authority,
    biography: narrative,
    sources: [
      ...sourceList,
      ...(staged && !sourceList.some(item => item.url === staged.officialSource)
        ? [{ label: "Individually reviewed official biography or legislative directory", url: staged.officialSource }]
        : []),
      ...(billHistory && !sourceList.some((item) => item.url === billHistory)
        ? [{ label: `Official 89th Legislature ${slug === "gene-wu" ? "coauthored" : "authored"} bill history (${billNumber})`, url: billHistory }]
        : []),
      ...(contrastingVetoUrl && !sourceList.some((item) => item.url === contrastingVetoUrl)
        ? [{ label: "Official 89th Legislature open-meetings bill history (HB2520; vetoed)", url: contrastingVetoUrl }]
        : []),
      ...(staged?.specialSession
        ? [{ label: `Official 89th Legislature second-called-session ${staged.specialRole} bill history (${staged.bill})`,
            url: `https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=${staged.bill}` }]
        : []),
    ],
  };
}

/**
 * All historical research is indexed by officeholder on the server. These
 * records are source-linked samples, not a complete bill or voting history.
 * Expansion records are not in themselves proof of member identity or
 * authority-page readiness; the six editorial gates remain fail-closed.
 */
const RESEARCH_BY_SLUG = new Map<string, PilotResearchRecord[]>();
for (const row of [...pilot.records, ...expansion.records]) {
  const records = RESEARCH_BY_SLUG.get(row.sponsor_slug) ?? [];
  records.push(row as PilotResearchRecord);
  RESEARCH_BY_SLUG.set(row.sponsor_slug, records);
}

export function pilotResearchFor(slug: string): PilotResearchRecord[] {
  return RESEARCH_BY_SLUG.get(slug) ?? [];
}

export type RepresentativeCertification = {
  state: RepresentativeCertificationState;
  evaluatedAt: string;
  gates: Record<"A" | "B" | "C" | "D" | "E" | "F", boolean>;
  reasons: string[];
  evidenceCount: number;
  officialSource?: string;
  researchCapture?: string;
  temporaryDataOutage?: boolean;
};

function isOfficialLegislativeSource(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "capitol.texas.gov" &&
      parsed.pathname.startsWith("/BillLookup/History.aspx") &&
      parsed.searchParams.has("LegSess") && parsed.searchParams.has("Bill");
  } catch { return false; }
}

function isOfficialMemberUrl(url: string, office: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    return parsed.protocol === "https:" &&
      (office === "Texas Senate"
        ? host === "senate.texas.gov" && parsed.pathname === "/member.php"
        : host === "house.texas.gov" && /^\/members\/\d+$/.test(parsed.pathname));
  } catch { return false; }
}

export function certifyRepresentative(input: {
  slug: string;
  representative: Rep | null | undefined;
  authority: RepresentativeAuthority | null;
  temporaryDataOutage?: boolean;
}): RepresentativeCertification {
  const { slug, representative, authority } = input;
  // Historical Texas Senate research cannot certify a newly verified STATEWIDE
  // official. Keep the 89th session source record accessible, but treat the
  // new office as NOT_READY until office-specific A–F research is independently
  // reviewed. An arbitrary office/identity drift still VERIFICATION_FAILED.
  const verifiedExecutiveTransition =
    (slug === "sarah-eckhardt" && representative?.name === "Sarah Eckhardt" &&
      representative.office === "Comptroller" && representative.party === "D" &&
      representative.website === "https://comptroller.texas.gov/about/bio.php") ||
    (slug === "nathan-johnson" && representative?.name === "Nathan Johnson" &&
      representative.office === "Attorney General" && representative.party === "D" &&
      representative.website === "https://www.texasattorneygeneral.gov/about-office?id=823");
  const review = verifiedExecutiveTransition ? undefined : EDITORIAL_REVIEWS[slug];
  const records = pilotResearchFor(slug);
  const speakerRecords = speakerActivityFor(slug);
  const speakerEvidence = slug === "dustin-burrows" && speakerRecords.length >= 16 &&
    new Set(speakerRecords.map((record) => record.sourceUrl)).size === speakerRecords.length &&
    new Set(speakerRecords.map((record) => record.title)).size === speakerRecords.length &&
    new Set(speakerRecords.map((record) => record.kind)).size >= 3 &&
    new Set(speakerRecords.map((record) => record.date)).size >= 8 &&
    speakerRecords.every((record) => /^202[56]-\d{2}-\d{2}$/.test(record.date) &&
      Number.isFinite(Date.parse(record.date)) &&
      (record.sourceUrl.startsWith("https://lrl.texas.gov/scanned/leadershipdocs/") ||
       record.sourceUrl.startsWith("https://www.house.texas.gov/pdfs/speaker/")));
  const reasons: string[] = [];
  const gates: RepresentativeCertification["gates"] =
    { A: false, B: false, C: false, D: false, E: false, F: false };

  const mismatch = Boolean(review && representative && (
    representative.name !== review.name ||
    representative.office !== review.office ||
    representative.district !== review.district ||
    representative.party !== review.party ||
    representative.website !== review.officialUrl ||
    representative.status === "former"
  ));
  gates.A = Boolean(review && representative && !mismatch &&
    authority?.slug === slug && isOfficialMemberUrl(representative.website, review.office));
  if (!gates.A) reasons.push(mismatch ? "A: official identity/office/URL conflicts with reviewed pilot record" :
    "A: individual official identity and office verification is incomplete");

  const unique = new Map(records.map((row) => [row.bill_id + ":" + row.sponsor_role, row]));
  const roles = new Set(records.map((row) => row.sponsor_role));
  const statuses = new Set(records.map((row) => row.current_status_label));
  // Capped role-stratified 89th-legislature sample, not a complete career count.
  gates.B = Boolean(review && ((unique.size >= 16 && roles.size >= 2 && statuses.size >= 2) || speakerEvidence));
  if (slug === "tom-oliverson") {
    const projected = projectReviewedRepresentativeResearch(slug, representative ?? undefined, records);
    gates.B = gates.B && projected.review?.status === "matched" && records.length === 32 &&
      records.filter((row) => row.became_law).length === 23;
  }
  if (slug === "mano-deayala") {
    const projected = projectReviewedRepresentativeResearch(slug, representative ?? undefined, records);
    gates.B = gates.B && projected.review?.scope === "hd133" && projected.review?.status === "matched" && records.length === 32 && records.filter(row=>row.became_law).length === 17 && Object.values(projected.review?.rowRoleLabels??{}).filter(label=>label.startsWith("Joint ")).length === 7;
  }
  if (slug === "alma-allen") {
    const projected = projectReviewedRepresentativeResearch(slug, representative ?? undefined, records);
    gates.B = gates.B && projected.review?.scope === "hd131" && projected.review?.status === "matched" && records.length === 26 && records.filter(row=>row.became_law).length === 13 && Object.values(projected.review?.rowRoleLabels??{}).filter(label=>label.startsWith("Joint ")).length === 4;
  }
  if (!gates.B) reasons.push("B: distinctive, profile-specific official legislative role/outcome research not certified");

  gates.C = Boolean(review && authority?.reviewedAt && /^\d{4}-\d{2}-\d{2}$/.test(authority.reviewedAt) &&
    review.source.startsWith("https://") &&
    (records.length >= 16 || speakerEvidence) && records.every((row) =>
      isOfficialLegislativeSource(row.source_url) &&
      typeof row.bill_identifier === "string" && Boolean(row.caption?.trim()) &&
      !Number.isNaN(Date.parse(row.last_synced_at)) &&
      row.legislature_number === 89
    ) && authority.sources.some((source) =>
    source.url.replace(/^https:\/\/www\./, "https://") ===
    review.officialUrl.replace(/^https:\/\/www\./, "https://")));
  if (slug === "tom-oliverson") {
    // This exact protected review is not permission to promote a later source drift.
    gates.C = gates.C && authority?.reviewedAt === review?.identityChecked &&
      authority?.sources.length === 18 &&
      ["https://house.texas.gov/members/3535","https://capitol.texas.gov/Members/MemberInfo.aspx?Chamber=H&Code=A3535&Leg=89","https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A3535","https://lrl.texas.gov/legeLeaders/members/memberDisplay.cfm?memberID=5812","https://wrm.capitol.texas.gov/fyiwebdocs/PDF/house/dist130/m1.pdf","https://wrm.capitol.texas.gov/fyiwebdocs/PDF/house/dist130/r6.pdf","https://elections.sos.state.tx.us/elchist319_state.htm","https://elections.sos.state.tx.us/elchist331_state.htm","https://files.harrisvotes.com/harrisvotes/prd/SampleBallot/Yellow%20Sample%20Ballot%20EN%20SP.pdf#page=8","https://appfiles.harrisvotes.com/harrisvotes/prd/Data/1124/cumulative.pdf#page=11","https://capitol.texas.gov/reports/report.aspx?Code=A3535&ID=author&LegSess=892","https://capitol.texas.gov/reports/report.aspx?Code=A3535&ID=coauthor&LegSess=892","https://capitol.texas.gov/reports/report.aspx?Code=A3535&ID=sponsor&LegSess=89R","https://capitol.texas.gov/reports/report.aspx?Code=A3535&ID=cosponsor&LegSess=89R","https://capitol.texas.gov/reports/report.aspx?Code=A3535&ID=cosponsor&LegSess=892","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=89R&Bill=SB2595","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=89R&Bill=SB2703","https://journals.house.texas.gov/HJRNL/892/PDF/89C2DAY11CFINAL.PDF#page=78"].every((url, index) => authority?.sources[index]?.url === url);
  }
  if (slug === "mano-deayala") {
    // Exact reviewed primary-source sequence and substantive fields; future drift must be independently re-reviewed.
    gates.C = gates.C && authority?.reviewedAt === review?.identityChecked &&
      authority?.sources.length === 24 &&
      ["https://house.texas.gov/members/4135","https://house.texas.gov/members/4135/biography","https://capitol.texas.gov/Members/MemberInfo.aspx?Chamber=H&Code=A4135&Leg=89","https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A4135","https://lrl.texas.gov/legeleaders/members/memberDisplay.cfm?memberID=5901","https://capitol.texas.gov/Committees/MembershipMbr.aspx?LegCode=A4135&LegSess=89R","https://wrm.capitol.texas.gov/fyiwebdocs/PDF/house/dist133/m1.pdf","https://wrm.capitol.texas.gov/fyiwebdocs/PDF/house/dist133/r6.pdf","https://appfiles.harrisvotes.com/harrisvotes/prd/Data/1122/cumulative.pdf#page=15","https://appfiles.harrisvotes.com/harrisvotes/prd/Data/1124/cumulative.pdf#page=12","https://capitol.texas.gov/reports/report.aspx?Code=A4135&ID=author&LegSess=892","https://capitol.texas.gov/reports/report.aspx?Code=A4135&ID=coauthor&LegSess=892","https://capitol.texas.gov/reports/report.aspx?Code=A4135&ID=sponsor&LegSess=892","https://capitol.texas.gov/reports/report.aspx?Code=A4135&ID=cosponsor&LegSess=892","https://capitol.texas.gov/reports/report.aspx?Code=A4135&ID=sponsor&LegSess=89R","https://capitol.texas.gov/reports/report.aspx?Code=A4135&ID=cosponsor&LegSess=89R","https://journals.house.texas.gov/HJRNL/892/HTML/89C2DAY10CFINAL.HTM","https://journals.house.texas.gov/HJRNL/892/PDF/89C2DAY11CFINAL.PDF#page=78","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=HB1","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=89R&Bill=SB827","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=HB265","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=HB3","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=SB2","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=89R&Bill=SJR1"].every((url,index)=>authority?.sources[index]?.url===url) &&
      JSON.stringify([authority?.career,authority?.education,authority?.committees,authority?.electionHistory,authority?.districtOverview,authority?.financeUrl]) === "[[\"The official Legislative Directory identifies his occupation as attorney.\",\"His House biography documents a 2017 appointment to the Texas Board of Criminal Justice for a six-year term, with finance oversight and responsibilities as a Windham School District trustee.\",\"The House biography records a 2020 appointment for three years to adjudicate USMCA trade disputes.\",\"Earlier community service included finance and long-range planning work with Spring Branch ISD.\",\"During the 88th Legislature, LRL lists his service on Appropriations, its Articles I, IV and V subcommittee, Elections, and the select study committee on sustainable property tax relief.\"],[\"University of Texas at Austin, 1988 (his House biography identifies finance studies).\",\"Southern Methodist University, law degree, 1992.\"],[\"89th Legislature — Appropriations\",\"89th Legislature — Appropriations, Subcommittee on Articles I, IV and V (vice chair)\",\"89th Legislature — Culture, Recreation and Tourism\"],[{\"year\":\"2022\",\"result\":\"Harris County's November 8 official general-election totals record 36,849 votes for DeAyala.\"},{\"year\":\"2023\",\"result\":\"First House District 133 term began January 10, according to the Legislative Reference Library.\"},{\"year\":\"2024\",\"result\":\"Harris County's November 5 official general-election totals list DeAyala alone in the District 133 race, receiving 54,283 votes.\"},{\"year\":\"2025–2027\",\"result\":\"The Legislative Reference Library records the 89th Legislature term from January 14, 2025 to January 12, 2027.\"}],\"House District 133 covers part of Harris County. The official PLANH2316 city report, based on the 2020 Census, identifies Bunker Hill Village, Hedwig Village and parts of Houston, Hunters Creek Village and Piney Point Village. These are census-based district figures, not a current address-level determination. Use the official map and address lookup for specific representation. The official member page and Legislative Directory both list the Capitol office telephone as (512) 463-0514, but report different room numbers. Confirm current office directions with the House member page before visiting.\",\"https://www.ethics.texas.gov/data-reports/campaign-finance/search/\"]";
  }
  if (slug === "alma-allen") {
    // Exact ordered source evidence and original substantive fields; future drift requires re-review.
    gates.C = gates.C && authority?.reviewedAt === review?.identityChecked &&
      authority?.sources.length === 25 &&
      ["https://house.texas.gov/members/2100","https://house.texas.gov/members/2100/biography","https://capitol.texas.gov/Members/MemberInfo.aspx?Chamber=H&Code=A2100&Leg=89","https://legdir.capitol.texas.gov/MemberInfo.aspx?Chamber=H&Code=A2100","https://lrl.texas.gov/legeLeaders/members/memberDisplay.cfm?memberID=5611","https://capitol.texas.gov/Committees/MembershipMbr.aspx?LegCode=A2100&LegSess=89R","https://wrm.capitol.texas.gov/fyiwebdocs/PDF/house/dist131/r6.pdf","https://appfiles.harrisvotes.com/harrisvotes/prd/Data/1122/cumulative.pdf#page=14","https://appfiles.harrisvotes.com/harrisvotes/prd/Data/1124/cumulative.pdf#page=11","https://capitol.texas.gov/reports/report.aspx?Code=A2100&ID=author&LegSess=89R","https://capitol.texas.gov/reports/report.aspx?Code=A2100&ID=coauthor&LegSess=892","https://capitol.texas.gov/reports/report.aspx?Code=A2100&ID=coauthor&LegSess=89R","https://capitol.texas.gov/reports/report.aspx?Code=A2100&ID=cosponsor&LegSess=89R","https://capitol.texas.gov/reports/report.aspx?Code=A2100&ID=cosponsor&LegSess=892","https://capitol.texas.gov/reports/report.aspx?Code=A2100&ID=sponsor&LegSess=89R","https://journals.house.texas.gov/hjrnl/89r/html/89RDAY80FINAL.HTM","https://journals.house.texas.gov/HJRNL/89R/HTML/89RDAY81FINAL.HTM","https://journals.house.texas.gov/hjrnl/892/pdf/89C2DAY11FINAL.PDF#page=5","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=HB2","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=HB22","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=HB3","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=HB5","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=892&Bill=SB2","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=89R&Bill=SB290","https://capitol.texas.gov/BillLookup/History.aspx?LegSess=89R&Bill=SB570"].every((url,index)=>authority?.sources[index]?.url===url) &&
      JSON.stringify([authority?.career,authority?.education,authority?.committees,authority?.electionHistory,authority?.districtOverview,authority?.financeUrl]) === "[[\"The Legislative Directory lists her occupation as educational consultant.\",\"Her House biography describes a career as a teacher, principal, and central administrator in Houston ISD; her farewell remarks confirm 39 years of district employment.\",\"She previously held elected office on the State Board of Education.\",\"After leaving the school district, she held adjunct teaching positions at Texas Southern University and Prairie View A&M University, according to her House biography.\",\"Her September 2025 statement confirmed a plan to complete the term; it did not record an immediate departure from the seat.\"],[\"Texas Southern University: bachelor's and master's degrees, according to the official House biography and Legislative Directory.\",\"University of Houston: doctoral-level education; the House biography identifies a doctorate in education, while the Legislative Directory labels the degree Ph.D.\"],[\"89th Legislature — Corrections\",\"89th Legislature — Public Education\",\"89th regular session — Conference Committee on SB 1506\"],[{\"year\":\"2004–2005\",\"result\":\"Official House biography records her November 2, 2004 election; LRL dates the start of her first District 131 term to January 11, 2005.\"},{\"year\":\"2022\",\"result\":\"Harris County's November 8 official general-election totals record 25,066 votes for Allen in District 131.\"},{\"year\":\"2024\",\"result\":\"Harris County's November 5 official general-election totals list Allen as the sole listed candidate in District 131, receiving 36,948 votes.\"},{\"year\":\"2025–2027\",\"result\":\"The Legislative Reference Library records the 89th Legislature term from January 14, 2025 to January 12, 2027.\"}],\"House District 131 covers part of Harris County. The official PLANH2316 city report, based on the 2020 Census, identifies portions of Houston, Missouri City, Pearland and Stafford, along with areas outside these cities. This is historical census-based district context, not an address-level determination. The current House and Legislative Directory both list Capitol office 4N.10, telephone (512) 463-0744, and district office 10101 Fondren Road, Suite 500, Houston, telephone (713) 776-0505. Confirm details with the official office before visiting.\",\"https://www.ethics.texas.gov/data-reports/campaign-finance/search/\"]";
  }
  if (!gates.C) reasons.push("C: official bill histories, timestamps, or member source traceability incomplete");

  const cleanBiography = authority?.biography?.trim() ?? "";
  gates.D = Boolean(review && cleanBiography === review.biography &&
    !/this authority profile consolidates|consult the linked official biography/i.test(cleanBiography));
  if (!gates.D) reasons.push("D: generic profile copy or independent editorial review remains");

  gates.E = Boolean(review && authority &&
    authority.sources.every((source) => source.url.startsWith("https://")) &&
    representative && !representative.status &&
    ((records.length >= 16 && records.every((row) => row.bill_id)) || speakerEvidence));
  if (!gates.E) reasons.push("E: canonical office/source and research record linkage incomplete");

  const otherBiographies = Object.entries(EDITORIAL_REVIEWS)
    .filter(([other]) => other !== slug).map(([, data]) => data.biography);
  gates.F = Boolean(review && cleanBiography.length >= 140 &&
    !otherBiographies.includes(cleanBiography) &&
    (new Set(records.map((row) => row.bill_identifier + ":" + row.sponsor_role)).size >= 16 || speakerEvidence));
  if (!gates.F) reasons.push("F: profile-specific factual distinctiveness unverified");

  const state: RepresentativeCertificationState = mismatch ? "VERIFICATION_FAILED" :
    Object.values(gates).every(Boolean) ? "AUTHORITY_READY" : "NOT_READY";
  return {
    state,
    gates,
    reasons,
    evaluatedAt: review?.identityChecked ?? pilot.capturedAt,
    evidenceCount: speakerEvidence ? speakerRecords.length : records.length,
    ...(review ? { officialSource: review.source, researchCapture: speakerEvidence ? review.identityChecked : pilot.capturedAt } : {}),
    temporaryDataOutage: Boolean(input.temporaryDataOutage),
  };
}
