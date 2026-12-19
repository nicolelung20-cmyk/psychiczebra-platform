import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const PROTECTED_PREFIXES = [
  "/hermes",
  "/autogroup",
  "/api/autogroup",
  "/command-center",
  "/opensea",
  "/api/command-center",
  "/api/opensea",
] as const;

function isProtectedPath(pathname: string) {
  return PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function getLoginRedirect(request: NextRequest) {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(loginUrl);
}

function getSupabaseSettings() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return url && publishableKey ? { publishableKey, url } : null;
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const settings = getSupabaseSettings();

  if (!settings) {
    if (!isProtectedPath(request.nextUrl.pathname)) return response;
    return request.nextUrl.pathname.startsWith("/api/")
      ? NextResponse.json({ error: "Authentication service unavailable" }, { status: 503, headers: { "Cache-Control": "private, no-store" } })
      : getLoginRedirect(request);
  }

  const supabase = createServerClient(settings.url, settings.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  // getClaims verifies the JWT signature before using claims for route protection.
  const { data, error } = await supabase.auth.getClaims();
  const protectedPath = isProtectedPath(request.nextUrl.pathname);
  const apiPath = request.nextUrl.pathname.startsWith("/api/");
  const ownerEmail = process.env.ELEVAT_OWNER_EMAIL?.trim().toLowerCase();
  const claimEmail = typeof data?.claims?.email === "string" ? data.claims.email.trim().toLowerCase() : "";

  if (protectedPath && (!ownerEmail || error || !data?.claims)) {
    return apiPath
      ? NextResponse.json(
          { error: ownerEmail ? "Unauthorized" : "Owner access is not configured" },
          { status: ownerEmail ? 401 : 503, headers: { "Cache-Control": "private, no-store" } },
        )
      : getLoginRedirect(request);
  }

  if (protectedPath && claimEmail !== ownerEmail) {
    return apiPath
      ? NextResponse.json({ error: "Forbidden" }, { status: 403, headers: { "Cache-Control": "private, no-store" } })
      : getLoginRedirect(request);
  }

  return response;
}
