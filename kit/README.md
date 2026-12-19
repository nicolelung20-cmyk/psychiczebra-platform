# Workflow Brief Kit — product and fulfillment notes

The customer-facing workbook source is `kit/workflow-brief-kit.md`. The exact Markdown attachment returned after verified payment is `lib/workflow-brief-kit.ts`.

## Current offer

- Product: Elevat AI Workflow Brief Kit v1.1
- Price: USD $47, one-time
- Delivery: downloadable Markdown workbook after Stripe confirms the paid order
- Includes: workflow selection, process map, human/AI boundaries, one-page Workflow Brief, and 30-day test plan
- Does not include: subscription, software, integration, custom audit, implementation, call, or workshop

The source workbook and delivered attachment must stay aligned. The public offer, Stripe checkout, refund policy, and actual file contents must describe the same product.

## Fulfillment flow

1. Customer completes the $47 Workflow Brief Kit checkout using one of the configured live Payment Links.
2. Stripe redirects to the delivery URL with the Checkout Session ID.
3. The delivery route retrieves the Checkout Session and line items directly from Stripe using the matching live or sandbox secret key.
4. The route verifies mode, paid status, amount, currency, Payment Link, exact product, and exact price.
5. For live purchases only, the route upserts the verified order into `public.revenue_transactions` using the Stripe Checkout Session ID as the idempotency key.
6. The kit is returned as a private, non-cacheable Markdown attachment only after the ledger write succeeds.

Sandbox delivery must use test-mode credentials and test product, price, and Payment Link IDs. Sandbox orders must never write to the live revenue ledger.

## Release gate — public buyer access

The Vercel project currently protects Vercel-hosted aliases with SSO and has no custom domain attached. Stripe's active Payment Links redirect to a Vercel delivery URL. A preview fetched through an authenticated Vercel connector is not proof that a public buyer can access it.

Before promoting checkout:
- [ ] Attach and verify an approved public domain on the correct Vercel project, or approve a different public delivery route.
- [ ] Verify the public landing page, checkout return URL, delivery page, and download endpoint from a logged-out browser.
- [ ] Complete an end-to-end Stripe sandbox purchase and verify the exact paid order and file.
- [ ] Verify unpaid, wrong-product, wrong-price, wrong-mode, and unknown-link sessions are denied.
- [ ] Verify a failed ledger write withholds the file and remains retryable.
- [ ] Verify duplicate webhook delivery does not create duplicate order rows.

Do not disable Vercel SSO, change DNS, create a new live checkout, or run a live test charge as a workaround without explicit approval.

## Operational behavior

- Stripe webhook failures to persist a verified payment return HTTP 500 so Stripe can retry.
- Delivery ledger failures return HTTP 503; the buyer can retry after the dependency recovers.
- Delivery is idempotent by `stripe_session_id`.
- Keep the customer file private; do not create public Drive links or send secrets in customer messages.
- Do not mark a payment as paid based on a redirect, screenshot, email, or customer statement.
