# Payday Agent + AI Explainer — FAQ

## What is this?

Autonomous agent that splits payday 50/30/20 and swaps each slice via Uniswap V3 on Sepolia testnet, with guardrails and an AI layer that explains every run in plain language. Built for SLAY HACKS 2026.

## Who made it?

AKAS (Aksara Labs). See the README for the full story and credits.

## How do I check it works?

Run the project check from the repository root:

```bash
npm ci && npm run build
```

CI runs the same path on every pull request.

## Is it safe to use with real money / real data?

Sepolia testnet only. Never put a real private key in this repo or in chat; use a local .env (see .env.example) with a throwaway testnet wallet. Dry-run/quote before any execution path.

## Can I copy or modify it?

Check the `LICENSE` file in this repository; it states the terms. Keep the
copyright and licence notices when you reuse the code.

## Where do I report a bug or ask for a feature?

Open a GitHub issue using the templates in `.github/ISSUE_TEMPLATE/`.
Never paste secrets or personal data into an issue.
