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
- The attachment is served from the customer workbook at `kit/workflow-brief-kit.md`; the deployment explicitly includes this file in the serverless function trace.

## Confirmation and fulfillment

1. Stripe sends `checkout.session.completed` or `checkout.session.async_payment_succeeded` to `/api/billing/product-webhook`.
2. The webhook validates the Stripe signature with the production-only `STRIPE_PRODUCT_WEBHOOK_SECRET`.
3. Both known payment links are accepted. Unknown links and metadata-only matches are rejected for this product.
4. Only complete, paid, one-time USD 47.00 sessions are recorded in `public.revenue_transactions`, idempotently keyed by `stripe_session_id`.
5. The download endpoint independently retrieves the live Checkout Session and its line items from Stripe. A query-string session ID alone never authorizes delivery.
6. Delivery requires exactly one line item matching the expected Stripe product, USD 47.00 unit price, USD 47.00 line total, and quantity one.
7. The attachment is streamed only after Stripe confirms the paid session and exact product/price.
8. `revenue_transactions.status` remains `paid`: this table records payment, not proof that a download was completed. No delivery-event schema is added in this repair.

## Required production configuration

- `STRIPE_SECRET_KEY`: server-only live Stripe secret used to retrieve the Checkout Session and line items.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only service key used for revenue reconciliation.
- `STRIPE_PRODUCT_WEBHOOK_SECRET`: production-only encrypted Vercel environment variable for the dedicated Stripe endpoint.

Never expose these variables through `NEXT_PUBLIC_*`, browser code, or Git. No live test charge is created. Validate the full flow using Stripe test mode before making any additional changes to the live checkout.
