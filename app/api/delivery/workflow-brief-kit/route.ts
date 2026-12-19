import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { WORKFLOW_BRIEF_KIT } from "@/lib/workflow-brief-kit";
import { isVerifiedWorkflowKitLedgerRecord } from "@/lib/workflow-brief-kit-integrity.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id");
  if (!sessionId || !/^cs_live_[A-Za-z0-9]+$/.test(sessionId)) {
    return fail("A valid live checkout session is required.", 400);
  }

  let stage = "supabase_client";
  try {
    // The Stripe-signed webhook is the source of truth. This avoids depending on a
    // second Stripe API credential at download time and prevents URL-only unlocks.
    const supabase = createServiceClient();
    stage = "ledger_lookup";
    const { data: record, error } = await supabase
      .from("revenue_transactions")
      .select("stripe_session_id, product, amount_cents, currency, status")
      .eq("stripe_session_id", sessionId)
      .maybeSingle();

    if (error) throw error;
    if (!record || !isVerifiedWorkflowKitLedgerRecord(record, sessionId)) {
      return fail(
        "Payment confirmation is still processing, or this order is not eligible for delivery. Refresh in a moment or contact support with your Stripe receipt.",
        409,
      );
    }

    if (record.status === "paid") {
      stage = "mark_delivered";
      const { error: updateError } = await supabase
        .from("revenue_transactions")
        .update({ status: "delivered", updated_at: new Date().toISOString() })
        .eq("stripe_session_id", sessionId)
        .eq("status", "paid");
      if (updateError) throw updateError;
    }

    return new Response(WORKFLOW_BRIEF_KIT, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": 'attachment; filename="Elevat-AI-Workflow-Brief-Kit.md"',
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
        "X-Elevat-Checkout-Mode": "live",
      },
    });
  } catch (error) {
    const candidate = typeof error === "object" && error !== null
      ? error as Record<string, unknown>
      : {};
    const rawMessage = error instanceof Error
      ? error.message
      : typeof candidate.message === "string"
        ? candidate.message
        : String(error);
    const details = {
      name: error instanceof Error
        ? error.name
        : typeof candidate.name === "string" ? candidate.name : "UnknownError",
      message: rawMessage
        .replace(/sb_(?:secret|publishable)_[A-Za-z0-9_-]+/g, "[redacted]")
        .replace(/eyJ[A-Za-z0-9._-]+/g, "[redacted]")
        .slice(0, 200),
      code: typeof candidate.code === "string" ? candidate.code : "",
      status: typeof candidate.status === "number" || typeof candidate.status === "string" ? String(candidate.status) : "",
      details: typeof candidate.details === "string" ? candidate.details.slice(0, 200) : "",
      hint: typeof candidate.hint === "string" ? candidate.hint.slice(0, 200) : "",
    };
    console.error("[workflow-brief-kit-delivery] failed", { stage, ...details });
    return fail("Secure delivery is temporarily unavailable. Please retry or contact support with your Stripe receipt.", 503);
  }
}
