import { NextResponse } from "next/server";
import {
  isValidWorkflowKitWebhookSession,
  resolveWorkflowKitDeliveryConfig,
  verifyStripeSignature,
} from "@/lib/workflow-brief-kit-integrity.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Sandbox-only receiver. It intentionally never writes to the live revenue ledger.
export async function POST(request: Request) {
  const secret = process.env.STRIPE_TEST_WEBHOOK_SECRET;
  const body = await request.text();
  if (!secret || !verifyStripeSignature(request.headers.get("stripe-signature"), body, secret)) {
    return NextResponse.json({ error: "Invalid sandbox webhook signature." }, { status: 400 });
  }

  let event: { id?: string; type?: string; livemode?: boolean; data?: { object?: any } };
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid event payload." }, { status: 400 });
  }

  if (!event.id || !event.type || event.livemode !== false) {
    return NextResponse.json({ error: "Sandbox endpoint accepts only well-formed test-mode events." }, { status: 400 });
  }
  if (!["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type)) {
    return NextResponse.json({ received: true, test_only: true, ignored: true });
  }

  const session = event.data?.object;
  if (!session?.id?.startsWith("cs_test_")) {
    return NextResponse.json({ error: "Sandbox Checkout Session is required." }, { status: 400 });
  }
  if (session.payment_status !== "paid") {
    return NextResponse.json({ received: true, test_only: true, skipped: "payment_not_confirmed" });
  }

  try {
    const config = resolveWorkflowKitDeliveryConfig(session.id, process.env);
    if (!isValidWorkflowKitWebhookSession(session, config)) {
      return NextResponse.json({ error: "Sandbox payment does not match the configured Workflow Brief Kit." }, { status: 400 });
    }
    return NextResponse.json({
      received: true,
      test_only: true,
      payment_confirmed: true,
      product: "workflow-brief-kit",
      ledger_write: false,
    });
  } catch {
    return NextResponse.json({ error: "Sandbox Workflow Brief Kit is not configured." }, { status: 503 });
  }
}
