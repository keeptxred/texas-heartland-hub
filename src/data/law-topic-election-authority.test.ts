import { describe, expect, it } from "vitest";
import { ELECTION_LAW_TOPIC } from "@/data/law-topic-election-authority";

describe("2025–26 Texas election equipment and pollbook safeguards", () => {
  const topic = ELECTION_LAW_TOPIC;

  it("protects the statutory 48th-DAY public voting-system test deadline", () => {
    const text = [...topic.framework, ...topic.keyRules].join(" ");
    expect(text).toContain("Section 129.023(b)");
    expect(text).toContain("48th day before election day");
    expect(text).toContain("Section 129.023(b-3)");
    expect(text).toContain("within 24 hours");
    expect(text).toContain("Section 129.023(c-1)");
    expect(topic.questions.some(({ q, a }) =>
      q.includes("both due 48 hours") &&
      a.includes("48th DAY") &&
      a.includes("48 HOURS")
    )).toBe(true);
  });

  it("separates new pollbook testing 48 hours before voting begins", () => {
    const text = [...topic.framework, ...topic.keyRules].join(" ");
    expect(text).toContain("Section 129.0231");
    expect(text).toContain("48 hours before voting begins");
    expect(text).toContain("voter files");
    expect(text).toContain("ballot styles");
    expect(text).toContain("September 1, 2025");
  });

  it("provides sourced, separately navigable practical reference sections", () => {
    const sections = topic.referenceSections!;
    expect(sections).toHaveLength(12);
    expect(sections.every(section => section.sources.length >= 2 && section.paragraphs.length >= 2)).toBe(true);
    const text = JSON.stringify(sections);
    expect(text).toContain("April 21 (San Jacinto Day)");
    expect(text).toContain("15th day after Election Day");
    expect(text).toContain("61st day after Election Day");
    expect(text).toContain("2026-32");
    expect(text).toContain("§13.143");
  });

  it("preserves a reproducible official county reconciliation example and its limitations", () => {
    const section = topic.referenceSections!.find(s => s.heading.startsWith("How to read a Texas election reconciliation"))!;
    const example = section.workedExample!;
    expect(example.caption).toContain("November 10");
    const [voters, rejected, adjusted, counted, difference, percent] = example.rows.map(row => Number(row.value.replace(/[,%]/g, "")));
    expect([voters, rejected, counted]).toEqual([338433, 1996, 336301]);
    expect(adjusted).toBe(voters - rejected);
    expect(difference).toBe(voters - rejected - counted);
    expect(percent).toBe(Number((difference / adjusted * 100).toFixed(2)));
    expect(example.explanation).toContain("not a recount or an independent ballot audit");
    expect(section.sources.some(s => s.url.includes("fortbendcountytx.gov") && s.url.endsWith("Election-Reconciliation---Official-Totals_2.pdf"))).toBe(true);
    const text = section.paragraphs.join(" ");
    for (const marker of ["§127.131(f)", "§66.005", "§66.006", "within 30 days", "Form 12-3", "not an independent determination", "field P"]) {
      expect(text).toContain(marker);
    }
    expect(topic.questions.some(({ q, a }) => q.includes("number of voters differ") && a.includes("0.04%"))).toBe(true);
  });

  it("distinguishes record retention and access, and contest timing from recount deadlines", () => {
    const records = topic.referenceSections!.find(s => s.heading.startsWith("Inspecting records:"))!;
    const contest = topic.referenceSections!.find(s => s.heading.startsWith("Recount deadlines"))!;
    const recordsText = records.paragraphs.join(" ");
    for (const marker of ["Section 66.001", "at least 22 months", "52 USC §20701", "not mean all materials are immediately inspectable", "Example of a narrow records request"]) {
      expect(recordsText).toContain(marker);
    }
    const contestText = contest.paragraphs.join(" ");
    for (const marker of ["§232.008", "45-day", "15-day", "§221.005", "new canvass after a recount", "copy must be delivered to the Secretary of State"]) {
      expect(contestText).toContain(marker);
    }
    expect(contest.sources.some(s => s.url.endsWith("EL.232.htm"))).toBe(true);
  });

  it("distinguishes same-county moves, limited ballots, the multi-county exception and provisional follow-up", () => {
    const registration = topic.referenceSections!.find(s => s.heading.startsWith("Registration and"))!;
    const text = registration.paragraphs.join(" ");
    for (const marker of ["§63.0011", "Statement of Residence", "§§112.002, 112.004 and 112.006", "only at the main early-voting polling place", "§112.003", "§65.059", "without charge", "within 30 days", "§65.0581", "§65.060"]) {
      expect(text).toContain(marker);
    }
    expect(registration.sources.some(s => s.url.endsWith("election-advisory-no-2026-24"))).toBe(true);
    expect(registration.sources.some(s => s.url.endsWith("ELECTIONCODE.pdf#page=522"))).toBe(true);
    expect(topic.questions.some(({ q, a }) => q.includes("moved but my registration") && a.includes("not available on Election Day"))).toBe(true);
    expect(topic.questions.some(({ q, a }) => q.includes("provisional ballot counted") && a.includes("free access"))).toBe(true);
  });

  it("distinguishes the separate June 2022 assistance order from the August 2026 SB 1 appeal", () => {
    const assistance = topic.referenceSections!.find(s => s.heading.startsWith("Voting assistance"))!;
    const text = assistance.paragraphs.join(" ");
    for (const marker of ["June 6, 2022", "OCA Greater Houston", "prohibits enforcement of §§64.031 and 64.0321", "portion of §64.034", "not confined", "August 12, 2026", "25-50246", "largely on standing grounds", "August 17, 2026", "separate 2022 order"]) {
      expect(text).toContain(marker);
    }
    expect(assistance.sources.some(s => s.url.endsWith("/25-50246-CV0.pdf"))).toBe(true);
    expect(assistance.sources.some(s => s.url.endsWith("/bulletins/4255865"))).toBe(true);
  });

  it("covers all Chapter 82 mail voting grounds and the confidential program exception", () => {
    const section = topic.referenceSections!.find(s => s.heading.startsWith("Voting by mail:"));
    expect(section).toBeDefined();
    const text = section!.paragraphs.join(" ");
    for (const marker of ["65 or older on Election Day", "three weeks before or after Election Day", "§82.001", "outside the county", "§82.004", "§82.007", "§82.008", "Chapter 841 civil commitment", "§13.002(e)", "restriction on in-person voting"]) {
      expect(text).toContain(marker);
    }
    expect(section!.sources.some(s => s.url.endsWith("election-advisory-no-2026-01"))).toBe(true);
    expect(topic.questions.find(({ q }) => q === "Who can vote by mail in Texas?")?.a).toContain("§82.008");
    expect(topic.questions.find(({ q }) => q === "Can any Texas voter vote early in person?")?.a).toContain("confidential mail application remains valid");
  });

  it("distinguishes mailed originals, ordinary receipt deadlines, annual ABBMs and FPCA exceptions", () => {
    const section = topic.referenceSections!.find(s => s.heading.startsWith("Voting by mail:"))!;
    const text = section.paragraphs.join(" ");
    for (const marker of ["§84.007(c)", "preceding regular business day", "§84.007(b-1)", "fourth business day", "an emailed FPCA does not", "§86.0015", "age or disability", "§86.008", "carrier-envelope cure does not automatically cure"]) {
      expect(text).toContain(marker);
    }
    expect(section.sources.some(s => s.url.endsWith("/6-1f.pdf"))).toBe(true);
    expect(topic.questions.find(({ q }) => q.includes("emailing a Texas mail-ballot"))?.a).toContain("fourth business day");
  });

  it("uses the first calendar day for the absence rule and actual annual-application cutoff events", () => {
    const section = topic.referenceSections!.find(s => s.heading.startsWith("Voting by mail:"))!;
    const text = section.paragraphs.join(" ");
    expect(text).toContain("on or after the first day of early voting by personal appearance");
    expect(text).toContain("not just after the polls open");
    expect(text).toContain("the county clerk receiving the registrar’s notice of an out-of-county move");
    expect(text).toContain("A within-county address change or a name change does not cancel the annual application.");
    expect(text).toContain("an eligible January or February election");
    expect(text).toContain("last 60 days of the prior year");
    expect(text).toContain("no earlier than the 60th day before that election");
    expect(section.sources.some(s => s.url.endsWith("/EL.86.htm"))).toBe(true);
  });

  it("gives voters the accepted ID choices without treating the RID as universal", () => {
    const section = topic.referenceSections!.find(s => s.heading.startsWith("Voter ID:"))!;
    const text = section.paragraphs.join(" ");
    for (const marker of ["driver license", "election identification certificate", "personal identification card", "handgun license", "military identification card", "citizenship certificate", "passport book or card", "four years", "70 or older", "cannot reasonably obtain", "Reasonable Impediment Declaration", "current utility bill", "permanent disability exemption"]) {
      expect(text).toContain(marker);
    }
    expect(section.sources.some(s => s.url.endsWith("acceptable-forms-Identification.pdf"))).toBe(true);
    expect(topic.questions.find(({ q }) => q === "What photo ID can I use to vote in Texas?")?.a).toContain("cannot reasonably obtain");
  });

  it("applies the name-and-address condition to each ordinary supporting ID document", () => {
    const section = topic.referenceSections!.find(s => s.heading.startsWith("Voter ID:"))!;
    const paragraph = section.paragraphs.find(text => text.includes("Reasonable Impediment Declaration"))!;
    expect(paragraph).toContain("If you lack acceptable photo ID and cannot reasonably obtain it");
    expect(paragraph).toContain("current utility bill, bank statement, government check or paycheck must show your name and address");
    expect(paragraph).toContain("A certified domestic birth certificate or other court-admissible birth document that establishes your identity is a separate option");
    expect(section.sources.some(source => source.url.endsWith("EL.63.htm"))).toBe(true);
    expect(topic.updated).toBe("2026-09-06");
  });

  it("links the signed canvass and qualifies the dated recount addendum", () => {
    const section = topic.referenceSections!.find(s => s.heading.startsWith("Inspecting records:"))!;
    expect(section.sources.some(s => s.url.endsWith("governor-statement-of-canvass-nov-3-2026-general-elec.pdf"))).toBe(true);
    expect(section.sources.some(s => s.url.endsWith("county-by-county-canvass-report-nov-3-2026-general-elec.pdf"))).toBe(true);
    const text = section.paragraphs.join(" ");
    expect(text).toContain("December 4, 2026");
    expect(text).toContain("§§212.033 and 212.0331");
    expect(text).toContain("not a claim about whether the recount has since concluded");
  });

  it("corrects contest jurisdiction and supplies current post-election deadlines", () => {
    const text = JSON.stringify(topic);
    expect(text).toContain("joint legislative session");
    expect(text).toContain("governor for presidential elector contests");
    expect(text).toContain("December 12, 2026 local runoff voting period has ended");
    expect(text).toContain("December 18 is also the deadline");
    expect(text).toContain("sixth day following the election");
    expect(text).toContain("17 years and 10 months");
    expect(text).toContain("§208");
    expect(text).toContain("third business day");
    expect(text).not.toContain("An election contest is a judicial proceeding");
  });

  it("distinguishes published statewide audit evidence from a jurisdiction-wide ballot count", () => {
    const section = topic.referenceSections!.find(s => s.heading.includes("hand count audit"));
    expect(section?.sources.some(s => s.url.endsWith("/risk-limiting-audit-2026"))).toBe(true);
    const text = section?.paragraphs.join(" ") ?? "";
    expect(text).toContain("1,200");
    expect(text).toContain("254 counties");
    expect(text).toContain("10% risk limit");
    expect(text).toContain("below 1%");
    expect(text).toContain("not a conclusion that every race or ballot");
    expect(text).toContain("first business day after certification");
    expect(text).toContain("Section 129.003");
    expect(text).toContain("September 1, 2026");
    expect(text).toContain("Subsection (i) expressly permits");
    expect(text).toContain("paper record controls for recounts, election contests");
    expect(topic.questions.some(({ q, a }) => q.includes("risk-limiting audit establish") && a.includes("audited race"))).toBe(true);
  });

  it("links primary authorities and uses the publication-triggered proposition deadline", () => {
    const text = JSON.stringify(topic);
    expect(text).toContain("publishes the proposition language in the election order");
    expect(text).toContain("https://uscode.house.gov/us/usc/t52/s10508/");
    expect(text).toContain("https://tcss.legis.texas.gov/resources/EL/htm/EL.273.htm");
    expect(text).toContain("https://tcss.legis.texas.gov/resources/SDocs/ELECTIONCODE.pdf#page=34");
  });

  it("preserves 2026 network limits only for covered voting systems", () => {
    const text = [...topic.framework, ...topic.keyRules].join(" ");
    expect(text).toContain("Section 129.054");
    expect(text).toContain("September 1, 2026");
    expect(text).toContain("external or internal communications networks");
    expect(text).toContain("wireless");
    expect(topic.questions.some(({ q, a }) =>
      q.includes("connect to networks") &&
      a.includes("electronic pollbooks") &&
      a.includes("September 1, 2026")
    )).toBe(true);
    expect(topic.sources.some(({ url }) =>
      url === "https://tcss.legis.texas.gov/resources/EL/htm/EL.129.htm"
    )).toBe(true);
  });

  it("separates SB 2753 enactment from the Texas Register implementation trigger", () => {
    const text = topic.framework.join(" ");
    expect(text).toContain("on or after publication");
    expect(text).toContain("Texas Register");
    expect(topic.focusedUpdate?.date).toBe("2026-12-17");
    expect(topic.updated).toBe("2026-09-06");
    expect(text).toContain("August 1, 2027");
    expect(topic.sources.some(source => source.url.includes("SB02753F.HTM"))).toBe(true);
  });

  it("retains distinct 2026 election-day, early-voting, and mail-ballot deadlines", () => {
    const text = [...topic.framework, ...topic.keyRules].join(" ");
    expect(text).toContain("October 19 through October 30");
    expect(text).toContain("October 23, 2026");
    expect(text).toContain("November 3, 2026");
    expect(text).toContain("November 4");
    expect(topic.updated).toBe("2026-09-06");
  });

  it("uses a complete search description and a navigation label that covers mail-ballot procedures", () => {
    expect(topic.dek.length <= 157).toBe(true);
    expect(topic.dek.endsWith(".")).toBe(true);
    expect(topic.referenceSections?.find(s => s.heading.startsWith("Voting by mail:"))?.heading).toContain("corrections and cancellation");
  });

  it("explains the SB 2964 clerk notice duties separately from committee and board cure", () => {
    const mail = topic.referenceSections!.find(s => s.heading.startsWith("Voting by mail:"))!;
    const text = mail.paragraphs.join(" ");
    for (const marker of ["SB 2964", "§86.011", "second day after discovery", "before that delivery", "common or contract carrier", "§§87.0271 and 87.0411", "not every defect can be fixed online"]) {
      expect(text).toContain(marker);
    }
    expect(mail.sources.some(s => s.url.endsWith("SB02964F.HTM"))).toBe(true);
    expect(mail.sources.some(s => s.url.endsWith("overview-corrective-action.pdf"))).toBe(true);
    expect(topic.questions.find(({ q }) => q.includes("already-returned mail ballot after"))?.a).toContain("which has now ended");
    expect(topic.framework.join(" ")).toContain("historical November 9 deadline has passed");
  });

  it("gives the cancellation and provisional routes without promising a second regular ballot", () => {
    const mail = topic.referenceSections!.find(s => s.heading.startsWith("Voting by mail:"))!;
    for (const marker of ["§§84.032 and 84.035", "signed written cancellation", "surrender", "provisional voting", "does not reopen in-person voting"]) {
      expect(mail.paragraphs.join(" ")).toContain(marker);
    }
    expect(mail.sources.some(s => s.url.endsWith("primary-cancellation-mail-ballots.pdf"))).toBe(true);
    expect(mail.sources.some(s => s.url.endsWith("ELECTIONCODE.pdf#page=398"))).toBe(true);
    expect(topic.questions.find(({ q }) => q.includes("if I requested a Texas mail ballot"))?.a).toContain("provisional ballot");
  });

  it("uses accessible primary statute and current SOS resource links instead of legacy redirects", () => {
    const text = JSON.stringify(topic);
    for (const marker of ["ELECTIONCODE.pdf#page=34", "ELECTIONCODE.pdf#page=374", "ELECTIONCODE.pdf#page=391", "voter-access-assistance", "https://www.sos.texas.gov/contact", "https://www.sos.texas.gov/elections/conduct-an-election/recount"]) {
      expect(text).toContain(marker);
    }
    for (const marker of ["artSec=11.002", "votetexas.gov/voting-by-mail/corrective-action.html", "votetexas.gov/faq/early-voting", "votetexas.gov/voters-with-special-needs/index.html", "sos.state.tx.us/elections/laws/recounts.shtml", "sos.state.tx.us/elections/forms/index.shtml"]) {
      expect(text).not.toContain(marker);
    }
  });
});
