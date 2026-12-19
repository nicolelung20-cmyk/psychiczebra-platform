import Link from "next/link";
import { AuthPanel } from "@/components/auth-panel";
import { isSupabaseConfigured } from "@/lib/supabase/browser";

export const metadata = {
  title: "Owner Sign-in | Elevat AI",
  description: "Private owner access for the Elevat AI workspace.",
};

export default function LoginPage() {
  const configured = isSupabaseConfigured() && Boolean(process.env.ELEVAT_OWNER_EMAIL?.trim());

  return (
    <main className="site-shell" style={{ maxWidth: 560, margin: "0 auto", padding: "40px 20px" }}>
      <header style={{ marginBottom: 24 }}>
        <Link href="/" className="brand" aria-label="Elevat AI home">
          <span className="brand-mark">E</span>
          <span><strong>ELEVAT AI</strong><small>Private owner workspace</small></span>
        </Link>
      </header>
      {configured ? (
        <AuthPanel configured />
      ) : (
        <section className="panel">
          <p className="eyebrow">PRIVATE OWNER WORKSPACE</p>
          <h2>Owner access is not available in this deployment.</h2>
          <p>
            The public Revenue Leak Check and Workflow Brief Kit do not require an account. Owner-only pages require the configured owner email and a verified Supabase session.
            This sign-in area is reserved for the private owner workspace.
          </p>
        </section>
      )}
      <p style={{ marginTop: 20, textAlign: "center" }}>
        <Link href="/">Back to Elevat AI</Link>
      </p>
    </main>
  );
}
