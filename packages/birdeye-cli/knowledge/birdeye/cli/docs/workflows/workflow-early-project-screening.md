# Early project screening

**Purpose:** find candidates by launch event and check security/ownership. [General rules](README.md).

```bash
birdeye-cli case early-project-screening --stage newly-created --source pump_dot_fun --limit 3 --estimate-cu --short
birdeye-cli case early-project-screening --stage near-graduation --min-progress 80 --source pump_dot_fun --limit 3 --max-cu 250 --short
```

Choose the stage that fits your goal:

| Stage | Discovery request |
| --- | --- |
| newly-listed | New listing, `time_to`, at most 20 rows; filters `liquidityAddedAt` within the window |
| newly-created | Meme list with min/max creation time |
| near-graduation | Meme list, not yet graduated, with a creation window and a user-specified `--min-progress` |
| graduated | Meme list with min/max graduation time |

The default window is 24h; override it with `--from` and `--to`. Venue filters support Solana per the registry; newly-listed does not accept a specific venue and reports invalid if the source is anything other than all. Do not treat listing time as creation time.

After discovery: dedup addresses → select up to k in provider order, applying the liquidity filter if set → security → overview → holder-profile. If the security policy excludes a token, the later steps are skipped. Base cost is **30 + 65k** for meme discovery and **20 + 65k** for new-listing; with the default k=3 that is **225/215 CU**, before retries. `--depth` does not change this recipe.

The report keeps the selection scope, raw launch metadata, security/cohort observations, missing fields and CU. Do not infer the stage from price change or treat concentration as a rug score. Source/venue coverage has a start date; no results does not prove a token does not exist. To drill down, use `token meme-detail`, `token first-buyers` and `token holder-positions` with the same budget ledger.
