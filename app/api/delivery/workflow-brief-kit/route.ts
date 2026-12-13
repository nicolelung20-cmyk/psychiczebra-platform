import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { readWorkflowBriefKit, resolveWorkflowBriefKitStripeConfig } from "@/lib/workflow-brief-kit.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    price?: {
      id?: string;
      product?: string | { id?: string } | null;
      unit_amount?: number | null;
    };
  }>;
};

const fail = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id");
  if (!sessionId || !/^cs_(live|test)_[A-Za-z0-9]+$/.test(sessionId)) {
    return fail("A valid Stripe checkout session is required.", 400);
  }

  const stripe = resolveWorkflowBriefKitStripeConfig(sessionId);
  if (!stripe) {
    return fail("Secure delivery is not configured for this checkout. Contact support with your Stripe receipt.", 503);
  }

  try {
    const headers = { Authorization: `Bearer ${stripe.secret}` };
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
      session.payment_link !== stripe.paymentLinkId ||
      session.amount_total !== stripe.priceCents ||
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
    const ownsKit = (items.data ?? []).some((item) => {
      const product = item.price?.product;
      const productId = typeof product === "string" ? product : product?.id;
      return productId === stripe.productId &&
        item.price?.id === stripe.priceId &&
        item.price?.unit_amount === stripe.priceCents;
    });
    if (!ownsKit) return fail("This checkout does not include the Workflow Brief Kit.", 403);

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
        amount_cents: stripe.priceCents,
        currency: "usd",
        status: "delivered",
        updated_at: new Date().toISOString(),
      }, { onConflict: "stripe_session_id" });
      if (error) console.error("Verified kit delivery record failed.");
    } catch {
      console.error("Verified kit delivery record unavailable.");
    }

    const kit = await readWorkflowBriefKit();
    return new Response(kit, {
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
