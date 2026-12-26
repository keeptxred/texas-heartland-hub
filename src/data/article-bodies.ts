export type ArticleSource = { label: string; url: string };
export type ArticleFAQ = { q: string; a: string };
export type ArticleSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: { headers: string[]; rows: string[][] };
  image?: { src: string; alt: string; caption?: string };
};

export type ArticleBody = {
  updated: string; // ISO date, e.g. "2026-06-15"
  editorNote?: string;
  intro: string[];
  sections: ArticleSection[];
  faq: ArticleFAQ[];
  sources: ArticleSource[];
  related: string[]; // article slugs
  cta?: { label: string; href: string };
  keyTakeaways?: string[];
};

export const ARTICLE_BODIES: Record<string, ArticleBody> = {
  "renting-vs-buying-in-texas": {
    updated: "2026-07-25",
    editorNote:
      "Evergreen decision guide. Calculator results depend on assumptions about rent growth, home appreciation, financing, transaction costs, taxes, insurance, and the time the household remains in the home.",
    keyTakeaways: [
      "Buying is not automatically better than renting; the right choice depends heavily on time horizon, cash reserves, mobility, and total monthly cost.",
      "Texas buyers must compare property taxes, insurance, HOA dues, utilities, and maintenance—not only rent against principal and interest.",
      "Transaction costs make short ownership periods especially uncertain.",
      "Run conservative, expected, and optimistic scenarios instead of relying on one forecast.",
    ],
    intro: [
      "Deciding whether to rent or buy in Texas is not a contest between “throwing money away” and “building equity.” Rent purchases flexibility and transfers many repair risks to a landlord. Buying can provide stability and long-term equity, but it also concentrates money in one property and makes the household responsible for taxes, insurance, maintenance, and the cost of selling.",
      "Start with the [Texas Rent vs. Buy Calculator](/texas-rent-vs-buy-calculator). The most useful result is not a universal winner; it is the point at which buying may pull ahead under assumptions you can defend.",
    ],
    sections: [
      {
        heading: "Compare complete monthly costs",
        paragraphs: [
          "The fair comparison is not rent versus principal and interest. A buyer’s recurring cost may include mortgage principal and interest, property taxes, homeowners insurance, mortgage insurance, HOA dues, utilities, maintenance, repairs, and special assessments. A renter may pay base rent, renters insurance, utilities, parking, amenity charges, pet fees, and predictable rent increases.",
          "Use the [Texas Mortgage Calculator](/texas-mortgage-calculator) to calculate the full payment. Then estimate ongoing ownership with the [Texas Homeownership Cost Calculator](/texas-homeownership-cost-calculator), [Texas Property Tax Calculator](/tax-calculator), and [Texas Home Insurance Calculator](/texas-home-insurance-calculator).",
        ],
      },
      {
        heading: "Time horizon can change the answer",
        paragraphs: [
          "Buying and selling create transaction costs. A buyer pays loan and closing expenses at purchase and may face brokerage, title, repair, concession, moving, and other costs when selling. In the early years of an amortizing mortgage, a larger share of the payment generally goes to interest than later in the term.",
          "That is why a household expecting a job transfer, military move, family change, or school change within a few years should model renting carefully. The Consumer Financial Protection Bureau warns that short ownership periods can be risky and expensive because those transaction costs have less time to be offset.",
        ],
      },
      {
        heading: "Equity is real, but appreciation is not guaranteed",
        paragraphs: [
          "Each principal payment increases ownership in the property, all else equal. Appreciation can add equity, while price declines can reduce it. Selling costs also reduce what an owner receives. A rent-versus-buy model should never assume that every Texas market appreciates at the same rate.",
          "Run at least three appreciation assumptions, including a flat or mildly declining case. Use the same discipline for rent growth, investment returns on cash not used for a down payment, maintenance, and selling costs.",
        ],
      },
      {
        heading: "The Texas address matters",
        paragraphs: [
          "Two similarly priced homes can have different property-tax bills, insurance premiums, utility providers, HOA dues, flood exposure, and special-district charges. A buyer should investigate the parcel and service territory, not rely on a metro-wide average.",
          "Renters should also read the full lease and fee schedule. A lower advertised rent can be offset by mandatory parking, trash, technology, pest, package, utility-administration, or amenity charges. Compare the amount that leaves the bank account each month.",
        ],
      },
      {
        heading: "When renting may be the stronger choice",
        bullets: [
          "You expect to move within a relatively short or uncertain period.",
          "Income is unstable or the emergency fund would be depleted by closing.",
          "The homes you would buy require a payment that crowds out retirement or other priorities.",
          "You want the landlord to carry major repair and market-value risk.",
          "You are new to a Texas city and want time to learn commutes, flood patterns, schools, and neighborhoods.",
        ],
      },
      {
        heading: "When buying may fit",
        bullets: [
          "You expect to stay long enough to absorb buying and eventual selling costs.",
          "Income, credit, reserves, and the complete monthly payment are stable.",
          "You want control over the property and accept responsibility for repairs.",
          "The address works for likely future needs, not only today’s situation.",
          "Conservative assumptions still leave room in the household budget.",
        ],
      },
      {
        heading: "A practical Texas rent-or-buy test",
        paragraphs: [
          "First, collect an actual lease quote and an actual home scenario in the same area. Second, calculate the full payment, cash to close, ownership costs, and likely selling costs. Third, test several time horizons. Fourth, place both options inside a monthly budget. Finally, decide how much flexibility and repair risk are worth to you.",
          "If the model declares buying the winner only under aggressive appreciation or unusually low maintenance, the result is fragile. A sound decision should survive ordinary surprises.",
        ],
      },
    ],
    faq: [
      {
        q: "Is it cheaper to rent or buy in Texas?",
        a: "It depends on the address, rent, home price, financing, taxes, insurance, maintenance, transaction costs, and how long you stay. Calculate both complete costs over multiple time horizons.",
      },
      {
        q: "How long should I stay in a Texas home for buying to make sense?",
        a: "There is no universal number. The break-even period changes with purchase and selling costs, appreciation, rent growth, mortgage terms, and maintenance.",
      },
      {
        q: "Does rent build equity?",
        a: "No ownership equity is created for the renter, but renting can preserve liquidity and flexibility. Those benefits should be valued rather than ignored.",
      },
      {
        q: "Should I buy immediately after moving to Texas?",
        a: "Not necessarily. Renting first can provide time to learn neighborhoods, commuting patterns, insurance risks, utility territories, and local tax structures.",
      },
    ],
    sources: [
      { label: "Consumer Financial Protection Bureau — Consider whether it is the right time to buy", url: "https://www.consumerfinance.gov/owning-a-home/prepare/consider-whether-its-the-right-time-for-you-to-buy/" },
      { label: "Consumer Financial Protection Bureau — Financial considerations of buying", url: "https://www.consumerfinance.gov/ask-cfpb/what-are-some-of-the-financial-considerations-of-buying-a-home-en-119/" },
      { label: "Consumer Financial Protection Bureau — Ready to buy a home?", url: "https://www.consumerfinance.gov/consumer-tools/mortgages/ready-to-buy-a-home/" },
    ],
    related: ["texas-mortgage-payment-guide", "salary-needed-to-buy-a-house-in-texas", "true-cost-of-owning-a-home-in-texas", "moving-to-texas-guide"],
    cta: { label: "Compare Renting and Buying in Texas", href: "/texas-rent-vs-buy-calculator" },
  },
  "texas-house-down-payment-guide": {
    updated: "2026-07-25",
    editorNote:
      "Evergreen educational guide. Loan eligibility, minimum investment, assistance, mortgage insurance, funding fees, rates, and underwriting depend on the program, lender, property, occupancy, and borrower.",
    keyTakeaways: [
      "Twenty percent is not a universal minimum down payment.",
      "A smaller down payment can preserve reserves but may increase the payment, mortgage insurance, or other program costs.",
      "Closing costs and emergency savings are separate from the down payment.",
      "Texas assistance programs have current eligibility, income, purchase-price, education, lender, and repayment rules that must be verified before relying on funds.",
    ],
    intro: [
      "The down payment needed for a Texas house depends on the mortgage program, borrower, property, price, appraisal, and source of funds. Twenty percent can reduce the loan balance and may avoid conventional private mortgage insurance, but it is not the entry price for every mortgage.",
      "Use the [Texas Down Payment Calculator](/texas-down-payment-calculator) to compare cash and payment scenarios. Then confirm actual eligibility and required funds with approved lenders before signing a contract.",
    ],
    sections: [
      {
        heading: "Down payment is only one part of cash to close",
        paragraphs: [
          "Cash to close can include the down payment, loan and settlement charges, prepaid interest, insurance, initial escrow deposits, and other costs, minus credits and deposits already applied. A household that saves exactly the down payment can still arrive short.",
          "Run the [Texas Closing Cost Calculator](/texas-closing-cost-calculator) alongside the down-payment estimate. Keep moving expenses, utility deposits, immediate repairs, and emergency savings outside the amount committed at closing.",
        ],
      },
      {
        heading: "Conventional mortgages",
        paragraphs: [
          "Conventional loans are not insured or guaranteed by FHA or VA. Required down payments and private mortgage insurance depend on the specific loan product, occupancy, property type, credit, loan size, and underwriting. Some qualified borrowers may find low-down-payment options, while other transactions require more.",
          "Do not assume the smallest permitted down payment is automatically best. Compare the interest rate, PMI, monthly payment, cash remaining, and time required to reach the equity level associated with cancellation rules.",
        ],
      },
      {
        heading: "FHA-insured mortgages",
        paragraphs: [
          "FHA-insured financing is commonly associated with a minimum required investment of 3.5 percent for qualifying borrowers under current program rules, while some credit profiles require a larger investment. FHA loans also include upfront and annual mortgage insurance governed by program rules.",
          "Eligibility is not created by the down payment alone. The property, appraisal, occupancy, borrower, lender, loan limits, and underwriting must qualify. Ask an FHA-approved lender for the current handbook rules that apply to the transaction.",
        ],
      },
      {
        heading: "VA-backed purchase loans",
        paragraphs: [
          "Eligible veterans, service members, and certain surviving spouses may be able to use a VA-backed purchase loan with no down payment when the sales price does not exceed appraised value and other requirements are met. VA and lender eligibility still apply.",
          "VA loans do not require monthly private mortgage insurance, but many borrowers pay a one-time funding fee unless exempt. A low-down-payment benefit does not remove closing costs, appraisal gaps, reserves, or the need for an affordable payment.",
        ],
      },
      {
        heading: "Texas down-payment assistance",
        paragraphs: [
          "The Texas Department of Housing and Community Affairs operates homebuyer programs through approved lenders. Current offerings may pair a mortgage with down-payment or closing-cost assistance and may require homebuyer education. Program structure, rates, income limits, purchase-price limits, geography, repayment, and availability can change.",
          "Use the [Texas Down Payment Assistance Calculator](/texas-down-payment-assistance-calculator) only as an illustration, then verify current programs through TDHCA and an approved lender. Assistance can be valuable, but compare the complete first mortgage, assistance terms, and long-run cost.",
        ],
      },
      {
        heading: "Choose a down payment without draining reserves",
        paragraphs: [
          "Model several amounts in the [Texas Home Affordability Calculator](/texas-home-affordability-calculator). For each, compare monthly payment, mortgage insurance, interest, closing cash, and funds remaining after closing.",
          "A larger down payment can lower the payment and risk, but a homeowner without reserves may rely on expensive debt when the HVAC, roof, vehicle, or job situation changes. The safer amount often balances lower borrowing with enough liquidity to own the home responsibly.",
        ],
      },
    ],
    faq: [
      {
        q: "Do you need 20 percent down to buy a house in Texas?",
        a: "No. Some mortgage programs permit qualified borrowers to put down less. The appropriate amount depends on eligibility, payment, mortgage insurance, closing costs, and reserves.",
      },
      {
        q: "Can down-payment assistance cover all cash to close?",
        a: "Do not assume it will. Programs have limits and rules, and buyers may still need earnest money, inspections, reserves, appraisal-gap funds, or other costs.",
      },
      {
        q: "Can gift funds be used for a down payment?",
        a: "Many programs allow certain documented gifts, but acceptable donors, documentation, borrower contribution, and transfer rules vary. Confirm them with the lender before moving money.",
      },
      {
        q: "Is a larger down payment always better?",
        a: "Not if it leaves the household unable to cover closing costs, repairs, or emergencies. Compare payment savings against the value of retained cash.",
      },
    ],
    sources: [
      { label: "Consumer Financial Protection Bureau — Your down payment decision", url: "https://www.consumerfinance.gov/owning-a-home/what-are-all-costs-buying-home/" },
      { label: "HUD — FHA revised down-payment requirements", url: "https://www.hud.gov/sites/documents/DOC_19737.PDF" },
      { label: "U.S. Department of Veterans Affairs — VA-backed purchase loan", url: "https://www.va.gov/housing-assistance/home-loans/loan-types/purchase-loan/" },
      { label: "Texas Department of Housing and Community Affairs — Homebuyer programs", url: "https://welcomehome.tdhca.texas.gov/programs" },
    ],
    related: ["texas-closing-costs-guide", "salary-needed-to-buy-a-house-in-texas", "texas-mortgage-payment-guide", "renting-vs-buying-in-texas"],
    cta: { label: "Compare Texas Down-Payment Options", href: "/texas-down-payment-calculator" },
  },
  "true-cost-of-owning-a-home-in-texas": {
    updated: "2026-07-25",
    editorNote:
      "Evergreen budgeting guide. Service life, repair cost, taxes, insurance, HOA dues, utilities, and special-district charges vary by property and should be verified during due diligence.",
    keyTakeaways: [
      "The mortgage payment is only the starting point of a Texas homeownership budget.",
      "Taxes, insurance, utilities, maintenance, repairs, HOA dues, and special-district charges must be modeled separately.",
      "HVAC, roofs, foundations, plumbing, pools, and drainage create irregular costs that a monthly average can hide.",
      "A maintenance reserve is cash-flow planning, not a prediction that every system will fail.",
    ],
    intro: [
      "The true cost of owning a home in Texas includes every dollar required to finance, protect, operate, maintain, and eventually repair the property. A listing price or lender payment cannot reveal the whole obligation.",
      "Begin with the [Texas Homeownership Cost Calculator](/texas-homeownership-cost-calculator). Then replace generic percentages with facts about the address, inspection, roof, HVAC, foundation, utilities, insurance, HOA, and taxing units.",
    ],
    sections: [
      {
        heading: "Start with fixed and predictable costs",
        paragraphs: [
          "Principal and interest are the loan core. Property taxes, insurance, HOA dues, and some utility base charges are recurring but can change. Mortgage insurance may apply depending on the program and equity. These items establish the minimum cost before maintenance.",
          "Estimate taxes with the [Texas Property Tax Calculator](/tax-calculator) using the expected purchase price and applicable exemptions. Estimate coverage with the [Texas Home Insurance Calculator](/texas-home-insurance-calculator), then obtain an address-specific quote before committing.",
        ],
      },
      {
        heading: "Texas HVAC and energy costs",
        paragraphs: [
          "Cooling is essential across much of Texas, and a system failure during extreme heat can require urgent service. Record equipment age, capacity, efficiency, condition, service history, and warranty status. Budget for filters, tune-ups, minor repairs, and eventual replacement.",
          "The utility impact depends on climate, insulation, ductwork, windows, shade, square footage, thermostat settings, and electric plan. Use the [Texas Utility Cost Calculator](/texas-utility-cost-calculator) with a high-summer scenario rather than an annual average alone.",
        ],
      },
      {
        heading: "Roofs, wind, hail, and insurance",
        paragraphs: [
          "Roof age and condition affect repair risk and may affect insurance pricing or eligibility. Ask the inspector to identify the roof covering, visible damage, flashing, drainage, penetrations, and remaining condition without treating a visual estimate as a warranty.",
          "Convert percentage wind or hail deductibles into dollars. A maintenance reserve and an insurance deductible reserve solve different problems: insurance does not cover ordinary wear, excluded causes, or every cosmetic issue.",
        ],
      },
      {
        heading: "Foundations, soil, drainage, and plumbing",
        paragraphs: [
          "Texas has varied soils and climates, and no single foundation rule fits every region. Look for drainage toward the structure, plumbing leaks, grading problems, sticking openings, repaired cracks, and prior engineering or foundation records. If concerns arise, obtain qualified independent evaluation.",
          "Foundation movement can also involve plumbing, masonry, flooring, drainage, and landscaping. Budget decisions should consider the full system rather than a single repair quote.",
        ],
      },
      {
        heading: "Pools, irrigation, lawns, and outdoor systems",
        paragraphs: [
          "A pool adds electricity, water, chemicals, cleaning, equipment service, insurance considerations, and eventual resurfacing or component replacement. Irrigation systems add water use, winterization or freeze risk in some regions, heads, valves, controllers, and leak exposure.",
          "Large lawns, mature trees, fences, gates, septic systems, wells, and outbuildings all convert space into maintenance. Price these features before treating them as free benefits.",
        ],
      },
      {
        heading: "HOAs, MUDs, PIDs, and special districts",
        paragraphs: [
          "HOA dues may fund common areas and services but can rise, and special assessments can create one-time bills. Review governing documents, budgets, reserves, insurance, meeting records, pending litigation, violations, and recent assessments.",
          "Municipal utility districts, public improvement districts, and other special districts can affect taxes or assessments. Pull the parcel record and identify every taxing unit. Do not assume the seller’s current bill represents the buyer’s future bill.",
        ],
      },
      {
        heading: "Build a reserve that works",
        paragraphs: [
          "List major systems, likely service windows, deductible exposure, and known projects. Convert the total into a monthly sinking-fund contribution, while keeping a separate emergency reserve for events that arrive early.",
          "Put mortgage, taxes, insurance, utilities, HOA dues, maintenance savings, and replacement funds into the [Texas Budget Planner](/texas-budget-planner). If the purchase works only by assuming no repairs, it does not yet fit the budget.",
        ],
      },
    ],
    faq: [
      {
        q: "How much should Texas homeowners budget for maintenance?",
        a: "There is no reliable statewide percentage for every property. Build the reserve from the home’s age, condition, systems, climate, inspection findings, deductibles, and planned work.",
      },
      {
        q: "Are property taxes included in the mortgage?",
        a: "They may be collected through escrow, but they remain a homeowner cost and can change. Without escrow, the owner pays taxing units directly.",
      },
      {
        q: "Does homeowners insurance cover HVAC or foundation repairs?",
        a: "Coverage depends on the policy and cause of loss. Ordinary wear, maintenance, and many forms of movement are commonly outside standard coverage; read the actual policy.",
      },
      {
        q: "Are HOA dues the only neighborhood charge?",
        a: "No. A property may also be affected by special taxing districts, public improvement assessments, utility districts, or other local charges.",
      },
    ],
    sources: [
      { label: "Consumer Financial Protection Bureau — Financial considerations of buying", url: "https://www.consumerfinance.gov/ask-cfpb/what-are-some-of-the-financial-considerations-of-buying-a-home-en-119/" },
      { label: "Texas Comptroller — Property tax assistance", url: "https://comptroller.texas.gov/taxes/property-tax/" },
      { label: "Texas Department of Insurance — Home insurance", url: "https://www.tdi.texas.gov/consumer/home-insurance.html" },
      { label: "U.S. Department of Energy — Energy Saver", url: "https://www.energy.gov/energysaver/energy-saver" },
    ],
    related: ["texas-mortgage-payment-guide", "texas-utility-costs-guide", "texas-homeowners-insurance-guide", "renting-vs-buying-in-texas"],
    cta: { label: "Estimate the Full Cost of Texas Homeownership", href: "/texas-homeownership-cost-calculator" },
  },
  "should-you-refinance-texas-mortgage": {
    updated: "2026-07-25",
    editorNote:
      "Evergreen consumer guide. Refinance availability, pricing, appraisal, closing costs, taxes, insurance, loan terms, and qualification vary. This article does not recommend a loan.",
    keyTakeaways: [
      "A lower rate or payment does not prove a refinance saves money.",
      "Break-even analysis should use real closing costs and monthly savings over the expected time the new loan will be kept.",
      "Restarting a long loan term can lower the payment while increasing total interest or delaying payoff.",
      "Cash-out refinancing converts equity into debt secured by the home and should be compared with home-equity alternatives.",
    ],
    intro: [
      "Refinancing replaces an existing mortgage with a new loan. It may reduce the interest rate, change the payment, shorten or extend the term, remove or change mortgage insurance, switch rate structures, or provide cash from equity. Every benefit has to be measured against closing costs and the new loan’s full timeline.",
      "Start with the [Texas Refinance Savings Calculator](/texas-refinance-savings-calculator), using an actual Loan Estimate when available rather than an advertised rate.",
    ],
    sections: [
      {
        heading: "Calculate the break-even point",
        paragraphs: [
          "A simple break-even estimate divides eligible upfront refinance costs by expected monthly savings. If costs are $6,000 and the comparable monthly savings are $200, the simple break-even is 30 months. That calculation is a starting point, not the complete answer.",
          "Separate true costs from escrow transfers and prepaids, compare principal reduction, and account for points, lender credits, mortgage insurance, tax effects, and the likelihood of selling or refinancing again. If you will not keep the loan beyond break-even, the refinance may not recover its costs.",
        ],
      },
      {
        heading: "Do not compare payments with different clocks",
        paragraphs: [
          "A homeowner with 22 years remaining who refinances into a new 30-year loan may receive a lower payment partly because repayment is stretched across eight additional years. The rate may improve while the payoff date moves backward.",
          "Compare the new loan at the same remaining term when possible, then compare alternative terms. Use the [Texas Mortgage Payoff Calculator](/texas-mortgage-payoff-calculator) to test whether applying the projected savings as extra principal preserves the payoff goal.",
        ],
      },
      {
        heading: "Refinance closing costs are still costs",
        paragraphs: [
          "Appraisal, origination, title, recording, credit, settlement, points, and other charges may apply. A “no-closing-cost” refinance generally means the costs are covered through a higher rate, lender credit, or increased loan balance—not that the services are free.",
          "Compare multiple Loan Estimates on the same day with the same loan amount, term, lock period, and points. Review the five-year cost and cash-to-close sections, and ask why fees differ.",
        ],
      },
      {
        heading: "Rate-and-term refinance",
        paragraphs: [
          "A rate-and-term refinance primarily changes rate, payment, term, or loan structure without taking substantial cash out. It may make sense when savings are durable, costs are reasonable, and the expected holding period exceeds break-even.",
          "Check whether the refinance affects mortgage insurance, escrow, prepayment terms, or protections associated with the old loan. Government-backed loans can have program-specific streamline options and rules; verify them with the responsible agency and qualified lenders.",
        ],
      },
      {
        heading: "Cash-out refinance",
        paragraphs: [
          "A cash-out refinance creates a larger first mortgage and gives the homeowner part of the difference. It can replace a favorable existing rate with a higher rate on the entire mortgage balance, not only the cash received.",
          "Compare it with a home-equity loan or HELOC using the [Texas Home Equity Calculator](/texas-home-equity-calculator). Consolidating unsecured debt into mortgage debt can lower the stated rate while placing the home at risk and extending repayment.",
        ],
      },
      {
        heading: "A refinance decision checklist",
        bullets: [
          "State the goal: lower lifetime cost, lower required payment, shorter term, different rate structure, or cash access.",
          "Record the current balance, rate, remaining term, payoff date, and mortgage insurance.",
          "Compare written offers using the same assumptions.",
          "Calculate break-even and total interest over the expected holding period.",
          "Stress-test a job change, move, rate adjustment, or property-value change.",
          "Keep enough reserves after closing and verify wiring instructions independently.",
        ],
      },
    ],
    faq: [
      {
        q: "How much lower should the rate be before refinancing?",
        a: "There is no universal threshold. The decision depends on balance, costs, term, monthly savings, mortgage insurance, and how long the new loan will be kept.",
      },
      {
        q: "What is a refinance break-even point?",
        a: "It is the time required for expected savings to recover refinance costs. A complete comparison also considers term changes, principal, mortgage insurance, and future plans.",
      },
      {
        q: "Is a no-closing-cost refinance free?",
        a: "No. The lender generally covers costs through a higher rate, lender credit, or larger loan balance, which can increase cost over time.",
      },
      {
        q: "Can refinancing delay mortgage payoff?",
        a: "Yes. Starting a new longer term can move the payoff date later even when the monthly payment falls.",
      },
    ],
    sources: [
      { label: "Consumer Financial Protection Bureau — Should I refinance?", url: "https://files.consumerfinance.gov/f/documents/cfpb_should_i_refinance_handout.pdf" },
      { label: "Consumer Financial Protection Bureau — Mortgage refinance key term", url: "https://www.consumerfinance.gov/consumer-tools/mortgages/answers/key-terms/" },
      { label: "Consumer Financial Protection Bureau — No-closing-cost refinancing", url: "https://www.consumerfinance.gov/ask-cfpb/is-there-such-a-thing-as-a-no-cost-or-no-closing-loan-or-refinancing-en-141/" },
      { label: "Consumer Financial Protection Bureau — Cash-out refinance report", url: "https://www.consumerfinance.gov/archive/newsroom/cfpb-report-finds-cash-out-mortgage-refinance-borrowers-improve-credit-scores/" },
    ],
    related: ["texas-mortgage-payment-guide", "texas-home-equity-heloc-guide", "true-cost-of-owning-a-home-in-texas"],
    cta: { label: "Calculate Texas Refinance Savings", href: "/texas-refinance-savings-calculator" },
  },
  "texas-home-equity-heloc-guide": {
    updated: "2026-07-25",
    editorNote:
      "Evergreen Texas consumer guide. Home-equity law, interpretations, disclosures, lender rules, rates, and tax treatment can change. Review current documents and obtain qualified legal, tax, or financial advice when needed.",
    keyTakeaways: [
      "Texas protects homesteads with state-specific constitutional conditions for home-equity borrowing.",
      "Total debt secured by a Texas homestead generally may not exceed 80 percent of fair market value at closing under Section 50(a)(6).",
      "A home-equity loan usually provides a lump sum; a HELOC provides a revolving line and commonly has a variable rate.",
      "Failure to repay can put the home at risk, so available equity is not the same as affordable debt.",
    ],
    intro: [
      "Home equity is the difference between a home’s current value and debts secured by it. Texas homeowners may be able to borrow against that equity through a home-equity loan or home-equity line of credit, but the Texas Constitution imposes protections and limits that differ from generic national summaries.",
      "Use the [Texas Home Equity Calculator](/texas-home-equity-calculator) to estimate equity and borrowing room. Treat the result as planning information; appraisal, liens, constitutional rules, underwriting, and lender policy determine the actual transaction.",
    ],
    sections: [
      {
        heading: "Home-equity loan versus HELOC",
        table: {
          headers: ["Feature", "Home-equity loan", "HELOC"],
          rows: [
            ["Funding", "Lump sum at closing", "Revolving draws up to the available line"],
            ["Rate", "Commonly fixed", "Commonly variable"],
            ["Payment", "Scheduled principal and interest", "May change with balance, rate, draw period, and repayment period"],
            ["Use", "Defined one-time need", "Staged or uncertain costs"],
            ["Core risk", "Home secures the debt", "Home secures the debt and variable payments may rise"],
          ],
        },
      },
      {
        heading: "Texas 80 percent homestead limit",
        paragraphs: [
          "Section 50(a)(6), Article XVI of the Texas Constitution generally limits the home-equity loan so that its principal, when added to other liens against the homestead, does not exceed 80 percent of fair market value at closing. This is a combined limit, not permission to borrow 80 percent in cash.",
          "If a home is valued at $400,000 and the existing mortgage balance is $250,000, 80 percent of value is $320,000. The simple theoretical room is $70,000 before lender restrictions, closing economics, valuation differences, and other liens. Use the calculator, then verify every figure.",
        ],
      },
      {
        heading: "Texas closing protections and limits",
        paragraphs: [
          "Texas home-equity transactions include constitutionally required notices and waiting periods. The Office of Consumer Credit Commissioner explains that the 12-day period begins after the application is filed and the required disclosure is received. Texas law also contains conditions concerning consent, location, appraisal, fees, copies of documents, rescission, and foreclosure.",
          "The Constitution generally limits certain fees and charges to 2 percent of the loan amount while excluding specified items such as a qualifying third-party appraisal, survey, title-insurance premium, and title examination report. Do not calculate compliance from a marketing quote; review the official disclosure and closing package.",
        ],
      },
      {
        heading: "One loan, timing, and refinance rules",
        paragraphs: [
          "Texas rules generally do not allow more than one home-equity loan against the same homestead at a time and restrict another home-equity closing before the first anniversary of the prior home-equity closing, subject to current law and exceptions. Refinancing an existing equity loan can also trigger specialized constitutional requirements.",
          "Because classification matters, tell the lender and title company about every lien and prior home-equity transaction. Do not assume a product labeled “second mortgage” falls outside Texas home-equity law.",
        ],
      },
      {
        heading: "How a HELOC can change over time",
        paragraphs: [
          "A HELOC generally has a draw period followed by a repayment period. The rate is commonly variable, so minimum payments can change. Payments may rise when the draw period ends, the rate increases, or principal amortization begins.",
          "The lender may limit additional advances under the contract and applicable law if value or financial circumstances change. Borrow only what the budget can repay under a higher-rate scenario, not the maximum line offered.",
        ],
      },
      {
        heading: "Responsible uses and dangerous assumptions",
        paragraphs: [
          "Home-equity borrowing may finance a planned repair, accessibility work, education, or another defined need, but purpose does not remove repayment risk. Using the home to pay unsecured debt can create a lower rate while converting debt into a lien that can threaten the homestead.",
          "Avoid treating appreciation as income or a HELOC as an emergency fund. Maintain cash reserves, compare unsecured alternatives, and calculate the full payment. Project longer-term equity with the [Texas Home Equity Growth Calculator](/texas-home-equity-growth-calculator).",
        ],
      },
      {
        heading: "What to compare before signing",
        bullets: [
          "Fixed versus variable rate and the index, margin, caps, and floors.",
          "Draw period, repayment period, minimum draws, annual fees, inactivity fees, and early-closure charges.",
          "Loan amount, combined liens, appraisal, and 80 percent constitutional calculation.",
          "Closing costs, excluded charges, lender credits, and whether costs are financed.",
          "Payment under current, higher-rate, and full-balance scenarios.",
          "Alternatives including savings, staged work, personal credit, a home-equity loan, HELOC, or cash-out refinance.",
        ],
      },
    ],
    faq: [
      {
        q: "How much equity can I borrow in Texas?",
        a: "Texas generally limits total debt secured by the homestead to 80 percent of fair market value for a Section 50(a)(6) loan. Existing liens, appraisal, underwriting, and lender policy reduce actual availability.",
      },
      {
        q: "Can I have two HELOCs on my Texas homestead?",
        a: "Texas generally permits only one home-equity loan secured by the homestead at a time. Confirm current rules and lien classification with qualified professionals.",
      },
      {
        q: "Is a HELOC rate fixed?",
        a: "HELOC rates are commonly variable, although some products may allow fixed-rate conversions. Read the index, margin, caps, and conversion terms.",
      },
      {
        q: "Can a Texas home-equity lender foreclose?",
        a: "Yes. The home secures the debt. Texas provides special protections and generally requires a court order, but failure to meet the loan terms can still put the home at risk.",
      },
    ],
    sources: [
      { label: "Texas Constitution, Article XVI, Section 50", url: "https://statutes.capitol.texas.gov/SOTWDocs/CN/pdf/CN.16.pdf" },
      { label: "Texas Office of Consumer Credit Commissioner — Home-equity disclosures", url: "https://occc.texas.gov/industry/regulated-lenders/bulletins/" },
      { label: "Consumer Financial Protection Bureau — What is a HELOC?", url: "https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-line-of-credit-heloc-en-107/" },
      { label: "Consumer Financial Protection Bureau — What is a home-equity loan?", url: "https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-loan-en-106/" },
      { label: "Consumer Financial Protection Bureau — HELOC booklet", url: "https://files.consumerfinance.gov/f/documents/cfpb_heloc-brochure.pdf" },
    ],
    related: ["should-you-refinance-texas-mortgage", "true-cost-of-owning-a-home-in-texas", "texas-mortgage-payment-guide"],
    cta: { label: "Estimate Your Texas Home Equity", href: "/texas-home-equity-calculator" },
  },
  "texas-mortgage-payment-guide": {
    updated: "2026-07-25",
    editorNote:
      "Evergreen consumer guide. Mortgage terms, tax estimates, insurance premiums, and loan pricing should be verified for the buyer’s property and loan.",
    keyTakeaways: [
      "A complete Texas house payment can include principal, interest, property taxes, homeowners insurance, mortgage insurance, and HOA dues.",
      "Property taxes and insurance can materially change affordability even when two homes have the same price.",
      "Escrow changes how taxes and insurance are collected; it does not make those costs disappear.",
      "Buyers should compare homes by total monthly ownership cost, not principal and interest alone.",
    ],
    intro: [
      "A Texas mortgage payment is rarely just principal and interest. The number that matters to a household budget is the complete monthly housing cost: loan payment, property taxes, homeowners insurance, any mortgage insurance, homeowners association dues, and a reserve for expenses the lender does not collect.",
      "That distinction matters in Texas because local property-tax rates and insurance exposure can vary sharply from one address to another. Start with the [Texas Mortgage Calculator](/tools/mortgage-calculator), then use this guide to understand every line in the result.",
    ],
    sections: [
      {
        heading: "What is included in a Texas mortgage payment?",
        paragraphs: [
          "Principal reduces the amount you owe. Interest is the lender’s charge for financing the purchase. On a fixed-rate mortgage, the combined principal-and-interest payment normally stays level, although the share going to principal grows over time.",
          "Taxes and insurance are different. They are commonly collected through an escrow account and can change each year. A payment that felt comfortable at closing can rise after the county updates the taxable value, a local taxing unit changes its rate, or the insurer renews the policy at a new premium.",
        ],
        bullets: [
          "Principal: repayment of the borrowed balance.",
          "Interest: the cost of borrowing at the note rate.",
          "Property taxes: charges from school districts, counties, cities, and special districts.",
          "Homeowners insurance: protection for the dwelling, belongings, liability, and covered loss of use.",
          "Mortgage insurance: often required when the down payment or equity is below a program threshold.",
          "HOA or special assessments: usually paid separately even when a lender includes them in affordability calculations.",
        ],
      },
      {
        heading: "Why the same-price Texas homes can have different payments",
        paragraphs: [
          "A home’s sales price does not reveal its full carrying cost. One address may sit inside a municipal utility district, a higher-rate school district, or an HOA. Another may have a newer roof, lower storm exposure, and a more favorable insurance quote. Those differences can outweigh a modest change in interest rate.",
          "Use the [Texas Property Tax Calculator](/tools/property-tax-calculator) with the expected purchase price rather than relying only on the seller’s old bill. Then estimate coverage with the [Texas Home Insurance Calculator](/tools/home-insurance-calculator). For an apples-to-apples comparison, run both addresses with the same down payment and loan assumptions.",
        ],
      },
      {
        heading: "Escrow accounts: convenient, but not a discount",
        paragraphs: [
          "With escrow, the servicer adds one-twelfth of projected annual taxes and insurance to each payment and pays the bills when due. Federal servicing rules generally require an annual escrow statement showing collections, disbursements, shortages, and surpluses.",
          "A shortage can increase the next year’s payment because the servicer may collect both the new projected amount and repayment of the prior shortfall. Review every escrow analysis, confirm that the homestead exemption is reflected where applicable, and contact the servicer promptly if a tax or insurance figure is wrong.",
        ],
      },
      {
        heading: "PMI, FHA mortgage insurance, and down-payment tradeoffs",
        paragraphs: [
          "Conventional private mortgage insurance and FHA mortgage insurance are not identical. Their pricing, cancellation rules, and duration depend on the loan program, down payment, credit profile, and origination date. A lower down payment can preserve cash but may create a larger monthly obligation.",
          "Compare scenarios instead of treating 20 percent down as an automatic rule. A buyer may be better served by retaining an emergency reserve, but that choice should be tested against mortgage insurance, interest, and total cash needs. The [Texas Home Affordability Calculator](/tools/home-affordability-calculator) helps model the tradeoff.",
        ],
      },
      {
        heading: "Build the payment your budget can actually carry",
        paragraphs: [
          "After calculating the lender-facing payment, add the owner-facing costs: maintenance, repairs, pest control, lawn care, utilities, and replacements for major systems. A newer home is not maintenance-free, and an older home should not be judged by the mortgage payment alone.",
          "Stress-test the budget with higher insurance and tax assumptions, one major repair, and a temporary income interruption. Then place the result inside the [Texas Budget Planner](/texas-budget-planner). The best purchase price is the one that leaves room for ordinary life after the keys are handed over.",
        ],
      },
    ],
    faq: [
      {
        q: "Does a Texas mortgage payment include property taxes?",
        a: "Often, but not always. If the loan has an escrow account, the servicer usually collects estimated taxes monthly. Without escrow, the homeowner pays taxing units directly.",
      },
      {
        q: "Why did my mortgage payment go up if I have a fixed rate?",
        a: "The principal-and-interest portion may be fixed while escrowed property taxes, insurance premiums, or a prior escrow shortage increase.",
      },
      {
        q: "Are HOA dues included in escrow?",
        a: "Usually no. A lender may count HOA dues when qualifying the borrower, but owners commonly pay the association separately.",
      },
      {
        q: "What is the best way to compare two Texas homes?",
        a: "Use the same financing assumptions and compare total monthly cost, including address-specific taxes, insurance, HOA dues, utilities, and a maintenance reserve.",
      },
    ],
    sources: [
      { label: "Consumer Financial Protection Bureau — Your mortgage payment", url: "https://www.consumerfinance.gov/ask-cfpb/what-is-included-in-a-mortgage-payment-en-194/" },
      { label: "Consumer Financial Protection Bureau — Escrow accounts", url: "https://www.consumerfinance.gov/ask-cfpb/what-is-an-escrow-or-impound-account-en-140/" },
      { label: "Texas Comptroller — Property tax assistance", url: "https://comptroller.texas.gov/taxes/property-tax/" },
      { label: "Texas Department of Insurance — Home insurance", url: "https://www.tdi.texas.gov/consumer/home-insurance.html" },
    ],
    related: ["texas-property-tax-guide", "homestead-exemption-explained", "texas-closing-costs-guide", "texas-homeowners-insurance-guide"],
    cta: { label: "Calculate Your Texas Mortgage Payment", href: "/tools/mortgage-calculator" },
  },
  "texas-closing-costs-guide": {
    updated: "2026-07-25",
    editorNote:
      "Evergreen consumer guide. Actual charges vary by lender, title company, property, loan product, tax calendar, and negotiated contract.",
    keyTakeaways: [
      "Cash to close includes the down payment plus closing costs, prepaid items, and initial escrow deposits, minus credits and deposits already paid.",
      "The Loan Estimate and Closing Disclosure are the best documents for comparing a specific mortgage’s costs.",
      "Prepaid taxes and insurance are not duplicate fees; they fund obligations due soon after closing.",
      "Texas buyers should keep a post-closing reserve rather than sending every available dollar to the settlement table.",
    ],
    intro: [
      "Texas buyers often save for a down payment and then discover a second number: cash to close. That total combines the down payment with lender charges, title and settlement services, prepaid interest, insurance, tax-related deposits, and other transaction costs.",
      "Use the [Texas Closing Cost Calculator](/tools/closing-cost-calculator) for an early estimate. Then replace assumptions with the lender’s Loan Estimate, the title company’s figures, and the final Closing Disclosure.",
    ],
    sections: [
      {
        heading: "Closing costs versus cash to close",
        paragraphs: [
          "Closing costs are the fees and prepaid amounts tied to originating and completing the transaction. Cash to close is the final amount the buyer must deliver after adding the down payment and subtracting earnest money, option money if credited, lender credits, seller credits, and other adjustments.",
          "A quote that says “low closing costs” may still require substantial cash because the down payment is separate. Conversely, a loan with lender credits may reduce the upfront total while carrying a higher interest rate. Compare the complete transaction, not one advertised fee.",
        ],
      },
      {
        heading: "The major categories on a Texas buyer’s estimate",
        table: {
          headers: ["Category", "Common examples", "What to verify"],
          rows: [
            ["Loan charges", "Origination, underwriting, points, appraisal, credit report", "Whether the fee changes with rate or loan option"],
            ["Title and settlement", "Title search, lender policy, escrow or settlement services", "Who selected the provider and whether the service is shoppable"],
            ["Government and recording", "County recording and other required charges", "Final figures from the settlement agent"],
            ["Prepaids", "Daily interest, first-year homeowners insurance", "Coverage date, premium, and closing date"],
            ["Initial escrow", "Tax and insurance reserves", "Number of months collected and cushion assumptions"],
            ["Other", "Survey, inspection, HOA transfer or resale documents", "Which party owes each charge under the contract"],
          ],
        },
      },
      {
        heading: "Why prepaid items can move the total",
        paragraphs: [
          "A closing late in the month generally creates fewer days of prepaid mortgage interest than a closing early in the month, but the first regular payment date also shifts. Insurance is often paid for the first policy term at or before closing. Escrow reserves give the servicer enough funds to pay future tax and insurance bills when they come due.",
          "Texas property-tax timing can make estimates look unfamiliar because taxes are assessed locally and bills are typically sent later in the year. Prorations between buyer and seller are contract and closing-date specific. Ask the settlement agent to explain the proration rather than assuming it is a fee.",
        ],
      },
      {
        heading: "Use the Loan Estimate and Closing Disclosure",
        paragraphs: [
          "For most covered mortgages, the lender provides a Loan Estimate after application and a Closing Disclosure before consummation. These forms separate loan costs, other costs, credits, and cash to close. The Consumer Financial Protection Bureau recommends comparing the documents and asking about changes.",
          "Focus on interest rate, annual percentage rate, points, lender credits, origination charges, services you can shop for, and the projected payment. A lower headline rate is not automatically cheaper if it requires expensive points that take many years to recover.",
        ],
      },
      {
        heading: "A safer Texas cash-to-close plan",
        paragraphs: [
          "Run a base estimate, then add a buffer for inspection findings, moving expenses, utility deposits, immediate repairs, and differences between early quotes and final figures. Do not wire funds using instructions received only by an unexpected email; verify wiring instructions through a trusted phone number because real-estate wire fraud is a known risk.",
          "After setting aside cash to close, keep an emergency reserve. Use the [Texas Moving Cost Calculator](/texas-moving-cost-calculator) and [Texas Budget Planner](/texas-budget-planner) to account for expenses that occur just before and after the transaction.",
        ],
      },
    ],
    faq: [
      {
        q: "How much are closing costs in Texas?",
        a: "There is no single statewide percentage. Costs depend on the loan, price, service providers, insurance, tax timing, credits, and contract. Use an estimate early and the Loan Estimate and Closing Disclosure for the specific transaction.",
      },
      {
        q: "Is the down payment included in closing costs?",
        a: "No. The down payment is separate, but it is included when calculating the total cash to close.",
      },
      {
        q: "Can a Texas seller pay buyer closing costs?",
        a: "A contract may provide seller credits, subject to negotiation and the loan program’s limits. Credits reduce cash due but do not necessarily reduce the price or loan balance.",
      },
      {
        q: "When should I receive the Closing Disclosure?",
        a: "For most covered mortgages, federal rules require the consumer to receive it at least three business days before consummation, with limited exceptions.",
      },
    ],
    sources: [
      { label: "Consumer Financial Protection Bureau — Loan Estimate explainer", url: "https://www.consumerfinance.gov/owning-a-home/loan-estimate/" },
      { label: "Consumer Financial Protection Bureau — Closing Disclosure explainer", url: "https://www.consumerfinance.gov/owning-a-home/closing-disclosure/" },
      { label: "Consumer Financial Protection Bureau — Mortgage closing checklist", url: "https://www.consumerfinance.gov/owning-a-home/close/mortgage-closing-checklist/" },
      { label: "Texas Department of Insurance — Title insurance", url: "https://www.tdi.texas.gov/title/index.html" },
    ],
    related: ["texas-mortgage-payment-guide", "texas-homeowners-insurance-guide", "moving-to-texas-guide"],
    cta: { label: "Estimate Texas Buyer Closing Costs", href: "/tools/closing-cost-calculator" },
  },
  "texas-utility-costs-guide": {
    updated: "2026-07-25",
    editorNote:
      "Evergreen budgeting guide. Utility availability, providers, rates, deposits, and municipal charges are address-specific and should be verified directly.",
    keyTakeaways: [
      "Texas utility costs depend on the exact address, home size, efficiency, weather, occupants, and provider territory.",
      "Electricity usually has the largest seasonal swing, especially during hot summers.",
      "A complete budget should include water, wastewater, gas, internet, trash, deposits, and optional pool or irrigation costs.",
      "The best estimate combines prior bills for the property with conservative assumptions in a calculator.",
    ],
    intro: [
      "A Texas utility budget is not one statewide average. A compact apartment in El Paso, an all-electric house near Dallas, and a coastal home with heavy air-conditioning demand can have very different monthly totals.",
      "Use the [Texas Utilities Cost Calculator](/tools/texas-utilities-calculator) to build a household estimate. Before signing a lease or buying a home, confirm which services are available at the exact address and ask for historical usage when possible.",
    ],
    sections: [
      {
        heading: "The six bills most households should include",
        bullets: [
          "Electricity: energy use, delivery charges, plan terms, and seasonal cooling demand.",
          "Water and wastewater: metered usage, base charges, sewer calculations, and drought-stage rates.",
          "Natural gas or propane: space heating, water heating, cooking, and fuel delivery where applicable.",
          "Internet: speed tier, equipment, installation, promotions, and post-promotion price.",
          "Trash and recycling: municipal bill, utility-district charge, HOA arrangement, or private hauler.",
          "Address-specific extras: pool pumps, irrigation, septic service, well equipment, or electric-vehicle charging.",
        ],
      },
      {
        heading: "Texas electricity markets are local",
        paragraphs: [
          "Many Texans in areas open to retail competition can choose among retail electric plans, while municipal utilities and electric cooperatives generally serve their own territories. The Public Utility Commission’s Power to Choose website is a state resource for residential plan shopping in eligible areas.",
          "Compare more than the advertised cents per kilowatt-hour. Review the Electricity Facts Label, contract term, early termination fee, renewable content, price structure, and whether credits or minimum-usage rules make the effective price change at different usage levels.",
        ],
      },
      {
        heading: "Estimate summer electricity without fooling yourself",
        paragraphs: [
          "Air-conditioning demand rises with temperature, square footage, insulation, window exposure, thermostat setting, equipment efficiency, and occupancy. A spring bill is a poor stand-in for August. Ask for a full year of usage, not only one convenient month.",
          "For a purchase, note the age and condition of the HVAC system during inspection. Compare kilowatt-hour usage rather than only dollar totals because the prior occupant’s rate plan may differ from the plan available to you.",
        ],
      },
      {
        heading: "Water, wastewater, and outdoor use",
        paragraphs: [
          "Water bills can include base service, volume tiers, wastewater, drainage, solid waste, and other local charges. Irrigation, pools, leaks, and summer landscaping can move the total quickly. Some wastewater charges are based on winter water use or another local formula.",
          "Confirm the provider and rate schedule, then ask whether the property is inside a city, municipal utility district, or another service area. For a house with a pool or large irrigated lot, run a separate higher-use scenario rather than blending those costs into a generic average.",
        ],
      },
      {
        heading: "Deposits, connection fees, and the first month",
        paragraphs: [
          "A move-in budget may need utility deposits, connection charges, equipment fees, and overlapping service at the old and new homes. Some providers waive or adjust deposits based on credit or payment history, but policies differ.",
          "Place these one-time costs in the [Texas Moving Cost Calculator](/texas-moving-cost-calculator), then move ongoing charges into the [Texas Budget Planner](/texas-budget-planner). If you are comparing cities, the [Texas Cost of Living Calculator](/texas-cost-of-living-calculator) provides the broader context beyond utilities.",
        ],
      },
    ],
    faq: [
      {
        q: "What is the average utility bill in Texas?",
        a: "A single average can be misleading. The useful estimate is address- and household-specific, with separate assumptions for electricity, water, gas, internet, trash, and optional loads.",
      },
      {
        q: "Can every Texan choose an electricity company?",
        a: "No. Choice depends on the service territory. Municipal utilities and cooperatives generally operate differently from areas open to retail electric competition.",
      },
      {
        q: "What should I ask before renting a Texas home?",
        a: "Ask which utilities the tenant pays, provider names, average monthly usage across a full year, deposit requirements, and whether water, trash, internet, or amenity charges are bundled.",
      },
      {
        q: "How can I lower a Texas summer electric bill?",
        a: "Start with HVAC maintenance, thermostat strategy, air sealing, shade, filter replacement, and an electric plan suited to actual usage. Avoid changes that compromise health or indoor safety.",
      },
    ],
    sources: [
      { label: "Public Utility Commission of Texas — Power to Choose", url: "https://www.powertochoose.org/" },
      { label: "Public Utility Commission of Texas — Consumer resources", url: "https://www.puc.texas.gov/consumer/" },
      { label: "Texas Commission on Environmental Quality — Water conservation", url: "https://www.tceq.texas.gov/drinkingwater/homeland_security/security_pdw/water-conservation" },
      { label: "U.S. Department of Energy — Energy Saver", url: "https://www.energy.gov/energysaver/energy-saver" },
    ],
    related: ["moving-to-texas-guide", "texas-grid-ercot-explained", "texas-energy-economy-overview"],
    cta: { label: "Estimate Your Texas Utility Costs", href: "/tools/texas-utilities-calculator" },
  },
  "texas-homeowners-insurance-guide": {
    updated: "2026-07-25",
    editorNote:
      "Evergreen insurance guide. Coverage, exclusions, deductibles, eligibility, and premiums vary by company and policy; consumers should read the policy and declarations page.",
    keyTakeaways: [
      "Texas home policies are not standardized across every company, so buyers must compare coverage as well as price.",
      "Wind and hail deductibles may be percentage-based, creating a larger out-of-pocket exposure than a flat deductible.",
      "Flood damage is generally not covered by a standard homeowners policy.",
      "The dwelling limit should reflect rebuilding cost, not simply market value or the mortgage balance.",
    ],
    intro: [
      "Homeowners insurance is one of the largest address-specific costs in a Texas housing budget. Roof age, construction, location, claim history, coverage limits, deductibles, and exposure to wind, hail, wildfire, or coastal weather can all affect price and availability.",
      "Run an initial scenario with the [Texas Home Insurance Calculator](/tools/home-insurance-calculator), but treat it as a planning figure. The real decision comes from comparable written quotes for the exact property.",
    ],
    sections: [
      {
        heading: "What a home policy commonly protects",
        paragraphs: [
          "A homeowners policy commonly includes dwelling coverage, other structures, personal property, additional living expenses after a covered loss, personal liability, and medical payments. The causes of loss covered—and the exclusions—depend on the policy form and endorsements.",
          "The declarations page summarizes major limits and deductibles, but it is not the entire contract. Read the exclusions and endorsements. Ask the agent to identify whether coverage is replacement cost or actual cash value for the roof, personal property, and other major components.",
        ],
      },
      {
        heading: "Texas deductibles can be the real surprise",
        paragraphs: [
          "A policy may have one deductible for many losses and separate deductibles for wind, hail, named storms, or hurricanes. Percentage deductibles are generally applied to the insured dwelling limit, not the repair invoice. On a high-value home, that can create a substantial out-of-pocket amount.",
          "Compare the deductible in dollars. A cheaper premium may simply transfer more risk to the homeowner. Keep enough liquid savings to cover the largest plausible deductible, and include that reserve when using the [Texas Home Affordability Calculator](/tools/home-affordability-calculator).",
        ],
      },
      {
        heading: "Flood, wind, and coastal coverage",
        paragraphs: [
          "Standard homeowners insurance generally does not cover flooding. A separate flood policy may be available through the National Flood Insurance Program or a private insurer. Lenders may require flood insurance for certain properties, but a property outside a mapped high-risk zone is not free from flood risk.",
          "Along parts of the Texas coast, homeowners may face limited wind coverage in the private market and may need to investigate the Texas Windstorm Insurance Association. Coverage arrangements are property-specific, so obtain insurance information before the option period or other important contract deadlines expire.",
        ],
      },
      {
        heading: "How to compare Texas home insurance quotes",
        bullets: [
          "Use the same dwelling, other-structures, personal-property, liability, and loss-of-use limits.",
          "Convert every percentage deductible to a dollar amount.",
          "Compare roof settlement terms, water coverage, replacement-cost endorsements, and exclusions.",
          "Confirm discounts and whether they depend on bundling, monitoring, roof age, or mitigation features.",
          "Check the company and agent through the Texas Department of Insurance.",
          "Ask what documentation is needed after a loss and whether matching or cosmetic damage is limited.",
        ],
      },
      {
        heading: "Put insurance inside the full housing budget",
        paragraphs: [
          "A lender’s early estimate may not match the premium quoted after underwriting the address. Obtain a realistic insurance quote before deciding what mortgage payment is affordable, especially for an older roof, coastal property, rural property, or home with prior losses.",
          "Enter the updated premium in the [Texas Mortgage Calculator](/tools/mortgage-calculator). Then compare taxes with the [Texas Property Tax Calculator](/tools/property-tax-calculator). A home that looks cheaper on price alone may be more expensive after both address-specific costs are included.",
        ],
      },
    ],
    faq: [
      {
        q: "Is homeowners insurance required by Texas law?",
        a: "Texas law does not generally require a homeowner to buy it, but a mortgage lender usually requires adequate property coverage while the loan is outstanding.",
      },
      {
        q: "Does Texas homeowners insurance cover flooding?",
        a: "Standard homeowners policies generally exclude flooding. Flood coverage is usually purchased separately through the National Flood Insurance Program or a private insurer.",
      },
      {
        q: "What does a 2 percent wind deductible mean?",
        a: "It commonly means the homeowner pays an amount equal to 2 percent of the dwelling coverage limit before covered wind damage is paid, subject to the policy’s terms.",
      },
      {
        q: "Should the dwelling limit equal the home’s market price?",
        a: "Not necessarily. Dwelling coverage is intended to reflect the cost to rebuild the insured structure, which can differ from market value, land value, or the mortgage balance.",
      },
    ],
    sources: [
      { label: "Texas Department of Insurance — Home insurance guide", url: "https://www.tdi.texas.gov/consumer/home-insurance.html" },
      { label: "Texas Department of Insurance — Help after a disaster", url: "https://www.tdi.texas.gov/consumer/storms.html" },
      { label: "Texas Windstorm Insurance Association", url: "https://www.twia.org/" },
      { label: "FEMA — National Flood Insurance Program", url: "https://www.floodsmart.gov/" },
    ],
    related: ["texas-mortgage-payment-guide", "texas-closing-costs-guide", "moving-to-houston-address-checklist"],
    cta: { label: "Estimate Texas Home Insurance", href: "/tools/home-insurance-calculator" },
  },
  "salary-needed-to-buy-a-house-in-texas": {
    updated: "2026-07-25",
    editorNote:
      "Evergreen affordability guide. Lender qualification is not a promise of household comfort; rates, taxes, insurance, debts, and underwriting standards vary.",
    keyTakeaways: [
      "There is no single salary required to buy a Texas home because the answer changes with price, down payment, debts, rate, taxes, insurance, and HOA dues.",
      "Debt-to-income ratio is a lender measure, not a complete household budget.",
      "Buyers should calculate both the maximum approval and a lower comfortable payment.",
      "Emergency savings, closing cash, utilities, maintenance, and future priorities belong in the decision.",
    ],
    intro: [
      "The salary needed to buy a house in Texas cannot be reduced to one statewide number. A buyer with little debt and a larger down payment may support the same home price on less income than a buyer with car loans, student debt, and a smaller cash reserve.",
      "The practical method is to work backward from the complete monthly cost. Use the [Texas Home Affordability Calculator](/tools/home-affordability-calculator), then test the result against a real household budget.",
    ],
    sections: [
      {
        heading: "Start with the all-in monthly housing cost",
        paragraphs: [
          "Calculate principal and interest, property taxes, homeowners insurance, mortgage insurance, and HOA dues. Then add maintenance and utilities for the household budget even if the lender does not place them in the mortgage payment.",
          "The [Texas Mortgage Calculator](/tools/mortgage-calculator) models the loan payment. Use the [Texas Property Tax Calculator](/tools/property-tax-calculator) and [Texas Home Insurance Calculator](/tools/home-insurance-calculator) to replace generic assumptions with Texas-specific estimates.",
        ],
      },
      {
        heading: "Understand debt-to-income without treating it as a target",
        paragraphs: [
          "Debt-to-income ratio compares monthly debt obligations with gross monthly income. Lenders may consider a housing ratio and a total ratio that includes obligations such as car loans, student loans, credit cards, and other recurring debts. Acceptable limits vary by loan program and underwriting.",
          "A household can qualify and still feel stretched because groceries, child care, health care, utilities, savings, and commuting are not fully represented in DTI. Treat approval as a ceiling set by underwriting, not proof that the payment fits your life.",
        ],
      },
      {
        heading: "A simple way to estimate the salary needed",
        paragraphs: [
          "First, choose a monthly housing payment that leaves room for savings and variable expenses. Second, add recurring monthly debts. Third, divide that combined amount by a conservative total debt ratio expressed as a decimal. Multiply the result by 12 to create a rough gross annual income target.",
          "For example, if a household selects a $2,400 housing payment and has $600 in other monthly debts, the combined obligation is $3,000. Dividing by 0.36 produces about $8,333 in gross monthly income, or about $100,000 annually. This is only an illustration; underwriting and comfort can point to different numbers.",
        ],
      },
      {
        heading: "Down payment changes more than the loan balance",
        paragraphs: [
          "A larger down payment reduces the amount borrowed and may reduce or remove mortgage insurance, but using all available cash can leave the buyer vulnerable to repairs or income shocks. A smaller down payment preserves liquidity but can increase payment and total interest.",
          "Model at least three scenarios. Keep the home price constant while changing the down payment, then compare monthly payment, cash to close, mortgage insurance, and remaining reserves. Use the [Texas Closing Cost Calculator](/tools/closing-cost-calculator) so transaction expenses are not mistaken for down payment.",
        ],
      },
      {
        heading: "Build a comfortable number, not only a qualifying number",
        paragraphs: [
          "Place the proposed housing payment into the [Texas Budget Planner](/texas-budget-planner). Add utilities, transportation, child care, food, health costs, giving, travel, retirement contributions, and irregular expenses. If the budget works only when every category is perfect, the price is too aggressive.",
          "Finally, stress-test taxes, insurance, and repairs. Compare the purchase with renting through the [Texas Rent vs. Buy Calculator](/texas-rent-vs-buy-calculator). Buying can build stability and equity, but flexibility and adequate reserves also have value.",
        ],
      },
    ],
    faq: [
      {
        q: "How much income do I need for a $300,000 house in Texas?",
        a: "It depends on the down payment, interest rate, taxes, insurance, mortgage insurance, HOA dues, and monthly debts. Calculate the all-in payment first, then test it with your debts and budget.",
      },
      {
        q: "Do lenders use gross or take-home income?",
        a: "Debt-to-income calculations generally use gross monthly income, while households should also evaluate the payment against take-home pay and real expenses.",
      },
      {
        q: "Does Texas having no individual state income tax make homes more affordable?",
        a: "It can affect take-home pay, but housing affordability also depends on property taxes, insurance, utilities, local costs, and the household’s federal taxes and deductions.",
      },
      {
        q: "Should I buy the maximum home a lender approves?",
        a: "Not automatically. A lender’s approval focuses on repayment standards; a comfortable price should also preserve emergency savings and room for the household’s other goals.",
      },
    ],
    sources: [
      { label: "Consumer Financial Protection Bureau — Decide how much to spend on a home", url: "https://www.consumerfinance.gov/owning-a-home/prepare/decide-how-much-you-want-to-spend/" },
      { label: "Consumer Financial Protection Bureau — Explore interest rates", url: "https://www.consumerfinance.gov/owning-a-home/explore-rates/" },
      { label: "U.S. Department of Housing and Urban Development — Buying a home", url: "https://www.hud.gov/helping-americans/buying-a-home" },
      { label: "Texas Comptroller — Property tax assistance", url: "https://comptroller.texas.gov/taxes/property-tax/" },
    ],
    related: ["texas-mortgage-payment-guide", "texas-closing-costs-guide", "why-texas-has-no-income-tax", "texas-property-tax-guide"],
    cta: { label: "Calculate How Much Texas Home You Can Afford", href: "/tools/home-affordability-calculator" },
  },
  "2026-07-11-unt-appoints-scholar-focused-on-race-and-neoliberalism-as-interim-provost": {
    updated: "2026-12-22",
    editorNote:
      "Restored at its original address from the surviving source record. Reviewed December 8, 2026, against the official university biography, leadership directory, dated academic-affairs communications and publisher’s book description. Clarified the biographical description of Bimper’s hometown and cited the original research. December 22 adds a narrower comparison of the provost’s own dated scheduling reports and their limits. A subsequent citation correction links the university-hosted curriculum vitae for publication titles, not the book’s findings.",
    keyTakeaways: [
      "Albert Bimper was selected to serve as the University of North Texas interim provost.",
      "The provost is UNT's chief academic officer and oversees the university's academic mission.",
      "Bimper's research has examined race, college athletics, identity, and neoliberalism.",
      "He previously held administrative posts at UNT and Colorado State University.",
    ],
    intro: [
      "The University of North Texas selected Albert Bimper to serve as interim provost, placing an experienced higher-education administrator in the university's top academic post.",
      "The appointment followed the planned transition of Michael McPherson, whom UNT President Harrison Keller [named senior adviser to the president on May 4, 2026](https://www.unt.edu/announcements/2026/provost-mcpherson-stepping-down-named-senior-advisor-to-the-president.html). UNT said at the time that more information about an interim appointment would follow a Board of Regents meeting.",
    ],
    sections: [
      {
        heading: "Who is Albert Bimper?",
        paragraphs: [
          "[Bimper's official UNT biography](https://president.unt.edu/people/albert-bimper.html) says he served as executive dean of the College of Liberal Arts and Social Sciences from 2023 to 2026, following leadership roles at Colorado State University. Those roles included interim director of the School of Education, interim presidential chief of staff, associate dean, assistant vice provost for academic affairs, and assistant vice president for student affairs.",
          "Bimper grew up in the Dallas–Fort Worth area and graduated from Bowie High School in Arlington. He played football at Colorado State and was part of the Indianapolis Colts organization that won the Super Bowl. He earned a doctorate in curriculum and instruction from the University of Texas at Austin, a master's degree from Purdue University, and a bachelor's degree from Colorado State.",
        ],
      },
      {
        heading: "His scholarship and the public debate",
        paragraphs: [
          "Bimper's [UNT-hosted curriculum vitae, page 9](https://class.unt.edu/images/class.unt.edu/files/albert_bimper_cv.pdf#page=9), lists his 2020 book Black Collegiate Athletes and the Neoliberal State: Dreaming from Bended Knee and journal articles on race, athletic identity, student-athlete education and academic performance. These publication titles identify fields of scholarship; they do not establish the findings of the book or policies adopted by UNT.",
          "Those subjects have become politically sensitive in Texas higher education. Describing the research accurately matters: an academic's field of study does not by itself establish what policies the university will adopt. The interim provost's decisions, budgets, and academic initiatives provide the more concrete basis on which to evaluate the appointment.",
        ],
      },
      {
        heading: "What the provost controls",
        paragraphs: [
          "The provost serves as the university's chief academic officer. The office coordinates colleges and academic programs, faculty affairs, student success, accreditation, and academic planning. That makes the position consequential for curriculum, hiring priorities, and the university's broader academic strategy.",
          "Because the appointment is interim, UNT can maintain continuity while determining its longer-term leadership plan. The [provost office’s role description](https://vpaa.unt.edu/about/meet-the-provost.html) identifies the academic units and support functions under this office. Students, faculty, and taxpayers can follow the provost office and Board of Regents agendas for specific decisions.",
        ],
      },
      {
        heading: "What has happened since the interim appointment?",
        paragraphs: [
          "[UNT's current executive leadership directory](https://president.unt.edu/presidents-executive-leadership.html) identifies Bimper as interim provost and vice president for academic affairs. His [November 3, 2026 communication](https://vpaa.unt.edu/about/communications/deans-named-college-of-education-college-of-science.html) announced new leadership for the Colleges of Education and Science; his [November 16 message](https://vpaa.unt.edu/about/communications/smart-scheduling-a-message-from-the-provost.html) addressed SMART Scheduling. Both are dated official records of administrative work, not evidence that an earlier research topic determines a university policy.",
          "To assess a public university's decisions, distinguish a leadership biography, a published administrative announcement and the actual adopted policy or approved expenditure. The [Education Desk source guide](/authors/education-desk) explains how to trace educational claims to responsible institutions and primary records. For the distinct role of elected local school trustees, consult [Texas school board powers](/news/texas-school-board-powers).",
        ],
      },
      {
        heading: "Reading the scheduling reports: what the numbers measure",
        paragraphs: [
          "In the [October 16, 2026 report](https://vpaa.unt.edu/about/communications/eight-weeks-lasting-possibilities.html), the provost described second-half fall-term enrollment: 66 additional sections and more than 1,100 additional students enrolled in those courses. In the November 16 SMART Scheduling message linked above, he described a different operation: building spring 2027 schedules for approximately 5,000 first-year students and placing them in more than 17,000 course seats. The enrollment change and seat assignments cover different terms and populations, so do not add the figures or treat the seat count as a count of unique students.",
          "The November message also acknowledged that about 500 sections were temporarily hidden from general registration to reserve capacity, which created difficulties for continuing students. It says remaining available places were subsequently made visible again and describes plans to adjust the fall 2027 process. This is the university’s account of its pilot, not independent verification that every affected student obtained a seat or that graduation rates improved. Compare later enrollment and completion records before evaluating outcomes.",
        ],
      },
    ],
    faq: [
      { q: "What does a university provost do?", a: "The provost is generally the chief academic officer, overseeing academic programs, faculty affairs, planning, and student-success work." },
      { q: "Is this a permanent appointment?", a: "No. Bimper was appointed interim provost while UNT manages its leadership transition." },
      { q: "Where did Bimper study?", a: "He earned degrees from Colorado State University, Purdue University, and the University of Texas at Austin." },
      { q: "Did UNT report 17,000 individual students in the SMART Scheduling pilot?", a: "No. The November 16, 2026 report describes more than 17,000 course seats assigned across approximately 5,000 first-year students for spring 2027. A seat is not a unique student or a measured graduation outcome." },
    ],
    sources: [
      { label: "UNT — Albert Bimper biography", url: "https://president.unt.edu/people/albert-bimper.html" },
      { label: "UNT-hosted Albert Bimper curriculum vitae — published works, page 9", url: "https://class.unt.edu/images/class.unt.edu/files/albert_bimper_cv.pdf" },
      { label: "UNT — Provost McPherson transition announcement", url: "https://www.unt.edu/announcements/2026/provost-mcpherson-stepping-down-named-senior-advisor-to-the-president.html" },
      { label: "UNT — President’s executive leadership", url: "https://president.unt.edu/presidents-executive-leadership.html" },
      { label: "UNT — November 3, 2026 deans announcement", url: "https://vpaa.unt.edu/about/communications/deans-named-college-of-education-college-of-science.html" },
      { label: "UNT — November 16, 2026 SMART Scheduling communication", url: "https://vpaa.unt.edu/about/communications/smart-scheduling-a-message-from-the-provost.html" },
      { label: "UNT — Provost office role description", url: "https://vpaa.unt.edu/about/meet-the-provost.html" },
      { label: "UNT — October 16, 2026 fall-term enrollment report", url: "https://vpaa.unt.edu/about/communications/eight-weeks-lasting-possibilities.html" },
      { label: "Texas Scorecard — Interim provost appointment coverage", url: "https://texasscorecard.com/state/unt-appoints-critical-race-theory-scholar-as-interim-provost/" },
    ],
    related: ["texas-education-laws-explained", "school-choice-esa-guide"],
  },
  "live-2026-07-07-texas-pitmasters-to-feature-in-new-food-network-competition-series-v3wglp": {
    updated: "2026-07-25",
    editorNote:
      "Restored at the article's original address using the surviving Keep TX Red record and program information from Food Network and Texas reporting.",
    keyTakeaways: [
      "Food Network's “Pitmasters” premieres July 13 at 9 p.m. Eastern and Pacific.",
      "Four competitors are tied to prominent Texas barbecue businesses.",
      "Nine teams compete in live-fire and barbecue challenges for a $50,000 prize.",
      "Episodes are scheduled to stream on HBO Max the following day.",
    ],
    intro: [
      "Texas barbecue will have a large presence on Food Network's new competition series “Pitmasters,” with four Lone Star State competitors among the nine teams.",
      "The program puts regional techniques, fire management, and the personalities behind American barbecue at the center of a national television competition.",
    ],
    sections: [
      {
        heading: "The Texas pitmasters in the competition",
        paragraphs: [
          "The Texas contingent includes Esaul Ramos and Grecia Ramos of 2M Smokehouse in San Antonio; live-fire cook Al Frugoni of Frugoni Open Fire Cooking in Boerne; and Ruben Santana, associated with Barbs-B-Q and Barb Barbecue in the Boerne area.",
          "Their inclusion reflects several strands of contemporary Texas barbecue: Central Texas-style smoke, South Texas and Mexican American influences, and open-fire cooking that reaches beyond the traditional offset smoker.",
        ],
      },
      {
        heading: "How the series works",
        paragraphs: [
          "Food Network describes “Pitmasters” as a competition built around barbecue and live-fire challenges. Nine teams face tests of technique and creativity, with $50,000 at stake.",
          "Andrew Zimmern hosts and judges alongside barbecue figures including Jess Pryles, Moe Cason, and Ernest Servantes. The premiere is scheduled for July 13 at 9 p.m. ET/PT, with streaming availability the next day.",
        ],
      },
      {
        heading: "Why it matters for Texas barbecue",
        paragraphs: [
          "Texas barbecue has become both a cultural calling card and a travel draw. National exposure can translate into longer lines and more visitors for featured restaurants, but it also gives viewers a closer look at the craft behind brisket, ribs, sausage, and live-fire cooking.",
          "The strongest Texas barbecue traditions are not frozen in time. They combine exacting fire control with family histories, regional ingredients, and new ideas. The four Texas competitors give the series several different versions of that story.",
        ],
      },
    ],
    faq: [
      { q: "When does “Pitmasters” premiere?", a: "Food Network lists the premiere for July 13 at 9 p.m. ET/PT." },
      { q: "How many teams compete?", a: "Nine teams compete for a $50,000 prize." },
      { q: "Can the show be streamed?", a: "Food Network says episodes will be available on HBO Max the day after their television premiere." },
    ],
    sources: [
      { label: "Food Network — Pitmasters", url: "https://www.foodnetwork.com/shows/pitmasters" },
      { label: "Chron — Texas competitors in Food Network's Pitmasters", url: "https://www.chron.com/food/article/food-network-pitmasters-texas-20398404.php" },
      { label: "San Antonio Report — San Antonio pitmasters join the competition", url: "https://sanantonioreport.org/san-antonio-pitmasters-food-network-competition/" },
    ],
    related: ["living-in-texas"],
  },
  "2026-07-06-rangers-texas-rangers-prospect-guide-the-next-stars-of-arlington": {
    updated: "2026-07-25",
    editorNote:
      "Restored at its exact original address. Prospect rankings and assignments change quickly; this guide reflects MLB Pipeline's 2026 list and club reporting.",
    keyTakeaways: [
      "Shortstop Sebastian Walcott remains the system's highest-upside prospect.",
      "Pitchers Caden Scarborough, AJ Russell, Jose Corniell, and Winston Santos headline the next tier.",
      "Texas has intriguing two-way and international talent deeper in the system.",
      "Development timelines can change because of health, performance, and roster needs.",
    ],
    intro: [
      "The Texas Rangers' farm system is built around one of baseball's most exciting young shortstops, but the next wave is broader than one name. A mix of power arms, recent draft selections, and young international hitters is working toward Arlington.",
      "This guide focuses on the prospects most likely to shape the Rangers' next roster cycle and the development questions that matter most.",
    ],
    sections: [
      {
        heading: "Sebastian Walcott remains the headline",
        paragraphs: [
          "Walcott, signed out of the Bahamas in 2023, has paired elite bat speed and power projection with the ability to handle demanding infield positions. He played a full Double-A season as a teenager, hitting .255 with a .355 on-base percentage, 13 home runs, and 32 stolen bases.",
          "His path was slowed by internal-brace surgery on his throwing elbow in February 2026. The recovery timetable matters, but it does not erase the rare combination of age, athleticism, and upper-level experience that made him MLB Pipeline's only Rangers prospect in the overall Top 100.",
        ],
      },
      {
        heading: "The arms behind him",
        paragraphs: [
          "Right-hander Caden Scarborough entered the season as MLB Pipeline's second-ranked Rangers prospect. AJ Russell, a 2025 second-round selection, brings another high-upside arm to the lower levels.",
          "Jose Corniell and Winston Santos are closer to the majors. Corniell opened 2026 with Triple-A Round Rock, while Santos was assigned to Double-A Frisco. David Davalillo, Leandro Lopez, Emiliano Teodo, and Gavin Collyer add different combinations of velocity, breaking stuff, and relief or rotation possibilities.",
        ],
      },
      {
        heading: "Position players to track",
        paragraphs: [
          "Josh Owens offers an unusual shortstop-and-pitcher profile. Yolfran Castillo and Elian Rosario represent younger international upside, while outfielder Dylan Dreiling and versatile infielder Cameron Cauley have reached the upper minors.",
          "The important distinction is proximity. Upper-level players can become injury replacements or trade pieces quickly; teenagers in rookie ball may carry more upside but require years of development. A healthy system needs both groups.",
        ],
      },
      {
        heading: "What could change the rankings",
        paragraphs: [
          "Prospect lists are snapshots, not guarantees. Health, command, swing decisions, defensive position, and performance against older competition can move a player rapidly. Trades and major-league graduations also reshape the list.",
          "For Rangers fans, the best checkpoints are Walcott's rehabilitation, the upper-minors pitchers' strike-throwing, and whether the 2025 draft class converts raw stuff into durable professional innings.",
        ],
      },
    ],
    faq: [
      { q: "Who is the Rangers' top prospect?", a: "MLB Pipeline ranks shortstop Sebastian Walcott first in the Texas system." },
      { q: "Which prospects are closest to the majors?", a: "Players assigned to Triple-A or Double-A, including Jose Corniell, Cameron Cauley, and Winston Santos, are generally closer, though performance and roster needs determine call-ups." },
      { q: "Are prospect rankings permanent?", a: "No. Rankings change with health, performance, new draft classes, trades, and major-league graduations." },
    ],
    sources: [
      { label: "MLB Pipeline — Rangers 2026 Top 30", url: "https://www.mlb.com/rangers/news/rangers-top-30-prospects-list-2026-preseason" },
      { label: "MLB — Rangers prospect assignments", url: "https://www.mlb.com/rangers/news/rangers-prospects-team-assignments-to-open-2026" },
      { label: "MLB — Rangers prospect statistics", url: "https://www.mlb.com/rangers/prospects/stats/top-prospects" },
    ],
    related: ["texas-sports"],
  },
  "live-2026-07-02-secretary-of-state-releases-july-3-texas-register-detailing-new-state--m0th5w": {
    updated: "2026-07-25",
    editorNote:
      "Restored at its original address from the surviving Keep TX Red record and the official July 3 Texas Register issue.",
    keyTakeaways: [
      "The Texas Register is the state's official journal for executive-branch rulemaking.",
      "The July 3 issue contains proposed and adopted rules, public notices, and other agency actions.",
      "Proposed rules include deadlines and instructions for public participation.",
      "The Secretary of State publishes the Register weekly.",
    ],
    intro: [
      "The Texas Secretary of State released the July 3 edition of the Texas Register, the weekly publication that records state-agency rulemaking and other official notices.",
      "The issue gives residents, businesses, local governments, and advocacy groups a central place to see proposed rules before they are adopted, review final rules, and find opportunities for public comment.",
    ],
    sections: [
      {
        heading: "What appears in the Texas Register",
        paragraphs: [
          "The Register is the official journal of Texas state-agency rulemaking. Editions can include proposed rules, adopted rules, emergency rules, withdrawals, reviews of existing rules, attorney general opinions, gubernatorial appointments, and notices from state agencies.",
          "A proposed rule typically identifies the legal authority for the proposal, explains its expected effects, and tells the public where and when comments may be submitted. An adopted-rule notice records the final text and its effective date.",
        ],
      },
      {
        heading: "Why the July 3 edition matters",
        paragraphs: [
          "Many important state policies do not arrive as stand-alone bills. The Legislature authorizes programs in statute, then agencies write the detailed rules that determine how those programs operate. Those details can affect professional licenses, health and safety standards, environmental permits, insurance, education, and public benefits.",
          "Reading the Register during the proposal stage gives affected Texans a chance to respond before a rule becomes final. Readers should confirm the comment deadline and submission method in the individual notice.",
        ],
      },
      {
        heading: "How to follow a rule",
        paragraphs: [
          "Start with the table of contents in the July 3 issue, then locate the agency and rule chapter. Record the Texas Register citation, agency contact, comment deadline, and any scheduled hearing.",
          "Later editions will show whether the proposal was adopted, changed, withdrawn, or allowed to lapse. The Secretary of State also maintains an archive of past issues and access to the Texas Administrative Code, where effective rules are compiled.",
        ],
      },
    ],
    faq: [
      { q: "What is the Texas Register?", a: "It is the official state publication for executive-branch rulemaking, notices, and related government actions." },
      { q: "Can the public comment on proposed rules?", a: "Yes. Proposed-rule notices provide the deadline and instructions for submitting comments; some also announce public hearings." },
      { q: "How often is it published?", a: "The Secretary of State publishes the Texas Register weekly." },
    ],
    sources: [
      { label: "Texas Secretary of State — July 3, 2026 Texas Register", url: "https://www.sos.state.tx.us/texreg/pdf/backview/0703/0703is.pdf" },
      { label: "Texas Secretary of State — Texas Register", url: "https://www.sos.texas.gov/rules-and-meetings" },
      { label: "Texas Administrative Code", url: "https://texreg.sos.state.tx.us/public/readtac$ext.ViewTAC" },
    ],
    related: ["texas-new-laws-2026", "legislative-updates"],
  },
  "live-2026-06-29-the-history-behind-the-texas-stock-tank-name-bxkvg7": {
    updated: "2026-07-25",
    editorNote:
      "Restored at its exact original address from the retained source record. This article independently summarizes the history and meaning of the term without reproducing the source publication.",
    keyTakeaways: [
      "A stock tank is a tank or artificial pond used to water livestock.",
      "In Texas, “tank” commonly describes an excavated or dammed ranch pond as well as a manufactured trough.",
      "The term reflects the water needs of cattle country and the practical purpose of the feature.",
      "Modern stock tanks may also support wildlife, fishing, fire protection, or backyard swimming.",
    ],
    intro: [
      "A newcomer may see a small pond in a Texas pasture. A rancher may call the same body of water a stock tank. The difference is not simply a bit of Lone Star slang: the name describes why many of those ponds were built.",
      "“Stock” means livestock, and a stock tank is a tank or artificial pond used to supply animals with water. In Texas ranch country, the label expanded naturally to include earthen ponds created by excavation or by damming runoff.",
    ],
    sections: [
      {
        heading: "From livestock water to landscape vocabulary",
        paragraphs: [
          "Reliable water has always limited where livestock can graze in a large, drought-prone state. Ranchers built watering points where streams were absent or seasonal. Some were metal, wood, or concrete vessels filled by wells and windmills. Others were excavated basins or small impoundments that captured rain.",
          "Because both served the same practical purpose—watering stock—the word “tank” could refer to either form. Dictionaries still define a stock tank broadly enough to include an artificial pond, and Texas agricultural publications have long used “stock tank” and “farm pond” side by side.",
        ],
      },
      {
        heading: "Why Texans say “tank” when others say “pond”",
        paragraphs: [
          "Regional vocabulary follows work and landscape. In ranching areas, a small body of water was often identified by its job rather than by a strict engineering category. Calling it a stock tank immediately told a landowner or ranch hand what it was for.",
          "The wording is especially useful because the feature may not be natural. A creek, spring, or pond can exist without human construction; many stock tanks were deliberately dug, bermed, or supplied to hold water where cattle needed it.",
        ],
      },
      {
        heading: "The term keeps evolving",
        paragraphs: [
          "Today, an earthen stock tank may water cattle, provide wildlife habitat, hold fish, or serve as an emergency water source. The galvanized stock tank has also moved from the feed store to urban backyards, where people convert it into a compact pool.",
          "Those newer uses can blur the meaning, but the ranching origin remains visible in the name. What sounds like a Texas nickname is really a concise piece of working-land history.",
        ],
      },
    ],
    faq: [
      { q: "Is a stock tank the same as a pond?", a: "It can be. In Texas usage, “stock tank” often means an artificial or improved pond used to provide water for livestock." },
      { q: "Are all stock tanks made of metal?", a: "No. The term can describe a manufactured trough or an earthen pond, depending on context." },
      { q: "Why is it called “stock”?", a: "“Stock” is short for livestock—the cattle, horses, sheep, or other animals the water source was built to serve." },
    ],
    sources: [
      { label: "Texas Monthly — Origins of the phrase “stock tank”", url: "https://www.texasmonthly.com/culture/origins-of-the-phrase-stock-tank/" },
      { label: "Merriam-Webster — Stock tank definition", url: "https://www.merriam-webster.com/dictionary/stock%20tank" },
      { label: "Texas Water Resources Institute — Texas Water archive", url: "https://twri.tamu.edu/media/3967/volume-8-january-february-1982.pdf" },
      { label: "Texas Parks and Wildlife — Wildlife management practices", url: "https://tpwd.texas.gov/publications/pwdpubs/media/pwd_bk_w7000_0790.pdf" },
    ],
    related: ["living-in-texas"],
  },
  "moving-to-houston-address-checklist": {
    updated: "2026-07-23",
    editorNote:
      "This is an original Keep TX Red relocation guide built from official public resources. Verify property-specific conditions, boundaries, rates, and insurance with the responsible agencies and licensed professionals before making a decision.",
    keyTakeaways: [
      "In the Houston region, evaluate the exact address rather than relying on the city name in a listing.",
      "Research flood exposure, drainage history, and insurance availability before signing a lease or purchase contract.",
      "Add every taxing unit, utility provider, school district, toll, and insurance quote to the monthly budget.",
      "Test the commute during the hours you will actually travel.",
    ],
    intro: [
      'Houston offers major employment centers, established neighborhoods, master-planned suburbs, and nearly every style of housing. That variety is useful, but it also makes a broad label such as "Houston area" too imprecise for a relocation decision. Two homes with similar prices can have different flood exposure, school assignments, tax bills, utility providers, insurance costs, and commute times.',
      "The best Houston search begins with a candidate street address. Use the checklist below before you compare finishes, incentives, or list price.",
    ],
    sections: [
      {
        heading: "1. Map the exact address",
        paragraphs: [
          "First confirm whether the property is inside Houston city limits, another municipality, or an unincorporated area. Then identify the county, school district, emergency-service districts, and any municipal utility district. A Houston mailing address does not answer those questions.",
          "The [Houston Planning Department's map tools](https://www.houstontx.gov/planning/) provide layers for city limits, districts, neighborhoods, transportation, public safety, and flood hazards. County appraisal records can identify the parcel and its taxing units. Save the results for each address you seriously consider.",
        ],
        bullets: [
          "City and county",
          "Independent school district and assigned campuses",
          "Municipal utility district or other special districts",
          "Water, sewer, electric, gas, and trash providers",
          "Nearest emergency services, hospitals, and evacuation routes",
        ],
      },
      {
        heading: "2. Complete flood and insurance research before price negotiations",
        paragraphs: [
          "A flood-zone label is only one part of the risk review. Use official maps, ask for the property's flood and drainage history, examine nearby bayous and detention areas, and request insurance quotes for the specific building. Renters should also ask how vehicles and ground-floor belongings are protected.",
          "The City of Houston maintains an official [Floodplain Management Office portal](https://floodplain.houstontx.gov/). Federal maps, local drainage projects, prior claims information that is legally available, elevation, and the property's construction details can all affect the decision. Homeowners coverage generally does not substitute for a separate flood policy.",
        ],
      },
      {
        heading: "3. Calculate the complete housing payment",
        paragraphs: [
          "Do not compare Houston-area homes using principal and interest alone. Add the county, city, school district, community college, hospital district, and any special-district taxes shown for the parcel. Newer developments may carry substantial district debt or assessments.",
          "Then add homeowners or renters insurance, any separate wind or flood coverage, homeowners association dues, utility estimates, tolls, and routine maintenance. Use our [Texas Property Tax Calculator](/tax-calculator) for a first estimate and read the [homestead exemption guide](/news/homestead-exemption-explained) before buying a primary residence.",
        ],
      },
      {
        heading: "4. Test the commute and utility territory",
        paragraphs: [
          "Houston's employment is spread among Downtown, the Texas Medical Center, the Energy Corridor, Uptown, Greenway Plaza, the Ship Channel, and suburban job centers. A short distance on a map can become a difficult peak-hour drive. Test a candidate route on the weekday and at the hours you expect to travel, including school drop-off or shift changes.",
          "Electric service also depends on the address. Many residents can choose a retail electricity plan through the state's [Power to Choose](https://www.powertochoose.org/) marketplace, while some municipal and cooperative territories work differently. Confirm the delivery utility and available provider options rather than assuming the arrangement.",
        ],
      },
      {
        heading: "5. Use a 30-day arrival plan",
        bullets: [
          "Start or transfer utilities and confirm deposit, connection, and trash-service requirements.",
          "Update your driver license and vehicle registration using the deadlines in the [interactive moving checklist](/moving-checklist).",
          "Register eligible students with the address-assigned district and campus.",
          "Update voter registration after a county move.",
          "If you bought a primary residence, calendar the homestead exemption filing and appraisal-review dates.",
        ],
      },
    ],
    faq: [
      {
        q: "Is a Houston mailing address always inside the City of Houston?",
        a: "No. Postal city names do not reliably establish municipal boundaries, counties, school districts, or service providers. Verify each item using the street address.",
      },
      {
        q: "Does being outside a mapped high-risk flood zone mean flood insurance is unnecessary?",
        a: "Not necessarily. Maps are one input, and flooding can occur outside higher-risk zones. Review the property history and drainage context, then obtain property-specific advice and quotes.",
      },
      {
        q: "Can I choose any electricity company?",
        a: "It depends on the service territory. Many Houston-area addresses participate in the competitive retail market, while municipal utilities and cooperatives may not. Check the address before selecting a plan.",
      },
    ],
    sources: [
      {
        label: "City of Houston relocation resources",
        url: "https://www.houstontx.gov/abouthouston/relocation.html",
      },
      {
        label: "Houston Planning Department maps and data",
        url: "https://www.houstontx.gov/planning/",
      },
      {
        label: "City of Houston Floodplain Management Office",
        url: "https://floodplain.houstontx.gov/",
      },
      {
        label: "Public Utility Commission of Texas - Power to Choose",
        url: "https://www.powertochoose.org/",
      },
    ],
    related: [
      "moving-to-texas-guide",
      "texas-property-tax-guide",
      "homestead-exemption-explained",
      "texas-grid-ercot-explained",
    ],
    cta: { label: "Explore the Houston city page", href: "/houston" },
  },
  "moving-to-dallas-fort-worth-guide": {
    updated: "2026-07-23",
    editorNote:
      "This is an original Keep TX Red relocation guide built from official public resources. Confirm current taxes, boundaries, transportation costs, and service providers for the exact address.",
    keyTakeaways: [
      "Treat Dallas-Fort Worth as one regional economy with many separate job centers and local governments.",
      "Choose the likely commute first, then compare homes within a realistic travel area.",
      "Price tolls, property taxes, insurance, utilities, and special districts alongside rent or mortgage.",
      "Verify the county, municipality, school district, and utility providers for every address.",
    ],
    intro: [
      "Dallas-Fort Worth is not a single-center metro where every commute points downtown. Employment is distributed across Dallas, Fort Worth, Arlington, Irving, Plano, Richardson, Frisco, the airport area, and other hubs. A house that looks centrally located on a regional map may be on the wrong side of the daily trip.",
      "North Central Texas continued growing rapidly in 2025, with the regional planning agency estimating nearly nine million residents at the start of 2026. Growth creates opportunity, but it can also change road demand, school enrollment, construction patterns, and infrastructure needs. Use current address-level information rather than an old reputation for a suburb.",
    ],
    sections: [
      {
        heading: "Choose the work corridor before the neighborhood",
        paragraphs: [
          "Identify the workplace you expect to visit most often and any second location used by another member of the household. Test routes during actual commute hours and note toll roads, construction, school traffic, and alternatives when a freeway is disrupted.",
          "If the job may change, compare access to several employment corridors instead of optimizing for one building. Proximity to a freeway entrance is not the same as a predictable commute; the direction and bottleneck matter.",
        ],
      },
      {
        heading: "Understand the local-government stack",
        paragraphs: [
          "The region crosses Dallas, Tarrant, Collin, Denton, and other counties, and contains dozens of municipalities and independent school districts. Each address can have a different combination of tax offices, local services, development rules, school assignments, and special districts.",
          "Pull the current parcel record from the county appraisal district. List every taxing unit and compare the prior tax bill with an estimate based on the expected purchase price. For a primary home, learn how the [Texas homestead exemption](/news/homestead-exemption-explained) applies after the purchase.",
        ],
      },
      {
        heading: "Add transportation to the monthly budget",
        paragraphs: [
          "DFW households may combine driving, toll roads, commuter rail, light rail, and bus service. The region's systems are operated by different agencies. DART serves Dallas and participating cities, Trinity Metro serves Fort Worth and Tarrant County communities, and DCTA serves Denton County. The Trinity Railway Express links downtown Dallas and Fort Worth.",
          "Check whether the home and workplace are both convenient to the same service, whether the schedule fits your hours, and how you will cover the first and last mile. For a driving commute, estimate tolls and parking over a full month rather than treating them as occasional costs.",
        ],
      },
      {
        heading: "Verify schools, utilities, and growth plans",
        paragraphs: [
          "A city name does not establish the school district or assigned campus. Use the exact address and confirm directly with the district, particularly near fast-growing attendance boundaries. Ask how new campuses, rezoning, or construction could affect the property.",
          "Confirm electric, water, sewer, gas, trash, and internet providers before signing. City water rates and deposits vary, and some developments are served by districts or providers that do not match the mailing address. Review planned roads and nearby development using municipal and regional planning documents.",
        ],
      },
      {
        heading: "A practical DFW comparison sheet",
        bullets: [
          "Weekday commute time, tolls, parking, and backup route",
          "County, city, school district, and every special taxing unit",
          "Estimated tax bill at the likely purchase price",
          "Insurance and utility quotes for the address",
          "Assigned schools and current boundary information",
          "Transit access, airport access, and expected construction",
        ],
      },
    ],
    faq: [
      {
        q: "Should Dallas and Fort Worth be considered separately?",
        a: "They are part of one connected economy, but they remain separate cities with distinct job centers, services, and commuting patterns. Compare the whole region, then make an address-level decision.",
      },
      {
        q: "Can I rely on mileage to estimate a DFW commute?",
        a: "No. Direction, time of day, toll-road access, construction, and bottlenecks can matter more than distance. Test the trip at the hours you expect to travel.",
      },
      {
        q: "Does every DFW address have rail access?",
        a: "No. Transit service and frequency vary widely by city and corridor. Verify both ends of the trip with the relevant transit agency.",
      },
    ],
    sources: [
      {
        label: "North Central Texas Council of Governments - regional population update",
        url: "https://www.nctcog.org/executive-director/public-affairs/press-releases/north-central-texas-nears-9-million-residents-as-region-adds-more-than-200-000-people-in-one-year",
      },
      {
        label: "NCTCOG public transportation services",
        url: "https://www.nctcog.org/trans/plan/lumo/transit-management-and-planning/general-public-information/existing-services",
      },
      {
        label: "DART transit services",
        url: "https://dart.org/guide/transit-and-use/transit-services",
      },
      {
        label: "City of Fort Worth water services",
        url: "https://www.fortworthtexas.gov/departments/water/services",
      },
    ],
    related: [
      "moving-to-texas-guide",
      "texas-property-tax-guide",
      "texas-school-finance-explained",
      "what-local-governments-control",
    ],
    cta: { label: "Explore the Dallas-Fort Worth city page", href: "/dallas-fort-worth" },
  },
  "moving-to-san-antonio-guide": {
    updated: "2026-07-23",
    editorNote:
      "This is an original Keep TX Red relocation guide built from official public resources. Verify boundaries, utility service, rates, and school assignments for a specific address.",
    keyTakeaways: [
      "San Antonio-area decisions change across Bexar, Comal, and Guadalupe counties and across city boundaries.",
      "Confirm whether CPS Energy and SAWS serve the address; the mailing city alone is not enough.",
      "Test travel around Loop 1604, I-10, I-35, and US 281 during the hours you expect to use them.",
      "Compare school boundaries, taxing units, water service, and special districts before choosing a home.",
    ],
    intro: [
      "San Antonio combines a large central city with established inner suburbs, military communities, and fast-growing corridors toward Boerne, New Braunfels, Schertz, and Cibolo. The region can offer more space than some other Texas metros, but a lower list price does not replace address-level research.",
      "Start with the likely job location, then identify the county, municipality, school district, utility territory, and full property-tax stack for each candidate address.",
    ],
    sections: [
      {
        heading: "Match the home to the daily travel pattern",
        paragraphs: [
          "Major destinations include Downtown, the South Texas Medical Center, Joint Base San Antonio locations, Port San Antonio, and employment corridors along I-10 and I-35. A household connected to more than one of these should test both trips.",
          "Loop 1604, I-10, I-35, and US 281 are useful organizing lines, but construction and peak demand can change travel times. Drive the route on a normal weekday and identify a backup before deciding that a community is close enough.",
        ],
      },
      {
        heading: "Confirm the county, city, and school district",
        paragraphs: [
          "The broader region crosses Bexar, Comal, and Guadalupe counties, with multiple cities and independent school districts. A San Antonio-area mailing label does not determine municipal services or school assignment.",
          "Use the county appraisal district to identify the parcel and taxing units, then verify the assigned campus directly with the school district. If buying, estimate taxes using the expected purchase price and review [homestead exemption filing guidance](/news/homestead-exemption-explained).",
        ],
      },
      {
        heading: "Know how public utilities work",
        paragraphs: [
          "The City of San Antonio owns CPS Energy and the San Antonio Water System. Those organizations provide important electric, gas, water, and wastewater service in their territories, with city oversight of rates. Addresses outside their service areas may use other utilities, cooperatives, or districts.",
          "Before signing, check the actual provider, connection process, deposits, current rates, water restrictions, and average use for a similar property. Large lots, irrigation, older air-conditioning equipment, and pool ownership can materially change a monthly estimate.",
        ],
      },
      {
        heading: "Review water, development, and special districts",
        paragraphs: [
          "Fast-growing edges of the metro may have newer infrastructure, active construction, or special districts that affect taxes and utility costs. Ask who owns and maintains the roads, drainage, water, sewer, and emergency-service infrastructure.",
          "Review current water rules with the serving utility and determine whether the property uses municipal service, a district, or a well. Do not assume that practices at one San Antonio-area address apply to another community.",
        ],
      },
      {
        heading: "Your San Antonio due-diligence list",
        bullets: [
          "Job-center commute at the real travel time",
          "County, municipality, school district, and assigned campus",
          "CPS Energy, SAWS, or alternative service providers",
          "All property-taxing units and special-district obligations",
          "Water rules, drainage context, insurance, and utility estimates",
          "Vehicle, voter, school, and homestead tasks after arrival",
        ],
      },
    ],
    faq: [
      {
        q: "Do all San Antonio-area homes use CPS Energy and SAWS?",
        a: "No. Service depends on the address and utility territory. Confirm electric, gas, water, and wastewater providers before signing.",
      },
      {
        q: "Is a San Antonio mailing address always in Bexar County?",
        a: "No. The wider market reaches neighboring counties, and postal labels do not establish county or city boundaries. Verify the parcel.",
      },
      {
        q: "What is the most important commute check?",
        a: "Test the actual home-to-work route on a typical weekday at the time you expect to travel, including any military gate, school, or construction delays relevant to the trip.",
      },
    ],
    sources: [
      {
        label: "City of San Antonio Public Utilities Division",
        url: "https://www.sa.gov/Directory/Departments/Finance/About/Divisions/Public-Utilities",
      },
      { label: "CPS Energy", url: "https://www.cpsenergy.com/" },
      { label: "San Antonio Water System", url: "https://www.saws.org/" },
      { label: "VIA Metropolitan Transit", url: "https://www.viainfo.net/" },
      { label: "Bexar Appraisal District", url: "https://www.bcad.org/" },
    ],
    related: [
      "moving-to-texas-guide",
      "texas-water-rights-explained",
      "texas-property-tax-guide",
      "texas-school-finance-explained",
    ],
    cta: { label: "Explore the San Antonio city page", href: "/san-antonio" },
  },
  "moving-to-austin-guide": {
    updated: "2026-07-23",
    editorNote:
      "This is an original Keep TX Red relocation guide built from official public resources. Verify current boundaries, taxes, utility service, school assignments, and transportation conditions for the exact address.",
    keyTakeaways: [
      "Compare Austin-area homes by total monthly cost, not rent or mortgage alone.",
      "Verify whether an address is inside Austin city limits and which county, school district, and utility territory serves it.",
      "Test the commute to the actual job corridor and include tolls, parking, and time in the budget.",
      "Confirm water and electric service before assuming a City of Austin account applies.",
    ],
    intro: [
      "The Austin market extends far beyond the central city into Travis, Williamson, and Hays counties. Round Rock, Cedar Park, Pflugerville, Georgetown, Buda, Kyle, and other communities connect to the same regional economy while operating under different local governments, tax structures, school districts, and utilities.",
      "That makes an address-level budget essential. A less expensive home farther from work can become more costly after property taxes, tolls, utilities, insurance, and hours spent commuting.",
    ],
    sections: [
      {
        heading: "Build the full monthly cost",
        paragraphs: [
          "For buyers, estimate the property-tax bill from the expected purchase price and all taxing units, not only the seller's prior bill. Add homeowners insurance, homeowners association dues, utility estimates, maintenance, tolls, and parking. For renters, include utility setup, recurring fees, parking, insurance, and commute costs.",
          "Use our [property-tax calculator](/tax-calculator) for an initial comparison and read the [homestead exemption guide](/news/homestead-exemption-explained) before purchasing a primary residence.",
        ],
      },
      {
        heading: "Locate the address within the region",
        paragraphs: [
          "Confirm the county, city limits, school district, and any special districts. Some addresses described as Austin may be outside the city limits or in an extraterritorial area, while nearby cities provide their own services and rules.",
          "Pull the parcel from the relevant appraisal district and verify school assignment directly with the district. Review planned roads, development, and nearby infrastructure with the responsible city and county.",
        ],
      },
      {
        heading: "Verify utilities instead of assuming",
        paragraphs: [
          "A City of Austin utility bill can combine electric, water, wastewater, solid waste, drainage, and street-service charges, depending on the account and location. That does not mean every Austin-area property receives the same bundle or uses the same providers.",
          "Ask for the serving electric utility, water and wastewater provider, trash provider, connection requirements, current rates, and prior usage where available. Austin Energy, electric cooperatives, municipal providers, retail electric arrangements in some territories, Austin Water, and other water systems may serve different parts of the region.",
        ],
      },
      {
        heading: "Test the job corridor and transportation choices",
        paragraphs: [
          "Employment destinations include Downtown and the Capitol area, the University of Texas, North Austin technology corridors, Round Rock, and growing southern and eastern areas. Test the exact route at the time you expect to travel rather than relying on a weekend map estimate.",
          "Include tolls, parking, transit frequency, and a backup route. CapMetro operates regional bus and rail services, but usefulness depends on both ends of a specific trip. A nearby stop is valuable only if its route and schedule fit the household.",
        ],
      },
      {
        heading: "Complete the move in the right order",
        bullets: [
          "Confirm all utility providers before the move-in date.",
          "Use the [interactive moving checklist](/moving-checklist) for license, vehicle, voter, and school tasks.",
          "Record the county appraisal district and all taxing units.",
          "If buying a primary home, prepare the homestead exemption filing.",
          "Recheck school boundaries and transportation plans before enrollment.",
        ],
      },
    ],
    faq: [
      {
        q: "Is every Austin mailing address inside Austin city limits?",
        a: "No. Mailing addresses and real-estate descriptions can cover properties outside the city. Verify the municipal boundary, county, and service providers by address.",
      },
      {
        q: "Will every Austin-area resident receive one City of Austin utility bill?",
        a: "No. The billing arrangement and providers depend on the service territory. Confirm electricity, water, wastewater, trash, and other services separately.",
      },
      {
        q: "Which Austin-area county is best?",
        a: "There is no universal answer. Travis, Williamson, and Hays County addresses can differ in commute, taxes, services, schools, and housing. Compare those factors for the household's needs.",
      },
    ],
    sources: [
      {
        label: "City of Austin utility billing",
        url: "https://www.austintexas.gov/services/pay-utility-bill",
      },
      {
        label: "Austin Water customer service",
        url: "https://www.austintexas.gov/water/divisions/customer-service",
      },
      {
        label: "Austin Transportation and Public Works",
        url: "https://www.austintexas.gov/transportation-public-works",
      },
      { label: "CapMetro", url: "https://www.capmetro.org/" },
    ],
    related: [
      "moving-to-texas-guide",
      "texas-property-tax-guide",
      "texas-water-rights-explained",
      "texas-grid-ercot-explained",
    ],
    cta: { label: "Explore the Austin city page", href: "/austin" },
  },
  "moving-to-el-paso-guide": {
    updated: "2026-07-23",
    editorNote:
      "This is an original Keep TX Red relocation guide built from official public resources. Verify current vehicle, utility, tax, school, and installation-access requirements before acting.",
    keyTakeaways: [
      "Choose among west, central, northeast, east, and lower-valley areas based on the real daily commute.",
      "Vehicles registered in El Paso County remain subject to emissions requirements; check the current process before registration.",
      "Budget for desert cooling, water use, insurance, taxes, and the serving utilities at the exact address.",
      "Military households should verify Fort Bliss access and travel time from the chosen neighborhood.",
    ],
    intro: [
      "El Paso is geographically and economically distinct from the larger Texas metros. Fort Bliss, international trade, logistics, health care, government, and cross-border family ties shape the region. Its mountain geography and long east-west travel corridors also make neighborhood choice especially practical: the right side of the city can simplify daily life.",
      "Use the exact address to compare commute, county and city services, school boundaries, utilities, taxes, and vehicle requirements before you commit.",
    ],
    sections: [
      {
        heading: "Start with the daily destination",
        paragraphs: [
          "Map the likely route to Fort Bliss, Downtown, a port of entry, the airport, a hospital, school, or other workplace. Then test the trip at the actual travel time. Mountain crossings, freeway construction, military gates, and school traffic can make two addresses with similar mileage perform differently.",
          "If the household regularly crosses the border, research the relevant port, operating conditions, documentation, and backup plans separately. Do not let an occasional trip outweigh the commute used every weekday.",
        ],
      },
      {
        heading: "Plan vehicle registration and emissions testing",
        paragraphs: [
          "The El Paso County Tax Assessor-Collector handles local vehicle title and registration services. The county states that vehicles registered in El Paso County remain subject to emissions inspections. Review the current inspection and registration instructions before the move so an out-of-state vehicle does not create a last-minute delay.",
          "Use our [Find My DMV and vehicle registration guide](/find-my-dmv) to organize the process, then confirm office locations, documents, fees, and current emissions rules through the official county and Texas Department of Motor Vehicles pages.",
        ],
      },
      {
        heading: "Budget for a desert home",
        paragraphs: [
          "Ask for prior electric and water usage where available, identify the cooling system, and note insulation, window exposure, shade, landscaping, and irrigation. A home's size and equipment can matter as much as the neighborhood.",
          "Confirm the water, wastewater, electric, gas, and trash providers for the address. Review current conservation rules with El Paso Water and ask how drainage, elevation, and the lot's construction affect the property. Desert conditions reduce some risks but do not eliminate property-specific drainage concerns.",
        ],
      },
      {
        heading: "Verify taxes, schools, and local services",
        paragraphs: [
          "Identify whether the home is in El Paso, Horizon City, Socorro, San Elizario, Anthony, or an unincorporated area, then verify the school district and assigned campus. Use the county appraisal record to list every taxing unit and estimate the bill at the likely purchase price.",
          "Military households should also confirm school, health-care, and installation-access procedures through official Fort Bliss resources. Rules can change, and access assumptions should not rest on a listing description or an informal map.",
        ],
      },
      {
        heading: "El Paso arrival checklist",
        bullets: [
          "Verify the commute and any Fort Bliss gate or port-of-entry considerations.",
          "Confirm emissions, title, registration, and driver-license requirements.",
          "Start utilities and learn current water-conservation rules.",
          "Verify school assignment and county or municipal services.",
          "Update voter registration and, for buyers, prepare a homestead exemption filing.",
        ],
      },
    ],
    faq: [
      {
        q: "Do El Paso County vehicles need an emissions inspection?",
        a: "El Paso County states that vehicles registered in the county remain subject to emissions inspections. Check the current official requirements for your vehicle before registration.",
      },
      {
        q: "Should I choose an El Paso neighborhood only by distance?",
        a: "No. Mountain crossings, freeway access, construction, military gates, and the direction of travel affect the real commute. Test the route at the expected time.",
      },
      {
        q: "What utility information should I request?",
        a: "Confirm every serving provider, current rates and setup rules, and prior electric and water usage when available. Also inspect the cooling system, insulation, irrigation, and landscaping.",
      },
    ],
    sources: [
      {
        label: "El Paso County Tax Assessor-Collector",
        url: "https://www.epcounty.com/240/Tax-Assessor-Collector",
      },
      {
        label: "Texas Department of Motor Vehicles - El Paso County offices",
        url: "https://www.txdmv.gov/tax-assessor-collectors/county-tax-offices/elpaso",
      },
      { label: "El Paso Water", url: "https://www.epwater.org/" },
      { label: "Sun Metro", url: "https://sunmetro.net/" },
      { label: "Fort Bliss", url: "https://home.army.mil/bliss/" },
    ],
    related: [
      "moving-to-texas-guide",
      "texas-border-geography-101",
      "texas-property-tax-guide",
      "texas-water-rights-explained",
    ],
    cta: { label: "Explore the El Paso city page", href: "/el-paso" },
  },
  "moving-to-texas-guide": {
    updated: "2026-07-09",
    intro: [
      "Every year, hundreds of thousands of people pack up and head for Texas — drawn by no state income tax, a lower cost of living than the coasts, a business-friendly regulatory climate, and a political culture built on limited government and individual liberty.",
      "This guide is for anyone packing a moving truck for Texas, or anyone who just arrived and is trying to make sense of property tax bills, ISD ballots, and an electric bill that works nothing like the one back home. We'll walk through taxes, schools, voting, energy, gun laws, and the civic institutions that make Texas run.",
    ],
    sections: [
      {
        heading: "Why People Are Moving to Texas",
        paragraphs: [
          "Texas has added more new residents than any other state for over a decade running, driven by job growth in energy, tech, healthcare, and manufacturing, plus corporate relocations to Austin, Dallas-Fort Worth, and Houston.",
          "But the tradeoffs are real: Texas makes up for the lack of an income tax with property and sales tax, government here is unusually decentralized, and a huge amount of what affects your daily life — your kids' schools, your electricity, your water — is decided locally, not in Austin.",
        ],
      },
      {
        heading: "Choosing Where in Texas to Land",
        paragraphs: [
          "Texas is closer to four or five different states stitched together under one flag. Houston is the state's largest metro, built on the energy industry and the Port of Houston, with no zoning code and sprawling suburbs. Dallas-Fort Worth is the corporate relocation capital of the country right now, split across dozens of independent suburban cities, each with its own tax rate and school district.",
          "Austin is the state capital and a tech hub, but also the most liberal major city in Texas by a wide margin — the suburbs ringing it (Georgetown, Leander, Round Rock) are considerably more conservative than the city itself. San Antonio is more affordable, anchored by military installations and healthcare, with a political character that leans more purple. The Rio Grande Valley and Hill Country represent opposite ends of the state's geography and politics.",
          "If you're weighing a move to South Texas specifically, our guide to [Texas Border Geography 101](/news/texas-border-geography-101) covers the region's ports of entry and sector maps.",
        ],
      },
      {
        heading: "No State Income Tax — But Read the Fine Print",
        paragraphs: [
          "The single biggest reason people cite for moving to Texas is the tax bill. Texas is one of only nine states with no personal income tax, and voters amended the constitution in 2019 to make one nearly impossible to enact without another statewide vote.",
          "That doesn't mean low taxes overall — it means a different structure. Texas leans on sales and property tax instead. For the full breakdown, see [Why Texas Has No State Income Tax](/news/why-texas-has-no-income-tax).",
        ],
      },
      {
        heading: "Property Taxes: The Bill That Surprises Every Newcomer",
        paragraphs: [
          "Texas has some of the highest effective property tax rates in the country, because property tax — not income tax — is the primary funding mechanism for schools, counties, and cities. A $400,000 home in a typical suburb can carry a $8,000-$10,000+ annual bill, split across your ISD, county, city, and often a municipal utility district (MUD).",
          "Your tax rate and your appraised value are two separate numbers. The rate is set by each taxing entity; the appraised value is set independently by your county appraisal district and can rise even in years your local governments don't raise rates at all — which is the number worth protesting every year.",
          "File your homestead exemption immediately if the home will be your primary residence. Texas voters raised this exemption from $100,000 to $140,000 via a 2025 constitutional amendment, with a larger reduction for homeowners 65+. This isn't automatic — you file directly with your county appraisal district. See [The Texas Homestead Exemption Explained](/news/homestead-exemption-explained) for eligibility and deadlines.",
          "For a full walkthrough of how the bill is calculated from appraisal to final total, read [The Texas Property Tax Guide](/news/texas-property-tax-guide). To get an actual dollar estimate before you buy, use our own [Property Tax Calculator](/tax-calculator).",
          "Protesting your appraisal every year is routine, expected, and effective in Texas. See [How to Protest Your Property Appraisal — and Actually Win](/news/appraisal-protest-playbook) for deadlines and the evidence-packet approach that works, and [How County Appraisal Districts Work](/news/county-appraisal-districts-explained) for your statutory rights during that process.",
        ],
      },
      {
        heading: "Understanding Local Government: Who Actually Runs Your Life",
        paragraphs: [
          "Counties, cities, ISDs, MUDs, and emergency services districts each have their own elected boards and their own taxing authority. If you buy in a newer suburban development, you may be inside two or three overlapping special districts you'll only discover on your tax bill. See [What Local Governments Actually Control in Texas](/news/what-local-governments-control).",
          "Counties carry more weight in Texas than in many states, running the sheriff's department, jails, district courts, and rural roads. See [How Texas Counties Actually Spend Your Money](/news/how-texas-counties-spend) for where that money goes.",
        ],
      },
      {
        heading: "Registering to Vote and Understanding Texas Elections",
        paragraphs: [
          "Texas requires voter registration at least 30 days before an election, and you'll need to update it any time you move counties. See [The Texas Voter Registration Guide](/news/texas-voter-registration-guide) for accepted ID and mail-ballot rules.",
          "In some Texas districts a primary can be decisive when the eventual nominee has no November opponent, but the general election determines the officeholder and may be contested. See [Primary vs. General](/news/primary-vs-general-election) for how that works, and [The Texas Voting Guide for 2026](/news/texas-voting-guide-2026) for the full calendar. If you're new to open primaries and runoff math, start with [A Beginner's Guide to Texas Elections](/news/beginners-guide-texas-elections).",
        ],
      },
      {
        heading: "Schools: ISDs, School Boards, and School Choice",
        paragraphs: [
          "Public education runs through more than 1,000 independent school districts, each with its own elected board. Not sure which ISD you fall under? Use our [Find My School District](/find-my-school-district) tool to look it up by address and jump straight to that district's registration page.",
          "School board elections are low-turnout and often decided by a few hundred votes, yet they determine curriculum, budgets, and bond measures. See [Texas School Board Powers Explained](/news/texas-school-board-powers).",
          "Understand how your ISD is actually funded, especially in a high-property-value district — Texas's 'Robin Hood' recapture system redistributes revenue between districts. See [Understanding Texas School Finance](/news/texas-school-finance-explained).",
          "If school choice factors into your decision, Texas's new Education Savings Account program gives parents access to state funds for private tuition and other expenses. See [Education Savings Accounts: A Parent's Guide to Texas School Choice](/news/school-choice-esa-guide).",
        ],
      },
      {
        heading: "Registering Your Vehicle and Getting a Texas License",
        paragraphs: [
          "New residents generally have 30 days to title and register a vehicle and 90 days to get a Texas driver's license — two different agencies, two different deadlines. Registration happens at your county tax assessor-collector's office; the license comes from the Department of Public Safety (DPS).",
          "Use our [Find My DMV](/find-my-dmv) tool to locate your county tax office and nearest DPS office, with what to bring for each.",
        ],
      },
      {
        heading: "Energy and Utilities: Welcome to ERCOT",
        paragraphs: [
          "Most of the state runs its own electric grid, managed by ERCOT, specifically to avoid federal regulation. If you're in Houston, Dallas-Fort Worth, or most of the ERCOT footprint, you'll actually get to shop for your electricity provider and plan. See [The Texas Grid Explained](/news/texas-grid-ercot-explained).",
          "For the bigger picture on how Texas became the country's energy capital, see [The Texas Energy Economy](/news/texas-energy-economy-overview). If you're moving somewhere rural and relying on a well, see [Texas Water Rights Explained](/news/texas-water-rights-explained).",
        ],
      },
      {
        heading: "Gun Laws: Constitutional Carry",
        paragraphs: [
          "Since House Bill 1927 took effect, eligible Texans 21 and older can carry a handgun, openly or concealed, without a state-issued permit — though location restrictions and reciprocity rules still apply. See [Constitutional Carry in Texas: What the Law Actually Says](/news/constitutional-carry-one-year-later).",
        ],
      },
      {
        heading: "Learning How Texas Government Actually Works",
        paragraphs: [
          "Austin politics runs on its own vocabulary — special sessions, sunset review, points of order. See [A Guide to Texas Political Terminology](/news/texas-political-terminology) and [How a Bill Becomes Texas Law](/news/how-a-bill-becomes-texas-law).",
          "Texas has one of the most constitutionally limited governors in the country on paper, paired with significant informal power. See [The Powers of the Texas Governor Explained](/news/texas-governor-powers) and [The Powers of the Texas Attorney General Explained](/news/texas-attorney-general-powers).",
          "Every city council, school board, and commissioners court operates under sunshine laws — see [The Texas Open Meetings & Public Information Acts](/news/texas-open-meetings-public-info). And Texas has amended its constitution more than 500 times — see [A Guide to Texas Constitutional Amendments](/news/texas-constitutional-amendments-guide) for how that process works.",
        ],
      },
      {
        heading: "A Practical First-90-Days Checklist",
        paragraphs: [
          "1. Register your vehicle within 30 days and get a Texas driver's license within 90 days — use [Find My DMV](/find-my-dmv) to locate both offices.",
          "2. File your homestead exemption with the county appraisal district after you acquire and occupy the home. The general application deadline is before May 1, and late-filing rules may apply.",
          "3. Register to vote and mark your calendar for the March primary, not just the November general.",
          "4. Shop your electricity plan if you're in ERCOT territory.",
          "5. Look up your county appraisal district and set a reminder for protest season, typically April–May.",
          "6. Find your ISD using [Find My School District](/find-my-school-district) and check when the next school board election falls.",
          "7. Bookmark your county and city government sites for commissioners court and council meeting agendas.",
        ],
      },
    ],
    faq: [
      {
        q: "Do I have to give up my old state's driver's license right away?",
        a: "Texas requires new residents to title and register a vehicle within 30 days of establishing residency and to obtain a Texas driver's license within 90 days. Registration is handled at your county tax assessor-collector's office, not a DMV branch, while the driver's license comes from the Department of Public Safety — use our Find My DMV tool to locate both.",
      },
      {
        q: "Is it true I can shop for my own electricity provider?",
        a: "In most of the ERCOT service area — roughly 90% of the state, including Houston and Dallas-Fort Worth — yes. A handful of cities, including Austin and San Antonio, run municipally owned utilities instead, so you won't get a choice of provider there.",
      },
      {
        q: "How different is a Texas primary from what I'm used to?",
        a: "Texas has open primaries — you don't register by party. You simply choose which party's primary ballot to request when you vote, and that choice isn't a permanent party registration the way it is in some closed-primary states.",
      },
      {
        q: "Will my property tax bill really be that much higher than my old state's?",
        a: "It depends on the comparison. Coming from a high-property-tax, high-income-tax state, Texas is close to a pure win. Coming from a low-property-tax state, the property tax bill will likely be the biggest sticker shock — which is why filing your homestead exemption and protesting your appraisal every year matters.",
      },
      {
        q: "Do I need to worry about hurricanes or winter storms depending on where I move?",
        a: "Coastal and Houston-area residents should budget for hurricane season (June–November) and related insurance costs. Nearly anywhere in the state can also see a severe winter storm capable of straining the ERCOT grid, as happened in February 2021.",
      },
    ],
    sources: [
      { label: "TxDMV: New to Texas", url: "https://www.txdmv.gov/motorists/new-to-texas" },
      {
        label: "Texas DPS: Moving to Texas",
        url: "https://www.dps.texas.gov/section/driver-license/moving-texas",
      },
      {
        label: "Texas Comptroller: Homestead Exemption Form 50-114",
        url: "https://comptroller.texas.gov/forms/50-114.pdf",
      },
      {
        label: "Texas Comptroller: County Appraisal District Directory",
        url: "https://comptroller.texas.gov/taxes/property-tax/references/directory/cad.php",
      },
      {
        label: "Texas Comptroller: Property Tax Exemptions",
        url: "https://comptroller.texas.gov/taxes/property-tax/exemptions/",
      },
      {
        label: "Texas.gov: Property Tax Transparency",
        url: "https://www.texas.gov/living-in-texas/property-tax-transparency/",
      },
      {
        label: "Texas Education Agency: School District Locator",
        url: "https://tea.texas.gov/texas-schools/general-information/school-district-locator",
      },
      { label: "Texas Legislature Online", url: "https://capitol.texas.gov/" },
    ],
    related: [
      "texas-property-tax-guide",
      "homestead-exemption-explained",
      "texas-voter-registration-guide",
      "texas-grid-ercot-explained",
      "texas-school-board-powers",
      "constitutional-carry-one-year-later",
    ],
    cta: { label: "Browse the Newsroom", href: "/news" },
  },
  "texas-property-tax-guide": {
    updated: "2026-06-15",
    editorNote: "Updated June 2026 by the Keep TX Red editorial team.",
    intro: [
      "Texas has no state income tax, which means local property taxes do most of the heavy lifting for schools, counties, and cities. For the average Texas homeowner, the property tax bill is the single largest check they write to government in a year — and almost none of it goes to Austin.",
      "This guide walks through how the bill is actually calculated: who sets your value, who sets the rates, and what the homestead exemption, school-district compression, and the 10% appraisal cap mean for what you actually owe.",
    ],
    sections: [
      {
        heading: "The Three-Step Formula",
        paragraphs: [
          "Every Texas property tax bill follows the same arithmetic, no matter which county you live in:",
        ],
        bullets: [
          "Step 1 — Appraised value: your County Appraisal District (CAD) sets a market value as of January 1.",
          "Step 2 — Taxable value: subtract exemptions (homestead, over-65, disabled veteran) to get the value actually taxed.",
          "Step 3 — Tax bill: multiply taxable value by the combined rate of every taxing unit you live inside (ISD + county + city + special districts).",
        ],
      },
      {
        heading: "The 10% Homestead Cap",
        paragraphs: [
          "Once you file a homestead exemption, the taxable value of your primary residence cannot rise more than 10% per year, regardless of market appreciation. The CAD can still raise your market value — but the cap controls what hits your bill.",
          "See our companion piece on filing the exemption: the [Texas Homestead Exemption Explained](/news/homestead-exemption-explained).",
        ],
      },
      {
        heading: "Who Sets Which Rate",
        table: {
          headers: ["Taxing Unit", "Who Decides", "Typical Share of Bill"],
          rows: [
            ["Independent School District", "Elected ISD board", "~55%"],
            ["County", "Commissioners Court", "~20%"],
            ["City", "City Council", "~15%"],
            ["Special / MUD / Hospital", "District board", "~10%"],
          ],
        },
      },
    ],
    faq: [
      {
        q: "Does Texas have a state property tax?",
        a: "No. Property tax in Texas is exclusively a local tax — Austin sets the rules, but every dollar is levied and spent by ISDs, counties, cities, and special districts.",
      },
      {
        q: "When can my appraised value go up more than 10%?",
        a: "The 10% cap only applies to your homestead. Rental properties, second homes, commercial, and unhomesteaded land can rise to full market value each year.",
      },
      {
        q: "Can I lower my bill?",
        a: "Yes — file every exemption you qualify for and protest your appraisal each spring. See our appraisal protest playbook.",
      },
    ],
    sources: [
      {
        label: "Texas Comptroller — Property Tax Basics",
        url: "https://comptroller.texas.gov/taxes/property-tax/",
      },
      {
        label: "Texas Tax Code Chapter 11 (Exemptions)",
        url: "https://statutes.capitol.texas.gov/Docs/TX/htm/TX.11.htm",
      },
    ],
    related: [
      "homestead-exemption-explained",
      "appraisal-protest-playbook",
      "county-appraisal-districts-explained",
    ],
    cta: { label: "Estimate Your Bill", href: "https://texasdefined.com/decide/property-taxes" },
  },

  "homestead-exemption-explained": {
    updated: "2026-06-10",
    editorNote: "Updated June 2026 by the Keep TX Red editorial team.",
    intro: [
      "If you own and occupy a Texas home as your principal residence, you may be leaving money on the table every year you do not file a homestead exemption. The $140,000 school-district exemption can produce meaningful annual savings, depending on the local school tax rate, and filing with the county appraisal district is free.",
      "Here is exactly what the exemption does, who qualifies, and how to file with your County Appraisal District.",
    ],
    sections: [
      {
        heading: "What the Exemption Actually Does",
        bullets: [
          "Removes $140,000 from the value taxed by your school district (the largest line on many Texas property-tax bills).",
          "Removes $3,000 from county road-and-bridge value (in counties that levy it).",
          "Caps annual taxable-value growth at 10% per year, even when market values surge.",
        ],
      },
      {
        heading: "Extra Exemptions Most People Miss",
        bullets: [
          "Age 65 or older or disabled: an additional $60,000 school exemption plus a school-tax ceiling for qualifying homeowners.",
          "100% disabled veteran: full exemption on the homestead.",
          "Surviving spouse of a first responder killed in the line of duty: full exemption.",
        ],
      },
      {
        heading: "How to File",
        paragraphs: [
          "File Form 50-114 with the appraisal district in the county where the home sits. There is no fee. You can file anytime after you take occupancy, up to two years past the standard deadline of April 30.",
        ],
      },
    ],
    faq: [
      {
        q: "Can I claim a homestead on more than one house?",
        a: "No. Texas allows one homestead per family, and it must be your principal residence.",
      },
      {
        q: "Do I have to refile every year?",
        a: "No. Once granted, the exemption stays in place until you move, sell, or the CAD requests reverification.",
      },
      {
        q: "What if I bought mid-year?",
        a: "You still qualify for the full year as long as you occupied the home as your principal residence by January 1 of the next year.",
      },
    ],
    sources: [
      {
        label: "Form 50-114 — Residence Homestead Application",
        url: "https://comptroller.texas.gov/forms/50-114.pdf",
      },
      {
        label: "Texas Comptroller — Homestead Exemptions",
        url: "https://comptroller.texas.gov/taxes/property-tax/exemptions/residence-homestead.php",
      },
    ],
    related: [
      "texas-property-tax-guide",
      "appraisal-protest-playbook",
      "county-appraisal-districts-explained",
    ],
    cta: { label: "Calculate Your Savings", href: "https://texasdefined.com/decide/property-taxes" },
  },

  "how-a-bill-becomes-texas-law": {
    "updated": "2026-11-04",
    "editorNote": "Substantively reviewed November 2026 against Texas Legislature Online's bill-tracking instructions and the Texas Constitution. Earlier text incorrectly implied every bill receives a hearing and conference committee.",
    "intro": [
      "A bill does not become Texas law merely because it has been filed, assigned to a committee, or passed one chamber. The Texas Legislature follows a series of procedural stages, and many filed bills stop without a public hearing or final floor vote. Knowing the difference is essential when a headline says lawmakers are 'considering' or 'advancing' a proposal.",
      "Texas Legislature Online (TLO) is the public starting point for checking a bill number, filed text, sponsors, committee referral, amendments, votes, governor action and final enrolled law. This guide explains the decision points and how a voter can verify them without confusing a proposal with an enacted requirement."
    ],
    "sections": [
      {
        "heading": "Step 1: a member files a proposal",
        "paragraphs": [
          "A representative or senator introduces legislation during an authorized session, subject to the filing and chamber rules. A House bill and a Senate bill use different prefixes and numbering; a number must be considered together with its legislative session. Different sessions can reuse the same bill number for unrelated proposals.",
          "The filed text describes the first version, not necessarily the version that becomes law. Read the caption and the substantive provisions, note the filing date and author, and watch for committee substitutes or later amendments. Statements made during filing are explanations or advocacy, not amendments to current law.",
          "TLO's bill status and history pages identify official actions. If you have a headline but not a bill number, search the subject and keywords, then verify that the bill matches the correct session before sharing a link."
        ]
      },
      {
        "heading": "Step 2: a presiding officer assigns the bill to a committee",
        "paragraphs": [
          "Following introduction, a bill may be referred to a committee in its originating chamber. The committee has jurisdiction over particular subjects and determines whether to schedule discussion under its rules. A referral is important, but it does not mean the measure has received committee approval or even a hearing date.",
          "Committee assignments matter because members may receive testimony, request information from agencies, deliberate on alternatives and propose a substitute text. Use the committee's official meeting notices, agendas and minutes to distinguish scheduled consideration from actual committee votes."
        ]
      },
      {
        "heading": "Step 3: hearing, testimony and committee report",
        "paragraphs": [
          "A public committee hearing provides a formal opportunity for citizens, affected organizations and agencies to address pending legislation. But it is wrong to say every bill receives a hearing. Bills can remain pending until deadlines pass. Some are considered in forms or meetings governed by different rules, and a written submission is not the same as testimony recorded at a hearing.",
          "Check the meeting notice for the correct hearing date, registration instructions and participation rules. Afterward, consult committee minutes and any archived broadcast or record. A favorable committee report moves a bill toward later stages but still does not make it law.",
          "A committee substitute can substantially rewrite the original proposal. Compare the substitute with the introduced version; focusing only on the original filing may miss the provisions that lawmakers later vote on."
        ]
      },
      {
        "heading": "Step 4: eligibility for the floor calendar",
        "paragraphs": [
          "A bill reported from committee must still navigate each chamber's floor-scheduling and calendar rules. House and Senate procedures differ, and there are deadlines for certain types of action. A favorable committee vote does not guarantee debate by the full House or Senate.",
          "The TLO calendar and chamber journal can show whether a bill was actually scheduled, taken up and voted on. Treat an announcement that a bill is 'headed to the floor' as a procedural expectation until the official calendar or journal confirms the next step."
        ]
      },
      {
        "heading": "Step 5: floor debate, amendments and chamber passage",
        "paragraphs": [
          "On the chamber floor, members debate proposals and may consider amendments according to chamber rules. Texas constitutional provisions and chamber rules address readings and passage. Important votes, including final passage votes, are recorded in the chamber's official journal.",
          "A bill described as 'passed the House' may still need Senate consideration, and vice versa. Passage in its originating chamber is not gubernatorial approval. Verify the final text passed, the recorded vote and the chamber before describing a bill as enacted."
        ]
      },
      {
        "heading": "Step 6: the second chamber may change the bill",
        "paragraphs": [
          "The other legislative chamber conducts its own consideration and may approve the same text, make amendments, or decline to take the bill up. If both chambers approve identical language under the governing procedures, the measure need not automatically go to a conference committee.",
          "When the House and Senate pass different versions, lawmakers may resolve differences through concurrence or other permitted procedures. A conference committee can be appointed for unresolved differences, but not every successful bill goes through conference. Check the official history for the actual action taken.",
          "This distinction matters when a news report treats a conference report as inevitable. A bill may die during inter-chamber disagreement, may be amended through another process, or may reach enrollment without conference. Report what the record shows, not an assumed universal eight-step path."
        ]
      },
      {
        "heading": "Step 7: enrollment and governor action",
        "paragraphs": [
          "After the required legislative passage steps, a bill is prepared in its enrolled form. The governor may sign it, veto it, or allow it to become law without a signature according to constitutional procedures and deadlines. The governor's ability to use a line-item veto is limited to appropriations matters, rather than an unrestricted power to delete any clause of any bill.",
          "An enrolled bill is not itself proof that a law has taken effect. Separate the legislative passage date, governor's action, filing with the appropriate state authority and any later effective date. The bill status page and session laws can confirm the final procedural outcome."
        ]
      },
      {
        "heading": "Step 8: effective dates and codified law",
        "paragraphs": [
          "An enacted bill can specify an effective date, be subject to constitutional timing provisions, or take effect on another legally applicable date. A temporary provision may expire or be modified later. An effective date in a news article should come from the enacted text, not a filing or preliminary substitute.",
          "Texas session laws and published statutes are useful for identifying final law. A bill may amend several code provisions; the actual statutory language, not only the headline, controls. When explaining a new law, link the reader to the enrolled act and then to the updated code sections if available."
        ]
      },
      {
        "heading": "Regular and special sessions are different",
        "paragraphs": [
          "The Texas Legislature normally meets in regular sessions in odd-numbered years for up to 140 days. The governor may call a special session, whose duration and subject matters are constrained by the Texas Constitution. A policy idea debated in one session does not automatically carry procedural status into the next.",
          "Always verify the session identifier on TLO. When covering older bills or an upcoming session, do not refer to a proposal as 'currently moving' unless the official history shows current action. Historical bill pages remain useful as records, but they are not substitutes for live status."
        ]
      },
      {
        "heading": "Follow a bill yourself using primary records",
        "bullets": [
          "Write down the bill prefix, number and session; verify them on Texas Legislature Online.",
          "Open the filed text and later substitutes or amendments to see what changed.",
          "Inspect the status history, committee referral and meeting notice; do not treat referral as hearing approval.",
          "Check calendars, chamber journals and record votes rather than relying only on a news headline.",
          "If both chambers acted, compare their texts and any recorded concurrence or conference report.",
          "Confirm enrollment and governor action, then read the enacted effective-date provision.",
          "For analysis, record when you checked the page and distinguish pending, failed, enrolled, enacted and effective."
        ]
      },
      {
        "heading": "How this differs from browsing the KTR bill database",
        "paragraphs": [
          "KTR's /bills page is a discovery and search interface for Texas legislative records. It should not produce a separate independently indexable Google page for every bill number. When accuracy matters, compare the displayed overview against TLO's official history and documents, especially for amendments, sponsors or late procedural actions.",
          "A meaningful KTR explainer should focus on what readers cannot get from a copied bill title: who has authority, how a provision affects existing law, what is uncertain, and what publicly verifiable records establish the conclusion. Do not create fresh AI articles for every newly filed bill or manufacture a claim that legislation has passed."
        ]
      }
    ],
    "faq": [
      {
        "q": "Does every filed Texas bill receive a committee hearing?",
        "a": "No. A referral to committee does not guarantee the chair schedules a hearing; many proposals stop before further action. Verify official committee notices and minutes for the specific bill."
      },
      {
        "q": "Does every Texas bill that passes both chambers require a conference committee?",
        "a": "No. A conference may help resolve differences between House and Senate versions, but identical passage or other permitted agreement procedures can avoid a conference."
      },
      {
        "q": "Where can I verify the final version of a Texas law?",
        "a": "Use Texas Legislature Online for status, enrolled text, votes and governor action, then consult published Texas session laws and statutes for the enacted language and effective-date provisions."
      },
      {
        "q": "When does a signed bill take effect?",
        "a": "The applicable effective date depends on the Texas Constitution and the enacted bill's text. It is not necessarily the date the governor signed it."
      },
      {
        "q": "Is a bill that passed one chamber already law?",
        "a": "No. Passage in a single chamber is a procedural milestone, not enactment. The other chamber and the remaining legislative and executive steps must be checked."
      }
    ],
    "sources": [
      {
        "label": "Texas Legislature Online — How to Follow a Bill",
        "url": "https://capitol.texas.gov/resources/FollowABill.aspx"
      },
      {
        "label": "Texas Legislature Online — Bill Search and Status",
        "url": "https://capitol.texas.gov/"
      },
      {
        "label": "Texas Constitution — Legislative Department, Article III",
        "url": "https://tcss.legis.texas.gov/resources/CN/htm/CN.3.htm"
      },
      {
        "label": "Texas Constitution — Executive Department, Article IV",
        "url": "https://tcss.legis.texas.gov/resources/CN/htm/CN.4.htm"
      },
      {
        "label": "Texas Legislature Online — Legislative Reference Library",
        "url": "https://lrl.texas.gov/"
      }
    ],
    "related": [
      "texas-political-terminology",
      "texas-constitutional-amendments-guide",
      "speaker-special-session"
    ],
    "cta": {
      "label": "Search Official Texas Bills and Actions",
      "href": "/bills"
    }
  },

  "primary-vs-general-election": {
    "updated": "2026-12-17",
    "editorNote": "Source-checked against Texas Secretary of State 2026 primary guidance and Election Code Chapters 162 and 172 on November 5, 2026. This guide distinguishes party nominations from holding office and does not infer a statewide competitiveness or turnout rate from an individual race. December 17 adds a worked reading of Harris County’s two published election reports.",
    "intro": [
      "A Texas party primary selects a party's nominee; the later general election determines who holds the office. Those are different decisions. A contested primary can be highly consequential, especially when the eventual nominee has no November opponent, but calling the entire November election a formality is inaccurate and obscures genuinely contested races.",
      "The most useful way to compare the elections is to examine **the particular office and district**, its candidate list and ballot rules, and certified results. The [Secretary of State's primary affiliation guidance](https://www.sos.texas.gov/resource-hub/faq-library?department=Elections&journey=Run_for_office) and [Election Code Chapter 172](https://tcss.legis.texas.gov/resources/EL/htm/EL.172.htm) define the nomination rules; they do not guarantee a party any seat."
    ],
    "sections": [
      {
        "heading": "What the primary actually decides",
        "paragraphs": [
          "For races using Texas party primaries, the Republican and Democratic primaries are separate contests held on the same day. Each party chooses the candidate it will nominate for covered offices in the November general election. A candidate's primary victory is not itself a general-election victory and does not seat that person in office.",
          "Not every election runs through a Republican or Democratic primary. Municipal, independent school district, and many special-district ballots generally follow their own election rules, often without party labels. A special election to fill a vacancy can have procedures and dates different from an ordinary party-primary cycle. Start by checking which authority orders the election."
        ]
      },
      {
        "heading": "Open primaries do not mean party registration",
        "paragraphs": [
          "Texas voters do not sign up as Republican or Democratic when registering to vote. An eligible registered voter who has not otherwise affiliated with a party for the applicable voting year may choose which party's primary to participate in. Casting a ballot in that primary makes the voter affiliated with that party for the voting year under Election Code Chapter 162.",
          "A voter cannot participate in both parties' primaries or vote in the other party's runoff during that same voting year. Affiliation from voting in an even-year primary generally expires on December 31 of that calendar year. Voting in a primary does **not** force the voter to support that party's nominee in the general election. Consult the Secretary of State for cases involving prior convention affiliation or disputed voting-history records."
        ]
      },
      {
        "heading": "When a primary runoff occurs",
        "paragraphs": [
          "Election Code §172.003 ordinarily requires a candidate to receive a **majority** of the votes cast for that party nomination. If no candidate earns the required majority, a runoff between the qualifying candidates determines the nomination under §172.004 and the relevant runoff rules. Do not confuse a simple plurality lead with a majority-winning nomination.",
          "A qualified voter does not have to have participated in the March primary to vote in a subsequent party-primary runoff, provided that voter has not affiliated with another party in a way that disqualifies participation in the chosen runoff. The unqualified claim that every runoff has one-third the primary turnout has no general statutory basis; examine certified election-specific turnout instead."
        ]
      },
      {
        "heading": "What the general election decides",
        "paragraphs": [
          "The November ballot is where voters choose among the candidates who qualified for that general election, including party nominees and other candidates who lawfully obtained ballot access. For a typical election for federal, state, or county officers, the general election determines the officeholder, not merely a symbolic endorsement of the primary.",
          "In some districts a nominee faces no major-party opponent; in others, the November contest is competitive. Even where an office is uncontested, other offices and propositions may appear on the same ballot. The practical lesson is to read the full sample ballot and verify the actual district contest rather than relying on statewide political shorthand."
        ]
      },
      {
        "heading": "Use the 2026 cycle as an example—not a perpetual calendar",
        "paragraphs": [
          "For the 2026 statewide cycle, the Texas Secretary of State scheduled the general primary on **March 3, 2026**, the primary runoff on **May 26, 2026**, and the general election for state and county officers on **November 3, 2026**. These dates are now historical. They are helpful for understanding the stages, not a substitute for the Secretary of State's calendar in another election year.",
          "Candidate filings, registration deadlines, in-person early voting, mail-ballot applications and canvasses each have their own deadlines. Local uniform-date runoffs and special elections may follow an entirely different timetable. Always open the official calendar for the election named on your ballot."
        ]
      },
      {
        "heading": "Worked example: ballots cast versus votes in the same contest",
        "paragraphs": [
          "In the [Harris County official results archive](https://www.harrisvotes.com/Election-Results/Archives), open the Cumulative Report PDF for the March 3, 2026 Republican Primary Election and the May 26, 2026 Republican Primary Runoff Election. In each, find United States Senator on page 1. Use the total in the Cast Votes row for the contest, not the Ballots Cast count for that county election.",
          "In the March report, 200,312 ballots minus 198,045 valid Senate votes leaves 2,267: 2,241 undervotes and 26 overvotes. In the May report, 146,482 ballots minus 145,913 valid Senate votes leaves 569: 568 undervotes and one overvote. A ballot without a valid selection in this contest can still count in other contests; the difference is not evidence of missing ballots.",
          "These are Harris County counts on two party ballots, not statewide nomination totals or countywide voter-turnout rates. The [Secretary of State’s calendar](https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2025-17) establishes the election stages. For the statewide federal result, open the [November signed canvass](https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=3) and find the U.S. Senate contest rather than extending a county or party result to a different electorate."
        ],
        "table": {
          "headers": [
            "Harris County election",
            "Ballots cast",
            "Valid U.S. Senate votes",
            "Difference"
          ],
          "rows": [
            [
              "March 3 Republican primary",
              "200,312",
              "198,045",
              "2,267"
            ],
            [
              "May 26 Republican primary runoff",
              "146,482",
              "145,913",
              "569"
            ]
          ]
        }
      },
      {
        "heading": "A repeatable way to tell which stage matters in your district",
        "bullets": [
          "Find the exact office and election district from your current registration record and the appropriate county election office; do not infer the district from a ZIP code alone.",
          "Check the election authority's actual candidate list. Determine whether candidates are competing in a party primary, general election, nonpartisan local contest or special election.",
          "For a contested primary, check the number of candidates and certified total votes, then verify whether a majority or a runoff was required.",
          "For the general election, inspect every candidate appearing on the office's sample ballot, including any qualifying non-major-party candidates.",
          "To describe a seat as safe, competitive or uncontested, cite specific recent district-level results and dates rather than claiming all Texas districts behave alike."
        ]
      },
      {
        "heading": "Which public records answer which question?",
        "paragraphs": [
          "The [Texas Secretary of State](https://www.sos.texas.gov/elections) provides statewide election notices, candidate and filing information, election-law guidance, and official calendar links. [County election offices](/county-elections) publish local polling places, sample ballots and often local results; for a city, school district or other subdivision, the ordering authority may publish additional candidate notices and canvass records.",
          "Campaign contribution and expenditure reports are separate from election results. When researching candidates, consult the [Texas campaign-finance reference](/texas-government/reference/texas-campaign-finance-2026) and the appropriate official campaign-finance agency, such as the Texas Ethics Commission for covered Texas state and local filings or the Federal Election Commission for federal campaigns. A campaign report does not establish who won an election."
        ]
      },
      {
        "heading": "Common mistakes to avoid",
        "paragraphs": [
          "Do not treat the party selected in a March primary as a permanent party-registration category. Do not assume a voter who skipped the March primary is barred from the May runoff. Do not call an election unwinnable merely because a party has held the office previously. And do not use aggregate turnout assertions as if they were facts about every runoff.",
          "A reliable elections explainer distinguishes current election law, the named year's official calendar, and historical election results. For registration and photo-ID questions, use the separate [Texas voter-registration guide](/news/texas-voter-registration-guide); they are not consequences of which party's primary a voter selects."
        ]
      }
    ],
    "faq": [
      {
        "q": "Do I register as a Republican or Democrat to vote in a Texas primary?",
        "a": "No. Texas registration has no party-registration category. If eligible and not otherwise affiliated for the voting year, a voter can choose a party primary; participating creates that year's party affiliation."
      },
      {
        "q": "Can I vote in the other party's primary runoff?",
        "a": "Generally no if you voted or affiliated with the first party in the same voting year. If you did not vote in any primary or otherwise affiliate, you may be eligible to choose the party's runoff even without voting in the original primary."
      },
      {
        "q": "Does a primary vote dictate my choice in November?",
        "a": "No. Texas Secretary of State guidance states that voting in a party primary does not require a vote for that party's candidates in the general election."
      },
      {
        "q": "Does a plurality win a Texas party nomination without a runoff?",
        "a": "Ordinarily not. Election Code §172.003 requires a majority for covered party nominations; when no candidate has the required majority a runoff is generally held under §172.004."
      },
      {
        "q": "Are school-board elections part of the Republican and Democratic primaries?",
        "a": "Usually no. School-board trustees and other local bodies are elected under separate local rules. Check the subdivision's own election notice and the Secretary of State's local election calendar."
      }
    ],
    "sources": [
      {
        "label": "Harris County Clerk — official 2026 elections archive and cumulative reports",
        "url": "https://www.harrisvotes.com/Election-Results/Archives"
      },
      {
        "label": "Texas Secretary of State — March 3 primary and May 26 runoff calendar",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2025-17"
      },
      {
        "label": "Texas Secretary of State — signed November 3 statewide canvass",
        "url": "https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=3"
      },
      {
        "label": "Texas Secretary of State — 2026 party affiliation and primary FAQs",
        "url": "https://www.sos.texas.gov/resource-hub/faq-library?department=Elections&journey=Run_for_office"
      },
      {
        "label": "Texas Election Code Chapter 162 — party affiliation",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.162.htm"
      },
      {
        "label": "Texas Election Code Chapter 172 — primary nomination and runoff rules",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.172.htm"
      },
      {
        "label": "Texas Secretary of State — 2026 primary and general election dates",
        "url": "https://www.sos.texas.gov/elections/important-election-dates"
      },
      {
        "label": "Texas Secretary of State — 2026 candidate and party election timeline",
        "url": "https://www.sos.texas.gov/elections/candidates-guide-2026"
      },
      {
        "label": "Texas Secretary of State — November 2026 state and local election law calendar",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-21"
      },
      {
        "label": "Texas Election Code Chapter 41 — election dates",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.41.htm"
      }
    ],
    "related": [
      "beginners-guide-texas-elections",
      "texas-voter-registration-guide",
      "texas-school-board-powers"
    ],
    "cta": {
      "label": "Check Texas's official election calendar",
      "href": "https://www.sos.texas.gov/elections/important-election-dates"
    }
  },

  "beginners-guide-texas-elections": {
    "updated": "2026-12-21",
    "editorNote": "Evergreen guide verified against Texas Secretary of State election calendars, Texas Election Code Chapter 41 and Texas Legislative Council map resources on November 5, 2026. Local election timing and ballot contents differ by jurisdiction and should be verified for each election. Targeted December 21, 2026 check of the county-election date restriction and official canvass and recount records; the earlier full review remains dated November 5.",
    "intro": [
      "There is no single Texas election ballot that appears unchanged for every voter. Your address determines overlapping districts, and the election date determines which of their offices or propositions are actually being decided. A voter may face statewide offices in November, a school trustee in May, and a special-district proposition at another permitted election.",
      "This is a practical map of **who orders which elections, where ballot items come from, and how to verify your own ballot**. The [Texas Secretary of State's elections division](https://www.sos.texas.gov/elections) and county or local election notices should control over any generalized calendar summary."
    ],
    "sections": [
      {
        "heading": "Start with the four layers of government on your ballot",
        "paragraphs": [
          "Federal contests include president, U.S. Senate and U.S. House when those offices are up for election in your district. Texas state elections can include governor, other statewide executive offices, state Senate, state House, State Board of Education and eligible judicial offices, depending on the election cycle and district. County ballots can include commissioner, county judge, sheriff, clerk and other county offices as scheduled.",
          "Local subdivisions have their own election authorities: a city elects its governing body, an independent school district elects trustees, and special districts such as municipal utility or water districts may elect directors or put authorized propositions before voters. These institutions are not interchangeable; a school board does not set a city tax rate, and a countywide contest is not necessarily on a city's special-election ballot."
        ]
      },
      {
        "heading": "Understand the main election types",
        "bullets": [
          "Party primary: eligible participating voters help nominate a party's candidate for covered offices; it is not the election that seats the officeholder.",
          "Primary runoff: determines a party nomination when the candidates fail to meet the required primary majority; it is not a repeat of the November contest.",
          "General election: fills offices scheduled for election, including federal, state, county and local offices as applicable.",
          "Special election: addresses an authorized vacancy or proposition under its own election order; the date and runoff rules depend on the office and law.",
          "Proposition election: asks voters to approve or reject a specified measure, such as an authorized bond, charter amendment, or constitutional amendment, rather than choose a candidate."
        ],
        "paragraphs": [
          "An official election order and sample ballot are the best evidence of which category applies. Political-party labels do not appear on every local ballot, and rules for a particular runoff may differ from those for party primaries."
        ]
      },
      {
        "heading": "Why March, May and November can all matter",
        "paragraphs": [
          "Texas generally schedules party primaries in even-numbered years, with a later primary runoff if needed. The Election Code also specifies uniform May and November dates for many ordinary general and special elections, subject to exceptions. Many cities, school districts and water districts use a uniform local election date; it is not accurate to claim that all local elections occur in May or that an authority chose May to suppress turnout. The May uniform date in an even-numbered year is generally restricted for elections ordered by a county authority under §41.001(d); the [Secretary of State's 2026 May calendar](https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-02) explains this restriction and exceptions. It does not impose the same blanket restriction on cities, school districts or other local subdivisions.",
          "As an example—not a future calendar—the Secretary of State listed March 3, 2026 for the general primary, May 2 for a limited uniform local election, May 26 for the primary runoff, and November 3 for the general election. The 2026 local May runoff was set for June 13, while the November uniform-date local runoff was set for December 12. Those two separate local runoff dates are not the party-primary runoff date."
        ]
      },
      {
        "heading": "Constitutional amendments and local propositions are not annual certainties",
        "paragraphs": [
          "Texas constitutional amendments reach voters through the constitutional process, including legislative proposal and voter approval. They can appear in elections in which amendments are submitted, but the presence of an amendment ballot in one odd-numbered year does not guarantee one every November. Read the official ballot language and the underlying proposed amendment before describing its effects.",
          "City charter amendments, bonds, tax-rate propositions and special-district measures each have distinct enabling laws and official orders. For a local proposition, find the entity named on the ballot, the legal notice, the proposed use of proceeds or legal change, and any applicable financial disclosures; never infer consequences from the headline alone."
        ]
      },
      {
        "heading": "Find the districts tied to your actual residence",
        "paragraphs": [
          "A residence can be in a U.S. House district, Texas Senate district, Texas House district, State Board of Education district, county precinct, city district, school attendance or trustee district, and one or more special districts. Their boundaries may differ. Use the [Texas Legislative Council's redistricting and district-viewer tools](https://tlc.texas.gov/redistricting) for legislative map research, then verify the election-specific district and precinct with your county election office.",
          "Redistricting often follows the decennial census, but the maps in force for a specific election can also be affected by enacted mid-cycle changes and court orders. Do not rely on old images, a city name, or a ZIP code to assign someone's current district; record the map source and election year when presenting district-level results."
        ]
      },
      {
        "heading": "How to obtain the actual sample ballot",
        "paragraphs": [
          "First verify your registration and current county through the [Texas voter portal](https://teamrv-mvp.sos.texas.gov/MVP/mvp.do). Next use the [county election office directory](/county-elections) to locate your county elections administrator or county clerk's election page for the election date, early-voting locations, precinct information and sample-ballot lookup. For a city, ISD or other subdivision, also review its notice of election and candidate filings if county materials do not show the full detail.",
          "A statewide candidate list is not a substitute for your sample ballot: only the offices and propositions authorized for your voting districts appear for your address. If an item looks missing or appears tied to a district where you do not live, ask the county election office to verify the precinct before relying on a third-party map."
        ]
      },
      {
        "heading": "Registration, identification and voting by mail have different rules",
        "paragraphs": [
          "Texas registration eligibility and deadline rules are not the same as the identification procedure used at an in-person polling place. A mail-ballot application also has eligibility and submission rules distinct from voter registration and from the deadline to return the voted ballot. Refer to the [Texas voter-registration guide](/news/texas-voter-registration-guide) and current VoteTexas instructions for those separate processes.",
          "Election-specific legal calendars can change after state legislation or litigation. Before taking action, cross-check the named election's official Secretary of State law calendar and the county election office. Do not copy a past year's early-voting period or mail-ballot deadline."
        ]
      },
      {
        "heading": "A six-step method for researching a Texas ballot",
        "bullets": [
          "Write down the election date and the authority holding the election.",
          "Verify your current registration county, precinct and address.",
          "Retrieve the election-specific county or subdivision sample ballot, not a generic statewide list.",
          "For each candidate, check the office's actual statutory powers and the candidate's official filings; distinguish claims from public records.",
          "For each proposition, locate the order of election, legal ballot text and available budget or fiscal documents.",
          "When reporting turnout, winners or margins, identify the election, county/district, source, canvass status and as-of date."
        ],
        "paragraphs": [
          "A good reference page makes its evidence reproducible. The official canvass, election calendar and archived notices are more reliable for historical claims than treating a preliminary election-night graphic as a certified final result."
        ]
      },
      {
        "heading": "After election day: reported totals, the canvass and the certificate",
        "paragraphs": [
          "Election-night figures and a completed legal canvass are not equivalent records. Under [Election Code Chapter 67](https://tcss.legis.texas.gov/resources/EL/htm/EL.67.htm), local returns are generally canvassed by the commissioners court for elections ordered by the governor or a county authority, and by the governing body for elections ordered by another political subdivision. The local canvass determines the official result when there is no state-level canvass, subject to the law governing elections with multiple local canvassing authorities. The [November 3, 2026 federal, state and county canvass advisory](https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-28) specified a November 21–December 7 state canvass window; the [separate local subdivision advisory](https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-29) set a November 6–17 local canvass window, subject to statutory counting conditions. Those dates describe one past election, not a permanent schedule.",
          "A documented distinction appears in the [December 4, 2026 Governor Statement of Canvass, page 1](https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=1), which certifies the attached November 3 state and district tabulations. Its [same-date addendum, page 2](https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf#page=2) records a recount petition for Texas House District 61 and states that the certificate of election for that office would be withheld until the recount was completed. The addendum demonstrates why a signed canvass and a certificate of election should not be treated as identical; it does not establish whether the recount has since concluded. For this particular office, a later official record would be required to establish subsequent status."
        ]
      }
    ],
    "faq": [
      {
        "q": "Are Texas school-board elections always in May?",
        "a": "No. Texas local election dates and applicable exceptions depend on the subdivision and its election order. Many use May or November uniform dates. Check the ISD and county election office for the particular contest."
      },
      {
        "q": "Does every odd-numbered November have a constitutional amendment ballot?",
        "a": "No. Constitutional amendments appear when lawfully proposed and submitted to voters. Check the specific election's Secretary of State ballot notices and the [Texas constitutional amendment process](/laws/constitutional-amendments)."
      },
      {
        "q": "Is the primary runoff the same date as a city runoff?",
        "a": "Not necessarily. In 2026, the party primary runoff was May 26, the May 2 local uniform-date runoff was June 13, and the November 3 local uniform-date runoff was December 12."
      },
      {
        "q": "Why does my neighbor have a different ballot?",
        "a": "Differences can arise from residence-based district and precinct boundaries or the election authority. Verify the exact addresses and official sample ballots before concluding an error occurred."
      },
      {
        "q": "Where can I find my actual Texas sample ballot?",
        "a": "Begin with the election-specific page of your [county election office](/county-elections), using your registration record and precinct. For smaller local subdivisions, also check the subdivision's posted notice of election."
      },
      {
        "q": "Does a signed election canvass always establish that the certificate of election has been issued?",
        "a": "No. The December 4, 2026 statement of canvass included a separate recount addendum noting that a certificate for Texas House District 61 would be withheld until recount completion. The dated statement alone does not establish later recount status."
      }
    ],
    "sources": [
      {
        "label": "Texas Secretary of State — elections division and official resources",
        "url": "https://www.sos.texas.gov/elections"
      },
      {
        "label": "Texas Secretary of State — 2026 election dates",
        "url": "https://www.sos.texas.gov/elections/important-election-dates"
      },
      {
        "label": "Texas Election Code Chapter 41 — election dates and exceptions",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.41.htm"
      },
      {
        "label": "Texas Secretary of State — May 2, 2026 local uniform-date calendar",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-02"
      },
      {
        "label": "Texas Secretary of State — November 3, 2026 law calendar",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-21"
      },
      {
        "label": "Texas Secretary of State — December 12, 2026 local runoff guidance",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-27"
      },
      {
        "label": "Texas Legislative Council — district maps and redistricting tools",
        "url": "https://tlc.texas.gov/redistricting"
      },
      {
        "label": "Texas Secretary of State — local vacancy election procedures",
        "url": "https://www.sos.texas.gov/elections/candidates-guide-for-local-political-subdivisions"
      },
      {
        "label": "Texas Election Code Chapter 67 — canvass authorities and official results",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.67.htm"
      },
      {
        "label": "Texas Secretary of State — November 3, 2026 federal/state/county canvass advisory",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-28"
      },
      {
        "label": "Texas Secretary of State — November 3, 2026 local subdivision canvass advisory",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-29"
      },
      {
        "label": "Governor Statement of Canvass and recount addendum, December 4, 2026 (pages 1–2)",
        "url": "https://www.sos.texas.gov/sites/default/files/form-library/documents/governor-statement-of-canvass-nov-3-2026-general-elec.pdf"
      }
    ],
    "related": [
      "primary-vs-general-election",
      "texas-voter-registration-guide",
      "texas-school-board-powers"
    ],
    "cta": {
      "label": "Find current Texas election dates",
      "href": "https://www.sos.texas.gov/elections/important-election-dates"
    }
  },

  "texas-voter-registration-guide": {
    "updated": "2026-12-21",
    "editorNote": "Reviewed December 8, 2026 against the Texas Election Code and Secretary of State guidance. Clarified age on Election Day, early-voting registration effectiveness, the fax follow-up rule and limited-ballot options. Registration and voter-ID rules are separate; verify the applicable election calendar and county registrar before acting. Targeted December 21, 2026 check of limited-ballot conditions, supporting identification and the May 2027 advisory; the earlier full review remains dated December 8.",
    "intro": [
      "Texas has separate procedures for registering to vote, changing an existing registration, and proving identity at a polling place. Mixing those steps can cause avoidable problems: the registration deadline determines eligibility for an election, while photo-ID rules generally apply when casting a ballot in person.",
      "This guide covers the ordinary Texas process using [Election Code Chapter 13](https://tcss.legis.texas.gov/resources/EL/htm/EL.13.htm) and the Secretary of State's instructions. It identifies situations where a county voter registrar or election official needs to assess individual eligibility instead of treating a short FAQ as a legal ruling."
    ],
    "sections": [
      {
        "heading": "1. Check eligibility before applying",
        "paragraphs": [
          "Election Code §13.001 generally requires U.S. citizenship, residence in the Texas county where registration is sought, and age 18 by Election Day. Someone at least 17 years and 10 months old may apply in advance. Under §13.143(b), registration is effective for early voting if it will be effective on Election Day, including for an otherwise eligible voter who turns 18 by that date.",
          "A final felony conviction does not always mean a permanent loss of voting rights: the statute covers completion of the full sentence, including incarceration, parole or supervision, or probation, as well as pardon or other release from the disability. Specific court judgments concerning mental capacity can affect eligibility; the law does not impose a blanket disqualification based on disability. Seek a county registrar's or qualified legal professional's guidance when an individual record is unclear."
        ]
      },
      {
        "heading": "2. Start a new registration: paper form and limited online pathways",
        "paragraphs": [
          "For an ordinary new application, the [Secretary of State's application instructions](https://www.votetexas.gov/register-to-vote/update-voter-registration) link to the online application form: complete it, print and sign it, then mail it to the county voter registrar, or request a paper application. Merely filling in a web form is not the same as submitting a new voter registration.",
          "A separate exception exists for eligible users completing a Texas Department of Public Safety driver-license or state-ID renewal, replacement, or qualifying update: DPS offers a voter-registration option in that transaction. Existing registered voters can also update their name or address through the official Texas.gov service. Do not confuse those services with blanket online registration for any new applicant."
        ]
      },
      {
        "heading": "3. Calculate the effective date, not just a slogan about 30 days",
        "paragraphs": [
          "Under Election Code §13.143, an approved registration generally takes effect on the later of the 30th day after submission or the applicant’s 18th birthday, subject to statutory early-voting and deadline rules. A properly addressed, postage-paid application mailed to the registrar is treated as submitted when placed in U.S. mail; the postmark is evidence of that date. An application handed over in person uses the delivery date. A mailed application is not categorically required to arrive 30 days before the election. Fax is another statutory path, but the signed original must reach the registrar by the fourth business day after the fax is received; see §13.143(d-2).",
          "If the ordinary 30-day deadline falls on a Saturday, Sunday, or legal holiday, Texas law can extend it to the next regular business day. As a concrete example, the deadline for the November 3, 2026 general election was **Monday, October 5, 2026**, because the 30th day fell on Sunday. That date is historical, not the deadline for every future election. Use the [Secretary of State's election calendars](https://www.sos.texas.gov/elections/important-election-dates) for the next contest. A later dated example is the Secretary of State's [May 1, 2027 election calendar](https://www.sos.texas.gov/election-advisories/may-1-2027-election), issued November 24, 2026: April 1, 2027 is the registration or effective address-change deadline for elections held on that uniform date. Local election schedules vary.",
          "Because USPS collection and postmark dates can differ, the Secretary of State recommends taking a mailed application to a USPS retail counter and requesting a free manual postmark. Keep a copy or submission details and check your registration status afterward."
        ]
      },
      {
        "heading": "4. Confirm that the registration was processed",
        "paragraphs": [
          "Submitting a form is not proof that the county accepted the registration. Use the Secretary of State's [Am I Registered? service](https://teamrv-mvp.sos.texas.gov/MVP/mvp.do) to look up your record and confirm the county and address. If a new application does not appear when expected, contact the county voter registrar rather than assuming a card will arrive in time.",
          "Registration is maintained at the county level. A voter-registration certificate and the website's status information can help identify a mismatch; neither should be confused with the separate ID rules used at polling places."
        ]
      },
      {
        "heading": "5. Moving or changing your name: two different cases",
        "paragraphs": [
          "If you are already registered in Texas, the official [Texas.gov voter name and address service](https://txapps.texas.gov/tolapp/sos/SOSACManager) can update an existing record, including a move across county lines. Moving to another county through that service cancels the old county record and updates the new county record; it is not simply a change of precinct within the same county. Check the effective date and verify the updated record.",
          "If you move within the same county and your change is not effective by Election Day, Texas has a statement-of-residence or 'fail-safe' procedure that may allow you to vote in your old precinct when its statutory conditions are met. Moving between counties is different.",
          "Under [Election Code Chapter 112](https://tcss.legis.texas.gov/resources/EL/htm/EL.112.htm), a limited ballot may be available when three conditions hold: the person would have qualified to vote in the former county if still residing there, was registered there when offering to vote or applying in the new county, and does not have an effective new-county registration by Election Day. In-person limited ballots are restricted to the main early voting polling place during early voting; mail also requires Chapter 82 eligibility. These ballots include statewide offices and measures and those for territorial units shared by the former and new residence, not every local contest. Section 112.003 separately permits regular voting in certain multi-county political subdivisions when the person remains in the same election precinct and the former registration is effective. County election officials can determine which procedure applies."
        ]
      },
      {
        "heading": "6. Seven types of photo identification for in-person voting",
        "bullets": [
          "Texas driver license issued by the Department of Public Safety.",
          "Texas Election Identification Certificate issued by DPS.",
          "Texas personal identification card issued by DPS.",
          "Texas handgun license issued by DPS.",
          "U.S. military identification card containing a photograph.",
          "U.S. citizenship certificate containing a photograph.",
          "U.S. passport book or passport card."
        ],
        "paragraphs": [
          "Texas generally accepts these IDs when current. Except for a U.S. citizenship certificate, which does not expire, a voter aged 18–69 may present an ID expired no more than four years; a voter aged 70 or older may use an otherwise valid listed ID regardless of how long it has been expired. These are polling-place identification rules—not requirements to possess photo ID merely to submit a registration application."
        ]
      },
      {
        "heading": "7. What if you cannot reasonably obtain an accepted photo ID?",
        "paragraphs": [
          "An otherwise eligible registered voter who lacks and cannot reasonably obtain one of the seven photo IDs may present qualifying supporting identification with a signed Reasonable Impediment Declaration. [Election Code §63.0101(b)](https://tcss.legis.texas.gov/resources/EL/htm/EL.63.htm) requires the voter's name and an address on a government document (including a voter-registration certificate), current utility bill, bank statement, government check or paycheck. A certified domestic birth certificate or another court-admissible document establishing birth and identity is a separate category. Under §63.001(c-1), the address need not match the voter registration address. The declaration must be truthful; it is not a universal substitute for photo ID.",
          "Different rules apply when a voter possesses an accepted ID but simply did not bring it, or cannot meet the supporting-document procedure. A provisional ballot may be available and may require additional action by a deadline. Ask the election judge or county election office for the applicable process; do not walk away based only on an abbreviated online ID list."
        ]
      },
      {
        "heading": "8. Check ballot access and deadlines separately from registration",
        "paragraphs": [
          "Registration alone does not tell you your assigned polling location, which districts are on your ballot, whether you qualify to vote by mail, or the last date to request a mail ballot. Those rules depend on the election and sometimes the county or special district. Use the [county election office directory](/county-elections), [registration resource page](/register-to-vote) and the Secretary of State's current election-calendar notices instead of recycling a prior year's timetable.",
          "Before voting, confirm your voter record, the correct county and precinct, the date and place of voting, and which acceptable identification or alternative procedure applies. If the portal and county records disagree, contact the county voter registrar before the deadline."
        ]
      }
    ],
    "faq": [
      {
        "q": "Can I register entirely online in Texas?",
        "a": "The ordinary first-time form must generally be printed, signed, and mailed or delivered. Eligible DPS driver-license/state-ID online transactions can include a voter-registration option; registered voters can update their existing name or address through Texas.gov."
      },
      {
        "q": "Does my mailed application have to arrive 30 days before Election Day?",
        "a": "Not necessarily. Election Code §13.143 generally treats a properly addressed, postage-paid mailed application as submitted on the date it was mailed, with postmark evidence. Weekend or holiday deadline extensions may apply. Check the election-specific Secretary of State calendar."
      },
      {
        "q": "If I moved to another Texas county, can I update an existing registration online?",
        "a": "Yes. Texas.gov allows qualifying already-registered voters to update their address across county lines. The old county registration is canceled and the new county registration must become effective; verify the new record and ask about a limited ballot if the move happened close to an election."
      },
      {
        "q": "Is a voter-registration card one of the seven photo IDs?",
        "a": "No. A voter-registration certificate is supporting identification, not photo ID. It may accompany a Reasonable Impediment Declaration when the voter does not have and cannot reasonably obtain an accepted photo ID. The certificate must show the voter's name and an address; that address does not have to match the registration list."
      },
      {
        "q": "Can someone with a past felony conviction register?",
        "a": "Texas law provides for restoration of voting eligibility after a fully discharged sentence, including supervision or probation, or a qualifying pardon or release. Individual cases may be complex, so confirm the particular record with the registrar or appropriate legal adviser."
      },
      {
        "q": "Where should I check whether I am registered?",
        "a": "Use the Texas Secretary of State's Am I Registered? portal to verify the record, then contact the county voter registrar if anything is missing or incorrect."
      }
    ],
    "sources": [
      {
        "label": "Texas Election Code, Chapter 13 — registration eligibility and effective date",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.13.htm"
      },
      {
        "label": "VoteTexas — register to vote and confirm status",
        "url": "https://www.votetexas.gov/register-to-vote/"
      },
      {
        "label": "Texas Secretary of State — application and submission methods",
        "url": "https://www.votetexas.gov/register-to-vote/update-voter-registration"
      },
      {
        "label": "Texas.gov — update existing voter information",
        "url": "https://www.texas.gov/living-in-texas/texas-voter-registration/"
      },
      {
        "label": "VoteTexas — seven accepted voter IDs and reasonable-impediment procedure",
        "url": "https://www.votetexas.gov/voting/need-id"
      },
      {
        "label": "Texas Secretary of State — 2026 November election law calendar",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-21"
      },
      {
        "label": "Texas Secretary of State — moved voter fail-safe guidance",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2025-16"
      },
      {
        "label": "Texas Election Code, Chapter 11 — qualifications to vote",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.11.htm"
      },
      {
        "label": "Texas Election Code, Chapter 112 — limited-ballot eligibility, scope and procedures",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.112.htm"
      },
      {
        "label": "Texas Election Code, Chapter 63 — supporting identification and address mismatch",
        "url": "https://tcss.legis.texas.gov/resources/EL/htm/EL.63.htm"
      },
      {
        "label": "Texas Secretary of State — prescribed Reasonable Impediment Declaration",
        "url": "https://www.sos.texas.gov/elections/forms/pol-sub/7-62.pdf"
      },
      {
        "label": "Texas Secretary of State — May 1, 2027 election calendar, issued November 24, 2026",
        "url": "https://www.sos.texas.gov/election-advisories/may-1-2027-election"
      }
    ],
    "related": [
      "primary-vs-general-election",
      "beginners-guide-texas-elections",
      "texas-voting-guide-2026"
    ],
    "cta": {
      "label": "Check or start registration with VoteTexas",
      "href": "https://www.votetexas.gov/register-to-vote/"
    }
  },
  "texas-school-board-powers": {
    "updated": "2026-12-17",
    "editorNote": "Substantively revised November 2026. Removed unsupported statewide turnout and uniform board-size claims; school district governance, election scheduling and independent record checking now reference official state materials. November 25 review adds specific decision pathways and official records or procedural guidance. December 17 adds a documented local calendar decision as a worked example.",
    "intro": [
      "Texas independent school districts are governed by boards of trustees. These boards adopt policy, oversee finances and evaluate the superintendent, but do not personally run classrooms or the district's day-to-day operations. State law also sets requirements that local boards cannot simply ignore. For a voter evaluating a trustee candidate, the most useful distinction is between decisions a board can lawfully change and those that belong to the superintendent, Texas Education Agency, State Board of Education or other authorities.",
      "Texas Education Code Chapter 11 provides much of the legal framework. The Texas Education Agency's school-board guidance describes trustees as a collective governing body responsible for setting direction, financial and academic oversight, and accountability. This page explains those roles, the public records to check and the election questions that vary among districts."
    ],
    "sections": [
      {
        "heading": "What the board can decide—and what it cannot",
        "paragraphs": [
          "Under Texas Education Code §11.151, trustees as a body have the duty to govern and oversee management of their district, subject to powers assigned by statute to the Texas Education Agency or State Board of Education and other state limits. Boards adopt policies, long-range goals, local budgets and certain tax decisions; they oversee assets and evaluate district performance. They must operate within state and federal law, not independently rewrite statewide requirements.",
          "Individual trustees generally do not possess the board's collective power. Texas Education Code §11.051 explains that, unless authorized, a member cannot individually act for the board, and the board acts through lawful meetings and majority votes when a quorum is present. A candidate can promise to advocate or vote for a change, but cannot alone order the superintendent to fire an employee, approve a contract or amend policy."
        ]
      },
      {
        "heading": "The superintendent manages day-to-day district operations",
        "paragraphs": [
          "Boards hire and evaluate their superintendent, define lawful district goals and monitor results. The superintendent and administrative staff then implement board policy and handle ongoing operations under applicable law and delegated authority. A trustee's oversight obligation does not mean the trustee supervises each principal or chooses classroom assignments.",
          "The TEA Framework for School Board Development explicitly distinguishes board vision and governance from the superintendent's responsibility to manage the district and direct personnel. For a complaint about daily operations, locate the district's complaint policy and administrative chain first. If the question concerns a districtwide policy or whether the superintendent is meeting board goals, review board agendas, public evaluations where available and the adopted governing documents."
        ]
      },
      {
        "heading": "Budget oversight, tax rates and bond propositions",
        "paragraphs": [
          "The board adopts the district budget and takes actions concerning its local property-tax rate within the statutory school-finance framework. However, state funding formulas, statutory tax limits, voter-approval requirements, federal grants and legally restricted accounts shape what a board can spend. A school district cannot treat the full amount printed on a property-tax statement as discretionary cash.",
          "A bond proposition and annual operating budget address different decisions. Voters decide whether to authorize eligible bond debt when required, while a board later manages projects and spending within that authority. To examine a proposal, request the board-adopted budget, bond election order, ballot language, projected debt service, construction or procurement documents, and subsequent amendments. Compare the current fiscal year and the same fund category rather than relying on an isolated social-media claim about a single district expense."
        ]
      },
      {
        "heading": "Curriculum and school library decisions have state boundaries",
        "paragraphs": [
          "School boards adopt local policy and oversee educational goals, but the State Board of Education, TEA and Legislature establish statewide standards and other requirements. Texas Essential Knowledge and Skills and related mandates constrain local choices. Distinguish locally selected instructional materials or library procedures from statewide graduation rules, assessments and statutory education requirements.",
          "To evaluate a curriculum or library controversy, locate the actual district policy or approved instructional-materials list, the applicable state rule and the agenda or vote that changed it. Don't assume a trustee can unilaterally ban a statewide standard, choose every textbook, or override federal constitutional protections. Comparing the specific proposal with controlling law makes a stronger voter guide than treating any one campaign slogan as an enacted policy."
        ]
      },
      {
        "heading": "Trustee elections: dates, positions and boundaries vary",
        "paragraphs": [
          "Not every Texas school-board election occurs in May, and not every independent school district has an identical board structure or election system. Texas Education Code Chapter 11 addresses board composition, positions, districts, terms, vacancies and joint elections, while the Election Code and state election advisories govern relevant uniform dates and procedures. Some local districts conduct elections with cities or counties, and a particular district's election order provides the operative local details.",
          "Read the district's official election notice, candidate information and adopted election order. Check whether a seat is elected at large or from a geographic trustee district, which position is on the ballot, the term length and the applicable filing rules. The Secretary of State publishes calendars and guidance for local political subdivisions. Do not assume a fixed 5% turnout or that every district's board is composed of seven members; measure turnout from the official canvass for the specific election and district."
        ]
      },
      {
        "heading": "How to verify a contested board decision",
        "paragraphs": [
          "First identify the district, policy issue and precise meeting date. Search the official board agenda for the proposed action and supporting packet. Then check the approved minutes, order or recorded vote to determine whether the measure actually passed. Public discussion is not the same as adoption, and a trustee's campaign endorsement is not a board directive.",
          "Worked example: Austin ISD’s [May 21, 2026 regular voting meeting](https://www.austinisd.org/calendar/events/2026/05/21/board-regular-voting-meeting) identifies when trustees met, not what they decided. Look at the district’s [May 22 account and linked vote recording](https://www.austinisd.org/announcements/2026/05/22/board-adopts-changes-2026-2027-academic-calendar-adds-two-instructional): it reports that trustees adopted two extra instructional days for 2026–27, increasing the count from 169 to 171. Open the [revised calendar](https://www.austinisd.org/sites/default/files/dept/ctfc/docs/2026-2027_Calendar_Revised_0.pdf) for the actual dates. The same announcement describes reaching 175 days as a future objective, not this vote’s result or a statewide requirement.",
          "Texas Government Code Chapter 551 provides the general open-meeting framework, and Chapter 552 provides the public-information framework with applicable exceptions. Certain personnel or student information may be confidential. Requests for public records should name the document, decision and date while respecting protected information. A citizen can compare board decisions with a district's strategic plan, budget and public accountability reports without guessing at motives."
        ]
      },
      {
        "heading": "How voters should evaluate trustee performance",
        "paragraphs": [
          "Compare measurable commitments with the board's adopted goals and the superintendent's implementation reports. Look for documented actions on student outcomes, fiscal oversight, staffing retention, debt management and legal compliance. The meaning of an academic performance metric depends on its definitions, reporting period and student population; one number without context is not enough.",
          "Keep the board and administrative roles separate when assigning credit or responsibility. A board vote for a policy is a governance action, while a later classroom or building outcome often depends on implementation and many outside factors. When a campaign claims a school is failing or a budget is wasteful, request the cited official report and check whether the candidate accurately identifies the board decision that could address it."
        ]
      },
      {
        "heading": "Three different routes for a school complaint",
        "paragraphs": [
          "A disagreement with a campus practice ordinarily starts with the district's published local grievance policy. Find its form and deadline, identify the specific decision and requested remedy, and retain the written outcome at each level. Alleged violations of education statutes or rules may also fall within TEA's investigative authority. Use the [official complaint navigator](https://tea.texas.gov/families-students/resolving-concerns-and-complaints) to identify the right process.",
          "An appeal to the Commissioner of Education under Education Code §7.057 differs from a general TEA complaint. It applies only to specified grounds and generally requires exhaustion of local remedies. TEA's hearings guidance specifies a 45-calendar-day petition deadline after the challenged decision is first communicated. Verify applicability and deadlines promptly: sending a general complaint does not itself perfect an appeal. Special education disputes have separate procedures.",
          "Example: a proposal to change districtwide attendance policy belongs in the board agenda and vote record. A disagreement over applying existing policy to one student ordinarily begins with the local grievance process. A claimed violation of school law or appealable final board decision may require a separate statutory procedure. Our [open meetings and public information guide](/news/texas-open-meetings-public-info) explains how to obtain government records."
        ]
      },
      {
        "heading": "A district-specific research checklist",
        "bullets": [
          "Find the official school district website, current board roster and adopted board policies.",
          "Confirm your trustee district or at-large electorate; read the current election notice and term information.",
          "Review agendas, board packets, minutes and recorded votes for the policy in question.",
          "Compare the adopted operating budget, applicable tax-rate notices and bond documents before repeating financial claims.",
          "Check TEA accountability materials and any relevant state rule or Education Code section for limits on local authority.",
          "Separate what a candidate promises to advocate from what an individual trustee or the board can legally accomplish.",
          "Retain links and access dates so readers can reproduce the finding from the original source."
        ]
      },
      {
        "heading": "What this page does not claim",
        "paragraphs": [
          "This guide explains a legal and accountability framework rather than ranking every Texas school board, endorsing a slate or asserting a statewide turnout percentage. Election schedules and board composition should always be confirmed for the individual district and year. A district's actual budget or contract cannot be inferred from a different district's example.",
          "For the most reliable answers, start with Chapter 11 of the Texas Education Code, TEA school-board guidance, the official local board packet and the Texas Secretary of State's election resources. If a policy is disputed, describe what the official record establishes and what remains an allegation or interpretation."
        ]
      }
    ],
    "faq": [
      {
        "q": "Can one Texas school-board trustee change district policy alone?",
        "a": "Generally no. The board acts as a collective governing body at a properly called meeting with applicable quorum and voting rules. A trustee can advocate, request information and vote but normally cannot individually direct district operations."
      },
      {
        "q": "Do all Texas independent school districts hold school-board elections in May?",
        "a": "No. Election dates and joint-election arrangements vary under applicable state law and local orders. Check the specific district's election notice and the Secretary of State's guidance for the relevant year."
      },
      {
        "q": "Does a Texas school board directly supervise classroom teachers?",
        "a": "Boards govern district policy, oversight and superintendent evaluation. The superintendent and administration generally manage day-to-day personnel and school operations under law and delegated district authority."
      },
      {
        "q": "Where can I find how a school board member voted?",
        "a": "Search the district's official meeting agenda, approved minutes and available recordings or vote records. If a document is not posted, follow the district's public-information request process."
      },
      {
        "q": "Who sets Texas school curriculum standards?",
        "a": "The Texas Legislature, State Board of Education, TEA and local school districts have distinct statutory responsibilities. Boards make local decisions within statewide requirements, rather than replacing those requirements at will."
      }
    ],
    "sources": [
      {"label":"Austin ISD — May 21, 2026 voting meeting","url":"https://www.austinisd.org/calendar/events/2026/05/21/board-regular-voting-meeting"},
      {"label":"Austin ISD — adopted changes and recorded vote","url":"https://www.austinisd.org/announcements/2026/05/22/board-adopts-changes-2026-2027-academic-calendar-adds-two-instructional"},
      {"label":"Austin ISD — revised 2026–27 academic calendar","url":"https://www.austinisd.org/sites/default/files/dept/ctfc/docs/2026-2027_Calendar_Revised_0.pdf"},
      {
        "label": "Texas Education Code Chapter 11 — School Districts",
        "url": "https://tcss.legis.texas.gov/resources/ED/htm/ED.11.htm"
      },
      {
        "label": "Texas Education Agency — About School Boards",
        "url": "https://tea2.tea.texas.gov/about-tea/contact-us/general-inquiry/about-school-boards"
      },
      {
        "label": "Texas Education Agency — School Board Trustee Training",
        "url": "https://tea2.tea.texas.gov/health-safety-and-discipline/school-boards/school-board-member-training/school-board-trustee-training"
      },
      {
        "label": "Texas Secretary of State — Changing Local Election Dates",
        "url": "https://www.sos.texas.gov/elections/candidates-guide-for-local-political-subdivisions#changing-election-dates-for-local-political-subdivisions"
      },
      {
        "label": "Texas Secretary of State — 2026 Uniform Election Calendar",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2026-21"
      },
      {
        "label": "Texas Government Code Chapter 551 — Open Meetings",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.551.htm"
      },
      {
        "label": "Texas Government Code Chapter 552 — Public Information",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.552.htm"
      },
      {
        "label": "TEA — Resolving Concerns and Complaints",
        "url": "https://tea.texas.gov/families-students/resolving-concerns-and-complaints"
      },
      {
        "label": "TEA — Section 7.057 Grievance Appeals",
        "url": "https://tea.texas.gov/about-tea/government-relations-and-legal/hearings-and-appeals/texas-education-code-ss-7057-grievance-appeals"
      },
      {
        "label": "TEA — Hearings and Appeals FAQ",
        "url": "https://tea.texas.gov/about-tea/government-relations-and-legal/hearings-and-appeals/hearings-and-appeals-frequently-asked-questions"
      }
    ],
    "related": [
      "school-board-elections",
      "texas-school-finance-explained",
      "school-choice-esa-guide"
    ],
    "cta": {
      "label": "Read Texas School-Board Laws",
      "href": "https://tcss.legis.texas.gov/resources/ED/htm/ED.11.htm"
    }
  },

  "texas-energy-policy-guide": {
    "updated": "2026-11-04",
    "editorNote": "Substantively revised November 2026. Institutional duties and federal reliability oversight checked against PUCT, ERCOT and RRC primary materials; earlier blanket claim of no federal jurisdiction removed.",
    "intro": [
      "Texas energy policy is not governed by one agency. The state separately regulates oil and natural-gas production, utility service, and operation of much of the electric grid. Understanding which office is responsible matters when a household sees a high bill, an oil operator disputes a permit, or the state debates winter reliability.",
      "The names can mislead: the Railroad Commission no longer regulates railroads; the Public Utility Commission oversees key utility and electricity-market functions; and ERCOT operates the electric system and wholesale market in its region under oversight rather than serving as a retail electric provider. State jurisdiction also does not eliminate federal reliability requirements for applicable bulk-electric facilities."
    ],
    "sections": [
      {
        "heading": "Three institutions, three different jobs",
        "paragraphs": [
          "The Railroad Commission of Texas regulates oil and gas exploration and production, pipeline safety for specified intrastate pipelines, and other energy-related activities assigned to it by law. Its name reflects its history, but railroad regulation was transferred away long ago. A Railroad Commission permit is not a household electric-rate ruling.",
          "The Public Utility Commission of Texas is a state regulator with authority over electric utilities, competitive-electricity market rules and specific water and telecommunications matters, depending on the governing statute and provider. ERCOT is the independent system operator for most of the Texas grid, managing system balancing and wholesale settlements. These are not three interchangeable customer-service offices.",
          "For a dispute, identify the product and actor first: a producing well, an oil-and-gas pipeline, a transmission line, a wholesale generator, a retail electricity contract, or a municipally owned utility may fall under different authorities."
        ]
      },
      {
        "heading": "What ERCOT operates and what it does not own",
        "paragraphs": [
          "ERCOT coordinates electric power flows for the bulk of Texas load, administers the competitive wholesale electricity market in its region, and supports retail choice transactions in eligible areas. The Texas Legislature and PUCT set the governing framework, while ERCOT's board and stakeholder processes administer technical rules within that framework.",
          "ERCOT does not itself own most power plants, transmission lines, neighborhood wires, or individual retail customer accounts. Generators build and run facilities, transmission and distribution utilities maintain physical networks, and retail electric providers bill many competitive-market consumers. Distinguishing the system operator from those companies prevents accountability from being assigned to the wrong organization.",
          "An ERCOT system notice can describe reserves, scarcity, transmission constraints, and operational action, but a consumer asking about a damaged neighborhood line generally needs the transmission-and-distribution utility identified by the electricity account or outage map."
        ]
      },
      {
        "heading": "Why most, but not all, Texans are served by the ERCOT grid",
        "paragraphs": [
          "The ERCOT interconnection is electrically distinct from much of the Eastern and Western Interconnections, with limited ties and operational arrangements. It serves roughly 90 percent of Texas electric load, not every Texas address. Parts of the state rely on electric systems outside ERCOT, and their market and oversight arrangements can differ.",
          "Some cities own utilities and some areas are served by electric cooperatives rather than competitive retail providers. A resident should check the provider and utility service territory before assuming they can select among retail plans, enter an ERCOT-specific complaint path, or use a particular wholesale-price explanation."
        ]
      },
      {
        "heading": "State authority and federal reliability oversight coexist",
        "paragraphs": [
          "Texas policy has long placed substantial responsibility for much of its intrastate electricity market with state institutions. But the broad assertion that federal regulators have no authority over Texas's grid is incorrect. ERCOT's own compliance guidance states that applicable bulk-electric-system owners and operators are subject to federal requirements and oversight involving FERC, the North American Electric Reliability Corporation, and Texas Reliability Entity.",
          "A useful distinction is between the jurisdiction for particular wholesale transactions or retail market decisions and the enforceable reliability standards applicable to qualifying facilities. The PUCT also administers Texas statutory requirements and oversees ERCOT protocols and other binding market documents. This overlapping framework should be described issue by issue, not with a blanket 'exempt from all federal regulation' claim."
        ]
      },
      {
        "heading": "Who sets retail bills and electricity-market rules?",
        "paragraphs": [
          "In retail-choice areas, customers often select a retail electric provider and contract plan while a transmission-and-distribution utility maintains physical delivery service. Contract rate terms, usage, regulated delivery charges, taxes and fees can all contribute to an actual bill. It is inaccurate to say ERCOT directly sets what each household must pay.",
          "PUCT rules and state laws govern key aspects of retail competition, customer protections, and utility regulation. In municipal and cooperative territories, rates and governance may involve the utility's governing board and different statutory arrangements. Start by identifying the utility type, then read the applicable tariff or terms before comparing providers or filing a complaint.",
          "Wholesale prices can affect costs passed through contracts or utility procurement, but consumers should distinguish spot-market movements from fixed-rate retail plans. A statewide price headline without a contract description is not a reliable estimate of a particular Texan's bill."
        ]
      },
      {
        "heading": "Oil, gas, and pipeline regulation are separate from electric-grid dispatch",
        "paragraphs": [
          "Railroad Commission records concern many state oil-and-gas production and pipeline matters, including permits and compliance. PUCT and ERCOT information concern different portions of the electricity sector. The agencies interact indirectly because natural gas is a major power-generation fuel, but a gas-well permit does not authorize ERCOT to dispatch an electric generator.",
          "Energy policy discussions should specify whether the question is about upstream fuel production, gas transportation, a generating plant, an electric transmission line, utility customers, or the overall grid. Each can involve more than one regulator and additional environmental, federal or local legal obligations."
        ]
      },
      {
        "heading": "Reliability involves both physical equipment and market incentives",
        "paragraphs": [
          "Grid reliability depends on generation availability, demand forecasts, transmission constraints, weatherization, fuel supply, and operator procedures. A legislative proposal that funds dispatchable capacity addresses a different mechanism from a rule governing generator maintenance, transmission upgrades, or emergency conservation communications.",
          "When evaluating a reliability proposal, ask which failure mode it targets, which entity must comply, how the cost is recovered, and what public record will demonstrate completion. Do not assume that installing one type of generation or changing one pricing mechanism eliminates every potential outage cause.",
          "ERCOT publishes system conditions and market reports; PUCT posts rulemaking, orders and meetings; and the Legislature publishes bills and committee testimony. The strongest analysis traces a proposal to those records rather than repeating generalized grid talking points."
        ]
      },
      {
        "heading": "How legislation and appointments affect energy policy",
        "paragraphs": [
          "The Legislature may amend the Public Utility Regulatory Act and other state statutes, create reporting requirements, change financing mechanisms, or define the scope of agencies' responsibilities. The governor and state appointment processes can affect leadership and oversight. Proposed legislation is not binding law simply because it passed a committee or received a news conference.",
          "Use Texas Legislature Online to see a bill's filed text, amendments, committee referrals, votes and final status. Then check the PUCT docket or rulemaking adopted under that law. A new statute may require agencies to develop implementation rules before a practical change reaches the market."
        ]
      },
      {
        "heading": "A source-first checklist for an energy-policy claim",
        "bullets": [
          "Identify the issue precisely: retail customer pricing, wholesale dispatch, power-plant permitting, oil-and-gas activity, line maintenance, or reliability compliance.",
          "Read the responsible body's official statute, rule, tariff, docket, protocol or hearing record.",
          "Verify whether the location is in the ERCOT service region and whether the customer has retail choice.",
          "Separate proposals and legislative testimony from laws, adopted orders and actual enforcement actions.",
          "Compare the claimed cost or benefit with the dated filing and explain what the evidence does not show.",
          "Check which layer of state and federal oversight applies instead of saying either one has no role."
        ]
      },
      {
        "heading": "What to monitor after a major policy announcement",
        "paragraphs": [
          "A durable energy-policy guide should show how to follow the outcome, not merely recap a press release. Look for the enacted bill and effective date, agency rulemaking notice, docket filings, published ERCOT protocols or compliance deadlines, and any independent audit or enforcement report.",
          "Use official meeting archives and public data where available. Note whether a quoted forecast concerns summer reserves, winter resources, fuel availability or long-term demand; these are distinct analytical products. For future coverage, link to the primary document and preserve the date of the forecast rather than presenting an older scenario as newly issued."
        ]
      }
    ],
    "faq": [
      {
        "q": "Is the Railroad Commission responsible for Texas railroads today?",
        "a": "No. Despite its historical name, the Railroad Commission now primarily regulates oil and gas, specified pipeline matters, and other assigned energy functions; rail oversight was transferred to other agencies."
      },
      {
        "q": "Does ERCOT set my household electricity price?",
        "a": "ERCOT administers wholesale-market and grid functions in its region. Your billed price depends on the retail contract or utility tariff, delivery charges, usage and applicable rules. ERCOT is generally not your retail electricity provider."
      },
      {
        "q": "Is the ERCOT grid exempt from every federal regulation?",
        "a": "No. ERCOT's own compliance guidance describes federal reliability oversight of qualifying bulk-electric-system facilities by FERC, NERC and Texas RE. The applicable authority depends on the issue and facility."
      },
      {
        "q": "Who oversees ERCOT?",
        "a": "The Public Utility Commission of Texas has jurisdiction over ERCOT activities under state law, and the Texas Legislature establishes the legal framework. ERCOT has a board and technical stakeholder processes."
      }
    ],
    "sources": [
      {
        "label": "ERCOT — Governance and PUCT Oversight",
        "url": "https://www.ercot.com/about/governance"
      },
      {
        "label": "ERCOT — Compliance in ERCOT",
        "url": "https://www.ercot.com/mktrules/compliance"
      },
      {
        "label": "ERCOT — About the Organization",
        "url": "https://www.ercot.com/about"
      },
      {
        "label": "Railroad Commission — Authority and Jurisdiction",
        "url": "https://www.rrc.texas.gov/about-us/faqs/rrc-authority-and-jurisdiction"
      },
      {
        "label": "Public Utility Commission of Texas",
        "url": "https://www.puc.texas.gov/"
      },
      {
        "label": "Texas Legislature Online",
        "url": "https://capitol.texas.gov/"
      }
    ],
    "related": [
      "texas-grid-ercot-explained",
      "texas-energy-economy-overview",
      "texas-water-rights-explained"
    ],
    "cta": {
      "label": "See Texas Energy and Grid Reporting",
      "href": "/news"
    }
  },

  "county-appraisal-districts-explained": {
    updated: "2026-05-15",
    intro: [
      "Your County Appraisal District (CAD) is the single most consequential government office most Texans never visit. It sets the value every taxing unit uses to bill you — and the protest process is your only legal recourse.",
    ],
    sections: [
      {
        heading: "What a CAD Does",
        bullets: [
          "Sets the January 1 market value of every property in the county.",
          "Maintains exemption applications and the homestead roll.",
          "Runs the Appraisal Review Board (ARB) that hears protests.",
        ],
      },
      {
        heading: "Your Statutory Rights",
        bullets: [
          "Right to written notice when value rises over $1,000.",
          "Right to inspect the evidence the CAD will use against you.",
          "Right to protest on market value AND on 'equal and uniform' grounds.",
          "Right to appeal an ARB decision to state district court.",
        ],
      },
    ],
    faq: [
      {
        q: "Who pays for the CAD?",
        a: "The taxing units inside the county (ISDs, the county itself, cities) fund it proportionally to their levies.",
      },
      {
        q: "Can the CAD enter my property?",
        a: "Not without your permission. CAD valuations are based on exterior observation, sales data, and your improvements on file.",
      },
    ],
    sources: [
      {
        label: "Texas Comptroller — Appraisal Districts",
        url: "https://comptroller.texas.gov/taxes/property-tax/cad/",
      },
      {
        label: "Tax Code Chapter 41 (Local Review)",
        url: "https://statutes.capitol.texas.gov/Docs/TX/htm/TX.41.htm",
      },
    ],
    related: [
      "appraisal-protest-playbook",
      "texas-property-tax-guide",
      "homestead-exemption-explained",
    ],
    cta: { label: "Estimate Your Bill", href: "https://texasdefined.com/decide/property-taxes" },
  },

  "what-local-governments-control": {
    "updated": "2026-12-17",
    "editorNote": "Substantively revised November 2026 to distinguish county, municipal, school-district, and special-district authority with statutory sources and a jurisdiction-checking procedure. November 25 review adds specific decision pathways. December 17 adds current Houston-area routes to the right road-maintenance office.",
    "intro": [
      "A Texas address can fall within several governments at once. The county, a city, an independent school district, and one or more special districts can have different elected boards and legal powers. The quickest way to get a problem resolved is to identify which entity controls the service or decision, not simply which office is geographically closest.",
      "Each type of government has powers set by the Texas Constitution, state laws, and—where permitted—local charters or enabling acts. Home-rule cities have broader local self-government authority than general-law cities, but neither can ignore applicable state law. Counties operate under powers granted by law; an elected county officer's duties are not interchangeable with those of the commissioners court."
    ],
    "sections": [
      {
        "heading": "Counties: courts, jails, elected offices, and many unincorporated-area services",
        "paragraphs": [
          "The commissioners court manages much of the county's general business: budget, tax rate, county facilities, contracts, and many roads and bridges for which the county is responsible. The court is composed of the county judge and four commissioners. The sheriff, county and district clerks, and other independently elected officers carry out statutory responsibilities; the commissioners court allocates many budgets but cannot simply assume those offices' decision-making powers.",
          "County criminal justice functions include the sheriff and jail, support for trial courts, and records administration. Counties also have emergency-management and other duties under state law. The precise road or emergency-service provider at an address may be a city, special district, state agency, or contracted partner instead, so look up the responsible road authority or service area rather than relying on the word 'county.'"
        ]
      },
      {
        "heading": "Cities: municipal ordinances and services within their authority",
        "paragraphs": [
          "Municipal government ordinarily addresses local matters such as police and fire services, streets, land use and zoning where authorized, municipal utility operations, and city facilities. Services and ordinances vary: some cities use contracted fire protection or water service, and a road crossing a city may still be maintained by another entity. A city council or other municipal governing body makes policy within its legal authority.",
          "Texas Local Government Code Chapter 51 distinguishes general municipal powers and home-rule authority. Home-rule municipalities have powers of local self-government subject to constitutional and statutory limits; general-law municipalities rely on powers granted under applicable law. If a dispute concerns a permit, ordinance, or utility charge, locate the relevant city code, tariff, and agenda before assuming the county can reverse the city's decision."
        ]
      },
      {
        "heading": "School districts: trustees, superintendents, and state oversight",
        "paragraphs": [
          "Independent school districts have governing boards of trustees with management and oversight responsibilities under Texas Education Code Chapter 11. Trustees adopt policy and budgets and oversee the superintendent's implementation of district goals. An individual trustee generally cannot act for the board alone; formal board decisions require the applicable open-meeting and voting procedures.",
          "State law, the Texas Education Agency, and other education authorities also impose requirements and oversight. If a question is about the district budget or board policy, start with the elected trustees and public board materials. If it involves a state graduation requirement, school accountability rule, or another statewide mandate, identify the state rule before blaming or crediting a local board."
        ]
      },
      {
        "heading": "Special districts: powers depend on the particular district",
        "paragraphs": [
          "Municipal utility districts, emergency services districts, hospital districts, junior college districts, and other special-purpose bodies may operate alongside cities, counties, and school districts. Some are empowered to levy property taxes, charge service fees, issue debt, or provide particular services under their enabling statutes. A district's name does not by itself prove that it provides every service in a neighborhood.",
          "Look up the district's legal name, boundaries, governing board, tax notices, and service contracts. A household may pay a district property tax while receiving its water, fire, or emergency response through an arrangement with another provider. For questions about a district's authority, consult its enabling law and adopted financial records."
        ]
      },
      {
        "heading": "Tax rates, appraisals, and tax collection are separate decisions",
        "paragraphs": [
          "Texas has no state property tax. Local taxing units set rates within the legal framework and use the revenue for local services. County appraisal districts value property for the local tax system; they do not decide every taxing unit's annual budget or adopted rate. A county tax assessor-collector may collect taxes for the county and other units under agreements, but tax collection is not the same as deciding how each unit spends its revenue.",
          "The Comptroller's truth-in-taxation resources explain proposed rates, notices, no-new-revenue and voter-approval calculations, and the public information that taxing units must provide. The governing body's adopted budget and rate record determine the local policy choice. An appraisal protest and a tax-rate or spending objection follow different processes."
        ]
      },
      {
        "heading": "Who handles roads, public safety, and water at this address?",
        "paragraphs": [
          "Responsibility follows jurisdiction and ownership, not a simple city-versus-county slogan. A state highway can pass through municipal limits; a county road may lie outside an incorporated city; and utility or emergency services can be supplied by districts or contractors. Even within the same ZIP code, a resident's school district, fire district, and water provider may have different boundaries.",
          "For a road issue, begin with the roadway name and check the official city, county, or state-maintained road map. For fire or emergency services, ask the relevant city or emergency-services district for its service-area map and provider. For water and sewer, check the utility bill or water provider and any district board notices. Record the responsible entity before contacting an elected official."
        ]
      },
      {
        "heading": "Worked example: a road, a water bill and a school tax notice",
        "paragraphs": [
          "Suppose a resident sees a pothole on a numbered farm-to-market road, receives a water bill from a district and wants to protest a home's assessed value. Even near the same address, these matters may belong to different public bodies. Check TxDOT's [departmental map](https://www.txdot.gov/data-maps/reference-maps/departmental-map.html) for the state-maintained network and confirm responsibility with the district office. For a non-state road, check city and county records.",
          "Use the Houston area as a worked routing example. On a TxDOT-maintained segment, use [TxDOT’s repair form](https://www.txdot.gov/about/contact-us/report-an-issue/roadneedsrepair.html) and pin the road problem, not your home. For a street maintained by the City of Houston, use [Houston 311](https://www.houstontx.gov/311/about). For a road maintained by Harris County in an unincorporated area, [Harris County 311](https://hcus.harriscountytx.gov/HCUS-Services/Harris-County-311) lists Road Repair, then Pothole. If you cannot tell who maintains a frontage road, ramp or boundary street, ask the relevant agency to confirm the segment before filing. A Houston mailing address is not proof of who maintains a road. These are routes for nonemergency requests.",
          "Use the [TCEQ Water Districts Map Viewer](https://www.tceq.texas.gov/gis/iwudview.html) to identify potential district boundaries, then confirm the provider named on the bill and its governing documents. The map is a starting point, not proof that a district operates each connection. A water charge and district property tax are separate items.",
          "An appraisal protest normally concerns the appraisal district's valuation and appraisal review process, while objections to a taxing unit's budget or adopted rate belong to its public proceedings. Our [Texas school tax rate and district lookup guide](/news/isd-tax-burdens) provides a specific school-finance application. These examples illustrate how to identify authority; they do not establish responsibility for an actual address."
        ]
      },
      {
        "heading": "Find the accountable board in five steps",
        "bullets": [
          "Read the taxing-units list on your property-tax statement; it identifies local entities with property-tax authority over that parcel but is not a complete list of every service provider.",
          "Check the county appraisal district's taxing-unit pages and boundaries; confirm any additional MUD, ESD, or other special-district geography.",
          "Find the city or county department, school district, or special district responsible for the actual decision and service.",
          "Read that body's current budget, adopted tax-rate notice, meeting agenda, minutes, ordinance, policy, or service contract before making a claim about its authority.",
          "Contact the correct elected board or statutory officer, citing the specific record, address, date, and requested action."
        ]
      },
      {
        "heading": "Public meetings and records provide a paper trail",
        "paragraphs": [
          "Texas Government Code Chapter 551 governs many public meetings and meeting notices. Chapter 552 governs access to public information, subject to statutory exceptions and procedures. These laws make it possible to compare a public board's proposed action with recorded votes, contracts, and the documents the body actually maintains.",
          "An agenda may tell you whether an item was up for consideration; adopted minutes or an order tell you what the body decided. For a disputed spending decision, request the approved contract, relevant budget line, and meeting record from the entity that made the commitment. If a record is not already published, use that government's public-information request instructions rather than assuming the state Comptroller has every local invoice."
        ]
      },
      {
        "heading": "State law sets the outer boundaries",
        "paragraphs": [
          "A local government cannot expand its powers by describing a program as popular, nor can a county commissioner nullify a lawful municipal ordinance by personal request. State law allocates government responsibilities and sometimes reserves decisions to specialized elected officers, courts, school boards, or state agencies.",
          "That is why two superficially similar disputes can have different answers: zoning may hinge on municipal authority, school curriculum may reflect state rules and district implementation, and property taxes involve appraisal, rates, exemptions, collection, and budgets handled by different entities. The first useful question is not 'which level of government is strongest?' but 'which law and public body control this specific decision?'"
        ]
      }
    ],
    "faq": [
      {
        "q": "Can a Texas county commissioner overturn a city ordinance?",
        "a": "A county commissioner does not generally control a municipality's ordinances. Municipal authority comes from Texas law and, for home-rule cities, the local charter, subject to state and federal limits."
      },
      {
        "q": "Why are several government entities listed on one Texas property-tax bill?",
        "a": "A parcel can fall within the boundaries of a county, school district, city, and one or more special taxing districts. Each lawful taxing unit adopts its own rate; the same collector may collect for multiple units."
      },
      {
        "q": "Who controls policy for an independent Texas school district?",
        "a": "The elected board of trustees governs and oversees district management under Texas Education Code Chapter 11, while the superintendent administers operations and state law imposes additional requirements."
      },
      {
        "q": "How do I find which district provides my fire or water service?",
        "a": "Check the service-provider notice, utility bill, official district boundaries, and city or county emergency-services map. A property-tax district label alone does not always identify the contracted provider."
      }
    ],
    "sources": [
      {
        "label": "TxDOT — Road repairs on state-maintained segments",
        "url": "https://www.txdot.gov/about/contact-us/report-an-issue/roadneedsrepair.html"
      },
      {
        "label": "City of Houston — Houston 311 nonemergency services",
        "url": "https://www.houstontx.gov/311/about"
      },
      {
        "label": "Harris County — 311 road-repair service catalog",
        "url": "https://hcus.harriscountytx.gov/HCUS-Services/Harris-County-311"
      },
      {
        "label": "Texas Local Government Code Chapter 51 — Municipal Powers",
        "url": "https://tcss.legis.texas.gov/resources/LG/htm/LG.51.htm"
      },
      {
        "label": "Texas Education Code Chapter 11 — School District Governance",
        "url": "https://tcss.legis.texas.gov/resources/ED/htm/ED.11.htm"
      },
      {
        "label": "Texas Association of Counties — County Judge and Commissioners",
        "url": "https://texascountiesdeliver.org/county-officials/county-judge-and-county-commissioners/"
      },
      {
        "label": "Texas Comptroller — Property Tax System Basics",
        "url": "https://comptroller.texas.gov/taxes/property-tax/basics.php"
      },
      {
        "label": "Texas Comptroller — Truth-in-Taxation",
        "url": "https://comptroller.texas.gov/taxes/property-tax/truth-in-taxation/"
      },
      {
        "label": "Texas Government Code Chapter 551 — Open Meetings",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.551.htm"
      },
      {
        "label": "Texas Government Code Chapter 552 — Public Information",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.552.htm"
      },
      {
        "label": "TxDOT — Departmental Map and State-Maintained Routes",
        "url": "https://www.txdot.gov/data-maps/reference-maps/departmental-map.html"
      },
      {
        "label": "TCEQ — Water Districts Map Viewer",
        "url": "https://www.tceq.texas.gov/gis/iwudview.html"
      }
    ],
    "related": [
      "how-texas-counties-spend",
      "texas-property-tax-laws-explained",
      "why-texas-has-no-income-tax"
    ],
    "cta": {
      "label": "Explore Texas Government Authority",
      "href": "/texas-government"
    }
  },

  "texas-border-geography-101": {
    "updated": "2026-12-03",
    "editorNote": "December 3 review clarifies the El Paso sector geography against the CBP infrastructure assessment. Substantively revised November 2026 against IBWC treaty and boundary material, CBP Border Patrol sector information, and Texas Comptroller ports data. Prior unsupported barrier percentages and river-depth claims were removed.",
    "intro": [
      "Texas's boundary with Mexico is a river boundary, a network of communities and crossings, and a collection of different federal and state jurisdictions—not a single uninterrupted fence or one Border Patrol office. The International Boundary and Water Commission (IBWC) describes the international line along the Rio Grande from the Gulf of Mexico to El Paso and explains how treaties address the river's shifting channel.",
      "Knowing the geography changes how to interpret a claim about border security or trade. A report about a bridge in Laredo involves a designated port of entry; a report about an area between crossings concerns a different federal operating mission. Likewise, the Rio Grande's depth, accessibility, flood risk and ownership conditions differ by reach and season. This guide shows which official maps and records can answer those location-specific questions."
    ],
    "sections": [
      {
        "heading": "Where the Texas–Mexico boundary runs",
        "paragraphs": [
          "The IBWC identifies approximately 1,255 miles of the international boundary following the Rio Grande from the Gulf of Mexico to El Paso/Ciudad Juárez. State publications sometimes round this figure differently. That is the treaty-defined border reach, not a claim that every mile is navigable, fenced, or accessible to the public. A line on a regional map is not a public right-of-way across adjacent ranchland.",
          "Treaties and boundary commissions establish the international line and procedures for river changes. The 1889 commission arrangement and later 1970 boundary treaty address river-course and territorial questions. To determine the legally recognized line in a specific place, rely on IBWC boundary materials rather than assumptions about whichever bank or channel is visible on a particular day."
        ]
      },
      {
        "heading": "The five Border Patrol sectors associated with Texas",
        "paragraphs": [
          "U.S. Customs and Border Protection identifies five southwest Border Patrol sectors serving parts of Texas: El Paso, Big Bend, Del Rio, Laredo and Rio Grande Valley. The CBP Texas tactical-infrastructure assessment describes the majority of the El Paso Sector as lying in New Mexico; the other four named sectors are entirely in Texas. The sector is not a synonym for the city of El Paso. Sector boundaries describe operational responsibilities and may not match counties, congressional districts, or municipal boundaries.",
          "El Paso and its neighboring New Mexico region form a major binational metropolitan area. Big Bend covers sparsely populated stretches of West Texas, including remote desert and mountain regions. Del Rio includes border areas around Del Rio and Eagle Pass. The Laredo Sector covers the corridor around Laredo and adjacent communities, and the Rio Grande Valley Sector covers southeastern Texas border areas. Official sector pages and maps give more precise boundaries and station assignments than these regional descriptions."
        ]
      },
      {
        "heading": "Ports of entry are not the same as areas between ports",
        "paragraphs": [
          "CBP's Office of Field Operations manages inspection at designated ports of entry. The U.S. Border Patrol is responsible for patrolling areas between ports. That division matters when discussing commercial trucks, pedestrian crossings, asylum procedures, interdiction, inspection queues or encounters. A statistic about apprehensions between ports cannot be substituted for a statistic about travelers or cargo processed at official bridges.",
          "Texas has multiple land crossings serving pedestrians, passenger vehicles, trains and commercial freight. Crossing hours, lane eligibility, bridge restrictions and temporary closures are operational details that can change. Travelers and logistics businesses should verify the current official CBP port information and the relevant bridge operator rather than treating a historical guide as a live crossing schedule."
        ]
      },
      {
        "heading": "Laredo's trade role, with the year attached",
        "paragraphs": [
          "The Texas Comptroller's 2024 port report identifies Laredo as a major land trade gateway, including the World Trade Bridge, Colombia Solidarity Bridge, Gateway to the Americas Bridge and Juárez–Lincoln International Bridge. The port complex includes crossings with different commercial and passenger functions; it is not accurate to describe one bridge as handling every type of traffic.",
          "The Comptroller reported 2024 Laredo totals and shares based on its economic-data series. Those numbers should be labeled by year because trade, truck crossings and value can shift. A 'busiest' ranking also requires stating what is measured—cargo value, trucks, total vehicles, or people. For current operations, check official Customs and Border Protection and local port resources rather than reusing a 2024 count as today's figure."
        ]
      },
      {
        "heading": "El Paso, Eagle Pass, Del Rio and the Rio Grande Valley are different crossing systems",
        "paragraphs": [
          "El Paso–Ciudad Juárez has multiple busy crossings in an urban setting. Del Rio and Eagle Pass have bridges and facilities with distinct local road networks. The Rio Grande Valley contains a distributed group of border towns and ports, with varying pedestrian, passenger and commercial roles. Border crossings affect local traffic and international logistics differently depending on surrounding infrastructure.",
          "When someone asks whether a bridge is 'open,' first identify its exact name, mode of travel and direction. A port may be open for one class of traffic but not another. A queue at a commercial bridge says little about pedestrian processing at a different crossing, even when both serve the same city."
        ]
      },
      {
        "heading": "Water management and boundary management are related but different",
        "paragraphs": [
          "The IBWC works under binational treaties concerning international boundary and water matters, including aspects of the Rio Grande and shared reservoirs. The 1906 convention addresses water deliveries in the El Paso–Juárez reach, while the 1944 treaty addresses allocations and construction or operation of international water projects in other reaches. These arrangements are not evidence that the entire river maintains one uniform depth or flow.",
          "Flow varies with upstream storage, irrigation withdrawals, weather, flood events, location and season. Claims such as 'the river is walkable in the Big Bend region' or 'the water is always deep below a reservoir' can be dangerous when detached from actual conditions. Current hydrologic and flood guidance should be checked with appropriate water and emergency-management authorities; this guide makes no crossing-safety prediction."
        ]
      },
      {
        "heading": "Barrier coverage requires a dated definition and map",
        "paragraphs": [
          "A claim that exactly one-third of the border is fenced cannot be verified without defining what counts as a barrier, the date of the inventory, the geography included, and the source. Physical infrastructure can include different designs, gaps, roads, levees, gates, surveillance systems and natural obstacles. A single percentage hides those differences and can become outdated as construction or repair changes.",
          "CBP publishes environmental assessments and project notices describing proposed and existing infrastructure in named sectors. Such documents can help establish where a project is planned, maintained or evaluated, but a proposal is not proof of completed construction. Compare a dated completion notice or official asset inventory with a specific location before saying a stretch has a finished barrier."
        ]
      },
      {
        "heading": "State and federal roles should not be conflated",
        "paragraphs": [
          "Federal agencies perform immigration enforcement, customs inspection and Border Patrol operations according to federal law. Texas DPS and the Texas Military Department have state missions that can include border-related law enforcement, surveillance, support and emergency operations. Their involvement does not turn a state unit into the federal port inspection authority or erase legal limits on either government.",
          "An announcement about a state deployment is not necessarily evidence of an additional federal Border Patrol station or a changed international crossing rule. Check the agency, legal authority, assigned mission, operation date and relevant location. Distinguish a deployment of personnel from the opening of a legal port of entry or the completion of construction."
        ]
      },
      {
        "heading": "How to investigate a border-geography claim",
        "bullets": [
          "Identify the precise crossing, town, river reach or Border Patrol sector; avoid conclusions from a generic 'Texas border' label.",
          "Use IBWC treaty and boundary materials for the international line and binational water-management context.",
          "Use CBP sector maps for between-port patrol jurisdictions and CBP port information for designated crossing operations.",
          "Label economic and crossing counts by year, measurement type and source; do not infer a present-day queue from a past annual series.",
          "Verify whether a barrier claim is a proposal, maintenance project, construction award or independently documented completed installation.",
          "Use current flood and water condition guidance for river hazards, not a historical assertion about the river's depth.",
          "Separate state DPS or military-support actions from CBP immigration and customs responsibilities."
        ]
      },
      {
        "heading": "Read crossing and trade data as separate records",
        "paragraphs": [
          "CBP's official border-wait-time service identifies reported waits by port, direction and traffic category. These operational estimates can change and are not annual cargo or passenger totals. Check the specific official source before relying on any current travel information.",
          "For a historical comparison, record the source, reporting period and type of measure. The [border policy guide](/news/texas-border-policy-full-guide) distinguishes CBP statistics from Texas program reports."
        ]
      }
    ],
    "faq": [
      {
        "q": "Is all of the Texas border a fence?",
        "a": "No. Infrastructure varies greatly. A precise coverage percentage requires a dated, defined official inventory; the river and existing terrain are not equivalent to a continuous fence."
      },
      {
        "q": "Are ports of entry operated by the Border Patrol?",
        "a": "CBP's Office of Field Operations conducts inspection at ports of entry, while the U.S. Border Patrol patrols between ports. Both are within CBP but have different duties."
      },
      {
        "q": "Does the El Paso Border Patrol Sector cover only Texas?",
        "a": "No. CBP's El Paso Sector includes geography in New Mexico as well as West Texas."
      },
      {
        "q": "Is the Rio Grande safe to cross on foot in remote Texas?",
        "a": "River flow and hazards change with location and conditions. This page does not assess safe crossings; consult current official flood, water and public-safety guidance."
      },
      {
        "q": "What does a 'busiest border crossing' claim mean?",
        "a": "Check whether it measures cargo value, trucks, vehicles, pedestrian crossings or total travelers and specify the reporting year and exact port."
      }
    ],
    "sources": [
      {
        "label": "International Boundary and Water Commission — About the Boundary",
        "url": "https://www.ibwc.gov/about-us/"
      },
      {
        "label": "IBWC — official U.S.–Mexico continental boundary map (PDF)",
        "url": "https://www.ibwc.gov/wp-content/uploads/2023/06/US-Mx_Boundary_Map.pdf"
      },
      {
        "label": "International Boundary and Water Commission — Treaties",
        "url": "https://www.ibwc.gov/treaties/"
      },
      {
        "label": "U.S. Customs and Border Protection — Border Patrol Sectors",
        "url": "https://www.cbp.gov/border-security/along-us-borders/border-patrol-sectors"
      },
      {
        "label": "Texas Comptroller — Port of Laredo, 2024",
        "url": "https://comptroller.texas.gov/economy/economic-data/ports/2024/snap-laredo.php"
      },
      {
        "label": "Texas Military Department — Border Operations",
        "url": "https://tmd.texas.gov/border-operation"
      },
      {
        "label": "CBP — Texas Tactical Infrastructure Environmental Assessment",
        "url": "https://www.cbp.gov/sites/default/files/documents/Texas%20TIMR%20Final%20EA%20and%20FONSI.pdf"
      },
      {
        "label": "CBP — Border wait times",
        "url": "https://bwt.cbp.gov/viewAllPorts"
      }
    ],
    "related": [
      "texas-border-policy-full-guide",
      "border-security-state-role",
      "texas-water-rights-explained"
    ],
    "cta": {
      "label": "Explore Texas Border Policy",
      "href": "/texas-border-security"
    }
  },

  "texas-school-finance-explained": {
    "updated": "2026-12-17",
    "editorNote": "December 3 revision distinguishes compression effects on funding shares and charter applicability. Substantively revised November 2026 to reflect the current Education Code Chapter 48 funding framework, TEA Summary of Finances and the distinction between formula entitlement, local tax collections and recapture. Unsupported statewide recapture-dollar claims removed. December 17 adds a worked district budget-revision comparison.",
    "intro": [
      "Texas public-school finance combines state funding formulas, local property taxes and different program allotments. Two districts can adopt similar tax rates yet receive different revenue per student because their enrollment, attendance, student needs, property wealth, debt and statutory formula entitlements differ. A single statewide spending-per-pupil number does not explain a district's actual finances.",
      "The Foundation School Program (FSP), established in Texas Education Code Chapter 48, is a central mechanism for calculating many school districts' operating resources. The Texas Education Agency publishes district-specific Summary of Finances (SOF) reports showing the figures behind those calculations. A credible comparison starts with a district's own year and report rather than the slogan 'Robin Hood' or an unexplained statewide dollar total."
    ],
    "sections": [
      {
        "heading": "The Foundation School Program is a formula entitlement, not a blank check",
        "paragraphs": [
          "Chapter 48 describes the Foundation School Program as a two-tier structure intended to provide a basic educational program and an opportunity for an enriched program, with separate facilities-related provisions. Formula rules take account of student attendance, programs and district characteristics. The district's legal entitlement is calculated under statute and appropriation; it is not simply the number of enrolled students multiplied by a generic rate.",
          "TEA administers state aid under the law. The Legislature changes statutes and appropriations; districts supply and certify relevant data; public reports are updated as final information becomes available. Any news article using a current basic-allotment figure should identify the school year and cite the relevant Chapter 48 provision, not reuse a number from a previous legislative session."
        ]
      },
      {
        "heading": "Average daily attendance differs from enrollment",
        "paragraphs": [
          "Many FSP calculations use average daily attendance, or ADA, rather than a raw enrollment count. Attendance is measured over the relevant period and subject to TEA reporting rules. A district with the same number of enrolled students as its neighbor can have a different ADA figure and therefore a different calculated entitlement.",
          "Weighted average daily attendance, or WADA, is a derived funding measure that accounts for particular allotments under the formula. TEA's Summary of Finances distinguishes ADA, WADA, property values, rates and other funding factors. Do not divide a district's entire budget by ADA and claim that the result is the statutory basic allotment; that ratio mixes categories and funding sources."
        ]
      },
      {
        "heading": "Basic and additional allotments serve different student needs",
        "paragraphs": [
          "Education Code §48.051 defines the basic allotment calculation for eligible average daily attendance, subject to statutory adjustments. Other provisions support programs or district circumstances, such as special education, career and technology education, compensatory education, bilingual education, transportation, or small and mid-sized district adjustments as applicable.",
          "The amount and eligibility can change by school year and by legislative amendment. Special education provisions were amended by 2025 legislation, including transition provisions for the 2026–2027 period. The useful question is not whether one district receives 'extra money' in the abstract but which statutory allotment applies, what conditions must be met, and which report documents the calculation."
        ]
      },
      {
        "heading": "The state share and local share fit together",
        "paragraphs": [
          "Chapter 48 financing provisions identify each district's formula funding entitlement and the corresponding local funding component. Property tax capacity and other statutory inputs affect how much of the entitlement is financed locally and how much the state pays. The available school fund and other components have separate accounting roles; TEA explains that certain per-capita distributions are a method of financing FSP, not an unrelated bonus.",
          "A statewide share quoted in a campaign speech may conceal large district-level variation. Read the district SOF for the specific year, identify the formula entitlement and local-share amount, and then inspect actual state aid payments. A projected formula worksheet, the adopted operating budget and audited year-end results need not match exactly."
        ]
      },
      {
        "heading": "Recapture applies to particular property-wealth situations",
        "paragraphs": [
          "Recapture refers to statutory mechanisms by which property-wealthy districts may have to reduce excess local revenue available under the equalized school-finance system. The procedures and amounts depend on the governing law and a district's property wealth, tax collections, formula entitlement and other inputs. It is misleading to claim every property-tax dollar above a uniform amount automatically leaves every district.",
          "Texas Education Code Chapter 49 describes equalization arrangements and recapture mechanisms. Public discussion often calls this 'Robin Hood,' but that label alone does not explain the funding calculation. A particular recapture figure should be taken from the same school year's district data, not from an unrelated state's or year's total. Keep operating (maintenance-and-operations) tax discussions distinct from debt-service issues."
        ]
      },
      {
        "heading": "Operating budgets and bond debt are not the same fund",
        "paragraphs": [
          "School district property-tax discussions distinguish maintenance-and-operations (M&O) taxes from interest-and-sinking (I&S) debt-service taxes. M&O is connected to ongoing operations and the school-finance formula. I&S is tied to authorized debt service and does not operate as a free substitute for general classroom spending.",
          "A bond election may authorize school facility debt, but voter authorization is not identical to the immediate receipt or expenditure of the entire proposed amount. When comparing tax burdens, examine the district's tax notices and adopted rates, bond maturity schedules, debt outstanding and actual project spending. Texas school finance policy and local property-tax appraisal are related but separate decisions."
        ]
      },
      {
        "heading": "Where to find the numbers for your district",
        "paragraphs": [
          "TEA's Summary of Finances reports contain district-level ADA and WADA, funding entitlements, local property values, tax rates and collections, and projected state aid. Several reports may be issued during a school year as inputs are revised. The exact SOF version and certification date matter when a figure changes.",
          "Start with TEA's FSP and Summary of Finances pages, then locate your district's adopted budget, current tax-rate documents, official board minutes and annual audit or financial accountability reports. Write down the district number and fiscal or school year. Comparing a 2025–2026 forecast for one district with a 2026–2027 audited result from another is not an apples-to-apples analysis."
        ]
      },
      {
        "heading": "Worked example: reconcile a Leander ISD budget revision",
        "paragraphs": [
          "The [December 10, 2026 board packet](https://meetings.boardbook.org/Public/DownloadAgenda/795?meeting=772668#page=96) shows the 2026–27 original, previously amended and proposed columns for Leander ISD’s General Fund (Fund 199). Read the first two columns before attributing changes to the December proposal.",
          "Subtract previously amended total revenue of $461,999,469 from original budget revenue of $465,934,821: the plan was already $3,935,352 lower. The local-source line declined $1,028,287 and the state-source line declined $2,907,065; federal sources were unchanged at $2,757,000. The two declines add back to the total change. The December item itself proposed no additional Fund 199 revenue change in this table.",
          "These are fund-level budget estimates, not money received or spent, and the amended-column change does not by itself explain the cause. The state-source line is not a standalone TEA aid payment or Tier One entitlement. Use the same-year TEA Summary of Finances to check the formula claim; use the board minutes to verify adoption of a proposed amendment, and use the year-end financial report for actual results."
        ],
        "table": {
          "headers": [
            "Fund 199 revenue",
            "Original budget",
            "Previously amended budget"
          ],
          "rows": [
            [
              "Local sources",
              "$340,798,514",
              "$339,770,227"
            ],
            [
              "State sources",
              "$122,379,307",
              "$119,472,242"
            ],
            [
              "Federal sources",
              "$2,757,000",
              "$2,757,000"
            ],
            [
              "Total",
              "$465,934,821",
              "$461,999,469"
            ]
          ]
        }
      },
      {
        "heading": "Why equal tax rates can produce different school services",
        "paragraphs": [
          "The statutory formula recognizes different student needs, program requirements, local revenue and facilities circumstances. Two districts charging the same nominal M&O rate may have different taxable values per student and different state-aid calculations. They may also make different spending choices in payroll, facilities, transportation and services, subject to applicable law.",
          "That does not demonstrate by itself that a district is efficient, wasteful or legally underfunded. A rigorous comparison adjusts for the fiscal year, student mix, ADA, regional costs where relevant, fund categories and local debt. It should connect dollars to documented services and outcomes rather than treat a high or low per-student total as self-explanatory."
        ]
      },
      {
        "heading": "How Texans can verify a school-finance claim",
        "bullets": [
          "Identify the district name/number and the specific school year, and retrieve TEA's corresponding Summary of Finances.",
          "Separate the Chapter 48 formula entitlement, state share, local share and any Chapter 49 recapture entry.",
          "Check whether figures are based on average daily attendance, weighted attendance, total enrollment, or district property wealth.",
          "Distinguish M&O operations from I&S bond-debt service and identify any restricted funding.",
          "Match a legislative proposal to the enacted statute and its effective date; the published TEA formula may have changed.",
          "Compare projections with adopted budgets and the audited financial report, labeling which version each number came from.",
          "Record direct source links, page/report date and calculations so another reader can reproduce the finding."
        ]
      },
      {
        "heading": "Limitations and interpretation",
        "paragraphs": [
          "This guide is not a current recapture ledger for every district and does not claim a statewide recapture total without a verified school-year report. A public-policy analysis should state exactly which formula, school year and accounting basis it uses. Statutory allotments can change, and temporary provisions may affect the next cycle.",
          "The strongest reader service is to show a district's official SOF beside its public board budget and explain which governmental body controls each decision. Texas Education Code Chapters 48 and 49, TEA's FSP materials and the local board's adopted financial records provide the essential evidence."
        ]
      },
      {
        "heading": "2026 final compression rates and actual district tax rates",
        "paragraphs": [
          "TEA issued final 2026 maximum compressed rates, superseding the preliminary August 5 figures, and described updating Summary of Finances calculations before September FSP payments. An MCR is a formula-related rate, not the district's complete adopted tax rate or a particular taxpayer's bill. TEA’s June 18 guidance explains that Tier One compression shifts the balance between state and local funding shares without changing the total Tier One entitlement. Its August 27 final rate notice does not apply to open-enrollment charter schools.",
          "Compare the final MCR notice, the district's adopted M&O and I&S rates, the relevant year's SOF and financial reports. Separate projected entitlements from actual collections. See the [school tax data guide](/news/isd-tax-burdens) and [property tax policy guide](/issues/texas-property-tax-relief) for related context."
        ]
      }
    ],
    "faq": [
      {
        "q": "Does the basic allotment equal a district's entire spending per student?",
        "a": "No. The basic allotment is a defined part of a statutory funding formula. A district's actual spending includes additional funding categories, local resources, restricted funds and other costs."
      },
      {
        "q": "What is average daily attendance in Texas school finance?",
        "a": "ADA is an attendance-based measure used for many Foundation School Program calculations; it differs from total enrollment and should be identified by school year."
      },
      {
        "q": "Do all Texas school districts send some property tax revenue through recapture?",
        "a": "No. Recapture depends on the statutory equalization framework, district property wealth and actual financing calculations. Check a district's current year Chapter 49 status and financial reports."
      },
      {
        "q": "Are school bond taxes the same as maintenance-and-operations taxes?",
        "a": "No. Debt-service I&S taxes and operating M&O taxes have different authorized purposes. Keep those fund categories separate in taxpayer comparisons."
      },
      {
        "q": "Where can I verify a district's funding formula calculation?",
        "a": "Use TEA's official Summary of Finances report and Foundation School Program materials for the specific district and school year, then compare with district budgets and audits."
      }
    ],
    "sources": [
      {
        "label": "Leander ISD trustees — December 10, 2026 FY27 Budget Amendment #5, Fund 199 comparison (packet p. 96)",
        "url": "https://meetings.boardbook.org/Public/DownloadAgenda/795?meeting=772668#page=96"
      },
      {
        "label": "Texas Education Code Chapter 48 — Foundation School Program",
        "url": "https://tcss.legis.texas.gov/resources/ED/htm/ED.48.htm"
      },
      {
        "label": "Texas Education Code Chapter 49 — Local Revenue Equalization",
        "url": "https://tcss.legis.texas.gov/resources/ED/htm/ED.49.htm"
      },
      {
        "label": "Texas Education Agency — Foundation School Program",
        "url": "https://tea.texas.gov/about-tea/state-funding/foundation-school-program/foundation-school-program"
      },
      {
        "label": "Texas Education Agency — Summary of Finances",
        "url": "https://tea.texas.gov/finance-and-grants/state-funding/foundation-school-program/summary-of-finances"
      },
      {
        "label": "Texas Education Agency — Per Capita Rates / Available School Fund",
        "url": "https://tea.texas.gov/about-tea/state-funding/additional-finance-resources/capita-rates"
      },
      {
        "label": "Texas Comptroller — Property Tax Basics",
        "url": "https://comptroller.texas.gov/taxes/property-tax/basics.php"
      },
      {
        "label": "TEA — June 18, 2026 funding implications of compression",
        "url": "https://tea.texas.gov/taa-letters/tax-year-2026-maximum-compressed-tax-rates"
      },
      {
        "label": "TEA — Final 2026 maximum compressed tax rates",
        "url": "https://tea2.tea.texas.gov/taa-letters/final-maximum-compressed-tax-rates-mcr-and-adoption-tax-rate-tax-year-2026"
      },
      {
        "label": "TEA — HB 2 funding formula implementation",
        "url": "https://tea.texas.gov/taa-letters/house-bill-2-hb-2-implementation-foundation-school-program-fsp-funding-formula-changes"
      }
    ],
    "related": [
      "texas-school-board-powers",
      "school-choice-esa-guide",
      "texas-property-tax-laws-explained"
    ],
    "cta": {
      "label": "See Official TEA School Finance Reports",
      "href": "https://tea.texas.gov/about-tea/state-funding/foundation-school-program/foundation-school-program"
    }
  },

  "texas-political-terminology": {
    "updated": "2026-12-17",
    "editorNote": "Substantively expanded November 2026 as a practical interpretation guide to Texas legislative and election terminology. Definitions checked against Texas Legislative Council, House and Secretary of State glossaries; historic date remains unchanged.",
    "intro": [
      "A Texas political headline can use familiar words that describe very different legal steps. A bill 'filed' is not a law passed, a 'committee substitute' can replace the text voters first read, and a 'proposition' on a ballot is not necessarily a constitutional amendment. Those distinctions determine whether a news report accurately describes what government has done.",
      "This is a working guide for reading official Texas legislative and election records. It focuses on terms that change the meaning of a headline, with a practical way to verify each in Texas Legislature Online, chamber journals, the Texas Legislative Council glossary and Secretary of State election records. For a broader subject dictionary, KTR maintains a separate /glossary."
    ],
    "sections": [
      {
        "heading": "Filed, referred and reported from committee",
        "paragraphs": [
          "Filing means a member has introduced a legislative proposal under the applicable chamber rules. A filed bill can be assigned a bill number and available text without anyone else endorsing its contents. 'Referred' describes assignment to a committee; it does not certify that a hearing has been scheduled or a vote has occurred.",
          "A committee may consider the proposal, take testimony, adopt amendments or recommend a substitute and issue a report. A favorable committee report signals progress toward another stage, not passage into law. TLO's official history identifies referral, meetings, report dates and later floor actions. When a headline says a bill 'advanced,' name the actual recorded action."
        ]
      },
      {
        "heading": "Bill, joint resolution and constitutional amendment",
        "paragraphs": [
          "A bill is a proposed act of legislation. A joint resolution serves different purposes, including proposing a constitutional amendment when the relevant constitutional procedures apply. A constitutional amendment in Texas requires the specified legislative vote and later voter approval on a ballot proposition; it does not become part of the constitution because a single chamber announces support.",
          "The Texas Legislative Council's glossary distinguishes these instruments. The exact session and measure prefix matter because a House bill, Senate bill and joint resolution can address similar subjects but have different procedural paths. Voters should check the enrolled or adopted language and any ballot order before comparing a campaign summary with the actual legal proposal."
        ]
      },
      {
        "heading": "Committee substitute and floor amendment",
        "paragraphs": [
          "A committee substitute is a recommended complete replacement text for a bill or resolution within the relevant subject, rather than a minor amendment to one sentence. The introduced bill may therefore differ substantially from the version that advances. A floor amendment is proposed while a chamber considers a measure according to that chamber's rules.",
          "To compare promises with action, open the introduced text, committee substitute, floor amendments and final enrolled version. Identify the version date and chamber. A news article that quotes a provision from the original filing but does not inspect a later substitute can be materially misleading."
        ]
      },
      {
        "heading": "Calendar, point of order and passage",
        "paragraphs": [
          "Chamber calendars identify measures scheduled for consideration according to House or Senate procedures. The House Calendars Committee is important to floor scheduling, but a favorable committee report does not guarantee a proposal will be selected. A point of order is a procedural objection raising a claimed rules violation; its consequences depend on the relevant rule and the presiding officer's handling.",
          "A bill can fail to advance because of scheduling or procedural rules without a recorded final floor vote on the merits. 'Passed the House' means a specific chamber has approved the measure at a particular step, not that the governor has signed it. Consult the chamber journal and TLO actions for the actual disposition rather than assuming every point of order automatically kills a bill."
        ]
      },
      {
        "heading": "Concurrence, conference committee and enrolled bill",
        "paragraphs": [
          "When the House and Senate approve different versions, the originating chamber may concur in amendments or other legislative procedures may be used to reconcile differences. A conference committee is one possible route, but not a universal requirement for every enacted law. A conference report describes the negotiated proposed text under applicable rules.",
          "An enrolled bill is the final legislative text prepared after the necessary chamber approvals. Governor action and effective-date provisions must still be checked. 'Enrolled' should not be used interchangeably with 'effective'; those are different milestones and can occur on different dates."
        ]
      },
      {
        "heading": "Read one action history from calendar to effective date",
        "paragraphs": [
          "The official [89th Second Called Session HB 8 history](https://capitol.texas.gov/billlookup/History.aspx?Bill=HB8&LegSess=892) records a public-school accountability bill. Read the date and action columns together; the [official stages page](https://capitol.texas.gov/billlookup/BillStages.aspx?Bill=HB8&LegSess=892) is a second way to navigate its record. This historical example demonstrates terminology, not an interpretation of a current school obligation."
        ],
        "table": {
          "headers": [
            "Recorded milestone",
            "What it establishes"
          ],
          "rows": [
            [
              "August 24–26, 2025: committee report sent to Calendars, then Major State Calendar and House passage as amended",
              "Calendar placement and one chamber’s passage are separate actions. Engrossment on August 26 reflects the House version, not the final enactment."
            ],
            [
              "September 3, 2025: House concurred in Senate amendments; bill reported enrolled",
              "The House accepted the Senate changes in this case. The enrolled version is the resulting legislative text, not a governor signature."
            ],
            [
              "September 17, 2025: governor signed",
              "Read the history’s Remarks and enrolled effective-date clause: the act took effect December 4, 2025, except Section 4.020, which took effect September 1, 2026. The signature date is neither effective date."
            ]
          ]
        }
      },
      {
        "heading": "Regular session, called session and special session",
        "paragraphs": [
          "The Texas Legislature meets regularly in odd-numbered years on the schedule set by the Constitution. The governor may convene a special or called session on identified subjects. A regular session can consider a broad legislative agenda within the rules, while a special session has a call and constitutional restrictions relevant to its subject matter and duration.",
          "Readers should check the specific session identifier. A legislative proposal from an earlier session may be informative history without any present procedural status. When a reporter describes a measure as 'alive this session,' verify that it appears in the current session's bill history rather than recycling a prior bill number."
        ]
      },
      {
        "heading": "Sunset review and agency reauthorization",
        "paragraphs": [
          "Sunset review is a Texas process for periodically evaluating selected state agencies and programs under the Sunset Act and related statutes. Recommendations may include reforms, continuing an agency, or other legislative changes. A Sunset Commission recommendation is not itself an enacted repeal or new law.",
          "When coverage says an agency 'faces sunset,' identify its review schedule, the Sunset staff report, final commission recommendations and any resulting bill. Actual abolition or continuation depends on the applicable statute and legislative action. This keeps an administrative-review milestone from being confused with a legally effective change."
        ]
      },
      {
        "heading": "Election precinct, primary, runoff and general election",
        "paragraphs": [
          "A county election precinct identifies a geographic election-administration area; a legislative district identifies the voters represented by an elected office. They are not interchangeable. A primary election, party runoff, general election and special election also serve different functions under Texas election law and party nomination procedures.",
          "A runoff generally occurs when the governing voting rule requires a majority and no candidate receives the necessary votes. A special election is not the same as a runoff. The Secretary of State's official elections glossary and calendar establish precise definitions and applicable dates. When discussing a candidate, specify the election type, office, district, and whether the result is unofficial or canvassed."
        ]
      },
      {
        "heading": "Canvass, recount, contest and certified result",
        "paragraphs": [
          "A canvass is the formal compilation and review of election returns by the authorized canvassing body. A recount follows specific statutory conditions and procedures to retabulate votes; an election contest is a separate court process concerning the election's legal result. These are not the same as ordinary corrections to unofficial election-night reporting.",
          "Do not describe a news feed's election-night margin as an official certified result before the appropriate canvass. Review county election materials, Secretary of State advisories and the actual court record when disputes arise. A challenge filed in court is a claim requiring judicial action, not itself proof that the election outcome changed."
        ]
      },
      {
        "heading": "How to translate a Texas political headline into a document check",
        "bullets": [
          "Write down the measure prefix, number and session; open its official TLO status/history.",
          "For 'bill passes,' identify which chamber voted, the version, and whether any further approval is required.",
          "For 'constitutional amendment,' locate the joint resolution and verify both legislative votes and ballot approval.",
          "For 'committee approval,' inspect the report, substitute text and next procedural calendar.",
          "For 'governor signs,' check the enacted act and separate its effective date from the signature date.",
          "For 'election results,' distinguish unofficial reporting, official canvass, recount and any court contest.",
          "For 'agency sunset,' identify the staff review, recommendation, enacted continuation bill or applicable expiration provision.",
          "Keep the relevant source links and dates so readers can reproduce the conclusion."
        ]
      },
      {
        "heading": "Worked example: compare the versions of a proposal",
        "paragraphs": [
          "Imagine a filed bill would change a reporting deadline to June 1. A committee substitute changes the date to July 1, and the enrolled bill contains September 1. A headline quoting the original June 1 date would not accurately describe the final text. This is an illustrative example, not a real Texas bill.",
          "The document sequence matters particularly as prefiled proposals for a future regular session begin appearing. Prefiling does not establish passage or an effective law. Use the exact session and version in [Texas bill research](/texas-government/reference/how-to-read-a-texas-bill).",
          "For election terminology, distinguish party affiliation created through participation in a party primary from eligibility to vote in a general election. The Secretary of State's affiliation advisory explains the primary and runoff restrictions. Consult the official guidance for the relevant election."
        ]
      }
    ],
    "faq": [
      {
        "q": "Does a bill being referred to committee mean it has passed?",
        "a": "No. Referral is an early procedural step. A measure still requires the legislative approvals and other steps prescribed for its type."
      },
      {
        "q": "Is a committee substitute just a small edit?",
        "a": "No. A substitute can replace the proposed text while remaining within the required subject matter. Compare the latest substitute with the original version."
      },
      {
        "q": "Does every bill require a conference committee?",
        "a": "No. Different House/Senate versions can be handled through concurrence or other permitted processes; a conference is only one possible mechanism."
      },
      {
        "q": "Are election-night totals the same as a canvassed result?",
        "a": "No. Unofficial election-night reporting can precede the formal canvass and statutory recount or contest procedures."
      },
      {
        "q": "Does a Sunset Commission recommendation abolish an agency immediately?",
        "a": "No. A recommendation is part of the review and legislative process; the applicable law and enacted legislative actions determine the result."
      }
    ],
    "sources": [
      {"label":"Texas Legislature Online — HB 8 action history (89th Second Called Session)","url":"https://capitol.texas.gov/billlookup/History.aspx?Bill=HB8&LegSess=892"},
      {"label":"Texas Legislature Online — HB 8 stages","url":"https://capitol.texas.gov/billlookup/BillStages.aspx?Bill=HB8&LegSess=892"},
      {
        "label": "Texas Legislative Council — Legislative Glossary",
        "url": "https://tlc.texas.gov/glossary"
      },
      {
        "label": "Texas House of Representatives — Legislative Glossary",
        "url": "https://www.house.texas.gov/glossary"
      },
      {
        "label": "Texas Secretary of State — Elections 101 reference presentation",
        "url": "https://www.sos.texas.gov/sites/default/files/form-library/documents/Elections-101.pdf"
      },
      {
        "label": "Texas Legislature Online — Bills and Actions",
        "url": "https://capitol.texas.gov/"
      },
      {
        "label": "Texas Constitution Article III — Legislature",
        "url": "https://tcss.legis.texas.gov/resources/CN/htm/CN.3.htm"
      },
      {
        "label": "Texas Sunset Advisory Commission",
        "url": "https://www.sunset.texas.gov/"
      },
      {
        "label": "Secretary of State — Party affiliation questions",
        "url": "https://www.sos.texas.gov/elections/election-advisories/election-advisory-no-2020-05"
      }
    ],
    "related": [
      "how-a-bill-becomes-texas-law",
      "primary-vs-general-election",
      "texas-constitutional-amendments-guide"
    ],
    "cta": {
      "label": "Open KTR's Full Government Glossary",
      "href": "/glossary"
    }
  },

  "how-texas-counties-spend": {
    "updated": "2026-11-04",
    "editorNote": "Substantively revised November 2026. The previous generic spending-share estimates were removed because actual percentages vary by county and year. Use the cited adopted budgets and audited results for local comparisons.",
    "intro": [
      "Texas counties do not operate on one standard spending formula. A rural county with a small jail, a growing suburban county building roads, and a metropolitan county with a large court system can have very different budgets. An old chart of supposedly typical percentages cannot tell a taxpayer what any particular county actually spends.",
      "The useful question is narrower and verifiable: what did the commissioners court adopt for the fiscal year, what money may be spent from each fund, and how much was actually spent when the year ended? Texas Local Government Code Chapter 111 describes county budgeting, with different procedures depending on population and the budget method a county uses."
    ],
    "sections": [
      {
        "heading": "Who controls county spending",
        "paragraphs": [
          "The commissioners court is the county's principal governing body for county finances. It consists of the county judge and four county commissioners. It adopts the budget, sets the county property-tax rate, approves many purchases and contracts, and decides how available money is allocated among lawful county purposes. That does not mean commissioners can direct the outcome of an individual court case or override duties that state law assigns to independently elected county officials.",
          "Budget preparation is not identical statewide. Chapter 111 provides different procedures for different county populations and permits certain counties to use an appointed budget officer. The county judge is the budget officer under the statutory method applicable to many smaller counties; the county auditor has a major role under another method. Identify which subchapter your county uses before assuming a deadline or official from a different county applies."
        ]
      },
      {
        "heading": "What a county budget actually buys",
        "paragraphs": [
          "Common county functions include the sheriff and jail, criminal and civil courts, prosecutors and public defense obligations, elections and records offices, roads and bridges under county responsibility, facilities, information systems, and debt service. A county may also support public health, emergency management, parks, libraries, or other programs, but the exact scope depends on local arrangements and statutory authority.",
          "Do not interpret one department label as a complete service cost. Jail-related spending, for example, may appear under staffing, health care, food service, contracted operations, facilities, and capital construction. Court costs can be split among judicial offices, clerks, juries, indigent defense, and court security. Compare consistent classifications, not only the largest line in one department."
        ]
      },
      {
        "heading": "Find the adopted budget, amendments, and actual results",
        "paragraphs": [
          "Start with the county's official website. Search for the adopted budget for the precise fiscal year you are examining, commissioners court agendas and minutes, tax-rate adoption documents, and the annual financial report or audit. Texas Comptroller local-government transparency resources may help locate financial reporting, but the county's own adopted documents remain the starting point for what it authorized.",
          "The proposed budget, adopted budget, and audited actual spending answer different questions. A proposal is not an appropriation. An adopted appropriation authorizes spending under applicable law. A later amendment can move amounts or authorize other changes under the applicable Chapter 111 procedure. The year-end report shows results after actual transactions and accounting adjustments. Label these versions separately in any comparison."
        ]
      },
      {
        "heading": "Use the funds, not just the grand total",
        "paragraphs": [
          "County reports often separate a general fund, road-and-bridge activities, special-revenue funds, debt-service funds, and capital projects. Restrictions matter: a dedicated grant or bond-financed project cannot automatically be treated as cash available for another purpose. A large one-time construction expense may inflate a year's total without showing a permanent increase in operating costs.",
          "For a fair year-over-year comparison, use the same funds, fiscal-year dates and accounting basis. Check whether an activity moved between departments, whether a project was paid from accumulated reserves, and whether a new debt issue increased capital spending. These changes can make a percentage appear to rise or fall even when the underlying service level changed little."
        ]
      },
      {
        "heading": "Calculate spending shares from a real county's numbers",
        "paragraphs": [
          "Choose one year and one consistent total. For example, if you are evaluating the adopted general-fund budget, divide a department's general-fund appropriation by the total adopted general-fund expenditure budget for that same year, then multiply by 100. Do not mix a general-fund department numerator with an all-funds denominator or compare an adopted budget amount with an audited actual.",
          "Record the document title, page, fiscal year, category, amount, denominator, and calculation. When a budget groups multiple activities together, say so. Without that source trail, claims such as 'county jails typically consume one fifth of spending' are not meaningful statewide benchmarks and should not be published as verified Texas averages."
        ]
      },
      {
        "heading": "Where the revenue comes from",
        "paragraphs": [
          "County governments commonly rely on property taxes as a major funding source, alongside fees, grants, intergovernmental revenue, and other amounts authorized by law. Revenue composition varies. Texas has no state property tax; each eligible local taxing unit determines its own tax rate within the legal framework. The property appraisal process and the county's decision about its tax rate are separate steps.",
          "Inspect the revenue section of the same budget you used for spending analysis. Property-tax revenue growth can reflect changes in taxable value, the adopted tax rate, exemptions, and new construction. Grant revenue can have use restrictions or matching obligations. Debt proceeds are financing, not recurring operating income. These distinctions matter before describing a county as able to afford a permanent program."
        ]
      },
      {
        "heading": "Public hearings, votes, and spending changes",
        "paragraphs": [
          "Texas Local Government Code Chapter 111 requires public budget steps, including filing, inspection and hearings under the applicable subchapter. The county's exact notice requirements and timing depend on the statutory procedure. The commissioners court adopts the budget, and some versions of the statute expressly require a recorded adoption vote and specified website postings.",
          "A taxpayer can compare the published proposed budget with the adopted version, review the agenda packet for the budget hearing, and read the recorded votes. Later amendments are just as important when spending priorities change. Ask for the order or minutes authorizing an amendment rather than assuming every variation between the original budget and later financial reports was unauthorized."
        ]
      },
      {
        "heading": "Five questions worth asking before a budget vote",
        "bullets": [
          "Which fiscal year, accounting basis, and funds does the advertised total cover?",
          "How much of the proposed increase is recurring staff and operations versus one-time capital construction?",
          "Are sheriff, jail, court, and road costs broken out consistently with last year?",
          "Which revenue sources are legally restricted or depend on grants, bonds, or one-time transfers?",
          "Where are the public hearing notice, adopted budget, recorded vote, amendments, and latest audited actual figures?"
        ]
      },
      {
        "heading": "What this guide does not estimate",
        "paragraphs": [
          "This is a guide to checking a specific county's public records, not a ranking of all Texas counties. It does not claim a statewide average share for law enforcement, jails, roads, or courts, because that would require a comparable, current data set with harmonized categories and fund treatment. A county-by-county comparison should publish its source year and calculation method so a reader can reproduce it.",
          "For the legal procedures, start with Chapter 111. For the commissioner's role and the distinction between a county judge and a court, consult the Texas Association of Counties explanation. For local tax-rate and financial transparency materials, use the Texas Comptroller's resources. These sources describe the framework; the particular county's actual documents establish its numbers."
        ]
      }
    ],
    "faq": [
      {
        "q": "Does every Texas county spend the same percentage on the sheriff or jail?",
        "a": "No. Population, detention arrangements, service responsibilities, capital projects, and fund classifications differ. Calculate the share using the adopted or actual financial report of the county and year you are assessing."
      },
      {
        "q": "Who votes on a Texas county budget?",
        "a": "The county judge and four commissioners, acting as the commissioners court, adopt the county budget under the applicable Texas Local Government Code Chapter 111 process."
      },
      {
        "q": "Can a county change its budget after adoption?",
        "a": "Chapter 111 provides budget-amendment and transfer mechanisms that vary by the applicable county budgeting procedure. Review the commissioners court's recorded order and the amended budget rather than assuming the original plan never changes."
      },
      {
        "q": "Where can I verify a county's real spending?",
        "a": "Use the county's adopted budget, commissioners court minutes, and year-end financial report or audit for the same fiscal year. The Texas Comptroller's local-government transparency pages provide supplementary reporting resources."
      }
    ],
    "sources": [
      {
        "label": "Texas Local Government Code, Chapter 111 — County Budget",
        "url": "https://statutes.capitol.texas.gov/Docs/LG/htm/LG.111.htm"
      },
      {
        "label": "Texas Association of Counties — County Judge and Commissioners",
        "url": "https://texascountiesdeliver.org/county-officials/county-judge-and-county-commissioners/"
      },
      {
        "label": "Texas Comptroller — Local Government Transparency",
        "url": "https://comptroller.texas.gov/transparency/local/"
      },
      {
        "label": "Texas Comptroller — Property Tax System Basics",
        "url": "https://comptroller.texas.gov/taxes/property-tax/basics.php"
      },
      {
        "label": "Texas Comptroller — Truth-in-Taxation",
        "url": "https://comptroller.texas.gov/taxes/property-tax/truth-in-taxation/"
      }
    ],
    "related": [
      "what-local-governments-control",
      "texas-property-tax-laws-explained",
      "why-texas-has-no-income-tax"
    ],
    "cta": {
      "label": "Examine Texas Local Government Financial Reporting",
      "href": "https://comptroller.texas.gov/transparency/local/"
    }
  },

  "texas-water-rights-explained": {
    "updated": "2026-12-17",
    "editorNote": "Expanded with statutory distinctions, qualified exemptions, source pathways and worked examples. December 17 adds the San Saba permit-versus-flow example.",
    "intro": [
      "Texas regulates water according to its legal source, not simply whether it is visible above or below ground. State water in natural watercourses is generally held by the state; groundwater ownership is recognized as a real-property interest, subject to statutory and local restrictions. Rainfall before it reaches a defined watercourse can be treated differently from state water.",
      "A rancher installing a well, a city buying a supply contract and a farmer diverting from a river face different authorization requirements. Before spending money or relying on a seller's assertion about water, identify the source, proposed use and responsible regulator."
    ],
    "sections": [
      {
        "heading": "Texas water rights at a glance",
        "table": {
          "headers": [
            "Water source",
            "General legal starting point",
            "Who to contact"
          ],
          "rows": [
            [
              "Natural river or stream",
              "State water; permit or applicable statutory exemption",
              "TCEQ water rights"
            ],
            [
              "Percolating groundwater",
              "Landowner property interest; district rules and common-law limits",
              "Applicable groundwater conservation or special district"
            ],
            [
              "Diffuse runoff before reaching a watercourse",
              "Not automatically state water; circumstances matter",
              "TCEQ or qualified water-law adviser"
            ],
            [
              "Delivered public water",
              "Utility service, rate and use restrictions",
              "Local water supplier and relevant regulator"
            ]
          ]
        }
      },
      {
        "heading": "Surface water: prior appropriation and exemptions",
        "paragraphs": [
          "Texas Water Code Chapter 11 establishes the framework for state water. A water right ordinarily authorizes use under specified conditions, not ownership of the entire river. Review the permit for diversion location, authorized purpose, volume, priority date and other conditions.",
          "Priority matters during shortage: senior rights generally take precedence over junior rights. The date for a new appropriation generally relates to administrative completeness of the application. Existing authorizations and watermaster administration can complicate the practical order of delivery.",
          "Section 11.142 contains specific permit exemptions, including certain domestic and livestock uses. An exemption is not permission for unlimited commercial diversion, a large impoundment or an unrelated use. Ask TCEQ to confirm the applicable exemption for your proposed project."
        ]
      },
      {
        "heading": "Groundwater: ownership is not a guaranteed volume",
        "paragraphs": [
          "Water Code §36.002 recognizes ownership of groundwater beneath real property. It does not establish an unconditional right to produce a particular quantity. District rules may govern well spacing, permits, production, reporting and transfers. Courts also recognize limits on wasteful or malicious drainage, negligent subsidence and wells crossing property boundaries.",
          "A mineral or groundwater conveyance, lease or other title instrument may affect who owns the right. Do not assume the surface deed resolves every water interest. For property-specific decisions, review recorded instruments and the district's rules with a qualified professional."
        ]
      },
      {
        "heading": "When an exempt well still needs registration",
        "paragraphs": [
          "Under §36.117(b)(1), a district generally must exempt a well used only for domestic use or livestock or poultry if it is on a tract larger than ten acres and cannot produce more than 25,000 gallons a day. Read the full section and local rules for exceptions and other exemptions. A district can still require registration and compliance with relevant construction or spacing requirements.",
          "For example, a domestic well on a 12-acre tract designed to produce 10,000 gallons a day could qualify for the statutory permit exemption, depending on the facts and applicable district. A well on eight acres does not qualify under that particular acreage provision, though another local exemption may exist. Neither example establishes a right to sell water commercially."
        ]
      },
      {
        "heading": "How drought restrictions affect the same property differently",
        "paragraphs": [
          "A ranch may have a permitted river diversion and a groundwater well. During drought, the surface-water right may be constrained by senior rights or watermaster instructions, while the groundwater well may be subject to district drought and production rules. A household connected to a utility may face separate watering restrictions. An authorization for one source is not an exemption from restrictions on another.",
          "Check [TCEQ drought and water rights guidance](https://www.tceq.texas.gov/response/drought/waterrights.html/) and the relevant district or water supplier. Save the current permit or restriction notice; a statewide drought declaration alone does not describe every legal obligation."
        ]
      },
      {
        "heading": "San Saba example: a senior right is not a delivery forecast",
        "paragraphs": [
          "In its [September 2026 San Saba River report](https://www.tceq.texas.gov/downloads/permitting/water-rights/cf-015-c-san-saba-river-report-092026.pdf#page=5), TCEQ compared two photographs and measurements at the same FM 1311 crossing: 0.07 cubic feet per second on July 1, 2013, and 42.41 on April 29, 2026. These are two dated observations at one place. Neither is today's flow, a downstream delivery measurement or the amount any permit allows.",
          "The agency also monitored some earlier suspensions of upstream rights after priority calls. It did not find more water reaching the calling users during those suspensions; much of the flow was lost along the dry river reach. That is what makes a permit and a flow reading answer different questions: priority helps determine who may divert in a shortage; it does not tell you how much will physically reach an intake.",
          "For a San Saba diversion, keep three records together: the actual right and its priority date, any applicable TCEQ shortage order and the place and time of a recent flow reading. Compare the location of that reading with the diversion point before relying on it. This example explains a public report, not whether a particular property may divert water."
        ]
      },
      {
        "heading": "Rio Grande water and the international boundary",
        "paragraphs": [
          "The 1944 treaty allocates waters in the international reach of the Rio Grande from Fort Quitman to the Gulf of Mexico, as well as other covered rivers. The International Boundary and Water Commission maintains treaty and delivery records. Interstate or international allocation does not itself grant an individual Texas property owner a diversion permit.",
          "Use the IBWC's treaty documents and cycle-status data for an international delivery question. Use TCEQ's water-rights and watermaster resources for a Texas diversion question. See [Texas border geography](/news/texas-border-geography-101) for the river's geographic context."
        ]
      },
      {
        "heading": "Before buying land or installing a well",
        "bullets": [
          "Identify the exact property and whether a groundwater conservation district, subsidence district or other special authority covers it.",
          "Obtain the well report and available testing records; ask a licensed driller or the district about construction, spacing and registration.",
          "Read the actual water-rights permit or exemption, including volume, purpose, priority and conditions; confirm whether a change in ownership or use requires approval.",
          "Check recorded conveyances, leases, easements, water-supply contracts and any transfer restrictions.",
          "Confirm current drought rules and the expected reliability of the source before relying on it for irrigation, a business or a home."
        ]
      }
    ],
    "faq": [
      {
        "q": "Can I pump unlimited groundwater on my property?",
        "a": "No universal entitlement to a specific amount exists. Applicable district rules, title rights, statutory limitations and common-law duties may restrict production."
      },
      {
        "q": "Is every creek or spring automatically state water?",
        "a": "No. The legal classification depends on the watercourse and source. Diffuse runoff and spring water before reaching a watercourse are among the distinctions identified by TCEQ."
      },
      {
        "q": "Does a groundwater permit authorize me to take river water?",
        "a": "No. The two authorizations involve different legal frameworks."
      },
      {
        "q": "Where can I find my district?",
        "a": "Start with the TWDB groundwater conservation districts directory and confirm your property with the identified district."
      },
      {
        "q": "Who can answer a question about the specific terms of a water right?",
        "a": "The relevant district or TCEQ can explain its rules and records; seek qualified legal advice for title, disputes or proposed transfers."
      }
    ],
    "sources": [
      {
        "label": "TCEQ — San Saba River Report, September 2026, Priority Calls and FM 1311 field observations (printed p. 3)",
        "url": "https://www.tceq.texas.gov/downloads/permitting/water-rights/cf-015-c-san-saba-river-report-092026.pdf#page=5"
      },
      {
        "label": "Texas Water Code Chapter 36",
        "url": "https://tcss.legis.texas.gov/resources/wa/htm/wa.36.htm"
      },
      {
        "label": "Texas Water Code Chapter 11",
        "url": "https://tcss.legis.texas.gov/resources/WA/htm/WA.11.htm"
      },
      {
        "label": "TCEQ — Am I regulated?",
        "url": "https://www.tceq.texas.gov/permitting/water_rights/wr-permitting/wr_amiregulated.html"
      },
      {
        "label": "TWDB — groundwater and private well FAQ",
        "url": "https://www.twdb.texas.gov/groundwater/faq/faqgwm.asp"
      },
      {
        "label": "TWDB — groundwater conservation districts",
        "url": "https://www.twdb.texas.gov/groundwater/conservation_districts/"
      },
      {
        "label": "IBWC — treaties",
        "url": "https://www.ibwc.gov/treaties"
      },
      {
        "label": "IBWC — Mexico deliveries cycle status",
        "url": "https://www.ibwc.gov/water-data/mexico-deliveries/"
      }
    ],
    "related": [
      "texas-border-geography-101",
      "what-local-governments-control",
      "texas-grid-ercot-explained"
    ],
    "cta": {
      "label": "Texas government and agency responsibilities",
      "href": "/texas-government"
    },
    "keyTakeaways": [
      "Classify the water source before identifying the rule.",
      "Groundwater ownership does not guarantee a particular pumping volume.",
      "Check the actual permit and district rules rather than assuming landownership grants unrestricted use."
    ]
  },

  "texas-constitutional-amendments-guide": {
    updated: "2026-06-18",
    intro: [
      "Texas operates under its 1876 Constitution — and has amended it more than 500 times. Here's why amendments are so common and how the process works.",
    ],
    sections: [
      {
        heading: "The Two-Step Process",
        bullets: [
          "Step 1 — Two-thirds of each chamber of the Legislature must pass a Joint Resolution proposing the amendment.",
          "Step 2 — A simple majority of Texas voters must approve it in a statewide November election.",
        ],
      },
      {
        heading: "Why So Many Amendments",
        paragraphs: [
          "The 1876 Constitution was designed to limit state government. Many routine policy decisions therefore require an amendment rather than a simple bill — bond authorizations, exemption changes, judicial salary caps, and more.",
        ],
      },
    ],
    faq: [
      {
        q: "When are amendments on the ballot?",
        a: "Odd-year Novembers, in standalone constitutional amendment elections that turn out roughly 10% of registered voters.",
      },
      {
        q: "Can the Governor veto an amendment?",
        a: "No. Joint Resolutions proposing amendments are not subject to gubernatorial veto.",
      },
    ],
    sources: [
      {
        label: "Texas Legislative Reference Library — Amendments",
        url: "https://lrl.texas.gov/legis/constAmends/",
      },
      { label: "Texas Constitution", url: "https://statutes.capitol.texas.gov/?link=CN" },
    ],
    related: ["how-a-bill-becomes-texas-law", "texas-political-terminology"],
    cta: { label: "Texas Constitutional Amendments Guide", href: "/laws/constitutional-amendments" },
  },

  "texas-open-meetings-public-info": {
    "updated": "2026-12-17",
    "editorNote": "Substantive legal reference revision. Corrects the obsolete 72-hour rule and distinguishes prompt disclosure from the Attorney General ruling deadline. December 17 adds an actual budget meeting and the later adoption records.",
    "intro": [
      "Texas has two separate public-access laws. Government Code Chapter 551, the Open Meetings Act, governs meetings of covered governmental bodies. Chapter 552, the Public Information Act, governs access to existing government records. Neither requires a government to answer every question a resident asks.",
      "The ordinary local meeting-notice requirement is now three business days, not 72 hours. House Bill 1522 changed Government Code §551.043 effective September 1, 2025. The Public Information Act separately requires prompt production of disclosable records, with procedural deadlines if records cannot be released immediately. This distinction matters when following school-board, city-council and county decisions."
    ],
    "sections": [
      {
        "heading": "Read the meeting notice before attending",
        "paragraphs": [
          "Under §551.043, the general rule is continuous public accessibility of notice for at least three business days before the scheduled meeting. Check the actual statutory exceptions: statewide bodies ordinarily have a seven-day posting requirement, and a qualifying emergency or urgent public necessity can permit at least one hour of notice under §551.045. Other special provisions apply to legislative committees and certain university boards.",
          "Notice identifies the time, place and subject of the meeting. When a covered body will discuss or adopt a budget, the 2025 amendment generally requires the proposed budget to be physically available with the notice unless clearly accessible from the body's homepage, plus a taxpayer-impact statement. Check the university-board exception in the statute. Do not substitute a press release for the actual notice.",
          "Worked example: [Austin’s July 16, 2026 council budget meeting](https://www.austintexas.gov/council/2026/20260716-reg) lists the presentation of the FY 2026–27 proposal under Item 1. Its backup links the proposed budget and [taxpayer impact statement](https://services.austintexas.gov/edims/document.cfm?id=476625). For the estimated FY 2026–27 median-valued homestead, the statement lists $2,071.46 at the no-new-revenue rate and $2,248.15 at the proposed budget rate, a $176.69 difference for that example. The prior-year $2,074.28 is in a separate column, not the same-year baseline. These are estimated city property-tax amounts, not a personalized bill or evidence of adoption. Check the [August 12 budget adoption record](https://www.austintexas.gov/council/2026/20260812-reg) for executed budget Ordinance No. 20260812-007 under Item 7. Item 1 on that later agenda is the separate tax-rate ordinance. The archive identifies the records; it does not establish exactly when notice was continuously available."
        ]
      },
      {
        "heading": "What can happen in public and closed sessions",
        "paragraphs": [
          "The Act ordinarily requires meetings of covered bodies to be open. Members of the public may record an open meeting, subject to reasonable rules for maintaining order. Section 551.007 generally provides a public-comment opportunity on agenda items at meetings of covered local bodies, subject to reasonable rules.",
          "A closed session needs a statutory basis, such as qualifying attorney consultation, particular personnel matters or certain property discussions. A public announcement identifies the statutory basis before the closed session. Any final action, decision or vote on a matter considered in closed session must be taken in open session under §551.102. Not every vote requires an individual roll call; inspect the actual meeting record."
        ]
      },
      {
        "heading": "Send a request for records, not an investigation",
        "paragraphs": [
          "Find the designated public-information officer and use an accepted submission method. Specify existing documents and a useful date range. Request an electronic copy if available and ask for an estimate before substantial charges. Keep the request and submission confirmation; do not assume a message to any employee starts the statutory clock.",
          "Example: 'Please provide electronic copies of the executed contract, amendments, final approved invoice totals and the meeting record approving the contract for the city’s drainage project discussed on October 20, 2026. Please let me know if clarification or a cost estimate is needed.' Substitute the actual project and date. This requests identifiable records rather than asking the city to create a new report."
        ]
      },
      {
        "heading": "How the ten-business-day rule actually works",
        "paragraphs": [
          "Section 552.221 requires prompt production. What is prompt depends on the circumstances. If production will take more than ten business days, the agency generally must certify that in writing and give a reasonable date and time for availability. When seeking an Attorney General decision to withhold information, §552.301 generally imposes a ten-business-day deadline to request that decision and identify the exceptions.",
          "Exceptions, previous determinations, confidentiality requirements and statutory special procedures matter. A response may lawfully include redactions. The ten-day rule is not a universal guarantee that every responsive record will be delivered by day ten. The Attorney General's public guidance explains complaint options, charges and ruling procedures."
        ]
      },
      {
        "heading": "Which remedy matches the problem?",
        "table": {
          "headers": [
            "Concern",
            "What to check",
            "Next step"
          ],
          "rows": [
            [
              "Notice or closed-session issue",
              "Chapter 551, notice, meeting minutes",
              "Preserve the evidence; seek legal advice or contact the appropriate prosecutor."
            ],
            [
              "Request delayed",
              "Accepted delivery, date received, any written timeline",
              "Ask the agency for status; consult the OAG Open Records Division."
            ],
            [
              "Records withheld",
              "Claimed exception, any ruling request or previous determination",
              "Check the OAG ruling process and available complaint or court remedies."
            ],
            [
              "Unreasonable cost",
              "Written estimate and applicable charge rules",
              "Ask for an itemized explanation and contact the Open Records Division if needed."
            ]
          ]
        }
      },
      {
        "heading": "Use the records to follow a local decision",
        "paragraphs": [
          "A posted agenda shows what might be considered, not what was finally adopted. Match the agenda item with the meeting minutes, approved ordinance or contract, and later implementation records. For school boards see [school board powers](/news/texas-school-board-powers); for jurisdiction use [what local governments control](/news/what-local-governments-control). The [Houston public records guide](/houston) offers city and county examples.",
          "This is general legal information, not advice about a particular dispute. Courts may invalidate actions under Chapter 551 or provide other relief; eligibility for damages, costs, attorney fees or a criminal complaint depends on the relevant provision and facts. Do not assume a violation automatically voids every vote or guarantees recovery of attorney fees."
        ]
      }
    ],
    "faq": [
      {
        "q": "Is the usual meeting notice still 72 hours?",
        "a": "No. Since September 1, 2025, §551.043 generally requires at least three business days of public accessibility. Exceptions have different rules."
      },
      {
        "q": "Can a government refuse a request because I did not give a reason?",
        "a": "The PIA generally does not require a requester to explain the purpose of a request; statutory exceptions and clarification procedures may apply."
      },
      {
        "q": "Does Chapter 551 apply to a private HOA?",
        "a": "A private association is not automatically a governmental body under Chapter 551. Its meeting and record obligations may instead arise under the applicable Property Code and governing documents."
      },
      {
        "q": "Can I insist that a new analysis be created for me?",
        "a": "The PIA is a right to existing information, subject to its provisions. It does not generally compel creation of a new report or answers to questions."
      },
      {
        "q": "Where can I complain about public records?",
        "a": "The Attorney General's Open Records Division provides assistance and a complaint process. A county or district attorney and judicial remedies may also be appropriate."
      }
    ],
    "sources": [
      {
        "label": "Austin City Council — July 16, 2026 budget meeting",
        "url": "https://www.austintexas.gov/council/2026/20260716-reg"
      },
      {
        "label": "City of Austin — FY 2026–27 proposed budget taxpayer impact statement",
        "url": "https://services.austintexas.gov/edims/document.cfm?id=476625"
      },
      {
        "label": "Austin City Council — August 12, 2026 budget and tax-rate records",
        "url": "https://www.austintexas.gov/council/2026/20260812-reg"
      },
      {
        "label": "Texas Government Code Chapter 551",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.551.htm"
      },
      {
        "label": "Texas Government Code Chapter 552",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.552.htm"
      },
      {
        "label": "Attorney General — Public Information Act overview",
        "url": "https://www.texasattorneygeneral.gov/open-government/members-public/overview-public-information-act"
      },
      {
        "label": "Attorney General — requester rights",
        "url": "https://www.texasattorneygeneral.gov/open-government/members-public/requestors-rights"
      },
      {
        "label": "Attorney General — Open Meetings Act handbook",
        "url": "https://www.texasattorneygeneral.gov/sites/default/files/files/divisions/open-government/openmeetings_hb.pdf"
      }
    ],
    "related": [
      "what-local-governments-control",
      "texas-school-board-powers",
      "how-a-bill-becomes-texas-law"
    ],
    "cta": {
      "label": "Find county and local records resources",
      "href": "/houston"
    },
    "keyTakeaways": [
      "Three business days is the ordinary notice rule, with statutory exceptions.",
      "Final action on a closed-session matter takes place in open session.",
      "Prompt production and a ten-business-day ruling deadline are different obligations."
    ]
  },

  "why-texas-has-no-income-tax": {
    "updated": "2026-12-17",
    "editorNote": "December 3 revision adds the separate 2025 capital-gains provision and direct constitutional text. Updated with official fiscal 2026 state tax collections and the current franchise tax threshold. State and local revenue bases are separated; unsupported causal and percentage claims removed. December 17 update adds a franchise tax reporting example.",
    "intro": [
      "Texas does not impose a state personal income tax. Article VIII, Section 24-a of the Texas Constitution prohibits a tax on the net incomes of individuals, including their shares of partnership and unincorporated association income. Voters adopted that prohibition in 2019 through Proposition 4.",
      "That does not mean Texans pay no taxes. State sales taxes, business franchise taxes and other state revenue sources help finance state services. Local property taxes support local governments and schools. Federal income tax obligations are separate."
    ],
    "sections": [
      {
        "heading": "Why the constitution matters",
        "paragraphs": [
          "The earlier 1993 constitutional arrangement required voter approval for a personal income tax. The 2019 amendment went further by prohibiting it. Reversing that constitutional prohibition would require another constitutional amendment, proposed with the required two-thirds vote of elected members of each legislative chamber and approved by a majority of participating voters under Article XVII.",
          "Article VIII, Section 24-b, adopted November 4, 2025, separately bars taxes on realized or unrealized capital gains of individuals, families, estates and trusts, subject to its stated exceptions. It does not remove authority to impose or change property, sales or use taxes. A proposed bill or campaign statement alone cannot change these constitutional rules. Read the [constitutional amendments guide](/news/texas-constitutional-amendments-guide) for the separate stages of constitutional change."
        ]
      },
      {
        "heading": "What Texas collected in fiscal 2026",
        "paragraphs": [
          "The Comptroller's September 11, 2026 release reports $188.89 billion in All Funds revenue and $88.23 billion in All Funds tax collections for fiscal 2026, which ended August 31. The categories below are state tax collections, not combined state and local revenue. Amounts are rounded as reported; the remaining-tax category is calculated by subtraction.",
          "Sales tax accounted for approximately 59.2% of the reported $88.23 billion in state tax collections, calculated by dividing $52.24 billion by $88.23 billion. This is a share of state tax collections in the All Funds report, not a share of all government revenue, combined state and local taxes, or an individual family's tax bill. Rounding means category shares may not sum to exactly 100%."
        ],
        "table": {
          "headers": [
            "State tax category",
            "Fiscal 2026 collections"
          ],
          "rows": [
            [
              "Sales tax",
              "$52.24 billion"
            ],
            [
              "Motor vehicle sales and rental taxes",
              "$7.45 billion"
            ],
            [
              "Franchise tax",
              "$6.96 billion"
            ],
            [
              "Oil production tax",
              "$5.88 billion"
            ],
            [
              "Natural gas production tax",
              "$2.43 billion"
            ],
            [
              "Other state taxes (calculated residual)",
              "$13.27 billion"
            ],
            [
              "Total All Funds tax collections",
              "$88.23 billion"
            ]
          ]
        }
      },
      {
        "heading": "How sales and franchise taxes work",
        "paragraphs": [
          "Texas's state sales and use tax rate is 6.25%. Local jurisdictions may add up to 2 percentage points, bringing the maximum combined rate to 8.25%. A taxable $100 purchase at the maximum combined rate therefore incurs $8.25 in sales tax. Exemptions and the actual local rate affect individual transactions.",
          "For 2026 and 2027 franchise tax reports, the Comptroller lists a no-tax-due threshold of $2.65 million in annualized total revenue. The standard tax rates are 0.375% for qualifying retail or wholesale entities and 0.75% for other taxable entities. These rates apply under the statutory franchise-tax calculation, not simply to all gross receipts. An entity at or below the no-tax-due threshold generally does not file a No Tax Due Report, but may still need to file a Public Information Report or Ownership Information Report. Thresholds, exemptions, deductions and reporting obligations depend on the entity and report year."
        ]
      },
      {
        "heading": "A worked example: no tax due does not mean no paperwork",
        "paragraphs": [
          "Compare two hypothetical standalone taxable entities. The amounts are annualized total revenue for a 2026 or 2027 report, not profit, taxable margin or an owner’s personal income. The table tests the revenue threshold only; it does not calculate liability.",
          "The [Comptroller’s rate table](https://comptroller.texas.gov/taxes/franchise/) supplies the cutoff, and its [no-tax-due reporting instructions](https://comptroller.texas.gov/taxes/franchise/ntd-rpt-updates-2024.php) explain information reports. Confirm the report type and entity treatment with the Comptroller or a qualified tax professional. This example is general information, not tax advice."
        ],
        "table": {
          "headers": [
            "Hypothetical annualized total revenue",
            "What the revenue threshold tells you"
          ],
          "rows": [
            [
              "Exactly $2,650,000",
              "At the cutoff: no No Tax Due Report; the applicable Public Information Report or Ownership Information Report is still required."
            ],
            [
              "$2,650,001",
              "One dollar above the cutoff: this threshold no longer establishes no tax due. The amount owed, if any, depends on the applicable franchise tax calculation and any separate statutory exception."
            ]
          ]
        }
      },
      {
        "heading": "Why local property taxes are a separate question",
        "paragraphs": [
          "Texas has no state property tax. Local taxing units set rates and local appraisal districts establish property values under the applicable law. A property owner's bill depends on taxable value, exemptions and the specific taxing units, not a statewide uniform percentage.",
          "For illustration only, a $300,000 taxable value and combined local rate of $1.50 per $100 of value produce $4,500 in tax before any further adjustments. This is not a forecast of a particular bill. See [Texas property tax relief](/issues/texas-property-tax-relief), [Comptroller office guide](/texas-government/comptroller) and the [school finance guide](/news/texas-school-finance-explained) for the institutional distinctions.",
          "For the broader legal framework, read [Texas property tax laws](/news/texas-property-tax-laws-explained). Household-specific estimates, exemption applications and protest guidance are maintained separately at [TexasDefined's property tax guide](https://texasdefined.com/learn/property-taxes). Keeping those tasks separate helps distinguish legal and policy reporting from a homeowner's decision about a particular parcel or bill."
        ]
      },
      {
        "heading": "Why revenue and spending reports are not the same as tax collections",
        "paragraphs": [
          "The All Funds revenue figure in the Comptroller's annual announcement is broader than the tax collections figure. Government receipts can include nontax sources, such as fees and federal transfers. Consequently, dividing a tax category by total revenue answers a different question from dividing it by total taxes. The fiscal 2026 figures above should be read using the report's stated fund scope and time period.",
          "An appropriation is legal spending authority, while actual expenditures are transactions reported for a particular accounting period. A state budget is not a list of all actual receipts and spending. The [Comptroller's cash reports](https://comptroller.texas.gov/transparency/reports/cash-report/) and [Monthly State Revenue Watch](https://comptroller.texas.gov/transparency/revenue/watch/) can help reconcile collections, but use comparable fund definitions and periods. The state's fiscal year runs from September 1 through August 31, which is different from the calendar year."
        ]
      },
      {
        "heading": "School finance is not a state property tax",
        "paragraphs": [
          "School districts levy local maintenance-and-operations and interest-and-sinking-fund taxes under the statutory framework. State aid, local tax revenue and the mechanism that reduces excess local revenue interact through school-finance formulas. Legislative changes may alter the allocation of state and local responsibility without creating a statewide property tax.",
          "A reduction in one component of a district's rate does not necessarily predict the change in an individual property owner's total bill. Appraised value, exemptions, tax ceilings, other local rates and applicable statutory limitations must also be considered. The [school finance explanation](/news/texas-school-finance-explained) describes the roles of districts, TEA and state law."
        ]
      },
      {
        "heading": "Follow a tax proposal from filing to implementation",
        "paragraphs": [
          "Begin with the bill number, legislature and session. Read the filed and subsequent versions, official actions, fiscal note and final enrolled text where applicable. A bill can be amended during consideration, so a description from an earlier stage may no longer match the final measure. For a constitutional amendment, distinguish legislative approval from the statewide vote on the proposition.",
          "After enactment, check the effective date and current codified law. Administrative guidance or forms may explain how a new provision is implemented. A fiscal note estimates potential consequences under stated assumptions; it does not certify actual tax receipts or actual savings. The [bill research guide](/texas-government/reference/how-to-read-a-texas-bill) explains the document sequence and the [fiscal note guide](/texas-government/reference/texas-bill-fiscal-notes) describes the difference between estimated and realized impacts."
        ]
      },
      {
        "heading": "Oil and gas taxes and changing revenue",
        "paragraphs": [
          "Production taxes are separate sources of state tax collections. Standard statutory rates are 4.6% of taxable oil value and 7.5% of taxable natural gas value, subject to applicable exemptions and adjustments. Price, production and statutory changes can affect revenue from year to year.",
          "Use dated collections reports to compare fiscal years. Revenue estimates are forecasts; cash reports document collections. The [Comptroller office guide](/texas-government/comptroller) and [fiscal notes guide](/texas-government/reference/texas-bill-fiscal-notes) explain the difference between actual revenue, estimates and proposed policy."
        ]
      },
      {
        "heading": "Comparing tax systems fairly",
        "paragraphs": [
          "No state personal income tax is one part of a broader tax system. To compare household costs across states, consider taxable purchases, housing costs, property taxes, other fees and federal obligations. Do not infer an individual's total tax burden from one statutory rate.",
          "Economic and migration trends also have multiple possible causes, including employment, housing, demographics and policy. This guide does not claim that the constitutional tax prohibition alone caused economic growth."
        ]
      },
      {
        "heading": "Compare the right tax base before interpreting the rate",
        "paragraphs": [
          "Consider two illustrative taxpayers: one makes $1,000 of fully taxable purchases in a jurisdiction charging the maximum combined sales tax rate, while another makes $1,000 of purchases that qualify for applicable exemptions. The first would pay $82.50 in sales tax; the second would not owe that tax on the exempt purchases. The statutory percentage alone cannot establish their total tax payments, and real shopping baskets contain items subject to different tax treatment.",
          "Likewise, franchise tax rates are not interchangeable with the personal income tax rates imposed by some other states. Texas franchise tax reporting concerns taxable entities and a statutory business tax base; state personal income taxes generally concern an individual's taxable income under that state's law. Comparing percentages without distinguishing the taxpayer and base can produce a misleading conclusion. Consult the Comptroller's reporting-year forms and instructions before drawing conclusions about an actual business.",
          "For property taxes, ask which taxing units apply, which value each uses, and whether a limitation or exemption changes the amount subject to tax. A statewide property-value average cannot answer those parcel-specific questions. These distinctions also explain why news stories about aggregate tax collections, tax relief appropriations and household savings should be evaluated separately. For example, a budget appropriation for relief does not establish the amount of savings realized by every homeowner."
        ]
      }
    ],
    "faq": [
      {
        "q": "Does Texas have a state personal income tax?",
        "a": "No. Article VIII, Section 24-a of the Texas Constitution prohibits a tax on individuals' net incomes."
      },
      {
        "q": "How much did Texas collect in state taxes in fiscal 2026?",
        "a": "The Comptroller reports $88.23 billion in All Funds state tax collections. That figure does not include local property tax revenue."
      },
      {
        "q": "What is the 2026 franchise tax no-tax-due threshold?",
        "a": "$2.65 million in annualized total revenue for the 2026 report. Check the Comptroller's current reporting guidance for other obligations."
      },
      {
        "q": "Does Texas have a statewide property tax?",
        "a": "No. Local taxing units levy property taxes under state law."
      },
      {
        "q": "Does living in Texas eliminate federal income tax?",
        "a": "No. Federal income tax obligations remain separate."
      },
      {
        "q": "Why is the All Funds revenue figure larger than state tax collections?",
        "a": "The revenue total includes receipts beyond taxes. Use the stated fund scope and denominator when calculating tax-category shares."
      },
      {
        "q": "Can the Legislature enact a personal income tax by an ordinary bill?",
        "a": "The current constitutional prohibition would need to be changed through the constitutional amendment process. A filed bill or campaign promise does not change the constitution."
      },
      {
        "q": "Does a lower school district tax rate guarantee a lower total property tax bill?",
        "a": "No. A bill depends on the specific taxable values, exemptions, applicable ceilings and rates of all relevant local taxing units."
      }
    ],
    "sources": [
      {"label":"Comptroller — filing when no franchise tax is due","url":"https://comptroller.texas.gov/taxes/franchise/ntd-rpt-updates-2024.php"},
      {
        "label": "Comptroller — fiscal 2026 state revenue, September 11",
        "url": "https://comptroller.texas.gov/about/media-center/news/20260911-texas-comptroller-huffines-announces-state-revenue-for-fiscal-2026-1788892132074"
      },
      {
        "label": "Comptroller — cash reports",
        "url": "https://comptroller.texas.gov/transparency/reports/cash-report/"
      },
      {
        "label": "Comptroller — 2026 franchise tax forms",
        "url": "https://comptroller.texas.gov/taxes/franchise/forms/2026-franchise.php"
      },
      {
        "label": "Comptroller — franchise tax rates and thresholds",
        "url": "https://comptroller.texas.gov/taxes/franchise/"
      },
      {
        "label": "Comptroller — sales tax",
        "url": "https://comptroller.texas.gov/taxes/sales/"
      },
      {
        "label": "Comptroller — oil and gas tax FAQ",
        "url": "https://comptroller.texas.gov/taxes/crude-oil/oil-gas-faq.php"
      },
      {
        "label": "Texas Constitution Article VIII — Sections 24-a and 24-b",
        "url": "https://tcss.legis.texas.gov/resources/CN/htm/CN.8.htm"
      },
      {
        "label": "Texas Constitution Article XVII",
        "url": "https://tcss.legis.texas.gov/resources/CN/htm/CN.17.htm"
      }
    ],
    "related": [
      "texas-school-finance-explained",
      "what-local-governments-control",
      "how-texas-counties-spend",
      "texas-property-tax-laws-explained"
    ],
    "cta": {
      "label": "Explore Texas tax policy",
      "href": "/issues/texas-property-tax-relief"
    },
    "keyTakeaways": [
      "The constitution prohibits a state tax on personal net incomes.",
      "Fiscal 2026 state tax collections totaled $88.23 billion.",
      "Local property taxes and federal income taxes are distinct.",
      "The franchise tax threshold is $2.65 million for 2026 and 2027 reports."
    ]
  },
  "texas-attorney-general-powers": {
    "updated": "2026-12-17",
    "editorNote": "Substantively revised November 2026 against the Texas Constitution, Government Code Chapter 402 and Texas OAG guidance. Corrects earlier claims that attorney general opinions create binding law or that the office has unlimited criminal jurisdiction. November 25 review adds specific decision pathways. December 17 adds a paired opinion and request showing where the OAG’s factual assumptions matter.",
    "intro": [
      "The Texas Attorney General is a separately elected constitutional officer and the chief legal officer for the State of Texas. The office represents the state's legal interests in many disputes and operates statutory programs involving consumer protection, child support, legal opinions and other responsibilities. That does not make the Attorney General the personal lawyer of individual Texans, the supervisor of every local prosecutor or an appellate judge who can change the law by opinion.",
      "To understand a specific headline, first ask which type of action is involved: a civil lawsuit on behalf of the state, formal interpretation of existing law, consumer enforcement, child-support case, public-information ruling or criminal prosecution within granted jurisdiction. The governing authority varies, and news coverage can mislead when those duties are presented as one unlimited power."
    ],
    "sections": [
      {
        "heading": "A separately elected constitutional office",
        "paragraphs": [
          "Article IV of the Texas Constitution creates the Attorney General as part of the plural executive rather than as a direct employee appointed by the governor. The Attorney General serves a term fixed by law and exercises constitutional and statutory duties. That independent electoral status is different from a federal cabinet attorney general, but it does not mean the office acts without laws, courts or checks.",
          "Texas Government Code Chapter 402 details the agency's duties and authorizations. A claim that the governor 'ordered the AG to prosecute' should be assessed against who has statutory authority to initiate the particular case. The governor and Attorney General can coordinate policy or litigation positions, but they do not gain one another's powers simply by political agreement."
        ]
      },
      {
        "heading": "Representing the state in civil litigation",
        "paragraphs": [
          "The Attorney General represents Texas interests in numerous civil proceedings involving state agencies, state law and constitutional claims. The office may file suits, defend agency decisions, seek relief or appeal judgments when authorized. This is representation of public entities and legal interests, not a guarantee that the Attorney General will take a private citizen's personal lawsuit.",
          "A press announcement that Texas has sued the federal government is only the start of a case. To evaluate its status, find the filed complaint, relevant court docket and any temporary or final order. A request for an injunction is not an injunction already granted. Appeals, stays and later judgments can alter what an earlier news story correctly reported."
        ]
      },
      {
        "heading": "Formal Attorney General opinions are legal interpretations, not new laws",
        "paragraphs": [
          "Under the Texas Constitution and Government Code §§402.042–.043, authorized public officials can request formal Attorney General opinions on legal questions. The OAG states that these opinions interpret existing law; they do not enact a new statute, correct defects in law or resolve disputed underlying facts. They also do not replace a court judgment.",
          "Only requesters designated by law can obtain a formal opinion. Ordinary residents generally cannot demand a formal opinion by sending an email asking for personalized advice. Read the question posed, the governing legal text and the full opinion before claiming the document settles a separate factual dispute. Courts may consider such reasoning, but an Attorney General opinion does not automatically bind the judiciary.",
          "Worked example: compare [request RQ-0643-KP](https://www.texasattorneygeneral.gov/requests/ken-paxton/rq-0643-kp) with the [issued opinion KP-0547](https://www.texasattorneygeneral.gov/opinions/ken-paxton/kp-0547) dated December 16, 2026. The request, received April 10, concerned whether a Dimmit County commissioner could also serve as that county’s fire department chief. The opinion addresses an independent, member-operated department; it does not decide disputed facts about actual control. In the [signed opinion](https://www.texasattorneygeneral.gov/sites/default/files/opinion-files/opinion/2026/kp-0547.pdf), find the discussion of ratification: acknowledging members’ choice is different from having the power to reject that choice or install a different chief. Match both record numbers and carry that condition forward. The example is not a blanket answer for all counties or a ruling about what actually happened."
        ]
      },
      {
        "heading": "Consumer protection and civil enforcement",
        "paragraphs": [
          "The Attorney General enforces state consumer-protection laws within statutory authority and can investigate or bring public enforcement proceedings. Fraud, misleading business practices and certain other matters can involve OAG divisions. The office may seek injunctions, penalties or other relief authorized by applicable law, but it does not serve as a small-claims attorney for every person with a billing dispute.",
          "The official consumer complaint process is useful for reporting conduct and providing evidence. It is not a promise that the state will obtain individual reimbursement or intervene in every private transaction. Residents should preserve contracts, advertisements, payment records, correspondence and dates when submitting a complaint, and distinguish public enforcement action from private civil remedies."
        ]
      },
      {
        "heading": "Child support is different from child custody and visitation",
        "paragraphs": [
          "The Child Support Division establishes and enforces child-support obligations through statutory processes and court orders. The office may locate parents, pursue payments and take permitted enforcement measures; specific options depend on the case and court orders. Enforcement of a child-support order is not the same as setting a custody arrangement or enforcing a visitation schedule.",
          "The OAG's own guidance explains that it cannot enforce visitation orders and that custody or visitation questions often require different legal assistance or judicial remedies. Citizens should use the agency's published child-support case resources for the specific order rather than assuming a hotline operator can resolve unrelated family-law disagreements."
        ]
      },
      {
        "heading": "Criminal prosecution authority has limits",
        "paragraphs": [
          "Texas ordinarily assigns prosecution of local criminal offenses to district attorneys, county attorneys or other prosecutors with jurisdiction. The state Attorney General handles particular criminal matters when granted authority by statutes, referrals or constitutionally permissible procedures. A statewide title does not give the AG unlimited power to take over any county criminal charge.",
          "For a specific case, identify the filed charging document, prosecuting office, statute and court. Claims about elections, Medicaid fraud, organized crime or public corruption can involve different jurisdictional rules and sometimes joint work with local and federal authorities. Describe the actual authorization rather than inferring it from the political prominence of the case."
        ]
      },
      {
        "heading": "Open government and public-information duties",
        "paragraphs": [
          "The Attorney General's office has responsibilities under Texas public-information law and other transparency provisions, including formal rulings on asserted exceptions in circumstances governed by statute. The Texas Public Information Act is found in Government Code Chapter 552; the Open Meetings Act is in Chapter 551. They have different enforcement and procedural mechanisms.",
          "A public-information ruling is not a judgment about whether every aspect of the underlying government program is lawful. To assess a withheld record, find the precise request, statutory exception, deadline and any issued OAG decision or court appeal. Readers should distinguish agency guidance from the underlying statute and any binding court order."
        ]
      },
      {
        "heading": "What the office cannot do for an individual",
        "paragraphs": [
          "The OAG's official consumer-facing guidance states that the Attorney General may not act as a private attorney in ordinary legal disputes. It also does not regulate individual lawyers through the State Bar or routinely override the decisions of a local prosecutor. Even where the agency handles a related public program, an individual may need a legal aid resource, local court or different agency.",
          "Recognizing limits can save time. A complaint about a judge's ruling has an appellate or judicial-process route, not a direct order from the AG; a private custody dispute is distinct from child-support enforcement; and a business service dispute may require consumer assistance outside any state enforcement case. Consult the official OAG contact and referrals rather than relying on generalized political rhetoric."
        ]
      },
      {
        "heading": "Where to take a specific complaint or records dispute",
        "paragraphs": [
          "A consumer complaint can help the OAG identify suspected unlawful conduct but is not a request for personal representation. Use the [official consumer complaint portal](https://www.texasattorneygeneral.gov/consumer-protection/file-consumer-complaint). The agency warns that complaints and attachments may be public records; omit unnecessary sensitive identifiers and financial or medical details.",
          "For a withheld government record, distinguish an agency's pending request for an OAG ruling from an issued ruling. The [Open Records Division's post-ruling guidance](https://www.texasattorneygeneral.gov/open-government/members-public/what-expect-after-ruling-issued) explains release, cost and potential court challenges. A requestor may report failure to release records as directed through the applicable complaint process. Read the particular ruling and the [Texas public information guide](/news/texas-open-meetings-public-info) before deciding which step applies.",
          "Example: a dispute with a retailer's refund policy, an unpaid court-ordered support obligation and a county's refusal to release an invoice involve different mechanisms. Preserve the contract and correspondence, support case record or precise public-records request respectively. Reporting a problem does not guarantee a lawsuit or payment."
        ]
      },
      {
        "heading": "How to verify an Attorney General announcement",
        "bullets": [
          "Identify whether the matter is a civil filing, court appeal, official opinion, open-records ruling, consumer enforcement action, child-support matter or authorized criminal case.",
          "Read Texas Constitution Article IV and the relevant Government Code Chapter 402 provision for the particular claimed power.",
          "Find the formal opinion number and requester's authorized status, or the lawsuit's court docket and filing date.",
          "Check whether a claim is an allegation, a preliminary order, a final judgment, or a later appeal or stay.",
          "Verify the agency or public body the OAG represents and whether the action is on behalf of the state rather than an individual client.",
          "Record changes and subsequent rulings instead of continuing to describe an old filing as newly successful."
        ]
      }
    ],
    "faq": [
      {
        "q": "Can the Texas Attorney General represent me in a private lawsuit?",
        "a": "Generally no. The Texas OAG represents state legal interests and administers authorized public programs, but it does not provide ordinary private legal representation to individual residents."
      },
      {
        "q": "Do Texas Attorney General opinions create binding new state laws?",
        "a": "No. Formal opinions interpret existing law for statutorily authorized requesters. They cannot create new statutory provisions or resolve disputed facts, and courts make their own judicial determinations."
      },
      {
        "q": "Can the Attorney General take over any Texas county criminal prosecution?",
        "a": "No. Local district and county prosecutors generally control their cases; OAG criminal authority depends on the offense and applicable law, authorization or referral."
      },
      {
        "q": "Does the OAG enforce child visitation orders?",
        "a": "No. The OAG's child-support services and visitation or custody enforcement are separate. The agency states it does not enforce visitation orders."
      },
      {
        "q": "How can I confirm whether an Attorney General lawsuit succeeded?",
        "a": "Check the filed case number and court docket for the latest order, appeal or stay. Filing a complaint or requesting emergency relief is not proof that a court granted the state its requested remedy."
      }
    ],
    "sources": [
      {
        "label": "Texas Constitution — Article IV, Executive Department",
        "url": "https://tcss.legis.texas.gov/resources/CN/htm/CN.4.htm"
      },
      {
        "label": "Texas Government Code Chapter 402 — Attorney General",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.402.htm"
      },
      {
        "label": "Texas Attorney General — Duties and Responsibilities",
        "url": "https://www5.texasattorneygeneral.gov/agency/duties-responsibilities-of-the-office-of-the-attorney-general"
      },
      {
        "label": "Texas Attorney General — Opinions and Their Limits",
        "url": "https://www.texasattorneygeneral.gov/attorney-general-opinions"
      },
      {
        "label": "Texas Attorney General — April 10, 2026 request RQ-0643-KP",
        "url": "https://www.texasattorneygeneral.gov/requests/ken-paxton/rq-0643-kp"
      },
      {
        "label": "Texas Attorney General — December 16, 2026 opinion KP-0547",
        "url": "https://www.texasattorneygeneral.gov/opinions/ken-paxton/kp-0547"
      },
      {
        "label": "Texas Attorney General — signed KP-0547 opinion and factual limitations",
        "url": "https://www.texasattorneygeneral.gov/sites/default/files/opinion-files/opinion/2026/kp-0547.pdf"
      },
      {
        "label": "Texas Attorney General — What the Office Can Do",
        "url": "https://www5.texasattorneygeneral.gov/agency/what-the-attorney-general-can-do-for-you"
      },
      {
        "label": "Texas Attorney General — Child Support and Visitation Limitations",
        "url": "https://www.texasattorneygeneral.gov/child-support/child-support-enforcement/what-we-can-cannot-do"
      },
      {
        "label": "Texas Government Code Chapter 552 — Public Information",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.552.htm"
      },
      {
        "label": "OAG — File a Consumer Complaint",
        "url": "https://www.texasattorneygeneral.gov/consumer-protection/file-consumer-complaint"
      },
      {
        "label": "OAG — What to Expect After a Ruling Is Issued",
        "url": "https://www.texasattorneygeneral.gov/open-government/members-public/what-expect-after-ruling-issued"
      }
    ],
    "related": [
      "texas-governor-powers",
      "how-a-bill-becomes-texas-law",
      "texas-open-meetings-public-info"
    ],
    "cta": {
      "label": "Explore Texas Government Authority",
      "href": "/texas-government"
    }
  },

  "texas-governor-powers": {
    "updated": "2026-12-17",
    "editorNote": "Substantively revised November 2026 to distinguish constitutional governor powers from the independent elected officers, Senate confirmation, budget veto, legislative sessions and statutory emergency powers. Historic publication date unchanged. November 25 review adds specific decision pathways. December 17 adds a worked veto record; the underlying constitutional rule and publication date are unchanged.",
    "intro": [
      "Texas has an independently elected governor, but the office does not supervise every other elected statewide officer. The Texas Constitution divides executive responsibilities among several offices, and the Legislature, courts and other elected bodies exercise their own authority. That arrangement is commonly called the plural executive. It makes the governor's actual powers important to understand rather than assuming the office functions like a president directing a cabinet.",
      "The most consequential tools include appointing certain state officials, vetoing legislation within constitutional rules, calling special legislative sessions, issuing lawful executive orders and exercising powers assigned by disaster and emergency statutes. Each tool has limits. Texans assessing an announcement should identify the law authorizing it, the date it takes effect and the body responsible for implementation."
    ],
    "sections": [
      {
        "heading": "What the Texas Constitution assigns the governor",
        "paragraphs": [
          "Article IV of the Texas Constitution establishes the executive department, including a governor and separately elected officers. The governor is the chief executive of the state, but that phrase does not turn the Attorney General, Comptroller, Land Commissioner or Agriculture Commissioner into at-will subordinates. Their terms and legal duties come from their own constitutional and statutory offices.",
          "For any power claim, begin with Article IV and the specific statute implementing the power. A governor can propose policies and advocate for a bill, but a press release is not the same as an enacted law, an appropriations decision or a final court ruling. The actual instrument—bill, veto proclamation, executive order, appointment or disaster declaration—determines the legal effect."
        ]
      },
      {
        "heading": "Appointments and Senate confirmation",
        "paragraphs": [
          "The governor appoints members of numerous state boards and commissions and fills certain vacancies where law authorizes gubernatorial appointment. The relevant office, vacancy, qualifications and term are governed by its enabling law. Article IV §12 describes the appointment and Senate advice-and-consent framework for state or district office vacancies, subject to legal exceptions.",
          "Appointments do not always become final merely because a governor announces a nominee. In some situations Senate confirmation is required; recess appointments have their own nomination and review provisions. Check the governor's official appointments announcement, the Texas Senate's confirmation record and the relevant agency's roster. Avoid publishing a fixed total number of appointments per term without defining the period and included offices."
        ]
      },
      {
        "heading": "Calling the Legislature into special session",
        "paragraphs": [
          "Regular Texas legislative sessions follow the constitutional schedule and last up to 140 days. Article IV §8 authorizes the governor to convene the Legislature on extraordinary occasions and requires the proclamation to state the purposes. Special sessions are constitutionally limited to thirty days, and Article III supplies restrictions on the subjects the Legislature may consider.",
          "The governor can influence which subjects appear in a special-session call, but cannot personally enact a bill or force both legislative chambers to pass a particular version. A bill still must proceed through the relevant chamber procedures and obtain the approvals required by law. Review the call, amended calls, official legislative journals, and enacted session laws rather than equating a special-session announcement with changed policy."
        ]
      },
      {
        "heading": "Whole-bill veto and appropriations item veto",
        "paragraphs": [
          "The Constitution allows the governor to veto legislation and establishes procedures for presentation, timing and reconsideration. An ordinary veto concerns an entire bill; the special item-veto authority applies to distinct items of appropriation in appropriations measures under Article IV §14. The governor does not possess a general power to delete a sentence from every bill while signing the rest.",
          "A legislative override is possible under the applicable constitutional voting requirements, but whether the Legislature is in session and the timing of the return matter. For any disputed veto, read the final bill, governor's filed veto statement and the journal showing any override attempt. A statement that an 'appropriation was vetoed' should identify the actual budget item and affected fiscal period."
        ]
      },
      {
        "heading": "Budget influence is shared with lawmakers and independent officers",
        "paragraphs": [
          "The governor proposes priorities and may veto certain appropriations items, but legislative appropriations are enacted through the Legislature. State agency budgets, spending authorization and financial controls involve statutory limits, agency rules, legislative oversight and duties of independently elected officers. The governor cannot simply take another constitutional officer's funds or alter tax law by press statement.",
          "Financial claims should identify whether money was appropriated, transferred under a specific authority, granted through an authorized program, or merely requested for a future budget. Consult the enacted appropriations act, Legislative Budget Board materials and Comptroller financial records. A proposed number and a spent amount are not interchangeable."
        ]
      },
      {
        "heading": "Commander in chief and state military forces",
        "paragraphs": [
          "Article IV §7 addresses the governor's commander-in-chief role regarding state military forces, subject to the constitutional exception when forces enter actual federal service. Texas statutes separately describe the roles, activation and organization of state military forces and related agencies.",
          "An activation announcement should be checked against the actual order, funding authority, mission, geographic limits and jurisdiction. The governor's commander-in-chief title does not replace federal command when the relevant forces are in federal service, nor does it waive ordinary constitutional limits on individual rights. Report the legal basis and actual operational responsibility rather than a slogan alone."
        ]
      },
      {
        "heading": "Disaster declarations and emergency management",
        "paragraphs": [
          "Texas Government Code Chapter 418 grants specified disaster and emergency-management powers, including procedures for proclamations, extensions and measures to respond to defined emergencies. Those powers are statutory and limited; a declaration is not a permanent substitute for legislative lawmaking or judicial review.",
          "To evaluate an executive action, locate the issued order, cite the exact statutory section relied on and determine whether the rule applies statewide, to particular counties, or to specified agencies. Look for amendments, expirations, legislative changes and court judgments. Vague claims that a governor can 'suspend all laws' without identifying the statute and conditions are not reliable."
        ]
      },
      {
        "heading": "What independent statewide officers and courts do instead",
        "paragraphs": [
          "The Lieutenant Governor presides over the Senate and has legislative influence but is separately elected. The Attorney General is the state's legal officer with duties under the Constitution and Government Code. The Comptroller exercises statutory tax and finance responsibilities. The judiciary interprets the law and resolves cases within its jurisdiction. None of these offices derives all of its power from a governor's personal instruction.",
          "The governor has political influence, appointment authority and a public platform, but specific disputes about elections, taxes, litigation or rulemaking require locating the lawful decision-maker. A court judgment can constrain an executive order, an appropriations act can limit an agency expenditure, and a separately elected officer's statutory duties continue despite political disagreement."
        ]
      },
      {
        "heading": "Veto deadlines and special-session limits in practice",
        "paragraphs": [
          "Article IV §14 gives the governor ten days, excluding Sundays, after presentation to return an ordinary bill with objections. If adjournment prevents return, the governor must file objections with the Secretary of State and publicly proclaim them within twenty days after adjournment to prevent the bill from becoming law. A bill can become law without a signature. The override threshold is two-thirds of members present in each chamber, subject to constitutional reconsideration procedures.",
          "Article III §40 limits a special session to thirty days and restricts legislation to subjects designated in the governor's proclamation or later presented by the governor. Another proclamation can convene a new session, but the governor does not gain legislative voting power.",
          "Worked example: the [89(R) HB 4885 history](https://capitol.texas.gov/billlookup/History.aspx?Bill=HB4885&LegSess=89R) shows the bill reported enrolled on May 20 and sent to the governor on May 22, 2025. Neither is a law-in-force date. The [Legislative Reference Library’s session timeline](https://lrl.texas.gov/whatsNew/client/index.cfm/2025/6/3/Whats-Next-PostSession-FAQ-and-Bill-Statistics-89th-RS) puts final adjournment at June 2 and the twentieth day after adjournment at June 22. The governor’s [June 22 veto proclamation](https://gov.texas.gov/uploads/files/press/VETO_proclamations_SCANS_2025-06-22_%282%29.pdf#page=12) records that adjournment prevented return and the governor filed objections with the Secretary of State. The bill history records the final disposition as vetoed. This was a veto of the whole bill, not a line-item veto or a law that took effect.",
          "For a bill returned to the Legislature while it is in session, read the two chamber journals to find any recorded reconsideration. For an adjournment veto like HB 4885, do not infer an override from the earlier passage votes. Use the [bill-reading guide](/texas-government/reference/how-to-read-a-texas-bill) to distinguish enrollment from the final executive action."
        ]
      },
      {
        "heading": "How to independently check a governor announcement",
        "bullets": [
          "Identify the legal instrument: appointment, proclamation, executive order, disaster order, budget proposal, veto or legislative request.",
          "Read Texas Constitution Article IV and the cited statutory section for the claimed authority.",
          "Verify the effective date, geographic scope, delegated agency and any expiration or extension.",
          "For appointments, check the named board, statutory qualifications and Senate confirmation status.",
          "For a new spending claim, distinguish appropriation, authorization, obligation and actual disbursement.",
          "For a special session or bill, compare the official call and final legislative history to the announced objective.",
          "Record subsequent court orders and amendments rather than assuming the original announcement remains controlling."
        ]
      }
    ],
    "faq": [
      {
        "q": "Can the Texas governor fire the Attorney General?",
        "a": "The Attorney General is independently elected and the governor does not ordinarily possess at-will firing authority over that constitutional officer. Removal and vacancy rules depend on constitutional and statutory processes."
      },
      {
        "q": "Can the Texas governor pass a law during a special session?",
        "a": "No. The governor can convene a special session and identify subjects for consideration, but legislative bills still require constitutionally prescribed lawmaking steps."
      },
      {
        "q": "Can the governor veto a single policy sentence from any bill?",
        "a": "No. An item veto applies to items of appropriation in the relevant appropriations context; the ordinary veto addresses the whole bill under Article IV procedures."
      },
      {
        "q": "Are every appointment and agency decision made solely by the governor?",
        "a": "No. Appointments are governed by enabling laws and, where required, Senate confirmation. Numerous independently elected offices, boards and courts possess their own legal responsibilities."
      },
      {
        "q": "Where can I verify an executive order?",
        "a": "Find the governor's published order or proclamation, check its statutory authority and effective date, and review subsequent amendments, expiration orders or court decisions."
      }
    ],
    "sources": [
      {
        "label": "Texas Constitution — Article IV, Executive Department",
        "url": "https://tcss.legis.texas.gov/resources/CN/htm/CN.4.htm"
      },
      {
        "label": "Texas Constitution — Article III, Legislative Department",
        "url": "https://tcss.legis.texas.gov/resources/CN/htm/CN.3.htm"
      },
      {
        "label": "Texas Government Code Chapter 418 — Emergency Management",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.418.htm"
      },
      {
        "label": "Office of the Governor — Appointments",
        "url": "https://gov.texas.gov/organization/appointments"
      },
      {
        "label": "Texas Legislature Online — Bill Histories",
        "url": "https://capitol.texas.gov/"
      },
      {
        "label": "Texas Legislative Budget Board",
        "url": "https://www.lbb.texas.gov/"
      },
      {
        "label": "Texas Legislature Online — 89(R) HB 4885 action history",
        "url": "https://capitol.texas.gov/billlookup/History.aspx?Bill=HB4885&LegSess=89R"
      },
      {
        "label": "Legislative Reference Library — 89th regular session adjournment and veto dates",
        "url": "https://lrl.texas.gov/whatsNew/client/index.cfm/2025/6/3/Whats-Next-PostSession-FAQ-and-Bill-Statistics-89th-RS"
      },
      {
        "label": "Office of the Texas Governor — June 22, 2025 HB 4885 veto proclamation",
        "url": "https://gov.texas.gov/uploads/files/press/VETO_proclamations_SCANS_2025-06-22_%282%29.pdf#page=12"
      }
    ],
    "related": [
      "texas-attorney-general-powers",
      "how-a-bill-becomes-texas-law",
      "texas-political-terminology"
    ],
    "cta": {
      "label": "Verify Texas Governor and Legislature Actions",
      "href": "/texas-government"
    }
  },

  "texas-border-policy-full-guide": {
    "updated": "2026-12-24",
    "editorNote": "December 9 review adds the December 4 reimbursement status letter. December 3 revision adds the direct appellate opinion and stay order, and distinguishes later docket events from merits rulings. Revised against dated federal and state records. Corrected the legislative session, litigation chronology, reimbursement status and geographic description. Historical reporting dates remain unchanged. Focused December 24 revision adds the enacted federal reimbursement provisions, the signed December 4 letter, the September 21 Comptroller statement and a state appropriation/reporting example; the broader December 3 source review is not advanced.",
    "intro": [
      "Texas border policy combines federal immigration and customs authority, state public-safety operations, local government responsibilities, appropriations and judicial review. Those responsibilities overlap geographically but do not constitute a single legal authority.",
      "Operation Lone Star began in March 2021. Since then, state appropriations, federal reimbursement decisions and litigation have changed. This guide identifies the underlying official records rather than treating an undated cumulative statistic or political claim as a current measurement."
    ],
    "sections": [
      {
        "heading": "Geography and jurisdiction are different questions",
        "paragraphs": [
          "The International Boundary and Water Commission describes approximately 1,255 miles of international boundary following the Rio Grande from the Gulf to the El Paso region. Federal Border Patrol sectors associated with Texas include El Paso, Big Bend, Del Rio, Laredo and Rio Grande Valley; El Paso also covers part of New Mexico. These operational areas are not identical to counties or state legislative districts.",
          "Designated ports of entry are administered through federal inspection authorities. Between-port patrol, a state public-safety deployment and a county criminal proceeding are distinct functions. Our [Texas border geography guide](/news/texas-border-geography-101) explains the differences in records and terminology."
        ]
      },
      {
        "heading": "What Operation Lone Star is",
        "paragraphs": [
          "The governor announced Operation Lone Star in March 2021 as a state public-safety initiative involving the Texas Department of Public Safety and Texas Military Department. Official state notices describe deployments, grants, enforcement activity and related programs. The scope and staffing can change; a past announcement does not establish current staffing or the result of an individual case.",
          "Read the dated announcement and identify which agency reported the measure. A reported arrest is not a conviction, a referral is not a final decision and an appropriation is not a completed project. The [DPS authority guide](/texas-government/agencies/texas-department-public-safety) explains the agency's public records and responsibilities."
        ]
      },
      {
        "heading": "Federal reimbursement: September approval and December follow-up",
        "paragraphs": [
          "On June 24, 2026, the governor's office announced a request for reimbursement of state border-security costs. On September 18, the governor announced that the Department of Homeland Security had approved $7.5 billion in reimbursement. On December 4, the current and incoming Texas senators and governors published a joint letter stating Texas was still awaiting the approved DHS funds and that DOJ had not decided its separate application. These are dated official records, not a current bank-account statement. An approval should not be represented as cash already received or recorded in a particular state fund unless the corresponding accounting records establish that fact.",
          "The [September 21 Comptroller statement](https://comptroller.texas.gov/about/media-center/news/20260921-texas-comptroller-huffines-announces-75-billion-border-reimbursement-calls-it-step-one-in-repaying-texas-1789754054460) separately reported that no transfer had been made at that point and described the intended treasury treatment once funds were received. The [original signed December 4 letter](https://www.cornyn.senate.gov/wp-content/uploads/2026/12/Border-Reimbursement-Letter-Final.pdf#page=1) cites $11.1 billion in costs Texas officials attributed to actions since March 2021; it says the $7.5 billion DHS approval was still unpaid at the date of that letter and a separate DOJ application remained undecided. The $11.1 billion is the officials' stated cumulative cost, not an independently audited expenditure balance. These dated statements do not establish a current treasury receipt or a final award.",
          "Distinguish legislative appropriations, actual eligible expenditures, a reimbursement request, an approved reimbursement and receipts posted to the state accounts. They measure different stages. Do not add an approved reimbursement to historical appropriations and call the sum current spending. Review official accounting reports and the underlying award documentation before calculating a net state cost.",
          "The federal law itself distinguishes the funding pools. [Public Law 119-21](https://www.govinfo.gov/content/pkg/PLAW-119publ21/html/PLAW-119publ21.htm), enacted July 4, 2025, §90005(b), establishes a nationwide DHS program with $10 billion available through September 30, 2034 for eligible activities. Section 100055 authorizes a separate DOJ fund of up to $3.5 billion through September 30, 2028, for qualified documented expenses, distributed to more than one state. Both programs contemplate qualifying expenditures for activities dating from January 20, 2021 onward. The national ceilings are not Texas-specific awards. Section 90005(b)(6) also preserves federal-exclusive immigration and border authority; grant funding does not expand state legal jurisdiction."
        ]
      },
      {
        "heading": "SB 4: April and May 2026 orders",
        "paragraphs": [
          "The border-enforcement measure addressed here is Senate Bill 4 of the 88th Legislature's fourth called session, not the regular-session bill bearing the same number. Its official history identifies the enacted text and legislative actions. The litigation concerns the interaction of state criminal provisions and federal immigration authority.",
          "On April 24, 2026, the en banc Fifth Circuit vacated a preliminary injunction in case 24-50149 on standing grounds. That procedural decision was not a final merits determination upholding every provision. A separate case, L.M.L. and K.G.S. v. Martin (1:26-cv-01170-DAE), produced a May 14 preliminary order concerning certain reentry and removal provisions. On May 29 the Fifth Circuit stayed that order pending appeal. On June 12 the district court stayed its proceedings pending appeal. The September 25 motion and September 28 order concern withdrawal of counsel, not a merits ruling. The [May 29 stay order](https://www.tmcec.com/wp-content/uploads/2026/05/26-50418_documents.pdf) is in Fifth Circuit case 26-50418; the [April 24 en banc opinion](https://www.govinfo.gov/app/details/USCOURTS-ca5-24-50149/USCOURTS-ca5-24-50149-2) is separately available through GovInfo. These are docketed events, not a claim that no later proceedings exist.",
          "These dates describe documented procedural events, not a guarantee about the enforceability of any provision today. Consult the latest orders, the particular provision and competent legal advice for a specific matter. The Municipal Courts Education Center maintains resources identifying the legislation and court chronology."
        ]
      },
      {
        "heading": "Separate federal data from state-reported activity",
        "paragraphs": [
          "CBP publishes southwest land-border encounter data with definitions, geographic groupings and reporting periods. A total can include repeated encounters with the same individual. A state agency's reported arrests, criminal charges or seizures use different definitions and may overlap other reporting systems. Do not sum these figures as if they were mutually exclusive people.",
          "To compare periods, record the reporting agency, precise measure, dates and geographic scope. Check revisions, distinguish monthly totals from fiscal-year totals and identify whether a figure is a preliminary report or finalized series. A change in a count does not establish a single cause."
        ]
      },
      {
        "heading": "How lawmakers authorize and track costs",
        "paragraphs": [
          "The Legislature authorizes spending through the General Appropriations Act and related measures. The Legislative Budget Board provides official budget and fiscal materials. Agency procurement, grants and accounting records establish additional stages of implementation. The governor's fiscal year 2027 Operation Lone Star grant opportunity describes a specific grant program; it does not show that every potential award has been paid.",
          "A fiscal note estimates a measure's fiscal impact under stated assumptions. A budget sets spending authority, while accounting records show actual transactions. Consult our [fiscal note guide](/texas-government/reference/texas-bill-fiscal-notes) before comparing forecasts with actual costs.",
          "Worked example: Article IX §7.10 of the [2026–27 General Appropriations Act](https://www.lbb.texas.gov/Documents/Appropriations_Bills/89/Final/General_Appropriations_Act_2026_2027.pdf#page=972), printed page IX-42, lists $3,351.7 million in border-security appropriations across 13 agencies. The Texas Military Department ($1,765.5 million) and DPS ($1,194.6 million) together account for $2,960.1 million, about 88.3% of that budget authority. This is an enacted two-year agency funding measure, not the amount spent or the narrower Operation Lone Star program alone. It cannot be subtracted from the $7.5 billion reimbursement approval, which concerns a different period and eligibility basis, to calculate a profit or net cost.",
          "Section 7.10(c) also specifies agency expenditure and performance reports as of February 28 and August 31, due March 31 and September 30. A reader examining actual cost should match the agency, expense category, funding method and reporting period to the enacted table and the agency's expenditure report. Use our [border spending and accountability tracker](/data/border-security) for the comparable agency table and source links, and the [current policy tracker](/policy/border-security) for the separate policy chronology. Neither a report due date nor a published appropriation proves that an expenditure report has been received."
        ]
      },
      {
        "heading": "Public oversight and official records",
        "paragraphs": [
          "Infrastructure announcements, proposed contracts and completed work are not interchangeable. For a policy claim, identify the responsible agency, the dated authorization, contract or budget record, and evidence of implementation. Local governments may participate under separate grants and authorities; their costs cannot be assumed to equal state agency costs.",
          "The governor's published Operation Lone Star updates are useful primary records of the executive branch's stated actions and reported measures. They are not independent judicial findings or proof of the effectiveness of every action. For public records and oversight processes, see our [Texas open meetings and public information guide](/news/texas-open-meetings-public-info)."
        ]
      },
      {
        "heading": "How to evaluate a proposed policy change",
        "paragraphs": [
          "Start by identifying whether the proposal changes criminal law, an appropriation, administrative rules or federal coordination. Find its exact bill or order and check whether it has been adopted, when it becomes effective and whether an applicable court order changes implementation. Statements about anticipated legislation are not descriptions of current law.",
          "Keep the policy question separate from personal legal eligibility. A public explanation of governmental responsibilities cannot establish an individual's immigration status, rights or obligations. For the original legislative record, use the [Texas bill research guide](/texas-government/reference/how-to-read-a-texas-bill)."
        ]
      }
    ],
    "faq": [
      {
        "q": "What is Operation Lone Star?",
        "a": "A state public-safety initiative announced in March 2021, involving DPS, the Texas Military Department and other governmental participants. Consult dated official updates for the scope of particular operations."
      },
      {
        "q": "Was federal reimbursement approved?",
        "a": "The governor announced DHS approval of $7.5 billion on September 18, 2026. The December 4 joint letter states Texas was still awaiting receipt of the funds; approval and recorded receipts are different accounting events."
      },
      {
        "q": "Is the $13.5 billion federal funding total an award to Texas?",
        "a": "No. Public Law 119-21 provides distinct nationwide DHS and DOJ funding pools of $10 billion and up to $3.5 billion, respectively. An individual Texas approval or receipt is a different measure."
      },
      {
        "q": "Which SB 4 concerns state border enforcement?",
        "a": "SB 4 of the 88th Legislature's fourth called session (88(4)); use the exact session and bill history."
      },
      {
        "q": "Did the April 2026 decision resolve every constitutional issue?",
        "a": "No. The en banc ruling addressed standing and vacated a preliminary injunction. Later proceedings and orders require separate review."
      },
      {
        "q": "Can state and federal reported numbers simply be added?",
        "a": "No. Measures may count different events, cover different periods and overlap."
      },
      {
        "q": "Where can I verify border-related state spending?",
        "a": "Start with Article IX §7.10 of the 2026–27 General Appropriations Act and the actual agency reports covering February 28 and August 31, due March 31 and September 30. Appropriations, expenditure reports and reimbursement receipts are different stages."
      }
    ],
    "sources": [
      {
        "label": "IBWC — About us",
        "url": "https://www.ibwc.gov/about-us/"
      },
      {
        "label": "CBP — Border Patrol sectors",
        "url": "https://www.cbp.gov/border-security/along-us-borders/border-patrol-sectors"
      },
      {
        "label": "CBP — Southwest land border encounters",
        "url": "https://www.cbp.gov/newsroom/stats/southwest-land-border-encounters"
      },
      {
        "label": "Governor — Operation Lone Star updates",
        "url": "https://gov.texas.gov/news/category/operation-lone-star"
      },
      {
        "label": "Governor — June 24 reimbursement request",
        "url": "https://gov.texas.gov/es/news/post/governor-abbott-submits-request-for-reimbursement-of-state-border-security-costs"
      },
      {
        "label": "Governor — September 18 reimbursement announcement",
        "url": "https://gov.texas.gov/es/news/post/governor-abbott-delivers-historic-7.5-billion-border-security-reimbursement"
      },
      {
        "label": "December 4 joint letter — reimbursement status (official Senate release)",
        "url": "https://www.cornyn.senate.gov/news/cornyn-cruz-talarico-abbott-hinojosa-call-on-doj-and-dhs-to-release-border-security-reimbursement-funds/"
      },
      {
        "label": "Texas Legislature Online — SB 4 (88(4))",
        "url": "https://capitol.texas.gov/billlookup/History.aspx?Bill=SB4&LegSess=884"
      },
      {
        "label": "Fifth Circuit — April 24, 2026 opinion, GovInfo court record",
        "url": "https://www.govinfo.gov/app/details/USCOURTS-ca5-24-50149/USCOURTS-ca5-24-50149-2"
      },
      {
        "label": "Fifth Circuit — May 29, 2026 stay order (court document via TMCEC)",
        "url": "https://www.tmcec.com/wp-content/uploads/2026/05/26-50418_documents.pdf"
      },
      {
        "label": "Texas Municipal Courts Education Center — SB 4 resources",
        "url": "https://www.tmcec.com/resources/sb4/"
      },
      {
        "label": "Federal district court docket — procedural record",
        "url": "https://dockets.justia.com/docket/texas/txwdce/1%3A2026cv01170/1172905663"
      },
      {
        "label": "Legislative Budget Board",
        "url": "https://www.lbb.texas.gov/"
      },
      {
        "label": "Texas FY 2027 Operation Lone Star grant program",
        "url": "https://egrants.gov.texas.gov/fundingopp/page/operation-lone-star-grant-program-ols-fy2027"
      },
      {
        "label": "Enacted Public Law 119-21 — §§90005(b), 100055",
        "url": "https://www.govinfo.gov/content/pkg/PLAW-119publ21/html/PLAW-119publ21.htm"
      },
      {
        "label": "Signed December 4 joint reimbursement letter — original Senate PDF",
        "url": "https://www.cornyn.senate.gov/wp-content/uploads/2026/12/Border-Reimbursement-Letter-Final.pdf#page=1"
      },
      {
        "label": "Texas Comptroller — September 21 reimbursement statement",
        "url": "https://comptroller.texas.gov/about/media-center/news/20260921-texas-comptroller-huffines-announces-75-billion-border-reimbursement-calls-it-step-one-in-repaying-texas-1789754054460"
      },
      {
        "label": "Enacted 2026–27 General Appropriations Act — Article IX §7.10, printed IX-42",
        "url": "https://www.lbb.texas.gov/Documents/Appropriations_Bills/89/Final/General_Appropriations_Act_2026_2027.pdf#page=972"
      }
    ],
    "related": [
      "texas-border-geography-101",
      "border-security-state-role",
      "texas-open-meetings-public-info"
    ],
    "cta": {
      "label": "Explore Texas public-safety and policy sources",
      "href": "/texas-government"
    },
    "keyTakeaways": [
      "Texas state public-safety authority and federal immigration authority are distinct.",
      "The September 18, 2026 reimbursement announcement reported $7.5 billion approved; approval does not prove posted receipts.",
      "SB 4 was enacted in the 88th Legislature's fourth called session.",
      "The April and May 2026 orders describe procedural developments, not a final universal merits judgment."
    ]
  },

  "texas-energy-economy-overview": {
    updated: "2026-12-03",
    editorNote:
      "Reviewed December 3, 2026. This revision distinguishes Texas statewide production from the two-state Permian region, corrects LNG geography and grid jurisdiction, and separates energy-tax transfers from school-land royalties. Production is dated to the EIA release; forecasts are not actual results.",
    intro: [
      "Texas produced approximately 5.706 million barrels of crude oil per day in September 2026, according to the U.S. Energy Information Administration (EIA) release of November 30. That is total Texas production across all producing regions. The Permian extends across West Texas and southeastern New Mexico; a Permian regional total is not a Texas-only total.",
      "The energy economy also includes wind and solar generation, storage, the ERCOT electricity market, refineries, pipelines and LNG terminals. Corpus Christi and Freeport are Texas LNG facilities; Sabine Pass is in Louisiana. These industries have different regulators, geographic boundaries, costs and effects on public revenue.",
    ],
    sections: [
      {
        heading: "The Three Pillars: Oil, Gas, Electricity",
        paragraphs: [
          "Texas's energy economy rests on three distinct industries that overlap but operate under different regulators, different markets, and different geographies. Understanding the difference is the first step to understanding any Texas energy story.",
        ],
        bullets: [
          "Oil — pumped, refined, exported. Centered in the Permian (Midland and Odessa), refined along the Gulf Coast (Houston, Port Arthur, Corpus Christi).",
          "Natural gas — produced both as associated gas from oil wells and as the primary product of dry-gas fields like the Haynesville. Processed and transported through regional pipelines, including to Corpus Christi and Freeport for LNG export.",
          "Electricity — generated, transmitted, and sold inside the ERCOT grid. About 90% of Texas load is served by ERCOT; the El Paso area, parts of East Texas, and the Panhandle sit on other grids.",
        ],
      },
      {
        heading: "The Permian Basin: Why It Matters",
        paragraphs: [
          "The Permian Basin straddles West Texas and southeastern New Mexico. EIA’s September 2026 Short-Term Energy Outlook forecast 6.8 million barrels of oil per day for the entire Permian region in 2026, not the Texas portion alone. Its September 10 forecast is different from the November 30 measured statewide production series; neither should be presented as the other. Gross sales, producer profit, state tax receipts and local mineral valuations are also different measures.",
          "The Midland and Delaware sub-basins contain oil and gas wells. Much of the value chain also occurs beyond the wellhead: pipeline capacity and gas processing influence transportation, Gulf Coast refiners and export terminals serve different markets, and local taxing districts are affected by mineral valuations. The Railroad Commission of Texas has primary oil-and-gas regulatory jurisdiction in Texas, not New Mexico. For a production claim, check reporting geography, month, units and whether the number is a forecast or measured production.",
        ],
      },
      {
        heading: "ERCOT and Why Texas Has Its Own Grid",
        paragraphs: [
          "ERCOT reports serving more than 27 million Texas customers and roughly 90% of state electric load, across approximately 75% of Texas land area. FERC states that electricity transmission occurring wholly within ERCOT is outside its jurisdiction under sections 203, 205 and 206 of the Federal Power Act. That is not a blanket exemption from every federal energy or reliability requirement.",
          "The Public Utility Commission of Texas and the Legislature oversee ERCOT. ERCOT operates the wholesale market and balances supply and demand. A monthly resource capacity figure does not tell you how much electricity that resource is producing at a particular moment; the fuel-mix dashboard and resource adequacy outlook answer different questions.",
        ],
        table: {
          headers: ["Question", "Official ERCOT measure to use"],
          rows: [
            ["What is generating now?", "Fuel Mix dashboard — current output in MW"],
            ["How much capacity is installed?", "Monthly resource capacity, in MW"],
            ["What reliability risks are forecast?", "Monthly Outlook for Resource Adequacy — hour-by-hour scenarios"],
            ["Is a battery producing or consuming power?", "Storage discharge is positive; charging is negative in Fuel Mix"],
          ],
        },
      },
      {
        heading: "LNG Exports: Texas as Energy Diplomat",
        paragraphs: [
          "Corpus Christi LNG and Freeport LNG are in Texas; Sabine Pass is across the state line in Louisiana. EIA’s September 15, 2026 report identifies Corpus Christi as the second-largest U.S. LNG facility following the completion of Stage 3 on August 28. Its nominal capacity was 3.1 billion cubic feet per day, compared with 3.9 billion cubic feet per day peak capacity. Capacity is not actual export volume.",
          "The same EIA report identifies two additional Corpus Christi trains under construction with expected operation in 2028 and nominal capacity of 0.4 billion cubic feet per day. That is an announced timetable, not a completed expansion. Construction, pipeline supply, permitting, contracts and foreign demand can affect project outcomes.",
        ],
      },
      {
        heading: "The Railroad Commission of Texas",
        paragraphs: [
          "The Railroad Commission is Texas’s primary oil and natural gas regulator. Its official jurisdiction guide describes pipeline, natural-gas utility, LPG and certain surface-mining responsibilities. Three statewide elected commissioners serve staggered six-year terms. The agency does not regulate railroads, road traffic, private royalty agreements or pipeline easements.",
          "A drilling permit does not displace county or municipal authority over roads. For state-owned mineral lease terms, consult the General Land Office; for private royalty disputes, distinguish contractual obligations from the Commission’s regulatory role.",
        ],
      },
      {
        heading: "Property Taxes, Severance Taxes, and the Permanent School Fund",
        paragraphs: [
          "The Comptroller lists baseline crude-oil production tax of 4.6% and natural-gas production tax of 7.5% of market value; incentives and exemptions can reduce actual liability. Article III, Section 49-g establishes transfers tied to production-tax collections above fiscal 1987 levels, subject to fund rules and caps. The Economic Stabilization Fund and State Highway Fund receive constitutionally directed shares, rather than every production-tax dollar going directly to schools.",
          "Separate from production taxes, proceeds from General Land Office leasing of state school-land mineral holdings support the Permanent School Fund. Local property taxes on taxable mineral and industrial property are another mechanism. For the school-finance distinction, read [Texas school finance explained](/news/texas-school-finance-explained).",
        ],
      },
      {
        heading: "Renewables Are Texan Too",
        paragraphs: [
          "Texas is a major wind and solar producer. Some generation is outside ERCOT, and actual output varies by weather, time of day, transmission conditions and curtailment. ERCOT’s resource adequacy reports separate installed capacity and available capability under specified scenarios.",
          "Gas, coal and nuclear plants can provide dispatchable generation subject to outages and fuel constraints. Wind and solar output varies; batteries can shift energy over their available discharge duration. Compare these attributes rather than equating nameplate megawatts with power available throughout a demand peak.",
        ],
      },
      {
        heading: "Bottom Line for Texans",
        paragraphs: [
          "For Texans, the practical questions are different by location: household electricity rates and reliability, local property values and budgets, mineral leases, jobs, and state revenue. Use the named regulator or data publisher for each claim rather than relying on one headline figure.",
          "Read our companion guides: the [Texas grid and ERCOT explained](/news/texas-grid-ercot-explained), the [Texas energy policy guide](/news/texas-energy-policy-guide), and the [Texas energy authority hub](/texas-energy).",
        ],
      },
    ],
    faq: [
      {
        q: "How much oil does Texas produce?",
        a: "EIA reported 5.706 million barrels per day statewide for September 2026, released November 30. Its September forecast of 6.8 million barrels per day for the 2026 Permian region includes New Mexico and must not be labeled Texas-only production.",
      },
      {
        q: "Does Texas really have its own electric grid?",
        a: "ERCOT serves roughly 90% of state electric load, not 90% of land area. FERC identifies a limited wholesale-transmission jurisdiction distinction for electricity transmitted wholly within ERCOT; other federal requirements can still apply.",
      },
      {
        q: "Who regulates oil and gas in Texas?",
        a: "The Railroad Commission of Texas — three statewide elected commissioners. It does not regulate railroads.",
      },
      {
        q: "Is Texas pro-renewable?",
        a: "Texas has extensive wind and solar installations alongside gas, nuclear, coal and storage. Consult the EIA state profile for statewide data or ERCOT Fuel Mix for the grid’s actual output; capacity and generation are not interchangeable.",
      },
      {
        q: "How does energy fund Texas schools?",
        a: "School-land mineral lease proceeds support the Permanent School Fund. Production-tax transfers instead follow constitutional rules for the Rainy Day Fund and State Highway Fund; general revenue appropriations and local property taxes are distinct school-finance mechanisms.",
      },
    ],
    sources: [
      { label: "Railroad Commission jurisdiction and exclusions", url: "https://www.rrc.texas.gov/about-us/faqs/rrc-authority-and-jurisdiction" },
      { label: "ERCOT company profile", url: "https://www.ercot.com/about/profile/" },
      { label: "ERCOT fuel mix and capacity", url: "https://web.ercot.com/dashboards/fuelmix" },
      { label: "ERCOT resource adequacy", url: "https://www.ercot.com/gridinfo/resource" },
      { label: "FERC — ERCOT jurisdiction", url: "https://www.ferc.gov/industries-data/electric/electric-power-markets/ercot" },
      { label: "EIA — Texas measured crude production (monthly barrels per day)", url: "https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?f=m&n=pet&s=mcrfptx2" },
      { label: "EIA — September 2026 Permian forecast", url: "https://www.eia.gov/TodayinEnergy/detail.php?id=68125" },
      { label: "EIA — Corpus Christi LNG expansion, September 15, 2026", url: "https://www.eia.gov/todayinenergy/detail.php?id=68144" },
      { label: "Comptroller crude oil production tax", url: "https://comptroller.texas.gov/taxes/crude-oil/" },
      { label: "Comptroller natural gas production tax", url: "https://comptroller.texas.gov/taxes/natural-gas/" },
      { label: "Comptroller — Field Guide to the Taxes of Texas", url: "https://comptroller.texas.gov/transparency/revenue/docs/96-1774.pdf" },
      { label: "General Land Office — state mineral leasing and Permanent School Fund", url: "https://www.glo.texas.gov/energy/mineral-leasing-overview" },
      { label: "Public Utility Commission of Texas", url: "https://www.puc.texas.gov/" },
      {
        label: "Texas Comptroller — Energy Industry",
        url: "https://comptroller.texas.gov/economy/economic-data/energy/",
      },
      {
        label: "U.S. Energy Information Administration — Texas State Profile",
        url: "https://www.eia.gov/state/?sid=TX",
      },
    ],
    related: ["texas-grid-ercot-explained", "texas-energy-policy-guide", "texas-school-finance-explained"],
    cta: { label: "Browse Energy Coverage", href: "/news" },
  },

  "texas-voting-guide-2026": {
    updated: "2026-12-22",
    editorNote:
      "This is the Keep TX Red 2026 voting pillar guide — maintained year-round by our Elections Desk. We update it as deadlines, ID rules, and ballot dates change.",
    intro: [
      "Texas runs more elections than most voters realize: federal, state, county, ISD, city, MUD, hospital district, water district, and constitutional amendments. In an even-numbered year like 2026, the cycle starts in early January with the candidate filing deadline, runs through the March primary and May runoff, and ends with the November general election. Miss the wrong deadline and you sit out a year that decides governor, lieutenant governor, attorney general, every member of the U.S. House, half the State Senate, and every member of the Texas House.",
      "This is the Keep TX Red voter guide for 2026 — registration, ID, the calendar, mail ballots, where to vote, and how to find your district. It is written for Texans in Houston, Dallas, San Antonio, Austin, Fort Worth, El Paso, the Rio Grande Valley, and every county in between.",
    ],
    sections: [
      {
        heading: "The 2026 Calendar",
        bullets: [
          "Monday, December 8, 2025 — first day candidates can file for the March 2026 primary.",
          "Monday, December 8, 2025 — filing deadline for most state and federal primary races.",
          "Monday, February 2, 2026 — last day to register to vote in the March primary (30 days before Election Day).",
          "Monday, February 16 – Friday, February 27, 2026 — early voting for the March primary.",
          "Tuesday, March 3, 2026 — Primary Election Day.",
          "Tuesday, May 26, 2026 — Primary Runoff Election Day (if needed; many statewide races trigger runoffs).",
          "Saturday, May 2, 2026 — Uniform Election Date for most ISD trustee, city council, and special-district races.",
          "Monday, October 5, 2026 — last day to register to vote in the November general election.",
          "Monday, October 19 – Friday, October 30, 2026 — early voting for the general election.",
          "Tuesday, November 3, 2026 — General Election Day.",
        ],
      },
      {
        heading: "How to Register",
        paragraphs: [
          "Texas does not offer same-day registration and does not offer fully online registration. To vote, you must submit a paper voter registration application to the voter registrar in the county where you live at least 30 days before the election.",
          "You can pick up the form at any county tax office, public library, post office, or many high schools, or you can download and print it from the Secretary of State's website at votetexas.gov. The application is free.",
        ],
        bullets: [
          "U.S. citizen.",
          "Age 18 or older by Election Day (17-year-olds can register if they will turn 18 by the next election).",
          "Resident of the Texas county where you apply.",
          "Not finally convicted of a felony — or have completed sentence, parole, and probation.",
          "Not declared mentally incapacitated by a court.",
        ],
      },
      {
        heading: "Accepted Photo ID at the Polls",
        paragraphs: [
          "Texas has one of the country's strongest voter ID laws. You must present one of the following at the polling place:",
        ],
        bullets: [
          "Texas Driver License (may be expired up to four years; no expiration limit if you're 70 or older).",
          "Texas Election Identification Certificate (EIC) — free from DPS for those who don't drive.",
          "Texas Personal Identification Card.",
          "Texas handgun license.",
          "U.S. military ID with photo.",
          "U.S. citizenship certificate with photo.",
          "U.S. passport (book or card).",
        ],
        table: {
          headers: ["If you don't have an accepted ID", "What to do"],
          rows: [
            [
              "Forgot it at home",
              "Cast a provisional ballot; bring ID to county registrar within 6 days.",
            ],
            [
              "Lost or stolen",
              "Sign a Reasonable Impediment Declaration and present a supporting document (utility bill, paycheck, bank statement).",
            ],
            [
              "Never had one",
              "Apply for a free Election Identification Certificate at any DPS office.",
            ],
          ],
        },
      },
      {
        heading: "Mail Ballots: Limited and Specific",
        paragraphs: [
          "Texas does not have universal mail-in voting. You may vote by mail only if you meet one of four conditions:",
        ],
        bullets: [
          "Age 65 or older on Election Day.",
          "Disabled (per the Texas Election Code definition).",
          "Out of the county during the entire early-voting period and on Election Day.",
          "Confined in jail but otherwise eligible to vote.",
        ],
      },
      {
        heading: "Primary vs. General: Why March Decides Most Texas Races",
        paragraphs: [
          "In most Texas legislative and congressional districts, the Republican primary is the actual election. November is the formality. That is a direct result of how districts have been drawn and how Texas's electorate has sorted geographically over the past two decades.",
          "For full mechanics, read our companion explainer on the [Texas primary system](/news/primary-vs-general-election) and the [beginner's guide to Texas elections](/news/beginners-guide-texas-elections).",
        ],
      },
      {
        heading: "How to Find Your Polling Place",
        paragraphs: [
          "Most Texas counties — including Harris, Dallas, Tarrant, Bexar, Travis, Collin, Denton, Fort Bend, El Paso, Hidalgo, and dozens of others — participate in the Countywide Polling Place Program. That means on Election Day you may vote at any open polling location in your county, not just one assigned precinct. Smaller and rural counties still assign precinct-specific polling places. Always check before you go.",
          "Use the Secretary of State's 'My Voter' portal at teamrv-mvp.sos.texas.gov/MVP — or check our [voting locations page](/voting-locations) for county links.",
        ],
      },
      {
        heading: "Find Your Districts and Representatives",
        paragraphs: [
          "Texans live inside multiple overlapping districts: congressional, state Senate, state House, State Board of Education, county commissioner precinct, ISD trustee district, and city council district. The Secretary of State's voter portal lists all of them by your registered address.",
          "To contact officials once you know them, see our [representatives page](/representatives) and the [contact legislators directory](/contact-legislators).",
        ],
      },
      {
        heading: "What's on the Ballot in 2026",
        bullets: [
          "Governor of Texas",
          "Lieutenant Governor of Texas",
          "Attorney General of Texas",
          "Comptroller of Public Accounts",
          "Commissioner of the General Land Office",
          "Commissioner of Agriculture",
          "Railroad Commissioner (one seat)",
          "U.S. House of Representatives — all 38 Texas seats",
          "Texas State Senate — 15 of 31 seats",
          "Texas State House — all 150 seats",
          "Court of Criminal Appeals seats and several Texas Supreme Court seats",
          "State Board of Education (selected seats)",
          "Local: county commissioners, district attorneys, sheriffs, ISD trustees, city councils where on the cycle",
        ],
      },
    ],
    faq: [
      {
        q: "Can I register to vote online in Texas?",
        a: "No. You can update your existing registration's address online, but the initial registration must be filed on paper with your county voter registrar.",
      },
      {
        q: "Do I need to declare a party to vote in the primary?",
        a: "Texas does not have party registration. You declare a party only by picking that party's primary ballot on primary day — it then locks you into that party's runoff.",
      },
      {
        q: "How early can I vote?",
        a: "Early voting starts about 17 days before Election Day for the primary and the general election.",
      },
      {
        q: "What if my name is not on the rolls when I show up?",
        a: "Cast a provisional ballot. You then have six days to provide proof of eligibility to the county registrar.",
      },
      {
        q: "Can I take my kids to the polls?",
        a: "Yes. Texas law specifically permits voters to bring children under 18 into the voting booth.",
      },
    ],
    sources: [
      { label: "Texas Secretary of State — VoteTexas.gov", url: "https://www.votetexas.gov/" },
      {
        label: "Texas Secretary of State — My Voter Portal",
        url: "https://teamrv-mvp.sos.texas.gov/MVP/",
      },
      {
        label: "Texas Election Code",
        url: "https://statutes.capitol.texas.gov/Docs/EL/htm/EL.toc.htm",
      },
      {
        label: "DPS — Election Identification Certificate",
        url: "https://www.dps.texas.gov/section/driver-license/election-identification-certificate-eic",
      },
    ],
    related: [
      "texas-voter-registration-guide",
      "primary-vs-general-election",
      "beginners-guide-texas-elections",
    ],
    cta: { label: "Find Your County Election Office", href: "/county-elections" },
  },

  "speaker-special-session": {
    updated: "2026-06-23",
    intro: [
      "Rumors of a special session are hardening into expectation at the Capitol. Conservative caucus members have gone on the record saying they will not accept an adjournment sine die until hard appraisal caps for non-homestead property are codified alongside the compression package the House sent to the floor last week.",
      "The trigger is math, not politics. Even with $18 billion in compression on the table, homeowners in fast-growing suburban counties are still seeing double-digit taxable-value increases because the 10% homestead cap does not apply to rental properties, second homes, or commercial land — and those valuations are pulling the whole appraisal roll up with them.",
    ],
    sections: [
      {
        heading: "What the Caucus Is Actually Demanding",
        bullets: [
          "A statewide 5% appraisal cap on all real property, not just homesteads.",
          "A constitutional amendment locking the cap in so it cannot be reversed by a future legislature.",
          "Rate compression paired with cap reform, not offered as a substitute.",
          "A truth-in-taxation trigger that requires an automatic rollback election when a taxing unit exceeds the no-new-revenue rate by more than 2.5%.",
        ],
      },
      {
        heading: "Why Compression Alone Isn't Working",
        paragraphs: [
          "Compression buys down the school M&O rate, which is the largest line on any Texas tax bill. But every dollar of compression only holds if appraisal growth is contained. In counties like Collin, Denton, Williamson, and Hays, taxable values have grown faster than compression can offset — meaning bills go up even as rates go down.",
          "That dynamic is what caucus members mean when they say 'we are running on a treadmill.' Structural reform means bending the appraisal curve, not just the rate curve.",
        ],
      },
      {
        heading: "How a Special Session Would Work",
        paragraphs: [
          "Only the Governor can call a special session, and only the Governor sets the call — the list of subjects lawmakers may consider. A special session lasts up to 30 days. The Governor can call as many back-to-back as needed.",
          "If a session is called on property tax, expect the call to be tightly scoped: appraisal reform, revenue caps, and possibly a constitutional amendment for the November ballot. Broader agenda items — school choice expansion, border funding — would require separate calls.",
        ],
      },
      {
        heading: "The Texas Angle",
        paragraphs: [
          "This is not a red-versus-blue fight. It is a fight inside the Republican supermajority between members who see compression as sufficient and members who see structural caps as the only durable answer. Local government associations are lobbying hard against both. That alignment — grassroots conservatives plus homeowners against city halls and appraisal district boards — is the same coalition that drove the 2019 Senate Bill 2 reforms.",
        ],
      },
    ],
    faq: [
      {
        q: "When would a special session start?",
        a: "The Governor typically calls a session within two to four weeks of the regular session ending, once the agenda has been negotiated with leadership. No formal call has been issued as of this report.",
      },
      {
        q: "Would appraisal caps require a constitutional amendment?",
        a: "Yes. The current 10% homestead cap is constitutional. Extending it to non-homestead property below the current statutory ceiling would require an amendment ratified by voters.",
      },
      {
        q: "Does a special session cost taxpayers extra?",
        a: "Special session costs are modest — mostly per diem for members and staff overtime — typically under $1 million per 30-day session.",
      },
      {
        q: "Can lawmakers vote on anything they want in a special?",
        a: "No. Members can only pass bills on subjects the Governor lists in the call. Anything outside the call is out of order.",
      },
    ],
    sources: [
      {
        label: "Texas Constitution Article III, Section 40",
        url: "https://tcss.legis.texas.gov/resources/CN/htm/CN.3.htm",
      },
      {
        label: "Texas Comptroller — Property Tax Reports",
        url: "https://comptroller.texas.gov/taxes/property-tax/reports/",
      },
      { label: "Texas Legislature Online", url: "https://capitol.texas.gov/" },
    ],
    related: [
      "property-tax-relief-package",
      "texas-property-tax-guide",
      "how-a-bill-becomes-texas-law",
    ],
    cta: { label: "Contact Your Legislator", href: "/contact-legislators" },
    keyTakeaways: [
      "A special session is increasingly likely if appraisal caps aren't paired with compression.",
      "Only the Governor can call a special and set the agenda.",
      "Structural cap reform likely requires a November constitutional amendment.",
      "The fight is intra-GOP, driven by suburban homeowners in fast-growing counties.",
    ],
  },

  "property-tax-relief-package": {
    updated: "2026-06-26",
    intro: [
      "The $18 billion property tax relief package heading to the House floor is the largest single tax cut in Texas history. It combines school district rate compression with an expanded homestead exemption and new caps on annual revenue growth for cities and counties.",
      "Here is what is actually in the bill, how much the average homeowner would save, and where the remaining points of friction sit as leadership pushes for a decisive vote.",
    ],
    sections: [
      {
        heading: "What's in the Package",
        bullets: [
          "$12.5 billion in school district Maintenance & Operations (M&O) rate compression.",
          "Homestead exemption raised from $100,000 to $140,000 of ISD taxable value.",
          "Franchise tax exemption raised to $2.7 million in annual revenue, removing tens of thousands of small businesses from the roll.",
          "3.5% revenue cap for cities and counties (down from 8% pre-2019).",
          "New non-homestead 20% appraisal cap for properties valued under $5 million.",
        ],
      },
      {
        heading: "What Homeowners Actually Save",
        table: {
          headers: ["Home Value", "Est. Annual Savings", "Est. 10-Year Savings"],
          rows: [
            ["$250,000", "~$780", "~$8,900"],
            ["$400,000", "~$1,240", "~$14,100"],
            ["$600,000", "~$1,820", "~$20,700"],
            ["$1,000,000", "~$3,100", "~$35,300"],
          ],
        },
      },
      {
        heading: "The Sticking Points",
        paragraphs: [
          "Two provisions are drawing the most late-stage negotiation. First, the non-homestead cap sunsets after ten years unless renewed; conservative members want it made permanent. Second, cities are pushing back on the 3.5% revenue trigger, arguing it forces automatic rollback elections during years of rapid population growth.",
          "Leadership has signaled willingness to extend the sunset to twenty years but is holding firm on the 3.5% cap.",
        ],
      },
      {
        heading: "The Texas Angle",
        paragraphs: [
          "Texas is the only large state that funds its schools primarily through local property tax, with no state income tax to offset it. That structural choice — made explicit in the state constitution — is why property tax reform is always simultaneously a school finance fight. Every dollar of compression is a dollar the state must send to districts through the Foundation School Program to keep them whole. The package is affordable this session because Texas is running historic budget surpluses fed by oil, gas, and sales tax collections. Whether it stays affordable when the energy cycle turns is the durable question no one on either side wants to answer out loud.",
        ],
      },
    ],
    faq: [
      {
        q: "When does the relief take effect?",
        a: "If signed into law, changes apply to the tax year beginning January 1 of the following calendar year, showing up on bills mailed in October.",
      },
      {
        q: "Do I have to apply for the higher homestead exemption?",
        a: "No. If you already have a homestead on file, the increase applies automatically. If you don't, file Form 50-114 with your appraisal district — see our homestead guide.",
      },
      {
        q: "Does this cap what I owe forever?",
        a: "No. Compression reduces rates but does not freeze them. Local voters can still approve higher rates through tax rate elections.",
      },
      {
        q: "What about renters?",
        a: "Compression flows through to landlords, but there is no rent-control provision requiring the savings be passed on. Historical data suggests roughly 25-40% of commercial property tax savings reach renters through rent stabilization over 3-5 years.",
      },
    ],
    sources: [
      { label: "Legislative Budget Board — Fiscal Notes", url: "https://www.lbb.texas.gov/" },
      {
        label: "Texas Comptroller — Property Tax Assistance",
        url: "https://comptroller.texas.gov/taxes/property-tax/",
      },
    ],
    related: [
      "texas-property-tax-guide",
      "homestead-exemption-explained",
      "speaker-special-session",
    ],
    cta: { label: "Estimate Your Savings", href: "https://texasdefined.com/decide/property-taxes" },
    keyTakeaways: [
      "Largest single tax cut in Texas history at $18 billion.",
      "Combines rate compression, higher homestead exemption, and new caps.",
      "Average homeowner saves $780–$1,820 per year depending on home value.",
      "Long-term durability depends on continued budget surpluses.",
    ],
  },

  "operation-lone-star": {
    updated: "2026-06-26",
    intro: [
      "Texas Department of Public Safety and Texas Military Department have expanded buoy barriers and razor-wire fencing at three additional Rio Grande crossings this month, part of Operation Lone Star's continued build-out along the 1,254-mile border.",
      "Federal officials have again pushed back on the state footprint, but state leadership has cited both the Texas Constitution's Article I self-defense clause and Governor Abbott's 2022 border disaster declaration as authority for the expansion.",
    ],
    sections: [
      {
        heading: "What Expanded This Month",
        bullets: [
          "New 1,000-foot buoy string near Eagle Pass Sector Zone 3.",
          "6.2 additional miles of concertina wire installed by Texas National Guard engineers.",
          "Two new forward operating bases in Maverick and Val Verde counties.",
          "Additional 400 DPS troopers rotated in from interior counties.",
        ],
      },
      {
        heading: "The Federal Pushback",
        paragraphs: [
          "The Department of Justice has continued its position that state-installed physical barriers in the river channel encroach on federal navigable-waters authority. Texas has responded that the Rio Grande in the disputed segments is not navigable in the legal sense and that state action is authorized under Article I, Section 10 of the U.S. Constitution when a state faces invasion or imminent danger.",
          "That constitutional argument — long dormant — is now being tested in real time and will almost certainly land at the Supreme Court in the current or next term.",
        ],
      },
      {
        heading: "Cost and Manpower",
        table: {
          headers: ["Category", "FY 2024", "FY 2026 (Est.)"],
          rows: [
            ["DPS Personnel Deployed", "1,900", "2,600"],
            ["National Guard Deployed", "5,100", "6,400"],
            ["Miles of Barrier Installed", "108", "168"],
            ["State Appropriation", "$4.5B", "$6.3B"],
          ],
        },
      },
      {
        heading: "The Texas Angle",
        paragraphs: [
          "No other state has attempted anything close to Operation Lone Star's scale. The closest historical parallel is not another border state — it is Texas itself, when the Texas Rangers stood up frontier defense in the 1870s absent effective federal presence. Whether the current constitutional theory survives Supreme Court review will define the balance of state and federal border authority for a generation.",
        ],
      },
    ],
    faq: [
      {
        q: "How much has Operation Lone Star cost so far?",
        a: "Cumulative state appropriations since 2021 exceed $14 billion, funded from state general revenue and a series of supplemental budget items.",
      },
      {
        q: "Can Texas legally place barriers in the Rio Grande?",
        a: "That is the pending legal question. Texas argues yes under state self-defense authority; the federal government argues no under the Rivers and Harbors Act. The Fifth Circuit has largely sided with Texas so far.",
      },
      {
        q: "Are National Guard troops federalized?",
        a: "No. They serve on state active duty under the Governor as commander-in-chief, which is why the state pays their salaries directly.",
      },
    ],
    sources: [
      {
        label: "Texas Governor — Operation Lone Star",
        url: "https://gov.texas.gov/operationlonestar",
      },
      { label: "Texas DPS — Border Security", url: "https://www.dps.texas.gov/" },
      {
        label: "U.S. Constitution Article I, Section 10",
        url: "https://constitution.congress.gov/constitution/article-1/",
      },
    ],
    related: [
      "border-security-state-role",
      "texas-political-terminology",
      "how-a-bill-becomes-texas-law",
    ],
    cta: { label: "Read Our Border Coverage", href: "/news" },
    keyTakeaways: [
      "Operation Lone Star has expanded to 168 miles of barrier and 9,000+ personnel.",
      "State cost approaches $14 billion cumulative since 2021.",
      "Federal legal challenges continue; constitutional question is Supreme Court-bound.",
      "No comparable state-led border operation exists in modern U.S. history.",
    ],
  },

  "voter-id-surge": {
    updated: "2026-06-25",
    intro: [
      "New Secretary of State registration filings show double-digit percentage gains in voter rolls across the suburban counties that form the Republican 'red wall' outside Houston and Dallas–Fort Worth, driven by continued in-migration from higher-tax states and aggressive local registration drives.",
      "The numbers add real weight to the March 2026 primary. Precinct-level turnout modeling suggests the primary electorate in these counties will be 8–14% larger than 2024's high-water mark.",
    ],
    sections: [
      {
        heading: "Where Growth Is Concentrated",
        table: {
          headers: ["County", "New Registrations (YTD)", "% Change vs. 2024"],
          rows: [
            ["Montgomery", "+34,200", "+11.4%"],
            ["Collin", "+41,800", "+9.8%"],
            ["Denton", "+38,600", "+10.2%"],
            ["Williamson", "+27,900", "+12.1%"],
            ["Hays", "+14,300", "+13.7%"],
          ],
        },
      },
      {
        heading: "Who's Registering",
        paragraphs: [
          "Registration data doesn't record party in Texas — the state uses open primaries — but demographic overlays make the pattern legible. New registrants skew slightly older than the average voter, are more likely to own than rent, and cluster in master-planned communities that historically produce Republican primary majorities of 65% or higher.",
          "In-migration continues to be the largest single driver. Roughly 40% of new registrants in these counties list a prior address outside Texas.",
        ],
      },
      {
        heading: "What It Means for March",
        paragraphs: [
          "Higher registration doesn't automatically translate to higher turnout, but county party organizations across the red wall have paired registration drives with early-vote get-out-the-vote programs designed to bank ballots before Super Tuesday. The result should be a primary electorate that is larger, slightly older, and more concentrated in the suburbs than any modern Texas primary.",
        ],
      },
      {
        heading: "The Texas Angle",
        paragraphs: [
          "Texas has quietly become the most consequential state in the country for how population growth reshapes an electorate. Roughly 1,300 people move to Texas every day, and where they land is redrawing the political map in real time — not by flipping counties but by amplifying already-red suburbs to numbers that swamp the state's slowly changing urban cores.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I register to vote in Texas?",
        a: "File a voter registration application with your county elections office at least 30 days before the election. See our register-to-vote guide for step-by-step instructions.",
      },
      {
        q: "Does Texas have partisan registration?",
        a: "No. Any registered voter can pull either primary ballot on primary election day. You are 'affiliated' with that party only through the current election cycle.",
      },
      {
        q: "When is the 2026 primary?",
        a: "The Texas primary is scheduled for March 3, 2026, with early voting typically running the two weeks prior.",
      },
      {
        q: "Do I need photo ID to vote?",
        a: "Yes. Texas requires one of seven forms of acceptable photo ID at the polls, with a reasonable-impediment declaration process for voters without ID.",
      },
    ],
    sources: [
      {
        label: "Texas Secretary of State — Elections",
        url: "https://www.sos.texas.gov/elections",
      },
      {
        label: "Texas Election Code Chapter 13",
        url: "https://tcss.legis.texas.gov/resources/EL/htm/EL.13.htm",
      },
    ],
    related: ["school-board-elections", "primary-vs-general-election", "how-to-register-and-vote"],
    cta: { label: "Register to Vote", href: "/register-to-vote" },
    keyTakeaways: [
      "Red-wall suburban counties are posting 10%+ registration gains for 2026.",
      "In-migration accounts for ~40% of new registrations.",
      "March 2026 primary electorate could be 8–14% larger than 2024.",
      "Population growth is reshaping Texas politics faster than any single election.",
    ],
  },

  "school-board-elections": {
    updated: "2026-06-24",
    intro: [
      "Parental rights coalitions have qualified slates of candidates for school board races in 87 independent school districts across Texas ahead of the May uniform election, part of a multi-cycle push to reshape district governance from the ground up.",
      "Local school board elections in Texas are among the lowest-turnout races on any ballot — often decided by fewer than a thousand votes — which means organized, informed participation is disproportionately powerful.",
    ],
    sections: [
      {
        heading: "What School Boards Actually Control",
        bullets: [
          "Adopting the annual district budget and setting the M&O tax rate.",
          "Hiring and firing the superintendent.",
          "Approving curriculum, library collections, and instructional materials.",
          "Setting district policy on discipline, athletics, and parental notification.",
          "Calling and administering bond elections.",
        ],
      },
      {
        heading: "Where the Slates Are Running",
        paragraphs: [
          "The 87 districts skew suburban — Cypress-Fairbanks, Katy, Frisco, Prosper, Round Rock, Leander, Northwest, and Grapevine-Colleyville among the largest — but also include a growing number of rural districts where parents have organized around specific curriculum or library disputes.",
          "The most consistent policy planks: instructional transparency (curriculum posted online), library review procedures, opt-in rather than opt-out parental notification, and no closed-door executive sessions on curriculum matters.",
        ],
      },
      {
        heading: "How to Evaluate a Candidate",
        bullets: [
          "Do they publish a specific policy platform, or vague slogans?",
          "Have they attended board meetings before running?",
          "Do they understand the difference between M&O and I&S tax rates?",
          "Have they read the district's current strategic plan?",
          "Who is funding their campaign — local parents or out-of-district PACs on either side?",
        ],
      },
      {
        heading: "The Texas Angle",
        paragraphs: [
          "Texas' 1,024 independent school districts collectively spend more than the state's entire general revenue budget. Every district is governed by a locally elected board — no state authority sets curriculum, staffing, or spending decisions once the ISD is funded. That local control is why school board elections are the single most consequential ballot most Texans will ever vote on.",
        ],
      },
    ],
    faq: [
      {
        q: "When are Texas school board elections?",
        a: "Most are held on the May uniform election date, typically the first Saturday in May. Some districts moved to November after a 2019 change in state law.",
      },
      {
        q: "How many seats are up in each district?",
        a: "Most Texas ISDs use staggered three-year terms, with roughly one-third of the board on the ballot each cycle.",
      },
      {
        q: "Can I run for my school board?",
        a: "Yes, if you are a U.S. citizen at least 18 years old, a registered voter in the district, and have lived in the district for at least six months and Texas for at least a year.",
      },
      {
        q: "Where do I find candidate information?",
        a: "Your county elections office publishes the sample ballot; most districts also post candidate applications and campaign finance filings on the district website.",
      },
    ],
    sources: [
      { label: "Texas Education Agency", url: "https://tea.texas.gov/" },
      { label: "Texas Association of School Boards", url: "https://www.tasb.org/" },
      {
        label: "Texas Election Code Chapter 41",
        url: "https://tcss.legis.texas.gov/resources/EL/htm/EL.41.htm",
      },
    ],
    related: ["school-choice-esa-guide", "voter-id-surge", "primary-vs-general-election"],
    cta: { label: "Find County Ballot Resources", href: "/county-elections" },
    keyTakeaways: [
      "87 Texas ISDs have organized parental-rights candidate slates for May.",
      "School boards control curriculum, budget, superintendent, and tax rate.",
      "Turnout is historically low — every vote is amplified.",
      "Texas has 1,024 ISDs, each independently governed.",
    ],
  },

  "isd-tax-burdens": {
    updated: "2026-06-22",
    intro: [
      "Our review of Texas Education Agency (TEA) and Comptroller filings identified the ten counties where homeowners paid the steepest independent school district Maintenance & Operations (M&O) tax rates in 2024 — the year that most directly precedes the current relief package debate.",
      "The pattern is not what most Texans expect. It is not the biggest urban districts driving the top of the list; it is a mix of fast-growing suburban counties and rural counties with small property tax bases relative to enrollment.",
    ],
    sections: [
      {
        heading: "The Ten Highest ISD M&O Rates (2024)",
        table: {
          headers: ["Rank", "County", "Weighted ISD M&O Rate"],
          rows: [
            ["1", "Fort Bend", "$0.9871"],
            ["2", "Denton", "$0.9846"],
            ["3", "Collin", "$0.9812"],
            ["4", "Williamson", "$0.9788"],
            ["5", "Comal", "$0.9754"],
            ["6", "Hays", "$0.9721"],
            ["7", "Kaufman", "$0.9698"],
            ["8", "Rockwall", "$0.9662"],
            ["9", "Parker", "$0.9631"],
            ["10", "Montgomery", "$0.9604"],
          ],
        },
      },
      {
        heading: "Why These Counties Top the List",
        paragraphs: [
          "Every county in the top ten is either a suburban growth county or a fast-growing exurb. The common thread is enrollment growth outpacing appraisal roll growth — meaning districts have to run higher rates to fund the same per-pupil spending as slower-growing peers.",
          "The compression package heading to the floor would push every one of these rates below $0.90, effectively erasing the gap between fast-growing districts and stable ones.",
        ],
      },
      {
        heading: "What This Means for Homeowners",
        paragraphs: [
          "A homeowner in Fort Bend County with a $450,000 taxable value paid roughly $4,442 in ISD M&O tax in 2024 alone — before county, city, and MUD taxes. Under the proposed compression, that same home would pay approximately $3,825, a $617 annual reduction from a single line item on the bill.",
          "The compounding effect over a decade — combined with a higher homestead exemption and the proposed 20% non-homestead cap — meaningfully changes the affordability picture in exactly the counties where housing costs have grown fastest.",
        ],
      },
      {
        heading: "The Texas Angle",
        paragraphs: [
          "This ranking is a stress test for the constitutional promise of 'efficient' school funding. When suburban homeowners are paying a materially higher effective tax rate than urban homeowners for equivalent education services, the recapture (Robin Hood) and Foundation School Program formulas are doing part of what the constitution asks — but the compression debate is fundamentally about whether they're doing enough.",
        ],
      },
    ],
    faq: [
      {
        q: "What is an M&O tax rate?",
        a: "Maintenance & Operations — the portion of an ISD tax rate that funds day-to-day district operations. It is distinct from the Interest & Sinking (I&S) rate that services bond debt.",
      },
      {
        q: "How is a 'weighted' rate calculated?",
        a: "We weighted each ISD's rate by its share of the county's total taxable value, giving a per-county number that reflects what an average homeowner actually paid.",
      },
      {
        q: "Where does the M&O money go?",
        a: "By law, only into district operating expenses — salaries, curriculum, transportation, utilities. Bond-funded capital projects come from the separate I&S rate.",
      },
    ],
    sources: [
      {
        label: "Texas Education Agency — Financial Data",
        url: "https://tea.texas.gov/finance-and-grants",
      },
      {
        label: "Texas Comptroller — School District Property Values",
        url: "https://comptroller.texas.gov/taxes/property-tax/",
      },
    ],
    related: [
      "texas-property-tax-guide",
      "property-tax-relief-package",
      "appraisal-protest-playbook",
    ],
    cta: { label: "Estimate Your Bill", href: "https://texasdefined.com/decide/property-taxes" },
    keyTakeaways: [
      "Fast-growing suburban counties top the ISD tax burden list.",
      "Fort Bend, Denton, Collin, and Williamson lead the state.",
      "Compression would materially narrow the suburban-vs-urban gap.",
      "M&O rate is only one line of the total property tax bill.",
    ],
  },

  "permian-energy": {
    updated: "2026-06-21",
    intro: [
      "Permian Basin oil production hit a record 6.1 million barrels per day in the latest Texas Railroad Commission filings, extending West Texas's run as the single largest producing region in the world outside Saudi Arabia's core fields.",
      "The milestone comes as operators continue to warn that the current pace of federal permitting review, methane rule updates, and Bureau of Land Management leasing pauses threaten the reinvestment cycle that keeps the basin at record output.",
    ],
    sections: [
      {
        heading: "The Numbers",
        bullets: [
          "6.1 million barrels per day of crude oil production.",
          "Approximately 25 billion cubic feet per day of associated natural gas.",
          "Roughly 40% of all U.S. oil production originates in the Permian.",
          "$14.7 billion in Texas severance tax collections from oil and gas in the last fiscal year.",
          "Direct and indirect employment estimated at 380,000+ Texas jobs.",
        ],
      },
      {
        heading: "What Operators Are Warning About",
        paragraphs: [
          "The most immediate concern is not the price deck — it is the regulatory calendar. Federal permitting timelines have extended materially over the last two years, and new EPA methane rules require capital retrofits at existing sites that operators say are being finalized faster than equipment supply chains can deliver.",
          "Because roughly 25% of Permian acreage sits on federal land in southeastern New Mexico, federal leasing decisions have an outsized effect on planning even for operators whose primary footprint is on Texas fee land.",
        ],
      },
      {
        heading: "Why the Permian Matters Beyond Texas",
        paragraphs: [
          "The Permian is now the marginal barrel setter for the global oil market. When Permian production grows, OPEC has to accommodate; when it flattens, global prices tighten. That dynamic makes the basin a de facto instrument of U.S. energy security and foreign policy, whether Washington acknowledges it or not.",
          "It is also a fiscal cornerstone for Texas. Severance tax funds the Economic Stabilization Fund (the 'Rainy Day Fund'), the Permanent School Fund, and the state highway fund — meaning every reinvestment cycle in West Texas quietly funds classrooms and roads statewide.",
        ],
      },
      {
        heading: "The Texas Angle",
        paragraphs: [
          "Texans have subsidized the rest of the country's energy transition for a decade — not through political statements but through infrastructure and capital. The state's grid, pipelines, storage, and workforce are the substrate for both hydrocarbons and the massive wind, solar, and battery buildout in the same counties. Losing the reinvestment cycle in one hurts the buildout of the other.",
        ],
      },
    ],
    faq: [
      {
        q: "How big is the Permian Basin?",
        a: "About 86,000 square miles across West Texas and southeastern New Mexico — roughly the size of South Dakota.",
      },
      {
        q: "Who regulates Permian production?",
        a: "The Texas Railroad Commission regulates oil and gas within Texas. Federal agencies (BLM, EPA) regulate federal-land production and interstate emissions rules.",
      },
      {
        q: "How much of Texas' budget comes from oil and gas?",
        a: "Directly, roughly 12–15% of state general revenue through severance and sales tax on oilfield services. Indirectly, considerably more when downstream industries are counted.",
      },
    ],
    sources: [
      { label: "Texas Railroad Commission", url: "https://www.rrc.texas.gov/" },
      { label: "EIA — Permian Basin Data", url: "https://www.eia.gov/petroleum/drilling/" },
      {
        label: "Texas Comptroller — Severance Tax",
        url: "https://comptroller.texas.gov/economy/economic-data/",
      },
    ],
    related: [
      "texas-grid-ercot-explained",
      "texas-property-tax-guide",
      "how-a-bill-becomes-texas-law",
    ],
    cta: { label: "Read Our Energy Coverage", href: "/news" },
    keyTakeaways: [
      "Permian output hit a record 6.1 million barrels per day.",
      "Federal permitting and methane rules are the leading industry concerns.",
      "Severance tax funds Texas schools, roads, and the Rainy Day Fund.",
      "The Permian is the marginal barrel setter for global oil markets.",
    ],
  },

  "constitutional-carry-one-year-later": {
    "updated": "2026-11-25",
    "editorNote": "Corrected the earlier retrospective to distinguish the 2021 enactment from current enforcement and remove unsupported reciprocity and population claims. Focused December 25 citation addition identifies the original August 25, 2022 court opinion; broader November 25 review date unchanged. General public-information guide, not individualized legal advice.",
    "intro": [
      "Texas House Bill 1927 took effect September 1, 2021. It changed the state's handgun carry licensing framework, commonly described as constitutional or permitless carry. It did not repeal the state's entire firearm code or federal law.",
      "The original article examined the law after enactment. This reviewed version retains that history while separating the 2021 statutory change from subsequent developments in legal interpretation."
    ],
    "sections": [
      {
        "heading": "What changed in September 2021",
        "paragraphs": [
          "The Legislature amended several provisions governing handgun carry and related offenses. The official bill history and enrolled text show the actual legislative changes; later codified law shows the provisions in force today. Do not assume the words of a bill summary are the current law.",
          "The license remains a distinct state credential administered by DPS. Its existence does not mean it is required in every situation or that it overrides other restrictions."
        ]
      },
      {
        "heading": "Why the 2022 court ruling matters",
        "paragraphs": [
          "The statutory framework includes a minimum age of 21 in the relevant permitless carry provision. The [August 25, 2022 federal district court opinion](https://www.govinfo.gov/content/pkg/USCOURTS-txnd-4_21-cv-01245/pdf/USCOURTS-txnd-4_21-cv-01245-0.pdf) in Firearms Policy Coalition v. McCraw, No. 4:21-cv-1245-P, is the original judicial record. As the Texas State Law Library explains, the ruling limits prosecution based solely on that age restriction for otherwise eligible adults ages 18 to 20. DPS also publishes eligibility guidance concerning licensing.",
          "This is a specific age-related enforcement distinction, not a declaration that every younger adult can lawfully possess, transfer or carry a weapon in all circumstances. Federal and other state restrictions continue to apply."
        ]
      },
      {
        "heading": "What the 2021 law did not eliminate",
        "paragraphs": [
          "Current Penal Code Section 46.03 addresses prohibited places; the older separate Section 46.035 was repealed in 2021. Property notices under Sections 30.05 through 30.07 involve different legal provisions. Respect location and property restrictions even if generally eligible under state law.",
          "The law of another state and federal restrictions must be checked separately. A Texas credential is not universal authorization. Avoid entering restricted premises with a firearm and seek qualified advice if the applicable restriction is unclear."
        ]
      },
      {
        "heading": "How to assess the law's effects",
        "paragraphs": [
          "A change in eligibility does not establish how many individuals began carrying or what effect the law had on crime or injury rates. A defensible evaluation would define the outcome and population, identify the data source and comparison period, and consider other policy and population changes. This article does not attribute observed outcomes to HB 1927 without such evidence.",
          "For broader legal compliance and safe-storage guidance, see [Texas firearm laws](/news/texas-gun-laws-explained). To follow subsequent legislative proposals, use the [bill research guide](/texas-government/reference/how-to-read-a-texas-bill)."
        ]
      }
    ],
    "faq": [
      {
        "q": "When did HB 1927 take effect?",
        "a": "September 1, 2021."
      },
      {
        "q": "Did the law repeal the Texas handgun license?",
        "a": "No. DPS continues to administer the licensing program."
      },
      {
        "q": "Did a later court decision affect the age provision?",
        "a": "Yes. The 2022 ruling concerns prosecution based solely on the relevant age restriction; see the State Law Library's explanation."
      },
      {
        "q": "Does permitless carry override property or federal rules?",
        "a": "No. Those rules are distinct, and their application depends on the setting and circumstances."
      }
    ],
    "sources": [
      {
        "label": "Texas Penal Code Chapter 46",
        "url": "https://tcss.legis.texas.gov/resources/PE/htm/PE.46.htm"
      },
      {
        "label": "Texas Penal Code Chapter 30",
        "url": "https://tcss.legis.texas.gov/resources/PE/htm/PE.30.htm"
      },
      {
        "label": "Federal district court — August 25, 2022 opinion and docket record",
        "url": "https://www.govinfo.gov/app/details/USCOURTS-txnd-4_21-cv-01245/USCOURTS-txnd-4_21-cv-01245-0"
      },
      {
        "label": "State Law Library — permitless carry",
        "url": "https://sll.texas.gov/faqs/permitless-carry-guns/"
      },
      {
        "label": "State Law Library — carry of firearms",
        "url": "https://guides.sll.texas.gov/gun-laws/carry-of-firearms"
      },
      {
        "label": "DPS — handgun licensing eligibility",
        "url": "https://www.dps.texas.gov/section/handgun-licensing/faq/eligibility-faqs"
      },
      {
        "label": "State Law Library — private property",
        "url": "https://guides.sll.texas.gov/gun-laws/businesses-private-property"
      },
      {
        "label": "HB 1927 official legislative history",
        "url": "https://capitol.texas.gov/BillLookup/History.aspx?LegSess=87R&Bill=HB1927"
      }
    ],
    "related": [
      "texas-gun-laws-explained",
      "how-a-bill-becomes-texas-law"
    ],
    "cta": {
      "label": "Read Texas law resources",
      "href": "/laws"
    },
    "keyTakeaways": [
      "HB 1927 changed state licensing rules in 2021.",
      "Subsequent court decisions matter when reading the statutory age provision.",
      "Restrictions on possession, locations and federal law remain."
    ]
  },

  "school-choice-esa-guide": {
    "updated": "2026-12-17",
    "editorNote": "Updated the 2027–28 standard private-school award from current official TEFA guidance. First-year amounts remain historical; calculating a standard amount is not a funding appropriation or an individual award.",
    "intro": [
      "The Texas Education Freedom Accounts (TEFA) program is the education savings account initiative established by Senate Bill 2 in 2025, which capped initial program spending at $1 billion for the 2026–27 state fiscal biennium. The Texas Comptroller administers the program. It funds approved educational expenses for selected eligible students rather than paying unrestricted cash to parents.",
      "Applications for the 2026–27 school year are closed. The 2027–28 application window opened December 8, 2026 and closes at 11:59 p.m. Central on March 4, 2027, according to the [official TEFA program](https://educationfreedom.texas.gov/) and the Comptroller’s December 3 notice. Apply through the official program; an interest-list signup is not an application or an award. Current funded participants in good standing use their parent portal to confirm continuing eligibility by the same March 4 deadline."
    ],
    "sections": [
      {
        "heading": "What a 2026–27 account may provide",
        "table": {
          "headers": [
            "Student pathway",
            "2026–27 award",
            "Important qualification"
          ],
          "rows": [
            [
              "Participating private school",
              "$10,474",
              "Standard amount for a participating private-school student"
            ],
            [
              "Qualifying student with current IEP at a participating private school",
              "Up to $30,000",
              "The IEP must be confirmed on file; amount varies. Proof of disability alone can establish priority but not increased funding."
            ],
            [
              "Homeschool or other eligible nonpublic education",
              "$2,000",
              "Separate annual funding category; approved expenses only"
            ]
          ]
        }
      },
      {
        "heading": "Eligibility and priority are separate",
        "paragraphs": [
          "The official family guidance requires Texas residence, qualifying citizenship or lawful admission status, and eligibility to attend a Texas public or open-enrollment charter school, including applicable pre-K or kindergarten eligibility. Pre-K eligibility has additional criteria; use the official guidance instead of assuming every three- or four-year-old qualifies.",
          "For 2026–27, disability and household income determined first-year priority. A child with a qualifying disability in a household at or below 500% of the federal poverty level (FPL) was in tier 1; other applicants fell into income tiers. Priority is not based on attending an underperforming school. A lottery applies if available funding cannot cover eligible applicants."
        ]
      },
      {
        "heading": "What an approved expense means",
        "paragraphs": [
          "Approved categories include eligible private-school tuition and fees, instructional materials, tutoring, assessments, certain transportation and qualifying educational therapies. Program rules restrict hardware and software to no more than 10% of the annual transfer. Payments go through the authorized program portal; families cannot simply reimburse themselves or pay a family member as a provider.",
          "Before enrolling or purchasing, check that the school or provider and particular expense qualify. Therapy covered by another government benefit may be excluded. The official family page describes rollover of unused funds while a student continues participating."
        ]
      },
      {
        "heading": "Compare an award with actual school costs",
        "paragraphs": [
          "Worked comparison: $10,673 minus $10,474 equals $199, about 1.90% of the 2026–27 standard. At the same illustrative $12,000 in approved tuition, the remainder would be $1,327 with the 2027–28 standard versus $1,526 with the 2026–27 standard. This holds tuition constant and assumes an actual standard award to an eligible student in an approved school. It excludes separate fees, transportation, aid or any higher IEP-based award.",
          "For an illustrative homeschool student with a $2,000 award, the 10% hardware/software limit would be $200. A $500 computer would not become fully reimbursable merely because it is educational. The remaining costs and eligibility depend on approved products and program rules."
        ]
      },
      {
        "heading": "First-year milestones and the next cycle",
        "paragraphs": [
          "The first application window opened February 4, 2026 and was extended through March 31. The Comptroller's August 13 release reported 101,600 funded students and more than 100,000 still on the waitlist; these are dated first-year figures, not a current count or a forecast. The December 3 release reported more than 111,000 children served and more than 89,000 still waitlisted; these too are dated first-year figures.",
          "The June 30 funding announcement described standard private-school installments of 25% on July 1, 25% on October 1 and 50% on February 1, 2027, contingent on continued eligible enrollment. It described the homeschool/other category's full annual payment on July 1 for the initial group. Later award or enrollment dates can change an individual schedule; use the parent portal. Check the official 2027–28 announcement before planning around next year's dates."
        ]
      },
      {
        "heading": "2027–28: how to apply during the open window",
        "paragraphs": [
          "Existing participants in good standing do not submit a new application; confirm continued participation through the parent portal. Families can also enter information for siblings who did not participate in year one. Previously waitlisted students must apply in the new cycle rather than assuming the previous position transfers.",
          "The second-year process first ranks applicants by relationship to existing participation: siblings of participants, new eligible applicants, then former participants who left to attend public or charter school. Within each group, the income and disability tiers apply. Eligible siblings applying in the same period can be accepted together if one child is selected.",
          "The November webinar described verification using a 2025 or 2026 federal Form 1040. Initial priority uses 2026 FPL thresholds; final awards and priority will use the 2027 guidelines when issued. The highest-income tier retains its public-school priority and 20% funding limit. Upload financial records only through the official application portal.",
          "The [official TEFA family guide](https://educationfreedom.texas.gov/families/) lists $10,673 as TEA’s standard 2027–28 amount for an awarded child attending an approved private school, as checked December 17, 2026. The $10,474 figure is the 2026–27 historical standard. Awarded homeschool or other eligible nonpublic students generally fall under the separate $2,000 annual category in the official 2027–28 guidance; the private-school standard does not transfer to that category. An eligible student with an IEP on file who attends an approved private school may qualify for an individually calculated higher award, not an automatic $30,000. The [December 8 program notice](https://educationfreedom.texas.gov/newsupdates/2027-28-funding-will-be-decided-by-the-legislature/) separately says the next state budget will determine program funding. A published standard amount is not an appropriation, confirmation that a particular student is funded, or a payment schedule. The program is not first-come, first-served; check the official portal before the March 4, 2027 deadline."
        ]
      },
      {
        "heading": "What families should compare before changing schools",
        "paragraphs": [
          "Private schools do not have the same special-education obligations as public school districts or charter schools. For a child with an IEP, compare the actual service plan, provider availability, school contract and procedural protections before deciding. A funding award does not ensure a particular service will be available.",
          "Continuing participation depends on eligibility. The official family page identifies enrollment in a public or charter school, moving out of Texas and graduation among the events ending eligibility. Contact the administrator before changing pathways or making an irreversible enrollment decision. For public-school governance, see [school board powers](/news/texas-school-board-powers); for public-school funding, see [school finance and recapture](/news/texas-school-finance-explained)."
        ]
      },
      {
        "heading": "How to evaluate the program as a public policy",
        "paragraphs": [
          "Compare the number of eligible applications, awards, funded accounts, waitlisted students, payments and verified participation as distinct measures. An award count is not a measured academic outcome. Evaluate administrative spending and educational results using documented, comparable cohorts and reporting periods. See [the Texas Legislature](/texas-legislature) and official bill records for future statutory or funding changes."
        ]
      }
    ],
    "faq": [
      {
        "q": "Can I still apply for 2026–27?",
        "a": "No. That cycle is closed; the 2027–28 application period runs December 8, 2026 through March 4, 2027. Apply or check recertification through the official program."
      },
      {
        "q": "Is every eligible student guaranteed the $10,673 Year 2 private-school amount?",
        "a": "No. TEA’s standard $10,673 in 2027–28 applies to awarded students attending an approved private school. Funding, applicable priority and eligibility still matter; the published amount is not an individual offer."
      },
      {
        "q": "Can TEFA pay a parent to teach a child?",
        "a": "No. Official rules prohibit payments to family members."
      },
      {
        "q": "Does a private school have to provide the same special education as a public school?",
        "a": "No. The official program warns of differences in legal obligations. Review the actual services and protections before changing placement."
      },
      {
        "q": "Are unused funds lost at the end of each school year?",
        "a": "The official family guidance says unused funds roll over while the child remains in the program."
      },
      {
        "q": "When is the 2027–28 application deadline?",
        "a": "The confirmed window is December 8, 2026 through March 4, 2027. The program is not first-come, first-served; apply before the deadline."
      },
      {
        "q": "Do current participants and waitlisted applicants apply again?",
        "a": "Participants in good standing confirm continuation through the parent portal. Prior-year waitlisted children are new applicants for the 2027–28 cycle."
      }
    ],
    "sources": [
      {
        "label": "Official TEFA program and 2027–28 application",
        "url": "https://educationfreedom.texas.gov/"
      },
      {
        "label": "Comptroller — December 3 announcement of Year 2 application window",
        "url": "https://comptroller.texas.gov/about/media-center/news/20261203-comptroller-huffines-announces-2027-28-application-window-for-texas-education-freedom-accounts-program-1796249292395"
      },
      {
        "label": "TEFA family eligibility, priorities and expenses",
        "url": "https://educationfreedom.texas.gov/families/"
      },
      {
        "label": "Comptroller — first-year award amounts",
        "url": "https://comptroller.texas.gov/economy/fiscal-notes/government/2026/esa-ftd/"
      },
      {
        "label": "Comptroller — March 31 extended deadline",
        "url": "https://comptroller.texas.gov/about/media-center/news/20260317-texas-education-freedom-account-application-deadline-extended-through-march-31-1773784632313"
      },
      {
        "label": "Comptroller — initial funding schedule",
        "url": "https://comptroller.texas.gov/about/media-center/news/20260630-nearly-73000-texas-education-freedom-accounts-to-receive-initial-funding-july-1-1782833580152"
      },
      {
        "label": "Comptroller — August 13 participation milestone",
        "url": "https://comptroller.texas.gov/about/media-center/news/20260813-comptroller-don-huffines-announces-100000-students-receiving-texas-education-freedom-accounts-1786645098165"
      },
      {
        "label": "Official December 8 notice — 2027–28 budget and legislative authority",
        "url": "https://educationfreedom.texas.gov/newsupdates/2027-28-funding-will-be-decided-by-the-legislature/"
      },
      {
        "label": "Official November 18 webinar — 2027–28 application guidance and funding",
        "url": "https://educationfreedom.texas.gov/wp-content/uploads/2026/11/2027-28-TEFA-Webinar.pdf"
      }
    ],
    "related": [
      "texas-school-board-powers",
      "texas-school-finance-explained",
      "how-a-bill-becomes-texas-law"
    ],
    "cta": {
      "label": "Explore Texas education policy and public records",
      "href": "/data"
    },
    "keyTakeaways": [
      "The 2027–28 application window runs December 8, 2026 through March 4, 2027; apply through the official program.",
      "Award amounts depend on the student's pathway and eligibility.",
      "Compare actual expenses and special-education services before changing schools.",
      "The second-year process introduces three applicant groups before applying disability and income tiers; continuing participants recertify rather than reapply."
    ]
  },

  "appraisal-protest-playbook": {
    updated: "2026-06-05",
    intro: [
      "Every spring, Texas homeowners receive a Notice of Appraised Value from their County Appraisal District — and every year, most homeowners either ignore it or file a protest they aren't prepared to win.",
      "This is the practical playbook: the deadlines, the evidence packet, the equal-and-uniform comparables argument, and the script that actually works in an Appraisal Review Board (ARB) hearing.",
    ],
    sections: [
      {
        heading: "The Deadlines That Matter",
        bullets: [
          "Notices mailed: April 1 – May 15.",
          "Protest deadline: May 15 or 30 days after your notice is mailed, whichever is later.",
          "Informal hearing: typically 2–6 weeks after protest filing.",
          "Formal ARB hearing: scheduled if informal doesn't resolve it, generally June–August.",
          "Judicial appeal deadline: 60 days after ARB order.",
        ],
      },
      {
        heading: "Build Your Evidence Packet",
        bullets: [
          "3–5 sales comps within one mile from the last 12 months, similar square footage and age.",
          "3–5 equity comps: neighboring properties similar to yours with lower appraised values (the equal-and-uniform argument).",
          "Photos of any condition issues — foundation cracks, roof damage, deferred maintenance.",
          "A repair estimate from a licensed contractor for any documented issues.",
          "Your closing disclosure if you purchased within the last 24 months, especially if you paid below the CAD's value.",
        ],
      },
      {
        heading: "The Equal-and-Uniform Argument",
        paragraphs: [
          "Texas Tax Code §41.43(b)(3) allows a protest based on 'equal and uniform' taxation — meaning your property must not be appraised at a materially higher value than similar properties in your area, regardless of what market value data says.",
          "This is often the strongest argument for homeowners in built-out neighborhoods where the CAD has under-appraised some homes and over-appraised others. If you can identify 4–5 truly comparable properties appraised lower than yours, the ARB is required to consider a reduction.",
        ],
      },
      {
        heading: "The Hearing Script",
        bullets: [
          "Open with the specific value you are requesting — not just 'lower.'",
          "Present sales comps first, then equity comps.",
          "Address condition issues with photos and estimates.",
          "Ask the appraiser presenting for the district to identify each comp they used and whether any were foreclosures or non-arm's-length sales.",
          "Close by restating your requested value and the specific section of Tax Code §41.43 you're relying on.",
        ],
      },
      {
        heading: "The Texas Angle",
        paragraphs: [
          "Texas is one of the only states where every homeowner has an annual right to challenge their own tax bill — and where the burden of proof shifts to the appraisal district once the taxpayer presents credible evidence. Not exercising that right is leaving money on the table every single year.",
        ],
      },
    ],
    faq: [
      {
        q: "Does protesting hurt my property value?",
        a: "No. Appraised value for tax purposes is separate from market value in a sale, and buyers do not have access to your protest history.",
      },
      {
        q: "Should I use a protest company?",
        a: "For high-value or complex properties, a licensed property tax consultant can add value. For a typical homestead, a well-prepared homeowner routinely wins without one.",
      },
      {
        q: "What if the ARB denies my protest?",
        a: "You can appeal to district court, to binding arbitration, or to the State Office of Administrative Hearings, depending on property type and value.",
      },
      {
        q: "Can I protest every year?",
        a: "Yes. Every year is a new tax year and a new appraisal — every year is a new right to protest.",
      },
    ],
    sources: [
      {
        label: "Texas Tax Code Chapter 41",
        url: "https://statutes.capitol.texas.gov/Docs/TX/htm/TX.41.htm",
      },
      {
        label: "Texas Comptroller — Property Tax Protests",
        url: "https://comptroller.texas.gov/taxes/property-tax/protests/",
      },
    ],
    related: [
      "texas-property-tax-guide",
      "homestead-exemption-explained",
      "county-appraisal-districts-explained",
    ],
    cta: { label: "Estimate Your Bill", href: "https://texasdefined.com/decide/property-taxes" },
    keyTakeaways: [
      "Protest deadline is May 15 or 30 days after your notice.",
      "Equal-and-uniform is often the strongest argument in built-out neighborhoods.",
      "The burden of proof shifts to the CAD once you present credible evidence.",
      "You have the right to protest every year — use it.",
    ],
  },

  "texas-grid-ercot-explained": {
    "updated": "2026-12-17",
    "editorNote": "Expanded primary-source grid reference, distinguishing state oversight from federal reliability jurisdiction; Added a dated ERCOT demand-record example and its settlement caveat. December 17 adds a worked Electricity Facts Label comparison.",
    "intro": [
      "ERCOT is the independent system operator for the electricity system serving roughly 90% of Texas's electric load. It does not operate every Texas utility, own most power plants or set an individual household's electricity rate. Some regions of Texas are served by other grid systems.",
      "Understanding grid reliability requires separating electricity generation, wholesale markets, transmission and distribution, retail billing and regulatory authority. A neighborhood outage can occur while the ERCOT system has adequate generation; a statewide reserve shortage is a different problem."
    ],
    "sections": [
      {
        "heading": "Who does what in the ERCOT region",
        "table": {
          "headers": [
            "Entity",
            "Responsibility",
            "Not the same as"
          ],
          "rows": [
            [
              "ERCOT",
              "Coordinates system balance, wholesale dispatch, market operations and reliability",
              "Owning the neighborhood distribution lines"
            ],
            [
              "Public Utility Commission of Texas",
              "State oversight, regulated utility and market rules",
              "Running each plant or repairing every outage"
            ],
            [
              "Generators and storage operators",
              "Produce or discharge electricity subject to operating conditions",
              "Guaranteeing available capacity at every hour"
            ],
            [
              "Transmission and distribution utilities",
              "Maintain lines, substations and delivery infrastructure",
              "Retail energy billing in competitive areas"
            ],
            [
              "Retail electric providers",
              "Sell electricity under customer contracts in competitive areas",
              "Operating the bulk grid"
            ],
            [
              "Municipal utilities and cooperatives",
              "Provide service under their applicable local structure",
              "Necessarily offering retail competition"
            ]
          ]
        }
      },
      {
        "heading": "Why ERCOT's federal jurisdiction is different",
        "paragraphs": [
          "The main ERCOT network operates within Texas without synchronous connection to the major interstate interconnections. FERC's ERCOT overview explains that transmission occurring wholly within the ERCOT system is generally outside federal jurisdiction under sections 203, 205 and 206 of the Federal Power Act. Limited interconnection arrangements and other legal obligations require separate analysis.",
          "That does not mean ERCOT is exempt from all federal rules. Federal bulk-power reliability oversight, including applicable NERC standards, is a separate issue from wholesale rate jurisdiction. Avoid claiming that grid integration would automatically prevent or worsen any particular weather-related failure. Such a conclusion requires an engineering and economic counterfactual, not simply a statement about jurisdiction."
        ]
      },
      {
        "heading": "Read the ERCOT dashboard without confusing the numbers",
        "paragraphs": [
          "Open the [grid and market dashboard](https://www.ercot.com/gridmktinfo/dashboards). Compare actual demand and available supply for the same timestamp. A forecast line is not measured demand. Installed nameplate capacity is not the amount a resource can deliver during a particular hour. Plant outages, weather, fuel constraints, transmission constraints and storage duration can change available output.",
          "For a real example, [ERCOT’s yearly demand record](https://www.ercot.com/static-assets/data/news/content/a-peak-demand/all-time-records.htm), updated November 6, 2026, listed 91,155 MW for July 22, 2026 as provisional. ERCOT uses demand integrated over an hour, not an instantaneous reading; settlement can revise the record. That peak is not annual energy consumption, installed generation capacity or a measure of available reserves.",
          "Power is measured in megawatts (MW) and energy in megawatt-hours (MWh). A 100 MW resource operating for two hours produces 200 MWh. A 100 MW battery with 200 MWh of usable storage has a nominal two-hour discharge duration at that output, subject to state of charge and operating limits. A capacity number alone cannot establish how long the resource can supply power."
        ]
      },
      {
        "heading": "Reserves, scarcity and local outages",
        "paragraphs": [
          "Operating reserves are available resources that help respond when demand changes or equipment trips. ERCOT publishes operating conditions and alert information. Compare the specific reserve measure, the relevant time horizon and the current operating status rather than subtracting two unrelated capacity and forecast numbers.",
          "For a local outage, first consult your transmission/distribution utility or municipal/cooperative utility. A storm can damage neighborhood wires even when the bulk grid is balanced. During a systemwide reliability emergency, ERCOT may direct actions under its procedures; a conservation appeal is not itself evidence that every customer will lose service."
        ]
      },
      {
        "heading": "How to evaluate reliability reforms after 2021",
        "paragraphs": [
          "Texas adopted additional weather preparedness requirements and market changes after the February 2021 winter emergency. The Texas Energy Fund is a separate financing mechanism administered through the PUC, including financing for eligible generation projects. A proposed project, an approved loan, a construction milestone and an operating plant are different stages.",
          "Judge reliability using comparable seasonal assessments, actual outages and performance under stress. Load growth, demand response, fuel arrangements, generation mix, storage and transmission all matter. A favorable weather season cannot establish that a reform alone caused a reliability improvement. Track the relevant rule, effective date, implementation and measured result."
        ]
      },
      {
        "heading": "Electricity bills versus wholesale prices",
        "paragraphs": [
          "The customer's bill depends on the applicable retail contract or utility rate, consumption and delivery charges. A short wholesale price spike is not automatically the price a residential fixed-rate customer pays for all electricity that month. Compare the rate plan, fees, contract term and usage rather than using wholesale market price as a direct retail bill estimate.",
          "Worked comparison: Two hypothetical residential plans cover the same delivery territory. Plan A has a $20 monthly charge plus 11¢ per kWh; Plan B has no monthly charge plus 14¢ per kWh. In this example the per-kWh amounts already include delivery charges. Multiply usage by the per-kWh rate and add the fixed charge once. At 500 kWh Plan B is $5 less; at 1,000 kWh Plan A is $10 less. These are illustrations, not current rates, supplier rankings, or a complete bill; taxes, discounts and other adjustments are excluded.",
          "To make a real comparison, use the provider’s Electricity Facts Label for your delivery territory and your own monthly use, not just the advertised per-kWh number. Check whether delivery is included, which charges can change, and whether minimum-use fees or usage credits apply. The Public Utility Commission’s sample comparison uses 500, 1,000 and 2,000 kWh; your own bill may land between those points."
        ],
        "table": {"headers":["Monthly use","Plan A illustration","Plan B illustration"],"rows":[["500 kWh","$75","$70"],["1,000 kWh","$130","$140"],["2,000 kWh","$240","$280"]]}
      },
      {
        "heading": "Where to check the underlying record",
        "paragraphs": [
          "ERCOT's grid information and reports provide operating data; PUC filings document regulatory actions. The Legislature and its bill records establish statutory changes. Use [Texas Energy](/texas-energy) for the related policy context, [Texas Data Center](/data) for source methodology, and [the bill-reading guide](/texas-government/reference/how-to-read-a-texas-bill) to distinguish a proposal from enacted law."
        ]
      }
    ],
    "faq": [
      {
        "q": "Does ERCOT serve every Texas address?",
        "a": "No. ERCOT reports about 90% of the state's electric load; other systems serve parts of Texas."
      },
      {
        "q": "Does ERCOT set my residential electric rate?",
        "a": "No. The applicable retail contract or utility rate and delivery charges determine the bill."
      },
      {
        "q": "Is ERCOT entirely exempt from federal regulation?",
        "a": "No. The intra-ERCOT transmission exemption under particular Federal Power Act provisions is distinct from applicable federal reliability obligations."
      },
      {
        "q": "Do more installed megawatts guarantee reliability?",
        "a": "No. Available capacity, delivery constraints, duration, demand and contingency requirements matter at the relevant time."
      },
      {
        "q": "Where do I report a neighborhood outage?",
        "a": "Contact the utility responsible for delivering electricity to your address, not the grid operator's wholesale market desk."
      }
    ],
    "sources": [
      {"label":"PUCT — Electricity Facts Label usage and disclosure rule","url":"https://www.puc.texas.gov/agency/rulesnlaws/subrules/electric/25.475/25.475.pdf#page=8"},
      {"label":"PUCT — archived residential comparison at three usage levels","url":"https://ftp.puc.texas.gov/public/puct-info/industry/electric/rates/RESbill/bill24/June24Bill.pdf#page=1"},
      {
        "label": "ERCOT — organization and grid coverage",
        "url": "https://www.ercot.com/about"
      },
      {
        "label": "ERCOT — grid information",
        "url": "https://www.ercot.com/gridinfo"
      },
      {
        "label": "ERCOT — public dashboards",
        "url": "https://www.ercot.com/gridmktinfo/dashboards/"
      },
      {
        "label": "ERCOT — yearly peak demand record and methodology",
        "url": "https://www.ercot.com/static-assets/data/news/content/a-peak-demand/all-time-records.htm"
      },
      {
        "label": "FERC — ERCOT jurisdiction overview",
        "url": "https://www.ferc.gov/industries-data/electric/electric-power-markets/ercot"
      },
      {
        "label": "FERC — reliability standards explainer",
        "url": "https://www.ferc.gov/reliability-explainer"
      },
      {
        "label": "Public Utility Commission of Texas",
        "url": "https://www.puc.texas.gov/"
      },
      {
        "label": "Texas Energy Fund",
        "url": "https://www.txenergyfund.texas.gov/"
      }
    ],
    "related": [
      "texas-water-rights-explained",
      "how-a-bill-becomes-texas-law",
      "why-texas-has-no-income-tax"
    ],
    "cta": {
      "label": "Texas energy policy and reporting",
      "href": "/texas-energy"
    },
    "keyTakeaways": [
      "ERCOT operates the bulk grid for roughly 90% of Texas load, not all utilities.",
      "Wholesale jurisdiction and reliability obligations are separate.",
      "Compare actual available supply, demand and time horizon before drawing conclusions about reliability."
    ]
  },

  "border-security-state-role": {
    "updated": "2026-12-03",
    "editorNote": "Substantive December 3, 2026 source review. Corrected the 2021 launch and disaster dates, distinguished state and federal authority and court procedure, removed unsupported cumulative spending and county-consensus claims, and replaced generalized Guard status claims with duty-status distinctions. This is public-policy reporting, not legal advice.",
    "intro": [
      "Operation Lone Star began March 4, 2021 as a Texas-led border-security initiative combining state law enforcement, military support and local agency cooperation, according to the Texas Department of Public Safety. Governor Greg Abbott issued a separate border-related disaster proclamation on May 31, 2021. Those dates describe the launch and subsequent emergency declaration; they are not the legal basis for every later operation.",
      "The important distinction is between Texas criminal-law enforcement and federal immigration functions. A state police officer, a Guard member and a federal immigration officer may participate in related operations but do not automatically have identical authority. Read the [Texas border-security public-records reference](/texas-border-security) for a broader comparison and budget data."
    ],
    "sections": [
      {
        "heading": "Who participates, and what their roles mean",
        "paragraphs": [
          "The DPS description lists Highway Patrol, special agents, Texas Rangers, aircraft and tactical boat teams working with the National Guard and local law enforcement. State officers may investigate and enforce applicable Texas criminal laws. County and municipal agencies have their own duties, jurisdictions, arrangements and resources; their participation should not be presumed from statewide announcements alone.",
          "The Texas Military Department includes the Army National Guard, Air National Guard and Texas State Guard. Its mission covers support to state and federal authorities. Operational roles may include logistics, observation or other assigned support; determine the authority from the applicable statute, mission orders and duty status instead of assuming that every uniformed participant exercises arrest powers."
        ]
      },
      {
        "heading": "State criminal law is distinct from federal immigration law",
        "paragraphs": [
          "Federal agencies administer immigration admission, removal and border inspections under federal law. Texas can enforce applicable state criminal statutes subject to constitutional and statutory limits. A person being arrested under state law is not the same as a person being placed into federal immigration custody or ordered removed.",
          "Federal law also permits specific immigration-officer functions to be performed by state or local officers under written agreements under 8 U.S.C. §1357(g), with designated duties, training and supervision. The existence of a cooperative operation alone does not establish who has which federal powers. Read the agreement and applicable legal authority for the particular agency."
        ]
      },
      {
        "heading": "Read the constitutional and court records separately",
        "paragraphs": [
          "Texas officials have invoked constitutional arguments about state power in border disputes. The state’s litigating position is not a judicial ruling. The Supremacy Clause, federal statutes and constitutional provisions governing state and federal power are part of the legal analysis, and courts may resolve particular issues differently.",
          "For example, Texas SB 4 from the 2023 fourth called session added state immigration-related offenses and return-order provisions. On April 24, 2026 the Fifth Circuit in No. 24-50149 vacated a preliminary injunction for lack of standing; the court did not resolve the underlying preemption merits. A later case, No. 26-50418, produced a May 29 stay pending appeal of a separate district court injunction. A stay concerns the effect of relief while an appeal proceeds; it is not a final decision on constitutionality.",
          "These are dated procedural events, not a claim about which provisions can be enforced today. Check subsequent orders in the relevant docket and the precise statutory section before reporting current legal effect."
        ]
      },
      {
        "heading": "How to read funding and performance claims",
        "paragraphs": [
          "The Legislative Budget Board’s 2026–27 General Appropriations Act contains an Article IX border-security schedule that identifies funding by agency and compares bienniums. Appropriations authorize spending; actual expenditures are a separate measure. A multi-year total must identify the relevant fiscal period, accounting definition and source, and avoid counting transfers twice. This guide does not repeat an unsupported cumulative dollar figure.",
          "Agency press releases can document what an agency announced. Arrests, seizures, encounters, detention admissions and removals are different outcomes, and reporting periods may vary. To assess a particular operation, compare the original dated agency report with its methodology, expenditure records and relevant independent records."
        ]
      },
      {
        "heading": "What to verify when a local border story breaks",
        "paragraphs": [
          "Identify the agency that conducted the operation, the location and date, and the authority or order cited. Separate an arrest allegation from an adjudicated result, and state custody from federal immigration custody. For military personnel, check whether the mission is state active duty, federally funded Title 32 service or federal Title 10 service; the command and authority differ.",
          "For public spending and local effects, check the enacted budget, agency reports, court records and county documentation. Do not extrapolate a claim of statewide consensus from a single official statement. The public-records guide on this site provides a starting point for comparing legal authority, geography and budget definitions."
        ]
      }
    ],
    "faq": [
      {
        "q": "Can Texas officers exercise federal immigration authority?",
        "a": "Specific federal functions may be available under federal law, including written §1357(g) arrangements. State criminal-law authority and federal immigration authority are distinct; check the applicable agreement and law."
      },
      {
        "q": "Is every Texas National Guard member on state active duty?",
        "a": "No. Guard personnel can serve under different duty statuses, with different command arrangements and mission orders. Determine the status for the particular deployment."
      },
      {
        "q": "Did the April 2026 Fifth Circuit ruling decide SB 4’s constitutional merits?",
        "a": "No. The April 24 ruling addressed standing and vacated the preliminary injunction. A later stay in a separate case also did not settle the underlying merits."
      },
      {
        "q": "Does the Texas border budget equal actual spending?",
        "a": "No. An appropriation is authorization; actual expenditure requires separate accounting records. Compare the same period and category."
      }
    ],
    "sources": [
      {
        "label": "Texas DPS — Operation Lone Star mission and launch date",
        "url": "https://www.dps.texas.gov/operationlonestar"
      },
      {
        "label": "Office of the Governor — March 2022 anniversary and 2021 disaster declaration",
        "url": "https://gov.texas.gov/news/post/governor-abbott-dps-texas-national-guard-mark-one-year-anniversary-of-operation-lone-star"
      },
      {
        "label": "Texas Military Department — organization and mission",
        "url": "https://tmd.texas.gov/about-us"
      },
      {
        "label": "U.S. Code — 8 U.S.C. §1357, including subsection (g)",
        "url": "https://uscode.house.gov/us/usc/119-124/t8/s1357/"
      },
      {
        "label": "Fifth Circuit — April 24, 2026 opinion, No. 24-50149",
        "url": "https://www.ca5.uscourts.gov/Opinions/pub/24/24-50149-CV2.pdf"
      },
      {
        "label": "Fifth Circuit — May 29, 2026 order, No. 26-50418 (court order reproduced by TMCEC)",
        "url": "https://www.tmcec.com/wp-content/uploads/2026/05/26-50418_documents.pdf"
      },
      {
        "label": "Texas Municipal Courts Education Center — SB 4 dated case chronology",
        "url": "https://www.tmcec.com/resources/sb4/"
      },
      {
        "label": "Legislative Budget Board — enacted 2026–27 General Appropriations Act",
        "url": "https://www.lbb.texas.gov/Documents/Appropriations_Bills/89/Final/General_Appropriations_Act_2026_2027.pdf"
      }
    ],
    "related": [
      "texas-border-policy-full-guide",
      "texas-border-geography-101",
      "how-a-bill-becomes-texas-law"
    ],
    "cta": {
      "label": "Compare Texas and federal border authority and budget records",
      "href": "/texas-border-security"
    },
    "keyTakeaways": [
      "DPS dates the Operation Lone Star launch to March 4, 2021; the border disaster proclamation followed May 31, 2021.",
      "State criminal enforcement and federal immigration functions are not interchangeable.",
      "Guard missions depend on duty status and orders.",
      "The dated 2026 SB 4 procedural rulings do not settle all constitutional merits.",
      "Budget authorization, actual spending and enforcement outcomes are distinct measures."
    ]
  },
  "texas-gun-laws-explained": {
    "updated": "2026-11-25",
    "editorNote": "Substantive legal accuracy review. Corrected outdated age and enforcement guidance, repealed statutory citations, property notices and misleading statements about federal law. Focused December 25 citation addition identifies the original August 25, 2022 court opinion; broader November 25 review date unchanged. General public-information guide, not individualized legal advice.",
    "intro": [
      "Texas firearm law is a combination of state statutes, federal law, court decisions and location-specific restrictions. The 2021 permitless handgun carry law changed the licensing framework, but it did not eliminate the other requirements. A person who may lawfully possess a firearm is not necessarily authorized to carry it in every setting.",
      "This guide explains how to identify the controlling law and avoid relying on obsolete summaries. For the legislative background, see our [HB 1927 and permitless carry guide](/news/constitutional-carry-one-year-later)."
    ],
    "sections": [
      {
        "heading": "Separate possession, carrying and transfer rules",
        "paragraphs": [
          "The Texas Penal Code, particularly Chapter 46, governs several different offenses involving weapons. Federal restrictions also apply independently of state law. A change in a Texas licensing requirement does not automatically change federal possession, transfer or other restrictions.",
          "Do not infer personal eligibility from a single age, license, conviction or court decision. Criminal history, protective orders and other circumstances can affect eligibility. Seek qualified legal advice before acting if any restriction may apply."
        ]
      },
      {
        "heading": "The age rule and subsequent court decision",
        "paragraphs": [
          "The statutory text includes a minimum age of 21 for the relevant permitless carry provision. The [August 25, 2022 federal district court opinion](https://www.govinfo.gov/content/pkg/USCOURTS-txnd-4_21-cv-01245/pdf/USCOURTS-txnd-4_21-cv-01245-0.pdf) in Firearms Policy Coalition v. McCraw, No. 4:21-cv-1245-P, is the original judicial record. The Texas State Law Library explains the ruling’s age-only enforcement limitation for otherwise eligible 18-to-20-year-olds. DPS has also published licensing eligibility guidance reflecting the ruling.",
          "This distinction matters because a quotation from the statute alone may not describe current enforcement. It is not a general exemption from other state or federal firearm restrictions, and the decision does not resolve every transfer or possession question."
        ]
      },
      {
        "heading": "Restricted locations and property notices",
        "paragraphs": [
          "Consult current Penal Code Section 46.03 and the law applicable to the specific premises. Earlier summaries citing Section 46.035 as a current separate prohibition are obsolete; that section was repealed in 2021. Restrictions involving schools, court facilities, voting locations and other sensitive places must be considered independently of general eligibility.",
          "Private-property notice is another distinct subject. Sections 30.05, 30.06 and 30.07 address different trespass and handgun notice provisions. Do not assume a single type of sign governs every situation or that a license overrides an owner's lawful restrictions. Respect restrictions and leave a firearm secured rather than entering when uncertain."
        ]
      },
      {
        "heading": "Licensing and interstate travel",
        "paragraphs": [
          "The Department of Public Safety continues to administer Texas handgun licensing. Permitless carry does not abolish the license, nor does a Texas license provide universal authority outside Texas or on federal property. Consult the current official guidance and the jurisdiction involved rather than relying on a fixed number of states recognizing a license.",
          "For a specific license question, use the [DPS agency profile](/texas-government/agencies/texas-department-public-safety) and the official licensing program. A court decision about one provision does not automatically change the rest of the licensing system."
        ]
      },
      {
        "heading": "Storage, children and household safety",
        "paragraphs": [
          "Penal Code Section 46.13 addresses making firearms accessible to children under specified circumstances. An injury is not required for every offense under that provision. Treat safe storage as a prevention responsibility, not merely a question of criminal liability.",
          "Keep firearms unloaded and securely locked against unauthorized access, with ammunition stored separately. Do not leave unsecured firearms in vehicles or accessible to children. Consult official safe-storage information and qualified instruction; if a child may have accessed a firearm or there is immediate danger, move to safety and contact emergency services."
        ]
      },
      {
        "heading": "Use of force and federal restrictions",
        "paragraphs": [
          "Chapter 9 of the Texas Penal Code governs justification and use of force. These provisions depend on the facts and legal conditions; they are not blanket permission to threaten or use a weapon. Avoid confrontation, prioritize safety and call emergency services when necessary. Obtain independent legal advice for a specific incident.",
          "The National Firearms Act and other federal laws remain relevant. Earlier generalized statements about a fixed federal tax amount, processing time, or a Texas-only exception should not be treated as current law. Federal rules, guidance and court decisions can change independently of the Texas statutes."
        ]
      },
      {
        "heading": "How to verify a firearm-law claim",
        "paragraphs": [
          "Start with the current codified provision and the specific legislative history. Compare the effective date, subsequent amendments and current court or agency guidance. A filed bill is not an enacted law. Our [Texas bill reading guide](/texas-government/reference/how-to-read-a-texas-bill) explains how to distinguish these records.",
          "The State Law Library provides a useful public starting point, but neither that library nor this publication determines your individual legal eligibility. If uncertain, do not carry until you obtain reliable legal advice."
        ]
      }
    ],
    "faq": [
      {
        "q": "Does permitless carry repeal all Texas firearm restrictions?",
        "a": "No. Possession, sensitive locations, property restrictions and federal laws remain separate legal questions."
      },
      {
        "q": "Why do some sources say 21 while others discuss adults aged 18 to 20?",
        "a": "The statutory age language and the 2022 court ruling differ. Current State Law Library and DPS guidance explain the age-only enforcement limitation."
      },
      {
        "q": "Is Section 46.035 still current?",
        "a": "No. It was repealed in 2021. Consult current Chapter 46 rather than relying on that obsolete citation."
      },
      {
        "q": "Can a Texas license override federal restrictions?",
        "a": "No. A Texas license does not override federal law or the law of another jurisdiction."
      },
      {
        "q": "Where should I check current legal requirements?",
        "a": "Start with the Texas statutes, State Law Library and DPS. Obtain qualified legal advice for individual facts."
      }
    ],
    "sources": [
      {
        "label": "Texas Penal Code Chapter 46",
        "url": "https://tcss.legis.texas.gov/resources/PE/htm/PE.46.htm"
      },
      {
        "label": "Texas Penal Code Chapter 30",
        "url": "https://tcss.legis.texas.gov/resources/PE/htm/PE.30.htm"
      },
      {
        "label": "Federal district court — August 25, 2022 opinion and docket record",
        "url": "https://www.govinfo.gov/app/details/USCOURTS-txnd-4_21-cv-01245/USCOURTS-txnd-4_21-cv-01245-0"
      },
      {
        "label": "State Law Library — permitless carry",
        "url": "https://sll.texas.gov/faqs/permitless-carry-guns/"
      },
      {
        "label": "State Law Library — carry of firearms",
        "url": "https://guides.sll.texas.gov/gun-laws/carry-of-firearms"
      },
      {
        "label": "DPS — handgun licensing eligibility",
        "url": "https://www.dps.texas.gov/section/handgun-licensing/faq/eligibility-faqs"
      },
      {
        "label": "State Law Library — private property",
        "url": "https://guides.sll.texas.gov/gun-laws/businesses-private-property"
      },
      {
        "label": "HB 1927 official legislative history",
        "url": "https://capitol.texas.gov/BillLookup/History.aspx?LegSess=87R&Bill=HB1927"
      },
      {
        "label": "Texas Government Code Chapter 411",
        "url": "https://tcss.legis.texas.gov/resources/GV/htm/GV.411.htm"
      },
      {
        "label": "Texas Penal Code Chapter 9",
        "url": "https://tcss.legis.texas.gov/resources/PE/htm/PE.9.htm"
      },
      {
        "label": "State Law Library — storage and safety",
        "url": "https://guides.sll.texas.gov/gun-laws/storage-safety"
      },
      {
        "label": "ATF — National Firearms Act",
        "url": "https://www.atf.gov/rules-and-regulations/laws-alcohol-tobacco-firearms-and-explosives/national-firearms-act"
      }
    ],
    "related": [
      "constitutional-carry-one-year-later",
      "how-a-bill-becomes-texas-law"
    ],
    "cta": {
      "label": "Explore Texas law and statutory resources",
      "href": "/laws"
    },
    "keyTakeaways": [
      "Permitless carry does not remove state or federal restrictions.",
      "Read current statutory text alongside court decisions and agency guidance.",
      "Section 46.035 was repealed; current Chapter 46 controls.",
      "Safe storage and avoiding confrontation are public-safety priorities."
    ]
  },
  "texas-property-tax-laws-explained": {
    updated: "2026-07-15",
    intro: [
      "Texas property taxes are local taxes operating inside a statewide constitutional and statutory framework. This guide focuses on the public-policy structure: how appraisal authority, tax-rate adoption, school finance, relief measures, and taxpayer appeal rights fit together.",
      "Texas property tax law is a mix of the Property Tax Code, constitutional provisions, school-finance law, tax-rate procedures, and voter-approved amendments. KTR covers those government choices and their implementation. For practical homeowner tasks — estimating a bill, filing an exemption, finding an appraisal district, or preparing a protest — use [TexasDefined's property-tax guide](https://texasdefined.com/learn/property-taxes) and [property-tax tools](https://texasdefined.com/decide/property-taxes).",
    ],
    sections: [
      {
        heading: "Why Texas Relies on Property Tax So Heavily",
        paragraphs: [
          "Texas has no personal income tax, and voters made that permanent with a 2019 constitutional amendment. That leaves property tax as the primary funding mechanism for local government — school districts, counties, cities, community colleges, hospital districts, MUDs, and emergency-service districts all draw from it. The state itself does not levy property tax; the whole system is local, which is why identical homes in adjacent ZIP codes can carry very different bills.",
          "For a broader fiscal context, see [Why Texas Has No State Income Tax](/news/why-texas-has-no-income-tax). Local tax burdens are shaped by elected governing bodies, budget decisions, bond elections, appraisal rules, exemptions, and state school-finance policy.",
        ],
      },
      {
        heading: "How Your Property Gets Valued: County Appraisal Districts",
        paragraphs: [
          "Every Texas county has a Central Appraisal District (CAD) governed by a board and led by a chief appraiser. The CAD is legally independent of every taxing entity — the county doesn't set your value, the school district doesn't set your value, only the CAD does. Values are certified in July and used by every entity that draws from your property.",
          "By statute, the CAD must appraise at market value as of January 1 each year using mass appraisal techniques. Residential appraisers analyze comparable sales, adjust for differences, and generate a value for every parcel. The methodology is public. The result is the 'appraised value' that appears on your April notice.",
          "For homestead properties, the Texas Constitution caps the growth of the taxable value at 10% per year regardless of how much the market value rose. That 'assessed value' is what your rate is applied to, not the raw market number. For non-homestead residential properties valued at $5 million or less, a temporary 20% growth cap runs through the 2026 tax year.",
          "KTR covers the legal division of authority among appraisal districts, appraisal review boards, taxing units, and the Legislature. For appraisal-district lookup help and homeowner process guidance, use [TexasDefined's appraisal-district guide](https://texasdefined.com/learn/appraisal-districts).",
        ],
      },
      {
        heading: "The Homestead Exemption and Other Statutory Reductions",
        paragraphs: [
          "The residence homestead exemption is the single largest property-tax reduction many Texans will qualify for. Following the November 2025 constitutional amendments, the school-district homestead exemption is $140,000. Homeowners age 65 or older or with a qualifying disability receive an additional $60,000 school-district exemption plus a school-tax ceiling for qualifying homeowners.",
          "Optional local homestead exemptions of up to 20% of appraised value may be adopted by counties, cities, and other taxing units. Many major counties have adopted them. Disabled veterans qualify for exemptions ranging from $5,000 to a full exemption depending on VA disability rating; 100% disabled veterans and their surviving spouses pay no property tax on their homestead.",
          "Eligibility and filing are administered through appraisal districts under state law, and the applicable rules can change by tax year and circumstance. For filing steps, forms, and homeowner-specific guidance, use [TexasDefined's homestead exemption guide](https://texasdefined.com/do/homestead-exemption).",
        ],
      },
      {
        heading: "How Rates Are Set: Truth-in-Taxation and the Voter-Approval Rate",
        paragraphs: [
          "Each taxing entity — school district, county, city, hospital district, and so on — must adopt a tax rate every year. That rate is expressed in dollars per $100 of assessed valuation. Rates are the second half of the bill; the first half is your assessed value.",
          "The 'no-new-revenue rate' is the rate that would generate the same total revenue as last year on the same properties. The 'voter-approval rate' is generally the no-new-revenue rate plus 3.5% for most cities and counties and 2.5% for school districts. If a taxing unit adopts a rate above the voter-approval rate, voters automatically get a rollback election in November — a reform put in place by Senate Bill 2 in 2019 to force elected officials to defend increases at the ballot box.",
          "Truth-in-taxation notices must be published, posted online, and mailed to homeowners in advance of the rate-adoption hearing. The Texas Comptroller maintains a truth-in-taxation lookup site where any resident can see every entity's proposed rate side by side.",
        ],
      },
      {
        heading: "How the Bill Is Actually Calculated",
        paragraphs: [
          "The formula is straightforward: assessed value minus exemptions, times the sum of all applicable tax rates, divided by 100. If your home is assessed at $400,000, your homestead exemption is $140,000 for school purposes, and your school district rate is $1.05 per $100, your school-district portion is (($400,000 − $140,000) × 1.05) / 100 = $2,730. Add the county, city, MUD, and hospital-district portions, each calculated on their own exempted taxable value and their own rate, and you have the total bill.",
          "Bills are mailed in October and are legally due by January 31 without penalty. Payment options include installment plans for homeowners 65 and older and for qualifying disabled Texans, plus escrowed payment through the mortgage servicer for most buyers.",
        ],
      },
      {
        heading: "Your Right to Protest — And Why You Should",
        paragraphs: [
          "Every property owner has a statutory right to protest the appraised value each year. The typical protest deadline is May 15 or 30 days after the notice was mailed, whichever is later. Two grounds carry the most weight: (1) the market value is too high compared to actual sales of comparable properties, and (2) the appraisal is unequal — comparable properties in the neighborhood are appraised for less on a per-square-foot basis.",
          "The process starts with an informal meeting at the CAD, where a substantial percentage of protests are resolved. If not, the case moves to the Appraisal Review Board (ARB) — a panel of citizen volunteers who hear evidence from both sides. ARB hearings are not adversarial in the courtroom sense; they are structured, brief, and evidence-driven. From an ARB order, the property owner may appeal to district court, to binding arbitration, or to SOAH (the State Office of Administrative Hearings) depending on the property type.",
          "KTR covers the statutory protest and appeal framework and any legislative changes to those rights. For homeowner deadlines, evidence preparation, and step-by-step protest workflow, use [TexasDefined's property-tax protest guide](https://texasdefined.com/do/property-tax-protest).",
        ],
      },
      {
        heading: "What the 2023 and 2025 Reform Packages Actually Changed",
        paragraphs: [
          "The 2023 reform package (SB 2, the constitutional Proposition 4) delivered the largest one-time property tax reduction in Texas history: $18 billion. It compressed school district M&O rates by roughly 10.7 cents, raised the school-district homestead exemption from $40,000 to $100,000, and introduced the temporary 20% cap on non-homestead residential properties valued at $5 million or under.",
          "The 2025 constitutional amendment approved by voters raised the homestead exemption further to $140,000 and expanded the additional over-65/disabled exemption. School district rate compression continued in the 2025 budget. Both packages left the underlying formula intact — Texas still funds schools through property tax with state supplementation — but shifted a meaningful share of the burden off the residential homeowner.",
          "For related KTR coverage, see [Texas property-tax policy and relief](/issues/texas-property-tax-relief) and [Texas school finance](/news/texas-school-finance-explained). For household estimates, use [TexasDefined's property-tax tools](https://texasdefined.com/decide/property-taxes).",
        ],
      },
      {
        heading: "Special Situations: Ag-Use, Wildlife, Timber, and Open Space",
        paragraphs: [
          "Texas allows productivity-based appraisal for land in agricultural, wildlife, or timber use — often shorthanded as 'ag exemption,' though it is technically a special use valuation. The valuation is based on the land's productive value, not market value, resulting in dramatically lower tax bills on qualifying tracts. Rules and minimum acreage vary by county.",
          "Rollback taxes apply when land drops out of qualifying use — typically five years of the difference between what was paid and what would have been paid at market value, with interest. Anyone buying land with an existing ag valuation should confirm the current productivity status and understand what an intended change of use would trigger.",
        ],
      },
      {
        heading: "MUDs, PIDs, and the Other Line Items That Surprise Newcomers",
        paragraphs: [
          "A Municipal Utility District (MUD) is a special-purpose local government created to finance water, sewer, and drainage infrastructure in a developing subdivision. MUDs levy their own property tax, sometimes at rates of $0.50-$1.00 per $100, which sits on top of the county, city, and school portions of your bill.",
          "Public Improvement Districts (PIDs) and Emergency Services Districts (ESDs) function similarly. Buyers of new construction in Texas's expanding suburbs should ask specifically about every overlapping district before closing — the true tax rate is the sum of every entity your property falls inside, and it can meaningfully change what a $400,000 house actually costs to hold.",
          "For a broader look at these overlapping entities, see [What Local Governments Actually Control in Texas](/news/what-local-governments-control).",
        ],
      },
      {
        heading: "Enforcement, Delinquency, and the Statute of Limitations",
        paragraphs: [
          "Unpaid property taxes accrue penalty and interest starting February 1. After delinquency, the taxing unit can sue for a personal judgment, place a lien on the property, and ultimately foreclose. Tax lien foreclosures happen at monthly courthouse-step auctions in every Texas county.",
          "Texas has a strong statutory framework for tax deferrals for homeowners 65 and over and for surviving spouses — the tax accrues but cannot be collected during the deferral period, protecting seniors on fixed incomes from being taxed out of long-held homes. Interest continues to accumulate; the deferral is not forgiveness.",
        ],
      },
      {
        heading: "Policy coverage versus homeowner action steps",
        paragraphs: [
          "KTR follows changes to the statewide legal framework: legislation, constitutional amendments, school-finance policy, tax-rate rules, appraisal law, local taxing authority, and implementation of enacted relief. Those policy questions remain part of KTR even when they affect individual tax bills.",
          "TexasDefined owns the practical homeowner workflow. Use its [property-tax guide](https://texasdefined.com/learn/property-taxes), [homestead exemption guide](https://texasdefined.com/do/homestead-exemption), [appraisal-protest guide](https://texasdefined.com/do/property-tax-protest), [appraisal-district guide](https://texasdefined.com/learn/appraisal-districts), and [property-tax tools](https://texasdefined.com/decide/property-taxes) for household-specific tasks.",
        ],
      },
    ],
    faq: [
      {
        q: "Who controls Texas property-tax policy?",
        a: "The Texas Constitution and Legislature set statewide rules, while appraisal districts determine values and local taxing units adopt rates and budgets within that framework.",
      },
      {
        q: "How is appraisal policy different from tax-rate policy?",
        a: "Appraisal districts determine taxable-property values under state law; cities, counties, school districts, and other taxing units separately adopt rates. A change in one does not prove a change in the other.",
      },
      {
        q: "What does school-tax compression change?",
        a: "Compression reduces school-district maintenance-and-operations tax rates through state finance policy. It is different from a homestead exemption or an appraisal limitation, which operate elsewhere in the tax calculation.",
      },
      {
        q: "Why do constitutional amendments matter to property-tax relief?",
        a: "Texas constitutional provisions can establish or change major limits and exemptions, and voter-approved amendments can alter the framework the Legislature and local governments must follow.",
      },
      {
        q: "Where does KTR draw the line between policy coverage and homeowner help?",
        a: "KTR covers legislation, constitutional changes, school finance, rate policy, local taxing authority, and implementation. TexasDefined handles calculators, filing steps, appraisal-protest preparation, appraisal-district help, and payment logistics.",
      },
    ],
    sources: [
      {
        label: "Texas Property Tax Code (Title 1)",
        url: "https://statutes.capitol.texas.gov/?link=TX",
      },
      {
        label: "Texas Comptroller — Property Tax Assistance",
        url: "https://comptroller.texas.gov/taxes/property-tax/",
      },
      { label: "Truth-in-Taxation Portal", url: "https://truth-in-taxation.com/" },
      {
        label: "Constitutional Amendments Ballot History",
        url: "https://www.sos.state.tx.us/elections/historical/index.shtml",
      },
      {
        label: "Senate Bill 2 (2019) Bill Text",
        url: "https://capitol.texas.gov/BillLookup/History.aspx?LegSess=86R&Bill=SB2",
      },
    ],
    related: [
      "why-texas-has-no-income-tax",
      "what-local-governments-control",
      "how-texas-counties-spend",
      "texas-school-finance-explained",
      "texas-new-laws-2026",
    ],
    cta: { label: "Estimate Your Bill With Our Calculator", href: "https://texasdefined.com/decide/property-taxes" },
    keyTakeaways: [
      "Texas property taxation is locally administered inside a statewide constitutional and statutory framework.",
      "Appraisal rules, exemptions, tax-rate adoption, and school-finance policy operate at different points in the system and should not be treated as the same kind of relief.",
      "Local taxing units adopt rates separately from the appraisal process, while state law sets the procedures and limits they must follow.",
      "Property owners have statutory protest and appeal rights; KTR covers changes to those rights while TexasDefined owns the filing workflow.",
      "KTR tracks legislation, constitutional changes, school-finance policy, local taxing authority, and implementation; TexasDefined handles household calculators and homeowner action steps.",
    ],
  },
  "texas-election-laws-explained": {
    "updated": "2026-12-03",
    "editorNote": "Substantive source review December 3, 2026. Corrects the former early-voting date ranges, statewide-hours and countywide-polling conflation, mail-ballot eligibility, registration submission rule, and overbroad election administration claims. The original July 15 publication date is retained. This is a nonpartisan description of election law, not a substitute for the current official calendar, county instructions, or legal advice.",
    "intro": [
      "Texas voting procedures come from the Election Code, federal voting-rights law, and instructions issued by the officials conducting each election. This guide separates statewide rules from county implementation and distinguishes early voting in person, Election Day voting and voting by mail. Election dates, locations and applicable legal provisions can change, so use the Secretary of State's current calendar and your county election office for a specific election.",
      "The November 3, 2026 general election has already taken place. Its official deadlines below are retrospective examples, not deadlines for a future election. Texas enacted SB 2753 in 2025, but its changes to voting periods are tied to a separate implementation report; readers should not use its effective date alone to infer which rules govern their next ballot."
    ],
    "sections": [
      {
        "heading": "Who administers Texas elections",
        "paragraphs": [
          "The Texas secretary of state is the state's chief election officer. Local administration involves county voter registrars, county clerks or election administrators and, for some local elections, the political subdivision conducting the election. State law sets rules for registration, ballot access and voting; local officials publish the actual locations, hours, sample ballots and other arrangements for the particular election. Those responsibilities are not interchangeable.",
          "Use [Keep TX Red's county election office directory](/county-elections) to locate the relevant official office and the [Secretary of State's election calendar](https://www.sos.state.tx.us/elections/voter/important-election-dates.shtml) to identify statewide dates. A local school, city or special election may have a different calendar."
        ]
      },
      {
        "heading": "Registration: eligibility, submission and effective date",
        "paragraphs": [
          "Texas eligibility generally requires U.S. citizenship, residence in the county of registration, and age 18 by Election Day; a person may submit an application at 17 years and ten months. Restrictions apply to a felony conviction unless the applicable sentence, supervision or other legal restoration requirements have been satisfied, and to certain probate-court incapacity determinations. A partial incapacity determination that preserves voting rights is not the same as loss of the right to vote. The official registration FAQ explains the applicable conditions.",
          "Under Election Code section 13.143, an approved registration generally takes effect on the 30th day after submission or upon reaching age 18, whichever is later. A properly addressed, prepaid application sent by mail is treated as submitted when placed in the mail; the postmark normally establishes that date. If the regular deadline falls on a weekend or legal holiday, the statute provides a next-business-day rule. This is not a blanket requirement that a mailed registration be physically received by the 30th day.",
          "Texas does not offer general same-day registration. The official online application form generally must be printed and returned; check the state portal for methods available for updating an existing registration or registering in connection with an eligible driver-license transaction. An approved registration can remain effective while the voter continues to qualify. Movers should verify registration and the county of record; suspense, address changes and limited ballots have specific procedures rather than a universal rule that every move invalidates registration."
        ]
      },
      {
        "heading": "Photo identification and reasonable impediment procedures",
        "paragraphs": [
          "The Secretary of State identifies seven generally accepted forms of photo ID for in-person voting. They include Texas-issued driver's license, election identification certificate, personal ID and handgun license, plus a U.S. military photo ID, citizenship certificate with photo or passport. Except for the citizenship certificate that does not expire, applicable expiration allowances differ by age: a voter under 70 generally may use an otherwise valid form expired within four years; voters at least 70 may use an otherwise valid form regardless of the length of expiration.",
          "An eligible voter who neither possesses one of the accepted photo IDs nor can reasonably obtain one may use the statutory reasonable-impediment procedure with an accepted supporting document. Merely forgetting an ID that the voter possesses is not the same situation. Separate permanent or temporary exceptions and provisional-ballot cure procedures may apply. Consult the official voter-ID and voter-rights guidance instead of assuming a utility bill is an unconditional replacement for photo identification."
        ]
      },
      {
        "heading": "Early voting in person: calendar and access",
        "paragraphs": [
          "Under the earlier version of Election Code section 85.001, the ordinary in-person early voting period begins on the 17th day preceding Election Day and runs through the fourth day before it, subject to holiday, weekend and election-specific exceptions. A separate 10th-day start applies to specified runoff elections. The regular primary is not automatically a runoff; its timing must be confirmed using the official calendar.",
          "The enrolled 2025 SB 2753 changes the ordinary period to the 12th day preceding Election Day through the day before Election Day, with a separate May schedule. Sections 32 and 33 require an implementation report from the secretary of state and apply the changes to elections ordered on or after publication of that report. The law's September 1, 2025 effective date is therefore not by itself proof that a particular election is using the new schedule. Verify the applicable election order and current official calendar.",
          "These are the official published dates for two completed 2026 elections. They demonstrate why the former generic early-voting ranges were incorrect. Do not use these past examples as the calendar for the next election."
        ],
        "table": {
          "headers": [
            "2026 election (completed)",
            "In-person early voting",
            "Election Day"
          ],
          "rows": [
            [
              "March regular primary",
              "February 17–27",
              "March 3"
            ],
            [
              "November general",
              "October 19–30",
              "November 3"
            ]
          ]
        },
        "bullets": [
          "Eligible registered voters may use any designated early voting site within their county for the election, subject to applicable territory-specific rules. This does not depend on Election Day participation in the countywide polling program.",
          "Early voting locations and hours are not universally identical. Verify the county's published schedule and any election-specific exceptions before traveling."
        ]
      },
      {
        "heading": "Election Day voting and provisional ballots",
        "paragraphs": [
          "Ordinary Election Day polling hours are 7 a.m. to 7 p.m. statewide. Check the official county lookup to determine whether your election uses countywide vote centers or precinct-based locations. A county participating in the Countywide Polling Place Program may allow eligible voters to vote at a designated vote center countywide on Election Day; other elections use assigned precinct locations. That distinction differs from ordinary in-person early voting access.",
          "A voter whose name is missing from the registration list or who has an unresolved identification issue may be entitled to a provisional ballot. The actual disposition depends on statutory eligibility and verification; a provisional ballot at the wrong location is not a promise that any particular contest will count. For certain photo-ID problems, the Secretary of State describes a six-calendar-day period following Election Day to present qualifying ID, supporting documentation and declaration where applicable, or an applicable exemption to the voter registrar."
        ]
      },
      {
        "heading": "Voting by mail: eligibility and deadlines",
        "paragraphs": [
          "Texas limits regular voting by mail to specified categories. They include voters at least age 65 on Election Day, people who meet the statutory sickness or disability criteria, qualifying absence from the county during voting and on Election Day, expected childbirth within the statutory time window, certain eligible confined voters, and civil commitment under Health and Safety Code Chapter 841. Eligibility is not simply a preference to avoid a polling place.",
          "An Application for Ballot by Mail generally must reach the early voting clerk no later than the statutory deadline; the official calendar distinguishes receipt from postmark. Ballot application and return-envelope identifying information are subject to verification and correction processes. The ordinary domestic return deadline is distinct from application receipt, and the official calendar lists exceptions for qualifying postmarked ballots and military or overseas voters. Consult the exact election's official instructions, rather than relying on a single generic deadline."
        ]
      },
      {
        "heading": "Primaries, runoffs and separate elections",
        "paragraphs": [
          "Texas does not register voters by political party. A voter who participates in a party primary establishes an affiliation under the Election Code for that calendar year and generally may not switch to another party's primary runoff in that year. General elections are different; the primary choice does not compel a voter to vote for a particular party at the general election.",
          "A primary runoff is a separate election when no candidate meets the relevant nomination threshold. Statewide general elections, May uniform elections and special elections may have distinct schedules and eligibility rules. The official calendar and sample ballot identify the actual office or measure to be decided; not every election includes every office, bond or constitutional amendment."
        ]
      },
      {
        "heading": "Privacy, assistance, language access and complaints",
        "paragraphs": [
          "Voters are entitled to cast a private ballot without intimidation. Election Code Chapter 61 sets restrictions on electioneering and use of communication or recording devices in and near polling places, with defined exceptions. Poll watchers, election officials and members of the public have different authorized roles; access does not include permission to view how someone marks a secret ballot.",
          "Voters needing assistance because of disability, inability to read the ballot or a language barrier should consult official instructions for accessible equipment, curbside voting, interpreters and assistance. Federal Voting Rights Act section 203 applies to covered jurisdictions and applicable language groups determined under the law; state bilingual-election requirements may also apply. It is inaccurate to describe federal law as requiring an identical set of languages in every Texas county.",
          "The official voter-rights page describes procedures for raising concerns with election officials or submitting an administrative complaint to the secretary of state. Recounts, election contests and canvasses are governed by separate chapters and election-specific deadlines; neither unofficial returns nor a requested recount alone determines a final certified outcome."
        ]
      }
    ],
    "faq": [
      {
        "q": "When did early voting occur for the November 2026 Texas election?",
        "a": "The official calendar listed October 19–30, 2026, for the November 3 general election. This is a completed election, not a future voting schedule."
      },
      {
        "q": "Does SB 2753 automatically change the next election's early voting dates?",
        "a": "No. Sections 32–33 tie implementation to the Secretary of State's readiness report and the date the election was ordered. Check the current official calendar and instructions."
      },
      {
        "q": "Can I vote at any polling location in my county?",
        "a": "Ordinary in-person early voting permits eligible registered voters to use designated sites in their county for that election. Election Day countywide vote-center access depends on the applicable program and election."
      },
      {
        "q": "Does my registration have to be physically received 30 days before every election?",
        "a": "The ordinary effective-date rule uses submission, and a properly addressed mailed application is generally treated as submitted when mailed, as shown by the postmark unless proven otherwise. Statutory exceptions apply."
      },
      {
        "q": "Can I use a supporting document instead of photo ID?",
        "a": "The reasonable-impediment procedure is for voters who lack an accepted photo ID and cannot reasonably obtain one. Separate exemptions and provisional-ballot procedures may apply."
      },
      {
        "q": "Can anyone vote by mail in Texas?",
        "a": "No. State law identifies specific eligibility categories. Use the official election instructions to confirm eligibility, application receipt and ballot-return deadlines."
      }
    ],
    "sources": [
      {
        "label": "Texas Election Code — Chapter 13 registration effective date",
        "url": "https://statutes.capitol.texas.gov/?artSec=13.143&chapter=EL.13&code=EL&tab=1"
      },
      {
        "label": "Texas Election Code — Chapter 85 early voting",
        "url": "https://statutes.capitol.texas.gov/?artSec=85.002&chapter=EL.85&code=EL&tab=1"
      },
      {
        "label": "Texas Legislature — enrolled SB 2753, especially sections 32–33",
        "url": "https://capitol.texas.gov/tlodocs/89R/billtext/html/SB02753F.HTM"
      },
      {
        "label": "Texas Secretary of State — official 2026 election dates",
        "url": "https://www.sos.state.tx.us/elections/voter/important-election-dates.shtml"
      },
      {
        "label": "VoteTexas.gov — registration and early voting FAQ",
        "url": "https://www.votetexas.gov/faq/registration"
      },
      {
        "label": "VoteTexas.gov — identification and voting FAQ",
        "url": "https://www.votetexas.gov/faq/"
      },
      {
        "label": "VoteTexas.gov — voter rights and provisional procedures",
        "url": "https://www.votetexas.gov/your-rights/"
      },
      {
        "label": "Texas Election Code — Chapter 61 polling-place conduct",
        "url": "https://statutes.capitol.texas.gov/?artSec=61.010&chapter=EL.61&code=EL&tab=1"
      },
      {
        "label": "Texas Election Code — current statutes",
        "url": "https://statutes.capitol.texas.gov/?link=EL"
      },
      {
        "label": "U.S. DOJ Civil Rights Division — Section 203 language-minority requirements",
        "url": "https://www.justice.gov/crt/language-minority-citizens"
      }
    ],
    "related": [
      "texas-voter-registration-guide",
      "primary-vs-general-election",
      "texas-new-laws-2026"
    ],
    "cta": {
      "label": "Find your county election office",
      "href": "/county-elections"
    },
    "keyTakeaways": [
      "Check the current official election-specific calendar; the November 2026 dates are retrospective.",
      "The SB 2753 change is contingent on an implementation report and election order, not just the statute's effective date.",
      "Registration submission and mail-ballot application receipt are different legal deadlines.",
      "Early voting and Election Day countywide program rules are different.",
      "Use the official registration, identification, accessibility and ballot instructions for the particular election."
    ]
  },
  "texas-new-laws-2026": {
    "updated": "2026-11-05",
    "editorNote": "Substantively corrected November 5, 2026 against enrolled legislation and current agency guidance. The original July 15 publication date is retained. Prior text incorrectly assigned the $140,000 school-district residence-homestead exemption to the 2026 tax year and grouped numerous unsourced 2025 measures as 2026 changes. This revision distinguishes legal effective dates, tax-year applicability, program rollout and agency implementation; it is not a complete catalog of all enacted Texas bills.",
    "intro": [
      "Which Texas laws actually began in 2026? The answer is more precise than a list of popular laws passed in 2025. A bill can be signed in June 2025, become legally effective in September 2025, apply to a tax year beginning January 2025, and start serving residents during the 2026–27 school year. These dates describe different things. This guide uses [Texas Legislature Online's January 1, 2026 report](https://capitol.texas.gov/reports/Report.aspx?ID=effectivejan1&LegSess=89R) and enrolled bill text to distinguish them rather than treating every policy discussed in 2026 as a new 2026 statute.",
      "The 89th regular session's official report identifies 31 bills effective January 1, 2026; the [89th Second Called Session report](https://capitol.texas.gov/reports/Report.aspx?ID=effectivejan1&LegSess=892) lists two more. Those counts describe the specified effective-date reports, not every policy people experienced during 2026. Below are specific, verifiable examples, followed by two important changes that were enacted or applicable earlier but implemented during 2026."
    ],
    "sections": [
      {
        "heading": "January 1, 2026: HB 149 established Texas AI governance requirements",
        "paragraphs": [
          "House Bill 149 is a concrete example of legislation with a genuine January 1, 2026 effective date. The [enrolled HB 149 text](https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00149F.htm) creates the Texas Responsible Artificial Intelligence Governance Act and adds provisions governing certain uses of artificial intelligence. It addresses specified conduct, disclosures, enforcement authority, and protections for individuals. This does not mean every use of AI in Texas became unlawful on January 1; applicability depends on the legal definitions, covered actors, prohibited practices, and statutory exceptions.",
          "The official [enrolled bill summary](https://capitol.texas.gov/billlookup/BillSummary.aspx?Bill=HB149&LegSess=89R) describes requirements affecting certain governmental entities and health-care providers and identifies prohibited uses involving protected rights and biometric information. Businesses should read the enacted definitions and enforcement provisions before assuming that a general-purpose AI tool, an internal workflow, or an ordinary consumer product is covered in the same manner. The date is important, but it cannot replace an analysis of what the law actually regulates."
        ]
      },
      {
        "heading": "January 1, 2026: HB 22 addressed intangible personal-property taxation",
        "paragraphs": [
          "House Bill 22 amended the Texas Tax Code's treatment of intangible personal property and related appraisal provisions. [Section 5 of the enrolled bill](https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00022F.htm) expressly sets January 1, 2026 as the effective date. Its application provision limits the changed tax treatment to a property-tax year beginning on or after that date. That is a different timeline from the residence-homestead exemption discussed below; the two measures should not be confused merely because both involve taxation.",
          "The enacted text changes Tax Code Section 11.02 and repeals several provisions dealing with transportation-business intangibles and appraisal. Most homeowners will not need to make a new filing because of this measure alone. Taxpayers with specialized property or accounting issues should review the law's scope and ask the responsible appraisal or tax authority how it applies to their specific holdings. The takeaway is that a real January 2026 tax law can exist without being a change to the ordinary residential homestead exemption."
        ]
      },
      {
        "heading": "2025, not 2026: the $140,000 school-district homestead exemption",
        "paragraphs": [
          "The increase in the general school-district residence-homestead exemption from $100,000 to $140,000 was approved by Texas voters in November 2025, but **it applies beginning with the tax year that started January 1, 2025**. The [enrolled SJR 2 amendment](https://capitol.texas.gov/tlodocs/89R/billtext/html/SJ00002F.htm) states that applicability date explicitly. The implementing [SB 4, Section 1.04](https://capitol.texas.gov/tlodocs/89R/billtext/html/SB00004F.htm) likewise applies the changed exemption to tax years beginning on or after January 1, 2025. Calling this a new exemption first effective for tax year 2026 is inaccurate.",
          "The distinction matters when reading a 2025 tax bill or discussing relief in 2026. SB 4 contains provisions for provisional 2025 school-district bills, their treatment after the constitutional amendment election, and tax-roll corrections. It also addresses school-finance calculations. The exemption concerns qualifying residence homesteads and school-district property taxation; it is not an across-the-board $140,000 reduction for every taxing unit or every property. For an address-specific question, verify exemption eligibility and the taxing units listed on the actual appraisal and tax records rather than promising a fixed dollar saving."
        ]
      },
      {
        "heading": "2026–27 school year: education freedom accounts began a new program cycle",
        "paragraphs": [
          "Senate Bill 2 created the Texas Education Freedom Accounts program. The [89th Legislature's enrolled summary for SB 2](https://capitol.texas.gov/billlookup/BillSummary.aspx?Bill=SB2&LegSess=89R) identifies September 1, 2025 as the bill's legal effective date; the program's first school-year cycle is 2026–27. It is therefore more accurate to say that the state implemented a program during 2026 than to say SB 2 first became law in 2026. Statutory eligibility, approved uses, prioritization, funding availability, and administration rules are separate questions from the bill's enactment.",
          "The state's [official families portal](https://educationfreedom.texas.gov/families/) reports that applications for the 2026–27 school year ran February 4 through March 17, 2026 and are now closed. The portal explains that applications are prioritized, rather than approved simply in the order submitted, and offers updates about future cycles. Not every eligible applicant necessarily receives an award, and amounts and permitted uses depend on the enacted rules and the family's circumstances. Families should confirm the current program status on that official portal instead of relying on an older article's open-enrollment prediction."
        ]
      },
      {
        "heading": "November 1, 2026: Bexar County vehicle emissions inspections",
        "paragraphs": [
          "A separate implementation change began November 1, 2026: Bexar County joined the emissions-inspection program. The [Texas Department of Public Safety's Bexar County FAQ](https://www.dps.texas.gov/section/vehicle-inspection/faq/bexar-county-emission-inspections) says qualifying gasoline-powered vehicles from two through 24 years old registered in Bexar County must pass an emissions inspection for registration. This is geographically limited; it does not impose a new statewide emissions test on every Texas vehicle.",
          "The [Texas Department of Motor Vehicles October 2026 reminder](https://content.govdelivery.com/accounts/TXDMV/bulletins/42e59be?reqfrom=share) explains that the test is due for covered vehicles before initial registration or renewal, not that all drivers must report on November 1. It also distinguishes this emissions requirement from the general noncommercial vehicle safety inspection eliminated beginning in 2025. Drivers should check vehicle age, fuel type, registration county, renewal timing, exemptions, and nearby certified test locations with DPS or TxDMV before assuming a test is required."
        ]
      },
      {
        "heading": "What the January 2026 effective-date reports do—and do not—prove",
        "paragraphs": [
          "The [89th regular-session January 1 report](https://capitol.texas.gov/reports/Report.aspx?ID=effectivejan1&LegSess=89R) is a useful starting list because each row identifies a bill, authors, its short caption and the recorded effective date. The [Second Called Session January 1 report](https://capitol.texas.gov/reports/Report.aspx?ID=effectivejan1&LegSess=892) separately records HB 23 and SB 14. Those reports let readers distinguish measures effective on a named date from broad descriptions of governmental programs. They are discovery tools: each bill's enrolled text is still needed to determine exceptions, conditions, transition rules and who is covered.",
          "A headline such as 'Texas laws in 2026' can legitimately include rules people encounter during 2026 even where the statutory effective date was earlier. But the article must say which category applies. The homestead amendment has 2025 tax-year applicability; SB 2 has a 2025 legal effective date and 2026–27 operation; HB 149 and HB 22 have January 2026 legal effective dates; Bexar emissions rules begin in November 2026. Without that distinction, a topical overview can accidentally mislead readers about when rights, filings, or obligations actually changed."
        ]
      },
      {
        "heading": "How Texans can verify a law's exact operative date",
        "paragraphs": [
          "Start by searching the bill number and legislative session in [Texas Legislature Online](https://capitol.texas.gov/). Open the enrolled bill or the act's final text; then read its effective-date section, applicability clauses, and any language conditioning operation on an election, future appropriation or agency rulemaking. An effective-date report is useful for finding candidates, but the final text controls where a bill has special conditions. Where a constitutional amendment is involved, read the resolution and the implementing statute together rather than assuming approval day is the first tax year of relief.",
          "After checking the law, confirm the operational guidance from the agency responsible for implementation. For school-district tax questions that may mean the Comptroller, an appraisal district, or a tax assessor-collector. For education accounts it is the official program administrator. For emissions inspections it is DPS and TxDMV. Agency pages can explain steps and deadlines, but they should not be used to replace enrolled law for a legal assertion. Record when the guidance was last checked, because forms, deadlines, and program capacity can change without a new legislative act."
        ]
      },
      {
        "heading": "What readers can do next",
        "paragraphs": [
          "Homeowners who are unsure whether the $140,000 exemption is reflected correctly should inspect the school-district portion of their actual tax records and ask the local appraisal district to confirm their residence-homestead status. Households interested in education accounts should use the program's official families page to check whether an application cycle is open. Bexar County motorists should consult DPS guidance and their vehicle's registration renewal date before paying for a required emissions test. A business concerned about AI regulation should read the definitions and exemptions of HB 149 rather than assuming the law covers every software product.",
          "This guide intentionally does not classify every 2025 budget item, criminal-law change, court dispute, or policy announcement as a 'new 2026 law.' Each such claim would require its own controlling enactment and effective-date check. Readers looking for every bill effective on a particular date can use the Legislature's dated reports and then navigate to the bill's enrolled text. Keep TX Red's [Texas laws directory](/laws) and [bill tracker](/bills) provide additional context and links to the primary records without converting introduced proposals into enacted statutes."
        ]
      }
    ],
    "faq": [
      {
        "q": "Did the $140,000 Texas school-district homestead exemption first take effect in 2026?",
        "a": "No. SJR 2 and SB 4 apply the exemption increase beginning with the property-tax year starting January 1, 2025, after the required voter approval in November 2025. Its appearance in 2026 discussions does not change that applicability date."
      },
      {
        "q": "Which Texas bills definitely became effective January 1, 2026?",
        "a": "The Texas Legislature's 89th regular-session report lists 31, including HB 22 on intangible personal-property taxation and HB 149 on certain AI uses. The 89th Second Called Session report lists two additional bills. Check each enrolled bill for any exceptions or applicability limitations."
      },
      {
        "q": "Was the Texas Education Freedom Accounts law enacted in 2026?",
        "a": "No. SB 2's legal effective date was September 1, 2025. Its first application period and school-year operation occurred during 2026 for the 2026–27 school year. The state's portal says applications for that first cycle are closed."
      },
      {
        "q": "Do all Texas vehicles need new emissions inspections in 2026?",
        "a": "No. The November 1 change concerns covered vehicles registered in Bexar County. DPS and TxDMV identify which vehicles and registration events require the test and what exemptions apply."
      },
      {
        "q": "How can I distinguish a bill's effective date from its implementation date?",
        "a": "Read the enrolled bill's final sections for the effective date, then its applicability and transition clauses. Separately check agency rules and program guidance. Tax years, fiscal years, school years, and agency launch dates do not necessarily match the bill's effective date."
      },
      {
        "q": "Are these examples a complete list of Texas laws effective in 2026?",
        "a": "No. The guide selects documented examples and links to official session-and-date reports that readers can use to inspect the complete lists."
      }
    ],
    "sources": [
      {
        "label": "Texas Legislature Online — bills effective January 1, 2026 (89th regular session)",
        "url": "https://capitol.texas.gov/reports/Report.aspx?ID=effectivejan1&LegSess=89R"
      },
      {
        "label": "Texas Legislature Online — bills effective January 1, 2026 (89th Second Called Session)",
        "url": "https://capitol.texas.gov/reports/Report.aspx?ID=effectivejan1&LegSess=892"
      },
      {
        "label": "HB 149 enrolled act — Texas AI governance",
        "url": "https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00149F.htm"
      },
      {
        "label": "HB 22 enrolled act — intangible personal-property tax",
        "url": "https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00022F.htm"
      },
      {
        "label": "SJR 2 enrolled amendment — 2025 homestead tax-year applicability",
        "url": "https://capitol.texas.gov/tlodocs/89R/billtext/html/SJ00002F.htm"
      },
      {
        "label": "SB 4 enrolled act — homestead implementation",
        "url": "https://capitol.texas.gov/tlodocs/89R/billtext/html/SB00004F.htm"
      },
      {
        "label": "SB 2 official enacted summary — education savings accounts",
        "url": "https://capitol.texas.gov/billlookup/BillSummary.aspx?Bill=SB2&LegSess=89R"
      },
      {
        "label": "Texas Education Freedom Accounts — official families portal",
        "url": "https://educationfreedom.texas.gov/families/"
      },
      {
        "label": "Texas Department of Public Safety — Bexar County emissions FAQ",
        "url": "https://www.dps.texas.gov/section/vehicle-inspection/faq/bexar-county-emission-inspections"
      },
      {
        "label": "Texas Department of Motor Vehicles — October 2026 emissions bulletin",
        "url": "https://content.govdelivery.com/accounts/TXDMV/bulletins/42e59be?reqfrom=share"
      }
    ],
    "related": [
      "texas-property-tax-laws-explained",
      "school-choice-esa-guide",
      "how-a-bill-becomes-texas-law",
      "legislative-updates",
      "texas-election-laws-explained"
    ],
    "cta": {
      "label": "Search official-backed Texas bills",
      "href": "/bills"
    },
    "keyTakeaways": [
      "HB 149 (AI governance) and HB 22 (intangible-property taxation) have genuine January 1, 2026 effective dates according to their enrolled acts.",
      "The $140,000 school-district homestead exemption applies beginning with tax year 2025, not first with tax year 2026.",
      "Texas Education Freedom Accounts is a 2025-enacted program with a 2026–27 school-year rollout; the first application period has closed.",
      "Bexar County emissions testing for covered vehicles began November 1, 2026, tied to registration and renewal requirements.",
      "Effective dates, tax-year applicability, school-year operation, and agency implementation must be checked separately."
    ]
  },
};
