import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Support | Elevat AI",
  description: "Asynchronous support for Elevat AI digital products and privacy requests.",
};

const SUPPORT_EMAIL = "healthybird811@agentmail.to";

export default function SupportPage() {
  return (
    <main className="site-shell legal-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Elevat AI home">
          <span className="brand-mark">E</span>
          <span><strong>ELEVAT AI</strong><small>Elevated Associates LLC</small></span>
        </Link>
      </header>
      <article className="legal-body">
        <p className="section-kicker">Asynchronous support</p>
        <h1>How can we help?</h1>
        <p>
          For checkout or download problems, questions about the Workflow Brief Kit, or
          privacy requests, email our support inbox.
        </p>
        <p style={{ marginTop: 28 }}>
          <a className="button button-primary" href={`mailto:${SUPPORT_EMAIL}?subject=Elevat%20AI%20support`}>
            Email Elevat AI support →
          </a>
        </p>
        <p style={{ color: "var(--ash)", fontSize: 13 }}>
          For purchase issues, include your Stripe receipt ID. Never send full card numbers,
          security codes, passwords, or private customer records. Support is handled
          asynchronously; no call is required.
        </p>
        <p><Link href="/">← Return to Elevat AI</Link></p>
      </article>
    </main>
  );
}
