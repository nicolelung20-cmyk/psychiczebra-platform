import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Refund Policy | Elevat AI",
  description: "Refund and digital-delivery policy for the Elevat AI Workflow Brief Kit.",
};

export default function RefundsPage() {
  return (
    <LegalPage title="Refund Policy">
      <h2>Digital products</h2>
      <p>
        The Workflow Brief Kit is a downloadable digital product. Once the download has
        been made available, purchases are generally final and non-refundable, except where
        a refund is required by applicable law or approved by Elevated Associates LLC.
      </p>

      <h2>Delivery problems</h2>
      <p>
        If your payment is confirmed but the download link does not work, the file is
        missing, or the delivered file is corrupted, email support with your Stripe receipt
        ID. We will investigate and, where appropriate, restore access or provide a working
        copy. Do not send full card numbers or security codes.
      </p>

      <h2>Duplicate or incorrect charges</h2>
      <p>
        If you believe you were charged more than once or charged the wrong amount, contact
        support with the relevant receipt details so we can investigate the processor record.
      </p>

      <h2>How approved refunds are processed</h2>
      <p>
        Approved refunds are returned through Stripe to the original payment method.
        Posting times depend on the payment provider and your financial institution.
      </p>

      <h2>Legal rights</h2>
      <p>
        Nothing in this policy limits any refund or cancellation right that cannot legally
        be waived under the laws that apply to your purchase.
      </p>
    </LegalPage>
  );
}
