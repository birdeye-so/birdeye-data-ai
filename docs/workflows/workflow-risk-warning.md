# Risk warning

**Purpose:** review a token's security, ownership and timeline with evidence. [General rules](README.md).

```bash
birdeye-cli case risk-warning --address "$TOKEN" --estimate-cu --short
birdeye-cli case risk-warning --address "$TOKEN" --max-cu 100 --short
birdeye-cli case risk-warning --address "$TOKEN" --depth full --max-cu 220 --short
```

Choose core or full to avoid repeat calls. Core runs security first → overview → top holders: **70 CU**. Full adds holder-profile (25), one page of dev/bundler/insider/sniper positions (30), tags-tracker (30) and tracker details (30): **185 CU**. Holder-positions was re-checked against the endpoint page on 2026-10-16.

Optional policy: `--exclude-freezeable`, `--max-top10-pct <percent>`, `--min-liquidity <usd>`. Thresholds are chosen by the user; unknown fields do not pass automatically. The top10 policy uses the token-account basis. Profile labels cannot be passed to the tracker as is: the tracker only supports dev/sniper/smart_trader/kol. Some large tokens such as wSOL, USDC, USDT and BONK are excluded from the tracker upstream; the result is partial when the endpoint does not support them.

To compare the liquidity snapshot with your own baseline, pass both `--baseline-liquidity <usd>` and `--baseline-time <unix-seconds>`. The host computes `100 × (current / baseline − 1)`; the baseline must be >0 and have a timestamp before the observation time. Keep the same token/basis; this is not a baseline verified by the system.

A drop in USD liquidity does not prove the pool was pulled; a drop in holdings does not prove a sale. Cohort tags overlap; do not add shares. The tracker covers one page/window; cursors and missing checks are kept for further investigation. If you need OHLCV, call the wrapper with its own budget.

The recipe runs once; there is no scheduler, snapshot history or subscription yet. Do not describe this snapshot as a continuous alert or open an unbounded polling loop automatically.
