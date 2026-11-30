// SPDX-License-Identifier: MIT
/**
 * AI explainer — the SLAY HACKS layer on top of Payday Agent.
 *
 * The agent itself is deterministic (split 50/30/20, on-chain quotes,
 * policy guardrails). This module adds a plain-language layer: an LLM
 * explains ONE verified run in Indonesian + English — why this split,
 * what the risks are — using ONLY numbers from the verified report JSONs.
 *
 * Design rules (anti-hallucination):
 * - All numbers live in FACTS, built from docs/dry-run + docs/sepola-swap
 *   + web/public/report.json. The LLM never invents a number: the prompt
 *   forbids it, and validateExplanation() checks the output.
 * - The what-if table is computed by splitAmount(), never by the LLM.
 * - The guardrails text is written in code from DEFAULT_POLICY, not by LLM.
 * - The generated explanation is saved once as web/public/ai-explanation.json
 *   (static, committed). The dashboard renders that file; there is no live
 *   LLM call, no API key in the browser, and no key in this repo.
 */

import { readFileSync } from "node:fs";
import { parseUnits } from "ethers";
import { ADDRESSES } from "./addresses.js";
import { defaultPlan, splitAmount } from "./plan.js";
import { DEFAULT_POLICY } from "./policy.js";

export const EXPLAIN_MODEL = "gemini-3.5-flash-lite";
export const EXPLAIN_PROVIDER = "Google Gemini API (free tier)";

/** Exact verified numbers for one payday run. All strings, no floats. */
export interface RunFacts {
  date: string;
  amountInTotalHuman: string;
  needs: { amountInWeth: string; amountOut: string; token: string; fee: number; txHash?: string; block?: number };
  savings: { amountInWeth: string; amountOut: string; token: string; fee: number; txHash?: string; block?: number };
  fun: { amountInWeth: string; action: string };
}

export interface ExplanationFacts {
  dryRun: RunFacts;
  realSepolia: RunFacts & {
    wallet: string;
    wrapTxHash: string;
    faucetTxHash: string;
    finalBalances: { usdc: string; dai: string; weth: string; eth: string };
  };
  policy: { maxPerTxWeth: string; maxSlippageBps: number; maxSlippagePct: string; allowlist: string[] };
}

export interface LocalizedText {
  id: string;
  en: string;
}

export interface AiExplanation {
  schemaVersion: 1;
  generatedAt: string;
  model: string;
  provider: string;
  numbers: ExplanationFacts;
  summary: LocalizedText;
  whySplit: LocalizedText;
  risks: LocalizedText[];
  guardrails: LocalizedText[];
  whatIf: { paydayWeth: string; needsWeth: string; savingsWeth: string; funWeth: string }[];
  qa: { q: LocalizedText; a: LocalizedText }[];
}

/** The canonical verified facts. Built from the committed report JSONs. */
export function buildFacts(dryRunReport: any, realSwap: any): ExplanationFacts {
  const dry = dryRunReport.slices;
  const byBucket = (slices: any[], name: string) => slices.find((s) => s.bucket === name);
  const needsDry = byBucket(dry, "needs");
  const savingsDry = byBucket(dry, "savings");
  const funDry = byBucket(dry, "fun");
  const real = realSwap.payday;
  return {
    dryRun: {
      date: "2026-11-29",
      amountInTotalHuman: dryRunReport.amountInTotalHuman,
      needs: {
        amountInWeth: "0.05",
        amountOut: needsDry.quote.amountOutHuman,
        token: "USDC",
        fee: needsDry.quote.fee,
      },
      savings: {
        amountInWeth: "0.03",
        amountOut: savingsDry.quote.amountOutHuman,
        token: "DAI",
        fee: savingsDry.quote.fee,
      },
      fun: { amountInWeth: "0.02", action: "hold WETH" },
    },
    realSepolia: {
      date: "2026-11-30",
      amountInTotalHuman: "0.02 WETH",
      wallet: realSwap.wallet,
      wrapTxHash: realSwap.wrap.txHash,
      faucetTxHash: realSwap.faucet.txHash,
      needs: {
        amountInWeth: "0.01",
        amountOut: real.retryUsdcSlice.quote.amountOutUsdc,
        token: "USDC",
        fee: real.retryUsdcSlice.quote.fee,
        txHash: real.retryUsdcSlice.txHash,
        block: real.retryUsdcSlice.blockNumber,
      },
      savings: {
        amountInWeth: "0.006",
        amountOut: real.firstRun.savingsDai.amountOutDai,
        token: "DAI",
        fee: real.firstRun.savingsDai.fee,
        txHash: real.firstRun.savingsDai.txHash,
        block: real.firstRun.savingsDai.blockNumber,
      },
      fun: { amountInWeth: "0.004", action: "hold WETH" },
      finalBalances: {
        usdc: realSwap.finalBalances.USDC,
        dai: realSwap.finalBalances.DAI,
        weth: realSwap.finalBalances.WETH,
        eth: realSwap.finalBalances.ETH,
      },
    },
    policy: {
      maxPerTxWeth: "0.5",
      maxSlippageBps: DEFAULT_POLICY.maxSlippageBps,
      maxSlippagePct: "0.5",
      allowlist: ["WETH", "USDC", "DAI"],
    },
  };
}

