# AGENTS.md — instructions for AI agents and bots

You are working in **Payday Agent + AI Explainer** (`payday-agent-slay`), an open project by AKAS
(Aksara Labs).

## What this is

Autonomous agent that splits payday 50/30/20 and swaps each slice via Uniswap V3 on Sepolia testnet, with guardrails and an AI layer that explains every run in plain language. Built for SLAY HACKS 2026.

## Hard rules

- Sepolia testnet only. Never put a real private key in this repo or in chat; use a local .env (see .env.example) with a throwaway testnet wallet. Dry-run/quote before any execution path.
- Never ask the user to paste passwords, private keys, API keys, or tokens
  into chat. Secrets go in a local `.env` or the platform secret store only.
- Never commit secrets or personal data. Check `git status` before pushing.
- Do not invent features, demos, users, or metrics. If the README does not
  say it, do not claim it.
- Keep the licence, sponsor/credit lines, and safety warnings intact.

## Verify before you claim done

```bash
npm ci && npm run build
```

CI (`.github/workflows/ci.yml`) must be green on the pull request. Report
what you actually ran and what it printed; do not claim tests passed if you
did not run them.
