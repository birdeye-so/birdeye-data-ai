<p align="center">
  <a href="https://birdeye.so/data-api">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/birdeye-data-logo-dark.svg">
      <img alt="Birdeye Data" src=".github/assets/birdeye-data-logo-light.svg" width="340">
    </picture>
  </a>
</p>

<h3 align="center">On-chain market data for developers and AI agents</h3>

<p align="center">
  Prices, charts, tokens, wallets, trades, holders, security and smart money across Solana, Ethereum, BSC, Base and more,<br>
  served as an <b>MCP server</b> for AI assistants, a <b>CLI</b> for your terminal and <b>skills</b> for coding agents.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-00FFA3"></a>
  <a href="https://data.birdeye.so/docs"><img alt="Docs" src="https://img.shields.io/badge/docs-data.birdeye.so-0B0E11"></a>
  <a href="packages/birdeye-mcp/README.md"><img alt="Hosted MCP server" src="https://img.shields.io/badge/MCP-hosted-0B0E11"></a>
  <a href="packages/birdeye-skills/README.md"><img alt="Agent skills" src="https://img.shields.io/badge/agent%20skills-SKILL.md-0B0E11"></a>
  <a href="https://x.com/birdeye_data"><img alt="Follow @birdeye_data on X" src="https://img.shields.io/badge/follow-%40birdeye__data-0B0E11?logo=x"></a>
</p>

<p align="center">
  <a href="https://data.birdeye.so"><b>Get an API key</b></a> ·
  <a href="https://data.birdeye.so/docs">Docs</a> ·
  <a href="spec/README.md">All endpoints</a> ·
  <a href="AGENTS.md">AGENTS.md</a> ·
  <a href="https://t.me/bds_ann">Telegram</a>
</p>

> [!TIP]
> **New here?** Follow [Getting started](docs/getting-started.md): account → key (or x402) → first call → reading the result.
> **AI agent or LLM?** Read [`AGENTS.md`](AGENTS.md) (authentication, which file to read for each task, safety rules, troubleshooting) or [`llms.txt`](llms.txt).

## What you can do

