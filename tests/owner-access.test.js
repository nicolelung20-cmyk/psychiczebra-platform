import test from "node:test";
import assert from "node:assert/strict";
import { isOwnerEmail, isCommandApiEnabled } from "../src/owner-access.js";

test("allows only the configured owner email, ignoring case and surrounding whitespace", () => {
  assert.equal(isOwnerEmail(" NicoleLung20@gmail.com ", "nicolelung20@gmail.com"), true);
  assert.equal(isOwnerEmail("someone@example.com", "nicolelung20@gmail.com"), false);
});

test("fails closed when the owner allowlist or authenticated email is missing", () => {
  assert.equal(isOwnerEmail("nicolelung20@gmail.com", ""), false);
  assert.equal(isOwnerEmail("", "nicolelung20@gmail.com"), false);
  assert.equal(isOwnerEmail(null, "nicolelung20@gmail.com"), false);
});

test("blocks the owner command API on preview deployments but allows production and local development", () => {
  assert.equal(isCommandApiEnabled("preview", "production"), false);
  assert.equal(isCommandApiEnabled("preview", "development"), false);
  assert.equal(isCommandApiEnabled("production", "production"), true);
  assert.equal(isCommandApiEnabled("development", "development"), true);
  assert.equal(isCommandApiEnabled(undefined, "development"), true);
  assert.equal(isCommandApiEnabled(undefined, "production"), false);
});
