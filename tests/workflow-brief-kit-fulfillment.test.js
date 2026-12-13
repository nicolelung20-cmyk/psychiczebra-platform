import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { isValidStripeWebhookSignature } from "../lib/stripe-webhook-signature.js";
import { recordWorkflowBriefKitPayment } from "../lib/workflow-brief-kit-ledger.js";
import {
  isWorkflowBriefKitLineItems,
  isWorkflowBriefKitPaymentLink,
  resolveWorkflowBriefKitStripeConfig,
} from "../lib/workflow-brief-kit-config.js";

const liveLineItem = {
  amount_total: 4700,
  quantity: 1,
  price: { id: "price_1UGfrm0t6SDBlU8genTsVpTP", product: "prod_VHEKO9lALM6JKQ", unit_amount: 4700 },
};

const liveEnv = {
  STRIPE_SECRET_KEY: "sk_live_example",
  VERCEL_ENV: "production",
  NODE_ENV: "production",
};

const testEnv = {
  STRIPE_TEST_SECRET_KEY: "sk_test_example",
  STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID: "plink_test_example",
  STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID: "prod_test_example",
  STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID: "price_test_example",
  VERCEL_ENV: "preview",
  NODE_ENV: "production",
};

test("accepts both active $47 Workflow Brief Kit payment links only", () => {
  assert.equal(isWorkflowBriefKitPaymentLink("plink_1UGfrw0t6SDBlU8gNn6N5MwR"), true);
  assert.equal(isWorkflowBriefKitPaymentLink("plink_1Uefex0t6SDBlU8gcLYeDNFb"), true);
  assert.equal(isWorkflowBriefKitPaymentLink("plink_unrelated"), false);
  assert.equal(isWorkflowBriefKitPaymentLink(null), false);
  assert.equal(isWorkflowBriefKitPaymentLink(undefined), false);
});

test("accepts exactly one $47 line item for the exact live product and price", () => {
  assert.equal(isWorkflowBriefKitLineItems([liveLineItem]), true);
  assert.equal(isWorkflowBriefKitLineItems([]), false);
  assert.equal(isWorkflowBriefKitLineItems([liveLineItem, liveLineItem]), false);
  assert.equal(isWorkflowBriefKitLineItems([{ ...liveLineItem, quantity: 2 }]), false);
  assert.equal(isWorkflowBriefKitLineItems([{ ...liveLineItem, amount_total: 9400 }]), false);
  assert.equal(isWorkflowBriefKitLineItems([{ ...liveLineItem, price: { ...liveLineItem.price, id: "price_wrong" } }]), false);
  assert.equal(isWorkflowBriefKitLineItems([{ ...liveLineItem, price: { ...liveLineItem.price, product: "prod_wrong" } }]), false);
  assert.equal(isWorkflowBriefKitLineItems(null), false);
  assert.equal(isWorkflowBriefKitLineItems([null]), false);
});

test("resolves the existing live account only in production", () => {
  const config = resolveWorkflowBriefKitStripeConfig("cs_live_abc123", liveEnv);
  assert.equal(config?.mode, "live");
  assert.deepEqual(config?.paymentLinkIds, [
    "plink_1UGfrw0t6SDBlU8gNn6N5MwR",
    "plink_1Uefex0t6SDBlU8gcLYeDNFb",
  ]);
  assert.equal(config?.productId, "prod_VHEKO9lALM6JKQ");
  assert.equal(config?.priceId, "price_1UGfrm0t6SDBlU8genTsVpTP");
});

test("resolves test mode in preview only with isolated test credentials and exact identifiers", () => {
  const config = resolveWorkflowBriefKitStripeConfig("cs_test_abc123", testEnv);
  assert.equal(config?.mode, "test");
  assert.deepEqual(config?.paymentLinkIds, ["plink_test_example"]);
  assert.equal(config?.productId, "prod_test_example");
  assert.equal(config?.priceId, "price_test_example");
  assert.equal(isWorkflowBriefKitPaymentLink("plink_test_example", config), true);
  assert.equal(isWorkflowBriefKitLineItems([{
    amount_total: 4700,
    quantity: 1,
    price: { id: "price_test_example", product: "prod_test_example", unit_amount: 4700 },
  }], config), true);
});

test("preview deployments reject live sessions even when live credentials exist", () => {
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_live_abc123", {
    STRIPE_SECRET_KEY: "sk_live_example",
    VERCEL_ENV: "preview",
    NODE_ENV: "production",
  }), null);
});

