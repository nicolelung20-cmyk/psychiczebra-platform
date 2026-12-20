# Elevat AI Real Estate Agent OS — Product Design

**Status:** Proposed for review  
**Date:** 2026-12-20  
**Product direction:** Real estate first; software subscriptions and self-service products  
**Operating constraint:** Reuse the existing stack and infrastructure. $0 incremental spend unless the owner explicitly approves it.

## 1. Product vision

Elevat AI is a self-service software platform for real estate professionals. It helps an individual agent create a professional web presence, market listings, capture and organize leads, and manage repeatable growth workflows without requiring agency calls or ongoing manual service.

The product should begin as a focused agent workspace and evolve toward a broader Agent OS. It is not initially a full MLS, transaction-management, brokerage-compliance, or property-management system.

## 2. Target customer and initial scope

**Primary customer:** independent residential real estate agents and small agent teams.

**Initial use cases:**
- Publish a simple agent website and property-specific landing pages.
- Create listing descriptions, social captions, email copy, open-house promotions, and follow-up drafts.
- Capture buyer/seller inquiries through forms.
- View, organize, and manually update leads in a lightweight CRM.
- Track basic website and lead activity where existing infrastructure supports it.

**Explicitly out of scope for the first release:**
- MLS/IDX feeds or claims of live listing synchronization.
- Automated sending of email/SMS or social posts.
- AI-generated property valuations, legal/tax advice, or guaranteed lead/conversion outcomes.
- Brokerage-wide administration, transaction management, payments to agents, or third-party paid integrations.
- Any feature that requires a paid API, domain, hosting tier, subscription, or usage credit without separate approval.

## 3. Customer journey

1. Visitor reviews the product and plan limits.
2. Agent creates an account and a private workspace.
3. Agent enters business profile and brand details.
4. Agent selects a website template and adds property content manually.
5. Agent generates and edits marketing drafts.
6. Agent publishes or exports content only through a clearly disclosed, verified capability.
7. Leads submitted through the agent's forms appear in that agent's workspace.
8. Agent can review plan limits and upgrade through a verified subscription checkout when billing is configured and approved.

The first usable release must be valuable without requiring a paid AI provider: manual editing, template-based content, and core lead management should remain available if AI generation is not configured.

## 4. Product modules

### 4.1 Agent workspace
- Profile, business name, contact details, service areas, brand colors/logo.
- Workspace-scoped data and clear account ownership.
- Basic activity view and onboarding checklist.

### 4.2 Website Studio
- Start with a small set of responsive, accessible agent templates.
- Editable hero, biography, contact details, service areas, testimonials supplied by the customer, and featured properties.
- Property landing pages with images and customer-entered facts.
- Contact/lead form with validation, spam controls, and consent language.
- Preview before publication.
- No claim of custom-domain support until DNS, routing, and deployment are verified.

### 4.3 AI Marketing Studio
- Listing description and headline drafts.
- Social post and short-form campaign drafts.
- Open-house promotion and buyer/seller email drafts.
- Reusable brand voice and prompt templates.
- Human review/edit required before external publication or sending.
- Do not invent property facts, amenities, school details, market statistics, or performance claims. Clearly flag missing inputs.

### 4.4 Lead CRM
- Lead name and contact details, source, inquiry, associated property, status, notes, and timestamps.
- Manual status changes and search/filter.
- Lead form submissions assigned to the correct workspace.
- No automated outreach in the initial release.

### 4.5 Self-service products
- Free tier with useful but bounded functionality.
- Subscription tiers can unlock capacity and workflow features.
- Downloadable marketing kits and templates can be sold as one-time products.
- Pricing is a hypothesis to validate, not an established market price:
  - Free: $0
  - Agent Pro: proposed $29/month
  - Agent Growth: proposed $79/month
  - Team: proposed $199/month
- Do not activate or alter live prices, products, checkout links, or subscriptions without explicit approval.

## 5. Technical architecture and reuse

Reuse the existing repository and deployed infrastructure; do not create a replacement project.

- **Next.js / React:** application and customer-facing pages.
- **Supabase:** authentication, Postgres data, and server-side authorization.
- **Stripe:** existing integration may be reused for subscriptions and digital products after implementation and webhook review.
- **Vercel:** existing deployment, subject to current SSO/domain limitations.
- **Existing local AI:** use only if a safe, supported generation interface already exists; otherwise ship deterministic templates/manual workflows first.
- **Existing owner command center:** keep separate from customer workspaces. Do not expose owner-only routes or credentials to customers.

