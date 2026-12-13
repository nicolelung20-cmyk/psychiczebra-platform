# Workflow Brief Kit payment and delivery

## Production contract

- Product: Elevat Workflow Brief Kit
- Price: USD 47.00 one-time
- Primary Stripe Payment Link: `plink_1UGfrw0t6SDBlU8gNn6N5MwR`
- Recovery Stripe Payment Link: `plink_1Uefex0t6SDBlU8gcLYeDNFb`
- Stripe Product: `prod_VHEKO9lALM6JKQ`
- Stripe Price: `price_1UGfrm0t6SDBlU8genTsVpTP`
- Checkout completion redirects to `/delivery?session_id={CHECKOUT_SESSION_ID}`.
- The delivery endpoint is `GET /api/delivery/workflow-brief-kit?session_id=...`.
- The attachment is served from the canonical customer workbook at `kit/workflow-brief-kit.md`; the deployment includes this file in the serverless function trace.

## Confirmation and fulfillment

1. Stripe sends `checkout.session.completed` or `checkout.session.async_payment_succeeded` to `/api/billing/product-webhook`.
2. The webhook validates the signature with the live or test webhook secret selected from the signed event's `livemode` value.
3. Both known live payment links are accepted. Test mode accepts only its configured test Payment Link.
4. Only complete, paid, one-time USD 47.00 sessions are recorded in `public.revenue_transactions`, idempotently keyed by `stripe_session_id`.
5. The download endpoint independently retrieves the Checkout Session and line items from the matching Stripe account. A query-string session ID alone never authorizes delivery.
6. Delivery requires exactly one line item matching the configured Stripe Product ID, Price ID, USD 47.00 unit price, USD 47.00 line total, and quantity one.
7. The attachment is streamed only after Stripe confirms the paid session and exact product/price.
8. `revenue_transactions.status` remains `paid`: this table records payment, not proof that a download was completed. No delivery-event schema is added in this repair.

## Existing live configuration

- `STRIPE_SECRET_KEY`: server-only live Stripe secret used to retrieve the Checkout Session and line items.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only service key used for revenue reconciliation.
- `STRIPE_PRODUCT_WEBHOOK_SECRET`: production-only encrypted webhook signing secret for the live Stripe endpoint.

## Optional test-mode configuration

Create a matching test-mode Product, USD 47 Price, and Payment Link in Stripe test mode, then set:

- `STRIPE_TEST_SECRET_KEY`: server-only test secret key.
- `STRIPE_PRODUCT_TEST_WEBHOOK_SECRET`: test-mode webhook signing secret for the same webhook route.
- `STRIPE_TEST_WORKFLOW_BRIEF_KIT_PAYMENT_LINK_ID`: test Payment Link ID.
- `STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRODUCT_ID`: test Product ID.
- `STRIPE_TEST_WORKFLOW_BRIEF_KIT_PRICE_ID`: test Price ID.

Test session IDs (`cs_test_...`) are accepted only with a test-mode secret and all three test product identifiers. Live session IDs (`cs_live_...`) are accepted only with the existing live secret and existing live identifiers. The two modes cannot fall back to each other's credentials or product IDs.

Never expose these variables through `NEXT_PUBLIC_*`, browser code, or Git. No live test charge is created. Validate the full flow using Stripe test mode before relying on live checkout.
