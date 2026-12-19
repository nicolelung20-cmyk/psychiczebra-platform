import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("public homepage sells the verified self-serve $47 kit, not an unavailable command center", async () => {
  const page = await read("../app/page.tsx");
  assert.match(page, /Workflow Brief Kit/);
  assert.match(page, /paymentLinks\.workflowBriefKit/);
  assert.match(page, /\/free-check/);
  assert.match(page, /one-time/i);
  assert.doesNotMatch(page, /Launch Live Hermes|Open Live Command Center|href=["']\/hermes/);
  assert.doesNotMatch(page, /Executive AI Readiness Sprint|Priority Workflow Pilot|Executive AI Implementation/);
  assert.doesNotMatch(page, /discovery call|workshop/i);
});

test("public legal copy does not promise subscriptions or a nonexistent contact form", async () => {
  const [terms, refunds, legal] = await Promise.all([
    read("../app/terms/page.tsx"),
    read("../app/refunds/page.tsx"),
    read("../components/legal-page.tsx"),
  ]);
  assert.doesNotMatch(terms, /Subscriptions renew automatically|cancel a subscription/i);
  assert.doesNotMatch(refunds, /<h2>Subscriptions<\/h2>/);
  assert.match(refunds, /case by case|individually/i);
  assert.doesNotMatch(refunds, /generally final and non-refundable/i);
  assert.doesNotMatch(legal, /contact form/i);
  assert.match(legal, /healthybird811@agentmail\.to/);
  assert.match(terms, /Ohio limited liability company/i);
  assert.match(terms, /State of Ohio/i);
});

test("privacy copy matches the local-only self-check and payment fulfillment flow", async () => {
  const page = await read("../app/privacy/page.tsx");
  assert.match(page, /not transmitted|not sent to our servers/i);
  assert.match(page, /Stripe/);
  assert.match(page, /Supabase/);
  assert.match(page, /healthybird811@agentmail\.to/);
  assert.doesNotMatch(page, /contact form/i);
  assert.doesNotMatch(page, /UTM|OpenRouter/i);
});

test("delivery support points buyers to the verified support inbox", async () => {
  const page = await read("../app/delivery/page.tsx");
  assert.match(page, /healthybird811@agentmail\.to/);
  assert.match(page, /Stripe receipt/i);
  assert.match(page, /payment/i);
});

test("the downloadable kit and source workbook describe the same self-serve deliverable", async () => {
  const [download, source] = await Promise.all([
    read("../lib/workflow-brief-kit.ts"),
    read("../kit/workflow-brief-kit.md"),
  ]);
  for (const content of [download, source]) {
    assert.match(content, /one-page Workflow Brief/i);
    assert.match(content, /human review/i);
    assert.match(content, /no call/i);
    assert.doesNotMatch(content, /discovery call|workshop/i);
  }
});

test("internal command-center, OpenSea, and AUTOGROUP routes require a verified owner session", async () => {
  const middleware = await read("../utils/supabase/middleware.ts");
  for (const route of ["/hermes", "/autogroup", "/api/autogroup", "/command-center", "/opensea", "/api/command-center", "/api/opensea"]) {
    assert.ok(middleware.includes(route), `missing protected route: ${route}`);
  }
  assert.match(middleware, /ownerEmail \? "Unauthorized" : "Owner access is not configured"/);
  assert.match(middleware, /claimEmail !== ownerEmail/);
  assert.match(middleware, /ELEVAT_OWNER_EMAIL/);
  assert.match(middleware, /claimEmail !== ownerEmail/);
});

test("private sign-in cannot create arbitrary accounts", async () => {
  const [auth, login] = await Promise.all([
    read("../components/auth-panel.tsx"),
    read("../app/login/page.tsx"),
  ]);
  assert.match(auth, /shouldCreateUser: false/);
  assert.doesNotMatch(auth, /signInWithOAuth|signInWithApple/);
  assert.match(login, /ELEVAT_OWNER_EMAIL/);
});

test("AUTOGROUP financial endpoints do not rely on browser-stored shared secrets", async () => {
  const [status, revenue, ops, page] = await Promise.all([
    read("../app/api/autogroup/status/route.ts"),
    read("../app/api/autogroup/revenue/route.ts"),
    read("../app/api/autogroup/ops/route.ts"),
    read("../app/autogroup/page.tsx"),
  ]);
  const routes = status + revenue + ops;
  assert.doesNotMatch(routes, /AUTOGROUP_DASH_TOKEN|x-dash-token/);
  assert.doesNotMatch(page, /x-dash-token|Dashboard token|TOKEN_KEY/);
  assert.match(page, /removeItem\("autogroup_dash_token"\)/);
  assert.match(page, /Verified payment ledger unavailable/);
});

test("no unused public consultation write endpoint remains", async () => {
  const { access } = await import("node:fs/promises");
  await assert.rejects(access(new URL("../app/api/consultations/route.ts", import.meta.url)));
  await assert.rejects(access(new URL("../components/consultation-form.tsx", import.meta.url)));
  const home = await read("../app/page.tsx");
  assert.doesNotMatch(home, /ConsultationForm|api\/consultations/);
});

test("owner revenue dashboard reads only the server-only verified payment ledger", async () => {
  const route = await read("../app/api/autogroup/revenue/route.ts");
  assert.match(route, /createServiceClient/);
  assert.match(route, /revenue_transactions/);
  assert.match(route, /Elevat Workflow Brief Kit/);
  assert.match(route, /\.in\("status", \["paid", "delivered"\]\)/);
  assert.match(route, /private, no-store/);
  assert.doesNotMatch(route, /STRIPE_READ_KEY|api\.stripe\.com/);
  assert.match(route, /grossBeforeFeesAndRefunds/);
});


test("live delivery is unlocked only by the signed Stripe webhook ledger, not a separate Stripe API secret", async () => {
  const [delivery, webhook] = await Promise.all([
    read("../app/api/delivery/workflow-brief-kit/route.ts"),
    read("../app/api/billing/product-webhook/route.ts"),
  ]);
  assert.match(delivery, /isVerifiedWorkflowKitLedgerRecord/);
  assert.match(delivery, /revenue_transactions/);
  assert.match(delivery, /stripe_session_id/);
  assert.doesNotMatch(delivery, /api\\.stripe\\.com|resolveWorkflowKitDeliveryConfig/);
  assert.match(webhook, /shouldUpdateWorkflowKitLedger/);
});


test("the standalone support page uses the verified inbox and the public footer links to it", async () => {
  const [support, home] = await Promise.all([
    read("../app/support/page.tsx"),
    read("../app/page.tsx"),
  ]);
  assert.ok(support.includes("healthybird811@agentmail.to"));
  assert.match(support, /asynchronously/i);
  assert.ok(home.includes('href="/support"'));
});
