---
title: "2026.10.22 - Trending Modes & Money Flow WS"
description: "Added token trending modes, Robinhood balance-change support, and money-flow WebSocket routing updates."
keywords:
  - "changelog"
  - "release notes"
---

Birdeye expanded token discovery and wallet coverage while updating the production routing for Solana money-flow WebSocket events.

## What's New

### Token Trending Modes

- Added the optional `mode` parameter to [`Token - Trending List`](../data-api/creation-trending/get-defi-token-trending), `GET /defi/token_trending`.
- `classic` supports `1h`, `4h`, and `24h` and is the default mode.
- `selective` supports the additional `5m` and `30m` intervals.
- `sort_by` and `sort_type` are optional.

### Robinhood Wallet Balance Changes

- Added `robinhood` support to [`Wallet - Balance Change`](../data-api/balance-transfer/get-wallet-v2-balance-change), `GET /wallet/v2/balance-change`.
- Robinhood responses describe block-level balance movements; `tx_hash` may be empty or representative of a fee account.
- Added `unverified_balance` handling for rows that are not RPC-certified.
- Solana scaled UI amount handling remains Solana-only.

### Money Flow WebSocket Routing

- Updated enterprise routing for the existing Solana `SUBSCRIBE_MONEY_FLOW` stream.
- See [`Money Flow WebSocket`](../websockets/money-flow) for the WebSocket URL, subscription payload, filters, frames, and unsubscribe message.
