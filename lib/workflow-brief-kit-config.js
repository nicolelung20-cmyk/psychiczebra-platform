const PAYMENT_LINK_IDS = new Set([
  "plink_1UGfrw0t6SDBlU8gNn6N5MwR",
  "plink_1Uefex0t6SDBlU8gcLYeDNFb",
]);

/** @param {string | null | undefined} paymentLinkId */
export function isWorkflowBriefKitPaymentLink(paymentLinkId) {
  return typeof paymentLinkId === "string" && PAYMENT_LINK_IDS.has(paymentLinkId);
}

/**
 * @param {Array<{ amount_total?: number; quantity?: number; price?: { product?: string | { id?: string } | null; unit_amount?: number | null }> } | null | undefined} items
 */
export function isWorkflowBriefKitLineItems(items) {
  if (!Array.isArray(items) || items.length !== 1) return false;
  const [item] = items;
  const product = item.price?.product;
  const productId = typeof product === "string" ? product : product?.id;
  return productId === "prod_VHEKO9lALM6JKQ" &&
    item.price?.unit_amount === 4700 &&
    item.amount_total === 4700 &&
    item.quantity === 1;
}

export const WORKFLOW_BRIEF_KIT_PRODUCT_ID = "prod_VHEKO9lALM6JKQ";
export const WORKFLOW_BRIEF_KIT_PRICE_CENTS = 4700;
