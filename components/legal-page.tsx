import Link from "next/link";
import type { ReactNode } from "react";

export const LEGAL_LAST_UPDATED = "December 18, 2026";
export const SUPPORT_EMAIL = "healthybird811@agentmail.to";

export function LegalPage({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <main className="site-shell legal-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Elevat AI home">
          <span className="brand-mark">E</span>
          <span><strong>ELEVAT AI</strong><small>Elevated Associates LLC</small></span>
        </Link>
      </header>
      <article className="legal-body">
        <h1>{title}</h1>
        <p className="legal-updated">Last updated: {LEGAL_LAST_UPDATED}</p>
        {children}
        <h2>Contact</h2>
        <p>
          For questions, purchase support, or privacy requests, email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
          For purchase issues, include your Stripe receipt ID. Never email full payment-card details.
        </p>
      </article>
    </main>
  );
}
