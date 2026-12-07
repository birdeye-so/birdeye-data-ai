# Daily brief

**Purpose:** summarize rolling market samples, a shortlist and an optional portfolio. [General rules](README.md).

```bash
birdeye-cli case daily-brief --limit 2 --estimate-cu --short
birdeye-cli case daily-brief --limit 2 --max-cu 160 --short
birdeye-cli case daily-brief --depth full --limit 2 --max-cu 250 --short
```

Choose core or full. Core: trending 1h + 24h (50 CU) → union/dedup addresses → sort by `volume24hUSD` → security + overview for k tokens (40k). Default k=2: **130 CU**. Full adds chain metrics 1D (40), the smart-money token list 1d (20) and the meme list with a creation window (30): **220 CU** by default. `--address "$WALLET"` adds holdings for 20 CU; it does not automatically enrich every position.

Snapshots from the two trending windows are not historical rank changes. Chain metrics provide volume/activity per bucket and stablecoin market cap at the end of the bucket; do not add up top-N volume as a chain total. Without chain/cohort/launch datasets, core only describes the trending sample. Full keeps the extra datasets for the AI or reader to synthesize; it does not generate a risk-on/risk-off narrative on its own.

The report includes the market sample, the shortlist and its deciding metrics, security risks/unknowns, the portfolio page if requested, and sources/time/CU. Do not infer sector rotation from token names. A missing API/entitlement keeps the status `partial`; sections without data must say so explicitly.

The command does not schedule a run for the next day. A rolling 24h window is not the same as a calendar day; `--from`/`--to` only apply to sources with historical filters and do not turn trending into a past snapshot.
