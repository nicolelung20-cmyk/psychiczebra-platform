import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const WINDOW_START = "2026-09-28T00:00:00.000Z";
const PRODUCT_NAME = "Elevat Workflow Brief Kit";

/**
 * Reads only Stripe-confirmed purchases already recorded by the signed webhook
 * or verified delivery route. The endpoint is protected by the Supabase owner
 * session in proxy.ts; the service-role key never leaves the server.
 */
export async function GET() {
  try {
    const supabase = createServiceClient();
    const { data, error, count } = await supabase
      .from("revenue_transactions")
      .select("product, amount_cents, currency, status, created_at", { count: "exact" })
      .eq("product", PRODUCT_NAME)
      .in("status", ["paid", "delivered"])
      .gte("created_at", WINDOW_START)
      .order("created_at", { ascending: false })
      .limit(1000);

    if (error) {
      return NextResponse.json(
        { connected: false, reason: "Verified payment ledger is unavailable" },
        { status: 503, headers: { "Cache-Control": "private, no-store" } },
      );
    }

    const rows = data ?? [];
    const grossCents = rows.reduce((sum, row) => sum + (Number(row.amount_cents) || 0), 0);
    return NextResponse.json({
      connected: true,
      kits: rows.length,
      chargeCount: rows.length,
      grossCents,
      truncated: (count ?? rows.length) > rows.length,
      since: WINDOW_START.slice(0, 10),
      generatedAt: new Date().toISOString(),
      basis: "server-only Stripe-confirmed payment ledger",
      grossBeforeFeesAndRefunds: true,
    }, {
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json(
      { connected: false, reason: "Verified payment ledger is unavailable" },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
