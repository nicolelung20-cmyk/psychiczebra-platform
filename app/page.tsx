import { AttributionCapture } from "@/components/attribution-capture";

export default function Home() {
  return (
    <main className="site-shell">
      <AttributionCapture />
      <header className="site-header">
        <a className="brand" href="#top" aria-label="ELEVAT home">
          <span className="brand-mark">E</span>
          <span><strong>ELEVAT</strong><small>Elevated Associates LLC</small></span>
        </a>
        <a className="header-cta" href="/free-check">Start with the free check <span aria-hidden="true">→</span></a>
      </header>

      <section className="hero-section" id="top" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="section-kicker">AI systems for people building businesses</p>
          <h1 id="hero-title">Make the work simpler. Make the business stronger.</h1>
          <p className="hero-lede">
            ELEVAT turns repeatable business work into clear workflows, useful digital tools,
            and practical AI automation. For small businesses, creators, consultants, and
            online teams—without a complicated setup.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="/free-check">Run the free Revenue Leak Check <span aria-hidden="true">→</span></a>
            <a className="text-link" href="#kit">Explore the Workflow Brief Kit</a>
          </div>
        </div>
        <aside className="hero-card" aria-label="ELEVAT service overview">
          <p>One simple process</p>
          <dl>
            <div><dt>Understand</dt><dd>Find the friction</dd></div>
            <div><dt>Design</dt><dd>Map the workflow</dd></div>
            <div><dt>Improve</dt><dd>Automate carefully</dd></div>
          </dl>
        </aside>
      </section>

      <section className="intro-section" aria-labelledby="markets-title">
        <p className="section-kicker">Who we help</p>
        <div className="section-heading">
          <h2 id="markets-title">Useful systems for work that repeats.</h2>
          <p>Start with one problem you can describe and measure. ELEVAT helps turn it into a repeatable process that is easier to run and improve.</p>
        </div>
        <div className="outcome-grid">
          <article><span>01</span><h3>Small businesses</h3><p>Lead follow-up, customer requests, admin workflows, and everyday operations.</p></article>
          <article><span>02</span><h3>Creators and solo operators</h3><p>Content workflows, digital products, research, and repeatable delivery.</p></article>
          <article><span>03</span><h3>Online teams</h3><p>Internal handoffs, knowledge workflows, reporting, and AI-assisted operations.</p></article>
        </div>
      </section>

      <section className="engagement-section" id="kit" aria-labelledby="kit-title">
        <div className="section-heading engagement-heading">
          <div><p className="section-kicker">Start small</p><h2 id="kit-title">The Workflow Brief Kit.</h2></div>
          <p>A practical workbook to choose one AI workflow, define its boundaries, and decide what success should look like before automating anything.</p>
        </div>
        <div className="package-grid">
          <article className="package-card">
            <div className="package-topline"><p>$47</p><span>One-time digital product</span></div>
            <h3>Workflow Brief Kit</h3>
            <p>Five guided steps. One clear workflow brief. No software subscription required.</p>
            <ul>
              <li>Choose and score a repeatable workflow</li>
              <li>Map the current process and inputs</li>
              <li>Set human-review and AI boundaries</li>
              <li>Define success measures and acceptance criteria</li>
            </ul>
            <span className="checkout-status">Checkout is paused pending owner approval.</span>
          </article>
          <article className="package-card">
            <div className="package-topline"><p>Free</p><span>Self-service</span></div>
            <h3>Revenue Leak Check</h3>
            <p>Identify common points where inquiries, follow-up, or delivery can break down.</p>
            <ul>
              <li>Simple guided assessment</li>
              <li>Practical improvement ideas</li>
              <li>No payment details required</li>
            </ul>
            <a href="/free-check">Start the free check <span aria-hidden="true">→</span></a>
          </article>
        </div>
      </section>

      <section className="process-section" aria-labelledby="process-title">
        <div><p className="section-kicker">How ELEVAT works</p><h2 id="process-title">Clear first. Automated second.</h2></div>
        <ol className="process-list">
          <li><span>01</span><div><h3>Find the bottleneck</h3><p>Choose one repeated task that costs time, delays service, or creates avoidable rework.</p></div></li>
          <li><span>02</span><div><h3>Design the workflow</h3><p>Define inputs, outputs, data boundaries, human review, and a measurable result.</p></div></li>
          <li><span>03</span><div><h3>Automate what is safe</h3><p>Use AI to draft and coordinate. Keep important decisions and customer-facing actions reviewable.</p></div></li>
        </ol>
      </section>

      <section className="discovery-section" id="start" aria-labelledby="start-title">
        <div className="discovery-copy">
          <p className="section-kicker">Start here</p>
          <h2 id="start-title">One useful improvement at a time.</h2>
          <p>Try the free check, identify the first workflow worth improving, and build from evidence—not expensive software or complicated promises.</p>
        </div>
        <div className="hero-actions"><a className="button button-primary" href="/free-check">Start the free check <span aria-hidden="true">→</span></a></div>
      </section>

      <footer className="site-footer">
        <a className="brand" href="#top"><span className="brand-mark">E</span><span><strong>ELEVAT</strong><small>Elevated Associates LLC</small></span></a>
        <p>Practical AI workflows and digital systems.</p>
        <nav className="footer-links" aria-label="Legal"><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/refunds">Refunds</a></nav>
      </footer>
    </main>
  );
}
