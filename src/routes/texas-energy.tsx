import { createFileRoute } from "@tanstack/react-router";
import { ContentPillarView } from "@/components/content-pillar-view";
import { EvergreenAuthorityReference } from "@/components/authority/EvergreenAuthorityReference";
import { buildSeo } from "@/lib/seo";

const SECTIONS = [
  { title: "Permian Basin", description: "Oil and gas production, infrastructure, jobs, and policy in West Texas.", href: "/news/texas-energy-economy-overview" },
  { title: "ERCOT & the Grid", description: "Reliability, generation, transmission, demand, and the Texas power market.", href: "/news/texas-grid-ercot-explained" },
  { title: "Energy Policy", description: "Regulation, legislation, pipelines, refineries, LNG, and state energy agencies.", href: "/news/texas-energy-policy-guide" },
  { title: "Texas Economy", description: "How energy connects to jobs, taxes, investment, and the broader state economy.", href: "/texas-economy" },
];

const VERIFIED = "Institutional reference reviewed December 14, 2026; outage-routing and federal licensing guidance checked December 16, 2026.";
const TEXAS_ENERGY_TITLE = "Texas Energy: ERCOT, Oil & Permian Basin";
const TEXAS_ENERGY_DESCRIPTION = "Texas energy coverage spanning oil and gas, the Permian Basin, ERCOT, the electric grid, pipelines, refineries, LNG, regulation, and legislation.";

export function texasEnergyHead() {
  return buildSeo({
    title: TEXAS_ENERGY_TITLE,
    description: TEXAS_ENERGY_DESCRIPTION,
    path: "/texas-energy",
    type: "website",
    imageAlt: "Keep TX Red Texas energy coverage",
  });
}

export const Route = createFileRoute("/texas-energy")({
  head: texasEnergyHead,
  component: TexasEnergyPage,
});

