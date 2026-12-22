import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { createServiceRoleToken } from "../lib/supabase/service-role-token.mjs";
import {
  isVerifiedWorkflowKitPurchase,
  isVerifiedWorkflowKitLedgerRecord,
  isValidWorkflowKitWebhookSession,
  shouldUpdateWorkflowKitLedger,
  resolveWorkflowKitDeliveryConfig,
  verifyStripeSignature,
  recordWorkflowKitDelivery,
} from "../lib/workflow-brief-kit-integrity.mjs";

test("mints a short-lived service_role JWT from the project signing secret", () => {
  const signingSecret = "fixture-only-supabase-jwt-signing-secret";
  const issuedAt = 1_800_000_000;
  const token = createServiceRoleToken(signingSecret, issuedAt);
  const [headerPart, payloadPart, signature] = token.split(".");
  const header = JSON.parse(Buffer.from(headerPart, "base64url").toString("utf8"));
  const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
  const expected = createHmac("sha256", signingSecret)
    .update(headerPart + "." + payloadPart)
    .digest("base64url");
  assert.deepEqual(header, { alg: "HS256", typ: "JWT" });
  assert.equal(payload.iss, "supabase");
  assert.equal(payload.aud, "authenticated");
  assert.equal(payload.role, "service_role");
  assert.equal(payload.iat, issuedAt);
  assert.equal(payload.exp, issuedAt + 300);
  assert.equal(signature, expected);
});

const now = 1_800_000_000;
const secret = "whsec_test_fixture_only";
const rawBody = JSON.stringify({ id: "evt_fixture", livemode: false });
const digest = createHmac("sha256", secret).update(`${now}.${rawBody}`).digest("hex");
const signedHeader = `t=${now},v1=${digest}`;

test("accepts an authentic timestamped Stripe signature and rejects tampering", () => {
  assert.equal(verifyStripeSignature(signedHeader, rawBody, secret, now), true);
  assert.equal(verifyStripeSignature(signedHeader, rawBody + " ", secret, now), false);
  assert.equal(verifyStripeSignature(`t=${now},v1=${"0".repeat(64)}`, rawBody, secret, now), false);
});

test("rejects stale, malformed, and missing Stripe signatures", () => {
  assert.equal(verifyStripeSignature(signedHeader, rawBody, secret, now + 301), false);
  assert.equal(verifyStripeSignature("t=bad,v1=abc", rawBody, secret, now), false);
  assert.equal(verifyStripeSignature(null, rawBody, secret, now), false);
});

test("keeps live and sandbox credentials strictly separated", () => {
  const live = resolveWorkflowKitDeliveryConfig("cs_live_fixture", {
    STRIPE_SECRET_KEY: "sk_live_fixture",
  });
  assert.equal(live.mode, "live");
  assert.equal(live.paymentLinkIds.length, 2);
  assert.throws(() => resolveWorkflowKitDeliveryConfig("cs_test_fixture", {
    STRIPE_SECRET_KEY: "sk_live_fixture",
  }), /Sandbox delivery is not configured/);

  const sandbox = resolveWorkflowKitDeliveryConfig("cs_test_fixture", {
    STRIPE_TEST_SECRET_KEY: "sk_test_fixture",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID: "plink_test_fixture",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID: "prod_test_fixture",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID: "price_test_fixture",
  });
  assert.equal(sandbox.mode, "test");
  assert.equal(sandbox.livemode, false);
  assert.equal(sandbox.secretKey, "sk_test_fixture");
});

test("verifies only a complete, paid $47 kit session and its exact line item", () => {
  const config = {
    mode: "test", livemode: false, secretKey: "sk_test_fixture",
    paymentLinkIds: ["plink_test_fixture"],
    productId: "prod_test_fixture", priceId: "price_test_fixture",
  };
  const session = {
    id: "cs_test_fixture", livemode: false, status: "complete",
    payment_status: "paid", mode: "payment", amount_total: 4700,
    currency: "usd", payment_link: "plink_test_fixture",
  };
  const items = [{ price: { id: "price_test_fixture", product: "prod_test_fixture", unit_amount: 4700 } }];
  assert.equal(isVerifiedWorkflowKitPurchase(session, items, config), true);
  assert.equal(isVerifiedWorkflowKitPurchase({ ...session, payment_status: "unpaid" }, items, config), false);
  assert.equal(isVerifiedWorkflowKitPurchase({ ...session, livemode: true }, items, config), false);
  assert.equal(isVerifiedWorkflowKitPurchase({ ...session, amount_total: 4701 }, items, config), false);
  assert.equal(isVerifiedWorkflowKitPurchase(session, [{ price: { ...items[0].price, product: "prod_wrong" } }], config), false);
});

