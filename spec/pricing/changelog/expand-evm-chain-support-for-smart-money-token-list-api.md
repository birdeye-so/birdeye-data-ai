---
title: "2026.07.15 - EVM Smart Money Token List"
description: "Smart Money Token List expands from Solana to EVM chains through the x-chain header."
keywords:
  - "changelog"
  - "release notes"
  - "expand evm chains support for smart money token list api"
---

New update for the Smart Money Token List API, expanding support from Solana to EVM chains supported.

## Features

### Smart Money - Token List

[GET /smart-money/v1/token/list](../data-api/smart-money/get-smart-money-v1-token-list)

- Expand Smart Money Token List support from Solana to EVM chains
- Enable EVM usage through the `x-chain` header on supported wallet PnL networks
- Keep the existing Smart Money filters and sorting options, including `interval`, `trader_style`, `sort_by`, `sort_type`, `offset`, and `limit`
- Return smart money token results segmented by trader style and risk appetite across supported chains
