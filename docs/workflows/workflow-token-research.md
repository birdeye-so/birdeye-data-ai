# Token research

**Purpose:** identity → security → ownership → pool/cohort if needed. [General rules](README.md).

```bash
birdeye-cli case token-research --address "$TOKEN" --estimate-cu --short
birdeye-cli case token-research --address "$TOKEN" --max-cu 100 --short
birdeye-cli case token-research --address "$TOKEN" --depth full --max-cu 150 --short
```

Choose core **or** full; running both means paying again. Core: overview → security → top 10 holders (wallet mode), **70 CU**. Full adds the market list → pair overview for the top pool on the page by liquidity → holder profile, **130 CU** in total before retries.

Enable `--exclude-freezeable`, `--max-top10-pct` or `--min-liquidity` if the user has chosen criteria. A missing field needed for a check yields `insufficient-data`; a threshold violation yields `exclude-by-policy` and skips the remaining enrichment for that token. Without a policy, the report lists observations and does not assign a safety score.

The result keeps token identity, the liquidity/volume ratio with its basis, security fields, concentration, source/time and CU. Holder and account bases differ: the holders command uses wallets, while the top10 policy takes the token-account share from security. The profile returns Birdeye labels that may overlap. Missing pool/cohort data or an API without granted access must show up in `missing`.

Further investigation branches run as wrappers within the same `--workflow`: `token holder-positions`, `token first-buyers`, `token money-flow`, `market ohlcv`. Use `--estimate-cu` before expanding. Do not call again just to change the output format.
