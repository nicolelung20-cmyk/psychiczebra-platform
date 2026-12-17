/**
 * Persist a verified Workflow Brief Kit payment before authorizing delivery.
 * @param {{ from: (table: string) => { upsert: (payload: Record<string, unknown>, options: { onConflict: string }) => Promise<{ error?: unknown }> } }} supabase
 * @param {{ id?: string; status?: string; payment_status?: string; mode?: string; amount_total?: number | null; currency?: string | null; payment_intent?: string | { id?: string } | null; customer_details?: { email?: string | null } | null; customer_email?: string | null }} session
 * @param {number} priceCents
 */
export async function recordWorkflowBriefKitPayment(supabase, session, priceCents) {
  if (
    !session?.id ||
    session.status !== "complete" ||
    session.payment_status !== "paid" ||
    session.mode !== "payment" ||
    session.amount_total !== priceCents ||
    session.currency !== "usd"
  ) {
    throw new Error("Workflow Brief Kit payment is not verified for ledger recording.");
  }

  const paymentIntentId = typeof session.payment_intent === "string"
    ? session.payment_intent
    : session.payment_intent?.id ?? null;
  const { error } = await supabase.from("revenue_transactions").upsert({
    stripe_session_id: session.id,
    stripe_payment_intent_id: paymentIntentId,
    email: session.customer_details?.email ?? session.customer_email ?? null,
    product: "Elevat Workflow Brief Kit",
    amount_cents: priceCents,
    currency: "usd",
    status: "paid",
    updated_at: new Date().toISOString(),
  }, { onConflict: "stripe_session_id" });

  if (error) throw new Error("Workflow Brief Kit revenue ledger write failed.");
  return { stripe_session_id: session.id };
}
