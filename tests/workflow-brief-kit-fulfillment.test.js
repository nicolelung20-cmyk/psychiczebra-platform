import assert from "node:assert/strict";
import test from "node:test";
import { readWorkflowBriefKit, resolveWorkflowBriefKitStripeConfig } from "../lib/workflow-brief-kit.js";

test("delivery serves the documented customer workbook, not the stale duplicate", async () => {
  const kit = await readWorkflowBriefKit();
  assert.match(kit, /^# The Workflow Brief Kit/m);
  assert.match(kit, /## Step 5\. Write the one-page Workflow Brief/);
  assert.doesNotMatch(kit, /^# Elevat AI — Workflow Brief Kit/m);
});

test("live checkout sessions require a live Stripe secret and use the existing live product", () => {
  const config = resolveWorkflowBriefKitStripeConfig("cs_live_abc123", {
    STRIPE_SECRET_KEY: "sk_live_example",
  });
  assert.equal(config?.mode, "live");
  assert.equal(config?.paymentLinkId, "plink_1UGfrw0t6SDBlU8gNn6N5MwR");
  assert.equal(config?.productId, "prod_VHEKO9lALM6JKQ");
  assert.equal(config?.priceCents, 4700);
});

test("test checkout sessions require isolated test credentials and product configuration", () => {
  const env = {
    STRIPE_TEST_SECRET_KEY: "sk_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID: "plink_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID: "prod_test_example",
  };
  const config = resolveWorkflowBriefKitStripeConfig("cs_test_abc123", env);
  assert.equal(config?.mode, "test");
  assert.equal(config?.paymentLinkId, "plink_test_example");
  assert.equal(config?.productId, "prod_test_example");
  assert.equal(config?.priceCents, 4700);
});

test("test sessions fail closed without test-only credentials and identifiers", () => {
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", {
    STRIPE_SECRET_KEY: "sk_live_example",
  }), null);
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", {
    STRIPE_TEST_SECRET_KEY: "sk_test_example",
  }), null);
});

test("live and test session IDs cannot cross Stripe credential modes", () => {
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_live_abc123", {
    STRIPE_SECRET_KEY: "sk_test_example",
  }), null);
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", {
    STRIPE_TEST_SECRET_KEY: "sk_live_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID: "plink_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID: "prod_test_example",
  }), null);
});
