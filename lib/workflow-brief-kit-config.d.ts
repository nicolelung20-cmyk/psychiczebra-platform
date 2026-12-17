export type WorkflowBriefKitStripeConfig = {
  mode: "live" | "test";
  secret: string;
  paymentLinkIds: string[];
  productId: string;
  priceId: string;
  priceCents: number;
};

export type WorkflowBriefKitLineItem = {
  amount_total?: number;
  quantity?: number;
  price?: {
    id?: string;
    product?: string | { id?: string } | null;
    unit_amount?: number | null;
  };
};

export function resolveWorkflowBriefKitStripeConfig(
  sessionId: string | null | undefined,
  env?: Record<string, string | undefined>,
): WorkflowBriefKitStripeConfig | null;

export function isWorkflowBriefKitPaymentLink(
  paymentLinkId: string | null | undefined,
  config?: Pick<WorkflowBriefKitStripeConfig, "paymentLinkIds"> | null,
): boolean;

export function isWorkflowBriefKitLineItems(
  items: WorkflowBriefKitLineItem[] | null | undefined,
  config?: Pick<WorkflowBriefKitStripeConfig, "productId" | "priceId" | "priceCents">,
): boolean;

export const WORKFLOW_BRIEF_KIT_PRODUCT_ID: string;
export const WORKFLOW_BRIEF_KIT_PRICE_CENTS: number;
