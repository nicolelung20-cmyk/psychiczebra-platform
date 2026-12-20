# Codex + GitHub + Vercel + Supabase architecture

## Control flow

1. **Codex** is the primary implementation agent.
2. **GitHub** is the source of truth; changes land on a feature branch and are reviewed through a pull request.
3. **GitHub Actions** is the merge/deployment gate: install, typecheck, lint, test, build, and verify the Vercel/Supabase contract.
4. **Vercel** is the intended Next.js deployment target. `vercel.json` defines the build contract.
5. **Supabase** is the backend authority for Postgres/Auth/Storage. Production schema changes should be represented as migrations and deployed through the repository CI/CD path.
6. **External model review (Empire)** is an optional review layer only; no Empire connector is currently exposed, so no unverified external model is treated as an active deployment gate.

## Environments

- Pull requests: GitHub verification gate; Vercel Preview and Supabase preview/branching can be connected in the provider dashboards.
- Main: GitHub verification gate followed by the connected Vercel/Supabase production integrations.
- Secrets: never commit `.env.local`, Supabase secret/service-role keys, Stripe secrets, or model API keys.

## Current backend targets

- Supabase project `Elevat`: `mlrrexbqdeogcdbtamxa`
- Supabase project `my project`: `kqidlsjjsocnnqfftynj`

The active Elevat project currently has production migrations including funnel events and paper-trading/token schemas. The repository should be migrated toward checked-in Supabase migrations before automated production schema deployment is enabled.

## Safety gate

No production database migration or deployment is performed by this branch automatically. A pull request must pass the verification job first; production integration settings remain the final deployment authority.


## Bounded execution and concurrency

- `src/agent-execution.js` provides a shared Node execution primitive for
  independent tasks, with a default four-worker limit and a hard maximum of
  eight.
- `createExecutionQueue` bounds concurrent support-draft jobs in the existing
  server instead of starting an unbounded `queueMicrotask` for every request.
  Queue depth and active worker count are exposed in the authenticated
  `/v1/usage` response.
- `executeIndependent` runs independent batches concurrently and preserves
  input-order results. One failed task does not cancel siblings.
- Retries are disabled by default. They require explicit `retrySafe: true`,
  allow at most three attempts, and only retry known timeout/connection errors.
  Do not mark external writes as retry-safe without a verified idempotency
  contract.
- The Python Vesper control plane follows the same default concurrency and
  retry-safety policy. Both implementations keep exception messages out of
  result records.

The queue is an in-process concurrency limiter, not a durable distributed
worker. The existing Supabase `agent_jobs`/worker path remains the intended
durable cross-instance job system; do not mistake this queue for proof that
Supabase dispatch is healthy.
