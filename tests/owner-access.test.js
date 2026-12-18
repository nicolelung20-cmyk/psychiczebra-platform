import test from "node:test";
import assert from "node:assert/strict";
import { isOwnerEmail } from "../src/owner-access.js";

test("allows only the configured owner email, case-insensitively", () => {
  assert.equal(isOwnerEmail("Owner@Example.com", "owner@example.com"), true);
  assert.equal(isOwnerEmail("other@example.com", "owner@example.com"), false);
});

test("denies access when either email is missing or blank", () => {
  assert.equal(isOwnerEmail("owner@example.com", undefined), false);
  assert.equal(isOwnerEmail(undefined, "owner@example.com"), false);
  assert.equal(isOwnerEmail("  ", "owner@example.com"), false);
  assert.equal(isOwnerEmail("owner@example.com", "  "), false);
});
