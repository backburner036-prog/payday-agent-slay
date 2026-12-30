# Development — payday-agent-slay

Payday Agent + AI explainer — autonomous agent that splits payday 50/30/20 and swaps each slice via Uniswap V3 on Sepolia, with an AI layer that explains every run in plain language. Built for SLAY HACKS 2026.

## Repository layout

Top-level entries in this repository:

- `.env.example`
- `.github`
- `.gitignore`
- `AGENTS.md`
- `AI_USAGE.md`
- `CHANGELOG.md`
- `CODE_OF_CONDUCT.md`
- `CONTRIBUTING.md`
- `FAQ.md`
- `LICENSE`
- `PLAN.md`
- `README.md`
- `SECURITY.md`
- `agent`
- `docs`
- `package-lock.json`
- `package.json`
- `scripts`
- `test`
- `tsconfig.json`
- `vitest.config.ts`
- `web`

## Stack

- Node.js (`package.json` present)
- Static HTML entry point present

## Checks

CI runs the following commands (taken from the workflow files in this repo):

No workflow run commands were found; follow the README and run the project checks manually before opening a pull request.

Run the same checks locally before pushing. A pull request should only be merged when CI is green.

## Documentation

- [README](../README.md)
- [FAQ](../FAQ.md)
- [Agent guide](../AGENTS.md)
- [Changelog](../CHANGELOG.md)

Architecture notes have not been split into a separate document yet; the layout above is the current source of truth.

## Safety

- Never commit secrets, tokens, private keys, or `.env` files.
- Keep changes small and describe how they were verified in the pull request.
