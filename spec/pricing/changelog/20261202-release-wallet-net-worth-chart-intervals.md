---
title: "2026.12.02 - Wallet Net Worth Chart Intervals"
description: "Added minute-level and four-hour intervals to the Wallet Net Worth Chart API."
---

The [Wallet - Net Worth Chart](../data-api/wallet-networth-pnl/get-wallet-v2-net-worth) API now supports additional time granularities for Solana wallet history.

## What's New

- Use `type=5m` for data from the last 30 days.
- Use `type=15m` for data from the last 90 days.
- Use `type=1h` or `type=4h` for data from the last 365 days.
- Use `type=1d` for full historical coverage.
