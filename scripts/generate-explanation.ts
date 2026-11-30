// SPDX-License-Identifier: MIT
/**
 * Generate the AI explanation once, offline, and save it as a static file.
 *
 *   npm run explain
 *
 * Reads web/public/report.json (29 Nov dry-run quote) + docs/sepola-swap-20261130.json
 * (30 Nov real Sepolia swaps), asks the free Gemini model (gemini-3.5-flash-lite)
 * via the gemini-api CLI to explain the run in Indonesian + English, validates
 * the output against the verified facts (see agent/ai-explain.ts), and writes
 * web/public/ai-explanation.json. On ANY validation failure it exits non-zero
 * and does NOT overwrite the existing file.
 *
 * No API key is read, stored or written by this script — the gemini-api CLI
 * owns auth (config in ~/.config/gemini-api/). No network call happens from
 * the dashboard: it renders the committed JSON file.
 */
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import {
  EXPLAIN_MODEL,
  EXPLAIN_PROVIDER,
  buildAiExplainPrompt,
  buildFacts,
  buildGuardrails,
  buildWhatIf,
  loadSources,
  parseAiExplanation,
  validateExplanation,
  type AiExplanation,
} from "../agent/ai-explain.js";

const rootDir = process.cwd();

function callGemini(prompt: string): string {
  const geminiApi = `${process.env.HOME}/.local/bin/gemini-api`;
  const result = spawnSync(
    geminiApi,
    ["generate", prompt, "-m", EXPLAIN_MODEL, "--stream=false", "-o", "json", "--jq", ".steps[] | select(.type==\"model_output\") | .content[].text"],
    { encoding: "utf8", timeout: 180_000, maxBuffer: 10 * 1024 * 1024 },
  );
  if (result.error) throw new Error(`gemini-api spawn failed: ${result.error.message}`);
  if (result.status !== 0) {
    throw new Error(`gemini-api exited ${result.status}: ${(result.stderr || result.stdout || "").slice(0, 500)}`);
  }
  const text = (result.stdout || "").trim();
  if (!text) throw new Error("gemini-api returned empty output");
  return text;
}

function main(): void {
  const { dryRunReport, realSwap } = loadSources(rootDir);
  const facts = buildFacts(dryRunReport, realSwap);
  const prompt = buildAiExplainPrompt(facts);
  console.log(`Calling ${EXPLAIN_MODEL} (${EXPLAIN_PROVIDER}) ...`);
  const raw = callGemini(prompt);
  const llm = parseAiExplanation(raw);
  const explanation: AiExplanation = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    model: EXPLAIN_MODEL,
    provider: EXPLAIN_PROVIDER,
    numbers: facts,
    summary: llm.summary,
    whySplit: llm.whySplit,
    risks: llm.risks,
    guardrails: buildGuardrails(),
    whatIf: buildWhatIf(["0.1", "0.5", "1"]),
    qa: llm.qa,
  };
  const errors = validateExplanation(explanation, facts);
  if (errors.length > 0) {
    console.error("VALIDATION FAILED — ai-explanation.json NOT written:");
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  writeFileSync(`${rootDir}/web/public/ai-explanation.json`, JSON.stringify(explanation, null, 2) + "\n", "utf8");
  console.log("OK: web/public/ai-explanation.json written and validated (0 errors).");
}

main();
