import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const contact = readFileSync("src/routes/contact.tsx", "utf8");
const about = readFileSync("src/routes/about.tsx", "utf8");
const navigation = readFileSync("src/lib/site-navigation.ts", "utf8");
const productOffer = readFileSync("src/routes/product-offer.$productId.$variantId.tsx", "utf8");

describe("Merchant trust and transparency contract", () => {
  it("uses real contact channels instead of a client-only success acknowledgement", () => {
    expect(contact).not.toContain("setSent(");
    expect(contact).not.toContain("Message received.");
    expect(contact).toContain("mailto:admin@keeptxred.com");
    expect(contact).toContain("Email is our primary customer-service");
  });

  it("makes contact instructions consistent with the published order and privacy policies", () => {
    const returns = readFileSync("src/routes/return-refund-policy.tsx", "utf8");
    const privacy = readFileSync("src/routes/privacy.tsx", "utf8");
    expect(returns).toContain("within 30 days after delivery");
    expect(returns).toContain("When tracking shows delivered");
    expect(returns).toContain("Changes and cancellations are not guaranteed");
    expect(privacy).toContain("If a request is denied, you may use the same contact route to request review");
    expect(privacy).toContain('to="/contact"');
    const order = contact.slice(contact.indexOf("Arrived damaged, defective"), contact.indexOf("Email Order Support"));
    expect(order).toContain("within 30 days after delivery");
    expect(order).toContain('to="/return-refund-policy"');
    expect(order).toContain("Late or missing shipment");
    expect(order).toContain("Refund or replacement is subject to the policy");
    expect(order).toContain("cannot guarantee changes after production begins");
    expect(order).not.toContain("30 days after ordering");
    expect(order).not.toContain("guaranteed refund");
    const request = contact.slice(contact.indexOf(">Privacy Requests</h3>"), contact.indexOf("<PageExpansion"));
    expect(request).toContain("mailto:admin@keeptxred.com?subject=Keep%20TX%20Red%20Privacy%20Request");
    expect(request).toContain("review of a denied request");
    expect(request).toContain("Do not send a password, full card details or identity documents in ordinary email");
    expect(request).toContain('to="/privacy"');
    expect(request).not.toContain("attach your");
    expect(returns).toContain('to="/contact"');
  });

  it("explains the storefront business and fulfillment model", () => {
    expect(about).toContain('id="store-business-information"');
    expect(about).toContain("ordinary retail merchandise purchases");
    expect(about).toContain("third-party print-on-demand production partners");
    expect(about).toContain("Card payments at checkout are processed through Stripe; do not email payment-card details.");
    expect(about).toContain("not a government entity");
  });

  it("keeps store identity information visible from shop policy navigation", () => {
    expect(navigation).toContain('{ to: "/about", label: "Store & Business Info" }');
  });

  it("keeps Merchant offer landing pages inside the cart provider", () => {
    expect(productOffer).toContain("<CartProvider>");
    expect(productOffer).toContain("<ProductOfferPage />");
  });
});
