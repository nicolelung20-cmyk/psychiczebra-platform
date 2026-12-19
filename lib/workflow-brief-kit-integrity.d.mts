export type WorkflowKitMode = "live" | "test";
export interface WorkflowKitDeliveryConfig {
  mode: WorkflowKitMode;
  livemode: boolean;
  secretKey: string;
  paymentLinkIds: string[];
  productId: string;
  priceId: string;
}
export function verifyStripeSignature(signature: string | null, rawBody: string, secret: string, nowSeconds?: number): boolean;
export function resolveWorkflowKitDeliveryConfig(sessionId: string, env?: NodeJS.ProcessEnv): WorkflowKitDeliveryConfig;
export function isVerifiedWorkflowKitPurchase(session: any, lineItems: any[], config: WorkflowKitDeliveryConfig): boolean;
export function isValidWorkflowKitWebhookSession(session: any, config: Pick<WorkflowKitDeliveryConfig, "livemode" | "paymentLinkIds" | "productId" | "priceId">): boolean;
export function shouldUpdateWorkflowKitLedger(currentStatus: string | null | undefined, incomingStatus: string): boolean;
export function recordWorkflowKitDelivery(supabase: any, record: any): Promise<void>;
export function isVerifiedWorkflowKitLedgerRecord(record: any, sessionId: string): boolean;
