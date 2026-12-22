# ANNE Workflow Brief Kit fulfillment poller

## Credential alignment

The local ANNE fulfillment poller reads its bearer credential from `~/mylm-setup/anne-stripe-fulfillment.token`. The production `elevatedai` Vercel project must have the matching value in the sensitive `ANNE_FULFILLMENT_POLL_TOKEN` environment variable. Never print either value in logs, commit it, or paste it into source control.

## Runtime behavior

- The local worker polls `GET /api/billing/product-webhook`.
- The endpoint returns only verified paid Workflow Brief Kit orders from the server-side Supabase ledger.
- The local poller stages a private QA package and records an audit manifest.
- Delivery remains `approval_required`; the poller does not send customer delivery messages.
- The poller does not create Stripe charges, refunds, payouts, or other financial transactions.

## Verification

After a production environment-variable change, trigger a new production deployment. Run one bounded worker cycle and verify that the Supabase `revenue_transactions` read succeeds. Confirm the poller reports a successful authenticated response and that no `UNAUTHORIZED_INVALID_API_KEY` or poll-token authorization failures appear. Never treat an empty order queue as a paid order.
