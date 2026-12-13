export type WorkflowBriefKitLedgerSession = {
  id?: string;
  status?: string;
  payment_status?: string;
  mode?: string;
  amount_total?: number | null;
  currency?: string | null;
  payment_intent?: string | { id?: string } | null;
  customer_details?: { email?: string | null } | null;
  customer_email?: string | null;
};

export type WorkflowBriefKitLedgerClient = {
  from(table: "revenue_transactions"): {
    upsert(
      payload: Record<string, unknown>,
      options: { onConflict: "stripe_session_id" },
    ): PromiseLike<{ error?: unknown }>;
  };
};

export function recordWorkflowBriefKitPayment(
  supabase: WorkflowBriefKitLedgerClient,
  session: WorkflowBriefKitLedgerSession,
  priceCents: number,
): Promise<{ stripe_session_id: string }>;
