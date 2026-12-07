---
title: "2025.10.24 - Release Wallet PnL API"
description: "Wallet PnL now covers a whole wallet, and the Search API is improved."
keywords:
  - "changelog"
  - "release notes"
  - "wallet pnl api"
---

Now support whole wallet PnL and improve Search API

## New Features

### Wallet - PnL Summary - Solana Only

#### [GET /wallet/v2/pnl/summary](/data-api/wallet-networth-pnl/get-wallet-v2-pnl-summary)

Retrieve profit and loss data of a wallet

**Features:**

* Support duration filter to retrieve wallet all time or other time range PnL.
* Realized and unrealized PnL in USD value
* Total volume trades and current portfolio value.

**Important notes:**

* Trade data per protocol aren't backfilled and might affect the calculation of PnL.

## Improvements

### Search support for CJK

Search API now supports Chinese-Japanese-Korean (CJK) with improved search results.
