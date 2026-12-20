import Link from "next/link";
import { paymentLinks } from "@/lib/payment-links";

const supportHref = "mailto:healthybird811@agentmail.to?subject=Elevat%20AI%20support";

export const metadata = {
  title: "Digital Store | Elevat AI",
  description:
    "Practical digital workbooks and tools from Elevat AI. Buy once, work at your own pace, and keep the assets you use.",
};

export default function ShopPage() {
  return (
    <main className="site-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Elevat AI home">
          <span className="brand-mark">E</span>
          <span><strong>ELEVAT AI</strong><small>Digital tools by Elevated Associates LLC</small></span>
        </Link>
        <nav className="footer-links" aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/free-check">Free check</Link>
          <a href={supportHref}>Support</a>
        </nav>
      </header>

      <section className="hero-section" id="top" aria-labelledby="shop-title">
        <div className="hero-copy">
          <p className="section-kicker">The Elevat digital store</p>
          <h1 id="shop-title">Useful tools. Clear next steps.</h1>
          <p className="hero-lede">
            Practical digital assets for founders and small teams who want to make
            their workflows clearer, reduce avoidable friction, and move at their
            own pace. No calls. No recurring membership.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#available">Browse available assets</a>
            <Link className="text-link" href="/free-check">Start with the free check</Link>
          </div>
        </div>
        <aside className="hero-card" aria-label="Store principles">
          <p>Made to be used</p>
          <dl>
            <div><dt>Delivery</dt><dd>Digital</dd></div>
            <div><dt>Format</dt><dd>Self-guided</dd></div>
            <div><dt>Buying</dt><dd>One-time</dd></div>
            <div><dt>Support</dt><dd>Async email</dd></div>
          </dl>
        </aside>
      </section>

      <section className="intro-section" id="available" aria-labelledby="available-title">
        <p className="section-kicker">Available now</p>
        <div className="section-heading">
          <h2 id="available-title">Start with one workflow.</h2>
          <p>
            The first release helps you turn an unclear automation idea into a
            practical brief and a small test you can measure before investing in
            implementation.
          </p>
        </div>
        <div className="package-grid">
          <article className="package-card">
            <div className="package-topline">
              <p>$47</p>
              <span>One-time purchase</span>
            </div>
            <h3>Workflow Brief Kit</h3>
            <p>
              A self-guided workbook to choose, scope, and test one business
              workflow. Define the trigger, inputs, steps, owner, output, data
              boundaries, and success criteria.
            </p>
            <ul>
              <li>60–90 minute guided workbook</li>
              <li>Workflow selection and scoring</li>
              <li>Human-review and data-boundary planning</li>
              <li>Small-test and measurement plan</li>
              <li>No call or subscription</li>
            </ul>
            <a href={paymentLinks.workflowBriefKit} target="_blank" rel="noreferrer">
              Get the kit <span>↗</span>
            </a>
          </article>

          <article className="package-card">
            <div className="package-topline">
              <p>Free</p>
              <span>No signup</span>
            </div>
            <h3>Revenue Leak Check</h3>
            <p>
              A six-question self-assessment covering your offer, lead capture,
              follow-up, checkout, and delivery process. Your answers stay in
              your browser.
            </p>
            <ul>
              <li>Private browser-based assessment</li>
              <li>No customer data required</li>
              <li>Instant self-assessment snapshot</li>
              <li>No revenue forecast or guarantees</li>
            </ul>
            <Link href="/free-check">Run the free check <span>→</span></Link>
          </article>

          <article className="package-card">
            <div className="package-topline">
              <p>Next releases</p>
              <span>In preparation</span>
            </div>
            <h3>More practical assets</h3>
            <p>
              New self-serve resources will be added as each product is packaged,
              tested, and ready for reliable digital delivery.
            </p>
            <ul>
              <li>Clear product scope before release</li>
              <li>Transparent one-time pricing</li>
              <li>Checkout and delivery tested before sale</li>
              <li>No unverified product listings</li>
            </ul>
            <a href={supportHref}>Ask about upcoming releases <span>↗</span></a>
          </article>
        </div>
      </section>

      <section className="fit-section" aria-labelledby="buying-title">
        <div>
          <p className="section-kicker">Simple by design</p>
          <h2 id="buying-title">Know what you’re buying.</h2>
        </div>
        <div className="fit-content">
          <p>
            Each listing explains what is included, who it is for, and what it
            does not do. Checkout is handled by Stripe. Digital access is
            provided only after the payment has been verified.
          </p>
          <ul>
            <li>One-time pricing is shown before checkout.</li>
            <li>No recurring subscription is included.</li>
            <li>No guaranteed business or financial outcomes.</li>
            <li>For purchase support, contact us by email.</li>
          </ul>
          <Link className="button button-primary" href="/refunds">Read the refund policy</Link>
        </div>
      </section>

      <footer className="site-footer">
        <Link className="brand" href="/">
          <span className="brand-mark">E</span>
          <span><strong>ELEVAT AI</strong><small>Elevated Associates LLC</small></span>
        </Link>
        <p>Practical digital tools. Built for independent work.</p>
        <nav className="footer-links" aria-label="Legal and support">
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/refunds">Refunds</Link>
          <Link href="/support">Support</Link>
        </nav>
      </footer>
    </main>
  );
}
