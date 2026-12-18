# Workflow Brief Kit — internal delivery notes

The customer deliverable is `lib/workflow-brief-kit.ts`, served as a Markdown attachment by:

`GET /api/delivery/workflow-brief-kit?session_id=<Stripe Checkout Session ID>`

## Customer fulfillment flow

1. The customer completes the $47 Workflow Brief Kit checkout using one of the two configured live Payment Links.
2. Stripe redirects the customer to the Elevat delivery URL with the Checkout Session ID.
3. The delivery route retrieves the Checkout Session and its line items directly from Stripe using the matching live or sandbox secret key.
4. The route verifies mode, paid status, amount, currency, Payment Link, exact product, and exact price.
5. For live purchases only, the route upserts the verified order into `public.revenue_transactions` using the Stripe Checkout Session ID as the idempotency key.
6. The kit is returned as a private, non-cacheable Markdown attachment only after the ledger write succeeds.

Sandbox delivery must use test-mode credentials and test product, price, and Payment Link IDs. Sandbox orders must never write to the live revenue ledger.

## Before promoting the product

- Confirm the customer-facing offer, $47 price, scope, and refund terms match the Stripe Payment Links.
- Confirm both configured Payment Links resolve to the same intended product and price.
- Confirm the production delivery URL and Stripe webhook are configured.
- Run a complete test-mode purchase using a separate test-mode webhook and test Supabase project or isolated test ledger.
- Verify the paid order is recorded exactly once, the file is downloaded, and a repeated delivery request does not create duplicate ledger rows.
- Verify a failed ledger write returns a retryable error and does not release the file.
- Verify unpaid, wrong-product, wrong-price, wrong-mode, and unknown-link sessions are denied.
- Never test with a live charge or use a live secret in a sandbox environment.

## Operational behavior

- Stripe webhook failures to persist a verified payment return HTTP 500 so Stripe can retry.
- Delivery ledger failures return HTTP 503; the buyer can retry after the dependency recovers.
- Delivery is idempotent by `stripe_session_id`.
- Keep the customer file private; do not create public Drive links or send secrets in customer messages.
- Do not mark a payment as paid based on a redirect, screenshot, email, or customer statement.

## Product integrity

Do not add testimonials, customer logos, customer results, or guaranteed savings/revenue claims without evidence. The example in the kit is hypothetical. Keep the Readiness Sprint optional and accurately scoped.
