export type WorkflowBriefKitLineItem = {
  amount_total?: number;
  quantity?: number;
  price?: {
    product?: string | { id?: string } | null;
    unit_amount?: number | null;
  };
};

export function isWorkflowBriefKitPaymentLink(
  paymentLinkId: string | null | undefined,
): boolean;

export function isWorkflowBriefKitLineItems(
  items: WorkflowBriefKitLineItem[] | null | undefined,
): boolean;

export const WORKFLOW_BRIEF_KIT_PRODUCT_ID: string;
export const WORKFLOW_BRIEF_KIT_PRICE_CENTS: number;
