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
        <a className="header-cta" href="/free-check">Check your inquiry flow <span aria-hidden="true">→</span></a>
      </header>

      <section className="hero-section" id="top" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="section-kicker">For independent beauty and appointment-based businesses</p>
          <h1 id="hero-title">Turn more inquiries into a clear next step.</h1>
          <p className="hero-lede">
            ELEVAT helps salon suite owners, independent beauty professionals, and other
            appointment-based providers find the gaps between a new inquiry, a confirmed
            booking, and the next appointment—then map a simple workflow to close them.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="/free-check">Take the free inquiry-to-booking check <span aria-hidden="true">→</span></a>
            <a className="text-link" href="#kit">See the Workflow Brief Kit</a>
          </div>
        </div>
        <aside className="hero-card" aria-label="ELEVAT workflow overview">
          <p>One client journey</p>
          <dl>
            <div><dt>Capture</dt><dd>Know where inquiries arrive</dd></div>
            <div><dt>Follow up</dt><dd>Make the next action clear</dd></div>
            <div><dt>Rebook</dt><dd>Define what happens next</dd></div>
          </dl>
        </aside>
      </section>

      <section className="intro-section" aria-labelledby="markets-title">
        <p className="section-kicker">The problem we solve</p>
        <div className="section-heading">
          <h2 id="markets-title">Good work can still get lost in the follow-up.</h2>
          <p>Messages arrive in different places. A potential client gets busy. A follow-up is missed. Rebooking depends on memory. Start by fixing one break in that journey—not by buying another complicated system.</p>
        </div>
        <div className="outcome-grid">
          <article><span>01</span><h3>Missed inquiries</h3><p>Map where new-client messages arrive and what happens when you are with a client.</p></article>
          <article><span>02</span><h3>Unbooked prospects</h3><p>Define a simple, consistent follow-up step for people who ask but do not book.</p></article>
          <article><span>03</span><h3>Missed rebooking</h3><p>Make the next appointment prompt part of a repeatable client workflow.</p></article>
        </div>
      </section>

      <section className="engagement-section" id="kit" aria-labelledby="kit-title">
        <div className="section-heading engagement-heading">
          <div><p className="section-kicker">A practical first step</p><h2 id="kit-title">The Workflow Brief Kit.</h2></div>
          <p>Use the guided workbook to map one inquiry, follow-up, booking, or rebooking process before adding automation. It helps define the steps, boundaries, and measures—not promise a revenue result.</p>
        </div>
        <div className="package-grid">
          <article className="package-card">
            <div className="package-topline"><p>$47</p><span>One-time digital product</span></div>
            <h3>Workflow Brief Kit</h3>
            <p>Five guided steps to turn one repeated task into a clear workflow brief. No software subscription required.</p>
            <ul>
              <li>Choose and score one repeatable workflow</li>
              <li>Map the current process and inputs</li>
              <li>Set human-review and AI boundaries</li>
              <li>Define success measures and acceptance criteria</li>
            </ul>
            <span className="checkout-status">Checkout is paused pending owner approval.</span>
          </article>
          <article className="package-card">
            <div className="package-topline"><p>Free</p><span>No signup required</span></div>
            <h3>Inquiry-to-Booking Check</h3>
            <p>Six quick questions to identify where a potential appointment may be getting stuck.</p>
            <ul>
              <li>Check inquiry capture and response</li>
              <li>Review booking and payment friction</li>
              <li>Spot the next-client or rebooking gap</li>
            </ul>
            <a href="/free-check">Start the free check <span aria-hidden="true">→</span></a>
          </article>
        </div>
      </section>

      <section className="process-section" aria-labelledby="process-title">
        <div><p className="section-kicker">No complicated setup</p><h2 id="process-title">Make the process clear before automating it.</h2></div>
        <ol className="process-list">
          <li><span>01</span><div><h3>Find the drop-off</h3><p>Choose one point where inquiries, booking, payment, or rebooking becomes inconsistent.</p></div></li>
          <li><span>02</span><div><h3>Map the next step</h3><p>Define what should happen, who owns it, and what information is needed.</p></div></li>
          <li><span>03</span><div><h3>Automate only what fits</h3><p>Keep customer messages and important decisions reviewable. Add tools only when the workflow is proven.</p></div></li>
        </ol>
      </section>

      <section className="discovery-section" id="start" aria-labelledby="start-title">
        <div className="discovery-copy">
          <p className="section-kicker">Start here</p>
          <h2 id="start-title">Find your first follow-up fix.</h2>
          <p>Take the free check, get a short action snapshot, and choose one improvement you can test with your next inquiry.</p>
        </div>
        <div className="hero-actions"><a className="button button-primary" href="/free-check">Check my inquiry flow <span aria-hidden="true">→</span></a></div>
      </section>

      <footer className="site-footer">
        <a className="brand" href="#top"><span className="brand-mark">E</span><span><strong>ELEVAT</strong><small>Elevated Associates LLC</small></span></a>
        <p>Practical inquiry, booking, and follow-up workflows.</p>
        <nav className="footer-links" aria-label="Legal"><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/refunds">Refunds</a></nav>
      </footer>
    </main>
  );
}
