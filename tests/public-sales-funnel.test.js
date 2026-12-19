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
  assert.doesNotMatch(legal, /contact form/i);
  assert.match(legal, /healthybird811@agentmail\.to/);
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

test("internal command-center and OpenSea routes are owner-session protected", async () => {
  const middleware = await read("../utils/supabase/middleware.ts");
  for (const route of ["/hermes", "/command-center", "/opensea", "/api/command-center", "/api/opensea"]) {
    assert.ok(middleware.includes(route), `missing protected route: ${route}`);
  }
});

test("AUTOGROUP account snapshot requires the dashboard token", async () => {
  const [route, page] = await Promise.all([
    read("../app/api/autogroup/status/route.ts"),
    read("../app/autogroup/page.tsx"),
  ]);
  assert.match(route, /AUTOGROUP_DASH_TOKEN/);
  assert.match(route, /x-dash-token/);
  assert.match(route, /Invalid dashboard token/);
  assert.match(page, /x-dash-token/);
});