test("production deployments reject test sessions even when test credentials exist", () => {
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", {
    ...testEnv,
    VERCEL_ENV: "production",
  }), null);
});

test("local development allows test mode but never live mode", () => {
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", {
    ...testEnv,
    VERCEL_ENV: undefined,
    NODE_ENV: "development",
  })?.mode, "test");
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_live_abc123", {
    STRIPE_SECRET_KEY: "sk_live_example",
    VERCEL_ENV: undefined,
    NODE_ENV: "development",
  }), null);
});

test("test sessions fail closed without test-only credentials and exact identifiers", () => {
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", {
    STRIPE_SECRET_KEY: "sk_live_example",
    VERCEL_ENV: "preview",
    NODE_ENV: "production",
  }), null);
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", {
    STRIPE_TEST_SECRET_KEY: "sk_test_example",
    VERCEL_ENV: "preview",
    NODE_ENV: "production",
  }), null);
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", {
    STRIPE_TEST_SECRET_KEY: "sk_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID: "plink_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID: "prod_test_example",
    VERCEL_ENV: "preview",
    NODE_ENV: "production",
  }), null);
});

test("validates any matching v1 signature when Stripe sends multiple signatures", () => {
  const secret = "whsec_test_secret";
  const body = JSON.stringify({ id: "evt_test", type: "checkout.session.completed" });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const expected = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
  const signature = `t=${timestamp},v1=${"0".repeat(64)},v0=legacy,v1=${expected}`;
  assert.equal(isValidStripeWebhookSignature(signature, body, secret), true);
});

test("rejects stale, malformed, duplicate-timestamp, and invalid webhook signatures", () => {
  const secret = "whsec_test_secret";
  const body = "{}";
  const stale = String(Math.floor(Date.now() / 1000) - 301);
  const fresh = String(Math.floor(Date.now() / 1000));
  const expected = createHmac("sha256", secret).update(`${fresh}.${body}`).digest("hex");
  assert.equal(isValidStripeWebhookSignature(`t=${stale},v1=${expected}`, body, secret), false);
  assert.equal(isValidStripeWebhookSignature(`t=not-a-time,v1=${expected}`, body, secret), false);
  assert.equal(isValidStripeWebhookSignature(`t=${fresh},t=${fresh},v1=${expected}`, body, secret), false);
  assert.equal(isValidStripeWebhookSignature(`t=${fresh},v1=${"z".repeat(64)}`, body, secret), false);
  assert.equal(isValidStripeWebhookSignature(null, body, secret), false);
});

function mockLedger(error = null) {
  const calls = [];
  return {
    calls,
    from(table) {
      assert.equal(table, "revenue_transactions");
      return {
        async upsert(payload, options) {
          calls.push({ payload, options });
          return { error };
        },
      };
    },
  };
}

const paidSession = {
  id: "cs_test_abc123",
  status: "complete",
  payment_status: "paid",
  mode: "payment",
  amount_total: 4700,
  currency: "usd",
  payment_intent: "pi_test_123",
  customer_details: { email: "buyer@example.com" },
};

test("writes a verified payment to the revenue ledger idempotently", async () => {
  const supabase = mockLedger();
  const result = await recordWorkflowBriefKitPayment(supabase, paidSession, 4700);
  assert.equal(result.stripe_session_id, paidSession.id);
  assert.equal(supabase.calls.length, 1);
  assert.equal(supabase.calls[0].payload.status, "paid");
  assert.equal(supabase.calls[0].payload.amount_cents, 4700);
  assert.equal(supabase.calls[0].payload.currency, "usd");
  assert.equal(supabase.calls[0].payload.email, "buyer@example.com");
  assert.deepEqual(supabase.calls[0].options, { onConflict: "stripe_session_id" });
});

test("fails closed when the revenue ledger write fails", async () => {
  const supabase = mockLedger({ message: "database unavailable" });
  await assert.rejects(
    () => recordWorkflowBriefKitPayment(supabase, paidSession, 4700),
    /revenue ledger write failed/i,
  );
});

test("the delivered workbook is the five-step customer product", async () => {
  const workbook = await readFile(new URL("../kit/workflow-brief-kit.md", import.meta.url), "utf8");
  assert.match(workbook, /Step 1\. List candidate workflows/);
  assert.match(workbook, /Step 5\. Write the one-page Workflow Brief/);
  assert.match(workbook, /Readiness checklist/);
  assert.doesNotMatch(workbook, /## 1\. The revenue loop/);
});
