import { createClient } from "@supabase/supabase-js";

function getPublicSettings() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase public credentials are not configured.");
  return { url, key };
}

export function createUserClient(accessToken: string) {
  const { url, key } = getPublicSettings();
  return createClient(url, key, { global: { headers: { Authorization: `Bearer ${accessToken}` } } });
}

export function createServiceClient() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Prefer the legacy service-role JWT when both are configured. The current
  // production SUPABASE_SECRET_KEY is rejected by Supabase with bad_checksum;
  // retaining it as a fallback preserves support for projects using only new keys.
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase service credentials are not configured.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
