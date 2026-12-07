# Smart money profile

**Purpose:** find wallets with performance worth a closer look and cross-check PnL against activity/exposure. [General rules](README.md).

```bash
birdeye-cli case smart-money-profile --limit 3 --estimate-cu --short
birdeye-cli case smart-money-profile --limit 3 --max-cu 250 --short
# Or a known wallet, without calling the ranking
birdeye-cli case smart-money-profile --address "$WALLET" --max-cu 100 --short
```

Discovery fetches the 30d trader ranking by realized PnL (25 CU), selects up to k wallets, then fetches holdings (20) + 7d summary (20) + 30d summary (20) + one page of trades (10) per wallet. Base cost is **25 + 70k**, **235 CU** by default. With an address it is only **70 CU**. Full adds PnL details at **30 CU/wallet**; the details duration defaults to 30d, and the two summaries are always 7d/30d. Trades only send `before_time=to` and may include trades older than `from`; this is not complete data for the window. A step override can switch to `after_time`, but both bounds must not be sent together.

Same `pnl_method`, `position_scope=duration_only`; do not treat 7d/30d as two independent samples. A performance-based wallet ranking differs from a rich list, and it does not certify the `smart_trader` label. The profile keeps scope, sample size if available, unknowns and backfill warnings. Do not pair first buy/first sell to measure holding time when lot history is missing.

`copyTradeRoi` returns null: there is no execution/backtest model yet covering latency, fees, slippage, partial sells and transfers. Wallet PnL is not a copier's profit.

## Token discovery by smart money

This branch uses wrappers; it does not replace the wallet profile with a token list:

```bash
birdeye-cli market smart-money --interval 1d --limit 10 --estimate-cu --short
birdeye-cli token money-flow "$TOKEN" --frames 24h --wallet-tags smart_money --estimate-cu --short
```

Drop the estimate flag to make real calls within the same `--workflow`. The list's `1d` differs from money-flow's `24h` enum; keep the actual timestamps and do not assume identical aggregate boundaries. Flow is per cohort by default; `all` includes only the supported tags, not every trader in the market. The `smart_money` tag is not the same as holder-profile's `smart_trader`.
