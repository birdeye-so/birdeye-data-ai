---
title: "2026.10.27 - Wallet V1 EVM & x402 Liquidity"
description: "Added EVM chain support to Wallet V1 Token Balance, Robinhood support to holder APIs, and a token liquidity-history route for x402."
---

## What's New

### Wallet V1 Token Balance

- Expanded [`Wallet - Token Balance (Beta)`](../data-api/balance-transfer/get-v1-wallet-token-balance) to support Ethereum, Base, and BSC in addition to Solana and Robinhood.
- EVM and Robinhood raw balances are returned as decimal strings.
- Price and valuation fields may be `null` when enrichment is unavailable.

### Robinhood Holder Profile and Positions

- [`Token - Holder Profile`](../data-api/holder/get-token-v1-holder-profile) now supports Solana and Robinhood.
- [`Token - Holder Positions`](../data-api/holder/get-token-v1-holder-positions) now supports Solana and Robinhood.
- Robinhood uses EVM contract addresses and returns raw token amounts.
- Robinhood computes `bundler`, `sniper`, `smart_trader`, and `kol` tags.
- Robinhood holder responses include dedicated examples for the supported response shapes.

### x402 Liquidity History

- Added [`GET /x402/defi/v3/liquidity/history/token`](../resources/x402) for pay-per-request historical token liquidity data.
