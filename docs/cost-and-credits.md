# Cost and credits

Every Birdeye REST call costs compute units (CU). Your plan includes a monthly CU allowance. Usage above it is billed as overage, or stops at a cap, depending on the plan. This guide explains how CU is charged, how to estimate a workflow before you run it, how to see what is left, what happens when you run out, and how to spend less. You can also skip CU entirely and pay per request with x402. All numbers come from the official docs; links point to the source pages, which win if they change.

## How CU is charged

Each endpoint uses one of four CU models. The full per-endpoint table is in [spec/README.md](../spec/README.md) and on the official [Compute Unit Cost](https://data.birdeye.so/docs/guides/what-is-compute-unit-cost) page.

| Model | Rule | Real example |
| --- | --- | --- |
| fixed | One constant value per request. | `GET /defi/price` = 3 CU. `GET /defi/token_overview` = 15 CU. |
| batch | `ceil(base * n^multiplier)`. Multiplier is 0.8 for most APIs, 0.5 for Blockchain API endpoints. | `GET /defi/multi_price` for 10 tokens = `ceil(3 * 10^0.8)` = `ceil(18.93)` = 19 CU. Ten single `/defi/price` calls cost 30 CU. |
| dynamic | Depends on how many items you request. | `GET /defi/v3/ohlcv`: up to 100 candles = 12 CU, 101-300 = 25, 301-1000 = 40, 1001-2000 = 75, 2001-5000 = 100. 500 candles = 40 CU. |
| dynamic-by-resolution | `ceil(base * depth * lookback)`, computed from request parameters, not from rows returned. | `GET /defi/v3/liquidity/ohlc/token`, 1m candles, 500 candles, under 1 day of lookback: base 20 x depth 3 x lookback 1 = 60 CU. |

Details per model:

- Batch: [Batch CU cost](https://data.birdeye.so/docs/guides/compute-unit-cost/batch-token-cu-cost). Each batch endpoint has a maximum batch size, for example 100 for `/defi/multi_price` and 20 for `/defi/v3/token/trade-data/multiple`.
- Dynamic: [Dynamic CU cost](https://data.birdeye.so/docs/guides/compute-unit-cost/dynamic-compute-unit-cost).
- Dynamic-by-resolution: [Multi-factor CU cost](https://data.birdeye.so/docs/guides/compute-unit-cost/multi-factor-cu-cost-2). Depth multiplier: up to 100 candles x1, 101-300 x2, 301-500 x3. Lookback multiplier: under 1 day x1, 1-100 days x1.5, over 100 days x3. The official pages disagree on the base for daily candles (200 CU in the CU table, 2000 CU on the multi-factor page). Estimate before you request daily history.
- WebSockets are billed per byte, not per request. Rates per stream are at the bottom of the [Compute Unit Cost](https://data.birdeye.so/docs/guides/what-is-compute-unit-cost) page.

## Worked example: a token check

A basic check on one Solana token: price, overview, security and top holders.

| Step | Endpoint | Official CU | CLI estimate | Lowest plan |
| --- | --- | --: | --: | --- |
| Price | `GET /defi/price` | 3 | 3 | Standard |
| Overview | `GET /defi/token_overview` | 15 | 18 | Standard |
| Security | `GET /defi/token_security` | 25 | 30 | Lite |
| Holders | `GET /defi/v3/token/holder` | 30 | 30 | Standard |
| **Total** | | **73** | **81** | Lite (because of security) |

The CLI estimates are higher than the official table for some endpoints. Treat the official number as the expected charge and the CLI number as a safe upper bound. Actual billing can still differ; retries cost extra.

What 73 CU means in practice:

- Standard (30,000 CU per month) cannot run this check as written, because `token_security` needs Lite. Without the security step it costs 48 CU.
- Lite (2,500,000 CU per month) covers about 34,000 of these checks a month.
- Over x402 it is 4 requests x $0.003 = $0.012, at the documented flat price.

Preview the cost for free with the CLI. Nothing is sent to Birdeye and no key is needed:

```bash
A=So11111111111111111111111111111111111111112
birdeye-cli token price    "$A" --estimate-cu --short   # 3
birdeye-cli token overview "$A" --estimate-cu --short   # 18
birdeye-cli token security "$A" --estimate-cu --short   # 30
birdeye-cli token holders  "$A" --estimate-cu --short   # 30
```

Multi-step research skills estimate the whole run:

```bash
birdeye-cli case skill-token-dd-score --address <token-address> --estimate-cu --short                    # about 181 CU (advanced mode)
birdeye-cli case skill-token-dd-score --address <token-address> --dd-mode standard --estimate-cu --short  # about 51 CU
```

Other examples: `skill-trending-list` is about 25 CU, `skill-rugcheck-audit` about 258 CU.

## Plans, included CU and rate limits

From the official [Pricing](https://data.birdeye.so/docs/guides/payment/pricing) and [Rate limiting](https://data.birdeye.so/docs/guides/api-access/rate-limiting) pages. Prices in USD per month.

| Plan | Price | Included CU | Rate limit (per account) | Cost per 1M extra CU |
| --- | --: | --: | --- | --: |
| Standard | $0 | 30,000 | 1 rps | No additional CUs |
| Lite | $39 | 2,500,000 | 15 rps | $23 |
| Starter | $99 | 8,000,000 | 15 rps | $19.9 |
| Premium | $199 | 20,000,000 | 50 rps / 1,000 rpm | $9.9 |
| Business | $499 | 60,000,000 | 100 rps / 1,500 rpm | $6.9 |
| Business B-15 | $899 | 150,000,000 | 150 rps | $4.5 |
| Business B-30 | $1,350 | 300,000,000 | 150 rps | $4.5 |
| Business B-50 | $2,050 | 500,000,000 | 150 rps | $3.5 |
| Growth AutoScale | from $699 (100M CU) | custom | 150 rps / 9,000 rpm | tiered, see below |
| Enterprise | custom | custom | custom | custom |

Notes:

- Rate limits apply per account, across all endpoints. Some endpoints have their own lower cap; see the per-API table on the rate limiting page.
- Wallet endpoints are in beta: 5 requests/s and 75 requests/min on every plan.
- Premium includes 500 WebSocket connections. Business packages include 2,000.
- Monthly cost = base price + ((CU used - included CU) / 1,000,000) x overage price. Example: Lite using 3,000,000 CU = $39 + 0.5 x $23 = $50.50.
- AutoScale (B-10A, $699 for 100M CU): 100M-150M at $6.90 per 1M, 150M-500M at $4.50 per 1M, above 500M at $3.50 per 1M. Service is not interrupted.
- The FAQ gives "$23 per 1M on Starter" as an example. That matches Lite in the pricing table, not Starter. Trust the pricing page.

Which endpoints each plan can call: [Data accessibility by packages](https://data.birdeye.so/docs/guides/data-accessibility-by-packages), or the "Lowest plan" column in [spec/README.md](../spec/README.md).

## How to see remaining credits

**Dashboard.** Sign in at <https://data.birdeye.so>.

- **Overview** shows the estimated bill, credit balance, and CU used this period against your monthly limit. [Docs](https://data.birdeye.so/docs/dashboard/dashboard-overview)
- **Metrics** shows CU usage over time, calls by method, and status codes for the last 1 hour to 30 days. [Docs](https://data.birdeye.so/docs/dashboard/dashboard-metrics)
- **Packages** shows your plan, CU limit, and upcoming invoice including extra usage. [Docs](https://data.birdeye.so/docs/dashboard/dashboard-packages)

**API.** `GET /utils/v1/credits` returns usage and remaining CU for the current billing cycle. It costs 1 CU and works on every plan.

```bash
curl -sS 'https://public-api.birdeye.so/utils/v1/credits' \
  -H "X-API-KEY: $BIRDEYE_API_KEY" -H 'accept: application/json'
```

```json
{
  "success": true,
  "data": {
    "start_time": 1758367608,
    "end_time": 1760959608,
    "usage":         { "total": 1176300,    "api": 1162912,    "ws": 13388 },
    "remaining":     { "api": 1498837088,   "ws": 49986612,    "total": 1548823700 },
    "overage_usage": { "api": 0, "ws": 0, "total": 0 },
    "overage_cost":  { "api": 0, "ws": 0, "total": 0 }
  }
}
```

- No parameters: the current billing cycle. Add `time_from` and `time_to` (Unix seconds, span at most one year) for history.
- Outside the current cycle, `remaining`, `overage_usage` and `overage_cost` are `null`. `null` does not mean zero.
- Poll it lightly. Usage does not need market-data refresh rates.
- Reference: [Utils - Credits Usage](https://data.birdeye.so/docs/data-api/search-utils/get-utils-v1-credits).

**CLI.** Two different commands:

| Command | What it shows | Cost |
| --- | --- | --- |
| `birdeye-cli usage credits --short` | The account-wide numbers above, from `/utils/v1/credits`. | 1 CU |
| `birdeye-cli usage show --short` | CU spent by this CLI only, from a local ledger. Not your account balance. | free |

## When credits run out

What the docs say:

- **Paid plans, card (Stripe).** Overage is post-paid. You keep working after the included CU is used. Each time overage reaches the plan's partial-charge amount, your card is charged: Lite $39, Starter $100, Premium $100, Business $300. If that payment fails, access is suspended within 1 day. If it is still unpaid after 3 days, the account is canceled and you must buy a new package. [Overage charge rule](https://data.birdeye.so/docs/guides/payment/overage-charge-rule)
- **Monthly maximum.** Each package can use at most 5 times its included CU per month. If max-usage auto-renewal is off, the account is suspended as soon as it hits that cap. Re-subscribe, upgrade, or turn on auto-renewal in the dashboard. [Source](https://data.birdeye.so/docs/guides/data-accessibility-by-packages)
- **Crypto prepaid plans.** Overage is deducted from prepaid credit. When the credit is gone you are notified and must renew.
- **Prepaid terms of 6 months or longer.** Unused CU carries across months until the term ends, then expires. [FAQ](https://data.birdeye.so/docs/resources/faqs)
- **Standard (free).** The pricing table says "No additional CUs". What happens at 30,000 CU is not described further.

Not documented: the HTTP status code and error message returned when CU is exhausted or the account is suspended. If calls that used to work start failing with `401`, `403` or another error, check the dashboard Overview and Packages pages, or `GET /utils/v1/credits`, before you debug your code.

What to do: upgrade the plan (takes effect immediately), turn on auto-renewal, settle any failed payment, or switch the workload to x402.

## x402: pay per request instead

x402 needs no account, key or subscription. The client pays in USDC per request: $0.003 per request according to the [x402 page](https://data.birdeye.so/docs/agents/x402-agentic-payments). Networks are Base and Solana. WebSockets are not available. x402 routes start with `/x402`; `GET /x402/discover` returns the supported routes with their pricing and network details, so check it for the current price before paying. Setup and agent safety rules: [Getting started](getting-started.md#alternative-pay-per-request-with-x402-no-key).

Rough comparison, ignoring overage: Lite's $39 buys 2,500,000 CU. The same $39 buys 13,000 x402 requests. x402 is cheaper when you make few calls or calls to expensive endpoints. A subscription is cheaper for steady volume of cheap calls.

## Tips to spend less

- **Estimate first.** Add `--estimate-cu` to any CLI command or skill. It is free and needs no key.
- **Set a budget.** `--max-cu <n>` refuses a run whose estimate exceeds `n` (error `CU_BUDGET_EXCEEDED`). `--session-max-cu` caps a web interface session; `workflow` budgets cap a group of calls.
- **Reopen, do not refetch.** `birdeye-cli history list` and `birdeye-cli history show <id>` read saved runs locally with no API call and no CU.
- **Use batch endpoints.** One `/defi/multi_price` call for 100 tokens costs `ceil(3 * 100^0.8)` = 120 CU instead of 300. `multi_price` is available from Lite; most other batch endpoints need Business.
- **Ask for fewer rows.** OHLCV up to 100 candles costs 12 CU; 301-1000 costs 40.
- **Cache.** Token metadata rarely changes. Poll prices conservatively.
- **Pick the lighter mode.** `skill-token-dd-score --dd-mode standard` is about 51 CU instead of 181.
- **Check plan access first.** The "Lowest plan" column in [spec/README.md](../spec/README.md) tells you before a call whether it will return `403`.
- **Back off on `429`.** Retries cost CU too.
