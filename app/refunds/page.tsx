import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Refund Policy | Elevat AI",
  description: "Refund and digital-delivery policy for the Elevat AI Workflow Brief Kit.",
};

export default function RefundsPage() {
  return (
    <LegalPage title="Refund Policy">
      <p>
        Elevat AI is a brand of Elevated Associates LLC, an Ohio limited liability company.
        This policy applies to the one-time digital Workflow Brief Kit purchase.
      </p>

      <h2>Requesting a refund</h2>
      <p>
        If you believe you were charged incorrectly or want to request a refund, contact
        support using the email address below and include your Stripe receipt ID and a short
        description of the issue. Requests are reviewed individually in light of the order
        details and the consumer-protection laws that apply to the purchase. No blanket
        exclusion in this policy limits a right that cannot legally be waived.
      </p>

      <h2>Delivery problems</h2>
      <p>
        If payment is confirmed but the download link does not work, the file is missing,
        or the delivered file is corrupted, contact support with your Stripe receipt ID.
        We will investigate and work to restore access or provide a working copy. If the
        issue cannot be resolved, we will consider an appropriate remedy under applicable law.
      </p>

      <h2>Duplicate or incorrect charges</h2>
      <p>
        If you believe you were charged more than once or charged the wrong amount, contact
        support with the relevant receipt details so we can investigate the processor record.
      </p>

      <h2>Approved refunds</h2>
      <p>
        When a refund is approved, it is processed through Stripe to the original payment
        method. Posting times depend on the payment provider and your financial institution.
      </p>
    </LegalPage>
  );
}
