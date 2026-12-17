// Detailed operational, mathematical, and decision-rule specifications for the 4 Discovery skills.
export const discoverSpecs = {
  "skill-trending-list": {
    mechanism:
      "Fetches one bounded page of ranked Solana tokens from either Birdeye Token List V3 (/defi/v3/token/list) or the native Trending feed (/defi/token_trending), validating source-specific sort and platform constraints before dispatch.",
    concept:
      "Turn a broad 'what is active on Solana right now?' question into a deterministic single-page ranking over 1h, 4h, or 24h. The planner routes platform-filtered or metric-sorted queries to Token List V3 (50 CU) and rank-ordered trending queries to the native Trending endpoint (30 CU). Incompatible combinations (such as `--platform` with `trending`, or `--sort-by rank` with `v3-list`) fail preflight at 0 CU rather than silently dropping filters. Missing valuation fields stay `null`, and no contract safety check is implied by a high rank.",
    useWhen: [
      '"Show me the top 20 Solana tokens by 24h USD volume."',
      '"Which pump.fun tokens have the highest liquidity on Solana right now?"',
      '"List Birdeye\'s native trending Solana tokens over the last 4 hours."',
      '"Rank active Solana tokens by 1h trade count to build a watchlist."',
    ],
    disambiguation:
      "If the user asks for 'trending tokens' without stating whether they want Birdeye's trending rank or raw volume/momentum filtering with risk exclusions, ask: 'Do you want an unfiltered Solana ranking (`skill-trending-list`) or a momentum screen with risk exclusions (`skill-price-surge`)?'",
    notFor: [
      "Screening price surges within a market-cap band or auto-excluding honeypot/wash-trade risks: use `skill-price-surge`.",
      "Scanning bonding-curve progress or graduation stages across launchpads: use `skill-launchpad-trending`.",
      "Discovering profitable trader wallets from smart-money activity: use `skill-smart-wallets`.",
      "Auditing or scoring a specific token's contract and holder safety: use `skill-token-dd-score` or `skill-token-security`.",
    ],
    pipeline: [
      {
        step: "1A · `tokens`",
        operation: "`market.token-list` (`GET /defi/v3/token/list`)",
        inputFrom:
          "CLI flags (`--interval`, `--sort-by`, `--platform`, `--scan-limit`)",
        extracts:
          "Up to 50 ranked tokens with price, market cap, FDV, liquidity, holders, and interval volume/trades",
        feedsInto: "`data.sources[0]`, `data.metrics`",
        mode: "`--list-source v3-list` (default)",
        cu: "50",
      },
      {
        step: "1B · `trending`",
        operation: "`market.trending` (`GET /defi/token_trending`)",
        inputFrom: "CLI flags (`--interval`, `--sort-by`, `--scan-limit`)",
        extracts:
          "Up to 50 tokens ordered by Birdeye native trending rank, volumeUSD, or liquidity",
        feedsInto: "`data.sources[0]`, `data.metrics`",
        mode: "`--list-source trending`",
        cu: "30",
      },
    ],
    stopRule:
      "Exactly one step runs per invocation (`tokens` in `v3-list` mode or `trending` in `trending` mode), stopping after 1 API call.",
    totalCuNote:
      "50 CU (`v3-list`, default) or 30 CU (`trending`) before retries.",
    modes: [
      {
        mode: "`v3-list` (default)",
        calls: "1",
        cu: "50 CU",
        evidence:
          "Market-metric sorting (`volume`, `liquidity`, `market_cap`, `holder`, `trade_count`) and optional `--platform` filter.",
      },
      {
        mode: "`trending` (`--list-source trending`)",
        calls: "1",
        cu: "30 CU",
        evidence:
          "Birdeye native trending ranking (`rank`, `volume`, or `liquidity`); saves 20 CU when platform filtering is not needed.",
      },
    ],
    modeMatrix: {
      columns: ["`v3-list` (default)", "`trending`"],
      rows: [
        {
          step: "`tokens` (`market.token-list`)",
          cells: ["✅", "-"],
          consequence:
            "`--platform`, `market_cap`, `holder`, and `trade_count` sorts are unavailable.",
        },
        {
          step: "`trending` (`market.trending`)",
          cells: ["-", "✅"],
          consequence:
            "Birdeye's native trending `rank` order is unavailable (`--sort-by rank` fails validation).",
        },
      ],
    },
    budgetNotes:
      "Single-call upper bound is 50 CU (`v3-list`) or 30 CU (`trending`). When chaining discovery into per-token due diligence, group commands under one shared ledger cap with `birdeye-cli workflow create --label scan --max-cu 300 --short` and pass `--workflow <ID>`.",
    conclusionVariant:
      "Decision rules: Deterministic Source Routing and Ranking",
    conclusionSummary: `The skill emits no synthetic score; it enforces source-sort compatibility and maps CLI sort keys to the exact provider wire fields for interval $I \\in \\{\\text{1h}, \\text{4h}, \\text{24h}\\}$:

- **\`v3-list\` wire sort mapping**:
  $$\\text{sort\\_by}_{\\text{wire}} = \\begin{cases} \\texttt{volume\\_}I\\texttt{\\_usd} & \\text{if } \\texttt{sortBy} = \\texttt{volume} \\\\ \\texttt{trade\\_}I\\texttt{\\_count} & \\text{if } \\texttt{sortBy} = \\texttt{trade\\_count} \\\\ \\texttt{sortBy} & \\text{if } \\texttt{sortBy} \\in \\{\\texttt{liquidity}, \\texttt{market\\_cap}, \\texttt{holder}\\} \\end{cases}$$
- **\`trending\` wire sort mapping**: \`volume\` maps to \`volumeUSD\` (descending), \`liquidity\` to \`liquidity\` (descending), and \`rank\` to \`rank\` (**ascending**, so rank $1$ appears first).
- **Hard validation rules** (exit code \`2\`, 0 CU):
  1. \`listSource = "trending"\` with \`platform\` set or \`sortBy\` $\\notin \\{\\texttt{volume}, \\texttt{liquidity}, \\texttt{rank}\\}$ is rejected.
  2. \`listSource = "v3-list"\` with \`sortBy = "rank"\` is rejected.`,
    stepDetails: [
      {
        step: "1A · `tokens`",
        operation: "market.token-list",
        mode: "`--list-source v3-list` (default)",
        maxCalls: "1",
        paramsSummary:
          '`sort_by` (mapped from `--sort-by` and `--interval`), `sort_type: "desc"`, `limit: scanLimit` (1..50, default 50), `offset: 0`, optional `platform_name`.',
        extractsAndUnits:
          "`data.items[]`: `address`, `symbol`, `name`, `price` (USD), `liquidity` (USD), `market_cap` (USD), `fdv` (USD), `holder` (count), `volume_<interval>_usd` (USD), `price_change_<interval>_percent` (0..100 scale percentage points).",
        failureBehavior:
          "If the call fails or returns empty, `meta.coverage` becomes `partial` (exit `5`) and `data.missing` records the error code.",
      },
      {
        step: "1B · `trending`",
        operation: "market.trending",
        mode: "`--list-source trending`",
        maxCalls: "1",
        paramsSummary:
          "`interval` (`1h` | `4h` | `24h`), `sort_by` (`rank` | `volumeUSD` | `liquidity`), `sort_type` (`asc` for `rank`, `desc` otherwise), `limit: scanLimit` (1..50).",
        extractsAndUnits:
          "`data.tokens[]` / `data.items[]`: `rank` (1-based integer), `address`, `symbol`, `price` (USD), `liquidity` (USD), `volume24hUSD` / interval volume (USD), `price24hChangePercent` (%).",
        failureBehavior:
          'Upstream failure marks `data.status = "partial"` and preserves ledger reservation status in `meta.cu`.',
      },
    ],
    deepConclusion: `### Source and sort decision matrix

| \`--list-source\` | Allowed \`--sort-by\` | \`--platform\` allowed? | Sort direction | Wire endpoint |
| --- | --- | --- | --- | --- |
| \`v3-list\` (default) | \`volume\`, \`liquidity\`, \`market_cap\`, \`holder\`, \`trade_count\` | Yes (\`platform_name\`) | \`desc\` | \`GET /defi/v3/token/list\` (50 CU) |
| \`trending\` | \`rank\`, \`volume\`, \`liquidity\` | No (rejected at preflight) | \`asc\` for \`rank\`; \`desc\` for \`volume\`, \`liquidity\` | \`GET /defi/token_trending\` (30 CU) |

### Volume-to-liquidity ratio metric

For rows where both 24h USD volume $V_{24\\text{h}}$ and point-in-time USD liquidity $L$ are positive, host metrics compute:

$$R_{V/L} = \\frac{V_{24\\text{h}}}{L}$$

Here $V_{24\\text{h}}$ is a cumulative flow over 24 hours while $L$ is a retrieval-time snapshot. If $L \\le 0$ or either value is \`null\`, the ratio stays \`null\`.`,
    answerChecklist: [
      "State the ranking source (`v3-list` vs. `trending`), interval (`1h`, `4h`, or `24h`), sort criterion, optional `--platform`, and row count from `data.plan.input`.",
      "Present the top ranked tokens with `address`, `symbol`, `price`, interval volume (USD), `liquidity` (USD), and `market_cap` / `fdv` from `data.sources[0].data`.",
      "Flag any `null` market cap or liquidity fields explicitly rather than substituting `fdv` or `$0`.",
      "Report `meta.coverage`, `data.status`, `data.missing`, `meta.retrievedAt` (UTC), and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Scan header**: chain (\`solana\`), source (\`v3-list\` or \`trending\`), interval, sort field, platform filter (omit if unset), and \`meta.retrievedAt\`.
2. **Ranked token table**: \`#\`, \`Symbol (Address)\`, \`Price (USD)\`, \`Interval Volume (USD)\`, \`Liquidity (USD)\`, \`Market Cap (USD)\`.
3. **Coverage and CU footer**: fetched page size (and note if \`--short\` truncated source rows to 5), \`data.missing\` (omit list if empty), and \`meta.cu\` reservation.`,
    workedInterpretation:
      "Ranks reflect 24h USD volume within one fetched Solana page. High volume on major assets or newly pumping tokens does not establish contract safety; run `skill-token-dd-score` or `skill-token-security` before acting on unfamiliar mints.",
    skillRules: [
      "Always state whether the order comes from Birdeye's native trending rank (`trending`) or a raw market metric (`v3-list`).",
      "When `--short` is passed, `data.sources[0]` arrays are truncated to 5 preview items (`outputTruncation`); omit `--short` or inspect the saved SQLite run when the user asks for more than 5 rows.",
    ],
    doesNotProve: [
      "A top ranking does not prove contract safety, renounced authorities, locked liquidity, or absence of honeypot taxes.",
      "One page of up to 50 tokens does not represent a complete census of all Solana tokens or all tokens on a launchpad.",
      "High 24h volume relative to current liquidity ($V_{24\\text{h}} / L$) does not prove organic demand; wash trading can inflate volume.",
      "Point-in-time rank does not establish sustained multi-day momentum or executable swap depth.",
    ],
    skillErrors: [
      "`INVALID_INPUT` (`Native trending supports volume, liquidity or rank; platform requires v3-list`): remove `--platform` or switch `--list-source` to `v3-list`.",
      "`INVALID_INPUT` (`rank requires the native trending source`): pass `--list-source trending` when sorting by `--sort-by rank`.",
    ],
    related: [
      {
        skill: "`skill-price-surge`",
        whenToUse:
          "User wants momentum screening across 5 chains with market-cap bounds and automatic risk exclusions.",
      },
      {
        skill: "`skill-launchpad-trending`",
        whenToUse:
          "User wants Pump.fun, Moonshot, LaunchLab, or Meteora DBC tokens filtered by launch stage or bonding-curve progress.",
      },
      {
        skill: "`skill-token-dd-score`",
        whenToUse:
          "User picks a candidate from the list and wants a 0-100 five-pillar risk score.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.status` / `meta.coverage`",
        type: '`"complete-for-requested-scope" \| "partial"`',
        meaning:
          "Completeness of the requested single-page fetch (exit code `5` when `partial`).",
      },
      {
        path: "`data.plan.steps[0]`",
        type: "`object`",
        meaning:
          "Resolved endpoint (`market.token-list` or `market.trending`), normalized query params, and `cost` (50 or 30 CU).",
      },
      {
        path: "`data.sources[0].data.items` (or `.tokens`)",
        type: "`array`",
        meaning:
          "Ranked token records returned by Birdeye (truncated to 5 rows in stdout when `--short` is active).",
      },
      {
        path: "`data.missing`",
        type: "`array`",
        meaning:
          "Uncompleted step details if the request failed or returned an empty dataset.",
      },
      {
        path: "`meta.cu`",
        type: "`object`",
        meaning:
          "Local ledger CU reservation summary (`attempts`, `estimatedCu`, `uncertainCu`).",
      },
    ],
  },

  "skill-launchpad-trending": {
    mechanism:
      "Queries Birdeye's Meme Token List (/defi/v3/token/meme/list) or New Listings (/defi/v2/tokens/new_listing) according to launch lifecycle stage, then optionally enriches up to 5 candidates via Meme Detail (/defi/v3/token/meme/detail/single).",
    concept:
      "Separate four distinct Solana launch events that users frequently conflate: `newly-created` (ungraduated bonding-curve tokens created in the window), `near-graduation` (ungraduated tokens above an explicit `--min-progress` bonding-curve percentage), `graduated` (bonding curve completed in the window), and `newly-listed` (liquidity recently added on DEXs via `/defi/v2/tokens/new_listing`). Core mode scans one launch page (25 to 30 CU). Full mode hydrates 1 to 5 top candidates with creator and pool metadata (+15 CU per token). Bonding-curve progress is a lifecycle metric, never a safety score.",
    useWhen: [
      '"Which Pump.fun tokens are above 80% bonding-curve progress right now?"',
      '"Show Solana launchpad tokens that graduated in the last 24 hours, ranked by 24h volume."',
      '"List newly created Raydium LaunchLab or Meteora DBC tokens with at least $10,000 liquidity."',
      '"What tokens were newly listed on Solana DEXs today, and who created the top 3?"',
    ],
    disambiguation:
      "If the user asks for 'tokens nearing graduation' without specifying a progress cutoff, ask: 'What minimum bonding-curve progress percentage (`--min-progress`, for example `80`) should I filter for?'",
    notFor: [
      "General market volume or Birdeye trending rank across established tokens: use `skill-trending-list`.",
      "Screening surging tokens with risk exclusions across Solana and EVM chains: use `skill-price-surge`.",
      "Checking whether a launchpad token's mint/freeze authority is active: use `skill-token-security` or `skill-token-dd-score`.",
    ],
    pipeline: [
      {
        step: "1A · `candidates`",
        operation: "`market.meme-list` (`GET /defi/v3/token/meme/list`)",
        inputFrom:
          "CLI flags (`--source`, `--stage`, `--min-progress`, `--min-liquidity`, `--launch-sort`, `--from/--to`, `--scan-limit`)",
        extracts:
          "Up to 50 launchpad rows with price, market cap, liquidity, 24h volume, and `meme_info` (source, progress, graduated, timestamps)",
        feedsInto: "`Launch candidates` table; Step 2 selector",
        mode: "`core` & `full` (all stages except `newly-listed`)",
        cu: "30",
      },
      {
        step: "1B · `candidates`",
        operation: "`market.new-listings` (`GET /defi/v2/tokens/new_listing`)",
        inputFrom:
          "CLI flags (`--to`, `--scan-limit` capped at 20) + local `liquidityAddedAt` filter",
        extracts:
          "Up to 20 recent DEX listing rows filtered to `from <= liquidityAddedAt <= to`",
        feedsInto: "`Launch candidates` table; Step 2 selector",
        mode: "`core` & `full` (`--stage newly-listed` only)",
        cu: "25",
      },
      {
        step: "2 · `launch-detail`",
        operation:
          "`token.meme-detail` (`GET /defi/v3/token/meme/detail/single`)",
        inputFrom:
          "First `limit` (1..5, default 3) eligible tokens from `candidates`",
        extracts:
          "Per-token `creator`, `pool`, `source`, `progress_percent`, and graduation metadata",
        feedsInto: "`Selected launch metadata` table",
        mode: "`full` (`--depth full`)",
        cu: "15 × k (default 45)",
      },
    ],
    stopRule:
      "Core depth (`--depth core`, default) stops after Step 1 (`candidates`). Full depth enriches up to `--limit` (default 3, max 5) candidates.",
    totalCuNote:
      "Core: 30 CU (meme stages) or 25 CU (`newly-listed`). Full (default `limit=3`): 75 CU (meme stages) or 70 CU (`newly-listed`); max `limit=5` is 105 CU (100 CU for `newly-listed`).",
    modes: [
      {
        mode: "`core` (default, meme stages)",
        calls: "1",
        cu: "30 CU",
        evidence:
          "Ranked launchpad candidates with `meme_info` progress, venue, liquidity, and 24h volume.",
      },
      {
        mode: "`core` (`--stage newly-listed`)",
        calls: "1",
        cu: "25 CU",
        evidence:
          "Up to 20 newly listed tokens filtered to `[from, to]` in provider listing order.",
      },
      {
        mode: "`full` (`--depth full`, default `--limit 3`)",
        calls: "Up to 4 (1 + 3)",
        cu: "75 CU (70 CU for `newly-listed`)",
        evidence:
          "Adds per-token `creator` wallet and `pool` address for the top `k` candidates (+15 CU per token, `k` in 1..5).",
      },
    ],
    modeMatrix: {
      columns: ["`core` (default)", "`full` (`--depth full`)"],
      rows: [
        {
          step: "`candidates` (`meme-list` or `new-listings`)",
          cells: ["✅", "✅"],
          consequence: "Always runs; selects the primary launch feed.",
        },
        {
          step: "`launch-detail` (`token.meme-detail`)",
          cells: ["-", "✅"],
          consequence:
            "`Selected launch metadata` table (`creator` wallet and dedicated `pool` detail) is omitted.",
        },
      ],
    },
    budgetNotes:
      "Total planned CU is $C_{\\text{feed}} + 15k$ in `full` mode ($C_{\\text{feed}} = 30$ for meme stages, $25$ for `newly-listed`, $k = \\texttt{limit} \\in [1, 5]$). If fewer than $k$ candidates survive stage/time filtering, unused detail calls are not sent.",
    conclusionVariant:
      "Decision rules: Deterministic Lifecycle Stage and Filter Mapping",
    conclusionSummary: `Stage selection maps directly to deterministic upstream and host filters over window $[t_{\\text{from}}, t_{\\text{to}}]$ (default last 24 hours):

| \`--stage\` | Endpoint | Lifecycle filter applied | Required / forbidden flags |
| --- | --- | --- | --- |
| \`newly-created\` (default) | \`market.meme-list\` | $\\texttt{graduated} = \\text{false}$, $t_{\\text{from}} \\le \\texttt{creation\\_time} \\le t_{\\text{to}}$ | Supports \`--source\`, \`--min-liquidity\`, \`--launch-sort\` |
| \`near-graduation\` | \`market.meme-list\` | $\\texttt{graduated} = \\text{false}$, $\\texttt{progress\\_percent} \\ge P_{\\min}$, creation time in $[t_{\\text{from}}, t_{\\text{to}}]$ | **Requires** \`--min-progress\` $P_{\\min} \\in (0, 100)$ |
| \`graduated\` | \`market.meme-list\` | $\\texttt{graduated} = \\text{true}$, $t_{\\text{from}} \\le \\texttt{graduated\\_time} \\le t_{\\text{to}}$ | Supports \`--source\`, \`--min-liquidity\`, \`--launch-sort\` |
| \`newly-listed\` | \`market.new-listings\` | Host filter: $t_{\\text{from}} \\le \\texttt{liquidityAddedAt} \\le t_{\\text{to}}$ | **Requires** \`--source all\` and **no** \`--min-liquidity\` |

Passing security policy flags (\`--exclude-freezeable\`, \`--max-top10-pct\`) is rejected at preflight so launchpad discovery never silently implies contract screening.`,
    stepDetails: [
      {
        step: "1A · `candidates` (meme stages)",
        operation: "market.meme-list",
        mode: "`newly-created`, `near-graduation`, `graduated`",
        maxCalls: "1",
        paramsSummary:
          '`source` (`all` | `pump_dot_fun` | `moonshot` | `raydium_launchlab` | `meteora_dynamic_bonding_curve`), `limit: scanLimit` (1..50), `sort_by: launchSort`, `sort_type: "desc"`, `graduated` boolean, creation/graduation Unix bounds, optional `min_liquidity` and `min_progress_percent`.',
        extractsAndUnits:
          "`data.items[]`: `address`, `symbol`, `price` (USD), `market_cap` (USD), `liquidity` (USD), `volume_24h_usd` (USD), and nested `meme_info.{source, graduated, progress_percent (0..100), creation_time, graduated_time}`.",
        failureBehavior:
          "Failure or `has_more === true` appends an explicit item to `data.skillAnalysis.findings[0].missing`.",
      },
      {
        step: "1B · `candidates` (`newly-listed`)",
        operation: "market.new-listings",
        mode: "`--stage newly-listed`",
        maxCalls: "1",
        paramsSummary:
          "`time_to: to`, `limit: min(scanLimit, 20)`, `meme_platform_enabled: true`.",
        extractsAndUnits:
          "`data.items[]` filtered locally by `from <= liquidityAddedAt <= to`. Preserves provider listing order.",
        failureBehavior:
          "Rows outside `[from, to]` are dropped before enrichment; if zero rows remain, Step 2 records `No eligible subjects` in `data.missing`.",
      },
      {
        step: "2 · `launch-detail`",
        operation: "token.meme-detail",
        mode: "`--depth full`",
        maxCalls: "1..5 (`--limit`, default 3)",
        paramsSummary:
          "`address` selected from Step 1 `candidates` in ranked order.",
        extractsAndUnits:
          "`meme_info` / root fields: `source`, `creator` (Solana wallet), `pool` (pool address), `graduated`, `progress_percent` (0..100).",
        failureBehavior:
          'Per-token detail failures leave Step 1 candidate table intact and mark `data.status = "partial"`.',
      },
    ],
    deepConclusion: `### Lifecycle event distinction

1. **Creation (\`creation_time\`)**: mint initialization on the bonding-curve launchpad (\`graduated = false\`).
2. **Near-graduation (\`progress_percent\`)**: bonding-curve fill percentage $P \\in (0, 100)$ satisfying $P \\ge P_{\\min}$ while still ungraduated.
3. **Graduation (\`graduated_time\`)**: migration from the bonding curve into an AMM pool (\`graduated = true\`).
4. **Listing (\`liquidityAddedAt\`)**: first DEX pool liquidity event indexed by \`/defi/v2/tokens/new_listing\`, which can occur for non-launchpad mints or re-seeded pools and does not equal mint creation time.`,
    answerChecklist: [
      "Report `summary.requestedStage`, `summary.ranking`, `summary.observedCandidates`, and `summary.fetchedRows` from `data.skillAnalysis.findings[0].summary`.",
      "Render the `Launch candidates` table (`rank`, `symbol`, `address`, `source`, `liquidityUsd`, `volume24hUsd`, `progressPct`, `graduated`, `createdAt`).",
      "When `--depth full` ran, include `Selected launch metadata` (`creator`, `pool`, `progress_percent`).",
      "Note pagination truncation if `pagination[].hasMore === true`, plus `meta.coverage`, `data.missing`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Launch scan summary**: stage, launchpad source filter, window \`[from, to]\`, sort basis, and candidate count.
2. **Launch candidates table**: ranked rows with venue, bonding-curve progress \`%\`, graduation flag, 24h USD volume, and USD liquidity.
3. **Selected launch metadata** *(omit when \`--depth core\`)*: creator wallet and pool address for the enriched top candidates.
4. **Coverage and CU footer**: pagination (\`hasMore\`), \`missing\` items, \`meta.retrievedAt\`, and \`meta.cu\`.`,
    workedInterpretation:
      "Candidates are ranked by 24h USD volume within one fetched meme-list page. Bonding-curve progress (such as 61.5% on Pump.fun) measures curve fill only and provides zero protection against creator dumps or post-graduation liquidity drains.",
    skillRules: [
      "Never label a `newly-listed` DEX token as `newly-created`, or treat `progressPct` as a risk/quality score.",
      "Read launchpad fields from `Launch candidates` (`meme_info`), leaving `progressPct` and `source` as `unknown` when absent on `newly-listed` rows.",
    ],
    doesNotProve: [
      "High bonding-curve progress (even 99%) does not guarantee graduation will complete or that post-graduation price will hold.",
      "Presence on a launchpad feed does not establish contract safety, non-bundled supply, or honest creator behavior.",
      "One page of up to 50 rows (`hasMore: true`) is a bounded sample, not every launch in the requested time window.",
      "`newly-listed` timestamps (`liquidityAddedAt`) do not prove when the token mint was originally created.",
    ],
    skillErrors: [
      "`INVALID_INPUT` (`near-graduation requires minProgress`): supply `--min-progress <1..99>` (e.g. `--min-progress 80`).",
      "`INVALID_INPUT` (`newly-listed requires source all and no minLiquidity`): omit `--source` and `--min-liquidity`, or use `--stage newly-created`.",
      "`INVALID_INPUT` (`Launchpad discovery does not run security checks`): follow up on selected mints with `skill-token-security` or `skill-token-dd-score`.",
    ],
    related: [
      {
        skill: "`skill-token-security`",
        whenToUse:
          "Check mint/freeze authorities and creator holdings on a shortlisted launchpad token (30 CU).",
      },
      {
        skill: "`skill-top-holder-analysis`",
        whenToUse:
          "Check top-10 wallet concentration plus sniper/bundler/dev cohort holdings on a launchpad token.",
      },
      {
        skill: "`skill-token-dd-score`",
        whenToUse:
          "Compute a full 0-100 five-pillar due-diligence score before trading a graduated token.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].summary`",
        type: "`object`",
        meaning:
          "`requestedStage`, `ranking`, `observedCandidates`, and `fetchedRows`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[0]`",
        type: "`object`",
        meaning:
          "`Launch candidates` table with normalized `liquidityUsd`, `volume24hUsd`, `progressPct`, `graduated`, and `createdAt`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[1]`",
        type: "`object` (optional)",
        meaning:
          "`Selected launch metadata` table (`creator`, `pool`, `progress_percent`) present in `--depth full`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].pagination`",
        type: "`array`",
        meaning: "Per-step `limit`, `offset`, and `hasMore` indicator.",
      },
    ],
  },

  "skill-price-surge": {
    mechanism:
      "Scans one Token List V3 page across 5 supported chains for surging tokens within a market-cap band, applies deterministic first-pass risk exclusions, and in advanced mode hydrates up to min(top, limit) survivors with top-trader, Solana holder-cohort, and optional contract-security checks.",
    concept:
      "Filter raw price gainers down to candidates that survive auditable liquidity, wash-trade, and rug-risk rules. Pass 1 fetches 1 to 100 surging tokens (`market.token-list`, 50 CU) and immediately drops rows tripping six structural red flags (`stale_market_cap`, `no_liquidity`, `zero_holders_with_trades`, `thin_liquidity`, `honeypot_proxy`, `wash_trade_proxy`). In `advanced` mode, Pass 2 hydrates at most `min(top, limit)` Pass-1 survivors without backfilling dropped slots: it fetches top traders, Solana holder cohorts (unless `--no-holder-health` or non-Solana), and opt-in contract security (`--with-security`). Unknown security or KOL fields stay `null` rather than counting as passed checks, and `--no-auto-filter` retains flagged rows with `excluded: false` so every flag can be inspected.",
    useWhen: [
      '"Find Solana tokens up at least 50% in the last 1h with market cap between $50K and $5M."',
      '"Screen Base or BSC 24h gainers and show why each risky token was excluded."',
      '"Run an advanced price-surge screen with security checks on the top 3 survivors under 320 CU."',
      '"Filter pump.fun surging tokens on Solana with dev holding <= 15% and top-10 <= 60%."',
    ],
    disambiguation:
      "If the user asks to screen surging tokens with developer/top-10 caps or honeypot checks without specifying mode, ask: 'Evaluating dev/top-10 caps and honeypot flags requires `--mode advanced --with-security` (+60 to +90 CU per hydrated token); what `--top` count and `--max-cu` budget should I use?'",
    notFor: [
      "Unfiltered Solana volume or native Birdeye trending rankings without surge/risk filtering: use `skill-trending-list`.",
      "Bonding-curve progress or graduation stage discovery on Solana launchpads: use `skill-launchpad-trending`.",
      "Deep 0-100 five-pillar scoring and liquidity OHLC drawdown gating on one specific token: use `skill-token-dd-score`.",
      "Screening chains not supported by this implementation (such as Arbitrum): rejected with `UNSUPPORTED_CHAIN`.",
    ],
    pipeline: [
      {
        step: "1 · `tokens`",
        operation: "`market.token-list` (`GET /defi/v3/token/list`)",
        inputFrom:
          "CLI surge flags (`--chain`, `--interval`, market-cap/liquidity/volume floors, `--limit`)",
        extracts:
          "1..100 surging candidates + Pass-1 ratios (`liq_mcap_ratio`, `trades_per_wallet_24h`) and Pass-1 exclusions",
        feedsInto:
          "First-pass survivors (`min(top, limit)`); `data.rows`, `data.dropped`",
        mode: "`standard` & `advanced`",
        cu: "50",
      },
      {
        step: "2 · `security`",
        operation: "`token.security` (`GET /defi/token_security`)",
        inputFrom: "Up to `k = min(top, limit)` Pass-1 survivor addresses",
        extracts:
          "Honeypot flag, transfer fee %, LP lock status, mint/freeze/metadata authorities, `dev_hold_pct`, `top10_holder_pct`",
        feedsInto:
          "Pass-2 exclusions (`honeypot`, `honeypot_tax`, `rug_pull_risk`, caller caps) & warnings",
        mode: "`advanced` + `--with-security`",
        cu: "30 × k",
      },
      {
        step: "3 · `top_traders`",
        operation: "`token.top-traders` (`GET /defi/v2/tokens/top_traders`)",
        inputFrom: "Up to `k = min(top, limit)` Pass-1 survivor addresses",
        extracts:
          "10 top traders by volume (`30m` fallback for `1m`/`5m` screens) -> `profitable_wallet_ratio`, `kol_buyer_count`",
        feedsInto: "`row.trader_sample`, `--min-kol-buyers` cap check",
        mode: "`advanced` (`top > 0`)",
        cu: "30 × k",
      },
      {
        step: "4 · `holder_profile`",
        operation: "`token.holder-profile` (`GET /token/v1/holder-profile`)",
        inputFrom:
          "Up to `k = min(top, limit)` Pass-1 survivor addresses (Solana only)",
        extracts:
          "Labeled cohort counts and supply shares (`dev`, `sniper`, `bundler`, `smart_trader`, `kol`, `whales`)",
        feedsInto: "`row.holder_tags`",
        mode: "`advanced` on `solana` (unless `--no-holder-health`)",
        cu: "30 × k",
      },
    ],
    stopRule:
      "Standard mode (`--mode standard`, default) stops after Step 1 (`tokens`). Advanced mode hydrates at most `k = min(top, limit)` Pass-1 survivors and never backfills excluded rows.",
    totalCuNote:
      "Standard: 50 CU. Advanced ($k = \\min(\\text{top}, \\text{limit})$): $50 + 60k$ CU (Solana default), $50 + 90k$ CU (Solana + `--with-security`), $50 + 30k$ CU (non-Solana or `--no-holder-health`), or $50 + 60k$ CU (non-Solana + `--with-security`).",
    modes: [
      {
        mode: "`standard` (default)",
        calls: "1",
        cu: "50 CU",
        evidence: "Token List V3 scan + 6 Pass-1 structural risk filters.",
      },
      {
        mode: "`advanced` (Solana, default `top=10, limit=10`)",
        calls: "Up to 1 + 2k (21 at k=10)",
        cu: "50 + 60k CU (650 CU at k=10)",
        evidence:
          "Adds 10-wallet top-trader profitability/KOL sample + Solana holder-cohort shares.",
      },
      {
        mode: "`advanced --with-security` (Solana)",
        calls: "Up to 1 + 3k (31 at k=10)",
        cu: "50 + 90k CU (950 CU at k=10; 320 CU at `--top 3`)",
        evidence:
          "Adds contract security exclusions (`honeypot`, `>=90%` tax, `rug_pull_risk`) and evaluates `--max-dev-hold-pct` / `--max-top10-pct`.",
      },
      {
        mode: "`advanced` (EVM/Robinhood or `--no-holder-health`)",
        calls: "Up to 1 + k (or 1 + 2k with `--with-security`)",
        cu: "50 + 30k CU (or 50 + 60k with `--with-security`)",
        evidence:
          "Top-trader sample (+ optional contract security); Solana-only `holder_profile` is omitted.",
      },
    ],
    modeMatrix: {
      columns: [
        "`standard`",
        "`advanced` (Solana)",
        "`advanced --with-security` (Solana)",
        "`advanced` (Non-Solana / `--no-holder-health`)",
      ],
      rows: [
        {
          step: "`tokens` (`market.token-list`)",
          cells: ["✅", "✅", "✅", "✅"],
          consequence: "Always runs; applies Pass-1 filters.",
        },
        {
          step: "`security` (`token.security`)",
          cells: ["-", "-", "✅ (opt-in)", "✅ (if `--with-security`)"],
          consequence:
            "`security`, `dev_hold_pct`, and `top10_holder_pct` stay `null`; `--max-dev-hold-pct` and `--max-top10-pct` remain unevaluated.",
        },
        {
          step: "`top_traders` (`token.top-traders`)",
          cells: ["-", "✅", "✅", "✅"],
          consequence:
            "`profitable_wallet_ratio` and `kol_buyer_count` stay `null`; `--min-kol-buyers` is unevaluated.",
        },
        {
          step: "`holder_profile` (`token.holder-profile`)",
          cells: ["-", "✅", "✅", "-"],
          consequence: "`holder_tags` cohort breakdown stays `null`.",
        },
      ],
    },
    budgetNotes:
      "Cap advanced enrichment cost deterministically with `--top 3` (for example, Solana advanced + security with `--top 3` reserves at most $50 + 90 \\times 3 = 320$ CU). Actual CU spent is lower when Pass-1 exclusions leave fewer than `min(top, limit)` survivors. Also callable over HTTP via `POST /price-surge` on `birdeye-api` (see `references/internal-api.md`).",
    conclusionVariant: "Decision rules: Two-Pass Risk-Exclusion and Flagging",
    conclusionSummary: `### Pass 1: Token-list structural exclusions (all modes)

Computed on every scanned row from \`/defi/v3/token/list\`:

$$R_{\\text{liq/mcap}} = \\frac{\\text{liquidity}}{\\text{market\\_cap}}, \\qquad R_{\\text{tpw}} = \\frac{\\text{trade\\_24h\\_count}}{\\text{unique\\_wallet\\_24h}}$$

| Exclusion flag | Trigger condition |
| --- | --- |
| \`stale_market_cap\` | $\\text{market\\_cap} > 1.01 \\times \\text{fdv}$ |
| \`no_liquidity\` | $\\text{liquidity} \\le 0$ |
| \`zero_holders_with_trades\` | $\\text{holder} = 0 \\text{ and } \\text{trade\\_interval\\_count} > 0$ |
| \`thin_liquidity\` | $R_{\\text{liq/mcap}} < \\texttt{max\\_liq\\_mcap\\_ratio}$ (default $0.005$, i.e. **minimum** $0.5\\%$ liquidity/mcap despite legacy flag name) |
| \`honeypot_proxy\` | $\\text{buy\\_24h} \\ge 20 \\text{ and } \\text{sell\\_24h} = 0$ |
| \`wash_trade_proxy\` | $R_{\\text{tpw}} > \\texttt{max\\_trades\\_per\\_wallet}$ (default $150$), or $\\text{unique\\_wallet\\_24h} = 0 \\text{ with } \\text{trade\\_24h\\_count} > 0$ |

### Pass 2: Advanced hydration exclusions and warning flags

- **Auto-exclusions**: \`honeypot\` ($\\texttt{isHoneypot} = \\text{true}$), \`honeypot_tax\` ($\\text{transfer\\_fee\\_\\%} \\ge 90\\%$), \`rug_pull_risk\` ($\\texttt{lp\\_locked} = \\text{false}$ **and** any of mint active, freeze active, or \`mutableMetadata = true\`), plus caller caps \`dev_hold_over_limit\`, \`top10_over_limit\`, \`low_kol_buyers\`.
- **Warning-only flags** (kept in \`data.rows\`): \`high_transfer_tax\` ($10\\% \\le \\text{fee} < 90\\%$), \`high_dev_hold\` ($\\ge 10\\%$), \`top10_concentration\` ($\\ge 50\\%$).
- With \`--no-auto-filter\`, all rows stay in \`data.rows\` with \`excluded: false\` while preserving \`risk_flags\` and \`exclusion_reasons\`.`,
    stepDetails: [
      {
        step: "1 · `tokens`",
        operation: "market.token-list",
        mode: "All modes (`solana`, `bsc`, `base`, `ethereum`, `robinhood`)",
        maxCalls: "1",
        paramsSummary:
          "`sort_by` mapped to interval field (default `price_change_<interval>_percent`), `min_price_change_<interval>_percent` (default 50), `min_liquidity` (default 10000), `min_volume_<interval>_usd` (default 5000), optional market-cap/trade/holder/platform filters, `limit` (1..100, default 10), `offset` (default 0).",
        extractsAndUnits:
          "Market fields in USD, percentage change in percentage points, `buy_24h`/`sell_24h`/`trade_24h_count`/`unique_wallet_24h` as integers. Computes `liq_mcap_ratio` and `trades_per_wallet_24h`.",
        failureBehavior:
          "Failure aborts hydration and returns `partial` (exit `5`). Missing Pass-1 inputs are listed in `row.missing_fields` rather than triggering false passes.",
      },
      {
        step: "2 · `security`",
        operation: "token.security",
        mode: "`--mode advanced --with-security`",
        maxCalls: "`min(top, limit)`",
        paramsSummary: "`address` on the selected `chain`.",
        extractsAndUnits:
          "`creatorPercentage` and `top10HolderPercent` multiplied by 100 once (`0..100%`). `transferFeeBasisPoints / 100` when `<= 10000` (`0%` when `transferFeeEnable === false`; opaque EVM tax strings stay `null`). EVM `lpHolders` requires 100..101% locked total with zero unlocked positive balances and distinct addresses to resolve `lp_locked = true`.",
        failureBehavior:
          "Failed call appends to `data.missing`; `row.security`, `dev_hold_pct`, and `top10_holder_pct` remain `null`.",
      },
      {
        step: "3 · `top_traders`",
        operation: "token.top-traders",
        mode: "`--mode advanced` (`top > 0`)",
        maxCalls: "`min(top, limit)`",
        paramsSummary:
          '`time_frame` = surge interval (or `30m` fallback when interval is `1m` or `5m`), `sort_by: "volume"`, `sort_type: "desc"`, `limit: 10`, `offset: 0`.',
        extractsAndUnits:
          "Deduplicates `owner` wallets: `profitable_wallet_ratio` = `%` of sampled wallets with known `totalPnl > 0` (or `realizedPnl + unrealizedPnl > 0` when both exist). `kol_buyer_count` = count of sampled wallets tagged `kol` / `key_opinion_leader` / `influencer` with `tradeBuy > 0` (`null` when no KOL tags appear in the sample).",
        failureBehavior:
          "Missing PnL or absence of KOL tags yields `null` (recorded in `row.missing_fields`), never `0`.",
      },
      {
        step: "4 · `holder_profile`",
        operation: "token.holder-profile",
        mode: "`--mode advanced` on `solana` (unless `--no-holder-health`)",
        maxCalls: "`min(top, limit)`",
        paramsSummary: '`token_address`, `interval: "1h"`.',
        extractsAndUnits:
          "`row.holder_tags[tag] = { holder_count, percent_of_supply }` (`percent_of_supply` is already `0..100%`).",
        failureBehavior:
          "Skipped automatically on `bsc`, `base`, `ethereum`, and `robinhood` or with `--no-holder-health`.",
      },
    ],
    deepConclusion: `### Trader enrichment formulas

For the deduplicated trader sample $\\mathcal{W}$ ($|\\mathcal{W}| \\le 10$) and the subset $\\mathcal{W}_{\\text{pnl}} \\subseteq \\mathcal{W}$ with known total PnL $\\Pi_w$ (using $\\texttt{totalPnl}$, or $\\texttt{realizedPnl} + \\texttt{unrealizedPnl}$ when both are finite):

$$\\text{profitable\\_wallet\\_ratio} = \\begin{cases} \\dfrac{\\left|\\{w \\in \\mathcal{W}_{\\text{pnl}} : \\Pi_w > 0\\}\\right|}{|\\mathcal{W}_{\\text{pnl}}|} \\times 100 & \\text{if } |\\mathcal{W}_{\\text{pnl}}| > 0 \\\\[8pt] \\text{null} & \\text{if } |\\mathcal{W}_{\\text{pnl}}| = 0 \\end{cases}$$

For the subset $\\mathcal{W}_{\\text{kol}} \\subseteq \\mathcal{W}$ carrying a KOL tag (\`kol\`, \`key_opinion_leader\`, \`influencer\`):

$$\\text{kol\\_buyer\\_count} = \\begin{cases} \\left|\\{w \\in \\mathcal{W}_{\\text{kol}} : \\texttt{tradeBuy}_w > 0\\}\\right| & \\text{if } |\\mathcal{W}_{\\text{kol}}| > 0 \\text{ and all } \\texttt{tradeBuy}_w \\text{ are known} \\\\ \\text{null} & \\text{otherwise} \\end{cases}$$

### LP-lock verification rule (\`lpLocked\`)

1. If explicit boolean \`lpLocked\` or \`lockInfo.isLocked\` is present, use it.
2. Otherwise, inspect \`lpHolders[]\`:
   - If any row has \`is_locked === false\` with positive \`balance\` or \`percent\`, return \`false\`.
   - If \`lpHolders\` is non-empty, every address is valid and unique, every row has \`is_locked === true\`, and $100\\% \\le \\sum_i (100 \\cdot \\texttt{percent}_i) \\le 101\\%$, return \`true\`.
   - Otherwise return \`null\` (partial locked lists never prove the remaining LP is locked).`,
    answerChecklist: [
      "Report `data.chain` / `data.params`, `data.mcap_range`, `data.n_scanned`, `data.n_rows` (kept), `data.n_excluded`, `data.n_hydrated`, and `data.hydration_note`.",
      "List kept candidates from `data.rows[]` with `symbol`, `address`, `price_change_interval_pct`, `market_cap`, `volume_interval`, `liquidity`, `hydration_status`, `risk_flags`, and `missing_fields`.",
      "Summarize excluded tokens from `data.dropped[]` with each token's exact `reason` (`exclusion_reasons`).",
      "Call out any unevaluated caps from `data.scopeNotes` (for example `max_dev_hold_pct` without `--with-security`, or `1m`/`5m` screens using `30m` trader windows), plus `meta.coverage`, `data.missing`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Screen summary**: chain, interval, market-cap band, mode, counts (\`n_scanned\`, \`n_rows\`, \`n_excluded\`, \`n_hydrated\`), and \`hydration_note\`.
2. **Kept candidates table**: \`#\`, \`Symbol (Address)\`, \`Interval %\`, \`Market Cap\`, \`Interval Vol\`, \`Liquidity\`, \`Hydration / Flags\`. *(If \`n_rows = 0\`, state that no scanned candidates survived the filters.)*
3. **Advanced evidence highlights** *(omit in \`standard\` mode or when \`n_hydrated = 0\`)*: security flags, dev/top-10 %, sampled profitable-trader %, KOL buyers, and Solana holder cohorts; note any unhydrated rows when \`n_rows > top\`.
4. **Excluded rows summary** *(omit if \`n_excluded = 0\`)*: symbol, address, and \`reason\` from \`data.dropped\`.
5. **Coverage and CU footer**: \`data.missing\`, \`meta.retrievedAt\`, and \`meta.cu\` / \`data.cu_breakdown\`.`,
    workedInterpretation:
      "Ten Solana tokens matched the 1h surge and $50K-$5M market-cap band in Standard mode (50 CU), with zero Pass-1 structural exclusions. Because Standard mode skips contract security and trader/cohort hydration, run `--mode advanced --with-security --top 3` or `skill-token-dd-score` before treating any survivor as tradable.",
    skillRules: [
      "Remember that `--max-liq-mcap-ratio` (default `0.005`) enforces a **minimum** liquidity-to-market-cap floor ($L / \\text{MCap} \\ge 0.005$), retaining its legacy spec parameter name.",
      'Never describe unhydrated survivors (`hydration_status: "not_requested"` when `limit > top` or in `standard` mode) as having passed advanced security or trader checks.',
      "Never report `kol_buyer_count: null` as `0 KOL buyers`, and never substitute Solana `holder_tags.kol.holder_count` for `kol_buyer_count`.",
    ],
    doesNotProve: [
      "Surviving Pass-1 or Pass-2 filters does not prove a token is safe from a future rug pull, hidden contract exploit, or off-chain insider dump.",
      "`honeypot_proxy` and `wash_trade_proxy` are heuristic screening signals from 24h trade counts, not bytecode simulation or wash-trade proof.",
      "`profitable_wallet_ratio` measures at most 10 top-volume wallets on that token, not market-wide trader win rate.",
      "Exclusions are never backfilled from later pages; `n_rows = 0` means the first scanned page had no survivors, not necessarily the entire chain.",
    ],
    skillErrors: [
      "`UNSUPPORTED_CHAIN` on `arbitrum`: Token List V3 does not support Arbitrum; choose `solana`, `bsc`, `base`, `ethereum`, or `robinhood`.",
      "`INVALID_INPUT` (`with_security requires advanced mode`): add `--mode advanced` alongside `--with-security`.",
      "`INVALID_INPUT` when passing surge flags to `case skill-price-surge`: use `birdeye-cli price-surge [flags]` directly, or pass JSON via `birdeye-cli case skill-price-surge --price-surge '{...}'`.",
    ],
    related: [
      {
        skill: "`skill-token-dd-score`",
        whenToUse:
          "Run a full 5-pillar 0-100 due-diligence score and liquidity OHLC gate on a top Solana survivor.",
      },
      {
        skill: "`skill-kol-signal`",
        whenToUse:
          "Inspect full dated KOL buy/sell buckets on a Solana survivor instead of a 10-trader tag sample.",
      },
      {
        skill: "`skill-lp-analysis`",
        whenToUse:
          "Check whether a survivor's liquidity sits in one pool or declined over 4h snapshots.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.rows[]`",
        type: "`array`",
        meaning:
          "Surviving (or `--no-auto-filter` retained) `SurgeRow` items with market metrics, `security`, `holder_tags`, `trader_sample`, `risk_flags`, `exclusion_reasons`, `hydration_status`, and `missing_fields`.",
      },
      {
        path: "`data.dropped[]`",
        type: "`array`",
        meaning:
          "Excluded candidates with `{ symbol, address, reason, flags }`.",
      },
      {
        path: "`data.n_scanned` / `n_rows` / `n_excluded` / `n_hydrated`",
        type: "`integer`",
        meaning:
          "Page scan count, kept count, dropped count, and count of rows with >=1 non-empty enrichment payload.",
      },
      {
        path: "`data.cu_breakdown`",
        type: "`string[]`",
        meaning:
          'Compact per-step attempt tally such as `["token_list_v3=50", "security=30x3"]`.',
      },
    ],
  },

  "skill-smart-wallets": {
    mechanism:
      "Fetches Birdeye's 1d Smart Money token list (/smart-money/v1/token/list), collects 30d top traders (/defi/v2/tokens/top_traders) across 1 to 5 selected tokens to build a deduplicated wallet shortlist, and optionally hydrates shortlisted wallets with 30d PnL summaries, current holdings, and per-token PnL.",
    concept:
      "Bridge token-centric smart-money feeds into a concrete shortlist of Solana trader wallets. Birdeye's `/smart-money/v1/token/list` ranks tokens, not wallets; this skill takes up to 20 smart-money tokens (Step 1, 20 CU), queries the top 10 traders over 30d on the first `k = limit` (1..5, default 3) tokens (Step 2, $30k$ CU), and deduplicates wallet addresses in provider order. `fast` mode stops there (110 CU at `limit=3`). `standard` adds each shortlisted wallet's true 30d `duration_only` PnL summary (+$30k$ CU), and `deep` adds current holdings and per-token PnL pages (+$60k$ CU). Token-level trader PnL from Step 2 is never summed across tokens.",
    useWhen: [
      '"Find active wallets trading the Solana tokens that smart money is buying today."',
      '"Discover 3 smart-money candidate wallets and show their 30d wallet-wide PnL."',
      '"Run a deep smart-wallet discovery scan and show what each shortlisted wallet holds."',
      '"Seed a watchlist of Solana trader addresses from today\'s smart-money token flow."',
    ],
    disambiguation:
      "If the user already has a token address or wallet address in mind, ask: 'Do you want to discover new wallets across the market (`skill-smart-wallets`), see smart traders holding one specific token (`skill-smart-money-holders`), or profile a known wallet (`skill-smart-money-profile`)?'",
    notFor: [
      "Checking which smart traders currently hold one specific token mint: use `skill-smart-money-holders`.",
      "Profiling one known wallet's PnL, swaps, and net-worth curve: use `skill-smart-money-profile` or `skill-wallet-analysis`.",
      "Ranking a user-supplied list of 1 to 10 wallet addresses: use `skill-smart-money-leaderboard`.",
      "Scoring a single wallet 0-100 on alpha sustainability: use `skill-wallet-score`.",
    ],
    pipeline: [
      {
        step: "1 · `smart-tokens`",
        operation: "`market.smart-money` (`GET /smart-money/v1/token/list`)",
        inputFrom: 'CLI flag `--scan-limit` (capped at 20, `interval: "1d"`)',
        extracts:
          "Up to 20 tokens ranked by 1d smart-money activity (`smart_traders_no` desc)",
        feedsInto: "Step 2 token selector (`take = limit`, default 3)",
        mode: "`fast`, `standard`, `deep`",
        cu: "20",
      },
      {
        step: "2 · `traders`",
        operation: "`token.top-traders` (`GET /defi/v2/tokens/top_traders`)",
        inputFrom: "First `k = limit` (1..5) Solana tokens from `smart-tokens`",
        extracts:
          "Up to 10 top traders (`30d`, sorted by `realized_pnl` desc) per token -> deduplicated wallet shortlist",
        feedsInto:
          "`wallet-discovery` finding; Steps 3-5 wallet selector (`take = limit`)",
        mode: "`fast`, `standard`, `deep`",
        cu: "30 × k (default 90)",
      },
      {
        step: "3 · `pnl`",
        operation: "`portfolio.pnl-summary` (`GET /wallet/v2/pnl/summary`)",
        inputFrom: "First `m <= limit` deduplicated wallets from `traders`",
        extracts:
          "30d wallet-wide realized/unrealized PnL, win rate, and trade counts (`duration_only`)",
        feedsInto:
          "Wallet-level PnL metrics in `data.metrics` / `data.sources`",
        mode: "`standard` & `deep`",
        cu: "30 × m (default 90)",
      },
      {
        step: "4 · `holdings`",
        operation: "`portfolio.holdings` (`GET /wallet/v2/current-net-worth`)",
        inputFrom: "First `m <= limit` deduplicated wallets from `traders`",
        extracts:
          "Up to 100 current token holdings and USD net worth per wallet",
        feedsInto: "Portfolio exposure metrics in `data.sources`",
        mode: "`deep`",
        cu: "30 × m (default 90)",
      },
      {
        step: "5 · `pnl-details`",
        operation: "`portfolio.pnl-details` (`POST /wallet/v2/pnl/details`)",
        inputFrom: "First `m <= limit` deduplicated wallets from `traders`",
        extracts:
          "Up to 100 per-token PnL rows over `--duration` (default `30d`) per wallet",
        feedsInto: "Per-position PnL evidence in `data.sources`",
        mode: "`deep`",
        cu: "30 × m (default 90)",
      },
    ],
    stopRule:
      "`fast` mode (default `--skill-depth fast`) stops after Step 2 (`traders`). `standard` stops after Step 3 (`pnl`). `deep` runs all 5 steps.",
    totalCuNote:
      "At default `--limit 3`: Fast = 110 CU (4 calls), Standard = 200 CU (7 calls), Deep = 380 CU (13 calls). At max `--limit 5`: Fast = 170 CU, Standard = 320 CU, Deep = 620 CU.",
    modes: [
      {
        mode: "`fast` (`--skill-depth fast`, default)",
        calls: "1 + k (4 at k=3)",
        cu: "20 + 30k CU (110 CU at k=3)",
        evidence:
          "Deduplicated wallet shortlist + which smart-money tokens each wallet actively traded.",
      },
      {
        mode: "`standard` (`--skill-depth standard`)",
        calls: "1 + 2k (7 at k=3)",
        cu: "20 + 60k CU (200 CU at k=3)",
        evidence:
          "Adds wallet-wide 30d `duration_only` PnL summary and win rate per shortlisted wallet.",
      },
      {
        mode: "`deep` (`--skill-depth deep`)",
        calls: "1 + 4k (13 at k=3)",
        cu: "20 + 120k CU (380 CU at k=3)",
        evidence:
          "Adds current portfolio holdings (up to 100 assets) and per-token PnL breakdown (up to 100 positions).",
      },
    ],
    modeMatrix: {
      columns: ["`fast` (default)", "`standard`", "`deep`"],
      rows: [
        {
          step: "`smart-tokens` (`market.smart-money`)",
          cells: ["✅", "✅", "✅"],
          consequence: "Always runs; seeds token candidates.",
        },
        {
          step: "`traders` (`token.top-traders`)",
          cells: ["✅", "✅", "✅"],
          consequence:
            "Always runs; extracts and deduplicates candidate wallets.",
        },
        {
          step: "`pnl` (`portfolio.pnl-summary`)",
          cells: ["-", "✅", "✅"],
          consequence:
            "No wallet-wide PnL or win rate is available (only token-specific trader activity).",
        },
        {
          step: "`holdings` (`portfolio.holdings`)",
          cells: ["-", "-", "✅"],
          consequence: "Current token balances and net worth are omitted.",
        },
        {
          step: "`pnl-details` (`portfolio.pnl-details`)",
          cells: ["-", "-", "✅"],
          consequence:
            "Per-token PnL contribution breakdown across the wallet is omitted.",
        },
      ],
    },
    budgetNotes:
      "Total upper-bound CU for `--limit k` ($k \\in [1, 5]$): $20 + 30k$ (`fast`), $20 + 60k$ (`standard`), or $20 + 120k$ (`deep`). Use `--skill-depth fast` first (110 CU) when screening candidates, then run `skill-wallet-score` or `skill-smart-money-leaderboard` only on wallets worth investigating.",
    conclusionVariant:
      "Decision rules: Ordered Two-Stage Selection and Deduplication",
    conclusionSummary: `Wallet discovery applies deterministic bounded fan-out without summing incompatible PnL scopes:

1. **Token selection**: from up to $\\min(\\texttt{scanLimit}, 20)$ rows of \`/smart-money/v1/token/list\` (\`1d\`), take the first $k = \\texttt{limit}$ unique valid Solana mints in provider order.
2. **Wallet deduplication**: iterate through the fetched \`30d\` \`top_traders\` pages in token order, extract wallet key $w = \\texttt{owner} \\ ?? \\ \\texttt{wallet\\_address}$, record every seed token $t$ where $w$ appeared, and shortlist the first $m = \\min(|\\mathcal{W}_{\\text{unique}}|, k)$ unique wallets:
   $$\\mathcal{S}_{\\text{wallets}} = \\operatorname{take}_k\\!\\Bigl(\\operatorname{dedup}_{\\text{order}}\\{w \\in \\text{traders}(t_1) \\Vert \\dots \\Vert \\text{traders}(t_k)\\}\\Bigr)$$
3. **Scope isolation**: token-scoped trader PnL $\\Pi_{w,t}$ is never summed across $t \\in \\{t_1, \\dots, t_k\\}$; wallet-wide 30d PnL comes exclusively from Step 3 \`portfolio.pnl-summary\` (\`standard\` / \`deep\`).`,
    stepDetails: [
      {
        step: "1 · `smart-tokens`",
        operation: "market.smart-money",
        mode: "All modes",
        maxCalls: "1",
        paramsSummary:
          '`interval: "1d"`, `trader_style: "all"`, `sort_by: "smart_traders_no"`, `sort_type: "desc"`, `limit: min(20, scanLimit)`.',
        extractsAndUnits:
          "Array of smart-money tokens (accepts raw array or `{ data: [...] }` envelope). First `limit` Solana mints feed Step 2.",
        failureBehavior:
          "Empty or failed response halts dependent fan-out steps with `No eligible subjects in the fetched source pages`.",
      },
      {
        step: "2 · `traders`",
        operation: "token.top-traders",
        mode: "All modes",
        maxCalls: "`limit` (1..5, default 3)",
        paramsSummary:
          '`address` (each selected smart-money token), `time_frame: "30d"`, `sort_by: "realized_pnl"`, `sort_type: "desc"`, `limit: 10`.',
        extractsAndUnits:
          '`owner` wallet address, token-specific `realizedPnl` / `unrealizedPnl` / `volumeUsd`. Populates `findings[0]` (`kind: "wallet-discovery"`).',
        failureBehavior:
          'Partial failure on one token still deduplicates wallets from successful token pages and sets `meta.coverage = "partial"`.',
      },
      {
        step: "3 · `pnl`",
        operation: "portfolio.pnl-summary",
        mode: "`standard` & `deep`",
        maxCalls: "`limit` (1..5)",
        paramsSummary:
          '`wallet`, `duration: "30d"`, `pnl_method: pnlMethod` (`wac` | `net_cash`), `position_scope: "duration_only"`.',
        extractsAndUnits:
          "`summary.pnl.realized_profit_usd`, `unrealized_usd`, `counts.{total_trade, total_win, total_loss}`, `unique_tokens`.",
        failureBehavior:
          "Per-wallet failure records in `data.missing` without dropping other wallets.",
      },
      {
        step: "4 · `holdings`",
        operation: "portfolio.holdings",
        mode: "`deep`",
        maxCalls: "`limit` (1..5)",
        paramsSummary: '`wallet`, `limit: 100`, `sort_type: "desc"`.',
        extractsAndUnits:
          "Current token balances and USD values (low-liquidity tokens excluded upstream).",
        failureBehavior: "Recorded in `data.missing` on error.",
      },
      {
        step: "5 · `pnl-details`",
        operation: "portfolio.pnl-details",
        mode: "`deep`",
        maxCalls: "`limit` (1..5)",
        paramsSummary:
          '`wallet`, `duration` (default `30d`), `pnl_method`, `position_scope: "duration_only"`, `limit: 100`.',
        extractsAndUnits:
          "`tokens[]` per-position realized/unrealized PnL and cashflows.",
        failureBehavior: "Recorded in `data.missing` on error.",
      },
    ],
    deepConclusion: `### Cost scaling formula

For enrichment cap $k = \\texttt{limit} \\in \\{1, 2, 3, 4, 5\\}$:

$$\\text{CU}_{\\text{planned}}(k, \\text{depth}) = \\begin{cases} 20 + 30k & \\text{if } \\text{depth} = \\texttt{fast} \\\\ 20 + 60k & \\text{if } \\text{depth} = \\texttt{standard} \\\\ 20 + 120k & \\text{if } \\text{depth} = \\texttt{deep} \\end{cases}$$

If Step 1 returns $k_1 < k$ valid tokens or Step 2 yields $m < k$ unique wallets, actual requests and reserved CU scale down to $20 + 30k_1 + c_{\\text{wallet}} \\cdot m$.`,
    answerChecklist: [
      "Report `observedWallets` (unique traders seen across sampled token pages) and shortlisted wallet count (`wallets.length`) from `data.skillAnalysis.findings[0]`.",
      "List each shortlisted `wallet` alongside the smart-money `tokens` where it appeared as a 30d top trader.",
      "In `standard` or `deep` mode, report each shortlisted wallet's 30d realized/unrealized PnL and win rate (`pnl_method` and `duration_only` scope) from `data.sources`.",
      "In `deep` mode, summarize top current holdings and notable per-token PnL contributors; in `fast` mode, state explicitly that wallet-wide PnL was not fetched.",
      "Report `data.selections`, `meta.coverage`, `data.missing`, `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Discovery summary**: \`skillDepth\` (\`fast\` / \`standard\` / \`deep\`), seed tokens inspected, \`observedWallets\` seen, and shortlisted count.
2. **Shortlisted wallets table**: \`Wallet\`, \`Matched Smart-Money Tokens\`, and *(in \`standard\` / \`deep\` only)* \`30d Realized PnL\`, \`30d Unrealized PnL\`, \`30d Win Rate\`.
3. **Deep portfolio & position highlights** *(omit unless \`--skill-depth deep\`)*: top current holdings and largest 30d token winners/losers per wallet.
4. **Coverage and CU footer**: \`data.missing\`, \`meta.retrievedAt\`, and \`meta.cu\`.`,
    workedInterpretation:
      "Twenty-eight unique trader wallets were observed across the top 3 smart-money tokens, yielding 3 deduplicated candidates in provider order (`fast` mode, 110 CU). Re-run with `--skill-depth standard` or pass the 3 addresses to `skill-smart-money-leaderboard` before ranking their overall wallet profitability.",
    skillRules: [
      "Never call every shortlisted wallet a Birdeye-labeled 'smart money' wallet: they are top 30d traders of tokens currently on Birdeye's smart-money token list.",
      "Never sum a wallet's per-token trader PnL across two seed tokens into a wallet total.",
    ],
    doesNotProve: [
      "Appearing as a top trader on a smart-money token does not prove the wallet itself carries Birdeye's `smart_trader` label or is profitable across its entire portfolio.",
      "Provider-order deduplication across 1 to 5 tokens is a discovery sample, not a chain-wide leaderboard of Solana's most profitable wallets.",
      "Past 30d realized PnL on meme or smart-money tokens does not predict copy-trading returns after latency and slippage.",
      "Holdings and position pages in `deep` mode are bounded to 100 rows per wallet, not a complete historical census.",
    ],
    skillErrors: [
      "`No eligible subjects in the fetched source pages`: Step 1 returned no tokens (or `--min-liquidity` excluded all rows), skipping Steps 2-5 with exit code `5`.",
      "`CU_BUDGET_EXCEEDED` in `deep` mode (`380` to `620` CU): lower `--limit` (e.g. `--limit 2`) or switch to `--skill-depth standard` / `fast`.",
    ],
    related: [
      {
        skill: "`skill-smart-money-leaderboard`",
        whenToUse:
          "Rank the discovered wallets side by side on 7d/30d PnL percentile and win rate.",
      },
      {
        skill: "`skill-wallet-score`",
        whenToUse:
          "Compute a 0-100 four-component alpha score (30d/90d sustainability) on one shortlisted wallet.",
      },
      {
        skill: "`skill-smart-money-holders`",
        whenToUse:
          "Inspect `smart_trader`-labeled wallets currently holding one specific token.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0]`",
        type: "`object`",
        meaning:
          '`{ kind: "wallet-discovery", wallets: [{ wallet, tokens, sourceIds }], observedWallets, basis }`.',
      },
      {
        path: "`data.selections[]`",
        type: "`array`",
        meaning:
          'Audit trail of token selection (`from: ["smart-tokens"]`) and wallet selection (`from: ["traders"]`).',
      },
      {
        path: "`data.sources[]`",
        type: "`array`",
        meaning:
          "Raw payloads for `market.smart-money`, `token.top-traders`, and optional `portfolio.*` calls.",
      },
    ],
  },
};