No secrets may be printed, copied into client bundles, or committed. Do not add dependencies or paid services unless necessary and explicitly approved.

## 6. Data isolation and security

- Every customer-owned record must be scoped to an authenticated workspace/user.
- Enforce authorization server-side and with Supabase Row Level Security; never rely only on UI filtering.
- Verify ownership for every read, write, update, delete, export, and lead-form submission.
- Public lead forms must accept only the minimum fields required, validate input, rate-limit or otherwise mitigate abuse using existing capabilities, and never expose service-role credentials.
- Store only necessary customer and lead data. Provide clear privacy and consent language.
- Do not expose owner dashboards, internal metrics, or another customer's data.
- Billing entitlements must be verified server-side; never trust a client-supplied plan name.

## 7. Billing and plan enforcement

- Inspect existing Stripe products, payment links, webhook handling, and fulfillment before changing anything.
- Prefer Stripe Checkout and the existing webhook pattern if it is sound.
- Verify webhook signatures, event idempotency, customer/workspace mapping, subscription state, cancellation, and plan changes.
- Enforce feature limits on the server.
- If billing configuration is incomplete, keep paid checkout disabled and show a transparent “not yet available” state rather than a broken or misleading purchase flow.
- No live test charge or live payment configuration change without explicit approval.

## 8. Zero-spend and operational guardrails

- Incremental spend budget: $0 by default.
- Reuse current Supabase, Vercel, Stripe, repository, and local infrastructure within their existing free/current allowances.
- Do not create or purchase domains, upgrade hosting/database plans, buy API credits, add subscriptions, or enable paid AI usage without explicit approval.
- No external customer outreach, marketing publication, or email/SMS sending without explicit approval.
- Do not disable SSO, change DNS, expose private endpoints, or weaken authentication as a shortcut.
- Report any blocker that cannot be resolved within existing access and free allowances.

## 9. Phased release

### Phase 0 — Foundation audit
- Re-read current code and docs; map auth, schema, RLS, routes, deployment, and billing.
- Identify existing reusable components and blockers.
- Verify no changes are needed to existing live checkout links.
- Produce a concise gap list before implementation.

### Phase 1 — Secure agent workspace and lead CRM
- Workspace onboarding and profile.
- Data model and RLS.
- Lead capture and CRM list/detail/status workflow.
- Tests proving cross-workspace isolation.

### Phase 2 — Website Studio
- Responsive templates and editor.
- Property records and landing pages.
- Preview and publication path only where current hosting/domain configuration supports it.

### Phase 3 — AI Marketing Studio
- Draft generation through an existing approved/free/local provider if available.
- Deterministic template fallback.
- Edit/review/export workflow; no automatic external sending.

### Phase 4 — Self-service subscriptions and product catalog
- Entitlement model and server-side plan enforcement.
- Stripe subscription lifecycle and webhooks.
- Checkout only after configuration, access, and test coverage are verified and live actions are approved.

### Phase 5 — Expansion
- Small teams/brokerages, additional real-estate workflows, and later construction templates only after the agent product is stable.

## 10. Acceptance criteria for the first usable release

- A new agent can create an account and workspace using existing auth.
- An agent can create/edit a profile and at least one website draft.
- An agent can create/edit listing marketing drafts without fabricated facts.
- A visitor can submit a lead form and the lead appears only in the correct workspace.
- Agents cannot read or modify another workspace's records; automated tests cover this.
- No owner-only information or credentials are exposed to customers.
- Core non-AI workflows work without paid APIs.
- No live checkout, paid service, external campaign, or public DNS/SSO change is performed without explicit approval.
- Typecheck, lint, tests, and production build pass before any release claim.
- Any unavailable publication, billing, or AI capability is clearly labeled and not represented as working.

## 11. Decisions and open implementation questions

The product direction and business model are selected. During Phase 0, inspect the actual repository and resolve technical questions from evidence rather than guessing:
- Existing workspace/auth schema and whether it supports multi-tenant ownership.
- Current RLS coverage and any service-role usage.
- Whether a safe local/free AI endpoint is already available to the deployed app.
- Whether the existing deployment can publish customer sites without a new domain or paid hosting.
- Whether Stripe's current configuration supports subscriptions without altering existing $47 product links.