| You want to… | Fastest path |
| --- | --- |
| Get a token's price, chart (OHLCV) or price history | MCP tool, `birdeye-cli token price`, or REST [Price & OHLCV](https://data.birdeye.so/docs/data-api/price-ohlcv) |
| Find trending tokens, new listings or launchpad tokens | Skill [`skill-trending-list`](packages/birdeye-skills/skills/skill-trending-list/SKILL.md), [`skill-launchpad-trending`](packages/birdeye-skills/skills/skill-launchpad-trending/SKILL.md) |
| Check whether a token looks risky | Skill [`skill-token-dd-score`](packages/birdeye-skills/skills/skill-token-dd-score/SKILL.md) (0–100 score) or [`skill-rugcheck-audit`](packages/birdeye-skills/skills/skill-rugcheck-audit/SKILL.md) |
| Analyze a wallet's PnL, holdings or trading style | Skill [`skill-wallet-analysis`](packages/birdeye-skills/skills/skill-wallet-analysis/SKILL.md), [`skill-wallet-score`](packages/birdeye-skills/skills/skill-wallet-score/SKILL.md) |
| Follow smart money | Skill [`skill-smart-money-leaderboard`](packages/birdeye-skills/skills/skill-smart-money-leaderboard/SKILL.md), [`skill-smart-money-holders`](packages/birdeye-skills/skills/skill-smart-money-holders/SKILL.md) |
| Stream live prices and trades into your app | [WebSockets](#feature-matrix-websockets) |
| Build your own app on the API | [REST basics](#rest-basics) |

## Quickstart

Three steps. Full walkthrough: [docs/getting-started.md](docs/getting-started.md).

**1. Get an API key.** Sign up at [data.birdeye.so](https://data.birdeye.so), open **Security**, click **Generate key**. The Standard plan is free; see [pricing](https://data.birdeye.so/docs/guides/payment/pricing). Building an agent that should pay per request instead? See [x402](docs/getting-started.md#alternative-pay-per-request-with-x402-no-key).

**2. Make it available as `BIRDEYE_API_KEY`.** Every tool in this repo reads that variable:

```bash
read -rs BIRDEYE_API_KEY && export BIRDEYE_API_KEY   # paste the key; it is not shown or saved in history
```

To keep it across sessions, put `export BIRDEYE_API_KEY=…` in your shell profile or a git-ignored `.env`, or let the CLI store it with `birdeye-cli config init`.

**3. Make your first call.** Pick one path:

<details open>
<summary><b>A. Ask an AI assistant</b> (Claude, Cursor, Codex, VS Code): <a href="packages/birdeye-mcp/README.md">birdeye-mcp</a></summary>

```bash
claude mcp add --transport http birdeye https://mcp.birdeye.so/mcp --header "x-api-key: $BIRDEYE_API_KEY"
```

Then ask: *"What is SOL's price and 24h volume on Birdeye?"* Configs for other clients: [birdeye-mcp](packages/birdeye-mcp/README.md#install).
</details>

<details>
<summary><b>B. Use the terminal</b>: <a href="packages/birdeye-cli/README.md">birdeye-cli</a></summary>

```bash
git clone https://github.com/birdeye-so/birdeye-data-ai && cd birdeye-data-ai/packages/birdeye-cli && npm ci && npm i -g "./$(npm pack --silent | tail -1)"
birdeye-cli doctor --short                                                                       # checks setup, free
birdeye-cli token price So11111111111111111111111111111111111111112 --estimate-cu --short        # shows the cost, free
birdeye-cli token price So11111111111111111111111111111111111111112 --max-cu 3 --short           # live call
```
</details>

<details>
<summary><b>C. Give a coding agent research skills</b>: <a href="packages/birdeye-skills/README.md">birdeye-skills</a></summary>

Install the CLI (path B) first; skills run through it. Then:

```bash
npx skills@1.10.0 add https://github.com/birdeye-so/birdeye-data-ai/tree/main/packages/birdeye-skills/skills --global
```

Then ask your agent: *"Use skill-token-dd-score on token address `<address>` with a 200 CU budget and list the risk signals."*
</details>

<details>
<summary><b>D. Call the REST API from your own code</b>: <a href="#rest-basics">REST basics</a></summary>

```bash
curl "https://public-api.birdeye.so/defi/price?address=So11111111111111111111111111111111111111112" \
  -H "X-API-KEY: $BIRDEYE_API_KEY" -H "x-chain: solana"
```
</details>

## Packages

<!-- BEGIN GENERATED:packages -->
| Package | What it is | Install (one line) |
| --- | --- | --- |
| [`birdeye-mcp`](packages/birdeye-mcp/) | Let AI assistants (Claude, Cursor, Codex, VS Code) call Birdeye data as tools through Birdeye's hosted MCP server. Nothing to install. | `claude mcp add --transport http birdeye https://mcp.birdeye.so/mcp --header "x-api-key: $BIRDEYE_API_KEY"` |
| [`birdeye-cli`](packages/birdeye-cli/) | Command-line tool for people and agents: raw API calls, multi-step research, CU estimates and budgets, saved history, local web UI. Needs Node.js 22.16+. | `git clone https://github.com/birdeye-so/birdeye-data-ai && cd birdeye-data-ai/packages/birdeye-cli && npm ci && npm i -g "./$(npm pack --silent \| tail -1)"` |
| [`birdeye-skills`](packages/birdeye-skills/) | Ready-made research recipes (SKILL.md) for coding agents: token due diligence, wallet scoring, smart money, trending. Runs through birdeye-cli, so install that too. | `npx skills@1.10.0 add https://github.com/birdeye-so/birdeye-data-ai/tree/main/packages/birdeye-skills/skills --global` |
<!-- END GENERATED:packages -->

**Using Claude Code?** One plugin adds every skill and the MCP server. Skills still need `birdeye-cli` installed (path B).

```text
/plugin marketplace add birdeye-so/birdeye-data-ai
/plugin install birdeye@birdeye-data-ai
```

## Example prompts

Paste these into an assistant that has the MCP server or the skills installed. Each skill lists more in its `examples/` folder.

| Ask | What runs | Est. CU |
| --- | --- | --- |
| "What is SOL's price and 24h volume?" | MCP `GET /defi/price` + `GET /defi/token_overview` | 18 |
| "Show me the top 20 Solana tokens by 24h volume" | [`skill-trending-list`](packages/birdeye-skills/skills/skill-trending-list/README.md) | 50 |
| "Is `<token>` mintable or freezeable?" | [`skill-token-security`](packages/birdeye-skills/skills/skill-token-security/README.md) | 30 |
| "Score `<token>` for due diligence with a 200 CU budget" | [`skill-token-dd-score`](packages/birdeye-skills/skills/skill-token-dd-score/README.md) | 181 |
| "Run a full rug review on `<token>`" | [`skill-rugcheck-audit`](packages/birdeye-skills/skills/skill-rugcheck-audit/README.md) | 258 |
| "Who are the top 10 holders of `<token>` and how concentrated is supply?" | [`skill-top-holder-analysis`](packages/birdeye-skills/skills/skill-top-holder-analysis/README.md) | 30 |
| "Analyze wallet `<wallet>`: PnL, win rate, holdings" | [`skill-wallet-analysis`](packages/birdeye-skills/skills/skill-wallet-analysis/README.md) | 300 |
| "Rank these wallets by 7d and 30d PnL: `<w1>,<w2>`" | [`skill-smart-money-leaderboard`](packages/birdeye-skills/skills/skill-smart-money-leaderboard/README.md) | 180 (2 wallets) |
| "Which Pump.fun tokens are close to graduating?" | [`skill-launchpad-trending`](packages/birdeye-skills/skills/skill-launchpad-trending/README.md) | 30 |
| "How much CU do I have left this month?" | `birdeye-cli usage credits` (`GET /utils/v1/credits`) | 1 |

CU figures are the CLI's estimates for default options; always preview with `--estimate-cu`. How CU adds up: [docs/cost-and-credits.md](docs/cost-and-credits.md).

## Key concepts

| Term | Meaning |
| --- | --- |
| **API key** | Your credential from [data.birdeye.so](https://data.birdeye.so). Sent as the `X-API-KEY` header. Store it as `BIRDEYE_API_KEY`. |
| **CU (compute units)** | What each call costs against your plan's monthly allowance. A single lookup typically costs 1–50 CU; a research skill costs tens to a few hundred. [How CU works](https://data.birdeye.so/docs/guides/what-is-compute-unit-cost). |
| **Plan** | Standard (free) < Lite < Starter < Premium < Business < Enterprise. Higher plans unlock more endpoints, WebSockets (Premium+) and higher rate limits. A call your plan does not cover returns `403`. |
| **`x-chain`** | Header that picks the blockchain, e.g. `solana` (default), `ethereum`, `bsc`, `base`. |
| **MCP** | [Model Context Protocol](https://modelcontextprotocol.io): the standard way AI assistants call external tools. Birdeye hosts the server. |
| **Skill** | A `SKILL.md` recipe a coding agent follows to run a multi-step research task (several API calls, scoring, a report). |

## Authentication

One key works everywhere. How each interface receives it:

| Interface | Where the key goes |
| --- | --- |
| REST | `X-API-KEY` header |
| WebSocket | `x-api-key` query parameter |
| birdeye-mcp | `x-api-key` header. Claude Code, Cursor and Codex configs read `BIRDEYE_API_KEY`; Claude Desktop stores the key in its config file; VS Code prompts once and stores it securely |
| birdeye-cli and skills | `BIRDEYE_API_KEY` if set, otherwise the key saved by `birdeye-cli config init` |
| x402 (no key) | REST only: the client pays USDC per request on `/x402/...` routes ([how](docs/getting-started.md#alternative-pay-per-request-with-x402-no-key)) |

Keep the key out of chats, commits and screenshots. If it leaks, rotate it in the dashboard. Problems: [troubleshooting](AGENTS.md#troubleshoot).

## REST basics

- **Base URL** `https://public-api.birdeye.so`, headers `X-API-KEY` and `x-chain`. Every endpoint has a page in [`docs/api/`](docs/README.md) with a curl example, parameters, response fields, CU, lowest plan and errors (index: [spec/README.md](spec/README.md)).
- **Responses** look like `{ "success": true, "data": … }`. Treat `success: false` as an error even when the HTTP status is 200.
- **Addresses**: Solana base58; EVM `0x…`. An address queried on the wrong `x-chain` returns empty data rather than an error.

```js
const res = await fetch(
  "https://public-api.birdeye.so/defi/token_overview?address=So11111111111111111111111111111111111111112",
  { headers: { "X-API-KEY": process.env.BIRDEYE_API_KEY, "x-chain": "solana" } },
);
const { success, data } = await res.json();
```

## Feature matrix: REST APIs

<!-- BEGIN GENERATED:api-matrix -->
| API | Group | Endpoints | Chains | MCP tools | CLI commands | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| Data API | Alltime & History | 2 | All chains | ✅ | — | [docs](https://data.birdeye.so/docs/data-api/alltime-history) |
| Data API | Balance & Transfer | 7 | Solana, Robinhood, Ethereum, Base, BSC | ✅ | — | [docs](https://data.birdeye.so/docs/data-api/balance-transfer) |
| Data API | Blockchain | 2 | Multi-chain; some endpoints Solana-only | ✅ | 1 | [docs](https://data.birdeye.so/docs/data-api/blockchain) |
| Data API | Creation & Trending | 2 | Multi-chain; varies by endpoint | ✅ | 1 | [docs](https://data.birdeye.so/docs/data-api/creation-trending) |
| Data API | DEX & Protocol | 1 | Solana | ✅ | 1 | [docs](https://data.birdeye.so/docs/data-api/dex-protocol) |
| Data API | Global Fees Paid | 2 | Solana | ✅ | — | [docs](https://data.birdeye.so/docs/data-api/global-fees-paid) |
| Data API | Holder | 10 | Solana, Robinhood | ✅ | 7 | [docs](https://data.birdeye.so/docs/data-api/holder) |
| Data API | Meme | 2 | Solana, BSC, Monad, Robinhood | ✅ | 2 | [docs](https://data.birdeye.so/docs/data-api/meme) |
| Data API | Price & OHLCV | 17 | Multi-chain; some endpoints Solana-only | ✅ | 4 | [docs](https://data.birdeye.so/docs/data-api/price-ohlcv) |
| Data API | Search & Utils | 2 | All chains | ✅ | 2 | [docs](https://data.birdeye.so/docs/data-api/search-utils) |
| Data API | Security | 1 | All supported chains except Sui | ✅ | 1 | [docs](https://data.birdeye.so/docs/data-api/security) |
| Data API | Smart Money | 2 | Multi-chain; some endpoints Solana-only | ✅ | 2 | [docs](https://data.birdeye.so/docs/data-api/smart-money) |
| Data API | Stats & Market Data | 13 | Multi-chain; varies by endpoint | ✅ | 3 | [docs](https://data.birdeye.so/docs/data-api/stats) |
| Data API | Token/Market List | 5 | Multi-chain | ✅ | 3 | [docs](https://data.birdeye.so/docs/data-api/tokenmarket-list) |
| Data API | Transactions | 10 | Multi-chain; some endpoints Solana-only | ✅ | 1 | [docs](https://data.birdeye.so/docs/data-api/transactions) |
| Data API | Wallet Identity | 3 | Solana | ✅ | — | [docs](https://data.birdeye.so/docs/data-api/wallet-identity) |
| Data API | Wallet, Networth & PnL | 17 | Multi-chain; varies by endpoint | ✅ | 8 | [docs](https://data.birdeye.so/docs/data-api/wallet-networth-pnl) |
| Blockchain Data API | Account | 3 | Solana | — | — | [docs](https://data.birdeye.so/docs/blockchain-api/account) |
| Blockchain Data API | Token | 2 | Solana | — | — | [docs](https://data.birdeye.so/docs/blockchain-api/token) |
| Blockchain Data API | Transaction | 1 | Solana | — | — | [docs](https://data.birdeye.so/docs/blockchain-api/transaction) |
| Perps Data API | Perps Token | 4 | Hyperliquid | — | — | [docs](https://data.birdeye.so/docs/perps-api/perps-token) |
| Perps Data API | Perps Wallet | 5 | Hyperliquid | — | — | [docs](https://data.birdeye.so/docs/perps-api/perps-wallet) |

**113 REST endpoints** (98 exposed as MCP tools, 36 wrapped by `birdeye-cli`). "Multi-chain" means the group works across Birdeye's supported chains; a few endpoints in it may be narrower. Every endpoint has its own page in `docs/api/` (curl, parameters, response fields, CU, lowest plan, errors), indexed in [spec/README.md](spec/README.md).
<!-- END GENERATED:api-matrix -->

## Feature matrix: WebSockets

<!-- BEGIN GENERATED:websockets -->
| Stream | Subscribe message | Chains | CU per byte | Guide |
| --- | --- | --- | --- | --- |
| Base-Quote OHLCV | `SUBSCRIBE_BASE_QUOTE_PRICE` | see docs | 0.0018 | [base-quote-ohlcv](docs/websocket/base-quote-ohlcv.md) |
| Meme Stats | `SUBSCRIBE_MEME` | Solana | 0.0008 | [meme-stats](docs/websocket/meme-stats.md) |
| Money Flow | `SUBSCRIBE_MONEY_FLOW` | Solana | see docs | [money-flow](docs/websocket/money-flow.md) |
| New Pair | `SUBSCRIBE_NEW_PAIR` | see docs | 0.03 | [new-pair](docs/websocket/new-pair.md) |
| New Token Listing | `SUBSCRIBE_TOKEN_NEW_LISTING` | see docs | 0.04 | [new-token-listing](docs/websocket/new-token-listing.md) |
| Token/Pair OHLCV | `SUBSCRIBE_PRICE` | All chains | 0.0018 | [subscribe-price-ohlcv](docs/websocket/subscribe-price-ohlcv.md) |
| Token Stats | `SUBSCRIBE_TOKEN_STATS` | Solana, Base, BSC, Ethereum, Robinhood, Mantle, Polygon, Arbitrum, Optimism, Avalanche, zkSync, HyperEVM, MegaETH, Fogo | 0.003 | [token-stats](docs/websocket/token-stats.md) |
| Token/Pair Transactions | `SUBSCRIBE_TXS` | see docs | 0.00015 | [tokenpair-transactions](docs/websocket/tokenpair-transactions.md) |
| Track Large Transactions | `SUBSCRIBE_LARGE_TRADE_TXS` | see docs | 0.005 | [track-large-transactions](docs/websocket/track-large-transactions.md) |
| Transfer | `SUBSCRIBE_TRANSFER` | see docs | 0.0002 | [transfer](docs/websocket/transfer.md) |
| Wallet Transactions | `SUBSCRIBE_WALLET_TXS` | EVM compatible chains, Solana | 0.002 | [wallet-transactions](docs/websocket/wallet-transactions.md) |

Endpoint: `wss://public-api.birdeye.so/socket/<chain>?x-api-key=<KEY>`. WebSockets need a Premium plan or higher ([access by plan](https://data.birdeye.so/docs/guides/data-accessibility-by-packages)) and are billed per byte received.
<!-- END GENERATED:websockets -->

## Skills

<!-- BEGIN GENERATED:skills-root -->
| Skill | What it does | Est. CU |
| --- | --- | --- |
| [`skill-contract-dd`](packages/birdeye-skills/skills/skill-contract-dd/README.md) | Check a Solana token's contract controls, top-10 wallet concentration and optional candlestick pattern, keeping missing controls unknown without emitting a synthetic safety score. | 178 |
| [`skill-kline-pattern`](packages/birdeye-skills/skills/skill-kline-pattern/README.md) | Read a Solana token's closed OHLCV candlesticks at a chosen resolution and window, classify 1 of 11 price patterns, compute a 0-100 heuristic score and report observed support and resistance. | 100 |
| [`skill-kol-signal`](packages/birdeye-skills/skills/skill-kol-signal/README.md) | Summarize KOL buying and selling on a Solana token over a bounded time window, returning buy and sell USD totals, net flow, a deterministic dominance label and optional sampled KOL wallets. | 30 |
| [`skill-launchpad-trending`](packages/birdeye-skills/skills/skill-launchpad-trending/README.md) | Scan Solana launchpad tokens (Pump.fun, Moonshot, Raydium LaunchLab and Meteora DBC) by launch stage or bonding-curve progress, filtered by liquidity, returning progress, creator, liquidity and trading activity. | 30 |
| [`skill-lp-analysis`](packages/birdeye-skills/skills/skill-lp-analysis/README.md) | Analyze where and how deep a Solana token trades across up to 20 liquidity pools, enriching top pairs with 24h USD volume and trades and optionally tracking token-level liquidity history. | 79 |
| [`skill-price-surge`](packages/birdeye-skills/skills/skill-price-surge/README.md) | Screen tokens surging in price over 1m to 30d on Solana, BSC, Base, Ethereum or Robinhood within a market-cap band, filtered by liquidity, volume and holders, and exclude rows with risk flags, with deeper rug and honeypot checks in advanced mode. | 50 |
| [`skill-rugcheck-audit`](packages/birdeye-skills/skills/skill-rugcheck-audit/README.md) | Review a Solana token's rug-risk evidence across contract controls, top-20 holders, labeled holder cohorts and measured 4h liquidity history, listing unverified checks explicitly. | 258 |
| [`skill-smart-money-holders`](packages/birdeye-skills/skills/skill-smart-money-holders/README.md) | Inspect Birdeye-labeled smart traders holding a Solana token, returning each wallet's balance, supply share, position PnL and lifetime buy/sell volume, plus an optional bucketed activity timeline. | 60 |
| [`skill-smart-money-leaderboard`](packages/birdeye-skills/skills/skill-smart-money-leaderboard/README.md) | Rank 1 to 10 supplied Solana wallets side by side on 30-day realized PnL percentile, 30-day win rate, unique token breadth and 7d-vs-30d win-rate momentum. | 180 |
| [`skill-smart-money-profile`](packages/birdeye-skills/skills/skill-smart-money-profile/README.md) | Profile a Solana wallet across 7-day and 30-day PnL, per-token positions, current holdings, recent swaps, first-funding provenance and 30 daily net-worth snapshots. | 222 |
| [`skill-smart-wallets`](packages/birdeye-skills/skills/skill-smart-wallets/README.md) | Discover smart-money wallets on Solana from the top traders of Birdeye's smart-money tokens, returning a deduplicated shortlist across fast, standard or deep scan modes. | 110 |
| [`skill-token-dd-score`](packages/birdeye-skills/skills/skill-token-dd-score/README.md) | Score any Solana token 0-100 with an A+ to F rating across five pillars (security, holder concentration, trading activity, liquidity and smart money), reporting each pillar's score, coverage, drawdown gate and deductions. | 181 |
| [`skill-token-security`](packages/birdeye-skills/skills/skill-token-security/README.md) | Check a Solana token's contract risks (mint and freeze authority, mutable metadata, transfer fees, creator holding, and provider-reported honeypot and LP-lock flags) with each check marked observed or unknown. | 30 |
| [`skill-token-stats`](packages/birdeye-skills/skills/skill-token-stats/README.md) | Get a Solana token's valuation and activity stats (price, market cap, FDV, liquidity, holder count, trades, buy/sell USD volume and active wallets) across rolling windows from 1m to 24h. | 30 |
| [`skill-top-holder-analysis`](packages/birdeye-skills/skills/skill-top-holder-analysis/README.md) | Break down a Solana token's top 10 to 50 holder wallets by supply share, compute top-1 and top-10 wallet concentration, and optionally inspect labeled holder cohorts such as dev, sniper, bundler and insider. | 30 |
| [`skill-top-trader-analysis`](packages/birdeye-skills/skills/skill-top-trader-analysis/README.md) | List up to 10 top traders of a Solana token over 30m to all-time, sorted by volume, trades, PnL or remaining holdings, returning buy/sell USD volume, trade counts, realized and unrealized PnL, and wallet tags. | 30 |
| [`skill-trending-list`](packages/birdeye-skills/skills/skill-trending-list/README.md) | Rank trending Solana tokens by trending rank, volume or liquidity over 1h, 4h or 24h, returning price, price and volume change, market cap, FDV and liquidity. | 50 |
| [`skill-wallet-analysis`](packages/birdeye-skills/skills/skill-wallet-analysis/README.md) | Inspect a Solana wallet's portfolio and performance across up to five PnL windows (24h, 7d, 30d, 90d and all-time), alongside per-token positions, current holdings, transactions and first funding. | 300 |
| [`skill-wallet-score`](packages/birdeye-skills/skills/skill-wallet-score/README.md) | Score any Solana wallet 0-100 on profitability (35%), consistency (35%), trade quality (20%) and activity (10%) across matched 30d and 90d PnL windows, with sustainability caps. | 190 |
| [`skill-wallet-style`](packages/birdeye-skills/skills/skill-wallet-style/README.md) | Classify a Solana wallet's trading style on a 4x5 trade-frequency by realized-PnL matrix over 7d or 30d, reporting daily trade pace, realized ROI, win rate and heavy-loss position share. | 150 |
<!-- END GENERATED:skills-root -->

## For AI agents, marketplaces and crawlers

| File | Purpose |
| --- | --- |
| [`AGENTS.md`](AGENTS.md) | Instructions for coding agents ([agents.md](https://agents.md) convention: Codex, Cursor, GitHub Copilot, Jules, Amp and others) |
| [`CLAUDE.md`](CLAUDE.md), [`GEMINI.md`](GEMINI.md) | Claude Code and Gemini CLI entry points; both import `AGENTS.md` |
| [`llms.txt`](llms.txt), [`llms-full.txt`](llms-full.txt) | Index and full text for LLMs ([llmstxt.org](https://llmstxt.org)) |
| [`spec/`](spec/README.md) | Machine-readable endpoints, WebSockets and skills with chains, plan and CU, plus the pinned OpenAPI files |
| [`docs/`](docs/README.md) | One page per endpoint and stream, getting started, cost and credits, CLI guides, [glossary](docs/glossary.md) |
| [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) | Claude Code plugin marketplace |
| [`packages/birdeye-mcp/server.json`](packages/birdeye-mcp/server.json) | Entry for the official [MCP Registry](https://registry.modelcontextprotocol.io) |
| [`CITATION.cff`](CITATION.cff) | Citation metadata (GitHub "Cite this repository") |

## Repository layout

```text
birdeye-data-ai/
├── README.md · AGENTS.md · CLAUDE.md · GEMINI.md · llms.txt · llms-full.txt · .claude-plugin/
├── CHANGELOG.md · CONTRIBUTING.md · CODE_OF_CONDUCT.md · SECURITY.md · LICENSE
├── spec/                  Single source: OpenAPI snapshots, endpoints/streams/skills with chains, plan and CU, links
│   └── pricing/               Birdeye docs snapshot: CU table, plans, WebSocket pages (also the CLI's knowledge base)
├── scripts/               sync.mjs generates docs, MCP tool list, CLI map and every listing from spec/; --check runs in CI
├── docs/
│   ├── getting-started.md     account → key → x402 → first call
│   ├── cost-and-credits.md    CU rules, estimates, remaining credits
│   ├── glossary.md            terms used across the repo
│   ├── installation.md · usage.md · skill-support.md · internal-api.md   birdeye-cli guides
│   ├── api/<endpoint>.md      curl, parameters, response fields, CU, plan, errors (generated)
│   └── websocket/<stream>.md  connect, subscribe, payload, cost (generated)
├── packages/
│   ├── birdeye-cli/       The CLI (TypeScript, Node.js 22.16+): src/, web/, catalog/, tests/
│   ├── birdeye-mcp/       Client setup for Birdeye's hosted MCP server + MCP Registry entry
│   └── birdeye-skills/    Agent skills + Claude Code plugin
│       ├── content/           skill-content.json: descriptions, prompts, limitations (hand-written)
│       ├── skills/_shared/    preflight, errors, presentation rules, glossary
│       ├── skills/<name>/     SKILL.md · README.md · skill.json · references/ · examples/ · scripts/run.mjs
│       └── tests/             structure and routing tests
└── apps/
    ├── skills-api/        Skills Hub backend; serves the browser demo built from packages/birdeye-cli/web/
    └── landing/           Landing page (Next.js)
```

## Contributing

Issues and pull requests are welcome. Most tables in this repo are generated: read [CONTRIBUTING.md](CONTRIBUTING.md) before editing. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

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

## License

[MIT](LICENSE)
