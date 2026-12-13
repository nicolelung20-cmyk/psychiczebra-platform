const PAYMENT_LINK_IDS = new Set([
  "plink_1UGfrw0t6SDBlU8gNn6N5MwR",
  "plink_1Uefex0t6SDBlU8gcLYeDNFb",
]);

/** @param {string | null | undefined} paymentLinkId */
export function isWorkflowBriefKitPaymentLink(paymentLinkId) {
  return typeof paymentLinkId === "string" && PAYMENT_LINK_IDS.has(paymentLinkId);
}

export const WORKFLOW_BRIEF_KIT_PRODUCT_ID = "prod_VHEKO9lALM6JKQ";
export const WORKFLOW_BRIEF_KIT_PRICE_CENTS = 4700;
