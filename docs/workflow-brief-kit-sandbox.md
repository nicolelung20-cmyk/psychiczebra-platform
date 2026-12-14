# Workflow Brief Kit — sandbox configuration

This document records the test-mode objects and environment variable names needed to exercise the sandbox-only route. It contains no secret values.

## Stripe sandbox objects

- Product: `prod_Vo0IdqFD1SCUYc`
- Price: `price_1UmOI40etKubocNKnTVmicb5` — $47.00 USD, one-time
- Payment Link: `plink_1UmOIA0etKubocNKzbG0OOZq`
- Test checkout URL: https://buy.stripe.com/test_7sY9AL2RO4DS4Dq7PJ7bW00
- Metadata: `product_sku=workflow-brief-kit`, `product_id=prod_Vo0IdqFD1SCUYc`, `price_id=price_1UmOI40etKubocNKnTVmicb5`
- After checkout: Stripe hosted confirmation explicitly says this is sandbox-only.

Stripe read-back confirmed the payment link is active, `livemode=false`, and contains exactly one line item at $47.00 USD for the expected sandbox product and price.

## Preview-only environment variables

Set these only in the isolated Vercel Preview environment for the repair branch:

- `STRIPE_TEST_SECRET_KEY`: sandbox API secret beginning `sk_test_` or `rk_test_`.
- `STRIPE_TEST_WEBHOOK_SECRET`: signing secret generated for the sandbox webhook endpoint.
- `STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID`: `plink_1UmOIA0etKubocNKzbG0OOZq`.
- `STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID`: `prod_Vo0IdqFD1SCUYc`.
- `STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID`: `price_1UmOI40etKubocNKnTVmicb5`.

Do not reuse the live `STRIPE_SECRET_KEY` or `STRIPE_WEBHOOK_SECRET` as test credentials. Do not put secrets in Git, PR descriptions, logs, screenshots, or chat.

## Routes

- Live webhook: `POST /api/billing/webhook` — accepts live-mode events only.
- Sandbox webhook: `POST /api/billing/test-webhook` — verifies the sandbox signature, rejects live-mode events, and never writes to the production revenue ledger.
- Delivery: `GET /api/delivery/workflow-brief-kit?session_id=...` — selects the matching Stripe mode from the Checkout Session ID. Test mode requires all five preview variables above and never writes to the live ledger.

## Validation sequence

1. Deploy the repair branch to a Preview deployment.
2. Configure the preview-only test credentials and test IDs above.
3. Register the sandbox webhook endpoint at the preview domain plus `/api/billing/test-webhook`, with events `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
4. Use a Stripe test card in the hosted test checkout; never use a real card.
5. Confirm the signed sandbox webhook is accepted, live-mode events are rejected, and the test session returns the kit download.
6. Confirm the sandbox test does not create a row in the live `revenue_transactions` table.
7. Separately confirm a live signed webhook preserves the paid/delivered ledger state without creating duplicate rows.

## Current blocker

The current Vercel project has reached its account-level API deployment limit for the day, so a fresh Preview deployment could not be created. No workaround or billing change was attempted. Provider-level checkout/webhook delivery therefore remains pending a Preview deployment and preview-only test secret configuration.
