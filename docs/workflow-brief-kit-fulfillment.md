# Workflow Brief Kit payment and delivery

## Production contract

- Product: Elevat Workflow Brief Kit
- Price: USD 47.00 one-time
- Live Stripe Payment Link: `plink_1UGfrw0t6SDBlU8gNn6N5MwR`
- Live Stripe Product: `prod_VHEKO9lALM6JKQ`
- Live Stripe Price: `price_1UGfrm0t6SDBlU8genTsVpTP`
- Checkout completion redirects to `/delivery?session_id={CHECKOUT_SESSION_ID}`.
- The delivery endpoint is `GET /api/delivery/workflow-brief-kit?session_id=...`.
- The customer download is served from the single canonical source: `kit/workflow-brief-kit.md`.

## Confirmation and fulfillment

1. Stripe sends `checkout.session.completed` or `checkout.session.async_payment_succeeded` to `/api/billing/product-webhook`.
2. The webhook validates the signature with the live or test webhook secret selected from the signed event's `livemode` value.
3. Only the matching payment link, a complete session, `payment_status=paid`, and USD 47.00 are accepted.
4. Confirmed orders are idempotently upserted into `public.revenue_transactions` by unique `stripe_session_id`.
5. The download endpoint independently retrieves the Checkout Session and its line items from the matching Stripe account. A query-string session ID alone never authorizes delivery.
6. Delivery requires the exact configured Payment Link, Product, Price ID, amount, currency, and paid session status.
7. The endpoint serves the canonical Markdown workbook and records status `delivered` when the service-role database write is available.

## Existing live configuration

- `STRIPE_SECRET_KEY`: existing server-only live Stripe secret.
- `STRIPE_PRODUCT_WEBHOOK_SECRET`: existing production-only webhook signing secret.
- `SUPABASE_SERVICE_ROLE_KEY`: existing server-only service key used for revenue reconciliation.

## Optional test-mode configuration

Set these only after creating the matching test-mode Product, USD 47 Price, and Payment Link in Stripe test mode:

- `STRIPE_TEST_SECRET_KEY`: server-only test secret key.
- `STRIPE_PRODUCT_TEST_WEBHOOK_SECRET`: test-mode webhook signing secret for the same webhook route.
- `STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID`: test Payment Link ID.
- `STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID`: test Product ID.
- `STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID`: test Price ID.

Test session IDs (`cs_test_...`) are accepted only with a test-mode secret and all three test product identifiers. Live session IDs (`cs_live_...`) are accepted only with the existing live secret and hard-coded live identifiers. The two modes cannot fall back to each other's credentials or product IDs.

Never expose these variables through `NEXT_PUBLIC_*`, browser code, or Git. No live test charge is required. Run the full flow with Stripe test mode before relying on live checkout.
