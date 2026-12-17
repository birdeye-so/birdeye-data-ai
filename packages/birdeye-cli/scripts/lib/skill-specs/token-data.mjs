// Detailed operational and decision-rule specifications for the 5 focused Token Data skills.
export const tokenDataSpecs = {
  "skill-token-security": {
    mechanism:
      "Executes a single Birdeye Token Security call (/defi/token_security) for a Solana mint and normalizes 9 contract, fee, and supply-concentration checks into an observed-vs-unknown table without inventing a safety score.",
    concept:
      'Answer \'does this Solana mint have active mint/freeze controls, transfer taxes, or heavy creator holdings?\' at minimum cost (1 call, 30 CU). The normalizer resolves Solana `ownerAddress` and `freezeAuthority` against Birdeye\'s Security Data Glossary (present `null` or all-ones freeze sentinel = revoked; absent = `unknown`), converts explicit Token-2022 `transferFeeBasisPoints` to `%`, scales `creatorPercentage` and `top10HolderPercent` fractions (`0..1`) by `100` once, and surfaces provider-reported `isHoneypot` and `lpLocked` booleans. Any absent field stays `unknown` (`status: "unknown"`), which marks `meta.coverage = "partial"` (exit code `5`) rather than passing silently.',
    useWhen: [
      '"Is <SOLANA_MINT> still mintable or freezeable?"',
      '"Does <SOLANA_MINT> charge a Token-2022 transfer fee or block transfers?"',
      '"Run a fast 30-CU contract risk checklist on <SOLANA_MINT> before deeper research."',
      '"How much supply does the creator hold on <SOLANA_MINT>?"',
    ],
    disambiguation:
      "If the user asks 'is this token safe to buy?', clarify: 'I can check its 9 on-chain contract flags in 30 CU (`skill-token-security`) or compute a full 5-pillar 0-100 risk score (`skill-token-dd-score`, 51 or 181 CU); which depth do you prefer?'",
    notFor: [
      "A 0-100 composite due-diligence score and letter grade: use `skill-token-dd-score`.",
      "Wallet-aggregated top-10/top-50 holder rankings and dev/sniper/bundler cohorts: use `skill-top-holder-analysis`.",
      "Combining contract security with price candlestick patterns: use `skill-contract-dd`.",
      "Tracking historical 4h USD liquidity changes: use `skill-rugcheck-audit` or `skill-lp-analysis`.",
    ],
    pipeline: [
      {
        step: "1 · `security`",
        operation: "`token.security` (`GET /defi/token_security`)",
        inputFrom: "`--address` (Solana mint)",
        extracts:
          "9 normalized checks: mint authority, freeze authority, mutable metadata, non-transferable, transfer fee %, reported honeypot, reported LP lock, creator %, top-10 token accounts %",
        feedsInto:
          "`Security observations` table (`checksObserved`, `checksUnknown`)",
        mode: "Default (single mode, fixed source)",
        cu: "30",
      },
    ],
    stopRule:
      "Single-step fixed pipeline: stops after 1 `token.security` request (rejects `--step-overrides`).",
    totalCuNote: "30 CU fixed before retries.",
    modes: [
      {
        mode: "Default (single-step checklist)",
        calls: "1",
        cu: "30 CU",
        evidence:
          "All 9 normalized Solana security and supply-share observations.",
      },
    ],
    modeMatrix: {
      columns: ["Default (30 CU)"],
      rows: [
        {
          step: "1 · `security` (`token.security`)",
          cells: ["✅"],
          consequence: "Always runs; fixed single-call contract.",
        },
      ],
    },
    budgetNotes:
      "Fixed 30 CU reservation. Ideal as a cheap 30-CU pre-screen inside a multi-command `--workflow` budget before running 181-CU `skill-token-dd-score` or 79/229-CU `skill-lp-analysis`.",
    conclusionVariant:
      "Decision rules: Nine-Check Normalization and Unknown-Preservation",
    conclusionSummary: `Each of the 9 rows in \`Security observations\` resolves deterministically to an observed value or \`null\` (\`status: "unknown"\`):

1. **Mint / Freeze authority** (\`securityControls\`): explicit \`mintable\`/\`isMintable\` or \`freezeable\` boolean first; else on Solana, present \`ownerAddress: null\` / \`freezeAuthority: null\` (or \`11111111111111111111111111111111\` for freeze) $\\Rightarrow \\text{false}$ (inactive), valid 32-byte address $\\Rightarrow \\text{true}$ (active), absent/malformed $\\Rightarrow \\text{null}$.
2. **Transfer fee $\\%$**:
   $$\\text{fee}_{\\,\\%} = \\begin{cases} 0 & \\text{if } \\texttt{transferFeeEnable} = \\text{false} \\\\ \\dfrac{\\text{bps}}{100} & \\text{if } 0 \\le \\text{bps} \\le 10000 \\\\ \\text{null} & \\text{otherwise (opaque or missing schedule)} \\end{cases}$$
   where $\\text{bps} = \\texttt{transferFeeData.transferFeeBasisPoints} \\ ?? \\ \\texttt{transferFeeData.currentTransferFee.transferFeeBasisPoints}$.
3. **Supply shares**: $\\text{Creator \\%} = 100 \\times \\texttt{creatorPercentage}$ and $\\text{Top-10 accounts \\%} = 100 \\times \\texttt{top10HolderPercent}$ for fractions in $[0, 1]$.
4. **Boolean observations**: \`mutableMetadata\`, \`nonTransferable\`, \`isHoneypot\`, and \`lpLocked ?? lockInfo.isLocked\` accept strict booleans only; absent fields remain \`null\`.`,
    stepDetails: [
      {
        step: "1 · `security`",
        operation: "token.security",
        mode: "Default",
        maxCalls: "1",
        paramsSummary:
          "`address` (Solana mint). Fixed source: `--step-overrides` is rejected.",
        extractsAndUnits:
          "Produces `summary.{checksObserved, checksUnknown}` (summing to 9) and the 9-row `Security observations` table.",
        failureBehavior:
          'Any check with `value === null` appends `<Check> unavailable` to `findings[0].missing`, setting `meta.coverage = "partial"` (exit `5`) when <9 fields are populated upstream.',
      },
    ],
    deepConclusion: `### Complete 9-check mapping table

| # | Check label | Upstream field(s) | Conversion / rule |
| ---: | --- | --- | --- |
| 1 | \`Mint authority active\` | \`mintable\`, \`isMintable\`, \`ownerAddress\` | Explicit bool; else Solana \`null -> false\`, valid pubkey \`-> true\`, absent \`-> null\` |
| 2 | \`Freeze authority active\` | \`freezeable\`, \`freezeAuthority\` | Explicit bool; else Solana \`null\` or \`111...111 -> false\`, valid pubkey \`-> true\`, absent \`-> null\` |
| 3 | \`Mutable metadata\` | \`mutableMetadata\` | Strict boolean or \`null\` |
| 4 | \`Non-transferable\` | \`nonTransferable\` | Strict boolean or \`null\` |
| 5 | \`Transfer fee · %\` | \`transferFeeEnable\`, \`transferFeeData\` | \`false -> 0%\`; \`0 <= bps <= 10000 -> bps / 100\`; else \`null\` |
| 6 | \`Reported honeypot\` | \`isHoneypot\` | Provider flag only (no swap simulation); strict boolean or \`null\` |
| 7 | \`Reported LP locked\` | \`lpLocked\`, \`lockInfo.isLocked\` | Provider flag only; strict boolean or \`null\` |
| 8 | \`Creator supply · %\` | \`creatorPercentage\` | Fraction $x \\in [0, 1] \\mapsto 100x$; else \`null\` |
| 9 | \`Top-10 token accounts · %\` | \`top10HolderPercent\` | Fraction $x \\in [0, 1] \\mapsto 100x$ (**token accounts**, not unique owner wallets) |`,
    answerChecklist: [
      "Report `summary.checksObserved` and `summary.checksUnknown` out of 9 checks from `data.skillAnalysis.findings[0].summary`.",
      "List all **observed** checks with their value and interpretation `basis` from `tables[0].rows`.",
      'Group and disclose all **unknown** checks (`status: "unknown"`), stating clearly that unknown does not mean safe or `0%`.',
      "Note that `Top-10 token accounts · %` counts SPL token accounts rather than owner wallets, and report `meta.retrievedAt` + `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Checklist summary**: token mint, \`checksObserved / 9 observed\`, \`checksUnknown unknown\`, and \`meta.retrievedAt\`.
2. **Security observations table**: \`Check\`, \`Observed Value\`, \`Status\` (\`observed\` / \`unknown\`), and \`Basis\`.
3. **Coverage & CU footer**: reminder that provider-reported honeypot/LP flags are not live sell simulations, \`meta.coverage\`, and \`meta.cu\` (30 CU).`,
    workedInterpretation:
      "On PUMP, 4 of 9 checks were observed: mint and freeze authorities are revoked (`no`), creator holds `0.0%`, and top-10 token accounts hold `59.4%`. The remaining 5 fields (including mutable metadata, transfer fee, honeypot, and LP lock) were not populated by the provider for this mint and must stay labeled `unknown`.",
    skillRules: [
      "Never translate `checksUnknown > 0` into '5 checks passed' or emit a manual pass/fail safety verdict.",
      "Do not relabel `Top-10 token accounts · %` as 'top 10 wallets'; use `skill-top-holder-analysis` for wallet-level concentration.",
    ],
    doesNotProve: [
      "Inactive mint and freeze authorities do not prove a token can be sold or that liquidity cannot be pulled.",
      "`Reported honeypot: false` or `unknown` is an upstream metadata flag, not an on-chain swap simulation.",
      "`Creator supply: 0.0%` only checks the deployer address, not tokens transferred to related insider or bundler wallets.",
      "SPL token-account concentration can include AMM pool vaults or program escrow accounts alongside user accounts.",
    ],
    skillErrors: [
      "Exit code `5` (`partial`): normal on Solana SPL tokens whenever optional Token-2022 or EVM-style fields (`isHoneypot`, `lpLocked`, `transferFeeData`) are `null` upstream; parse stdout JSON.",
      "`INVALID_INPUT` on `--step-overrides`: this skill locks its source contract; omit `--step-overrides`.",
    ],
    related: [
      {
        skill: "`skill-top-holder-analysis`",
        whenToUse:
          "Measure true owner-wallet top-10 concentration and `dev`/`sniper`/`bundler` cohorts.",
      },
      {
        skill: "`skill-token-dd-score`",
        whenToUse:
          "Combine security with holders, activity, liquidity OHLC, and smart money into a 0-100 score.",
      },
      {
        skill: "`skill-lp-analysis`",
        whenToUse: "Check pool depth and historical liquidity stability.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].summary`",
        type: "`object`",
        meaning: "`{ checksObserved: 0..9, checksUnknown: 0..9 }`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[0].rows[]`",
        type: "`array`",
        meaning:
          'Nine rows of `{ check, value, status ("observed" | "unknown"), basis, sourceId, retrievedAt }`.',
      },
      {
        path: "`data.skillAnalysis.findings[0].missing`",
        type: "`string[]`",
        meaning: "Names of checks whose upstream values were `null`.",
      },
    ],
  },

  "skill-token-stats": {
    mechanism:
      "Pairs Birdeye Token Overview (/defi/token_overview) with single-token Trade Data (/defi/v3/token/trade-data/single) to deliver a unified valuation snapshot and 1 to 8 rolling activity windows at 30 CU.",
    concept:
      "Give an instant, unit-normalized market card for a Solana token without paying for holder pages, candles, or scoring. Step 1 (`overview`, 18 CU) captures point-in-time price, market cap, FDV, USD liquidity, and total holder count. Step 2 (`activity`, 12 CU) fetches exact rolling buy/sell USD volumes, trade counts, price-change percentages, and active wallet counts across `--stats-frames` (default `1h,24h`, configurable across `1m,5m,15m,30m,1h,2h,4h,8h,24h`). Rolling windows are anchored to retrieval time and overlap (`1h` sits inside `24h`), so `--from/--to` is rejected at preflight and windows are never added together.",
    useWhen: [
      '"Give me a full market snapshot of <SOLANA_MINT>: price, market cap, FDV, liquidity, and holders."',
      '"Compare the last 1h of buy/sell volume and active wallets on <SOLANA_MINT> against the last 24h."',
      '"How many trades and unique wallets hit <SOLANA_MINT> across 5m, 1h, 4h, and 24h?"',
    ],
    disambiguation:
      "If the user asks for token volume or activity over a specific past date range (for example 'yesterday from 12:00 to 18:00 UTC'), ask: 'Token Stats only reads live rolling windows ending now; would you like rolling stats (`skill-token-stats`) or historical OHLCV candles for that dated window (`skill-kline-pattern`)?'",
    notFor: [
      "Historical candlestick charts, support/resistance, or arbitrary dated `--from/--to` price/volume series: use `skill-kline-pattern`.",
      "Evaluating contract security flags or composite 0-100 due-diligence risk: use `skill-token-security` or `skill-token-dd-score`.",
      "Breaking liquidity down across individual DEX pools: use `skill-lp-analysis`.",
      "Seeing which specific wallets drove the volume: use `skill-top-trader-analysis` or `skill-kol-signal`.",
    ],
    pipeline: [
      {
        step: "1 · `overview`",
        operation: "`token.overview` (`GET /defi/token_overview`)",
        inputFrom: "`--address`",
        extracts:
          "`symbol`, `priceUsd`, `marketCapUsd`, `fdvUsd`, `liquidityUsd`, `holders`",
        feedsInto: "`summary` & `Token snapshot` table",
        mode: "Default (fixed 2-step pipeline)",
        cu: "18",
      },
      {
        step: "2 · `activity`",
        operation:
          "`token.trade-data` (`GET /defi/v3/token/trade-data/single`)",
        inputFrom:
          "`--address`, `--stats-frames` (1..8 unique frames, default `1h,24h`)",
        extracts:
          "Per-frame `priceChangePct`, `volumeUsd`, `buyUsd`, `sellUsd`, `trades` (`trade_<f>`), `activeWallets` (`unique_wallet_<f>`)",
        feedsInto: "`Rolling activity windows` table",
        mode: "Default (fixed 2-step pipeline)",
        cu: "12",
      },
    ],
    stopRule:
      "Runs both steps sequentially (2 calls, 30 CU total); rejects `--step-overrides` and `--from/--to`.",
    totalCuNote:
      "30 CU fixed before retries (18 CU `token.overview` + 12 CU `token.trade-data`), regardless of whether 1 or 8 `--stats-frames` are requested.",
    modes: [
      {
        mode: "Default (`--stats-frames 1h,24h` or 1..8 custom frames)",
        calls: "2",
        cu: "30 CU",
        evidence:
          "Valuation/holder snapshot + side-by-side rolling buy/sell/trade/wallet activity tables.",
      },
    ],
    modeMatrix: {
      columns: ["Default (2 calls, 30 CU)"],
      rows: [
        {
          step: "1 · `overview` (`token.overview`)",
          cells: ["✅"],
          consequence:
            "Supplies point-in-time valuation, liquidity, and holder count (18 CU).",
        },
        {
          step: "2 · `activity` (`token.trade-data`)",
          cells: ["✅"],
          consequence:
            "Supplies requested rolling activity frames `1m..24h` in one 12 CU call.",
        },
      ],
    },
    budgetNotes:
      "Requesting additional frames in `--stats-frames` (up to all 8: `1m,5m,15m,30m,1h,2h,4h,24h`) costs the same 12 CU on `token.trade-data` (30 CU total).",
    conclusionVariant:
      "Decision rules: Rolling-Window Alignment and Non-Additivity",
    conclusionSummary: `The report aligns two distinct Birdeye endpoints without conflating field names or adding nested windows:

- **Wire field mapping** on \`/defi/v3/token/trade-data/single\` for frame $f \\in \\{\\texttt{1m}, \\texttt{5m}, \\texttt{15m}, \\texttt{30m}, \\texttt{1h}, \\texttt{2h}, \\texttt{4h}, \\texttt{8h}, \\texttt{24h}\\}$:
  - Price change: $\\texttt{price\\_change\\_}f\\texttt{\\_percent}$ (percentage points)
  - Volumes (USD): $V_f = \\texttt{volume\\_}f\\texttt{\\_usd}$, $V_{\\text{buy},f} = \\texttt{volume\\_buy\\_}f\\texttt{\\_usd}$, $V_{\\text{sell},f} = \\texttt{volume\\_sell\\_}f\\texttt{\\_usd}$
  - Counts: $T_f = \\texttt{trade\\_}f$ *(note: \`trade_<f>_count\` belongs to Token List V3, not Trade Data)*, $W_f = \\texttt{unique\\_wallet\\_}f$
- **Nested window invariant**: for $f_1 < f_2$ (e.g. $\\text{1h} \\subset \\text{24h}$), the 1h interval is a subset of the 24h interval; never compute $V_{1\\text{h}} + V_{24\\text{h}}$. To compare pace, compare hourly run-rate $V_{1\\text{h}}$ against $V_{24\\text{h}} / 24$.
- **Valuation separation**: when \`marketCapUsd\` is \`null\` (circulating supply unknown upstream), keep it \`null\` rather than substituting \`fdvUsd\`.`,
    stepDetails: [
      {
        step: "1 · `overview`",
        operation: "token.overview",
        mode: "Default",
        maxCalls: "1",
        paramsSummary:
          "`address` (no `includes=money_flow`, so base 18 CU applies).",
        extractsAndUnits:
          "`price` (USD), `marketCap` (USD), `fdv` (USD), `liquidity` (USD), `holder` (provider holder count).",
        failureBehavior:
          "Missing `priceUsd`, `marketCapUsd`, `liquidityUsd`, or `holders` appends `<field> unavailable` to `missing`.",
      },
      {
        step: "2 · `activity`",
        operation: "token.trade-data",
        mode: "Default",
        maxCalls: "1",
        paramsSummary:
          '`address`, `frames: statsFrames` (1..8 unique frames, default `["1h", "24h"]`), `ui_amount_mode: "raw"`.',
        extractsAndUnits:
          "Per-frame USD volumes, percentage price change, integer trade count, and active unique wallets.",
        failureBehavior:
          'Missing `<frame> volume` or `<frame> trade count` is recorded in `findings[0].missing` (`status: "partial"`).',
      },
    ],
    deepConclusion: `### Derived pace comparison (for agent commentary)

When both \`1h\` and \`24h\` windows are present and $V_{24\\text{h}} > 0$, you may contextualize recent activity acceleration via the 1h-to-24h average hourly pace ratio:

$$\\text{Pace}_{1\\text{h}/24\\text{h}} = \\frac{V_{1\\text{h}}}{V_{24\\text{h}} / 24} = \\frac{24 \\cdot V_{1\\text{h}}}{V_{24\\text{h}}}, \\qquad \\text{NetBuy}_f = V_{\\text{buy},f} - V_{\\text{sell},f}$$

Here $\\text{NetBuy}_f$ is the difference between taker-buy and taker-sell USD volume on AMMs (not net external capital inflow into the token).`,
    answerChecklist: [
      "Report `symbol`, `address`, `priceUsd`, `marketCapUsd`, `fdvUsd`, `liquidityUsd`, and `holders` from `data.skillAnalysis.findings[0].summary` / `tables[0]`.",
      "Present the `Rolling activity windows` table (`tables[1]`) showing `frame`, `priceChangePct`, `volumeUsd`, `buyUsd`, `sellUsd`, `trades`, and `activeWallets` separately per window.",
      "Flag any `missing` fields (for example `marketCapUsd unavailable`) rather than substituting `fdvUsd` or `0`.",
      "Report distinct retrieval timestamps if Steps 1 and 2 differ, `meta.coverage`, and `meta.cu` (30 CU).",
    ],
    displayTemplate: `Use this fixed section order:
1. **Token snapshot**: symbol, mint address, price (USD), market cap (USD), FDV (USD), liquidity (USD), and holder count.
2. **Rolling activity windows table**: one row per requested frame (\`Window\`, \`Price %\`, \`Volume USD\`, \`Buy USD\`, \`Sell USD\`, \`Trades\`, \`Active Wallets\`), noting windows overlap.
3. **Coverage and CU footer**: \`missing\` fields (omit list if empty), \`meta.retrievedAt\`, and \`meta.cu\` (30 CU).`,
    workedInterpretation:
      "PUMP trades at $0.00434 ($1.78B market cap, $3.58B FDV, $45.12M liquidity, 426,562 holders), with $870.81K 1h volume (+1.6% price) inside $45.17M 24h volume (-2.0% price). Because 1h is nested inside 24h, the 1h pace ($870.81K/h) is slower than the 24h hourly average ($1.88M/h).",
    skillRules: [
      "Never add `volumeUsd`, `trades`, or `activeWallets` across multiple rows of `Rolling activity windows`.",
      "Reject `--from` and `--to` queries on this skill rather than pretending rolling frames cover a historical date.",
    ],
    doesNotProve: [
      "Higher buy USD than sell USD (`buyUsd > sellUsd`) measures directional swap volume, not net capital locked or guaranteed price appreciation.",
      "High `holders` count can include dust wallets or airdrop recipients and does not prove organic community distribution.",
      "Point-in-time `liquidityUsd` is aggregate USD value across pools, not an executable zero-slippage swap quote.",
      "Market cap and trade volume provide no contract security guarantee.",
    ],
    skillErrors: [
      "`INVALID_INPUT` (`Token Stats uses rolling statsFrames, not historical from/to`): remove `--from` and `--to`, or switch to `skill-kline-pattern` for historical candles.",
      "`INVALID_INPUT` (`Stats frames must be unique`): remove duplicate frame names in `--stats-frames`.",
    ],
    related: [
      {
        skill: "`skill-kline-pattern`",
        whenToUse:
          "Need historical OHLCV candles, chart pattern classification, or a dated `--from/--to` window.",
      },
      {
        skill: "`skill-token-security`",
        whenToUse: "Add a 30-CU contract risk check alongside market stats.",
      },
      {
        skill: "`skill-top-trader-analysis`",
        whenToUse:
          "See which top 10 wallets generated the observed trading volume.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].summary`",
        type: "`object`",
        meaning:
          "`{ address, symbol, priceUsd, marketCapUsd, fdvUsd, liquidityUsd, holders, sourceId, retrievedAt }`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[0]`",
        type: "`object`",
        meaning: "`Token snapshot` key-value metric rows.",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[1]`",
        type: "`object`",
        meaning: "`Rolling activity windows` rows keyed by `frame`.",
      },
    ],
  },

  "skill-top-holder-analysis": {
    mechanism:
      "Queries Birdeye Holder Distribution (/holder/v1/distribution) in owner-wallet top-N mode (10 to 50 wallets) to measure top-1 and top-10 wallet supply concentration, and in full depth adds labeled cohort context (/token/v1/holder-profile).",
    concept:
      "Measure true owner-wallet concentration on a Solana token rather than SPL token-account concentration. A single whale or exchange can split balances across multiple SPL token accounts, and `token.security.top10HolderPercent` counts token accounts (often including pool vaults). This skill requests `/holder/v1/distribution` with `address_type=wallet, mode=top, offset=0` for `--top-n` (`10..50`, default `50`) at 30 CU (`core`), verifying 10 distinct valid top rows before emitting `top10SupplyPct`. Adding `--depth full` (+30 CU, 60 CU total) appends Birdeye's labeled cohort breakdown (`dev`, `sniper`, `bundler`, `insider`, `smart_trader`, `whales`, `kol`).",
    useWhen: [
      '"Who are the top 10 holder wallets of <SOLANA_MINT>, and how much supply do they control?"',
      '"Show the top 50 holder wallets of <SOLANA_MINT> and check whether snipers or bundlers hold supply."',
      '"How concentrated is wallet ownership on <SOLANA_MINT>?"',
    ],
    disambiguation:
      "If the user asks about 'holders' and specifically mentions smart-money PnL or dev/sniper cohorts, ask: 'Do you want overall largest holder wallets + cohort shares (`skill-top-holder-analysis`, `--depth full`) or individual `smart_trader` positions and activity (`skill-smart-money-holders`)?'",
    notFor: [
      "Listing individual `smart_trader` positions with average entry price, PnL, and timeline activity: use `skill-smart-money-holders`.",
      "Ranking active buyers/sellers by trading volume or realized PnL over 24h/7d: use `skill-top-trader-analysis`.",
      "Checking mint/freeze contract authorities: use `skill-token-security`.",
    ],
    pipeline: [
      {
        step: "1 · `distribution`",
        operation:
          "`token.holder-distribution` (`GET /holder/v1/distribution`)",
        inputFrom: "`--address`, `--top-n` (`10..50`, default `50`)",
        extracts:
          "Ranked owner wallets (`holding`, `supplyPct`), segment `percent_of_supply`, `top1SupplyPct`, `top10SupplyPct`",
        feedsInto: "`summary` & `Holder wallets · fetched page` table",
        mode: "`core` & `full`",
        cu: "30",
      },
      {
        step: "2 · `profile`",
        operation: "`token.holder-profile` (`GET /token/v1/holder-profile`)",
        inputFrom: "`--address` (`interval=1h`)",
        extracts:
          "Labeled cohort `holder_count` and `percent_of_supply` (`dev`, `sniper`, `bundler`, `insider`, `smart_trader`, `whales`, `kol`)",
        feedsInto: "`Holder cohorts · can overlap` table",
        mode: "`full` (`--depth full`)",
        cu: "30",
      },
    ],
    stopRule:
      "`core` depth (default `--depth core`) stops after Step 1 (`distribution`). `full` depth runs both steps.",
    totalCuNote:
      "Core: 30 CU (1 call). Full (`--depth full`): 60 CU (2 calls).",
    modes: [
      {
        mode: "`core` (`--depth core`, default)",
        calls: "1",
        cu: "30 CU",
        evidence:
          "Top 10..50 owner wallets, exact token balances, top-1 %, top-10 %, and top-N segment share.",
      },
      {
        mode: "`full` (`--depth full`)",
        calls: "2",
        cu: "60 CU",
        evidence:
          "Adds Birdeye labeled cohort holder counts and supply percentages.",
      },
    ],
    modeMatrix: {
      columns: ["`core` (30 CU, default)", "`full` (60 CU)"],
      rows: [
        {
          step: "1 · `distribution` (`token.holder-distribution`)",
          cells: ["✅", "✅"],
          consequence:
            "Always runs; supplies top-N wallet table and top-1/top-10 concentration.",
        },
        {
          step: "2 · `profile` (`token.holder-profile`)",
          cells: ["-", "✅"],
          consequence:
            "Labeled cohort breakdown (`dev`, `sniper`, `bundler`, `insider`, etc.) is omitted.",
        },
      ],
    },
    budgetNotes:
      "Changing `--top-n` between `10` and `50` stays within one single 30 CU page on `/holder/v1/distribution`. Add `--depth full` (+30 CU) only when cohort labels (`dev`, `sniper`, `bundler`, `insider`) are relevant.",
    conclusionVariant:
      "Decision rules: Top-Wallet Concentration Validity and Non-Overlapping Cohorts",
    conclusionSummary: `### Concentration validation rule

Let returned rows be $(w_1, p_1), \\dots, (w_m, p_m)$ where $p_i = \\texttt{percent\\_of\\_supply}_i \\in [0, 100]$ (already in percentage units; never multiply by 100). Define validity indicator:

$$\\text{validTop} \\iff (\\texttt{mode} = \\texttt{top}) \\land (\\texttt{address\\_type} = \\texttt{wallet}) \\land (\\texttt{offset} = 0) \\land (|\\{w_1, \\dots, w_m\\}| = m)$$

$$\\text{top1SupplyPct} = \\begin{cases} p_1 & \\text{if } \\text{validTop} \\land m \\ge 1 \\\\ \\text{null} & \\text{otherwise} \\end{cases}, \\qquad \\text{top10SupplyPct} = \\begin{cases} \\sum_{i=1}^{10} p_i & \\text{if } \\text{validTop} \\land m \\ge 10 \\land \\sum_{i=1}^{10} p_i \\le 100 \\\\ \\text{null} & \\text{otherwise} \\end{cases}$$

Note that \`summary.segmentSupplyPct\` covers the entire requested \`top_n\` segment (for example top 50 wallets when \`--top-n 50\`), which is distinct from \`top10SupplyPct\`.`,
    stepDetails: [
      {
        step: "1 · `distribution`",
        operation: "token.holder-distribution",
        mode: "`core` & `full`",
        maxCalls: "1",
        paramsSummary:
          '`token_address`, `mode: "top"`, `address_type: "wallet"`, `top_n: topN` (`10..50`, default `50`), `include_list: true`, `limit: topN`, `offset: 0`.',
        extractsAndUnits:
          "`holders[].holding` (exact string preserved via `BigNumber`), `holders[].percent_of_supply` (`0..100%`), `summary.percent_of_supply` (`segmentSupplyPct`).",
        failureBehavior:
          "If fewer than 10 valid unique wallets return, `top10SupplyPct` stays `null` and `top-10 wallet concentration unavailable` is added to `missing`.",
      },
      {
        step: "2 · `profile`",
        operation: "token.holder-profile",
        mode: "`full`",
        maxCalls: "1",
        paramsSummary: '`token_address`, `interval: "1h"`.',
        extractsAndUnits:
          "`tags[]`: `{ tag, holder_count, percent_of_supply (0..100%) }`.",
        failureBehavior:
          'Failure marks `status: "partial"` while retaining Step 1\'s wallet table.',
      },
    ],
    deepConclusion: `### Wallet basis vs. token-account basis

- \`token.holder-distribution\` (\`address_type = "wallet"\`) aggregates SPL token accounts owned by the same wallet pubkey and expresses \`percent_of_supply\` against the provider's total supply denominator.
- \`token.security.top10HolderPercent\` measures individual SPL token accounts (and arrives as a \`0..1\` fraction). Never mix or subtract the two numbers without labeling their distinct denominators and grouping modes.
- Never divide \`holding\` by a total supply fetched from another endpoint at a different timestamp or Token-2022 UI-scale mode.`,
    answerChecklist: [
      "Report `basis` (`wallet`), `observedWallets`, `top1SupplyPct`, `top10SupplyPct`, and `segmentSupplyPct` (labeling which `--top-n` segment it covers) from `findings[0].summary`.",
      "Show the top ranked holder wallets (`rank`, `wallet`, `holding`, `supplyPct`) from `tables[0]`.",
      "When `--depth full` ran, present `Holder cohorts · can overlap` (`tables[1]`) and remind the user that tags overlap and cannot be summed.",
      "Report `pagination` (`hasMore`), `missing`, `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Concentration headline**: mint address, \`wallet\` basis, \`top1SupplyPct\`, \`top10SupplyPct\`, and \`top-N segmentSupplyPct\` (\`observedWallets\` rows).
2. **Top holder wallets table**: \`Rank\`, \`Wallet\`, \`Holding (Tokens)\`, \`Supply Share %\`.
3. **Labeled holder cohorts** *(omit when \`--depth core\`)*: \`Cohort\`, \`Holders\`, \`Supply %\` (with non-additivity note).
4. **Coverage and CU footer**: \`pagination\`, \`missing\`, \`meta.retrievedAt\`, and \`meta.cu\`.`,
    workedInterpretation:
      "The single largest wallet holds 27.81% of PUMP and the top 10 wallets control 59.4% overall, while full-depth cohort labels flag 5,985 bundlers and 3 snipers (`dev: 0`, `insider: 0`). Remember that the largest wallet on a Solana token is frequently an AMM pool authority, vesting vault, or exchange hot wallet rather than an individual whale.",
    skillRules: [
      "Never label `segmentSupplyPct` (e.g. top-50 share) as `top10SupplyPct`.",
      "Never infer coordinated Sybil ownership from cohort labels alone, and never sum cohort percentages.",
    ],
    doesNotProve: [
      "A single wallet holding 25%+ of supply does not automatically mean an individual whale; AMM liquidity vaults, bonding curves, and lock/vesting programs appear as top holders unless excluded.",
      "Low `top10SupplyPct` does not rule out insider concentration split across hundreds of fresh or bundled wallets.",
      "Snapshot balances do not show whether top holders are accumulating or dumping (use `skill-smart-money-holders --depth full`, `skill-kol-signal`, or `skill-top-trader-analysis`).",
      "Shared Birdeye tags (`bundler`, `sniper`) do not prove two wallets belong to the same entity.",
    ],
    skillErrors: [
      "Partial result (`top-10 wallet concentration unavailable`): token has `< 10` total holders or returned duplicate/incomplete rows.",
      "`INVALID_INPUT` on `--top-n`: `--top-n` must be an integer between `10` and `50`.",
    ],
    related: [
      {
        skill: "`skill-smart-money-holders`",
        whenToUse:
          "Inspect exact wallet positions, PnL, and dated buy/sell timelines for `smart_trader` holders.",
      },
      {
        skill: "`skill-wallet-analysis`",
        whenToUse:
          "Deep-dive one large whale wallet discovered in the top-holders list.",
      },
      {
        skill: "`skill-lp-analysis`",
        whenToUse:
          "Cross-check pool addresses so AMM liquidity pools are distinguished from individual holders.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].summary`",
        type: "`object`",
        meaning:
          "`{ basis, segmentSupplyPct, observedWallets, top1SupplyPct, top10SupplyPct }`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[0]`",
        type: "`object`",
        meaning:
          "`Holder wallets · fetched page` (`rank`, `wallet`, `holding`, `supplyPct`).",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[1]`",
        type: "`object` (optional)",
        meaning:
          "`Holder cohorts · can overlap` (`tag`, `holder_count`, `percent_of_supply`) in `--depth full`.",
      },
    ],
  },

  "skill-top-trader-analysis": {
    mechanism:
      "Fetches up to 10 ranked traders of a Solana token over a chosen relative window (30m to all_time) via Birdeye Top Traders (/defi/v2/tokens/top_traders), separating USD buy/sell volume, realized vs. unrealized token PnL, and remaining token holdings.",
    concept:
      'Identify which wallets drove volume or extracted the most profit on one specific Solana token during a relative window (`30m` up to `all_time`, default `24h`) in a single 30 CU request. Users choose `--trader-sort` (`volume_usd`, `trade`, `total_pnl`, `realized_pnl`, `unrealized_pnl`, or `hold_volume`). The normalizer keeps USD trade flows (`buyUsd`, `sellUsd`, `volumeUsd`), realized vs. unrealized PnL (`realizedPnlUsd`, `unrealizedPnlUsd`), and current token balance (`holdingUsd`, `holdingTokens`) distinct, and tags every figure with `pnlScope: "this token only"` so single-token windfalls are never mistaken for overall wallet skill.',
    useWhen: [
      '"Who made the most realized profit trading <SOLANA_MINT> in the last 24 hours?"',
      '"Show the top 10 wallets by USD trading volume on <SOLANA_MINT> over the last 7 days."',
      '"Which top traders of <SOLANA_MINT> still hold a position right now?"',
      '"Who are the all-time biggest PnL winners on <SOLANA_MINT>?"',
    ],
    disambiguation:
      "If the user asks for 'top traders on <TOKEN>' without saying whether to rank by volume or profit, ask: 'Should I rank traders by USD volume (`--trader-sort volume_usd`, default) or by realized profit (`--trader-sort realized_pnl`)?'",
    notFor: [
      "Evaluating a trader wallet's overall portfolio PnL, win rate, or copy-trade alpha across all tokens: use `skill-wallet-analysis` or `skill-wallet-score`.",
      "Finding the largest passive holders regardless of recent trading: use `skill-top-holder-analysis`.",
      "Tracking KOL cohort buy/sell net flow (Top Traders tag filter does not support `kol`): use `skill-kol-signal`.",
      "Discovering smart-money wallets across the whole market without a specific token: use `skill-smart-wallets`.",
    ],
    pipeline: [
      {
        step: "1 · `traders`",
        operation: "`token.top-traders` (`GET /defi/v2/tokens/top_traders`)",
        inputFrom:
          "`--address`, `--trader-window` (default `24h`), `--trader-sort` (default `volume_usd`), `--scan-limit` (capped at `10`)",
        extracts:
          "Up to 10 trader rows: `wallet` (`owner`), `volumeUsd`, `buyUsd`, `sellUsd`, `buyTrades`, `sellTrades`, `realizedPnlUsd`, `unrealizedPnlUsd`, `holdingTokens`, `holdingUsd`, `labels`",
        feedsInto: "`Top traders · token-specific results` table",
        mode: "Default (single-step fixed pipeline)",
        cu: "30",
      },
    ],
    stopRule:
      "Single-step fixed pipeline: stops after 1 `token.top-traders` call (max 10 rows per request; rejects `--from/--to` and `--step-overrides`).",
    totalCuNote: "30 CU fixed before retries.",
    modes: [
      {
        mode: "Default (`--trader-window 24h --trader-sort volume_usd`)",
        calls: "1",
        cu: "30 CU",
        evidence:
          "Up to 10 ranked traders on the queried token with buy/sell USD, realized/unrealized PnL, holdings, and Birdeye tags.",
      },
    ],
    modeMatrix: {
      columns: ["Default (30 CU)"],
      rows: [
        {
          step: "1 · `traders` (`token.top-traders`)",
          cells: ["✅"],
          consequence:
            "Always runs; capped at 10 rows by the upstream `/defi/v2/tokens/top_traders` endpoint.",
        },
      ],
    },
    budgetNotes:
      "Fixed 30 CU per run. Follow up on 1 to 3 interesting `owner` wallets using `skill-wallet-score` (120-190 CU) or `skill-smart-money-leaderboard` (90 CU/wallet) to verify wallet-wide consistency.",
    conclusionVariant:
      "Decision rules: Token-Scoped PnL and Ranking Accounting",
    conclusionSummary: `### Ranking and accounting separation

1. **Window constraint**: \`--trader-window\` accepts 16 relative windows $\\{\\texttt{30m}, \\texttt{1h}, \\texttt{2h}, \\texttt{4h}, \\texttt{6h}, \\texttt{8h}, \\texttt{12h}, \\texttt{24h}, \\texttt{2d}, \\texttt{3d}, \\texttt{7d}, \\texttt{14d}, \\texttt{30d}, \\texttt{60d}, \\texttt{90d}, \\texttt{all\\_time}\\}$. Arbitrary Unix \`--from/--to\` timestamps are rejected at preflight.
2. **Sort basis**:
   - \`volume_usd\`: total USD turnover ($\\texttt{volumeBuyUSD} + \\texttt{volumeSellUSD}$); high turnover frequently identifies MEV, arbitrage, or market-making bots with negative realized PnL.
   - \`realized_pnl\` / \`unrealized_pnl\` / \`total_pnl\`: token-specific USD profit over the window.
   - \`hold_volume\`: current token balance held by traders active in the window.
3. **Strict scope rule**: $\\Pi_{w, \\text{token}}$ applies solely to this mint. Current \`holdingUsd\` is a point-in-time balance and does not prove the tokens were bought inside \`traderWindow\`.`,
    stepDetails: [
      {
        step: "1 · `traders`",
        operation: "token.top-traders",
        mode: "Default",
        maxCalls: "1",
        paramsSummary:
          '`address`, `time_frame: traderWindow` (default `24h`), `sort_by: traderSort` (default `volume_usd`), `sort_type: "desc"`, `limit: min(10, scanLimit)`.',
        extractsAndUnits:
          "Maps `owner -> wallet`, `volumeUsd`, `volumeBuyUSD -> buyUsd`, `volumeSellUSD -> sellUsd`, `realizedPnl -> realizedPnlUsd` (signed USD), `unrealizedPnl -> unrealizedPnlUsd` (signed USD), `holdVolume -> holdingTokens`, `holdVolumeUsd -> holdingUsd`, `tags -> labels`.",
        failureBehavior:
          'Upstream failure appends `Trader source unavailable` to `missing` (`status: "partial"`). `has_more === true` appends pagination truncation notice.',
      },
    ],
    deepConclusion: `### Why high-volume top traders often show negative realized PnL

When \`--trader-sort volume_usd\` (the default) is active, the top ranks on high-volume Solana tokens are typically sandwich/arbitrage bots or high-frequency market makers executing thousands of two-sided swaps with tight spreads or fee drag. Switch explicitly to \`--trader-sort realized_pnl\` or \`--trader-sort total_pnl\` whenever the user's question is about *profitable* traders rather than *active* traders.`,
    answerChecklist: [
      'Report `window` (`traderWindow`), `ranking` (`traderSort`), `observedTraders`, and `pnlScope: "this token only"` from `findings[0].summary`.',
      "Render the ranked trader table (`rank`, `wallet`, `volumeUsd`, `buyUsd`, `sellUsd`, `realizedPnlUsd`, `unrealizedPnlUsd`, `holdingUsd`, and `labels` when present).",
      "Highlight whether top traders still hold (`holdingUsd > 0`) or have fully exited (`$0.00`).",
      "Report pagination (`limit <= 10`, `hasMore`), `meta.retrievedAt`, and `meta.cu` (30 CU).",
    ],
    displayTemplate: `Use this fixed section order:
1. **Ranking summary**: token mint, relative \`window\`, \`ranking\` sort field, \`observedTraders\` (max 10), and token-only PnL scope notice.
2. **Top traders table**: \`#\`, \`Wallet\`, \`Volume USD\`, \`Buy USD\`, \`Sell USD\`, \`Realized PnL\`, \`Unrealized PnL\`, \`Current Holding USD\`, \`Tags\`.
3. **Coverage and CU footer**: 10-trader single-page limit note, \`missing\` items, \`meta.retrievedAt\`, and \`meta.cu\` (30 CU).`,
    workedInterpretation:
      "Sorted by 24h USD volume on PUMP, the top two wallets traded $3.01M and $2.08M yet booked -$7.72K and -$7.13K in realized PnL while still holding $412K and $310K (typical of market-making or high-turnover flow). Re-run with `--trader-sort realized_pnl` if you want directional winners instead of volume leaders.",
    skillRules: [
      "Match `--trader-sort` to user intent: use `realized_pnl` or `total_pnl` for 'most profitable traders' and `volume_usd` for 'biggest / most active traders'.",
      "Always state that PnL applies to this token only.",
    ],
    doesNotProve: [
      "Highest trading volume does not imply profitability or smart-money alpha (MEV and wash-trade bots often top `volume_usd`).",
      "High realized profit on one token can come from an insider airdrop or zero-cost transfer rather than repeatable trading skill.",
      "Positive `holdingUsd` does not prove those tokens were purchased during `traderWindow`.",
      "A 10-row page does not capture collective retail or cohort net flow across thousands of wallets.",
    ],
    skillErrors: [
      "`INVALID_INPUT` (`Top Traders uses traderWindow, not historical from/to`): remove `--from`/`--to` and choose a relative `--trader-window` (`30m..all_time`).",
      "Note on `--scan-limit`: values above `10` (up to `50`) are accepted by the shared CLI flag but clamped to `10` by `/defi/v2/tokens/top_traders`.",
    ],
    related: [
      {
        skill: "`skill-wallet-score`",
        whenToUse:
          "Vet a profitable trader from this table across their full 30d/90d wallet history.",
      },
      {
        skill: "`skill-smart-money-holders`",
        whenToUse:
          "Focus specifically on Birdeye `smart_trader`-labeled holders and their hourly flow.",
      },
      {
        skill: "`skill-kol-signal`",
        whenToUse:
          "Measure KOL buy/sell flow (since `top_traders` tag filtering excludes `kol`).",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].summary`",
        type: "`object`",
        meaning:
          '`{ window, ranking, observedTraders, pnlScope: "this token only" }`.',
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[0].rows[]`",
        type: "`array`",
        meaning:
          "Up to 10 normalized trader objects (`rank`, `wallet`, `volumeUsd`, `buyUsd`, `sellUsd`, `buyTrades`, `sellTrades`, `realizedPnlUsd`, `unrealizedPnlUsd`, `holdingTokens`, `holdingUsd`, `labels`).",
      },
    ],
  },

  "skill-lp-analysis": {
    mechanism:
      "Lists up to 20 DEX pools for a Solana token (/defi/v2/markets), enriches 1 to 5 top pools with pair-level 24h USD volume and trade counts (/defi/v3/pair/overview/single), and in full depth adds 4h token-level liquidity and exit-liquidity history (/defi/v3/liquidity/history/token).",
    concept:
      "Answer 'where can this Solana token actually be traded, is liquidity concentrated in one pool, and is depth draining?' Core mode fetches up to 20 pools ranked by USD liquidity (Step 1, 25 CU), computes each pool's share *within that fetched page*, and hydrates the top `k = limit` (1..5, default 3) pools with verified USD 24h volume and trade counts (Step 2, $18k$ CU; 79 CU total at `limit=3`). Full mode (`--depth full`, +150 CU provisional, 229 CU total at `limit=3`) adds up to 100 4h snapshots of aggregate token `liquidity_usd` and `exit_liquidity_usd` across `[from, to]` and computes percentage change.",
    useWhen: [
      '"Where is <SOLANA_MINT> traded, and which DEX pool holds the most liquidity?"',
      '"Is <SOLANA_MINT>\'s liquidity concentrated in one pool or spread across Orca, Raydium, and Meteora?"',
      '"Track how total and exit liquidity on <SOLANA_MINT> changed over the last 24h or 7d."',
    ],
    disambiguation:
      "If the user asks about 'LP' without clarifying whether they mean token trading pools or an LP provider's fee yield / LP lock status, ask: 'This skill analyzes token DEX pools and historical USD depth (`skill-lp-analysis`); do you need pool depth/concentration, or contract LP-lock flags (`skill-token-security`)?'",
    notFor: [
      "Calculating a liquidity provider wallet's fee APR, LP rewards, or impermanent loss (not supported by registered endpoints).",
      "Generating executable swap quotes or price-impact slippage curves for an order size.",
      "Verifying on-chain LP locker contracts: use `skill-token-security` for reported `lpLocked` flags, and treat missing flags as unknown.",
    ],
    pipeline: [
      {
        step: "1 · `markets`",
        operation: "`token.markets` (`GET /defi/v2/markets`)",
        inputFrom:
          "`--address`, `--scan-limit` (capped at `20` pools, sorted by `liquidity` desc)",
        extracts:
          "Up to 20 pools (`address`, `dex`, `liquidityUsd`, `pageSharePct`, `volume24hProvider`) + `providerTotalPools`",
        feedsInto:
          "`Pool liquidity · fetched page` table; Step 2 pair selector (`take = limit`)",
        mode: "`core` & `full`",
        cu: "25",
      },
      {
        step: "2 · `pairs`",
        operation:
          "`market.pair-overview` (`GET /defi/v3/pair/overview/single`)",
        inputFrom:
          "First `k = limit` (1..5, default 3) pool addresses from `markets`",
        extracts:
          "Per-pool `liquidityUsd`, verified USD `volume24hUsd` (`volume_24h`), and `trades24h` (`trade_24h`)",
        feedsInto: "`Selected pair snapshots` table",
        mode: "`core` & `full`",
        cu: "18 × k (default 54)",
      },
      {
        step: "3 · `liquidity`",
        operation:
          "`token.liquidity-history` (`GET /defi/v3/liquidity/history/token`)",
        inputFrom:
          "`--address`, `resolution=4h`, `--from/--to` (default last 24h), `count <= 100`",
        extracts:
          "Token-level `liquidityUsd` & `exitLiquidityUsd` time series -> `tokenLiquidityChangePct`",
        feedsInto:
          "`Token aggregate liquidity history` table & `summary.tokenLiquidityChangePct`",
        mode: "`full` (`--depth full`)",
        cu: "150 (provisional)",
      },
    ],
    stopRule:
      "`core` depth (default `--depth core`) stops after Step 2 (`pairs`). `full` depth runs all 3 steps.",
    totalCuNote:
      "Core (default `--limit 3`): $25 + 18(3) = 79$ CU (range 43..115 CU for `limit` 1..5). Full (default `--limit 3`): $79 + 150 = 229$ CU provisional (range 193..265 CU).",
    modes: [
      {
        mode: "`core` (`--depth core`, default `--limit 3`)",
        calls: "1 + k (4 at k=3)",
        cu: "25 + 18k CU (79 CU at k=3)",
        evidence:
          "Up to 20 ranked pools with page-share % + verified USD 24h volume/trades on top `k` pairs.",
      },
      {
        mode: "`full` (`--depth full`, default `--limit 3`)",
        calls: "2 + k (5 at k=3)",
        cu: "175 + 18k CU provisional (229 CU at k=3)",
        evidence:
          "Adds token-level 4h `liquidity_usd` and `exit_liquidity_usd` snapshots and `%` change over `[from, to]`.",
      },
    ],
    modeMatrix: {
      columns: ["`core` (79 CU at k=3)", "`full` (229 CU at k=3)"],
      rows: [
        {
          step: "1 · `markets` (`token.markets`)",
          cells: ["✅", "✅"],
          consequence: "Always runs; lists up to 20 pools.",
        },
        {
          step: "2 · `pairs` (`market.pair-overview`)",
          cells: ["✅", "✅"],
          consequence:
            "Always runs; enriches top `1..5` pools with USD volume and trade counts.",
        },
        {
          step: "3 · `liquidity` (`token.liquidity-history`)",
          cells: ["-", "✅"],
          consequence:
            "`tokenLiquidityChangePct` and historical `exitLiquidityUsd` series are omitted (saves 150 CU).",
        },
      ],
    },
    budgetNotes:
      "Lower `--limit 1` or `--limit 2` when only the primary pool matters (cutting Core down to 43 or 61 CU). Add `--depth full` (+150 CU provisional reservation) when investigating whether liquidity has been draining over time.",
    conclusionVariant:
      "Decision rules: Fetched-Page Pool Share and Token Liquidity-Change Equations",
    conclusionSummary: `### 1. Fetched-page pool share (\`pageSharePct\`)

For fetched pools $i = 1, \\dots, m$ ($m \\le 20$) with non-null USD liquidity $L_i \\ge 0$ and page sum $L_{\\text{page}} = \\sum_{i=1}^{m} L_i$:

$$\\text{pageSharePct}_i = \\begin{cases} \\dfrac{L_i}{L_{\\text{page}}} \\times 100 & \\text{if all } L_i \\neq \\text{null and } L_{\\text{page}} > 0 \\\\[8pt] \\text{null} & \\text{otherwise} \\end{cases}$$

Always compare $m$ (\`observedPools\`) against \`providerTotalPools\` (\`data.total\`): when $\\texttt{providerTotalPools} > m$, \`pageSharePct\` is a share of the top-$m$ page, not $100\\%$ of market liquidity.

### 2. Token aggregate liquidity change (\`--depth full\`)

Across sorted snapshots $(t_0, L_0, E_0), \\dots, (t_{n-1}, L_{n-1}, E_{n-1})$ inside $[t_{\\text{from}}, t_{\\text{to}}]$ with $n \\ge 2$ and $L_0 > 0$:

$$\\text{tokenLiquidityChangePct} = \\left(\\frac{L_{n-1}}{L_0} - 1\\right) \\times 100$$

This time series belongs to the **token across all pools**, not an individual pool address.`,
    stepDetails: [
      {
        step: "1 · `markets`",
        operation: "token.markets",
        mode: "`core` & `full`",
        maxCalls: "1",
        paramsSummary:
          '`address` (token mint), `sort_by: "liquidity"`, `sort_type: "desc"`, `limit: min(20, scanLimit)`.',
        extractsAndUnits:
          "`address` (pool), `source` (`dex`), `liquidity` (USD), `volume24h` (retained as `volume24hProvider` because upstream market-list docs do not guarantee USD units on that field), `total` (`providerTotalPools`).",
        failureBehavior:
          "Empty pool list skips Step 2 with `No eligible subjects`.",
      },
      {
        step: "2 · `pairs`",
        operation: "market.pair-overview",
        mode: "`core` & `full`",
        maxCalls: "`limit` (1..5, default 3)",
        paramsSummary:
          '`address` = selected **pool** address from Step 1, `ui_amount_mode: "raw"`.',
        extractsAndUnits:
          "`liquidity` (`liquidityUsd`), `volume_24h` (`volume24hUsd`, verified USD), `trade_24h` (`trades24h`).",
        failureBehavior:
          "Individual pair failures record in `data.missing` while preserving remaining pairs.",
      },
      {
        step: "3 · `liquidity`",
        operation: "token.liquidity-history",
        mode: "`full`",
        maxCalls: "1",
        paramsSummary:
          '`address` (token mint), `resolution: "4h"`, `time: to`, `direction: "back"`, `count: min(100, ceil((to - from)/14400) + 1)`.',
        extractsAndUnits:
          "Filters returned items to `[from, to]`, sorts ascending, exposes `liquidityUsd` and `exitLiquidityUsd` (quote-side exit depth in USD), and computes `tokenLiquidityChangePct`.",
        failureBehavior:
          "Fewer than 2 in-window snapshots leaves `tokenLiquidityChangePct: null`.",
      },
    ],
    deepConclusion: `### Why \`volume24hProvider\` (Step 1) and \`volume24hUsd\` (Step 2) are kept separate

On \`/defi/v2/markets\`, \`volume24h\` is returned without an explicit \`_usd\` suffix in the upstream schema, whereas \`/defi/v3/pair/overview/single\` explicitly defines \`volume_24h\` in USD (separate from \`volume_24h_base\` and \`volume_24h_quote\`). Quote verified USD pair volume from Step 2 (\`Selected pair snapshots\`), and treat Step 1's \`volume24hProvider\` as provider-unit context.`,
    answerChecklist: [
      'Report `observedPools` vs. `providerTotalPools`, `observedLiquidityUsd`, and `shareBasis: "fetched pool page only"` from `findings[0].summary`.',
      "Show the top pools from `Pool liquidity · fetched page` (`address`, `dex`, `liquidityUsd`, `pageSharePct`) and verified 24h USD volume/trades from `Selected pair snapshots`.",
      "In `--depth full`, report `tokenLiquidityChangePct` and latest `liquidityUsd` vs. `exitLiquidityUsd` from `Token aggregate liquidity history`.",
      "Report `pagination` (`hasMore`), `missing`, `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Liquidity summary**: token mint, \`observedPools\` of \`providerTotalPools\` total pools, \`observedLiquidityUsd\` on the fetched page, and primary DEX concentration.
2. **Pools & top pair activity**: top pools table (\`Pool\`, \`DEX\`, \`Liquidity USD\`, \`Page Share %\`) paired with 24h USD volume and trades for the enriched top \`k\` pairs.
3. **Token liquidity history** *(omit when \`--depth core\`)*: window \`[from, to]\`, snapshot count, \`tokenLiquidityChangePct\`, and latest \`liquidityUsd\` vs. \`exitLiquidityUsd\`.
4. **Coverage and CU footer**: \`missing\`, \`meta.retrievedAt\`, and \`meta.cu\`.`,
    workedInterpretation:
      "Across 20 fetched pools totaling $41.27M, PUMP's primary Pump AMM pool holds $23.39M (56.7% of the fetched page), with Orca and Meteora DLMM trailing below 10% each, and aggregate token liquidity shifted -1.4% over the window. Because `pageSharePct` uses the 20-pool page denominator, check `providerTotalPools` before quoting whole-market share.",
    skillRules: [
      "Always state `shareBasis: fetched pool page only` when quoting `pageSharePct`, especially when `providerTotalPools > observedPools`.",
      "Label Step 3 history as **token-wide aggregate liquidity**, never as the history of Pool #1.",
    ],
    doesNotProve: [
      "`liquidityUsd` (or `exitLiquidityUsd`) is not an executable swap quote; concentrated-liquidity tick ranges and pool fees determine actual price impact.",
      "A negative `tokenLiquidityChangePct` does not prove LP tokens were withdrawn; token or quote-asset USD price drops also lower USD pool value.",
      "High liquidity today does not prove liquidity is locked (check `skill-token-security` and note its provider-flag limits).",
      "This skill does not measure LP fee APR or impermanent loss.",
    ],
    skillErrors: [
      "Partial result (`token liquidity history change unavailable`): window `[from, to]` spanned `< 4h` and captured fewer than 2 `4h` snapshots; widen `--from/--to` to at least 8-24 hours.",
      "`INVALID_INPUT` when supplying `--from` without `--to` (or vice versa): provide both Unix timestamps together or omit both for the default 24h window.",
    ],
    related: [
      {
        skill: "`skill-token-dd-score`",
        whenToUse:
          "Score 15m liquidity/exit-liquidity OHLC stability (up to 100 candles) and apply the peak drawdown gate.",
      },
      {
        skill: "`skill-token-security`",
        whenToUse:
          "Check contract authorities, transfer fees, and reported `lpLocked` flags.",
      },
      {
        skill: "`skill-token-stats`",
        whenToUse:
          "Compare token-wide rolling 1h vs. 24h buy/sell USD trade activity in 30 CU.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].summary`",
        type: "`object`",
        meaning:
          "`{ observedPools, providerTotalPools, observedLiquidityUsd, shareBasis, tokenLiquidityChangePct? }`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[0]`",
        type: "`object`",
        meaning:
          "`Pool liquidity · fetched page` (`address`, `dex`, `liquidityUsd`, `pageSharePct`, `volume24hProvider`).",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[1]`",
        type: "`object`",
        meaning:
          "`Selected pair snapshots` (`address`, `liquidityUsd`, `volume24hUsd`, `trades24h`).",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[2]`",
        type: "`object` (optional)",
        meaning:
          "`Token aggregate liquidity history` (`time`, `liquidityUsd`, `exitLiquidityUsd`) in `--depth full`.",
      },
    ],
  },
};