function TexasEnergyPage() {
  return (
    <>
      <ContentPillarView
        hubSlug="texas-energy"
        sections={SECTIONS}
        feedSection="energy"
        heading="The Energy System Behind Texas"
        paragraphs={[
          "Energy is both an industry and a public-policy system in Texas. Keep TX Red connects oil and gas production, ERCOT, generation, transmission, reliability, pipelines, refineries, LNG, and the state agencies and lawmakers that govern them.",
          "The pillar is built to connect developing energy news with evergreen explainers so readers can understand not only what changed, but which institution made the decision and what it can mean for Texans.",
        ]}
        related={[
          { label: "Texas Economy & Small Business", href: "/texas-economy" },
          { label: "Texas Laws & Legislature", href: "/laws" },
          { label: "Texas Politics & Government", href: "/texas-politics" },
          { label: "TexasDefined: Choosing a Texas electricity plan", href: "https://texasdefined.com/article/how-to-choose-electricity-plan-texas" },
          { label: "TexasDefined: Texas jobs and industries", href: "https://texasdefined.com/article/texas-jobs-economy-industries" },
        ]}
      />
      <EvergreenAuthorityReference
        eyebrow="Energy authority map"
        title="Who controls what in Texas energy"
        summary="Texas energy does not run through one agency. Grid operations, utility regulation, oil-and-gas regulation and legislation sit in different institutions. This reference separates those roles so a reader can move from an energy headline to the office or record that actually controls the issue."
        institutions={[
          { name: "ERCOT", href: "https://www.ercot.com/about", role: "Operates the ERCOT power system and wholesale-market functions for its region.", scopeNote: "ERCOT operates the grid; it is not a retail electric provider and does not own generation or transmission assets." },
          { name: "Public Utility Commission of Texas", href: "https://www.puc.texas.gov/", role: "State utility regulator with jurisdiction over ERCOT activities and major electric-market regulatory responsibilities.", scopeNote: "For a retail billing or service complaint, start with the provider; PUCT handles matters within its regulatory jurisdiction. Municipal utilities and cooperatives may have different complaint paths." },
          { name: "Railroad Commission of Texas", href: "https://www.rrc.texas.gov/about-us/faqs/rrc-authority-and-jurisdiction/", role: "Primary state regulator for oil and natural gas production, pipeline transporters and several related energy industries.", scopeNote: "Despite its name, the Railroad Commission no longer regulates railroads." },
          { name: "Texas Advanced Nuclear Energy Office", href: "https://gov.texas.gov/taneo/page/tandf", role: "Administers state advanced-nuclear reimbursement grants.", scopeNote: "An award ceiling is not money paid, a federal operating license, or electricity delivered to the grid." },
          { name: "U.S. Nuclear Regulatory Commission", href: "https://www.nrc.gov/regulations-legislation/how-we-regulate/licensing", role: "Federal regulator for civilian nuclear licensing and safety.", scopeNote: "A state reimbursement award does not establish federal authorization to operate a reactor." },
          { name: "Texas Legislature", href: "/texas-legislature", role: "Creates and changes the statutes that define agency authority, market rules and energy-policy mandates.", scopeNote: "Use the bill database for filed measures and official legislative actions." },
        ]}
        questions={[
          { question: "Does ERCOT regulate electric utilities?", answer: "ERCOT operates the grid and market functions assigned to it. The Public Utility Commission of Texas is the state regulator with jurisdiction over ERCOT activities and utility regulation. Keeping those roles separate is essential when assigning responsibility for a grid or consumer issue.", href: "/news/texas-grid-ercot-explained", linkLabel: "Read the ERCOT explainer" },
          { question: "My neighborhood lost power. Is ERCOT the first place to call?", answer: "Use the outage contact on your electric bill for your local electric utility or transmission and distribution provider. ERCOT coordinates the regional grid, but does not repair local distribution equipment. For example, a failed neighborhood transformer can leave homes without electricity even when the regional grid has adequate reserves. A billing dispute belongs with your retail provider or local utility first; if unresolved, consult the PUCT complaint process where it has jurisdiction.", href: "https://www.ercot.com/about/contact", linkLabel: "Find the correct electricity-service contact" },
          { question: "Who regulates Texas oil and gas production?", answer: "The Railroad Commission of Texas has primary state regulatory jurisdiction over oil and natural gas exploration, production and transportation, along with several related pipeline and natural-gas functions.", href: "/news/texas-energy-economy-overview", linkLabel: "Read the Texas energy economy overview" },
          { question: "How can I check whether a nuclear project is producing power yet?", answer: "Separate the state reimbursement award from federal licensing, construction, commercial operation and actual grid output. State reimbursement programs support eligible project and construction costs; neither an award nor an application proves a reactor is operating. Check the grant program record, the applicable federal licensing and construction milestones, and actual operating status separately.", href: "https://www.nrc.gov/facilities-safety/new-reactors/how-we-regulate/regulatory-oversight", linkLabel: "Check federal construction oversight" },
          { question: "Where do Texas energy rules come from?", answer: "The Legislature establishes statutory authority and can change the policy framework; agencies and ERCOT implement responsibilities assigned by law and regulation. For a specific proposal, follow the bill record and then the responsible regulator.", href: "/bills", linkLabel: "Search Texas bills" },
        ]}
        sources={[
          { name: "ERCOT — About", url: "https://www.ercot.com/about", note: "Official description of ERCOT grid and market responsibilities." },
          { name: "Public Utility Commission of Texas", url: "https://www.puc.texas.gov/", note: "Official utility-regulation and ERCOT-oversight source." },
          { name: "Railroad Commission — Authority and Jurisdiction", url: "https://www.rrc.texas.gov/about-us/faqs/rrc-authority-and-jurisdiction/", note: "Official description of RRC regulatory jurisdiction." },
          { name: "Texas Utilities Code, Chapter 39", url: "https://tcss.legis.texas.gov/resources/UT/htm/UT.39.htm", note: "Section 39.151 describes independent grid organization responsibilities and commission oversight." },
          { name: "Texas Advanced Nuclear Development Fund", url: "https://gov.texas.gov/taneo/page/tandf", note: "Official construction and supply-chain reimbursement programs." },
          { name: "ERCOT — Contact", url: "https://www.ercot.com/about/contact", note: "Official guidance on outage reporting and electric-service contacts." },
          { name: "NRC — Licensing", url: "https://www.nrc.gov/regulations-legislation/how-we-regulate/licensing", note: "Federal licensing responsibilities, distinct from state funding." },
          { name: "NRC — New reactor oversight", url: "https://www.nrc.gov/facilities-safety/new-reactors/how-we-regulate/regulatory-oversight", note: "Federal construction oversight and the transition to operation." },
          { name: "Texas Legislature Online", url: "https://capitol.texas.gov/", note: "Official bills, actions, statutes and legislative records." },
        ]}
        methodology="Keep TX Red separates operations, regulation, legislation and grant administration. To assess a headline, identify the responsible institution, distinguish proposed funding from reimbursement and operating capacity, and match the period of any grid data to the claim. Institutional responsibilities are reviewed quarterly; daily grid conditions belong in the linked ERCOT records."
        lastVerified={VERIFIED}
      />
    </>
  );
}
