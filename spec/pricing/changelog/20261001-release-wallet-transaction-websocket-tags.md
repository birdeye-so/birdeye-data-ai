---
title: "2026.10.01 - Wallet Tx WebSocket Tags"
description: "Wallet transaction WebSocket subscriptions accept an optional tags filter for smart_trader and kol wallets."
keywords:
  - "changelog"
  - "release notes"
  - "wallet transaction websocket tags"
---

The **SUBSCRIBE_WALLET_TXS** WebSocket now supports filtering wallet transactions by supported wallet tags.

## What's New

- Add the optional `tags` filter to wallet transaction subscriptions.
- Support `smart_trader` and `kol` as the only valid tag values.
- Require tags to be provided as a non-empty, case-sensitive array.
- Apply `address` and `tags` together when both filters are provided.
- Reject unsupported tags and invalid tag input with a clear validation error.

## API Reference

[Wallet Transactions WebSocket](../websockets/wallet-transactions)

```text
SUBSCRIBE_WALLET_TXS
```
