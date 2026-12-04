# Market opportunities

**Purpose:** scan broadly, then enrich a few tokens based on the user's question/thresholds. [General rules](README.md).

```bash
birdeye-cli case market-opportunities --interval 1h --scan-limit 50 --limit 3 --estimate-cu --short
birdeye-cli case market-opportunities --interval 1h --scan-limit 50 --limit 3 --max-cu 170 --short
```

Trending fetches one page of up to 50 → filters by liquidity if the user provides a threshold → dedups addresses → sorts by the **volume24hUSD** field (missing values last) → selects up to k → security, then overview. This is a local ranking within the page; it does not replace the provider's rank. The `--interval` window selects the trending table, but the local selection metric is still volume24hUSD.

Base cost is **25 + 40k CU**; the default k=3 is **145 CU** and k=5 is 225. Full adds money-flow frame24h and holder-profile per token: **25 + 75k**, or **250 CU** for k=3. Leave room in the budget for retries if needed; capping the number of tokens does not guarantee k results.

`--exclude-freezeable` and `--max-top10-pct` stop enrichment for tokens that violate or lack the check. An excluded token is not automatically replaced with another token outside the shortlist, to avoid unplanned CU. The report keeps selected addresses, the selection basis, outcomes and missing checks; it does not output buy recommendations or a composite score.

The legacy case `market-shortlist --limit 5` only takes the first five tokens in provider order; it does not scan 50 and then pick 5. To find new tokens by age/graduation, use early-project-screening instead of inferring age from trending. The workflow ends at the shortlist; swap/order execution is outside the CLI.
