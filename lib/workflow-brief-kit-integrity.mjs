import { createHmac, timingSafeEqual } from "node:crypto";

const LIVE_PAYMENT_LINK_IDS = [
  "plink_1UGfrw0t6SDBlU8gNn6N5MwR",
  "plink_1Uefex0t6SDBlU8gcLYeDNFb",
];
const LIVE_PRODUCT_ID = "prod_VHEKO9lALM6JKQ";
const LIVE_PRICE_ID = "price_1UGfrm0t6SDBlU8genTsVpTP";
const PRICE_CENTS = 4700;

export function verifyStripeSignature(signature, rawBody, secret, nowSeconds = Date.now() / 1000) {
  if (typeof signature !== "string" || !secret || typeof rawBody !== "string") return false;
  const fields = signature.split(",").map((part) => part.trim().split("="));
  const timestamp = fields.find(([key]) => key === "t")?.[1];
  const signatures = fields.filter(([key]) => key === "v1").map(([, value]) => value);
  const timestampNumber = Number(timestamp);
  if (!timestamp || !Number.isFinite(timestampNumber) || Math.abs(nowSeconds - timestampNumber) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest();
  return signatures.some((received) => {
    if (!/^[a-f0-9]{64}$/i.test(received ?? "")) return false;
    const candidate = Buffer.from(received, "hex");
    return candidate.length === expected.length && timingSafeEqual(candidate, expected);
  });
}

export function resolveWorkflowKitDeliveryConfig(sessionId, env = process.env) {
  if (typeof sessionId !== "string") throw new Error("A Checkout Session ID is required.");
  if (sessionId.startsWith("cs_live_")) {
    const secretKey = env.STRIPE_SECRET_KEY;
    if (!/^(sk|rk)_live_/.test(secretKey ?? "")) throw new Error("Live Stripe credentials are not configured.");
    return {
      mode: "live",
      livemode: true,
      secretKey,
      paymentLinkIds: (env.STRIPE_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_IDS ?? LIVE_PAYMENT_LINK_IDS.join(","))
        .split(",").map((value) => value.trim()).filter(Boolean),
      productId: env.STRIPE_WORKFLOW_BRIEF_KIT_PRODUCT_ID || LIVE_PRODUCT_ID,
      priceId: env.STRIPE_WORKFLOW_BRIEF_KIT_PRICE_ID || LIVE_PRICE_ID,
    };
  }
  if (sessionId.startsWith("cs_test_")) {
    const secretKey = env.STRIPE_TEST_SECRET_KEY;
    const paymentLinkId = env.STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID;
    const productId = env.STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID;
    const priceId = env.STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID;
    if (!/^(sk|rk)_test_/.test(secretKey ?? "") || !paymentLinkId || !productId || !priceId) {
      throw new Error("Sandbox delivery is not configured; test credentials and exact test product, price, and payment-link IDs are required.");
    }
    return { mode: "test", livemode: false, secretKey, paymentLinkIds: [paymentLinkId], productId, priceId };
  }
  throw new Error("A valid live or sandbox Checkout Session ID is required.");
}

export function isVerifiedWorkflowKitPurchase(session, lineItems, config) {
  if (!session || !config || !Array.isArray(lineItems)) return false;
  if (session.livemode !== config.livemode || session.status !== "complete" ||
      session.payment_status !== "paid" || session.mode !== "payment" ||
      session.amount_total !== PRICE_CENTS || session.currency !== "usd" ||
      !config.paymentLinkIds.includes(session.payment_link)) return false;
  return lineItems.some((item) => {
    const product = typeof item?.price?.product === "string"
      ? item.price.product
      : item?.price?.product?.id;
    return product === config.productId &&
      item?.price?.id === config.priceId &&
      item?.price?.unit_amount === PRICE_CENTS;
  });
}

export function isValidWorkflowKitWebhookSession(session, config) {
  if (!session || !config || typeof session.id !== "string") return false;
  const linkMatches = config.paymentLinkIds.includes(session.payment_link);
  if (session.livemode !== config.livemode ||
      !session.id.startsWith(config.livemode ? "cs_live_" : "cs_test_") ||
      session.status !== "complete" || session.payment_status !== "paid" ||
      session.mode !== "payment" || session.amount_total !== PRICE_CENTS ||
      session.currency !== "usd" || !linkMatches) return false;
  if (session.metadata?.product_id && session.metadata.product_id !== config.productId) return false;
  if (session.metadata?.price_id && session.metadata.price_id !== config.priceId) return false;
  return true;
}

export function shouldUpdateWorkflowKitLedger(currentStatus, incomingStatus) {
  const terminal = new Set(["delivered", "refunded", "disputed", "cancelled"]);
  return !(terminal.has(currentStatus) && incomingStatus === "paid");
}

export async function recordWorkflowKitDelivery(supabase, record) {
  const { error } = await supabase
    .from("revenue_transactions")
    .upsert(record, { onConflict: "stripe_session_id" });
  if (error) throw error;
}


export function isVerifiedWorkflowKitLedgerRecord(record, sessionId) {
  return Boolean(
    record &&
    typeof sessionId === "string" &&
    sessionId.startsWith("cs_live_") &&
    record.stripe_session_id === sessionId &&
    record.product === "Elevat Workflow Brief Kit" &&
    record.amount_cents === PRICE_CENTS &&
    record.currency === "usd" &&
    ["paid", "delivered"].includes(record.status),
  );
}
