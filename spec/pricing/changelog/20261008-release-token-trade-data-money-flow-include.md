---
title: "2026.10.08 - Trader Metrics & Money Flow"
description: "Token Overview and Trade Data now return unique buyer and seller counts, with an optional money flow include for Solana tokens."
keywords:
  - "changelog"
  - "release notes"
  - "token trader metrics and money flow"
---

The Token Trade Data APIs now support an optional money flow include for Solana tokens.

## What's New

### Unique Buyer and Seller Metrics

- Add interval-specific unique buyer and seller counts to Solana Token Overview and Trade Data responses.
- Include the corresponding history values and change percentages for each supported interval.
- Add 24-hour unique buyer and seller counts and change percentages to supported Solana Token List V3, Token List V3 Scroll, and Meme List responses.

API references:

- [Token - Overview](../data-api/stats/get-defi-token-overview)
- [Token - Trade Data (Single)](../data-api/stats/get-defi-v3-token-trade-data-single)
- [Token - Trade Data (Multiple)](../data-api/stats/get-defi-v3-token-trade-data-multiple)
- [Token - List (V3)](../data-api/tokenmarket-list/get-defi-v3-token-list)
- [Token - List (V3) Scroll](../data-api/tokenmarket-list/get-defi-v3-token-list-scroll)
- [Meme Token - List](../data-api/meme/get-defi-v3-token-meme-list)

### Money Flow Include

- Add the optional `includes` query parameter to Token Trade Data Single and Multiple.
- Pass `includes=money_flow` to return buy/sell flow and trader participation metrics.
- Return money flow data alongside the trade statistics for single-token responses.
- Return money flow data for each token in multi-token responses.
- Include buyer/seller trader counts, token amounts, USD values, transaction counts, wallet tags, frames, and timestamps in each money flow entry.
- The `money_flow` include is supported only on Solana and is omitted unless explicitly requested.
- Charge an additional `3 CU` for the money flow include; batch requests apply this include cost before the batch multiplier.

## API Reference

- [Token - Trade Data (Single)](../data-api/stats/get-defi-v3-token-trade-data-single)
- [Token - Trade Data (Multiple)](../data-api/stats/get-defi-v3-token-trade-data-multiple)
