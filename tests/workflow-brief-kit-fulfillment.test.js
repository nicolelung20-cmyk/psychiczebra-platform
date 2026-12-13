import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { isWorkflowBriefKitPaymentLink } from "../lib/workflow-brief-kit-config.js";

test("accepts both active $47 Workflow Brief Kit payment links only", () => {
  assert.equal(isWorkflowBriefKitPaymentLink("plink_1UGfrw0t6SDBlU8gNn6N5MwR"), true);
  assert.equal(isWorkflowBriefKitPaymentLink("plink_1Uefex0t6SDBlU8gcLYeDNFb"), true);
  assert.equal(isWorkflowBriefKitPaymentLink("plink_unrelated"), false);
  assert.equal(isWorkflowBriefKitPaymentLink(null), false);
  assert.equal(isWorkflowBriefKitPaymentLink(undefined), false);
});

test("the delivered workbook is the five-step customer product", async () => {
  const workbook = await readFile(new URL("../kit/workflow-brief-kit.md", import.meta.url), "utf8");
  assert.match(workbook, /Step 1\. List candidate workflows/);
  assert.match(workbook, /Step 5\. Write the one-page Workflow Brief/);
  assert.match(workbook, /Readiness checklist/);
  assert.doesNotMatch(workbook, /## 1\. The revenue loop/);
});
