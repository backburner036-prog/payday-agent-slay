# AI Usage & Attribution — Payday Agent

## AI assistance

This project was built with AI assistance (Muse, Meta's coding agent) from a
written plan (`PLAN.md`, authored by the team's coordinator). The AI wrote the
TypeScript agent, the React dashboard, tests, and these docs, and ran the
verification commands (live Sepolia quotes, Anvil fork integration test).
All external facts in this repo were verified live at build time, not taken
from the model's memory:

- Sepolia RPC liveness and block height (publicnode, 27 Nov 2026)
- Uniswap V3 contract addresses from the official deployments feed
  (`developers.uniswap.org/deployments.json`, generated 2026-11-09)
- Token addresses verified on-chain (`symbol()`/`name()`/`decimals()` +
  `Factory.getPool()` for fee tiers 500/3000/10000)
- Uniswap API key rejection (`ACCESS_DENIED`, 27 Nov 2026)
- Live quotes and fork-execution receipts (numbers in README are measured,
  not estimated)

## Reuse disclosure (prior work)

The **split arithmetic only** — shares in basis points summing to 10,000,
integer-division dust remainder to the last bucket — is adapted from
`payday-splitter` (`src/PaydaySplitter.sol`), the author's own submission to
a different hackathon (Reactive Omni, "Set It and Forget It" track).
That contract splits escrowed ETH to three beneficiary addresses via
Reactive Network callbacks on Unichain Sepolia.

What is new here: everything else. Different chain (Ethereum Sepolia),
different execution (Uniswap V3 swaps via QuoterV2/SwapRouter02 instead of
Reactive callbacks), different architecture (off-chain TypeScript agent +
dashboard instead of a Solidity splitter), and a new repo. The
`payday-splitter` repo itself is untouched and is not submitted here.

## What the human still does

- Applies to ETHGlobal and submits (dashboard + GitHub repo creation).
- Records the demo video narration (human voice required; no TTS/AI voice).
- Fills the Uniswap Developer Feedback Form (links this repo's `FEEDBACK.md`).
- Decides on any real Sepolia funds / faucet use (none used for v1).

---

## SLAY HACKS 2026 layer (this fork — `payday-agent-slay`)

This repo is a fork of the ETHGlobal Payday Agent above, prepared for
SLAY HACKS 2026 (Devpost, deadline 8 Dec 2026 05:00 WIB). The agent core,
proofs and history are unchanged and carried over with full git history;
what is new here is the **AI explanation layer**:

- New module `agent/ai-explain.ts` + generator `scripts/generate-explanation.ts`
  (`npm run explain`): a free Gemini model (`gemini-3.5-flash-lite`, verified
  live 30 Nov 2026) explains one verified run in Indonesian + English.
  Full record: [`docs/AI-EXPLANATION.md`](docs/AI-EXPLANATION.md) — model,
  prompt verbatim, validation, generation history.
- New dashboard panel (section 3 in `web/src/App.tsx`) rendering the static
  `web/public/ai-explanation.json`; 3 preset Q&A; a what-if table computed by
  `splitAmount()`, never by the LLM.
- Anti-hallucination tests in `test/ai-explain.test.ts` (7 tests): the numbers
  block must match the verified reports exactly, no invented hash may appear
  in the prose, the three key amounts must appear verbatim, and a testnet-price
  warning must be present. The validator caught a real miss on the first
  generation run (30 Nov 10:38 WIB) and refused to write the file.
- `FEEDBACK.md` (Uniswap Developer Feedback Form content) was removed from
  this fork — it belongs to the ETHGlobal Uniswap track, not to SLAY HACKS.
- Nothing in this fork claims to be built from scratch: the origin
  (ETHGlobal Payday Agent, and before it the Reactive Omni `payday-splitter`
  split arithmetic) is disclosed in the README.
- No API key, secret or private key is in this repo. The AI explanation is
  generated once, offline, and committed as a static JSON file; the dashboard
  makes no live LLM call.
