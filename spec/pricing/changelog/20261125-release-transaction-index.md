---
title: "2026.11.25 - Transaction Index in Responses"
description: "Transaction responses now expose the transaction index within its block across supported APIs and WebSocket streams."
keywords:
  - "changelog"
  - "release notes"
  - "transaction index"
  - "txIndex"
---

Supported transaction responses now include the transaction's position within its block. The V3 transaction APIs expose it as **`tx_index`**, while the legacy transaction APIs and WebSocket payloads expose it as **`txIndex`**. 🔧 **`Updated`**

This data is available for transactions from **October 6, 2026** onward.

## API Reference

* [Trades - All (V3)](../data-api/transactions/get-defi-v3-txs#/)
* [Trades - Token (V3)](../data-api/transactions/get-defi-v3-token-txs#/)
* [Trades - Recent (V3)](../data-api/transactions/get-defi-v3-txs-recent#/)
* [Trades - Token](../data-api/transactions/get-defi-txs-token#/)
* [Trades - Pair](../data-api/transactions/get-defi-txs-pair#/)
* [Trades - Token Seek By Time](../data-api/transactions/get-defi-txs-token-seek-by-time#/)
* [Trades - Pair Seek By Time](../data-api/transactions/get-defi-txs-pair-seek-by-time#/)
* [Trader Transactions Seek By Time](../data-api/transactions/get-trader-txs-seek-by-time#/)
* [Trades - Token by Volume (V3)](../data-api/transactions/get-defi-v3-token-txs-by-volume#/)

## WebSocket Reference

* [Token/Pair Transactions](../websockets/tokenpair-transactions#/)
* [Track Large Transactions](../websockets/track-large-transactions#/)
* [Wallet Transactions](../websockets/wallet-transactions#/)
