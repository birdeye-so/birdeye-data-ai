# Birdeye Data AI: agent instructions

Birdeye Data serves real-time and historical on-chain data (prices, OHLCV, tokens, wallets, trades, holders, security, smart money) over REST, WebSocket and a hosted MCP server. This repo packages it three ways: [`packages/birdeye-mcp/`](packages/birdeye-mcp/README.md) (MCP client setup), [`packages/birdeye-cli/`](packages/birdeye-cli/README.md) (command-line tool) and [`packages/birdeye-skills/`](packages/birdeye-skills/README.md) (multi-step research recipes that run through the CLI). Every endpoint, stream and skill with chains, lowest plan and CU: [`spec/README.md`](spec/README.md) (JSON: `spec/*.json`).

## Where to look

| To… | Read |
| --- | --- |
| Set up from zero (account, key or x402, first call) | [`docs/getting-started.md`](docs/getting-started.md) |
| Call one endpoint: curl, parameters, response fields, CU, plan, errors | `docs/api/<endpoint>.md`, found via [`spec/README.md`](spec/README.md) |
| Stream real-time data | `docs/websocket/<stream>.md`, found via [`spec/README.md#websockets`](spec/README.md#websockets) |
| Estimate cost, check remaining credits, handle running out | [`docs/cost-and-credits.md`](docs/cost-and-credits.md) |
| Run multi-step research (due diligence, wallets, smart money) | [Research skills](#research-skills), then the skill's `SKILL.md` |
| Configure an MCP client | [`packages/birdeye-mcp/README.md`](packages/birdeye-mcp/README.md) |
| Use the CLI | [`packages/birdeye-cli/README.md`](packages/birdeye-cli/README.md) |
| Fix an error | [Troubleshoot](#troubleshoot) |
| Look up a term (CU, plan, skill, case, evidence, x402…) | [`docs/glossary.md`](docs/glossary.md) |
| Machine-readable lists | [`spec/endpoints.json`](spec/endpoints.json), [`spec/websockets.json`](spec/websockets.json), [`spec/skills.json`](spec/skills.json), [`spec/openapi/`](spec/openapi/) |

## Check what you can use

Take the first that applies:

1. **Birdeye MCP tools are in your tool list** (names mirror Data API endpoints): call them directly.
2. **`birdeye-cli` is on PATH** (`birdeye-cli --version`): use its commands and skills; preview cost with `--estimate-cu`.
3. **Neither**: call REST with `curl` or your HTTP tool ([Query REST](#query-rest)). To add the CLI (Node.js ≥ 22.16; not on npm yet):

   ```bash
   git clone https://github.com/birdeye-so/birdeye-data-ai && cd birdeye-data-ai/packages/birdeye-cli && npm ci && npm i -g "./$(npm pack --silent | tail -1)"
   ```

## Authenticate

One key covers every interface: the environment variable `BIRDEYE_API_KEY`.

1. If `BIRDEYE_API_KEY` is empty, ask the user to create a key at https://data.birdeye.so (Security tab → Generate key) and set it in their own shell, `.env` or `birdeye-cli config init`. The key lives in the environment only: keep it out of chat replies, commits, logs and echoed commands. If the user pastes a key into chat, use it through the environment and suggest they rotate it.
2. Verify with one cheap call (3 CU). `200` means ready:

   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" \
     "https://public-api.birdeye.so/defi/price?address=So11111111111111111111111111111111111111112" \
     -H "X-API-KEY: $BIRDEYE_API_KEY" -H "x-chain: solana"
   ```

| Interface | Where the key goes |
| --- | --- |
| REST | `X-API-KEY` header |
| WebSocket | `x-api-key` query parameter |
| MCP (`https://mcp.birdeye.so/mcp`) | `x-api-key` header, set by the client config in `packages/birdeye-mcp/README.md` |
| `birdeye-cli` and skills | `BIRDEYE_API_KEY` if set, otherwise the key saved by `birdeye-cli config init` (`~/.config/birdeye`, override with `BIRDEYE_CONFIG_DIR`) |
| x402 (no key) | REST only. The client pays USDC per request (about $0.003) on `/x402/...` routes. Follow the [safety rules](#safety-rules) before any payment. Details: [`docs/getting-started.md`](docs/getting-started.md#alternative-pay-per-request-with-x402-no-key) |

**Plans, lowest to highest:** Standard (free) < Lite < Starter < Premium (adds WebSockets) < Business < Enterprise. A call above the user's plan returns `403`; the *Lowest plan* column in `spec/README.md` tells you in advance.

## Common tasks

Solana token example: `So11111111111111111111111111111111111111112` (wrapped SOL). Est. CU is the CLI's estimate.

| Task | REST | CLI | Est. CU | Lowest plan |
| --- | --- | --- | --- | --- |
| Current price | `GET /defi/price?address=<token>` | `birdeye-cli token price <token>` | 3 | Standard |
| Token overview (price, market cap, liquidity, volume) | `GET /defi/token_overview?address=<token>` | `birdeye-cli token overview <token>` | 18 | Standard |
| Find a token by name or symbol | `GET /defi/v3/search?keyword=<text>` | `birdeye-cli token search <text>` | 25 | Lite |
| Trending tokens (Birdeye rank) | `GET /defi/token_trending?sort_by=rank&sort_type=asc&interval=24h&limit=20` | `birdeye-cli market trending` | 30 | Standard |
| Contract security flags | `GET /defi/token_security?address=<token>` | `birdeye-cli token security <token>` | 30 | Lite |
| Top holders | `GET /defi/v3/token/holder?address=<token>` | `birdeye-cli token holders <token>` | 30 | Standard |
| Wallet PnL summary | `GET /wallet/v2/pnl/summary?wallet=<wallet>` | `birdeye-cli portfolio pnl-summary <wallet>` | 30 | Standard |
| CU used and remaining this cycle | `GET /utils/v1/credits` | `birdeye-cli usage credits` | 1 | Standard |

Parameters for any route: open its row in `spec/README.md`, which links the docs page. Run `birdeye-cli <group> <command> --help` for CLI flags.

### Research skills

Use a skill when the question needs several calls plus judgement. Always run `--estimate-cu` first, show the estimate, then run with `--max-cu`.

| The user asks | Skill | Est. CU |
| --- | --- | --- |
| "What's trending?" | `skill-trending-list`. Defaults to 24h **volume**; for Birdeye's trending order add `--list-source trending --sort-by rank` | 50 |
| "Quick contract check" (mint/freeze authority, mutable metadata, fees) | `skill-token-security` | 30 |
| "Is this token risky? Give me a score" | `skill-token-dd-score` (0–100, A+ to F). `--dd-mode standard` = 2 calls; `advanced` (default) = 7 calls | 51 / 181 |
| "Full rug review" (controls, holder groups, liquidity history) | `skill-rugcheck-audit` | 258 |
| "Contract controls plus chart pattern, no score" | `skill-contract-dd` | 178 |
| "Analyze / score this wallet" | `skill-wallet-analysis`, `skill-wallet-score` | 300 / 190 |

Est. CU is for default options; always run `--estimate-cu` with the real inputs. Every skill's `SKILL.md` lists its API calls, CU per call and lowest plan, and links shared references: `references/preflight.md` (checks before running), `errors.md`, `presentation.md` and `glossary.md`. `token-duediligence` is a compatibility alias of `skill-token-dd-score`; use the latter. Most skills are Solana-only (`skill-price-surge` also covers BSC, Base, Ethereum, Robinhood). Full list: [`packages/birdeye-skills/README.md`](packages/birdeye-skills/README.md).

### Reporting results

- Report risk **signals** and **unknowns**. A token is never "safe": missing or unverified checks stay unknown, and a good score is evidence, not a guarantee. These results support research, not trading decisions.
- Name the data source, the observation time and the CU used.

## Safety rules

- **Keys stay out of chat.** Never ask the user to paste an API key; have them set `BIRDEYE_API_KEY` or run `birdeye-cli config init` themselves. Never print, log or commit a key.
- **Never ask for, accept or use a wallet private key or seed phrase.** Nothing in this repo needs one: Birdeye data is read-only, and x402 payments are signed by the user's own wallet or x402 client outside the conversation. If a user pastes one, do not use it and tell them to treat that wallet as compromised.
- **Ask before paying.** Before any x402 payment, state the route, price per request, number of requests and total, and wait for an explicit yes for that spend. Stop if the `402` payload asks for a different amount, token, network or recipient.
- **Ask before spending CU at scale.** Show the estimate and get approval before more than a few calls or any skill run; cap with `--max-cu`.
- **No trading or advice.** Research only: do not place trades or tell the user to buy, sell or copy-trade.

## Query REST

- Base URL `https://public-api.birdeye.so`; headers `X-API-KEY`, `accept: application/json`, `x-chain: <chain>` (default `solana`; others include `ethereum`, `bsc`, `base`, `arbitrum`, `optimism`, `polygon`, `avalanche`, `sui`; full list: `GET /defi/networks`). Perps endpoints also take `x-perp`.
- Responses are `{ "success": true, "data": ... }`. Treat `success: false` as an error even on HTTP 200.
- Addresses: Solana base58 (32 bytes); EVM `0x` + 20 bytes. An address on the wrong `x-chain` returns empty data, not an error.
- `birdeye-api` (mentioned in some skill references) is a local wrapper server that ships with the CLI. It is not Birdeye's public REST API.

## Stream WebSocket

`wss://public-api.birdeye.so/socket/<chain>?x-api-key=$BIRDEYE_API_KEY` with headers `Origin: ws://public-api.birdeye.so` and `Sec-WebSocket-Protocol: echo-protocol`, then send a subscribe message such as `{"type":"SUBSCRIBE_TOKEN_STATS","data":{...}}`. Needs Premium or higher. Streams and message types: [`spec/README.md#websockets`](spec/README.md#websockets).

## Spend CU deliberately

Every call costs compute units (CU) from the user's monthly allowance; batch endpoints cost per item. Before more than a few calls, state the estimated CU and cap it (`--max-cu`). Report CU used afterwards. Wallet endpoints are beta and limited to **5 requests/s and 75 requests/min** on every plan.

## Troubleshoot

| Symptom | Cause | Fix |
| --- | --- | --- |
| `401` on REST | Header missing or misnamed, or `BIRDEYE_API_KEY` empty in this process | Send `X-API-KEY`; check `test -n "$BIRDEYE_API_KEY"` in the same shell that runs the call |
| `401 Unauthorized.` from MCP | No `x-api-key` header reached the server. The server requires a key (keyless access returns 401) | Use a config from `packages/birdeye-mcp/README.md`; restart the client after exporting the variable so `${BIRDEYE_API_KEY}` expands |
| `403` | The user's plan does not include this endpoint | Check the Lowest plan column in `spec/README.md`; pick an endpoint the plan includes or tell the user which plan unlocks it |
| `400` / `422` | Bad parameter, address format, or unsupported chain for the endpoint | Re-read the endpoint's docs page; check the Chains column in `spec/README.md` |
| `429` | Rate limit | Exponential backoff starting at 1 s; lower concurrency; wallet APIs have the tighter limit above |
| `success: true` with empty or null data | Token or wallet not indexed on that `x-chain`, or too new | Confirm the chain; search with `GET /defi/v3/search` |
| WebSocket closes right after connecting | Missing `Origin`/`Sec-WebSocket-Protocol` headers, or plan below Premium | Add the headers; check the plan |
| `CU_BUDGET_EXCEEDED` (CLI) | Estimate is above `--max-cu` | Show the estimate; raise the budget only with the user's approval |
| `birdeye-cli: command not found` | CLI not installed | Install command under [Check what you can use](#check-what-you-can-use) |
| Calls fail after working earlier this month | Monthly CU allowance used up (no documented error code) | Check `birdeye-cli usage credits` or `GET /utils/v1/credits` (1 CU; returns `usage`, `remaining`, `overage_usage`); tell the user to upgrade or wait for the next cycle. See [`docs/cost-and-credits.md`](docs/cost-and-credits.md#when-credits-run-out) |
| `402 Payment Required` | Called an `/x402/...` route without payment | Use the normal route with `X-API-KEY`, or pay only after the user confirms ([safety rules](#safety-rules)) |

More CLI errors: [`docs/usage.md#common-errors`](docs/usage.md#common-errors). HTTP codes: [error handling](https://data.birdeye.so/docs/guides/error-handling).

## Working in this repo

- `spec/` is the single source: pinned OpenAPI (`spec/openapi/`, refresh with `npm run spec:update`), the Birdeye docs snapshot (`spec/pricing/`: CU table, plans, WebSocket pages; refresh with `npm --prefix packages/birdeye-cli run knowledge:sync`), hand-written `links.json` and `packages.json`, and the generated `endpoints.json`, `websockets.json`, `skills.json`. `scripts/sync.mjs` reads it plus the built CLI (`packages/birdeye-cli/dist`) and generates `docs/api/`, `docs/websocket/`, each skill's `README.md`, `examples/`, `scripts/`, shared `references/` and the cost section of its `SKILL.md`, `llms.txt`, `llms-full.txt` and the `<!-- BEGIN GENERATED:… -->` blocks. Edit the inputs, then run `npm run sync`. CI fails on drift via `npm run check`. Details: [CONTRIBUTING.md](CONTRIBUTING.md).
- Skill text originates in `packages/birdeye-cli/src/workflows/*`, `packages/birdeye-cli/scripts/lib/skill-specs/*` and `packages/birdeye-skills/content/skill-content.json`: run `npm --prefix packages/birdeye-cli run skills:sync` (writes `SKILL.md`, `skill.json` and `references/details.md` into `packages/birdeye-skills/skills/`, the only copy of the skills, plus `docs/skill-support.md`), then `npm run sync`. CLI guides (`installation.md`, `usage.md`, `architecture.md`, `skill-support.md`, `internal-api.md`, `browser-demo.md`, `releasing.md`) live in the root `docs/`; the landing page and Skills API live in `apps/`.
- CLI changes need an entry in the root [`CHANGELOG.md`](CHANGELOG.md). Terms used across the repo: [`docs/glossary.md`](docs/glossary.md).

## Birdeye Data links

<!-- BEGIN GENERATED:links -->
**Product**

- [Birdeye Data API](https://birdeye.so/data-api): Product page, plans and pricing.
- [Dashboard](https://data.birdeye.so): Sign up, create API keys (Security tab), track usage and billing.
- [Pricing](https://data.birdeye.so/docs/guides/payment/pricing): Plans from the free Standard tier up: included CU, rate limits, overage.

**Developer docs**

- [Docs](https://data.birdeye.so/docs): API reference, guides and changelog.
- [Authentication](https://data.birdeye.so/docs/authentication): X-API-KEY and x-chain headers.
- [MCP guide](https://data.birdeye.so/docs/agents/birdeye-mcp): Official Birdeye MCP setup guide.
- [Access by plan](https://data.birdeye.so/docs/guides/data-accessibility-by-packages): Which plan unlocks which endpoint and WebSocket.
- [Compute units (CU)](https://data.birdeye.so/docs/guides/what-is-compute-unit-cost): How each call is billed.
- [Rate limits](https://data.birdeye.so/docs/guides/api-access/rate-limiting): Requests-per-minute limits and 429 handling.
- [Error codes](https://data.birdeye.so/docs/guides/error-handling): HTTP error codes and fixes.
- [API changelog](https://data.birdeye.so/docs/changelog): New endpoints and breaking changes.
- [Docs llms.txt](https://data.birdeye.so/docs/llms.txt): Machine-readable index of every docs page.

**Community**

- [X](https://x.com/birdeye_data): @birdeye_data: product news.
- [Telegram](https://t.me/bds_ann): Announcements channel.
- [YouTube](https://www.youtube.com/@birdeye_data): Tutorials and walkthroughs.
- [LinkedIn](https://linkedin.com/company/birdeyedata): Company page.
- [Support](mailto:bds.support@birdeye.so): bds.support@birdeye.so
- [Privacy policy](https://birdeye.so/data-api/privacy-policy): How Birdeye Data handles your data.
<!-- END GENERATED:links -->
