const LIVE_PAYMENT_LINK_IDS = [
  "plink_1UGfrw0t6SDBlU8gNn6N5MwR",
  "plink_1Uefex0t6SDBlU8gcLYeDNFb",
];
const LIVE_PRODUCT_ID = "prod_VHEKO9lALM6JKQ";
const LIVE_PRICE_ID = "price_1UGfrm0t6SDBlU8genTsVpTP";
const PRICE_CENTS = 4700;

function secretMatchesMode(secret, mode) {
  return typeof secret === "string" && (
    mode === "live"
      ? /^(sk|rk)_live_/.test(secret)
      : /^(sk|rk)_test_/.test(secret)
  );
}

function deploymentAllowsMode(mode, env) {
  if (env.VERCEL_ENV === "production") return mode === "live";
  if (env.VERCEL_ENV === "preview" || env.VERCEL_ENV === "development") return mode === "test";
  if (env.NODE_ENV === "development") return mode === "test";
  return false;
}

/**
 * Resolve an isolated Stripe account and exact product identifiers from the
 * Checkout Session prefix. Preview/local environments are test-only;
 * production is live-only. Test mode never falls back to live credentials.
 */
export function resolveWorkflowBriefKitStripeConfig(sessionId, env = process.env) {
  if (typeof sessionId !== "string") return null;
  const match = /^cs_(live|test)_[A-Za-z0-9]+$/.exec(sessionId);
  if (!match) return null;

  const mode = match[1];
  if (!deploymentAllowsMode(mode, env)) return null;

  const test = mode === "test";
  const secret = test ? env.STRIPE_TEST_SECRET_KEY : env.STRIPE_SECRET_KEY;
  if (!secretMatchesMode(secret, mode)) return null;

  const paymentLinkIds = test
    ? [env.STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID]
    : LIVE_PAYMENT_LINK_IDS;
  const productId = test
    ? env.STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID
    : LIVE_PRODUCT_ID;
  const priceId = test
    ? env.STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID
    : LIVE_PRICE_ID;

  if (!paymentLinkIds.every((id) => typeof id === "string" && id.length > 0) ||
      !productId || !priceId) return null;

  return { mode, secret, paymentLinkIds, productId, priceId, priceCents: PRICE_CENTS };
}

/** @param {string | null | undefined} paymentLinkId */
/** @param {{ paymentLinkIds?: string[] } | null | undefined} [config] */
export function isWorkflowBriefKitPaymentLink(paymentLinkId, config) {
  const allowed = config?.paymentLinkIds ?? LIVE_PAYMENT_LINK_IDS;
  return typeof paymentLinkId === "string" && allowed.includes(paymentLinkId);
}

/**
 * @param {Array<{ amount_total?: number; quantity?: number; price?: { id?: string; product?: string | { id?: string } | null; unit_amount?: number | null } } | null | undefined>} items
 * @param {{ productId?: string; priceId?: string; priceCents?: number } | undefined} [config]
 */
export function isWorkflowBriefKitLineItems(items, config = {
  productId: LIVE_PRODUCT_ID,
  priceId: LIVE_PRICE_ID,
  priceCents: PRICE_CENTS,
}) {
  if (!Array.isArray(items) || items.length !== 1) return false;
  const [item] = items;
  if (!item || typeof item !== "object") return false;
  const product = item.price?.product;
  const productId = typeof product === "string" ? product : product?.id;
  return productId === config.productId &&
    item.price?.id === config.priceId &&
    item.price?.unit_amount === config.priceCents &&
    item.amount_total === config.priceCents &&
    item.quantity === 1;
}

export const WORKFLOW_BRIEF_KIT_PRODUCT_ID = LIVE_PRODUCT_ID;
export const WORKFLOW_BRIEF_KIT_PRICE_CENTS = PRICE_CENTS;
