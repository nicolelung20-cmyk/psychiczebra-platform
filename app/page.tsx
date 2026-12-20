import Link from "next/link";
import { paymentLinks } from "@/lib/payment-links";

const supportHref = "mailto:healthybird811@agentmail.to?subject=Elevat%20AI%20support";

export default function Home() {
  return (
    <main className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Elevat AI home">
          <span className="brand-mark">E</span>
          <span><strong>ELEVAT AI</strong><small>Elevated Associates LLC</small></span>
        </a>
        <nav className="footer-links" aria-label="Main navigation">
          <Link href="/shop">Digital store</Link>
          <Link href="/free-check">Free check</Link>
          <a href="#kit">The kit</a>
          <a href={supportHref}>Support</a>
        </nav>
      </header>

      <section className="hero-section" id="top" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="section-kicker">Practical AI workflow planning</p>
          <h1 id="hero-title">Turn one messy workflow into a clear plan.</h1>
          <p className="hero-lede">
            Find the friction in your lead-to-cash process, choose one workflow worth improving,
            and define what a safe, useful first version should do. Start free, then use the
            self-guided Workflow Brief Kit if you want the complete workbook.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/free-check">Take the free Revenue Leak Check →</Link>
            <a className="text-link" href="#kit">See the $47 Workflow Brief Kit</a>
          </div>
        </div>
        <aside className="hero-card" aria-label="Workflow Brief Kit details">
          <p>Workflow Brief Kit</p>
          <dl>
            <div><dt>Price</dt><dd>$47 one-time</dd></div>
            <div><dt>Work time</dt><dd>60–90 minutes</dd></div>
            <div><dt>Format</dt><dd>Self-guided workbook</dd></div>
            <div><dt>Calls</dt><dd>None required</dd></div>
          </dl>
        </aside>
      </section>

      <section className="intro-section" aria-labelledby="outcome-title">
        <p className="section-kicker">A useful first step</p>
        <div className="section-heading">
          <h2 id="outcome-title">Get clear before you automate.</h2>
          <p>
            The kit helps you define one real workflow, its owner, the information it needs,
            the human decisions that must stay human, and the evidence that will show whether
            a change actually helped.
          </p>
        </div>
        <div className="outcome-grid">
          <article><span>01</span><h3>Choose</h3><p>Compare candidate workflows by frequency, effort, clarity, data sensitivity, and risk.</p></article>
          <article><span>02</span><h3>Map</h3><p>Write down the current steps, handoffs, inputs, outputs, and recurring friction.</p></article>
          <article><span>03</span><h3>Set boundaries</h3><p>Decide what stays human, what AI may draft for review, and what should not be automated.</p></article>
        </div>
      </section>

      <section className="process-section" id="kit" aria-labelledby="kit-title">
        <div>
          <p className="section-kicker">Self-serve digital product</p>
          <h2 id="kit-title">The Workflow Brief Kit</h2>
          <p className="hero-lede" style={{ marginTop: 24 }}>
            A practical workbook for turning a vague automation idea into a one-page workflow
            brief and a small, measurable test.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href={paymentLinks.workflowBriefKit} target="_blank" rel="noreferrer">
              Get the kit · $47 one-time ↗
            </a>
            <Link className="text-link" href="/refunds">Refund policy</Link>
          </div>
          <p style={{ color: "var(--ash)", fontSize: 12, marginTop: 18 }}>
            Stripe-hosted checkout. Secure digital delivery is available after payment is verified.
            No subscription, scheduled consultation, or implementation service is included.
          </p>
        </div>
        <ol className="process-list">
          <li><span>01</span><div><h3>Pick one workflow</h3><p>Score and select a clear, low-risk process to improve first.</p></div></li>
          <li><span>02</span><div><h3>Write the brief</h3><p>Define the trigger, inputs, steps, owner, output, data rules, and acceptance criteria.</p></div></li>
          <li><span>03</span><div><h3>Run a small test</h3><p>Measure a baseline, keep a human review point, and decide whether to continue or stop.</p></div></li>
        </ol>
      </section>

      <section className="fit-section" aria-labelledby="free-title">
        <div>
          <p className="section-kicker">Start without paying</p>
          <h2 id="free-title">Try the free Revenue Leak Check.</h2>
        </div>
        <div className="fit-content">
          <p>
            Answer six questions and get a private snapshot of your offer, lead capture,
            follow-up, checkout, and delivery process. Your answers stay in your browser and
            are not submitted to a server.
          </p>
          <ul>
            <li>No account or signup required.</li>
            <li>No customer list or sensitive information needed.</li>
            <li>Results are a self-assessment, not a revenue forecast.</li>
          </ul>
          <Link className="button button-primary" href="/free-check">Run the free check →</Link>
        </div>
      </section>

      <section className="intro-section" aria-labelledby="faq-title">
        <p className="section-kicker">Before you buy</p>
        <div className="section-heading">
          <h2 id="faq-title">Straight answers.</h2>
          <p>Know exactly what the product includes before checkout.</p>
        </div>
        <div className="outcome-grid">
          <article><h3>Is it a subscription?</h3><p>No. The kit is a one-time $47 purchase.</p></article>
          <article><h3>Do I need a call?</h3><p>No. It is self-guided and designed to be completed independently.</p></article>
          <article><h3>Does it build the automation?</h3><p>No. It gives you a clear brief and test plan; software setup and implementation are not included.</p></article>
        </div>
        <p style={{ color: "var(--ash)", fontSize: 13, marginTop: 36 }}>
          Need help with checkout, delivery, or a privacy request? Email{" "}
          <a href={supportHref}>Elevat AI support</a>. Include your Stripe receipt ID for purchase
          issues; never send full card details.
        </p>
      </section>

      <footer className="site-footer">
        <a className="brand" href="#top">
          <span className="brand-mark">E</span>
          <span><strong>ELEVAT AI</strong><small>Elevated Associates LLC</small></span>
        </a>
        <p>Self-guided workflow tools. No guaranteed business results.</p>
        <nav className="footer-links" aria-label="Legal and support">
          <Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/refunds">Refunds</Link><Link href="/support">Support</Link>
        </nav>
      </footer>
    </main>
  );
}
