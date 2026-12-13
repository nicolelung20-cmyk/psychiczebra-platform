# ELEVAT Asset Evidence Registry

A minimal EVM smart contract for anchoring evidence hashes for personally owned real-world assets.

## What it does
- The deploying wallet becomes the sole registry owner.
- The owner can register one evidence digest and one metadata digest per opaque asset ID.
- The owner can revoke a record; revocation is an additional permanent event, not deletion.
- Anyone can verify the stored hashes and events.

## What it does not do
- It does not mint a transferable token, transfer property, establish legal title, prove that submitted evidence is true, or replace a deed, bill of sale, lien search, insurance record, or professional legal review.
- It does not create income or guarantee that an asset can be financed, sold, or tokenized.
- It has no payment, withdrawal, bridge, upgrade, arbitrary-call, or third-party admin function.

## Privacy
Never put names, street addresses, account numbers, deed contents, invoices, identity documents, or other personal information on-chain. Hash locally prepared evidence files and keep originals encrypted and off-chain. A hash is a tamper-evident fingerprint, not confidentiality.

## Deployment policy
This source is prepared for review only. No network deployment, wallet connection, signing, gas purchase, minting, funding, or transaction has been performed or authorized. Neon EVM is not selected because its development/support was reported ended October 1, 2026. A future deployment target must be independently verified and approved; Base Sepolia is a possible test environment, not a production recommendation.

## Pre-deployment checks
1. Compile with a pinned Solidity 0.8.24 compiler.
2. Run unit tests for owner-only access, duplicate IDs, zero values, retrieval, and revocation.
3. Obtain independent contract review.
4. Verify the intended chain, RPC, explorer, and current testnet faucet from official sources.
5. Test only with valueless testnet funds.
6. Review privacy and legal implications before any production record is anchored.
