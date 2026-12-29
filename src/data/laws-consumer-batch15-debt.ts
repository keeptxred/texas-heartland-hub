import type { CornerstoneGuide } from "@/data/cornerstone-guides";

export const CONSUMER_BATCH15_DEBT_GUIDES: Record<string, CornerstoneGuide> = {
  "texas-time-barred-debt-law": {
    slug: "texas-time-barred-debt-law",
    title: "Texas Time-Barred Debt Law: Statutes of Limitation and Debt Buyers",
    dek: "How Texas treats old consumer debt, including the applicable limitations period, the special debt-buyer rule in Finance Code Section 392.307, required notices, and why a payment does not revive a barred debt-buyer lawsuit.",
    updated: "2026-08-13",
    pillarLabel: "Texas Laws",
    pillarHref: "/laws",
    guideLabel: "Texas Law Guide",
    keyTakeaways: [
      "Texas does not use one limitations period for every kind of debt; the governing contract or instrument and the applicable limitations statute must be identified.",
      "Finance Code Section 392.307 prohibits a debt buyer from filing suit or initiating arbitration to collect consumer debt after the applicable limitations period in Section 16.004 of the Civil Practice and Remedies Code or Section 3.118 of the Business & Commerce Code has expired.",
      "For a debt buyer covered by Section 392.307, a payment, oral or written reaffirmation, or other activity does not revive the time-barred cause of action.",
      "A debt buyer collecting time-barred debt must provide the statutory disclosure in the initial written communication, with language that varies depending on credit-reporting status."
    ],
    intro: [
      "An old debt does not necessarily disappear, but the creditor's ability to sue can expire. Texas law makes that distinction especially important when a debt buyer is collecting charged-off consumer debt.",
      "Consumers should identify the type of debt, the last legally relevant dates, whether the collector is a debt buyer, and whether a lawsuit has already been filed before relying on a limitations defense."
    ],
    sections: [
      {
        heading: "Different debts can use different limitation statutes",
        paragraphs: [
          "Civil Practice and Remedies Code Section 16.004 governs several four-year causes of action, including actions for debt, while Business & Commerce Code Section 3.118 contains separate limitations rules for negotiable instruments. The exact obligation and accrual rules matter."
        ]
      },
      {
        heading: "Section 392.307 creates a special debt-buyer prohibition",
        paragraphs: [
          "A debt buyer may not directly or indirectly commence an action or initiate arbitration to collect consumer debt after the applicable limitations period referenced by Section 392.307 has expired."
        ]
      },
      {
        heading: "Payment does not revive the barred debt-buyer action",
        paragraphs: [
          "Section 392.307 expressly states that once the debt-buyer action is barred, payment, reaffirmation, or other activity on the debt does not revive the cause of action. That protection should not be generalized to every type of creditor or every nonconsumer obligation without checking the governing law."
        ]
      },
      {
        heading: "Time-barred collection letters require a warning",
        paragraphs: [
          "A debt buyer collecting a time-barred consumer debt must include a conspicuous statutory notice in the initial written communication. The required wording depends on whether the debt can still be reported and whether the debt buyer furnishes information to a consumer reporting agency."
        ]
      },
      {
        heading: "Identify the debt and the collector before dating the claim",
        paragraphs: [
          "Make a file containing the loan or account agreement, first missed payment, last statement, charge-off notice, assignment letters, any demand or acceleration notice and court papers. These dates describe different events; the date a buyer acquired an account is not automatically the date a legal claim accrued. Determine whether the collector purchased the debt, represents the original lender, or is acting for another owner. Section 392.307 applies to the defined debt-buyer context, not indiscriminately to every unpaid account."
        ]
      },
      {
        heading: "Four-year debt actions and certain six-year instrument claims are different",
        paragraphs: [
          "Civil Practice and Remedies Code 16.004(a)(3) establishes four years from accrual for debt actions it covers. Business and Commerce Code 3.118(a) sets a six-year period for enforcing many definite-time negotiable notes, measured from the due date or accelerated due date as applicable. Demand notes and other instruments have distinct provisions. A statement saying an account is four years old is therefore not enough to decide a defense. A lawyer can review accrual, the instrument and any other relevant limitations rules; real-property liens have separate rules."
        ]
      },
      {
        heading: "Compare the initial written notice with the credit-reporting situation",
        paragraphs: [
          "Texas Finance Code 392.307 directs debt buyers or collectors acting on their behalf to give a specific initial written warning for barred consumer claims. Section (e) distinguishes accounts that can still be reported, accounts a buyer does not report, and accounts whose reporting period has ended. Save the entire letter and envelope, and compare the warning against the statutory text rather than relying on a salesperson’s oral promise. A litigation limitation and a credit-reporting period are separate questions."
        ]
      },
      {
        heading: "Federal protections and a written verification request",
        paragraphs: [
          "CFPB Regulation F, 12 CFR 1006.26, prohibits covered debt collectors from filing or threatening legal proceedings on time-barred debt, with a bankruptcy proof-of-claim exception. Under the federal validation procedure, check the deadline in your notice and consider a written dispute or original-creditor information request within the validation period. A timely written dispute generally pauses collection of the disputed amount pending the required response. Keep copies and proof of delivery; this is not an automatic substitute for an answer in court."
        ]
      },
      {
        heading: "Worked example: an old letter versus an actual lawsuit",
        paragraphs: [
          "Suppose a letter arrives from a company claiming to have bought a credit account years earlier. Ask for the original creditor, itemized balance and account records before deciding whether the claimed amount is correct. If an independently verified court summons arrives, record the court and answer deadline, obtain the case documents, and seek legal help promptly. Do not assume an old account means a judge will dismiss a case automatically. The example does not establish the accrual date or predict a court outcome. For help with abusive or deceptive collection practices, consult the Texas Attorney General and CFPB resources. This is general information, not individualized legal advice."
        ]
      }
    ],
    faq: [
      {
        q: "Is every Texas consumer debt subject to a four-year statute of limitations?",
        a: "No. Many debt actions involve Section 16.004, but negotiable instruments and other obligations can use different statutes or accrual rules. The exact debt must be identified."
      },
      {
        q: "Can a debt buyer sue after the applicable limitation period expires?",
        a: "Section 392.307 prohibits a covered debt buyer from suing or initiating arbitration after the applicable limitations period referenced by that section has expired."
      },
      {
        q: "Does making a small payment restart a time-barred debt-buyer lawsuit in Texas?",
        a: "For debt buyers covered by Section 392.307, the statute expressly says payment or reaffirmation does not revive the barred cause of action."
      },
      {
        q: "Should I ignore a summons if the creditor says the account is old?",
        a: "No. Verify the case with the court, preserve the summons and deadline, and seek prompt legal help to raise any applicable defenses."
      },
      {
        q: "Does a credit-report entry establish a lawsuit deadline?",
        a: "No. The legal limitations period and credit-reporting period are separate. Identify the obligation, collector and legally relevant dates."
      }
    ],
    sources: [
      {
        label: "Texas Finance Code § 392.307",
        url: "https://statutes.capitol.texas.gov/?artSec=392.307&chapter=FI.392&code=FI&tab=1"
      },
      {
        label: "Texas Civil Practice and Remedies Code § 16.004",
        url: "https://statutes.capitol.texas.gov/?artSec=16.004&chapter=CP.16&code=CP&tab=1"
      },
      {
        label: "Texas Business & Commerce Code § 3.118",
        url: "https://statutes.capitol.texas.gov/?artSec=3.118&chapter=BC.3&code=BC&tab=1"
      },
      {
        label: "Texas Legislature, enrolled HB 996 (2019)",
        url: "https://capitol.texas.gov/tlodocs/86R/billtext/html/HB00996F.HTM"
      },
      {
        label: "CFPB Regulation F, time-barred debt",
        url: "https://www.consumerfinance.gov/rules-policy/regulations/1006/26/"
      },
      {
        label: "CFPB validation information and disputes",
        url: "https://www.consumerfinance.gov/ask-cfpb/what-information-does-a-debt-collector-have-to-give-me-about-the-debt-en-331/"
      },
      {
        label: "Texas Attorney General debt collection rights",
        url: "https://www.texasattorneygeneral.gov/consumer-protection/financial-and-insurance-scams/debt-collection-and-relief/your-debt-collection-rights"
      },
      {
        label: "CFPB handling old debt and court defense",
        url: "https://www.consumerfinance.gov/ask-cfpb/can-debt-collectors-collect-a-debt-thats-several-years-old-en-1423/"
      }
    ],
    related: [
      {
        label: "Texas debt collection law",
        href: "/guides/texas-debt-collection-law"
      },
      {
        label: "Debt validation and disputes",
        href: "/guides/debt-validation-dispute-law-texas"
      },
      {
        label: "Texas wage garnishment law",
        href: "/guides/texas-wage-garnishment-law"
      }
    ]
  },

  "texas-wage-garnishment-law": {
    slug: "texas-wage-garnishment-law",
    title: "Texas Wage Garnishment Law: Why Current Wages Are Usually Exempt",
    dek: "Texas protections for current wages from ordinary creditor garnishment, the child-support exception, federal collection exceptions, and why deposited money and secured debts require separate analysis.",
    updated: "2026-08-13",
    pillarLabel: "Texas Laws",
    pillarHref: "/laws",
    guideLabel: "Texas Law Guide",
    keyTakeaways: [
      "Texas Property Code Section 42.001 exempts current wages for personal services from seizure for ordinary creditor claims, outside the personal-property value cap.",
      "The Texas statute expressly excepts enforcement of court-ordered child support from the current-wage exemption.",
      "Federal law can independently authorize withholding or collection for obligations such as federal taxes and qualifying defaulted federal student loans, so the Texas creditor exemption is not absolute against federal collection powers.",
      "The exemption for current wages should not be assumed to protect every dollar after wages are paid and deposited into a bank account; bank-account collection and tracing of exempt benefits present different legal questions."
    ],
    intro: [
      "Texas is unusually protective of current wages against ordinary judgment creditors. That does not mean every form of income or every bank balance is untouchable.",
      "The source of the collection order matters. Consumer-credit judgments, child support, federal tax collection, federal student-loan collection, and secured-credit remedies operate under different legal frameworks."
    ],
    sections: [
      {
        heading: "Current wages are outside the ordinary personal-property cap",
        paragraphs: [
          "Property Code Section 42.001(b)(1) exempts current wages for personal services from seizure and does not include those wages in the $100,000 family or $50,000 single-adult aggregate personal-property limits."
        ]
      },
      {
        heading: "Child support is an express Texas exception",
        paragraphs: [
          "Section 42.001(b)(1) expressly excepts enforcement of court-ordered child support payments. Family Code withholding procedures govern that type of wage withholding rather than the ordinary consumer-credit judgment process."
        ]
      },
      {
        heading: "Federal collection powers can override the ordinary state rule",
        paragraphs: [
          "Federal tax and federal student-loan collection laws can authorize wage levies or administrative garnishment despite Texas's strong exemption for ordinary creditor claims. A person should identify who issued the withholding and under what authority before assuming it is invalid."
        ]
      },
      {
        heading: "Paid wages and bank accounts are a different issue",
        paragraphs: [
          "The Texas exemption is written for current wages. Once money is paid, bank-account garnishment and exemptions for specific benefit sources can involve additional statutes and federal protections, so the payroll rule should not be treated as a blanket bank-account exemption."
        ]
      },
      {
        heading: "Identify what has actually been withheld",
        paragraphs: [
          "Compare the pay stub and bank statement. A deduction by an employer under a withholding order, a bank-account freeze under a garnishment writ, a voluntary repayment authorization and repossession of collateral are different collection processes. Ask payroll or the bank for the order or notice number and issuing agency or court. Keep the document, the date received, the creditor identity and the amount deducted. Do not assume a notice from a collection company is itself a valid garnishment order."
        ]
      },
      {
        heading: "Ordinary judgment collection versus the Texas wage exemption",
        paragraphs: [
          "Property Code 42.001(b)(1) protects qualifying current wages, and Civil Practice and Remedies Code Chapter 63 separately addresses garnishment procedure, including discharge of a garnishee as to current wages. A creditor with a valid judgment can still seek lawful collection from nonexempt property; winning the lawsuit is not the same as authority to take current wages. The federal Consumer Credit Protection Act limits certain ordinary payroll garnishments, but a federal ceiling does not grant a creditor a power that Texas law otherwise bars."
        ]
      },
      {
        heading: "Support and federal obligations require separate notices",
        paragraphs: [
          "Texas child-support withholding follows the Family Code and applicable order, rather than the rules for ordinary unsecured collection. The Office of the Attorney General explains how an employer remits court-ordered withholding. IRS wage levies use a separate federal procedure, and part of earnings may be exempt depending on the governing calculation. Federal Student Aid describes administrative withholding authority for qualifying defaulted federal student loans; current activation, notice deadlines, status and hearing rights must be checked from the agency and actual account, not presumed from a private loan collection letter."
        ]
      },
      {
        heading: "Direct-deposited federal benefits and bank-account freezes",
        paragraphs: [
          "CFPB explains that banks receiving most garnishment orders must examine the prior two months of qualifying electronic federal benefit deposits and automatically protect a calculated amount, with important exceptions. A balance above the automatically protected amount or funds received by another method can require an exemption claim and evidence. A bank may freeze funds while the legal issue is resolved. Preserve statements identifying deposits, benefit award documents and the garnishment order, and seek prompt legal help instead of assuming all deposited wages or all benefits remain exempt."
        ]
      },
      {
        heading: "Example: a judgment, a paycheck, and a frozen account",
        paragraphs: [
          "Consider a worker receiving wages by direct deposit and a court judgment for a consumer bill. The wages due from the employer and money already in the bank present distinct legal questions. Ask which entity received a writ, whether the money includes a protected benefit, and what deadline the court set for contesting the action. If the actual source is a support order or federal levy, contact the issuing authority using a verified official number. Keep the paperwork and seek legal advice before agreeing to changes or missing deadlines. This guide gives general information only and is not legal advice."
        ]
      }
    ],
    faq: [
      {
        q: "Can a credit-card company garnish my paycheck in Texas after getting a judgment?",
        a: "Texas generally exempts current wages from ordinary creditor seizure. The creditor may have other lawful collection tools against nonexempt property."
      },
      {
        q: "Can wages be withheld for child support in Texas?",
        a: "Yes. Section 42.001 expressly excludes court-ordered child support enforcement from the ordinary current-wage exemption."
      },
      {
        q: "Does Texas wage protection stop an IRS levy or federal student-loan garnishment?",
        a: "Not necessarily. Federal law provides separate collection authority that can apply despite the ordinary Texas creditor exemption."
      },
      {
        q: "Can my bank freeze money even if a private creditor cannot take my current paycheck?",
        a: "Potentially. Deposited money is not automatically covered by the current-wage rule; the type of funds and court order must be examined."
      },
      {
        q: "Does a federal garnishment cap give every creditor a right to take Texas wages?",
        a: "No. A federal maximum limits withholding when otherwise authorized; it is not independent permission to garnish wages protected by state law."
      }
    ],
    sources: [
      {
        label: "Texas Property Code § 42.001",
        url: "https://statutes.capitol.texas.gov/?artSec=42.001&chapter=PR.42&code=PR&tab=1"
      },
      {
        label: "Texas Civil Practice and Remedies Code Chapter 63",
        url: "https://statutes.capitol.texas.gov/Docs/CP/htm/CP.63.htm"
      },
      {
        label: "Texas Family Code Chapter 158",
        url: "https://statutes.capitol.texas.gov/Docs/FA/htm/FA.158.htm"
      },
      {
        label: "Texas Attorney General wage withholding",
        url: "https://www.texasattorneygeneral.gov/child-support/paying-and-receiving-child-support/wage-withholding"
      },
      {
        label: "U.S. Department of Labor federal garnishment limits",
        url: "https://www.dol.gov/agencies/whd/fact-sheets/30-cppa"
      },
      {
        label: "IRS information about wage levies",
        url: "https://www.irs.gov/businesses/small-businesses-self-employed/information-about-wage-levies"
      },
      {
        label: "Federal Student Aid default and collection FAQs",
        url: "https://studentaid.gov/articles/default/"
      },
      {
        label: "CFPB federal benefit bank-account protection",
        url: "https://www.consumerfinance.gov/ask-cfpb/can-a-debt-collector-take-my-social-security-or-va-benefits-en-1157/"
      }
    ],
    related: [
      {
        label: "Texas judgment exemptions",
        href: "/guides/texas-judgment-exempt-property-law"
      },
      {
        label: "Texas time-barred debt",
        href: "/guides/texas-time-barred-debt-law"
      },
      {
        label: "Texas debt collection law",
        href: "/guides/texas-debt-collection-law"
      }
    ]
  },
};
