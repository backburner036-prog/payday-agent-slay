# AI Explanation Layer — Payday Agent + AI (SLAY HACKS 2026)

## What the AI does

The agent itself is deterministic: split 50/30/20, quote on-chain, check policy,
execute or dry-run. The AI layer explains **one verified run** in plain
Indonesian + English — what happened, why this split, what the risks are —
and answers 3 preset judge questions. It does **not** decide anything: no
amount, no swap, no policy verdict comes from the LLM.

## Model (free, verified live 30 Nov 2026)

- **Primary: `gemini-3.5-flash-lite`** — Google Gemini API, free tier, via the
  `gemini-api` CLI (`~/.local/bin/gemini-api`, key already configured for
  account backburner036). Smoke test 30 Nov 10:36 WIB: "1+1 adalah 2.",
  18 tokens, ~5 s. Generation run 30 Nov 10:39–10:41 WIB: validated, 0 errors.
- **Tested fallback: `deepseek-ai/DeepSeek-V4.1-Flash`** — Runcrate, free,
  cost 0. Smoke test 30 Nov 10:36 WIB: 101 tokens, cost 0, ~6 s. NOT used for
  generation: the Runcrate helper caps `max_tokens` at 200, too small for the
  full explanation. Recorded here as a tested fallback for short text only.
- **Not used: paid models.** Gemini Neon/Carbon/Argon and SambaNova (HTTP 402)
  are paid and were not used. No paid inference was consumed.

## How it runs (no key in the repo, no live call in the browser)

1. `npm run explain` → `scripts/generate-explanation.ts`
2. It reads `web/public/report.json` (29 Nov dry-run quote) and
   `docs/sepola-swap-20261130.json` (30 Nov real Sepolia swaps), builds FACTS
   (`agent/ai-explain.ts: buildFacts`), and sends the prompt below to the model.
3. The model returns JSON only. `validateExplanation()` checks it (see below).
   On ANY failure the script exits non-zero and does NOT overwrite the file.
4. Output: `web/public/ai-explanation.json` (static, committed). The dashboard
   (`web/src/App.tsx`, section 3) renders that file. No API key is in the
   browser, the repo, or any log.

## Prompt (verbatim template — FACTS are the JSON from buildFacts)

> You explain one verified payday run for a hackathon demo. Answer with JSON
> ONLY, no markdown fences, no extra text.
> Use ONLY the numbers, hashes, dates and facts in FACTS below. Do not invent
> any other number, amount, percentage, date, hash, address or fee. Do not
> round amounts — copy the exact strings.
> Write every text in BOTH Indonesian (id) and English (en). Keep each text to
> 1-3 short sentences, plain language, no hype.
> One risk item MUST say clearly, in both languages, that Sepolia pool prices
> are testnet prices, not real-market prices — the USDC and DAI quotes imply
> wildly different ETH prices across pools.
> Return exactly this JSON shape:
> {"summary": {"id": "...", "en": "..."}, "whySplit": {"id": "...", "en": "..."},
> "risks": [{"id": "...", "en": "..."} x3], "qa": [{"q": {"id": "...", "en": "..."},
> "a": {"id": "...", "en": "..."}} x3]}
> summary: what the agent did in the real Sepolia run (0.02 WETH, 30 Nov 2026).
> Describe the real run first; mention the 29 Nov dry-run quote only as the
> earlier rehearsal of the same plan, in a separate sentence. The summary MUST
> contain, verbatim, these three amounts: 3731.596754 USDC (dry-run needs
> quote), 607.073002 USDC (real needs swap), 4594.593766768896066908 DAI (real
> savings swap).
> whySplit: explain the reasoning in 2-3 sentences — needs go to USDC (a
> stablecoin, spendable, shielded from ETH volatility), savings go to DAI (a
> stablecoin in a separate pot), fun stays in WETH (keeps upside, no swap
> cost). Do not claim any return, yield or profit.
> risks: exactly 3 items — (1) Sepolia testnet prices are not market prices,
> (2) slippage / quote moving before execution, (3) smart-contract / pool risk
> of the DEX itself.
> qa: exactly 3 preset questions a judge might ask — (1) why 50/30/20,
> (2) is my money safe if the price crashes mid-swap, (3) why do the USDC and
> DAI numbers look inconsistent with market prices. Answer each using only
> FACTS: for (2) cite the guardrails — per-tx cap 0.5 WETH, max slippage 0.5%
> enforced on-chain via amountOutMinimum (swap reverts), token allowlist
> WETH/USDC/DAI, dry-run default; for (3) cite the testnet-price fact. Use the
> term 'dry-run' in Indonesian text too; do not translate it as 'gladi bersih'.
> FACTS: [the ExplanationFacts JSON]

The full prompt builder is `agent/ai-explain.ts: buildAiExplainPrompt()` — the
text above is that function's output template.

## Anti-hallucination validation (`agent/ai-explain.ts: validateExplanation`)

Checked by `test/ai-explain.test.ts` (7 tests, no network):

1. `numbers` block deep-equals the FACTS built from the committed reports.
2. What-if table equals `splitAmount()` for 0.1 / 0.5 / 1 WETH (computed, never LLM).
3. Every `0x…` hash/address in the prose is in the allowlist (real tx hashes,
   wallet, token/router addresses) — invented hashes fail.
4. The three key quoted amounts (3731.596754, 607.073002,
   4594.593766768896066908) appear verbatim in the prose.
5. A testnet-price warning is present in the prose.
6. Exactly 3 risks, exactly 3 Q&A.

Generation history: first run 30 Nov 10:38 WIB FAILED validation (prose lacked
the three amounts) and the file was correctly NOT written; the prompt was
fixed to require the amounts verbatim, second run 10:39 WIB passed (0 errors).
A third run 10:41 WIB (stronger QA prompt) also passed (0 errors) and is the
committed file. The validator caught a real miss — it is not decorative.

## What-if table (deterministic)

Computed by `splitAmount()` in `agent/ai-explain.ts: buildWhatIf`, shown in
the dashboard and tested exactly:

| Payday | Needs → USDC | Savings → DAI | Fun (hold WETH) |
|---|---|---|---|
| 0.1 WETH | 0.05 WETH | 0.03 WETH | 0.02 WETH |
| 0.5 WETH | 0.25 WETH | 0.15 WETH | 0.1 WETH |
| 1 WETH | 0.5 WETH | 0.3 WETH | 0.2 WETH |
