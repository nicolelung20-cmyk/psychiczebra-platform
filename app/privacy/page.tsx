import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Elevat AI",
  description: "How Elevated Associates LLC handles information on the Elevat AI website and digital products.",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        Elevated Associates LLC, an Ohio limited liability company (“Elevat AI,” “we,” and “us”), provides a free browser-based
        self-check and a paid downloadable Workflow Brief Kit. This policy explains the
        information used to operate those services.
      </p>

      <h2>Information the free self-check uses</h2>
      <p>
        Answers entered in the free Revenue Leak Check are processed in your browser to
        calculate the on-screen result. The answers are not sent to our servers, stored in
        an account, or submitted as a lead.
      </p>

      <h2>Information used for purchases</h2>
      <p>
        Checkout is hosted by Stripe. Stripe collects the payment and checkout information
        needed to process the order, which may include contact and billing details. We do
        not receive or store your full card number. To verify payment and deliver the kit,
        we receive and retain limited order information such as the purchaser email,
        product, amount, currency, payment status, and Stripe transaction identifiers.
      </p>

      <h2>Support messages</h2>
      <p>
        If you email healthybird811@agentmail.to, we use the sender address and the information in your
        message to respond, resolve purchase or delivery issues, and handle privacy requests.
        Please do not send passwords, full payment-card details, customer lists, or sensitive
        personal information.
      </p>

      <h2>How we use information</h2>
      <ul>
        <li>Verify a paid order and provide the purchased digital download.</li>
        <li>Respond to support requests and resolve delivery or payment issues.</li>
        <li>Maintain accounting, tax, fraud-prevention, security, and dispute records.</li>
        <li>Protect the website and prevent misuse.</li>
      </ul>

      <h2>Service providers</h2>
      <p>
        We use Vercel for website hosting, Stripe for checkout and payment processing,
        Supabase for the restricted order and fulfillment record, and AgentMail to receive
        support email. These providers process information under their own terms and privacy
        practices. We do not run advertising pixels or behavioral analytics on the free
        self-check.
      </p>

      <h2>Retention</h2>
      <p>
        Support correspondence is retained only as long as reasonably needed to respond,
        resolve the issue, and maintain an appropriate support record. Order and payment
        records may be retained for the periods required for tax, accounting, fraud,
        security, and dispute obligations. We delete information when it is no longer
        needed, subject to those obligations.
      </p>

      <h2>Your choices and privacy requests</h2>
      <p>
        You may request access to, correction of, or deletion of personal information by
        emailing healthybird811@agentmail.to. We may need to verify the request before acting. Some order
        records cannot be deleted while they are required for legal, tax, accounting, or
        dispute purposes.
      </p>

      <h2>Security</h2>
      <p>
        We use HTTPS, server-side payment verification, restricted database access, and
        payment-provider signatures to protect order processing. No internet service can
        guarantee perfect security.
      </p>

      <h2>Children</h2>
      <p>
        The site and products are intended for business users and are not directed to
        children under 16.
      </p>
    </LegalPage>
  );
}
