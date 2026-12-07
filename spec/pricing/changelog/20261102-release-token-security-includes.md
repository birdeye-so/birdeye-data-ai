---
title: "2026.11.02 - Token Security Components"
description: "Added optional Solana security components to the Token Security API."
---

The Token Security API now supports optional component-level security data on Solana.

## What's New

- Added the optional `include` query parameter to [`Token - Security`](../data-api/security/get-defi-token-security).
- Supported components are `holder`, `market`, `liquidity`, `risk_score_history`, and `top_holder_list`.
- `risk_score` remains included by default on Solana.
- Each distinct requested component adds `10 CU` to the base `30 CU` cost.
- Non-Solana chains continue to return base security data and ignore `include`.
