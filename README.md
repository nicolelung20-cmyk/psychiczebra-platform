# Elevat AI

Elevat AI is a product of Elevated Associates LLC.

## Current public offer

The public storefront is intentionally self-serve:

- **Free Revenue Leak Check:** six-question, browser-only self-assessment. Answers are not submitted to a server.
- **Workflow Brief Kit:** one-time $47 digital workbook. It helps a business owner choose, scope, and test one workflow. No call, subscription, software, or implementation is included.
- **Support:** asynchronous email at healthybird811@agentmail.to.

The private owner command-center code remains separate from the public kit. Owner pages and sensitive APIs use Supabase JWT-verified sessions; the AUTOGROUP dashboard no longer stores a shared access token in browser storage. Do not advertise the workspace as a live customer-facing feature until its authentication, worker gateway, and public-domain routing have been verified. Read-only Stripe, GitHub, and Linear dashboard feeds remain unavailable until their dedicated restricted credentials are configured.

## Local development

1. Install Node.js 22 or later and run `npm ci`.
2. Copy `.env.example` to `.env.local` only when developing the private owner workspace or server-side fulfillment.
3. Never commit `.env.local`, API keys, Stripe secrets, or Supabase service-role keys.
4. Run `npm run dev`.

The free self-check can be used without Supabase credentials. Payment verification and secure delivery require the server-side Stripe and Supabase configuration described in `kit/README.md`.

## Workflow Brief Kit payment and delivery

- The current public offer is a **one-time USD 47** purchase.
- The existing Stripe Payment Links are in `lib/payment-links.ts`; do not replace them or create new live payment links without explicit approval.
- `app/api/billing/product-webhook/route.ts` accepts only the expected confirmed $47 paid session and writes an idempotent order record.
- `app/api/delivery/workflow-brief-kit/route.ts` verifies the Checkout Session and line item with Stripe before returning the download.
- Do not count checkout starts, redirects, screenshots, or unpaid sessions as revenue.
- Never test a live payment. Use the isolated Stripe sandbox configuration for purchase-flow tests.

### Public delivery blocker

The Vercel project currently applies SSO protection to Vercel-hosted aliases, and no custom domain is attached to that project. The active Stripe Payment Links redirect buyers to a Vercel delivery URL after checkout. Until a public custom domain is mapped to the correct project or an alternate public delivery route is approved and verified, **do not claim that external buyers can complete the full purchase-to-download journey**. Do not disable project SSO or change DNS as an unapproved workaround.

## Commands

```bash
npm run dev       # Start local development
npm run typecheck # Check TypeScript
npm run lint      # Run ESLint
npm test          # Run automated tests
npm run build     # Create a production build
```

## Safety and commercial integrity

- No live test charges, subscriptions, purchases, or paid infrastructure without explicit approval.
- No customer outreach, calls, or meetings are included in the current public kit.
- Do not invent testimonials, customer results, conversion rates, revenue gains, or delivery completion.
- The kit is a planning workbook, not legal, tax, financial, security, privacy, HR, or regulatory advice.
