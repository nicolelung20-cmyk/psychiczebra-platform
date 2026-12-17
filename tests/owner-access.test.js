import test from "node:test";
import assert from "node:assert/strict";
import * as ownerAccess from "../src/owner-access.js";

test("allows only the configured owner email, ignoring case and surrounding whitespace", () => {
  assert.equal(ownerAccess.isOwnerEmail(" NicoleLung20@gmail.com ", "nicolelung20@gmail.com"), true);
  assert.equal(ownerAccess.isOwnerEmail("someone@example.com", "nicolelung20@gmail.com"), false);
});

test("fails closed when the owner allowlist or authenticated email is missing", () => {
  assert.equal(ownerAccess.isOwnerEmail("nicolelung20@gmail.com", ""), false);
  assert.equal(ownerAccess.isOwnerEmail("", "nicolelung20@gmail.com"), false);
  assert.equal(ownerAccess.isOwnerEmail(null, "nicolelung20@gmail.com"), false);
});

test("blocks the owner command API on preview deployments but allows production and local development", () => {
  assert.equal(ownerAccess.isCommandApiEnabled?.("preview", "production"), false);
  assert.equal(ownerAccess.isCommandApiEnabled?.("preview", "development"), false);
  assert.equal(ownerAccess.isCommandApiEnabled?.("production", "production"), true);
  assert.equal(ownerAccess.isCommandApiEnabled?.("development", "development"), true);
  assert.equal(ownerAccess.isCommandApiEnabled?.(undefined, "development"), true);
  assert.equal(ownerAccess.isCommandApiEnabled?.(undefined, "production"), false);
});

test("allows owner dashboard reads on preview while keeping command writes disabled there", () => {
  assert.equal(ownerAccess.isCommandReadApiEnabled?.("preview", "production"), true);
  assert.equal(ownerAccess.isCommandReadApiEnabled?.("production", "production"), true);
  assert.equal(ownerAccess.isCommandReadApiEnabled?.("development", "development"), true);
  assert.equal(ownerAccess.isCommandReadApiEnabled?.("preview", "development"), true);
  assert.equal(ownerAccess.isCommandApiEnabled("preview", "production"), false);
});
