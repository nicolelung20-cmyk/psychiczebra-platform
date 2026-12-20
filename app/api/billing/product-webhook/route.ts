import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import {
  isVerifiedWorkflowKitPurchase,
  resolveWorkflowKitDeliveryConfig,
  shouldUpdateWorkflowKitLedger,
  verifyStripeSignature,
} from "@/lib/workflow-brief-kit-integrity.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type StripeEvent = {
  id?: string;
  type?: string;
  livemode?: boolean;
  data?: { object?: { id?: string } };
};

function bearerMatches(request: Request, expected: string | undefined): boolean {
  const supplied = request.headers.get("authorization") ?? "";
  if (!expected || !supplied.startsWith("Bearer ")) return false;
  const candidate = Buffer.from(supplied.slice(7));
  const target = Buffer.from(expected);
  return candidate.length === target.length && timingSafeEqual(candidate, target);
}

// ANNE polls this existing route over HTTPS. It receives only paid ledger
// identifiers; recipient data and delivery actions are intentionally excluded.
export async function GET(request: Request) {
  if (!bearerMatches(request, process.env.ANNE_FULFILLMENT_POLL_TOKEN)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  let stage = "service_client_init";
  try {
    const supabase = createServiceClient();
    stage = "queue_query";
    const { data, error } = await supabase
      .from("revenue_transactions")
      .select("stripe_session_id, product, amount_cents, currency, status, updated_at")
      .eq("product", "Elevat Workflow Brief Kit")
      .in("status", ["paid", "delivered"])
      .eq("amount_cents", 4700)
      .eq("currency", "usd")
      .not("stripe_session_id", "is", null)
      .order("created_at", { ascending: true })
      .limit(50);
    if (error) throw error;
    return NextResponse.json({
      orders: (data ?? []).map((row) => ({
        stripe_session_id: row.stripe_session_id,
        product: row.product,
        amount_cents: row.amount_cents,
        currency: row.currency,
        payment_status: "paid",
        ledger_status: row.status,
      })),
    }, { headers: { "Cache-Control": "private, no-store, max-age=0" } });
  } catch (error) {
    const detail = error && typeof error === "object" ? error as { name?: unknown; code?: unknown } : {};
    console.error("[anne-fulfillment-poll] queue read failed", {
      stage,
      error_name: typeof detail.name === "string" ? detail.name.slice(0, 80) : "UnknownError",
      error_code: typeof detail.code === "string" ? detail.code.slice(0, 40) : undefined,
    });
    return NextResponse.json({ error: "Could not read the paid order queue." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_PRODUCT_WEBHOOK_SECRET;
  const body = await request.text();
  if (!webhookSecret || !verifyStripeSignature(request.headers.get("stripe-signature"), body, webhookSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(body) as StripeEvent;
  } catch {
    return NextResponse.json({ error: "Invalid event payload." }, { status: 400 });
  }

  if (!event.id || !event.type) return NextResponse.json({ error: "Invalid event envelope." }, { status: 400 });
  if (!["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type)) {
    return NextResponse.json({ received: true, ignored: true });
  }
  if (event.livemode !== true) return NextResponse.json({ received: true, ignored: true });

  const eventSessionId = event.data?.object?.id;
  if (!eventSessionId || !eventSessionId.startsWith("cs_live_")) {
    return NextResponse.json({ error: "Missing live Checkout Session." }, { status: 400 });
  }

  // Never trust the event snapshot alone for fulfillment. Retrieve the session
  // and its line items directly from Stripe before recording a paid order.
  let verificationConfig;
  try {
    verificationConfig = resolveWorkflowKitDeliveryConfig(eventSessionId);
  } catch {
    return NextResponse.json({ error: "Live Stripe verification is not configured." }, { status: 503 });
  }
  if (!verificationConfig.livemode) return NextResponse.json({ received: true, ignored: true });

  try {
    const sessionResponse = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(eventSessionId)}`,
      { headers: { Authorization: `Bearer ${verificationConfig.secretKey}` }, cache: "no-store" },
    );
    if (!sessionResponse.ok) throw new Error("Stripe session retrieval failed");
    const session = await sessionResponse.json();

    const itemsResponse = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(eventSessionId)}/line_items?limit=100`,
      { headers: { Authorization: `Bearer ${verificationConfig.secretKey}` }, cache: "no-store" },
    );
    if (!itemsResponse.ok) throw new Error("Stripe line-item retrieval failed");
    const items = await itemsResponse.json();

    if (session.id !== eventSessionId ||
        !isVerifiedWorkflowKitPurchase(session, items.data, verificationConfig)) {
      return NextResponse.json({ error: "Paid session does not match the verified live Workflow Brief Kit product and price." }, { status: 400 });
    }

    const paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id ?? null;

    const supabase = createServiceClient();
    const { data: existing, error: lookupError } = await supabase
      .from("revenue_transactions")
      .select("status")
      .eq("stripe_session_id", session.id)
      .maybeSingle();
    if (lookupError) throw lookupError;

    if (!shouldUpdateWorkflowKitLedger(existing?.status ?? null, "paid")) {
      return NextResponse.json({ received: true, already_terminal: true });
    }

    const { error } = await supabase.from("revenue_transactions").upsert({
      stripe_session_id: session.id,
      stripe_payment_intent_id: paymentIntentId,
      email: session.customer_details?.email ?? session.customer_email ?? null,
      product: "Elevat Workflow Brief Kit",
      amount_cents: 4700,
      currency: "usd",
      status: "paid",
      updated_at: new Date().toISOString(),
    }, { onConflict: "stripe_session_id" });
    if (error) throw error;

    return NextResponse.json({
      received: true,
      payment_confirmed: true,
      product: "workflow-brief-kit",
      queue: "available_to_private_anne_poller",
    });
  } catch {
    // A 500 asks Stripe to retry. The unique session ledger makes retries safe.
    return NextResponse.json({ error: "Could not verify and record confirmed payment." }, { status: 500 });
  }
}
