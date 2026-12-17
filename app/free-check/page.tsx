"use client";

import { useState } from "react";

const questions = [
  { title: "Can a new client quickly understand your services, starting prices, and availability?", area: "Service clarity", fix: "Put your core service, starting price, and how to book in one easy-to-find place." },
  { title: "Is there one obvious way for a potential client to inquire or book?", area: "Booking path", fix: "Choose one primary booking or inquiry route and make it consistent across your profiles." },
  { title: "Do new-client messages arrive somewhere you reliably check between appointments?", area: "Inquiry capture", fix: "Route inquiries to one inbox or tracker and set a specific time to review it." },
  { title: "Do you follow up with people who ask about an appointment but do not book?", area: "Follow-up", fix: "Use a short, helpful follow-up and record the next action so interested prospects are not forgotten." },
  { title: "Can a client confirm an appointment and understand payment or deposit expectations without back-and-forth?", area: "Booking and payment", fix: "Make confirmation, payment or deposit terms, and cancellation expectations clear before the appointment." },
  { title: "Do you have a consistent next step for aftercare or rebooking?", area: "Rebooking", fix: "Choose when and how to invite the client to rebook, and make that step part of the closeout process." },
];

export default function FreeRevenueCheckPage() {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResult, setShowResult] = useState(false);
  const [copied, setCopied] = useState(false);
  const score = questions.reduce((sum, _question, index) => sum + Number(answers[index] ?? 0), 0);
  const gaps = questions.filter((_question, index) => answers[index] !== "2");
  const title = score >= 10
    ? "Your inquiry-to-booking flow has a solid foundation."
    : score >= 6
      ? "A few gaps may be making booking harder than it needs to be."
      : "Start with the basics: make it easy to inquire, book, and know what happens next.";
  const snapshot = [
    "ELEVAT — Free Inquiry-to-Booking Check",
    "Checklist coverage score: " + score + " / 12 (not a revenue forecast)",
    title,
    "",
    "Recommended first actions:",
    ...(gaps.length ? gaps.map((item) => "- " + item.area + ": " + item.fix) : ["- Test the complete inquiry-to-rebooking journey with a real client."]),
    "",
    "Self-assessment only. No booking or revenue increase is guaranteed.",
  ].join("\n");

  return (
    <main className="site-shell" style={{ maxWidth: 900, paddingTop: 48, paddingBottom: 80 }}>
      <a className="text-link" href="/">← ELEVAT home</a>
      <p className="section-kicker" style={{ marginTop: 40 }}>Free · no signup · private self-check</p>
      <h1 style={{ maxWidth: 800 }}>Where are potential appointments getting stuck?</h1>
      <p className="hero-lede">Answer six questions about the path from first inquiry to confirmed appointment and rebooking. Your answers stay in this page and are not submitted or saved to a server.</p>

      <section aria-label="Inquiry-to-booking self-check" style={{ marginTop: 36, borderTop: "1px solid var(--line)" }}>
        {questions.map((question, index) => (
          <fieldset key={question.area} style={{ border: 0, borderBottom: "1px solid var(--line)", padding: "22px 0", margin: 0 }}>
            <legend style={{ fontWeight: 700, marginBottom: 12 }}>{index + 1}. {question.title}</legend>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
              {[[ "2", "Yes" ], [ "1", "Partly / sometimes" ], [ "0", "No" ]].map(([value, label]) => (
                <label key={value} style={{ display: "inline-flex", gap: 8, alignItems: "center", color: "var(--ash)" }}>
                  <input
                    type="radio"
                    name={"q" + index}
                    value={value}
                    checked={answers[index] === value}
                    onChange={() => { setAnswers((current) => ({ ...current, [index]: value })); setShowResult(false); }}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="hero-actions">
          <button className="button button-primary" type="button" onClick={() => setShowResult(true)} disabled={Object.keys(answers).length !== questions.length}>
            Show my free action snapshot →
          </button>
          <button className="text-link" type="button" onClick={() => { setAnswers({}); setShowResult(false); setCopied(false); }} style={{ background: "transparent", color: "inherit", border: 0, cursor: "pointer" }}>
            Reset
          </button>
        </div>
        {Object.keys(answers).length !== questions.length && <p style={{ color: "var(--ash)", fontSize: 12 }}>Answer all six questions to generate your snapshot.</p>}
      </section>

      {showResult && (
        <section aria-live="polite" style={{ background: "var(--forest)", borderTop: "2px solid var(--lime)", padding: 28, marginTop: 42 }}>
          <p className="section-kicker">Your snapshot</p>
          <h2 style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)" }}>{title}</h2>
          <p style={{ color: "var(--lime)", fontWeight: 700 }}>Checklist coverage: {score} / 12</p>
          <p style={{ color: "var(--ash)", fontSize: 13 }}>This score measures checklist coverage, not actual bookings, revenue, or expected financial results.</p>
          <ul style={{ lineHeight: 1.7 }}>
            {(gaps.length ? gaps : [{ area: "Next test", fix: "Test the complete inquiry-to-rebooking journey and record what actually happens." }]).map((item) => (
              <li key={item.area}><strong>{item.area}:</strong> {item.fix}</li>
            ))}
          </ul>
          <div className="hero-actions">
            <button className="button" type="button" onClick={async () => {
              try {
                await navigator.clipboard.writeText(snapshot);
                setCopied(true);
              } catch {
                setCopied(false);
              }
            }}>{copied ? "Snapshot copied ✓" : "Copy my action snapshot"}</button>
          </div>
          <p style={{ color: "var(--ash)", fontSize: 12, marginTop: 20 }}>Use the snapshot to fix one step in your process. The optional $47 Workflow Brief Kit checkout is currently paused pending owner approval.</p>
        </section>
      )}
      <footer className="site-footer" style={{ marginTop: 64 }}>
        <p>ELEVAT · Free inquiry-to-booking self-check · No lead capture or analytics on this page.</p>
        <a href="/">Return home</a>
      </footer>
    </main>
  );
}
