import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { buildSeo } from "@/lib/seo";

const PRIVACY_TITLE = "Privacy Policy";
const PRIVACY_DESCRIPTION = "How KeepTXRed.com collects, uses, shares, and protects information from readers, tool users, and shop customers.";

export function privacyHead() {
  const seo = buildSeo({
    title: PRIVACY_TITLE,
    description: PRIVACY_DESCRIPTION,
    path: "/privacy",
    type: "website",
    imageAlt: "Keep TX Red Privacy Policy",
  });

  return {
    meta: seo.meta,
    links: seo.links,
  };
}

export const Route = createFileRoute("/privacy")({
  head: privacyHead,
  component: PrivacyPage,
});

export function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 9, 2026" description="This policy explains the information Keep TX Red handles when you read the site, use our tools, contact us, or place a shop order.">
      <nav aria-label="Privacy policy sections" className="rounded-xl border border-border bg-card p-4 font-sans">
        <p className="font-semibold text-foreground">Jump to a privacy topic</p>
        <ul className="mt-2">
          <li><a href="#privacy-choices" className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">Privacy choices and requests</a></li>
          <li><a href="#privacy-cookies" className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">Cookies and advertising</a></li>
          <li><a href="#privacy-address-lookup" className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">Address lookup and browser storage</a></li>
          <li><a href="#privacy-google-reviews" className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">Google Customer Reviews</a></li>
          <li><a href="#privacy-contact" className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">Contact us</a></li>
        </ul>
      </nav>

      <section>
        <h2 id="privacy-google-reviews" tabIndex={-1} className="scroll-mt-32 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-foreground">Google Customer Reviews</h2>
        <p>On a verified paid order confirmation page, we share your email address, order reference, delivery country, and estimated delivery date with Google to display the Google Customer Reviews survey choice. Google sends a review survey only if you agree in its opt-in prompt. Declining does not affect your order or customer support.</p>
        <p>Google may place or read cookies, or use similar technologies, for this program and processes transaction information under the <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google Privacy Policy</a>. You can manage or block cookies using your browser settings; blocking Google scripts may prevent the review prompt from appearing.</p>
      </section>

      <section>
        <h2>Who We Are</h2>
        <p>
          Keep TX Red operates KeepTXRed.com, an independent Texas news, politics, elections, civic-tools, and e-commerce website. References to “we,” “us,” and “our” mean Keep TX Red.
        </p>
      </section>

      <section>
        <h2>Information We Collect</h2>
        <ul>
          <li><strong>Information you provide:</strong> name, email address, message contents, order details, shipping and billing information, product selections, and other information submitted through checkout or contact forms.</li>
          <li><strong>Transaction information:</strong> order number, products purchased, amount, payment status, refunds, shipping status, and related records. Complete payment-card details are handled by Stripe and are not stored by Keep TX Red.</li>
          <li><strong>Technical and usage information:</strong> pages viewed, referring page, browser and device type, approximate location derived from IP address, timestamps, cookies, and similar diagnostic information.</li>
          <li><strong>Calculator inputs:</strong> most public calculator values are processed in your browser or used only to generate the requested result. Do not enter sensitive personal information unless a tool specifically requests it.</li>
        </ul>
      </section>

      <section>
        <h2>How We Use Information</h2>
        <ul>
          <li>Process, fulfill, deliver, support, replace, and refund shop orders.</li>
          <li>Respond to questions, news tips, corrections, and customer-service requests.</li>
          <li>Operate, secure, troubleshoot, and improve the website and its tools.</li>
          <li>Measure readership, product performance, and site effectiveness.</li>
          <li>Prevent fraud, abuse, unauthorized transactions, and security incidents.</li>
          <li>Comply with legal, tax, accounting, and regulatory obligations.</li>
        </ul>
        <p className="mt-3">We do not sell personal information for money. Advertising or analytics disclosures can fall under broader privacy-law definitions of data sharing or sale; see Cookies, Analytics, and Advertising and Your Choices below.</p>
      </section>

      <section>
        <h2>Service Providers</h2>
        <p>
          We share information only as reasonably needed with companies that provide hosting, analytics, advertising, payment processing, print-on-demand production, shipping, email, fraud prevention, and other operational services. This may include Stripe, Printify and its fulfillment partners, shipping carriers, hosting vendors, and analytics or advertising providers. Each provider handles information under its own terms and privacy practices.
        </p>
      </section>

      <section>
        <h2>Payments</h2>
        <p>
          Stripe processes card payments. Keep TX Red receives transaction status and limited payment-related details needed to manage the order, but does not receive or store your complete card number or security code.
        </p>
      </section>

      <section>
        <h2 id="privacy-address-lookup" tabIndex={-1} className="scroll-mt-32 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-foreground">Representative Lookup and Browser Storage</h2>
        <p>If you use the representative lookup, the street address you submit is sent through our lookup endpoint to the U.S. Census Bureau geocoder. The resulting geographic coordinates are used with Census TIGERweb district map services to identify legislative districts. The lookup does not create a stored address record in our application database. The Census services and network infrastructure may retain their own technical records; see the <a href="https://www.census.gov/about/policies/privacy.html" target="_blank" rel="noopener noreferrer">Census Bureau privacy information</a>. You can instead use the official legislature lookup linked on our <Link to="/find-representative">representative page</Link>.</p>
        <p className="mt-3">The shop stores cart selections in your browser to remember your items between visits. You can remove the stored cart by clearing site data in your browser. Clearing it does not cancel an order already placed.</p>
      </section>

      <section>
        <h2>Order Fulfillment and Shipping</h2>
        <p>
          We provide order and delivery information to print providers and carriers so merchandise can be produced and shipped. This generally includes the recipient&apos;s name, address, ordered items, and information needed to resolve fulfillment problems.
        </p>
      </section>

      <section>
        <h2 id="privacy-cookies" tabIndex={-1} className="scroll-mt-32 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-foreground">Cookies, Analytics, and Advertising</h2>
        <p>
          We and our service providers may use cookies and similar technologies to remember preferences, measure traffic, secure checkout, understand site performance, and display advertising. Google and its partners may use cookies or device identifiers to provide and measure ads. Browser controls and available consent controls can be used to limit cookies, though some features may not work correctly when they are disabled.
        </p>
        <p className="mt-3">
          Personalized Google advertising choices can be managed through <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>.
        </p>
      </section>

      <section>
        <h2>Legal Disclosures</h2>
        <p>
          We may disclose information when reasonably necessary to comply with law, enforce site policies, investigate fraud or security threats, protect rights and safety, or complete a business transfer. We may also disclose aggregated or de-identified information that does not reasonably identify an individual.
        </p>
      </section>

      <section>
        <h2>Data Retention and Security</h2>
        <p>
          Information is retained for as long as reasonably needed for the purposes described above, including order support, accounting, fraud prevention, dispute resolution, and legal compliance. We use reasonable administrative and technical safeguards, but no online system can guarantee absolute security.
        </p>
      </section>

      <section>
        <h2 id="privacy-choices" tabIndex={-1} className="scroll-mt-32 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-foreground">Your Choices</h2>
        <p>
          You may ask to confirm our processing of your personal information, access it in a portable format, correct it, or delete it, subject to applicable legal and operational exceptions. Where applicable law provides opt-out rights for targeted advertising, sale of personal data, or certain profiling, you may submit those requests through our contact page as well. If a request is denied, you may use the same contact route to request review. You may also disable cookies in your browser and unsubscribe from optional email communications using the instructions in those messages. Submit privacy requests through our <Link to="/contact">contact page</Link> and include enough information for us to verify and respond to the request. Texas residents can find more information about applicable rights and filing a complaint on the <a href="https://www.texasattorneygeneral.gov/consumer-protection/file-consumer-complaint/consumer-privacy-rights/texas-data-privacy-and-security-act" target="_blank" rel="noopener noreferrer">Texas Attorney General’s privacy rights page</a>.
        </p>
      </section>

      <section>
        <h2>Children</h2>
        <p>KeepTXRed.com is not directed to children under 13, and we do not knowingly collect personal information from children under 13.</p>
      </section>

      <section>
        <h2>Changes to This Policy</h2>
        <p>We may update this policy as our services or legal obligations change. The revised date will appear at the top of this page.</p>
      </section>

      <section>
        <h2 id="privacy-contact" tabIndex={-1} className="scroll-mt-32 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-foreground">Contact</h2>
        <p>Questions or privacy requests may be submitted through our <Link to="/contact">contact page</Link>.</p>
      </section>
    </LegalPage>
  );
}