test("accepts both configured live links and rejects unverified webhook sessions", () => {
  const config = resolveWorkflowKitDeliveryConfig("cs_live_fixture", { STRIPE_SECRET_KEY: "sk_live_fixture" });
  const session = {
    id: "cs_live_fixture", livemode: true, status: "complete",
    payment_status: "paid", mode: "payment", amount_total: 4700,
    currency: "usd", payment_link: "plink_1Uefex0t6SDBlU8gcLYeDNFb",
  };
  assert.equal(isValidWorkflowKitWebhookSession(session, config), true);
  assert.equal(isValidWorkflowKitWebhookSession({ ...session, payment_status: "unpaid" }, config), false);
  assert.equal(isValidWorkflowKitWebhookSession({ ...session, livemode: false }, config), false);
  assert.equal(isValidWorkflowKitWebhookSession({ ...session, payment_link: "plink_unknown" }, config), false);
  assert.equal(isValidWorkflowKitWebhookSession({ ...session, payment_link: "plink_unknown", metadata: { product_sku: "workflow-brief-kit" } }, config), false);
});

test("does not regress delivered, refunded, or disputed ledger rows on paid webhook retries", () => {
  assert.equal(shouldUpdateWorkflowKitLedger("delivered", "paid"), false);
  assert.equal(shouldUpdateWorkflowKitLedger("refunded", "paid"), false);
  assert.equal(shouldUpdateWorkflowKitLedger("disputed", "paid"), false);
  assert.equal(shouldUpdateWorkflowKitLedger("paid", "paid"), true);
  assert.equal(shouldUpdateWorkflowKitLedger(null, "paid"), true);
});

test("validates sandbox webhook sessions against the exact test-mode link and product metadata", () => {
  const config = resolveWorkflowKitDeliveryConfig("cs_test_fixture", {
    STRIPE_TEST_SECRET_KEY: "sk_test_fixture",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID: "plink_test_fixture",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID: "prod_test_fixture",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID: "price_test_fixture",
  });
  const session = {
    id: "cs_test_fixture", livemode: false, status: "complete",
    payment_status: "paid", mode: "payment", amount_total: 4700,
    currency: "usd", payment_link: "plink_test_fixture",
    metadata: { product_id: "prod_test_fixture", price_id: "price_test_fixture" },
  };
  assert.equal(isValidWorkflowKitWebhookSession(session, config), true);
  assert.equal(isValidWorkflowKitWebhookSession({ ...session, livemode: true }, config), false);
  assert.equal(isValidWorkflowKitWebhookSession({ ...session, payment_link: "plink_other" }, config), false);
  assert.equal(isValidWorkflowKitWebhookSession({ ...session, metadata: { product_id: "prod_other" } }, config), false);
});

test("delivery ledger failures propagate so the download can be withheld and retried", async () => {
  const record = { stripe_session_id: "cs_test_paid_fixture", status: "delivered" };
  const makeSupabase = (result) => ({
    from(table) {
      assert.equal(table, "revenue_transactions");
      return { upsert: async (row, options) => {
        assert.deepEqual(row, record);
        assert.deepEqual(options, { onConflict: "stripe_session_id" });
        return result;
      } };
    },
  });

  await assert.rejects(
    recordWorkflowKitDelivery(makeSupabase({ error: new Error("database unavailable") }), record),
    /database unavailable/,
  );
  await assert.rejects(
    recordWorkflowKitDelivery({ from: () => ({ upsert: async () => { throw new Error("network unavailable"); } }) }, record),
    /network unavailable/,
  );
  await assert.doesNotReject(recordWorkflowKitDelivery(makeSupabase({ error: null }), record));
});


test("unlocks delivery only from a webhook-recorded paid or delivered $47 kit ledger row", () => {
  const record = {
    stripe_session_id: "cs_live_verified_fixture",
    product: "Elevat Workflow Brief Kit",
    amount_cents: 4700,
    currency: "usd",
    status: "paid",
  };
  assert.equal(isVerifiedWorkflowKitLedgerRecord(record, record.stripe_session_id), true);
  assert.equal(isVerifiedWorkflowKitLedgerRecord({ ...record, status: "delivered" }, record.stripe_session_id), true);
  assert.equal(isVerifiedWorkflowKitLedgerRecord({ ...record, status: "refunded" }, record.stripe_session_id), false);
  assert.equal(isVerifiedWorkflowKitLedgerRecord({ ...record, status: "disputed" }, record.stripe_session_id), false);
  assert.equal(isVerifiedWorkflowKitLedgerRecord({ ...record, status: "cancelled" }, record.stripe_session_id), false);
  assert.equal(isVerifiedWorkflowKitLedgerRecord({ ...record, amount_cents: 4701 }, record.stripe_session_id), false);
  assert.equal(isVerifiedWorkflowKitLedgerRecord({ ...record, currency: "eur" }, record.stripe_session_id), false);
  assert.equal(isVerifiedWorkflowKitLedgerRecord({ ...record, product: "Other product" }, record.stripe_session_id), false);
  assert.equal(isVerifiedWorkflowKitLedgerRecord(record, "cs_live_another_session"), false);
  assert.equal(isVerifiedWorkflowKitLedgerRecord(null, record.stripe_session_id), false);
});
