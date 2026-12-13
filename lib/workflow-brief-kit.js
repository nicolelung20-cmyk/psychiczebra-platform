import { readFile } from "node:fs/promises";
import { join } from "node:path";

const LIVE_PAYMENT_LINK_ID = "plink_1UGfrw0t6SDBlU8gNn6N5MwR";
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

export function resolveWorkflowBriefKitStripeConfig(sessionId, env = process.env) {
  if (typeof sessionId !== "string") return null;
  const match = /^cs_(live|test)_[A-Za-z0-9]+$/.exec(sessionId);
  if (!match) return null;

  const mode = match[1];
  const test = mode === "test";
  const secret = test ? env.STRIPE_TEST_SECRET_KEY : env.STRIPE_SECRET_KEY;
  if (!secretMatchesMode(secret, mode)) return null;

  const paymentLinkId = test
    ? env.STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID
    : LIVE_PAYMENT_LINK_ID;
  const productId = test
    ? env.STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID
    : LIVE_PRODUCT_ID;
  const priceId = test
    ? env.STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID
    : LIVE_PRICE_ID;

  if (!paymentLinkId || !productId || !priceId) return null;

  return { mode, secret, paymentLinkId, productId, priceId, priceCents: PRICE_CENTS };
}

export async function readWorkflowBriefKit() {
  return readFile(join(process.cwd(), "kit", "workflow-brief-kit.md"), "utf8");
}