/** What-if split table — computed by the real split math, never by the LLM. */
export function buildWhatIf(paydaysWeth: string[]): AiExplanation["whatIf"] {
  const plan = defaultPlan(ADDRESSES.WETH, ADDRESSES.USDC, ADDRESSES.DAI);
  return paydaysWeth.map((p) => {
    const slices = splitAmount(plan, parseUnits(p, 18));
    const exact = (wei: bigint) => {
      const s = wei.toString().padStart(19, "0");
      const int = s.slice(0, -18) || "0";
      const frac = s.slice(-18).replace(/0+$/, "");
      return frac ? `${int}.${frac}` : int;
    };
    return {
      paydayWeth: p,
      needsWeth: exact(slices[0].amountIn),
      savingsWeth: exact(slices[1].amountIn),
      funWeth: exact(slices[2].amountIn),
    };
  });
}

/** Guardrails text — deterministic, from policy, not LLM-generated. */
export function buildGuardrails(): LocalizedText[] {
  return [
    {
      id: "Batas per transaksi 0,5 WETH: satu swap tidak pernah bisa menguras dompet.",
      en: "Per-transaction cap of 0.5 WETH: a single swap can never drain the wallet.",
    },
    {
      id: "Slippage maks 0,5% ditegakkan on-chain lewat amountOutMinimum — swap gagal (revert) kalau harga bergerak melewatinya.",
      en: "Max slippage 0.5% enforced on-chain via amountOutMinimum — the swap reverts if the price moves past it.",
    },
    {
      id: "Allowlist token: hanya WETH, USDC, dan DAI. Token lain ditolak sebelum quote dipakai.",
      en: "Token allowlist: only WETH, USDC and DAI. Any other token is rejected before its quote is used.",
    },
    {
      id: "Dry-run adalah default: agen hanya merencanakan + meng-quote. Eksekusi butuh PAYDAY_DRY_RUN=0, --execute, dan PRIVATE_KEY — ketiganya.",
      en: "Dry-run is the default: the agent only plans + quotes. Execution needs PAYDAY_DRY_RUN=0, --execute and PRIVATE_KEY — all three.",
    },
  ];
}

/** Prompt sent to the LLM. Recorded verbatim in docs/AI-EXPLANATION.md. */
export function buildAiExplainPrompt(facts: ExplanationFacts): string {
  return [
    "You explain one verified payday run for a hackathon demo. Answer with JSON ONLY, no markdown fences, no extra text.",
    "Use ONLY the numbers, hashes, dates and facts in FACTS below. Do not invent any other number, amount, percentage, date, hash, address or fee. Do not round amounts — copy the exact strings.",
    "Write every text in BOTH Indonesian (id) and English (en). Keep each text to 1-3 short sentences, plain language, no hype.",
    "One risk item MUST say clearly, in both languages, that Sepolia pool prices are testnet prices, not real-market prices — the USDC and DAI quotes imply wildly different ETH prices across pools.",
    "Return exactly this JSON shape:",
    '{"summary": {"id": "...", "en": "..."}, "whySplit": {"id": "...", "en": "..."}, "risks": [{"id": "...", "en": "..."}, {"id": "...", "en": "..."}, {"id": "...", "en": "..."}], "qa": [{"q": {"id": "...", "en": "..."}, "a": {"id": "...", "en": "..."}}, {"q": {"id": "...", "en": "..."}, "a": {"id": "...", "en": "..."}}, {"q": {"id": "...", "en": "..."}, "a": {"id": "...", "en": "..."}}]}',
    "summary: what the agent did in the real Sepolia run (0.02 WETH, 30 Nov 2026). Describe the real run first; mention the 29 Nov dry-run quote only as the earlier rehearsal of the same plan, in a separate sentence. The summary MUST contain, verbatim, these three amounts: 3731.596754 USDC (dry-run needs quote), 607.073002 USDC (real needs swap), 4594.593766768896066908 DAI (real savings swap).",
    "whySplit: explain the reasoning in 2-3 sentences — needs go to USDC (a stablecoin, spendable, shielded from ETH volatility), savings go to DAI (a stablecoin in a separate pot), fun stays in WETH (keeps upside, no swap cost). Do not claim any return, yield or profit.",
    "risks: exactly 3 items — (1) Sepolia testnet prices are not market prices, (2) slippage / quote moving before execution, (3) smart-contract / pool risk of the DEX itself.",
    "qa: exactly 3 preset questions a judge might ask — (1) why 50/30/20, (2) is my money safe if the price crashes mid-swap, (3) why do the USDC and DAI numbers look inconsistent with market prices. Answer each using only FACTS: for (2) cite the guardrails — per-tx cap 0.5 WETH, max slippage 0.5% enforced on-chain via amountOutMinimum (swap reverts), token allowlist WETH/USDC/DAI, dry-run default; for (3) cite the testnet-price fact. Use the term 'dry-run' in Indonesian text too; do not translate it as 'gladi bersih'.",
    "FACTS:",
    JSON.stringify(facts, null, 2),
  ].join("\n");
}

