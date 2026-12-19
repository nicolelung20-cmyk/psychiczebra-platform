import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service | Elevat AI",
  description: "Terms for the Elevat AI website and Workflow Brief Kit.",
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        These terms govern your use of the Elevat AI website and digital products provided
        by Elevated Associates LLC, an Ohio limited liability company (“Elevat AI,” “we,” and “us”). By using the site or purchasing
        a product, you agree to these terms.
      </p>

      <h2>The Workflow Brief Kit</h2>
      <p>
        The Workflow Brief Kit is a self-guided digital workbook intended to help you choose
        and scope one business workflow and define a small, measurable test. It is not
        software, an implementation service, consulting engagement, or a promise that an
        automation will be built for you. No call or meeting is included or required.
      </p>

      <h2>Payments and delivery</h2>
      <p>
        The Workflow Brief Kit is offered as a one-time purchase at the price displayed
        before checkout. The current listed price is $47 USD. Checkout is processed by
        Stripe. This product does not enroll you in a subscription or recurring payment.
        Digital delivery is made available after the payment processor confirms the order.
      </p>

      <h2>Permitted use</h2>
      <p>
        After purchase, you may use the kit for your own internal business planning. You may
        not resell, sublicense, publish, or redistribute the kit or its contents as a
        standalone product without written permission from Elevated Associates LLC.
      </p>

      <h2>Not professional advice</h2>
      <p>
        The kit provides general educational and planning material. It is not legal,
        financial, tax, security, privacy, HR, or regulatory advice. You are responsible
        for reviewing your organisation’s policies and for decisions made using the
        material.
      </p>

      <h2>No guaranteed results</h2>
      <p>
        We do not guarantee revenue, savings, conversion improvements, time savings,
        accuracy, adoption, or any particular business outcome. Examples and targets in the
        kit are illustrative or hypotheses unless clearly identified as measured facts.
      </p>

      <h2>Availability and changes</h2>
      <p>
        We may update the website or product to correct errors, improve clarity, or reflect
        changes in the service. The product description and price shown at checkout control
        the purchase presented to you.
      </p>

      <h2>Refunds</h2>
      <p>
        Digital product refunds and delivery remedies are described in our{" "}
        <Link href="/refunds">Refund Policy</Link>. Nothing in these terms limits rights that
        cannot legally be waived.
      </p>

      <h2>Intellectual property</h2>
      <p>
        The website, kit, templates, and related materials are owned by Elevated Associates
        LLC or its licensors and are protected by applicable intellectual-property laws.
        The limited internal-use permission above does not transfer ownership.
      </p>

      <h2>Disclaimer and liability</h2>
      <p>
        The website and kit are provided on an “as available” basis. To the extent permitted
        by law, we disclaim implied warranties and are not liable for indirect or
        consequential losses arising from use of the website or kit. Nothing in these terms
        excludes liability that cannot legally be excluded.
      </p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by the laws of the State of Ohio, without regard to conflict-of-law
        principles, except that mandatory consumer-protection laws in your jurisdiction continue to apply.
      </p>
    </LegalPage>
  );
}
