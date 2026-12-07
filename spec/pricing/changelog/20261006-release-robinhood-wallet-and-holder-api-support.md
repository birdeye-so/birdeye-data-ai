---
title: "2026.10.06 - Robinhood Wallet & Holder APIs"
description: "Robinhood is now supported in the wallet balance, portfolio, and token holder APIs."
keywords:
  - "changelog"
  - "release notes"
  - "robinhood wallet and holder api support"
---

Birdeye wallet and holder APIs now support the Robinhood chain for current-state portfolio and token ownership workflows.

## What's New

- Add Robinhood support to **Wallet - Token Balance (Beta)**.
- Add Robinhood support to **Wallet - Tokens Balance**.
- Add Robinhood support to **Wallet - Portfolio (V2)**.
- Add Robinhood support to **Token - Holder**.
- Add Robinhood-specific response examples for adjusted valuation, unavailable prices, non-holders, and wallet-owner holdings.
- Return Robinhood raw balances as decimal strings to preserve UInt256 precision.
- Use Robinhood wallet-owner holder data.


## API Reference

- [Wallet - Token Balance (Beta)](../data-api/balance-transfer/get-v1-wallet-token-balance)
- [Wallet - Tokens Balance](../data-api/balance-transfer/post-wallet-v2-token-balance)
- [Wallet - Portfolio (V2)](../data-api/wallet-networth-pnl/get-wallet-v2-current-net-worth)
- [Token - Holder](../data-api/holder/get-defi-v3-token-holder)