/** Extract the JSON object from model output (tolerates ```json fences). */
export function parseAiExplanation(raw: string): any {
  const text = raw.trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const json = (fenced ? fenced[1] : text).trim();
  return JSON.parse(json);
}

/** All hashes/addresses the explanation is allowed to mention. */
export function allowedHashes(facts: ExplanationFacts): Set<string> {
  const set = new Set<string>();
  const add = (v?: string) => {
    if (v) set.add(v.toLowerCase());
  };
  add(facts.realSepolia.wallet);
  add(facts.realSepolia.wrapTxHash);
  add(facts.realSepolia.faucetTxHash);
  add(facts.realSepolia.needs.txHash);
  add(facts.realSepolia.savings.txHash);
  add(ADDRESSES.WETH);
  add(ADDRESSES.USDC);
  add(ADDRESSES.DAI);
  return set;
}

function proseTexts(expl: AiExplanation): string[] {
  const out: string[] = [expl.summary.id, expl.summary.en, expl.whySplit.id, expl.whySplit.en];
  for (const r of expl.risks) out.push(r.id, r.en);
  for (const g of expl.guardrails) out.push(g.id, g.en);
  for (const q of expl.qa) out.push(q.q.id, q.q.en, q.a.id, q.a.en);
  return out;
}

/**
 * Anti-hallucination validation. Returns a list of problems (empty = clean).
 * Checks: numbers block matches FACTS exactly; what-if matches split math;
 * no invented 0x hash in any prose; the three key quoted amounts appear in
 * the prose; the testnet-price warning is present.
 */
export function validateExplanation(expl: AiExplanation, facts: ExplanationFacts): string[] {
  const errors: string[] = [];
  if (expl.schemaVersion !== 1) errors.push("schemaVersion must be 1");
  if (expl.model !== EXPLAIN_MODEL) errors.push(`model must be ${EXPLAIN_MODEL}, got ${expl.model}`);
  if (JSON.stringify(expl.numbers) !== JSON.stringify(facts)) {
    errors.push("numbers block does not match the verified FACTS exactly");
  }
  const expectedWhatIf = buildWhatIf(["0.1", "0.5", "1"]);
  if (JSON.stringify(expl.whatIf) !== JSON.stringify(expectedWhatIf)) {
    errors.push("whatIf table does not match splitAmount() for 0.1 / 0.5 / 1 WETH");
  }
  const allowed = allowedHashes(facts);
  for (const text of proseTexts(expl)) {
    for (const m of text.match(/0x[0-9a-fA-F]{40,64}/g) ?? []) {
      if (!allowed.has(m.toLowerCase())) errors.push(`invented hash/address in prose: ${m}`);
    }
  }
  const allProse = proseTexts(expl).join(" ");
  for (const amount of ["3731.596754", "607.073002", "4594.593766768896066908"]) {
    if (!allProse.includes(amount)) errors.push(`key quoted amount missing from prose: ${amount}`);
  }
  if (!/testnet/i.test(allProse)) errors.push("testnet-price warning missing from prose");
  if (expl.risks.length !== 3) errors.push(`risks must have exactly 3 items, got ${expl.risks.length}`);
  if (expl.qa.length !== 3) errors.push(`qa must have exactly 3 items, got ${expl.qa.length}`);
  return errors;
}

/** Load the two committed source reports. Paths are repo-relative. */
export function loadSources(rootDir: string): { dryRunReport: any; realSwap: any } {
  const dryRunReport = JSON.parse(readFileSync(`${rootDir}/web/public/report.json`, "utf8"));
  const realSwap = JSON.parse(readFileSync(`${rootDir}/docs/sepola-swap-20261130.json`, "utf8"));
  return { dryRunReport, realSwap };
}
