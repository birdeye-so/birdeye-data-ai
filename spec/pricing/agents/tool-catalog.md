---
title: "Tool Catalog"
description: "Match your task to the right Birdeye MCP tool. Browse what each tool does and when to use it in an agent workflow."
keywords:
  - "MCP tools"
  - "tool catalog"
  - "MCP endpoints"
  - "agent tools"
---

This catalog lists the endpoints confirmed in Birdeye's MCP documentation. Birdeye MCP exposes tools mapped to the full REST API, so this list will grow. Cross-check against the [API Reference](/getting-started) if you don't see the endpoint you need.

Picking the wrong endpoint wastes a call. Match your task to the right one below.

| You need | Call this | Reference |
| --- | --- | --- |
| Supported networks | `GET /defi/networks` | [get-defi-networks](/data-api/blockchain/get-defi-networks) |
| Current token price | `GET /defi/price` | [get-defi-price](/data-api/price-ohlcv/get-defi-price) |
| Historical price (line) | `GET /defi/history_price` | [get-defi-historical_price_unix](/data-api/price-ohlcv/get-defi-historical-price-unix) |
| OHLCV candles (token) | `GET /defi/v3/ohlcv` | [get-defi-v3-ohlcv](/data-api/price-ohlcv/get-defi-v3-ohlcv) |
| Token stats / overview | `GET /defi/token_overview` | [get-defi-token_overview](/data-api/stats/get-defi-token-overview) |
| Token trades (v3) | `GET /defi/v3/token/txs` | [get-defi-v3-token-txs](/data-api/transactions/get-defi-v3-token-txs) |
| Trending tokens | `GET /defi/token_trending` | [get-defi-token_trending](/data-api/creation-trending/get-defi-token-trending) |
| Meme token list | `GET /defi/v3/token/meme/list` | [get-defi-v3-token-meme-list](/data-api/meme/get-defi-v3-token-meme-list) |
| Smart money token list | `GET /smart-money/v1/token/list` | [get-smart-money-v1-token-list](/data-api/smart-money/get-smart-money-v1-token-list) |
| Token security / risk | `GET /defi/token_security` | [get-defi-token_security](/data-api/security/get-defi-token-security) |
| Holder distribution | `GET /holder/v1/distribution` | [get-holder-v1-distribution](/data-api/holder/get-holder-v1-distribution) |
| Token transfer list | `POST /token/v1/transfer` | [post-token-v1-transfer](/data-api/balance-transfer/post-token-v1-transfer) |
| Wallet current net worth | `GET /wallet/v2/current-net-worth` | [get-wallet-v2-current-net-worth](/data-api/wallet-networth-pnl/get-wallet-v2-current-net-worth) |
| Wallet net worth chart | `GET /wallet/v2/net-worth` | [get-wallet-v2-net-worth](/data-api/wallet-networth-pnl/get-wallet-v2-net-worth) |
| Wallet PnL summary | `GET /wallet/v2/pnl/summary` | [get-wallet-v2-pnl-summary](/data-api/wallet-networth-pnl/get-wallet-v2-pnl-summary) |
| Wallet tx history (beta) | `GET /v1/wallet/tx_list` | [get-v1-wallet-tx_list](/data-api/wallet-networth-pnl/get-v1-wallet-tx-list) |
| Search (token / market) | `GET /defi/v3/search` | [get-defi-v3-search](/data-api/search-utils/get-defi-v3-search) |

<Tip>
  Every endpoint on this page is also directly callable as a REST API, with or without MCP. See [Birdeye MCP](/agents/birdeye-mcp) to connect an agent, or the [API Reference](/getting-started) to call these endpoints yourself.
</Tip>

## Watch your credit budget

Compute unit cost per call through MCP was not documented in the source material for this page. Confirm actual CU cost with the team before publishing, and link the [Compute Unit Cost](/resources/compute-unit-cost) page here once confirmed.
