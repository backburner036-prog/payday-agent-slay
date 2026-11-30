# SLAY HACKS 2026 — Submission draft (copy-paste ke Devpost)

**Status: DRAFT — belum di-submit. Video masih [TODO — rekam + upload oleh IDR].**
**Repo:** https://github.com/backburner036-prog/payday-agent-slay
**Demo live:** https://backburner036-prog.github.io/payday-agent-slay/ (statis, tanpa login, tanpa key)
**Deadline: 8 Des 2026 05:00 WIB** (7 Des 22:00 UTC).

## Title

Payday Agent + AI

## Tagline

An autonomous agent that splits payday 50/30/20, swaps each slice on Uniswap — and explains itself in plain language.

## Description (paste ke form Devpost)

> Every payday, the same manual chore: split your salary, open an exchange, swap each part by hand — and hope you don't fat-finger a zero.
>
> Payday Agent does it for you. The moment payday lands, it splits it 50/30/20 (needs / savings / fun) and swaps each slice to its target asset via Uniswap V3 on Sepolia — needs to USDC, savings to DAI, fun stays as WETH — with hard guardrails so it can never drain a wallet: a per-transaction cap (0.5 WETH), max slippage 0.5% enforced on-chain, a token allowlist (WETH/USDC/DAI only), and dry-run by default.
>
> The new AI layer is the point of this submission: the agent now explains itself. A free Gemini model (`gemini-3.5-flash-lite`) reads the payday report and writes a plain-language explanation — why this split, what the risks are, what happens if payday is bigger or smaller — and a validator checks every number in that explanation against the on-chain report before it is published. The what-if table is computed from the real split math, not guessed by the model. The explanation is generated once and shipped as a static file, so the demo needs no API key and nothing leaks.
>
> Proof, not promises: real Sepolia swaps on 30 Nov 2026 (faucet 0.05 ETH → wrap 0.04 WETH → swap to 607.07 USDC and 4,594.59 DAI, receipts in `docs/sepola-swap-20261130.json`), 19/19 tests passing, typecheck clean.
>
> Honest notes: Sepolia pool prices are testnet prices, not market prices. This project is a fork of our Payday Agent built for ETHGlobal Agentic Markets — the split agent, dashboard, and Sepolia proof are reused, and the AI explainer layer, dashboard panel, and this submission are new for SLAY HACKS.

## AI Implementation (paste ke bagian AI di form)

- Model: Gemini `gemini-3.5-flash-lite` (free tier), via the `gemini-api` CLI. Prompt + model + generation history recorded verbatim in `docs/AI-EXPLANATION.md`.
- Module: `agent/ai-explain.ts` (facts from report JSON, prompt builder, parser, anti-hallucination validator) + `scripts/generate-explanation.ts` (`npm run explain`).
- The validator rejected the first generation (missing 3 key numbers) and only the corrected generation was published — see `docs/AI-EXPLANATION.md`.
- The dashboard renders the generated static file `web/public/ai-explanation.json`; no live API key is in the browser or repo. What-if numbers are computed by `splitAmount()`, not by the LLM.
- Fallback tested but not used: Runcrate DeepSeek V4.1 Flash (free, cost 0) — its helper caps `max_tokens` at 200, too small for a full explanation.

## Built With

TypeScript, ethers, Uniswap V3 SDK (QuoterV2, SwapRouter02), Vite + React, Vitest, Gemini API (free)

## Links (isi di form)

- Demo: https://backburner036-prog.github.io/payday-agent-slay/
- Repo: https://github.com/backburner036-prog/payday-agent-slay
- Screenshots: `docs/screenshots-slay/dashboard-full-desktop.png`, `docs/screenshots-slay/dashboard-ai-panel.png`, `docs/screenshots-slay/dashboard-full-mobile.png`
- Video (2–4 mnt, narasi manusia): [TODO — IDR rekam + upload ke YouTube, naskah di `docs/demo-script-slay.md`]

## Checklist submit

- [x] Repo publik, README SLAY, demo live (200), screenshot 3
- [x] Tes 19/19 + typecheck bersih (verifikasi parent 30 Nov 10:47 WIB)
- [ ] Video 2–4 mnt (IDR)
- [ ] Join hackathon di Devpost (IDR / BOT — belum diputuskan)
- [ ] Submit form Devpost (pakai draf di atas)
