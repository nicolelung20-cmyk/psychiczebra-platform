import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { WORKFLOW_BRIEF_KIT } from "@/lib/workflow-brief-kit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Both active $47 Workflow Brief Kit links sell the same product and price.
const PAYMENT_LINK_IDS = new Set([
  "plink_1UGfrw0t6SDBlU8gNn6N5MwR", // primary
  "plink_1Uefex0t6SDBlU8gcLYeDNFb", // recovery
]);
const PRODUCT_ID = "prod_VHEKO9lALM6JKQ";
const PRICE_CENTS = 4700;

type StripeSession = {
  id?: string;
  status?: string;
  payment_status?: string;
  mode?: string;
  payment_link?: string | null;
  payment_intent?: string | { id?: string } | null;
  amount_total?: number | null;
  currency?: string | null;
  customer_details?: { email?: string | null; name?: string | null } | null;
  customer_email?: string | null;
};

type StripeLineItems = {
  data?: Array<{
    amount_total?: number;
    quantity?: number;
    price?: { product?: string | { id?: string } | null; unit_amount?: number | null };
  }>;
};

const fail = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id");
  if (!sessionId || !/^cs_live_[A-Za-z0-9]+$/.test(sessionId)) {
    return fail("A valid live checkout session is required.", 400);
  }

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return fail("Secure delivery is temporarily unavailable. Contact support with your Stripe receipt.", 503);

  try {
    const headers = { Authorization: `Bearer ${secret}` };
    const sessionResponse = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
      { headers, cache: "no-store" },
    );
    if (!sessionResponse.ok) return fail("Payment could not be verified. Refresh after checkout or contact support.", 403);

    const session = await sessionResponse.json() as StripeSession;
    if (
      session.id !== sessionId ||
      session.status !== "complete" ||
      session.payment_status !== "paid" ||
      session.mode !== "payment" ||
      !session.payment_link ||
      !PAYMENT_LINK_IDS.has(session.payment_link) ||
      session.amount_total !== PRICE_CENTS ||
      session.currency !== "usd"
    ) {
      return fail("This order is not confirmed as a paid Workflow Brief Kit purchase.", 403);
    }

    const itemsResponse = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}/line_items?limit=10`,
      { headers, cache: "no-store" },
    );
    if (!itemsResponse.ok) return fail("The purchased item could not be verified. Contact support with your receipt.", 503);

    const items = await itemsResponse.json() as StripeLineItems;
    const lineItems = items.data ?? [];
    const ownsKit = lineItems.length === 1 && lineItems.some((item) => {
      const product = item.price?.product;
      const productId = typeof product === "string" ? product : product?.id;
      return productId === PRODUCT_ID &&
        item.price?.unit_amount === PRICE_CENTS &&
        item.amount_total === PRICE_CENTS &&
        item.quantity === 1;
    });
    if (!ownsKit) return fail("This checkout does not include the Workflow Brief Kit.", 403);

    // This table records payment state, not fulfillment. Keep it "paid"; delivery
    // evidence must be stored separately once a dedicated delivery-event schema exists.
    try {
      const supabase = createServiceClient();
      const paymentIntent = typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id ?? null;
      const { error } = await supabase.from("revenue_transactions").upsert({
        stripe_session_id: sessionId,
        stripe_payment_intent_id: paymentIntent,
        email: session.customer_details?.email ?? session.customer_email ?? null,
        product: "Elevat Workflow Brief Kit",
        amount_cents: PRICE_CENTS,
        currency: "usd",
        status: "paid",
        updated_at: new Date().toISOString(),
      }, { onConflict: "stripe_session_id" });
      if (error) console.error("Verified kit payment reconciliation record failed.");
    } catch {
      console.error("Verified kit payment reconciliation record unavailable.");
    }

    return new Response(WORKFLOW_BRIEF_KIT, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": 'attachment; filename="Elevat-AI-Workflow-Brief-Kit.md"',
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return fail("Secure delivery is temporarily unavailable. Please retry or contact support with your receipt.", 503);
  }
}
