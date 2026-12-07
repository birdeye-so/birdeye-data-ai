---
title: "2025.11.04 - Release Wallet PnL Details"
description: "Fetch a wallet's PnL broken down by token."
keywords:
  - "changelog"
  - "release notes"
  - "wallet pnl details"
---

Now support fetching PnL details of a wallet broken down into tokens

## New Features

### Wallet - Wallet PnL Details - Solana Only

#### [POST /wallet/v2/pnl/details](../data-api/wallet-networth-pnl/post-wallet-v2-pnl-details#/)

Retrieve PnL details of a wallet broken down into tokens

**Features:**

* Support up to 100 tokens in a single request.
* Sort by last trade.

**Important notes:**

* Current only support Solana.
* Accessible by Starter and above packages.
