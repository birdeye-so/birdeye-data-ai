---
title: "2026.10.07 - Unique Buyer & Seller Metrics"
description: "Token Stats and Meme Stats WebSocket responses now include unique buyer and seller metrics through new trade_data selectors."
keywords:
  - "changelog"
  - "release notes"
  - "token and meme stats unique buyer and seller metrics"
---

Token Stats and Meme Stats WebSocket responses now expose unique buyer and seller counts for selected trading intervals.

## What's New

- Add `trade_data.unique_buyer` and `trade_data.unique_seller` selectors to `SUBSCRIBE_TOKEN_STATS`.
- Return interval-specific unique buyer and seller counts, history values, and change percentages for Token Stats.
- Add `unique_buyer_<interval>` and `unique_seller_<interval>` metrics to `MEME_DATA`.
- Return corresponding buyer and seller change percentages when available.
- Support the metrics across the existing selectable intervals, including `15m` and `6h`.

## API Reference

- [Token Stats WebSocket](../websockets/token-stats)
- [Meme Stats WebSocket](../websockets/meme-stats)
