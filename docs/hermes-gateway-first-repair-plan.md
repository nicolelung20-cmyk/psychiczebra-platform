# Hermes gateway-first repair — review notes

## Scope and safety

This branch is a review-only preparation. It does not change Supabase, Vercel, Railway, production configuration, or deployment state. No live financial or external actions are enabled.

## Intended request path

1. The signed-in Hermes UI submits a command to the existing `hermes-gateway` Edge Function.
2. The gateway persists an `agent_jobs` row and returns its job identifier; enqueueing is not completion.
3. The existing `agent-worker` claims queued work and persists a terminal result.
4. The UI reads the owner-scoped job through the existing `/api/command` endpoint and reports success only after the ledger says `succeeded`; it reports failure only after `failed`.
5. Approval-required actions remain approval-gated. The UI must never infer completion from an HTTP 200 or an accepted/queued response.

## Confirmed source observations on the base branch

- `app/hermes/page.tsx` currently sends `{ command: "run", input: commandText }` to `hermes-gateway`, expects `job_id`, then polls `GET /api/command`.
- `app/api/command/route.ts` implements an owner-authenticated read endpoint for job snapshots and a separate POST route that directly creates jobs through the service-role client. Its POST path is disabled on Vercel Preview; its GET path allows owner-scoped Preview reads.
- `docs/verified-system-map.md` describes the gateway-first path above and identifies the intended Supabase project as `Elevat` (`mlrrexbqdeogcdbtamxa`).
- The Edge Function source files are not present in this repository tree, so the exact gateway request/response contract and worker implementation cannot be verified from this checkout.

## Required implementation before changing the Hermes UI

- Obtain the actual deployed `hermes-gateway` source and verify its accepted request fields, response shape, authentication behavior, and idempotency behavior.
- Verify the deployed `agent-worker` claims and terminal status vocabulary against the UI's polling logic.
- Verify that the existing `/api/command` snapshot includes the complete job result and is owner-scoped as documented.
- Add contract tests for accepted, queued, succeeded, failed, and timed-out jobs. A timeout must be displayed as pending/unknown, never as success.
- Keep the direct Next.js job-creation POST route separate unless a reviewed architectural decision explicitly removes it.

## Database migration status

No migration is included in this review branch. The connected Supabase account currently exposes projects `EAI` and `supabase-pink-bucket`; neither matches the documented production project ref `mlrrexbqdeogcdbtamxa`. The earlier inspection of `EAI` therefore cannot establish the production schema. Creating tables or policies without the correct project's live schema, migration history, and deployed function references could duplicate or conflict with the existing job ledger.

Once access to the documented project is available, inspect its schema and migration history first. Only then prepare a minimal additive migration, with RLS and grants matching the verified service-role/user access model. Do not apply it as part of this review.

## Acceptance checks

- Authenticated owner can enqueue a non-financial test command through the gateway.
- The gateway returns a stable job ID and the job appears in the shared ledger.
- The worker claims the job and persists a terminal status/output.
- The signed-in owner can read only their own jobs.
- The UI distinguishes queued/running, succeeded, failed, and timed out.
- Unauthenticated and non-owner requests are rejected.
- Approval-gated actions remain blocked pending approval.
- No paid model route or external financial action is invoked during tests.
