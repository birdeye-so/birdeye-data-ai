# Project deep report

**Purpose:** an on-chain report on valuation, security, ownership, pools and price action. [General rules](README.md).

```bash
birdeye-cli case project-deep-report --address "$TOKEN" --estimate-cu --short
birdeye-cli case project-deep-report --address "$TOKEN" --max-cu 300 --short
```

The recipe fetches overview → security → holders → markets → one pair overview → holder profile → OHLCV 1H → trade-data. Base cost is **240 CU**, including the **100 CU** OHLCV reserve. `--depth` does not change this recipe. Use `--from`/`--to` if you need an explicit chart range; snapshot/token-trade rolling fields keep their provider timestamps.

The host computes volume/liquidity and the return between the first open and last close of the closed 1H candles in the fetched set. The open candle is excluded; unverified gaps are noted in the basis. The OHLCV dataset still contains the fetched rows for re-checking.

The report must keep provenance for each dimension: valuation; token/pair liquidity; security and authorities; holder cohorts; candle range; missing checks and CU. One pool or one page of holders does not represent the whole market. Keep the security/account/wallet bases separate.

Off-chain team, funding, roadmap and social sentiment are not verified by this API. A social link does not prove the channel's content. The recipe does not compute a composite score; conclusions must be based on the actual scope. For wallet-level proof, call `token holder-positions`; early buyers and money-flow sources are optional branches that do not run by default.
