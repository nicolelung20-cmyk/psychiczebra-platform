import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { createServiceRoleToken } from "./service-role-token.mjs";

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
  const configuredKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  const jwtSecret = process.env.SUPABASE_JWT_SECRET;
  // Production currently rejects the configured sb_secret key with bad_checksum.
  // When the legacy project JWT secret is available, mint a short-lived server-only
  // service_role token instead of sending the malformed API key.
  const key = jwtSecret && (!configuredKey || configuredKey.startsWith("sb_secret_"))
    ? createServiceRoleToken(jwtSecret)
    : configuredKey;
  if (!url || !key) throw new Error("Supabase service credentials are not configured.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
