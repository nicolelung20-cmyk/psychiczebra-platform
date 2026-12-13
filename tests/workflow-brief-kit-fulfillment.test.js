import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  isWorkflowBriefKitLineItems,
  isWorkflowBriefKitPaymentLink,
} from "../lib/workflow-brief-kit-config.js";

test("accepts both active $47 Workflow Brief Kit payment links only", () => {
  assert.equal(isWorkflowBriefKitPaymentLink("plink_1UGfrw0t6SDBlU8gNn6N5MwR"), true);
  assert.equal(isWorkflowBriefKitPaymentLink("plink_1Uefex0t6SDBlU8gcLYeDNFb"), true);
  assert.equal(isWorkflowBriefKitPaymentLink("plink_unrelated"), false);
  assert.equal(isWorkflowBriefKitPaymentLink(null), false);
  assert.equal(isWorkflowBriefKitPaymentLink(undefined), false);
});

test("accepts exactly one $47 line item for the expected product", () => {
  const valid = [{
    amount_total: 4700,
    quantity: 1,
    price: { product: "prod_VHEKO9lALM6JKQ", unit_amount: 4700 },
  }];
  assert.equal(isWorkflowBriefKitLineItems(valid), true);
  assert.equal(isWorkflowBriefKitLineItems([]), false);
  assert.equal(isWorkflowBriefKitLineItems([...valid, ...valid]), false);
  assert.equal(isWorkflowBriefKitLineItems([{ ...valid[0], quantity: 2 }]), false);
  assert.equal(isWorkflowBriefKitLineItems([{ ...valid[0], amount_total: 9400 }]), false);
  assert.equal(isWorkflowBriefKitLineItems([{ ...valid[0], price: { product: "prod_wrong", unit_amount: 4700 } }]), false);
  assert.equal(isWorkflowBriefKitLineItems(null), false);
});

test("the delivered workbook is the five-step customer product", async () => {
  const workbook = await readFile(new URL("../kit/workflow-brief-kit.md", import.meta.url), "utf8");
  assert.match(workbook, /Step 1\. List candidate workflows/);
  assert.match(workbook, /Step 5\. Write the one-page Workflow Brief/);
  assert.match(workbook, /Readiness checklist/);
  assert.doesNotMatch(workbook, /## 1\. The revenue loop/);
});

test("rejects a different Stripe price even when product and total match", () => {
  const valid = [{
    amount_total: 4700,
    quantity: 1,
    price: { id: "price_1UGfrm0t6SDBlU8genTsVpTP", product: "prod_VHEKO9lALM6JKQ", unit_amount: 4700 },
  }];
  assert.equal(isWorkflowBriefKitLineItems(valid), true);
  assert.equal(isWorkflowBriefKitLineItems([{
    ...valid[0],
    price: { ...valid[0].price, id: "price_wrong" },
  }]), false);
});
