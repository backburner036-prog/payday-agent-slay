# Demo script — Payday Agent + AI, SLAY HACKS 2026 (2–4 min, human narration, ≥720p)

Rules (SLAY HACKS / Devpost standard): 2–4 minutes, at least 720p, **human voiceover —
no TTS / AI voice**, no sped-up footage, no phone recording. Capture the screen at 1080p,
one take if possible. This script is ~3 minutes spoken. Live demo:
https://backburner036-prog.github.io/payday-agent-slay/

## Shots

### 0:00–0:20 — The problem (README on screen)
> "Every payday, the same manual chore: split your salary, open an exchange,
> swap each part by hand — and hope you don't fat-finger a zero. Payday Agent
> does it for you: the moment payday lands, it splits it fifty-thirty-twenty
> and swaps each slice on Uniswap — with guardrails so it can never drain
> your wallet. And now it explains itself, in plain language."

Show: README header + the split diagram + the live demo link.

### 0:20–1:00 — Live quote on Sepolia (terminal)
Run: `npm run quote -- --amount 0.1`
> "No API key, no funds, no account. The agent asks Uniswap's Quoter on
> Sepolia directly. Fifty percent — needs — becomes thirty-seven thirty-one
> USDC. Thirty percent — savings — becomes forty-six sixty-three DAI.
> Twenty percent stays as WETH. Every quote is a free on-chain read."

> Numbers above are the live 29 Nov 2026 quote (0.05 WETH → 3,731.60 USDC,
> fee 0.05%). Testnet pool prices drift daily — re-run `npm run quote`
> right before recording and read the numbers off the screen, do not trust
> this script's figures.

Show the real output. Point at the fee tiers (best of 500 / 3000 / 10000).

### 1:00–1:30 — Guardrails (policy.ts on screen, then dry-run)
Run: `npm run payday -- --amount 0.1`
> "Before anything moves, the policy checks run: a per-transaction cap, a
> half-percent max slippage enforced on-chain, and an allowlist — only WETH,
> USDC and DAI. Default mode is dry-run: the agent builds the swap calldata
> and sends nothing."

Show the JSON report: `"dryRun": true`, policy `"ok": true`, calldata present.

### 1:30–2:05 — Real swaps on Sepolia (terminal + Sepolia Etherscan)
> "And it does execute — for real, on Sepolia. On 30 November, the agent took
> a 0.02 WETH payday, swapped 0.01 WETH for 607 USDC and 0.006 WETH for 4,594
> DAI, and held the rest as WETH. Both transactions are on Sepolia Etherscan."

Show: `docs/sepola-swap-20261130.json` + the two tx hashes on Etherscan.
Say explicitly: Sepolia prices are testnet prices, not market prices.

### 2:05–2:45 — The AI layer (dashboard, live demo in browser)
> "Here's what's new: the agent explains itself. A free Gemini model read the
> verified run and wrote this — in Indonesian and English — why fifty-thirty-
> twenty, what the risks are, and answers to the questions judges ask. Every
> number here is checked against the on-chain reports by automated tests: if
> the AI invents a number, the test fails and the explanation never ships.
> The what-if table isn't AI at all — it's the same split math, computed."

Show: dashboard section 3 (AI panel) — summary, why, risks, what-if, Q&A.
Point at the testnet-price warning in the risks.

### 2:45–3:00 — Dashboard + close (browser, live demo)
> "The dashboard shows the same run: edit the plan, preview the split, see
> the quotes and the policy verdicts — and ask the AI to explain it. Payday
> Agent — split it, swap it, explain it, and never let the agent touch more
> than you allow."

End card: repo URL `github.com/backburner036-prog/payday-agent-slay` +
demo URL + "SLAY HACKS 2026".

## Capture checklist
- [ ] 1080p screen capture, system audio off, mic on
- [ ] Terminal font ≥ 14pt, dark theme, no notifications
- [ ] Run `npm run quote` once before recording (warm RPC, stable numbers)
- [ ] Open the live demo (GitHub Pages) for the AI-panel shots — no localhost
- [ ] Keep the take under 4:00; cut only dead air, never speed up
- [ ] Subtitle file from this script (optional but helps judges)
- [ ] Human step: record + upload to YouTube (BOT does not record or upload)
