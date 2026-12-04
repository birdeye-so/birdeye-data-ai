# Wallet analysis

**Purpose:** holdings, PnL and recent trades for one wallet. [General rules](README.md).

```bash
birdeye-cli case wallet-analysis --address "$WALLET" --duration 30d --pnl-method wac --estimate-cu --short
birdeye-cli case wallet-analysis --address "$WALLET" --duration 30d --pnl-method wac --max-cu 80 --short
# Full is the alternative if you need contributors and positions
birdeye-cli case wallet-analysis --address "$WALLET" --depth full --limit 3 --max-cu 230 --short
```

Core: current holdings (20) → PnL summary (20) → one page of trades before `to` (10): **50 CU**. Trades only send `before_time=to` and may include trades older than `from`; this is not complete data for the window. A step override can switch to `after_time`, but both bounds must not be sent together. Full adds PnL details (30) and security + overview for up to k positions in holdings order: **80 + 40k CU**, default k=3, **200 CU** in total before retries.

PnL summary/details use the same duration, `position_scope=duration_only`, and `pnl_method` defaults to `wac`; the `net_cash` option keeps the exact OpenAPI enum. Some upstream text says `netcash`, so the live response needs confirmation; the wrapper does not silently switch methods.

The report separates realized/unrealized and keeps the win rate according to the provider's fully-realized population. Holdings weights are a sample of the priced assets on the page, not the whole wallet. PnL details are sorted by last trade; do not infer the wallet's top contributors from the first page. If the trade page has `hasMore`, the report still describes only that page and does not infer holding time over the full history.

If you only need an exposure snapshot, the legacy case `wallet-exposure` costs 20 CU. If PnL or permission is missing, keep exposure and `missing`; do not treat a wealthy wallet as smart money. You can fetch more pages with wrappers under the same workflow budget.
