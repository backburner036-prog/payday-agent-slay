# Contributing to Payday Agent + AI Explainer

Thanks for looking. This is a small open project by AKAS (Aksara Labs).

## Ground rules

- Read `README.md` first; it is the source of truth for what this project is.
- Sepolia testnet only. Never put a real private key in this repo or in chat; use a local .env (see .env.example) with a throwaway testnet wallet. Dry-run/quote before any execution path.
- Never commit secrets, tokens, keys, `.env` files, or personal data.
- Keep changes small and explain why in the pull request description.

## Before you open a pull request

Run the project check and make sure it passes:

```bash
npm ci && npm run build
```

CI runs the same smoke/test path on every pull request. A red CI means the
change is not ready to merge yet.
