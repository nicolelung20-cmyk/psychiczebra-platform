import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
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

test("resolves the existing live account and preserves both live checkout links", () => {
  const config = resolveWorkflowBriefKitStripeConfig("cs_live_abc123", { STRIPE_SECRET_KEY: "sk_live_example" });
  assert.equal(config?.mode, "live");
  assert.deepEqual(config?.paymentLinkIds, [
    "plink_1UGfrw0t6SDBlU8gNn6N5MwR",
    "plink_1Uefex0t6SDBlU8gcLYeDNFb",
  ]);
  assert.equal(config?.productId, "prod_VHEKO9lALM6JKQ");
  assert.equal(config?.priceId, "price_1UGfrm0t6SDBlU8genTsVpTP");
});

test("resolves test mode only with isolated test credentials and all test product IDs", () => {
  const env = {
    STRIPE_TEST_SECRET_KEY: "sk_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID: "plink_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID: "prod_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID: "price_test_example",
  };
  const config = resolveWorkflowBriefKitStripeConfig("cs_test_abc123", env);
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

test("test sessions fail closed without test-only credentials and exact identifiers", () => {
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", { STRIPE_SECRET_KEY: "sk_live_example" }), null);
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", { STRIPE_TEST_SECRET_KEY: "sk_test_example" }), null);
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", {
    STRIPE_TEST_SECRET_KEY: "sk_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID: "plink_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID: "prod_test_example",
  }), null);
});

test("live and test session IDs cannot cross Stripe credential modes", () => {
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_live_abc123", { STRIPE_SECRET_KEY: "sk_test_example" }), null);
  assert.equal(resolveWorkflowBriefKitStripeConfig("cs_test_abc123", {
    STRIPE_TEST_SECRET_KEY: "sk_live_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID: "plink_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID: "prod_test_example",
    STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID: "price_test_example",
  }), null);
});

test("the delivered workbook is the five-step customer product", async () => {
  const workbook = await readFile(new URL("../kit/workflow-brief-kit.md", import.meta.url), "utf8");
  assert.match(workbook, /Step 1\. List candidate workflows/);
  assert.match(workbook, /Step 5\. Write the one-page Workflow Brief/);
  assert.match(workbook, /Readiness checklist/);
  assert.doesNotMatch(workbook, /## 1\. The revenue loop/);
});