## 12. Review gate

This document defines the proposed product design, not a claim that the software has been implemented. After owner review of this written specification, prepare a concrete implementation plan. Implementation and deployment remain subject to the zero-spend and approval guardrails above.


## 13. Legal Attorney Agent — dual-workspace module

The Legal Attorney Agent is included in both the private Elevated Associates LLC operator workspace and the customer-facing Elevat AI product. These are separate deployments/tenancy contexts or strictly isolated workspace modes; they must never share document access, conversation history, retrieval indexes, embeddings, or authorization scope.

### 13.1 Internal company workspace

For the owner and explicitly authorized company users:
- Organize and summarize company contracts, vendor agreements, operating documents, policies, and real-estate-related documents.
- Extract parties, dates, renewal/termination terms, payment obligations, notice requirements, indemnities, liability caps, confidentiality, IP ownership, dispute provisions, and unusual or missing clauses.
- Produce issue lists, negotiation questions, draft revisions, compliance checklists, and deadline reminders.
- Maintain source-linked findings so every material conclusion can be traced to the underlying document or cited legal source.
- Keep a matter/document register with status, responsible person, key dates, and audit history.

### 13.2 Customer-facing legal assistant

For authenticated customer workspaces:
- Explain uploaded contracts and identify clauses that merit attorney review.
- Generate document intake summaries, transaction checklists, questions for counsel, and draft language for customer review.
- Support real-estate workflows such as lease and purchase agreement explanations, disclosure checklists, contingency/notice-date extraction, and jurisdiction-aware issue spotting.
- Research statutes, regulations, and cases only from verifiable sources; show jurisdiction, source links/citations, effective dates where available, and uncertainty.
- Never represent a generated template as a lawyer-reviewed or jurisdiction-compliant legal instrument.

### 13.3 Safety, professional boundaries, and escalation

- The agent is a legal-information and document-assistance tool, not a law firm, attorney, or substitute for advice from a lawyer licensed in the relevant jurisdiction.
- Do not claim attorney-client privilege or create an attorney-client relationship.
- Prominently identify high-impact issues and recommend review by qualified local counsel, especially before signing, waiving rights, serving notices, missing a deadline, filing, or taking action that affects property or legal rights.
- Extract dates as candidate deadlines, show the source text and assumptions, and require human verification; do not silently calculate or guarantee legal deadlines.
- Do not autonomously sign, file, serve, send, negotiate, contact counterparties, or submit legal documents. Require explicit owner/customer approval for any external action, and keep those actions disabled unless a separately approved workflow exists.
- Refuse to invent citations, legal authorities, facts, or jurisdictional rules. If source verification is unavailable, say so.
- Provide emergency/urgent escalation language for imminent deadlines, eviction, foreclosure, court dates, threats to safety, or other time-critical legal matters.

### 13.4 Confidentiality and tenant isolation

- Internal LLC documents and matter records are owner-private and inaccessible to customer tenants, support users, and other agents by default.
- Customer legal documents, prompts, outputs, extracted metadata, and search indexes are scoped to that customer's authenticated workspace and cannot be used to answer another customer's query.
- Enforce isolation in server-side authorization, database policies, object storage, retrieval, logs, caches, and exports—not merely in the interface.
- Minimize retention and collection; disclose storage and processing practices before upload. Do not use customer legal documents to train shared models.
- Encrypt data in transit and at rest using existing platform capabilities; do not introduce paid services or new external processors without explicit approval.
- Log access and material actions without placing full sensitive document contents in general application logs.
- Do not expose internal company legal matters, customer documents, secrets, or privileged-looking material through analytics or support tooling.

### 13.5 Delivery and release gates

- Treat the Legal Attorney Agent as a separately permissioned module with its own data-access tests and feature entitlements.
- Phase 0 must map existing auth, tenant boundaries, storage, RLS, logging, and retrieval before implementation.
- First release should be read-only document analysis, source-linked issue spotting, checklists, and draft preparation; external legal actions are out of scope.
- Add tests proving internal LLC records are inaccessible to customer accounts and that one customer cannot retrieve another customer's legal records or derived content.
- Do not launch customer-facing legal functionality until privacy disclosures, jurisdiction handling, source citation behavior, retention controls, and escalation UX are reviewed.
- No legal services are promised, and no attorney-client relationship is formed by using the product.
