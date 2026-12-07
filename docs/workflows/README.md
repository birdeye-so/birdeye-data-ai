# Birdeye CLI workflows — 0.2.0

See [supported chains and limits for every skill](skill-support.md) before choosing one. There are currently 20 skills; Price Surge supports five chains, and all other skills support Solana only. The [guide to the eight token data skills](token-data-skills.md) explains their purpose, use cases and corresponding APIs. The legacy cases below are kept for compatibility; they are not separately installed skills.

[Price Surge Screen](price-surge.md): a new skill that filters rising tokens by market cap, checks risk and adds enrichment data within a CU limit; available through the CLI and the internal `/price-surge` API.

[Standalone research API](internal-api.md): runs `birdeye-api` separately for `/price-surge` and `/token-dd`; the client sends the user's Birdeye key via `X-API-KEY` on each request. The service enforces a CU ceiling, stores results in SQLite and is separate from the CLI web interface.

Nine research workflows run through `case`, the interface and AI tools. The two legacy cases `market-shortlist` and `wallet-exposure` are still kept. See [migration scope and limits](migration-audit.md).

## Choosing a workflow

| Recipe | Input | Default core CU | Full CU |
| --- | --- | ---: | ---: |
| [Token research](workflow-token-research.md) | Token | 70 | 130 |
| [Token due diligence](workflow-token-due-diligence.md) | Token | 40 | 100 |
| [Project deep report](workflow-project-deep-report.md) | Token | 240 | 240 |
| [Wallet analysis](workflow-wallet-analysis.md) | Wallet | 50 | 80 + 40k, default k=3 |
| [Smart money profile](workflow-smart-money-profile.md) | Wallet or discovery | 70/wallet; discovery 25 + 70k, default k=3 | Plus 30/wallet |
| [Risk warning](workflow-risk-warning.md) | Token | 70 | 180 |
| [Early project screening](workflow-early-project-screening.md) | Launch stage, venue | 30 + 65k, default k=3 | Same as core |
| [Daily brief](workflow-daily-brief.md) | Market; optional wallet | 50 + 40k, default k=2 | 140 + 40k |
| [Market opportunities](workflow-market-opportunities.md) | Market | 25 + 40k, default k=3 | 25 + 75k |

CU is the upper bound for the planned steps before retries; it can be lower if there are fewer candidates or some are excluded early. OHLCV reserves 100 CU. `--estimate-cu` uses the same planner as execution and needs no key; the catalog/price snapshot appears in the output. A workflow is a single run; there is no scheduler, WebSocket or trade execution yet.

## Running the CLI

Build as described in the [README](../../packages/birdeye-cli/README.md); replace `birdeye-cli` with `node dist/index.js` if it is not installed globally.

```bash
birdeye-cli cases --short
TOKEN='So11111111111111111111111111111111111111112'
birdeye-cli case token-research --address "$TOKEN" --depth full --estimate-cu --short
# The next command calls the real Birdeye API and needs a key
birdeye-cli case token-research --address "$TOKEN" --depth full --max-cu 150 --short
```

`--limit` caps the number of candidates to enrich, and `--scan-limit` caps the discovery page; the engine dedups by contract + chain and reuses identical requests within a workflow. To get the next page, call the wrapper with the appropriate pagination; the engine does not fetch everything automatically. When the API or coverage is incomplete, keep `missing`; do not infer the whole market from one page.

`--min-liquidity` filters candidates and checks the overview; `--max-top10-pct` uses the top-10 **token-account** share from security; `--exclude-freezeable` stops if the token is freezeable or the field is unknown. There are no implicit thresholds. The run stops after an auth/403 error, an exhausted budget or a request limit; datasets already fetched and uncertain CU are kept. If a policy excludes a token, the remaining enrichment for that token is skipped.

`--from` and `--to` must be used together and are Unix seconds for OHLCV, timeline, trader trades or the discovery window. The default is 24h; wallet trades default to `--duration 30d`. Snapshot/rolling PnL APIs still return current data as of the provider's time; passing a range does not turn them into historical snapshots. The smart-money profile always compares 7d and 30d PnL; the trade range is recorded separately.

## Accumulating CU across commands

```bash
birdeye-cli workflow create --label research --max-cu 300 --short
WF='<returned-workflow-id>'
birdeye-cli case token-research --address "$TOKEN" --workflow "$WF" --max-cu 150 --short
birdeye-cli token first-buyers "$TOKEN" --limit 20 --workflow "$WF" --short
birdeye-cli usage show --workflow "$WF" --short
```

`workflow create` is a budget group; `case` is the recipe runner. `--max-cu` caps a run, and the workflow ID adds a cumulative budget. Do not add up the cumulative CU totals reported after each response. A retry is a separate attempt; a timeout/cancel does not mean it was free. Re-running a recipe costs new CU.

## Report contract

The result has `data.kind`, `plan`, `metrics`, `sources`, `selections`, `outcomes`, `missing`, `scopeNotes`, `status`; metadata holds CU, timing, coverage and warnings.

- `selections`: the universe of scanned pages, the chosen addresses and the selection basis. Local ranking uses `volume24hUSD`; it does not replace the rank provided by the API.
- `outcomes`: tokens excluded by policy or missing a field required for a check, with the source ID and reason.
- `missing`: steps/operations/subjects not completed, including steps skipped by policy.
- `status`: `complete-for-requested-scope` or `partial`. This is not a safety verdict; the CLI returns exit `5` for partial.
- `metrics`: host-computed values or provider observations, with basis/window/source. `null` stays unknown and is not converted to zero.

`--short` keeps scalar evidence and previews at most 5 elements of each source data array; `outputTruncation` shows which paths were truncated. Metrics and warnings are kept. Full JSON keeps every fetched row; if you saved the full result, there is no need to call again just to change the format. A source preview does not represent all holders or the full history.

Volume/liquidity is the period volume divided by liquidity at snapshot time. Cohort tags can overlap; do not add tag shares. PnL keeps `duration`, `position_scope`, `pnl_method`; wallet holdings do not prove PnL, and wallet PnL is not copy-trade ROI. Keep Birdeye's definitions as is; do not apply a different label to a number with a different meaning.

## Interface and AI

```bash
birdeye-cli --format interface --bind 127.0.0.1:8787 --short --max-cu 250 --session-max-cu 1000
# Or open with an initial workflow
birdeye-cli case token-research --address "$TOKEN" --format interface --bind 127.0.0.1:8787
```

Choose a recipe under Workflow, enter the scope/policy, then click **Estimate CU** to see the plan for free. Credentials are under Settings. The initial workflow runs after connecting; reconnecting does not run it again. The full report and datasets can be exported as JSON.

The AI provider has the data tools, `estimate_workflow` and `run_workflow`; schemas and CU share the same registry. The AI may only call allowlisted tools; it cannot change the budget or sign orders. Chat is limited to 8 model turns and 20 attempts; recipes run directly from the CLI/interface have a planner-based attempt bound. A partial chat still keeps evidence and missing checks.

## Testing

```bash
npm run typecheck
npm test
npm run build
npm run test:browser
```

Automated tests use fixtures and cost no CU. The browser smoke test needs Chrome and permission to open a port; `CHROME_PATH` selects the executable. Live coverage, entitlements and billing are not verified by the fixture tests. Wrapper commands for direct use are listed in `capabilities --short`, with flag details in `--help`.

## Birdeye Data Skills collection

[Eleven reference workflows](birdeye-data-skills.md) are available as `case skill-<name>`, with Discover / Token / Wallet UI groups, API-step editing, documented CU and versioned derived findings. The earlier recipes above retain their behavior.
