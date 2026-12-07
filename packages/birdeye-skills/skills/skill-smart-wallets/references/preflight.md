# Preflight: before running any Birdeye skill

Run these checks in order. Stop at the first failure and tell the user what to fix.

1. **CLI installed.** `birdeye-cli --version` prints a version. If not, install it (Node.js 22.16+):
   `git clone https://github.com/birdeye-so/birdeye-data-ai && cd birdeye-data-ai/packages/birdeye-cli && npm ci && npm i -g "./$(npm pack --silent | tail -1)"`
2. **Key configured.** `birdeye-cli doctor --short` reports a key. If not, ask the user to run `birdeye-cli config init` (hidden prompt) or export `BIRDEYE_API_KEY` in their own shell. Never ask for the key in chat.
3. **Input is valid.** Token and wallet addresses match the chain: Solana base58 (32–44 chars) or EVM `0x` + 40 hex. Check the skill's supported chains; most skills are Solana-only.
4. **Plan covers the calls.** The skill's *Lowest plan* (in its SKILL.md) must be at or below the user's plan. Otherwise calls return `403`.
5. **Estimate first.** Run the skill with `--estimate-cu` (free, no API calls). Show the user the estimated CU.
6. **Get approval and cap the budget.** Run with `--max-cu <estimate or user's budget>`. Raise the cap only with the user's approval.

Never ask for, accept or store a wallet private key or seed phrase. Skills are read-only research and never trade. If anything would trigger a payment (for example an x402 pay-per-request client), state the price and get explicit confirmation first.
