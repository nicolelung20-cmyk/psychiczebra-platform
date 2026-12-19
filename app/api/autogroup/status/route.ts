import { NextResponse } from "next/server";
import { tokenMatches } from "../../../../src/autogroup-revenue.js";
import { buildAutogroupSnapshot } from "../../../../src/autogroup247.js";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const expected = process.env.AUTOGROUP_DASH_TOKEN;
  if (!expected) {
    return NextResponse.json({ connected: false, reason: "AUTOGROUP_DASH_TOKEN is not set" }, { status: 503 });
  }
  if (!tokenMatches(expected, request.headers.get("x-dash-token") ?? undefined)) {
    return NextResponse.json({ connected: false, reason: "Invalid dashboard token" }, { status: 401 });
  }

  const raw = process.env.AUTOGROUP_ACCOUNTS ?? "[]";
  let accounts: unknown[] = [];
  try {
    const parsed = JSON.parse(raw);
    accounts = Array.isArray(parsed) ? parsed : [];
  } catch {
    accounts = [];
  }
  return NextResponse.json(buildAutogroupSnapshot(accounts), {
    headers: { "Cache-Control": "private, no-store, max-age=0" },
  });
}
