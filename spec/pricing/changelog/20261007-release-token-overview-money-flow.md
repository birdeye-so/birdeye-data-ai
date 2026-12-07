---
title: "2026.10.07 - Overview Money Flow Include"
description: "Token Overview on Solana accepts an optional includes parameter that adds money flow data to the response."
keywords:
  - "changelog"
  - "release notes"
  - "token overview money flow include"
---

The **Token Overview** API now supports an optional money flow include for Solana tokens.

## What's New

- Add the optional `includes` query parameter to `/defi/token_overview`.
- Pass `includes=money_flow` to include token money flow data in the response.
- Return money flow metrics across the requested overview time frames.
- Apply Solana scaled UI token handling to the money flow amounts when applicable.
- Charge an additional `3 CU` for each supported include used.

The money flow data is available only on Solana and is omitted unless `money_flow` is explicitly requested.

## API Reference

[Token Overview](../data-api/stats/get-defi-token-overview)
