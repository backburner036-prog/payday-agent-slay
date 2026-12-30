# Payday Agent + AI — SLAY HACKS 2026

[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

**Docs:** [FAQ](FAQ.md) · [AGENTS.md](AGENTS.md) · [CHANGELOG](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

**One line:** an autonomous agent that, the moment payday lands, splits it **50/30/20** and swaps each slice to its target asset via **Uniswap V3 on Sepolia** — with hard guardrails so it can never drain a wallet — and an **AI layer that explains every run in plain language**.

Built for [SLAY HACKS 2026](https://slayy-hacks.devpost.com/) (Devpost, 7 Nov–7 Dec 2026). Submit deadline: **8 Dec 2026 05:00 WIB** (7 Dec 22:00 UTC).

**Live demo:** https://backburner036-prog.github.io/payday-agent-slay/ — static dashboard, no login, no key. (Deployed from `web/dist` via GitHub Pages; see [Demo](#demo).)

## What it does

```
payday (0.1 WETH) ──► split 50/30/20 ──► quote each slice on-chain
   needs    50%  ──► swap WETH → USDC   (QuoterV2 best fee tier)
   savings  30%  ──► swap WETH → DAI    (QuoterV2 best fee tier)
   fun      20%  ──► hold WETH          (no swap)
                    ──► policy check ──► dry-run report, or --execute → SwapRouter02
                    ──► AI explains the run (ID + EN, numbers verified)
```

- **Real execution, not a price dashboard.** Quotes come from Uniswap V3 `QuoterV2` on Sepolia (a free `eth_call`, no API key, no funds), and swaps go through `SwapRouter02.exactInputSingle` with an on-chain `amountOutMinimum`. Verified end-to-end on an Anvil Sepolia fork: two real V3 swaps, receipts on the fork (see [Proof](#proof)).
- **Guardrails (the point of the project).** Per-tx cap (default 0.5 WETH), max slippage 0.5% enforced on-chain via `amountOutMinimum`, token allowlist (WETH/USDC/DAI only), and **dry-run by default** — execution needs `PAYDAY_DRY_RUN=0` + `--execute` + `PRIVATE_KEY`, all three.
- **Dashboard.** Vite + React static app: edit the plan, preview the split, see quotes, policy verdicts and the execution log.
- **NEW — AI explainer.** A free Gemini model (`gemini-3.5-flash-lite`) explains one verified run in Indonesian + English: what happened, why 50/30/20, the risks, and 3 preset judge Q&A. Every number in the explanation is checked against the on-chain reports by `test/ai-explain.test.ts` — the validator caught a real miss on the first generation run and refused to write the file. Full record: [`docs/AI-EXPLANATION.md`](docs/AI-EXPLANATION.md). The dashboard makes no live AI call and holds no API key.

## AI implementation — where to look

| Piece | File | Notes |
|---|---|---|
| Facts, prompt, parser, validator | `agent/ai-explain.ts` | `buildFacts()`, `buildAiExplainPrompt()`, `validateExplanation()` |
| One-shot generator (calls Gemini, validates, writes JSON) | `scripts/generate-explanation.ts` | `npm run explain` |
| Generated explanation (static, committed) | `web/public/ai-explanation.json` | Rendered by the dashboard, section 3 |
| Dashboard AI panel | `web/src/App.tsx` | Section 3: summary, why, risks, guardrails, what-if, Q&A |
| Anti-hallucination tests (7, no network) | `test/ai-explain.test.ts` | Numbers exact, no invented hash, amounts verbatim, testnet warning present |
| Model + prompt + generation history | `docs/AI-EXPLANATION.md` | Prompt verbatim, fallback model tested |

## Uniswap integration — where to look

| Piece | File | Notes |
|---|---|---|
| Verified Sepolia addresses (Factory, QuoterV2, SwapRouter02, WETH/USDC/DAI) | `agent/addresses.ts` | Header documents every source + on-chain verification |
| On-chain quote via QuoterV2 (`quoteExactInputSingle`, best of fee tiers 500/3000/10000) | `agent/quote.ts` | `quoteBestFee()`, `quoteSingleTier()` |
| Swap execution via SwapRouter02 (`exactInputSingle`, `amountOutMinimum`) | `agent/executor.ts` | `executeSwap()`, `buildSwapCalldata()` |
| Optional Uniswap API client (only when `UNISWAP_API_KEY` is set) | `agent/uniswap-api.ts` | `apiQuote()` — never on the critical path |
| Orchestration: split → quote → policy → execute/report | `agent/payday.ts` | `runPayday()` |
| Split math (50/30/20, dust to last bucket) | `agent/plan.ts` | `splitAmount()` |
| Guardrails | `agent/policy.ts` | `checkSlice()`, `amountOutMinimum()` |

**Verified addresses (Sepolia, chainId 11155111)** — sources in `agent/addresses.ts`:
- QuoterV2 `0xEd1f6473345F45b75F8179591dd5bA1888cf2FB3`, SwapRouter02 `0x3bFA4769FB09eefC5a80d6E87c3B9C650f7Ae48E`, V3 Factory `0x0227628f3F023bb0B980b67D528571c95c6DaC1c` — Uniswap official deployments feed (`developers.uniswap.org/deployments.json`, generated 2026-11-09).
- WETH `0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14`, USDC `0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238`, DAI `0x68194a729C2450ad26072b3D33ADaCbcef39D574` — verified on-chain via `symbol()`/`name()`/`decimals()` + `Factory.getPool()` non-zero for fee tiers 500/3000/10000 (27 Nov 2026). No address in this repo is a guess.

## Quickstart

```bash
npm install
npm test                    # 19 tests (no network; 1 integration test skipped without RUN_INTEGRATION=1)
npm run quote -- --amount 0.1
npm run payday -- --amount 0.1 --out web/public/report.json   # dry-run (default)
npm run explain             # AI explains the run -> web/public/ai-explanation.json (free Gemini model)
npm run test:integration    # real V3 swaps on an Anvil Sepolia fork (~2 min, needs anvil)
cd web && npm install && npm run build && npm run preview   # dashboard at localhost:4173
```

**Real Sepolia execution (testnet only)** — needs Sepolia ETH for gas + WETH; the agent never touches mainnet or real funds:
```bash
PAYDAY_DRY_RUN=0 PRIVATE_KEY=0x... npm run payday -- --amount 0.1 --execute
```

## Demo

- **Live demo (GitHub Pages):** https://backburner036-prog.github.io/payday-agent-slay/
- **Screenshots:** [`docs/screenshots-slay/dashboard-full-desktop.png`](docs/screenshots-slay/dashboard-full-desktop.png) (full page, desktop), [`docs/screenshots-slay/dashboard-ai-panel.png`](docs/screenshots-slay/dashboard-ai-panel.png) (AI panel close-up), [`docs/screenshots-slay/dashboard-full-mobile.png`](docs/screenshots-slay/dashboard-full-mobile.png) (mobile). Taken 30 Nov 2026 with a headless browser, 0 console errors.
- **Video demo (2–4 min, human narration):** script in [`docs/demo-script-slay.md`](docs/demo-script-slay.md) — recording + upload is a human step, not yet done.

## Proof

### Live Sepolia quote (29 Nov 2026, QuoterV2, no API key, no funds)

`npm run quote -- --amount 0.1` against `https://ethereum-sepolia-rpc.publicnode.com`:

| Bucket | In | Out | Fee tier | Gas est |
|---|---|---|---|---|
| needs | 0.05 WETH | 3731.596754 USDC | 500 (0.05%) | 218,182 |
| savings | 0.03 WETH | 4663.771906285388535122 DAI | 3000 (0.3%) | 217,740 |
| fun | 0.02 WETH | hold — no swap | — | — |

Full machine-readable report: `web/public/report.json` (29 Nov run; also rendered by the dashboard).

> Honest note: Sepolia pool prices are **testnet prices, not real-market prices** — 0.05 WETH quoting ≈ 3,731 USDC implies ~$75k/ETH. The pools are real and liquid; their prices are just testnet-junk. Nothing here is a real-market price claim.

### Real swaps on Sepolia (30 Nov 2026 — testnet, wallet `0x9D5810E54427f76b156EaF025f5EDD53EFED63f4`)

Faucet claim (Google Cloud Web3, 0.05 Sepolia ETH) → wrap 0.04 ETH → WETH → agent split 50/30/20 of 0.02 WETH, both swaps executed through `SwapRouter02.exactInputSingle`. Full report: [`docs/sepola-swap-20261130.json`](docs/sepola-swap-20261130.json).

| Step | Tx hash | Block | Result |
|---|---|---|---|
| Faucet claim | `0xb3a7d85eccd70a11c7085f2d39e076066301081db94b162a0689ff3db0201577` | 12177511 | +0.05 ETH, status 1 |
| Wrap 0.04 ETH → WETH | `0xcce4f43bb55e94e7ffe2a3b245389c71fd703fed9affa230bddcd01f3d903b79` | 12239967 | status 1 |
| needs: 0.01 WETH → USDC | `0xec2a87cc9d1b18471d6902e94dba2fe9f3403884ab237553dbb4971e53efdcbc` | 12239979 | 607.073002 USDC, fee 1%, status 1 |
| savings: 0.006 WETH → DAI | `0x44fc77bea7351d5228716221796ca72fc747e3b67e8cc4f892c8080a9f6f9cb7` | 12239970 | 4594.593766768896066908 DAI, fee 0.3%, status 1 |
| fun: 0.004 WETH | — | — | held, no swap |
| Final balances | — | — | ETH 0.01, WETH 0.024, USDC 607.073002, DAI 4594.593766768896066908 |

Honest note: the USDC slice first failed to quote ("no Uniswap V3 pool quoted for this pair") — transient, the same quote succeeded minutes later and the slice was executed with the repo's own quote/policy/executor path. Sepolia pool prices are testnet-junk (0.01 WETH → 607 USDC vs 0.006 WETH → 4594 DAI imply different ETH prices per pool); the swaps are real, the prices are not market prices.

### Real swaps on an Anvil Sepolia fork (`npm run test:integration`, re-verified 29 Nov 2026; first run 27 Nov 2026)

Wrap 1 ETH → WETH, run the agent with `--execute` on the fork:

| Bucket | Result |
|---|---|
| needs | tx `0x8ab4c7249bc8421c2031c53df70f17341132fdac814c8b0a38116ca5a9004c0c`, fork block 12237039 |
| savings | tx `0xde57ecc9f886526f5c313a3598c4737c9d514673f05f61519d4207e5465e35ec`, fork block 12237041 |
| Final balances | USDC **3788.970863**, DAI **4663.771906285388535122**, WETH **0.92** (= 1 − 0.05 − 0.03; 0.02 fun held) |

These tx hashes live **only on the local Anvil fork**, not on Sepolia — they prove the swap code path against real Sepolia pool state, not a Sepolia submission. Real Sepolia swaps are now also done (30 Nov 2026, see the section above).

## Design decisions

- **QuoterV2 on-chain is the primary pricing path; the Uniswap API is optional.** The API without a key returns `{"errorCode":"ACCESS_DENIED"}` (verified 27 Nov 2026) — an agent that only works with a key is a demo that only works for the author.
- **Slippage is enforced on-chain, not just checked in JS.** `amountOutMinimum = quote × (1 − 0.5%)` is passed to the router, so the swap reverts if the pool moves past it.
- **The AI explains, it never decides.** Amounts, quotes, policy verdicts and the what-if table are computed by deterministic code; the LLM only turns verified numbers into plain language, and a validator checks its output before it is committed.
- **No custom contracts in v1.** The agent is off-chain + dashboard + tests. A custom Splitter contract is a stretch goal only — it must never block submission.

## Origin & reuse disclosure (honest)

This is **not** a project built from scratch for SLAY HACKS. It is a fork of the
author's own **Payday Agent**, built 27–30 Nov 2026 for ETHGlobal Agentic
Markets (Uniswap track) — same agent core, same Sepolia proofs, full git
history carried over: https://github.com/backburner036-prog/payday-agent.
What is **new for SLAY HACKS** is the AI explanation layer (`agent/ai-explain.ts`,
`scripts/generate-explanation.ts`, the dashboard AI panel, the 7 anti-hallucination
tests, and this README/docs rewrite). The 50/30/20 split arithmetic itself
(basis points summing to 10,000; dust to the last bucket) was adapted earlier
from `payday-splitter` (`src/PaydaySplitter.sol`, a Reactive Network submission
for a different hackathon). Full disclosure in [`AI_USAGE.md`](AI_USAGE.md).

## Repo layout

```
agent/          TypeScript agent core (plan, quote, policy, executor, payday, cli, uniswap-api, addresses, ai-explain)
scripts/        generate-explanation.ts (npm run explain)
web/            Vite + React dashboard (static; public/report.json + public/ai-explanation.json)
test/           vitest: unit (no network) + ai-explain (no network) + integration (Anvil Sepolia fork)
docs/           proofs, AI explanation record, demo scripts, screenshots
README.md  AI_USAGE.md  LICENSE  PLAN.md
```

## Submission checklist (SLAY HACKS 2026)

- [x] Public repo, real commit history (27 Nov 2026 →, forked with history)
- [x] AI layer: model, prompt, validation, dashboard panel
- [x] `npm test` green (19 tests) + `npm run typecheck` clean + `web` build verified
- [x] Dashboard runs locally + deploys statically (GitHub Pages)
- [x] Screenshots (desktop full page, AI panel, mobile)
- [ ] Demo video 2–4 min, ≥720p, human narration — script in `docs/demo-script-slay.md`; screen capture + voice = human step
- [ ] Join hackathon + submit on Devpost — human step (account + eligibility are personal)

**Docs:** [Development guide](docs/DEVELOPMENT.md)

**Docs:** [Troubleshooting](docs/TROUBLESHOOTING.md)
