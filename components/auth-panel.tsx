"use client";

import { createBrowserClient } from "@supabase/ssr";
import { FormEvent, useState } from "react";

const AUTH_CALLBACK = "/auth/callback?next=/hermes";

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase is not configured.");
  return createBrowserClient(url, key);
}

export function AuthPanel({ configured }: { configured: boolean }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setMessage("");
    try {
      const { error } = await getSupabaseClient().auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin + AUTH_CALLBACK, shouldCreateUser: false },
      });
      setMessage(error ? error.message : "Check your inbox for your secure sign-in link.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to start email sign-in.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="panel">
      <p className="eyebrow">GET STARTED</p>
      <h2>{configured ? "Owner sign-in" : "Owner access is not configured."}</h2>
      {configured ? (
        <>
          <form onSubmit={signIn}>
            <p>Use the owner email configured for this workspace. This page does not create new accounts.</p>
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" aria-label="Email address" />
            <button disabled={sending}>{sending ? "Sending..." : "Email me a sign-in link"}</button>
          </form>
          {message && <p role="status" className={message.startsWith("Check") ? "fineprint" : "error"}>{message}</p>}
        </>
      ) : (
        <p>Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase credentials, and restart the app. Full launch instructions are in the README.</p>
      )}
    </section>
  );
}
