// Detailed operational, mathematical, and rule specifications for Token DD Score, Kline Pattern, Contract DD, and RugCheck Audit.
export const tokenScoringSpecs = {
  "skill-token-dd-score": {
    mechanism:
      "Collects 2 (`standard`) or 7 (`advanced`) Birdeye datasets for a Solana mint, evaluates 28 deterministic sub-signals across five pillars with missing-signal weight renormalization, applies a peak-to-current liquidity drawdown gate and honeypot hard stop, and persists full payloads to SQLite for 0-CU local re-scoring.",
    concept:
      "Turn 'how risky is this Solana token?' into an auditable 0-100 score (`A+` to `F`) where every deduction traces to an exact API input and mathematical ramp. Standard mode fetches `token.overview` (with `money_flow`) and `token.security` (2 calls, 51 CU) for a fast four-pillar check without smart-money or OHLC candles. Advanced mode (default, 7 calls, provisional 181 CU) adds wallet-level holder distribution, labeled cohorts, top-100 holders, tagged money flow (`smart_money`, `whales`, `kol`), and liquidity/exit-liquidity OHLC candles. Three rules govern every calculation: (1) missing signals become `N/A` and drop out of the denominator so missing data lowers `coverage` rather than faking `0` or `100`; (2) `isHoneypot === true` is a hard block that forces both `security` and `FINAL` to `0` (`F / CRITICAL`); (3) peak-to-current liquidity and exit-liquidity drawdowns apply a multiplicative gate $G \\in [0.85, 1.00]$.",
    useWhen: [
      '"Run a full due-diligence score on <SOLANA_MINT> and explain every deduction."',
      '"Give me a quick 51-CU standard DD rating on <SOLANA_MINT> before I spend more CU."',
      '"What is the DD grade, pillar coverage, and liquidity drawdown gate for <SOLANA_MINT>?"',
      '"Re-score saved run <RUN_ID> in standard mode or with 32 liquidity candles at 0 CU."',
    ],
    disambiguation:
      "If the user asks to 'check a token' without stating whether they want a 0-100 composite score or a raw 30-CU contract checklist, ask: 'Do you want the 5-pillar 0-100 Due-Diligence Score (`skill-token-dd-score`, 51 or 181 CU) or a raw 30-CU contract checklist without scoring (`skill-token-security`)?'",
    notFor: [
      "A fast 30-CU contract-control checklist with no composite score: use `skill-token-security`.",
      "Inspecting contract controls alongside candlestick chart patterns without a composite score: use `skill-contract-dd`.",
      "Multi-token momentum discovery across Solana, BSC, Base, Ethereum, or Robinhood: use `skill-price-surge`.",
      "Scoring or profiling a trader wallet rather than a token mint: use `skill-wallet-score` or `skill-wallet-analysis`.",
    ],
    pipeline: [
      {
        step: "1 · `overview`",
        operation:
          "`token.overview` (`GET /defi/token_overview?includes=money_flow`)",
        inputFrom: "`--address` (frames `1m,5m,15m,30m,1h,2h,4h,24h`)",
        extracts:
          "Holder count, market cap, liquidity, 24h trades/wallets/volume, multi-frame buy/sell USD, price/volume/wallet/liquidity % changes",
        feedsInto:
          "`holders.holder_base`, `activity` (all 4 signals), `liquidity` fallback depth & valuation",
        mode: "`standard` & `advanced`",
        cu: "21 (18 + 3)",
      },
      {
        step: "2 · `security`",
        operation: "`token.security` (`GET /defi/token_security`)",
        inputFrom: "`--address`",
        extracts:
          "`isHoneypot`, `ownerAddress`, `freezeAuthority`, `mutableMetadata`, `lpLocked`, `creatorPercentage`, `top10HolderPercent`",
        feedsInto:
          "`security` pillar (6 active signals + honeypot hard block); `holders.conc_top10` fallback in `standard`",
        mode: "`standard` & `advanced`",
        cu: "30",
      },
      {
        step: "3 · `distribution`",
        operation:
          "`token.holder-distribution` (`GET /holder/v1/distribution`)",
        inputFrom:
          "`--address`, `--top-n` (`10..50`, default `50`, `wallet` / `top` / `offset=0`)",
        extracts:
          "Top wallet `percent_of_supply` shares -> exact `top1`, `top3`, `top5`, `top10` wallet concentration",
        feedsInto:
          "`holders.conc_top1`, `conc_top3`, `conc_top10`, `holder_concentration`",
        mode: "`advanced` (default)",
        cu: "30",
      },
      {
        step: "4 · `profile`",
        operation: "`token.holder-profile` (`GET /token/v1/holder-profile`)",
        inputFrom: "`--address` (`interval=1h`)",
        extracts:
          "Labeled cohorts (`dev`, `sniper`, `bundler`, `smart_trader`, `whales`, `kol`): `holder_count`, `percent_of_supply`, 1h buy/sell USD",
        feedsInto:
          "`holders.cohort_risk`, `sniper_density`; `smart_money` presence, quality, whale & KOL counts/shares",
        mode: "`advanced` (default)",
        cu: "30",
      },
      {
        step: "5 · `holders`",
        operation: "`token.holders` (`GET /defi/v3/token/holder`)",
        inputFrom:
          "`--address` (`mode=wallet`, `get_holder_infos=true`, `limit=100`)",
        extracts:
          "Up to 100 largest holder wallets with balances and holder net-worth/funding context",
        feedsInto: "`top_holders` audit list in report & UI",
        mode: "`advanced` (default)",
        cu: "30",
      },
      {
        step: "6 · `flow`",
        operation: "`token.money-flow` (`POST /defi/v3/token/money-flow`)",
        inputFrom:
          "`--address` (`smart_money`, `whales`, `kol` across `5m,1h,4h,24h`)",
        extracts:
          "Per-tag net USD flow and 24h `smart_money` buy/sell transaction counts",
        feedsInto:
          "`smart_money` (`sm_flow`, `whale`, `kol`) & `flow_evidence`",
        mode: "`advanced` (default)",
        cu: "10",
      },
      {
        step: "7 · `liquidity`",
        operation:
          "`token.liquidity-ohlc` (`GET /defi/v3/liquidity/ohlc/token`)",
        inputFrom:
          "`--address`, `--liq-resolution` (default `15m`), `--liq-candles` (default `96`), `time=to`",
        extracts:
          "Timestamped `close_liquidity_usd`, `close_exit_liquidity_usd`, `total_pairs` series",
        feedsInto:
          "`liquidity` pillar (all 5 signals) & peak-to-current `drawdownGate`",
        mode: "`advanced` (default)",
        cu: "30 (provisional)",
      },
    ],
    stopRule:
      "Standard mode (`--dd-mode standard`) stops after Step 2 (`security`). Advanced mode (`--dd-mode advanced`, default) runs all 7 steps.",
    totalCuNote:
      "Standard: 51 CU (2 calls). Advanced: provisional 181 CU (7 calls; Step 7 reserves 30 CU provisionally). Local `--rescore`: 0 CU (0 calls).",
    modes: [
      {
        mode: "`advanced` (`--dd-mode advanced`, default)",
        calls: "7",
        cu: "181 CU (provisional)",
        evidence:
          "All 5 pillars (`security`, `holders`, `activity`, `liquidity`, `smart_money`) + liquidity/exit OHLC stability & drawdown gate.",
      },
      {
        mode: "`standard` (`--dd-mode standard`)",
        calls: "2",
        cu: "51 CU",
        evidence:
          "4 pillars (`smart_money` omitted) from `overview` + `security` only; neutral gate $G = 1.00$ and partial holder/liquidity coverage.",
      },
      {
        mode: "Local re-score (`--rescore <runId-or-json>`)",
        calls: "0",
        cu: "0 CU",
        evidence:
          "Recomputes locally from saved SQLite or full JSON evidence with edited `--dd-mode`, `--top-n`, or `--liq-candles` (cannot fetch wider data).",
      },
    ],
    modeMatrix: {
      columns: ["`standard` (51 CU)", "`advanced` (181 CU, default)"],
      rows: [
        {
          step: "1 · `overview` (`token.overview`)",
          cells: ["✅", "✅"],
          consequence:
            "Always runs; supplies Activity, holder count, market cap, and snapshot liquidity.",
        },
        {
          step: "2 · `security` (`token.security`)",
          cells: ["✅", "✅"],
          consequence:
            "Always runs; supplies Security signals, honeypot block, and Standard top-10 account fallback.",
        },
        {
          step: "3 · `distribution` (`token.holder-distribution`)",
          cells: ["-", "✅"],
          consequence:
            "`conc_top1` and `conc_top3` become `N/A`; `conc_top10` falls back to token-account `top10HolderPercent`.",
        },
        {
          step: "4 · `profile` (`token.holder-profile`)",
          cells: ["-", "✅"],
          consequence:
            "`cohort_risk`, `sniper_density`, and Smart Money cohort counts/shares become `N/A`.",
        },
        {
          step: "5 · `holders` (`token.holders`)",
          cells: ["-", "✅"],
          consequence: "`top_holders` enriched wallet table is empty (`[]`).",
        },
        {
          step: "6 · `flow` (`token.money-flow`)",
          cells: ["-", "✅"],
          consequence:
            "`smart_money` pillar is excluded entirely from final composition.",
        },
        {
          step: "7 · `liquidity` (`token.liquidity-ohlc`)",
          cells: ["-", "✅"],
          consequence:
            "Exit liquidity, `stability`, `trend`, and `pairs` become `N/A`; drawdown gate defaults to neutral $G = 1.00$.",
        },
      ],
    },
    budgetNotes:
      "Standard reserves 51 CU; Advanced reserves 181 CU (Step 7 `token.liquidity-ohlc` reserves a provisional 30 CU from the DD spec, whereas upstream Birdeye docs describe dynamic resolution/lookback pricing). Re-scoring saved evidence via `birdeye-cli case skill-token-dd-score --rescore <RUN_ID>` or `token-dd-score --rescore <RUN_ID>` uses 0 API calls and 0 CU. Also available via `POST /token-dd` on `birdeye-api` (see `references/internal-api.md`).",
    conclusionVariant:
      "Scoring model: Five-Pillar Mathematical Scoring and Drawdown Gate (`token-dd-reconstructed-v1`)",
    conclusionSummary: `### 1. Ramp primitives and pillar renormalization

Every continuous signal maps raw input $x$ onto $[0, 100]$ via smooth Hermite interpolation (in linear or $\\log_{10}$ space):

$$t(x, a, b) = \\operatorname{clamp}\\!\\left(\\frac{x - a}{b - a},\\, 0,\\, 1\\right), \\qquad \\operatorname{smooth}(x, a, b) = t^2(3 - 2t)$$

$$\\operatorname{log\\_ramp}(x, a, b) = \\operatorname{smooth}\\!\\bigl(\\log_{10}\\max(x, \\varepsilon),\\, \\log_{10} a,\\, \\log_{10} b\\bigr), \\qquad \\operatorname{inv}(u) = 100(1 - u)$$

Within pillar $p$, signals with \`null\` inputs are dropped from the available set $\\mathcal{A}_p \\subseteq \\mathcal{D}_p$ rather than zero-filled:

$$S_p = \\frac{\\sum_{i \\in \\mathcal{A}_p} w_i s_i}{\\sum_{i \\in \\mathcal{A}_p} w_i}, \\qquad \\operatorname{Coverage}_p = \\frac{\\sum_{i \\in \\mathcal{A}_p} w_i}{\\sum_{i \\in \\mathcal{D}_p} w_i}$$

### 2. Declared Solana pillar weights, drawdown gate, and final score

| Pillar $p$ | Declared weight $W_p$ | Sub-signals (declared weights) |
| --- | ---: | --- |
| \`security\` | $0.17$ | \`mint_authority\` ($0.20$), \`creator_dump\` ($0.20$), \`freeze_authority\` ($0.18$), \`lp_lock\` ($0.14$), \`metadata\` ($0.08$), \`not_freezable\` ($0.05$); \`not_lst\` ($0.03$) & \`not_fake\` ($0.02$) stay \`N/A\` |
| \`holders\` | $0.28$ | \`conc_top1\` ($0.23$), \`holder_base\` ($0.20$), \`conc_top10\` ($0.17$), \`conc_top3\` ($0.15$), \`sniper_density\` ($0.15$), \`cohort_risk\` ($0.10$) |
| \`activity\` | $0.20$ | \`engagement\` ($0.40$), \`momentum\` ($0.30$), \`drawdown\` ($0.20$), \`buy_pressure\` ($0.10$) |
| \`liquidity\` | $0.25$ | \`depth\` ($0.30$), \`stability\` ($0.25$, needs $\\ge 8$ candles), \`valuation\` ($0.20$), \`trend\` ($0.15$), \`pairs\` ($0.10$) |
| \`smart_money\` | $0.10$ | \`sm_flow\` ($0.30$), \`sm_presence\` ($0.25$), \`sm_quality\` ($0.20$), \`whale\` ($0.15$), \`kol\` ($0.10$) *(omitted in \`standard\`)* |

Available pillars $\\mathcal{P}_{\\text{avail}}$ renormalize to $\\tilde{W}_p = W_p / \\sum_{q \\in \\mathcal{P}_{\\text{avail}}} W_q$, yielding $\\text{Base} = \\sum_{p \\in \\mathcal{P}_{\\text{avail}}} \\tilde{W}_p S_p$. From the OHLC peak-to-current drawdowns $D_{\\text{liq},\\%} = 100(\\max L - L_{\\text{curr}})/\\max L$ and $D_{\\text{exit},\\%} = 100(\\max E - E_{\\text{curr}})/\\max E$:

$$G = 1 - \\max\\!\\Bigl(0.10 \\cdot \\operatorname{smooth}(D_{\\text{liq},\\%},\\, 20,\\, 70),\\; 0.15 \\cdot \\operatorname{smooth}(D_{\\text{exit},\\%},\\, 20,\\, 70)\\Bigr) \\in [0.85,\\, 1.00]$$

$$\\text{FINAL} = \\begin{cases} 0 & \\text{if } \\texttt{isHoneypot} = \\text{true} \\\\ \\text{null} & \\text{if } \\mathcal{P}_{\\text{avail}} = \\varnothing \\\\ \\text{Base} \\times G & \\text{otherwise} \\end{cases}$$

### 3. Rating bands

\`A+\` $\\ge 95$ (\`HOT\`) · \`A\` $\\ge 85$ (\`STRONG\`) · \`B+\` $\\ge 80$ (\`OK\`) · \`B\` $\\ge 70$ (\`FAIR\`) · \`C+\` $\\ge 65$ (\`WATCH\`) · \`C\` $\\ge 55$ (\`CAUTION\`) · \`D\` $\\ge 40$ (\`RISKY\`) · \`E\` $\\ge 20$ (\`HIGH RISK\`) · \`F\` $< 20$ (\`CRITICAL\`). Full sub-signal equations are in [references/details.md](references/details.md).`,
    stepDetails: [
      {
        step: "1 · `overview`",
        operation: "token.overview",
        mode: "`standard` & `advanced`",
        maxCalls: "1",
        paramsSummary:
          '`address`, `includes: "money_flow"`, `frames: ["1m","5m","15m","30m","1h","2h","4h","24h"]`.',
        extractsAndUnits:
          "`holder` (count), `marketCap` & `liquidity` (USD), `trade24h`, `uniqueWallet24h`, `v<f>USD`, `vBuy<f>USD`, `vSell<f>USD`, `priceChange<f>Percent` / `v<f>ChangePercent` / `uniqueWallet<f>ChangePercent` / `liquidity<f>ChangePercent` (already `%`), and untagged `moneyFlow` 24h `netUsd`.",
        failureBehavior:
          "Missing overview leaves `activity` and `holder_base` as `N/A` and records `pipeline_gap: token_overview returned no usable frame data`.",
      },
      {
        step: "2 · `security`",
        operation: "token.security",
        mode: "`standard` & `advanced`",
        maxCalls: "1",
        paramsSummary: "`address`.",
        extractsAndUnits:
          "Present `ownerAddress === null` -> mint inactive (`100`), non-empty string -> active (`0`), absent -> `null` (`N/A`). Same for `freezeAuthority`. `mutableMetadata`: `false -> 100`, `true -> 40`. `lpLocked`: `true -> 100`, `false -> 0`. `creatorPercentage` & `top10HolderPercent` are `0..1` fractions multiplied by `100` once.",
        failureBehavior:
          "If `isHoneypot === true`, forces `pillars.security.score = 0` and `score.final = 0` (`F / CRITICAL`) regardless of other signals.",
      },
      {
        step: "3 · `distribution`",
        operation: "token.holder-distribution",
        mode: "`advanced`",
        maxCalls: "1",
        paramsSummary:
          '`token_address`, `mode: "top"`, `address_type: "wallet"`, `top_n: topN` (10..50, default 50), `include_list: true`, `limit: topN`, `offset: 0`.',
        extractsAndUnits:
          "`holders[].percent_of_supply` (already `0..100%`). Validates unique wallet addresses and total share `<= 100%`, sorts descending, and sums top 1, 3, 5, and 10 rows (requires at least `n` valid rows for `top(n)`).",
        failureBehavior:
          "Duplicate wallets, sum `> 100%`, non-zero offset, or fewer than `n` rows invalidates `top(n)` (`N/A`), never padding missing rows with `0%`.",
      },
      {
        step: "4 · `profile`",
        operation: "token.holder-profile",
        mode: "`advanced`",
        maxCalls: "1",
        paramsSummary: '`token_address`, `interval: "1h"`.',
        extractsAndUnits:
          "`tags[]`: `holder_count`, `percent_of_supply` (`0..100%`), `buy_volume_usd` and `sell_volume_usd` (1h window).",
        failureBehavior:
          "`cohort_risk` requires all three of `dev`, `sniper`, and `bundler` shares to be non-null; if any is missing, `cohort_risk` is `N/A`.",
      },
      {
        step: "5 · `holders`",
        operation: "token.holders",
        mode: "`advanced`",
        maxCalls: "1",
        paramsSummary:
          '`address`, `mode: "wallet"`, `get_holder_infos: true`, `limit: 100`.',
        extractsAndUnits:
          "Top-100 holder wallet rows exposed in `top_holders` for audit and UI display.",
        failureBehavior:
          "Failure leaves `top_holders = []` without altering pillar math.",
      },
      {
        step: "6 · `flow`",
        operation: "token.money-flow",
        mode: "`advanced`",
        maxCalls: "1",
        paramsSummary:
          '`token_address`, `frames: ["5m","1h","4h","24h"]`, `wallet_tags: ["smart_money","whales","kol"]`.',
        extractsAndUnits:
          "Per-tag, per-frame `netUsd` (or `total_value_buy - total_value_sell`) and 24h `smart_money` `total_tx_buy` / `total_tx_sell`. Never attributes untagged overview flow to tagged cohorts.",
        failureBehavior:
          "Missing flow leaves `sm_flow` and tagged flow components as `N/A`.",
      },
      {
        step: "7 · `liquidity`",
        operation: "token.liquidity-ohlc",
        mode: "`advanced`",
        maxCalls: "1",
        paramsSummary:
          '`address`, `resolution: liqResolution` (`1m..1D`, default `15m`), `count: liqCandles` (`1..100`, default `96`), `direction: "back"`, `time: to`.',
        extractsAndUnits:
          "Deduplicates by `unix_time <= time`, sorts ascending, takes latest `liqCandles` bars of `close_liquidity_usd`, `close_exit_liquidity_usd`, and `total_pairs`.",
        failureBehavior:
          "Fewer than 8 candles makes `stability` `N/A`; fewer than 2 candles makes `trend` `N/A` and sets drawdown gate to neutral `1.0`.",
      },
    ],
    deepConclusion: `### Complete sub-signal mathematical specification (\`token-dd-reconstructed-v1\`)

#### Pillar 1: Security ($W_{\\text{security}} = 0.17$, declared signal sum $= 0.95$, max achievable coverage $= 0.90 / 0.95 \\approx 94.74\\%$)

- \`mint_authority\` ($w = 0.20$): $100$ if explicit \`ownerAddress === null\`; $0$ if active string; \`null\` if property absent.
- \`freeze_authority\` ($w = 0.18$): $100$ if explicit \`freezeAuthority === null\`; $0$ if active string; \`null\` if property absent.
- \`metadata\` ($w = 0.08$): $100$ if \`mutableMetadata === false\`; $40$ if \`true\`; \`null\` otherwise.
- \`lp_lock\` ($w = 0.14$): $100$ if \`lpLocked === true\`; $0$ if \`false\`; \`null\` otherwise.
- \`creator_dump\` ($w = 0.20$): requires non-null $c_{\\%} = 100 \\cdot \\texttt{creatorPercentage}$ and all three booleans $m_{\\text{mint}}, m_{\\text{freeze}}, m_{\\text{mut}} \\in \\{0, 1\\}$:
  $$P_{\\text{auth}} = 0.6 + 0.4 \\cdot \\frac{m_{\\text{mint}} + m_{\\text{freeze}} + m_{\\text{mut}}}{3}, \\qquad s_{\\text{creator\\_dump}} = 100 \\cdot \\Bigl(1 - \\operatorname{smooth}(c_{\\%},\\, 5,\\, 30) \\cdot P_{\\text{auth}}\\Bigr)$$
- \`not_freezable\` ($w = 0.05$): $100$ if both mint and freeze are renounced ($m_{\\text{mint}} = 0 \\land m_{\\text{freeze}} = 0$); $0$ if either is active; \`null\` if either is unknown.
- \`not_lst\` ($w = 0.03$) & \`not_fake\` ($w = 0.02$): always \`null\` (\`N/A\`; no canonical LST/mint registry supplied).
- **Hard block**: if \`isHoneypot === true\`, $S_{\\text{security}} = 0$ and $\\text{FINAL} = 0$.

#### Pillar 2: Holders ($W_{\\text{holders}} = 0.28$)

- \`conc_top1\` ($w = 0.23$): $100\\bigl(1 - \\operatorname{smooth}(\\text{top}_1,\\, 10,\\, 95)\\bigr)$ *(Advanced only)*.
- \`conc_top3\` ($w = 0.15$): $100\\bigl(1 - \\operatorname{smooth}(\\text{top}_3,\\, 20,\\, 98)\\bigr)$ *(Advanced only)*.
- \`conc_top10\` ($w = 0.17$): $100\\bigl(1 - \\operatorname{smooth}(\\text{top}_{10},\\, 20,\\, 100)\\bigr)$ (wallet distribution in \`advanced\`; \`100 * top10HolderPercent\` token-account fallback in \`standard\`).
- \`holder_base\` ($w = 0.20$): $100 \\cdot \\operatorname{log\\_ramp}(H,\\, 10^{1.7},\\, 10^{3.7})$ where $10^{1.7} \\approx 50.1$ and $10^{3.7} \\approx 5011.9$ holders.
- \`cohort_risk\` ($w = 0.10$): for $R_{\\text{cohort}} = p_{\\text{dev}} + p_{\\text{sniper}} + p_{\\text{bundler}}$ (requires all three tags present), $100\\bigl(1 - \\operatorname{smooth}(R_{\\text{cohort}},\\, 5,\\, 35)\\bigr)$.
- \`sniper_density\` ($w = 0.15$): $100\\bigl(1 - \\operatorname{smooth}(N_{\\text{sniper}},\\, 5,\\, 20)\\bigr)$.

#### Pillar 3: Activity ($W_{\\text{activity}} = 0.20$)

- \`engagement\` ($w = 0.40$): equal-weight mean of available ramps:
  $$s_{\\text{engagement}} = 100 \\cdot \\operatorname{mean}_{\\text{avail}}\\Bigl(\\operatorname{log\\_ramp}(T_{24\\text{h}}, 20, 15000),\\; \\operatorname{smooth}(V_{24\\text{h}}/L, 0.01, 3),\\; \\operatorname{smooth}(V_{24\\text{h}}/M, 0.00751, 1.6202),\\; \\operatorname{smooth}(W_{24\\text{h}}, 3, 353)\\Bigr)$$
- \`buy_pressure\` ($w = 0.10$): across $f \\in \\{5\\text{m}, 1\\text{h}, 4\\text{h}, 24\\text{h}\\}$ with weights $(0.15, 0.25, 0.25, 0.35)$ and $r_f = V_{\\text{buy},f} / (V_{\\text{buy},f} + V_{\\text{sell},f})$:
  $$\\bar{s}_{\\text{bp}} = \\operatorname{mean}_w\\!\\left(100 \\cdot \\operatorname{clamp}\\!\\left(\\frac{r_f - 0.43}{0.24}, 0, 1\\right)\\right), \\qquad s_{\\text{tilt}} = 100 \\cdot \\operatorname{smooth}\\!\\left(\\frac{\\text{Net}_{24\\text{h}}}{V_{24\\text{h}}}, -0.10, 0.15\\right)$$
  $$s_{\\text{buy\\_pressure}} = \\begin{cases} 0.9\\,\\bar{s}_{\\text{bp}} + 0.1\\,s_{\\text{tilt}} & \\text{if } s_{\\text{tilt}} \\neq \\text{null} \\\\ \\bar{s}_{\\text{bp}} & \\text{otherwise} \\end{cases}$$
- \`momentum\` ($w = 0.30$): across $f \\in \\{15\\text{m}, 1\\text{h}, 4\\text{h}, 24\\text{h}\\}$ weighted $(0.10, 0.20, 0.30, 0.40)$, frame tone $\\tau_f$ blends available percentage changes:
  $$\\tau_f = \\operatorname{mean}_w\\!\\left(0.30\\tanh\\frac{\\Delta P_f}{35},\\; 0.35\\tanh\\frac{\\Delta V_f}{90},\\; 0.25\\tanh\\frac{\\Delta W_f}{60},\\; 0.10\\tanh\\frac{\\Delta L_f}{40}\\right), \\qquad s_{\\text{momentum}} = 50 + 50\\,\\bar{\\tau}$$
- \`drawdown\` ($w = 0.20$): inverse of worst nested give-back or 1h sell-off:
  $$D_{\\max} = \\max_{\\text{avail}}\\Bigl\\{\\operatorname{smooth}(\\max(0, \\Delta P_{24\\text{h}} - \\Delta P_{1\\text{h}}), 12, 65),\\; \\operatorname{smooth}(\\max(0, \\Delta P_{24\\text{h}} - \\Delta P_{4\\text{h}}), 12, 65),\\; \\operatorname{smooth}(\\max(0, \\Delta P_{4\\text{h}} - \\Delta P_{1\\text{h}}), 12, 65),\\; \\operatorname{smooth}(-\\Delta P_{1\\text{h}}, 15, 60)\\Bigr\\}$$
  $$s_{\\text{drawdown}} = 100(1 - D_{\\max})$$

#### Pillar 4: Liquidity ($W_{\\text{liquidity}} = 0.25$)

Let $L_{\\text{now}}$ be latest OHLC \`close_liquidity_usd\` (or overview \`liquidity\` fallback), $E_{\\text{now}}$ be latest \`close_exit_liquidity_usd\`, $\\text{swing}(X) = 100(\\max X - \\min X)/\\max X$, and $\\text{exit\\_floor} = 100 \\cdot \\min(E)/\\max(E)$:

- \`depth\` ($w = 0.30$): $\\operatorname{mean}_w\\!\\bigl(0.45 \\cdot 100\\operatorname{log\\_ramp}(L_{\\text{now}}, 1500, 800000),\\; 0.55 \\cdot 100\\operatorname{log\\_ramp}(E_{\\text{now}}, 1000, 400000)\\bigr)$.
- \`stability\` ($w = 0.25$, requires $\\ge 8$ valid observations per series):
  $$s_{\\text{stability}} = \\operatorname{mean}_w\\!\\Bigl(0.35\\,\\operatorname{inv}\\bigl(\\operatorname{smooth}(\\text{swing}(L), 10, 60)\\bigr),\\; 0.40\\,\\operatorname{inv}\\bigl(\\operatorname{smooth}(\\text{swing}(E), 10, 60)\\bigr),\\; 0.25 \\cdot 100\\operatorname{smooth}(\\text{exit\\_floor}, 20, 90)\\Bigr)$$
- \`valuation\` ($w = 0.20$): $\\operatorname{mean}_w\\!\\bigl(0.45\\,\\operatorname{inv}(\\operatorname{log\\_ramp}(M/L_{\\text{now}}, 20, 500)),\\; 0.55\\,\\operatorname{inv}(\\operatorname{log\\_ramp}(M/E_{\\text{now}}, 40, 1000))\\bigr)$.
- \`trend\` ($w = 0.15$, requires $\\ge 2$ liquidity candles): $50 + 50\\tanh\\!\\bigl(\\frac{100(L_{\\text{curr}} - L_{\\text{first}})/L_{\\text{first}}}{30}\\bigr)$.
- \`pairs\` ($w = 0.10$): $100 \\cdot \\operatorname{smooth}(\\max_t \\texttt{total\\_pairs}_t,\\, 1,\\, 5)$.

#### Pillar 5: Smart Money ($W_{\\text{smart\\_money}} = 0.10$, Advanced only)

For cohort tag $g \\in \\{\\texttt{smart\\_money}, \\texttt{whales}, \\texttt{kol}\\}$ with bounds $(a_g, b_g) \\in \\{(-0.05, +0.12), (-0.08, +0.08), (-0.05, +0.06)\\}$ across frames $f \\in \\{5\\text{m}, 1\\text{h}, 4\\text{h}, 24\\text{h}\\}$ weighted $(0.15, 0.25, 0.25, 0.35)$:

$$\\bar{F}_g = \\operatorname{mean}_w\\!\\left(100 \\cdot \\operatorname{smooth}\\!\\left(\\frac{\\text{Net}_{g,f}}{V_f},\\, a_g,\\, b_g\\right)\\right), \\qquad A_g = \\frac{\\sum_{f : \\operatorname{sign}(\\text{Net}_{g,f}) = \\operatorname{sign}(\\bar{F}_g - 50)} w_f}{\\sum_{f \\in \\text{usable}} w_f}$$

$$F_g = 50 + (\\bar{F}_g - 50)(0.75 + 0.25 A_g)$$

- \`sm_presence\` ($w = 0.25$): equal mean of $100\\operatorname{smooth}(N_{\\text{smart\\_trader}}, 0, 25)$ and $100\\operatorname{smooth}(p_{\\text{smart\\_trader}}, 0, 8)$.
- \`sm_flow\` ($w = 0.30$): $0.55 F_{\\text{smart\\_money}} + 0.45 \\cdot 100\\operatorname{clamp}\\!\\bigl((r_{\\text{tx},24\\text{h}} - 0.40)/0.35,\\, 0,\\, 1\\bigr)$ where $r_{\\text{tx},24\\text{h}} = \\text{tx}_{\\text{buy}} / (\\text{tx}_{\\text{buy}} + \\text{tx}_{\\text{sell}})$.
- \`sm_quality\` ($w = 0.20$): $0.55 \\cdot 100\\operatorname{smooth}(p_{\\text{smart\\_trader}}, 0, 10) + 0.45 \\cdot 100\\operatorname{clamp}\\!\\bigl((r_{\\text{vol},1\\text{h}} - 0.45)/0.30,\\, 0,\\, 1\\bigr)$.
- \`whale\` ($w = 0.15$): equal mean of $100\\operatorname{smooth}(N_{\\text{whales}}, 0, 20)$, $100\\operatorname{smooth}(p_{\\text{whales}}, 0, 12)$, and $F_{\\text{whales}}$.
- \`kol\` ($w = 0.10$): equal mean of $100\\operatorname{smooth}(N_{\\text{kol}}, 0, 40)$, $100\\operatorname{smooth}(p_{\\text{kol}}, 0, 8)$, and $F_{\\text{kol}}$.`,
    answerChecklist: [
      "Report `mode` (`standard` or `advanced`), `score.final`, `score.base`, `score.rating` (`A+`..`F`), `score.verdict`, and `hard_blocks` from `data.skillAnalysis.findings[0]`.",
      "List every included pillar's `score`, `coverage`, and `score.pillar_points` / `score.weights_used`, noting which signals drove the main deductions.",
      "Report `gate_detail` (`gate`, `liquidity_drawdown_pct`, `exit_drawdown_pct`, `binding`).",
      "List material `missing` signals (`N/A` items excluded from denominators) and `caveats` (including that Standard and Advanced scores are not comparable).",
      "Report `meta.runId` (for 0-CU `--rescore`), `meta.retrievedAt` (UTC), `meta.coverage`, and `meta.cu` (noting provisional OHLC CU in Advanced mode).",
    ],
    displayTemplate: `Use this fixed section order:
1. **Headline verdict**: Token symbol/mint, \`mode\`, \`FINAL / 100\`, \`Rating · Verdict\`, \`Base\` score, \`Gate\` multiplier, and \`hard_blocks\` status.
2. **Pillar breakdown table**: \`Pillar\`, \`Score (0-100)\`, \`Effective Weight\`, \`Points\`, \`Coverage %\`, and \`Top Deduction / Key Evidence\`. *(Omit \`smart_money\` row in \`standard\` mode and note it was not evaluated.)*
3. **Supporting evidence highlights** *(omit subsections not fetched in \`standard\` mode)*: \`holder_concentration\` (\`top1/3/5/10\`), \`liquidity_stats\` (depth, exit depth, drawdown from peak), and \`flow_evidence\`.
4. **Missing checks & caveats**: material \`N/A\` signals, \`meta.runId\` for 0-CU \`--rescore\`, \`meta.retrievedAt\`, and \`meta.cu\`.`,
    workedInterpretation:
      "PUMP scored 79.0 / 100 (`B · FAIR`) in Advanced mode: Security (100), Holders (86), and Liquidity (87) were strong, while Smart Money (40) and Activity (60) pulled the base score down, with minimal peak liquidity drawdown (2.5%). Save `meta.runId` if you want to test narrower candle counts locally via `--rescore <RUN_ID>` at 0 CU.",
    skillRules: [
      "Never compare a `standard` score directly against an `advanced` score or against another token scored with materially different pillar `coverage`.",
      "Always disclose when `coverage < 1.0` on a pillar (note that `security` max coverage is `0.90 / 0.95` because `not_lst` and `not_fake` are always `N/A`).",
      "Frame `HOT` / `STRONG` / `CRITICAL` strictly as reconstructed research risk labels, never as buy or sell instructions.",
    ],
    doesNotProve: [
      "An `A` or `A+` score does not guarantee contract safety, audited bytecode, locked LP immunity, or positive future returns.",
      "Excluded `N/A` signals (such as unknown `lp_lock` or `isHoneypot: null`) reduce `coverage` rather than proving those risks are absent.",
      "`cohort_risk` sums `dev + sniper + bundler` supply shares as a risk index; overlapping tags mean that sum is not deduplicated unique supply.",
      "Passing a historical `--to` anchor for OHLC candles does not turn `token.overview` or `token.security` into historical snapshots.",
    ],
    skillErrors: [
      "`INVALID_INPUT` (`top_n 10-50`): `--top-n` must stay within `10..50` (one distribution page).",
      "`INVALID_INPUT` (`--rescore` + `--estimate-cu`): omit `--estimate-cu` when re-scoring; `--rescore` already uses 0 API calls and 0 CU.",
      "`INVALID_INPUT` when re-scoring a `--short` export: `--rescore` requires a SQLite `runId` or an untruncated JSON export containing full `data.sources`.",
    ],
    related: [
      {
        skill: "`skill-token-security`",
        whenToUse:
          "Need only a 1-call (30 CU) raw contract control checklist without scoring.",
      },
      {
        skill: "`skill-lp-analysis`",
        whenToUse:
          "Need per-pool DEX distribution and individual pair activity rather than aggregate token liquidity candles.",
      },
      {
        skill: "`skill-smart-money-holders`",
        whenToUse:
          "Need exact wallet addresses and PnL of `smart_trader` holders rather than cohort aggregates.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].score`",
        type: "`object`",
        meaning:
          "`{ final, base, rating, verdict, weights_used, pillar_points }`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].pillars.<name>`",
        type: "`object`",
        meaning:
          "`{ score, coverage, signals: { <signal>: { weight, score, input, rule } } }`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].gate_detail`",
        type: "`object`",
        meaning:
          "`{ gate, liquidity_drawdown_pct, exit_drawdown_pct, liquidity_penalty, exit_penalty, binding }`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].liquidity_stats`",
        type: "`object`",
        meaning:
          "Window span plus `liquidity` and `exit_liquidity` series stats (`current`, `min`, `max`, `median`, `mean`, `std`, `drawdown_pct`, `drawdown_from_peak_pct`, `trend_pct`).",
      },
      {
        path: "`meta.rescore`",
        type: "`object` (on `--rescore` runs)",
        meaning:
          "Original `sourceRunId` and `sourceCu` preserved separately while the re-scored run records 0 live CU.",
      },
    ],
  },

  "skill-kline-pattern": {
    mechanism:
      "Fetches one OHLCV V3 range (/defi/v3/ohlcv), discards open or malformed bars, computes moving-average trend, slope, volatility, window extrema, drawdown, recovery, and volume ratio on >=8 closed candles, and evaluates an 11-rule first-match classifier plus 4 risk penalties to produce a 0-100 heuristic score.",
    concept:
      "Translate raw Solana candlesticks into a reproducible chart classification without subjective visual guessing or open-candle flicker. Before any math runs, the analyzer strips malformed bars ($c \\le 0$, $l \\le 0$, $h < \\max(l, c)$, $c < l$, $v < 0$), deduplicates timestamps, and keeps only **closed** bars satisfying $t + \\Delta t \\le \\min(t_{\\text{to}}, t_{\\text{now}})$. If fewer than 8 closed candles exist (or the requested span exceeds 5,000 intervals), it returns `score: null` instead of guessing. Otherwise it matches the first qualifying pattern among 11 ordered rules, starts from a neutral base of `50`, adds the pattern delta and up to 4 risk penalties, and clamps to `[0, 100]`.",
    useWhen: [
      '"What candlestick pattern is <SOLANA_MINT> forming on the 1H chart over the last 7 days?"',
      '"Score the 15m chart structure of <SOLANA_MINT> and give observed support and resistance."',
      '"Is <SOLANA_MINT> in an uptrend channel, basing at lows, or in a slow bleed?"',
      '"Measure closed-candle drawdown, volatility, and volume ratio on <SOLANA_MINT>."',
    ],
    disambiguation:
      "If the user asks for 'chart analysis' without naming a candle resolution or lookback window, ask: 'Should I use the default `15m` candles over 7 days (`--resolution 15m --window-days 7`), or a different timeframe such as `1H` or `4H`?'",
    notFor: [
      "Combining candlestick patterns with contract security and top-10 wallet concentration: use `skill-contract-dd`.",
      "Scoring overall token fundamental/security/holder/liquidity risk 0-100: use `skill-token-dd-score`.",
      "Inspecting historical USD pool liquidity rather than token price candles: use `skill-lp-analysis` or `skill-rugcheck-audit`.",
      "Comparing rolling 1h vs. 24h USD buy/sell trade totals without candles: use `skill-token-stats`.",
    ],
    pipeline: [
      {
        step: "1 · `candles`",
        operation: "`market.ohlcv` (`GET /defi/v3/ohlcv`)",
        inputFrom:
          "`--address`, `--resolution` (`1m,5m,15m,30m,1H,4H,1D`), `--window-days` or `--from/--to`",
        extracts:
          "Closed OHLCV bars -> `trend`, `slope`, `volatility`, `drawdown`, `recoveryFromLow`, `volumeRatio`, `observedSupport`, `observedResistance`, `pattern`, `score`",
        feedsInto: '`data.skillAnalysis.findings[0]` (`kind: "kline"`)',
        mode: "Default (single mode)",
        cu: "100 (provisional max tier)",
      },
    ],
    stopRule: "Single-step pipeline: stops after 1 `market.ohlcv` call.",
    totalCuNote:
      "Reserves 100 CU locally (maximum documented OHLCV V3 dynamic tier; upstream Birdeye tiers charge 25 to 100 CU depending on candle count).",
    modes: [
      {
        mode: "Default (`--resolution 15m --window-days 7`)",
        calls: "1",
        cu: "100 CU (provisional ceiling)",
        evidence:
          "Up to 5,000 intervals of closed OHLCV bars, 11-pattern classification, 0-100 heuristic score, and sample extrema.",
      },
    ],
    modeMatrix: {
      columns: ["Default (all supported resolutions)"],
      rows: [
        {
          step: "1 · `candles` (`market.ohlcv`)",
          cells: ["✅"],
          consequence:
            "Required step. Notice case-sensitive resolutions: minutes are lowercase (`1m`, `5m`, `15m`, `30m`), hours/days uppercase (`1H`, `4H`, `1D`).",
        },
      ],
    },
    budgetNotes:
      "The planner reserves 100 CU (the 2,001-5,000 candle tier on `/defi/v3/ohlcv`), while upstream Birdeye dynamic tiers bill 25 CU ($\\le 100$ bars), 30 CU ($101\\text{--}300$), 40 CU ($301\\text{--}1000$), 75 CU ($1001\\text{--}2000$), and 100 CU ($2001\\text{--}5000$). Windows exceeding 5,000 intervals fail preflight at 0 CU.",
    conclusionVariant:
      "Scoring model: Closed-Candle Pattern Classification and Heuristic Scoring (`reference-kline-closed-v1`)",
    conclusionSummary: `### 1. Closed-candle feature equations ($n \\ge 8$ valid closed bars sorted by $t_0 < \\dots < t_{n-1}$)

Let interval width be $\\Delta t \\in \\{60, 300, 900, 1800, 3600, 14400, 86400\\}$ seconds. A bar $(t_i, h_i, l_i, c_i, v_i)$ is kept iff $t_i \\ge t_{\\text{from}}$ and $t_i + \\Delta t \\le \\min(t_{\\text{to}}, t_{\\text{now}})$.

$$r_{\\text{ma}} = \\frac{\\operatorname{mean}(c_{-9..})}{\\operatorname{mean}(c_{-21..})}, \\qquad \\text{trend} = \\begin{cases} \\texttt{flat} & n < 9 \\text{ or } 0.997 \\le r_{\\text{ma}} \\le 1.003 \\\\ \\texttt{up} & r_{\\text{ma}} > 1.003 \\\\ \\texttt{down} & r_{\\text{ma}} < 0.997 \\end{cases}$$

$$\\text{slope} = \\begin{cases} \\dfrac{\\operatorname{mean}(c_{-5..})}{\\operatorname{mean}(c_{-24..-19})} - 1 & n \\ge 24 \\\\[8pt] \\dfrac{c_{n-1}}{c_0} - 1 & 8 \\le n < 24 \\end{cases}, \\qquad \\text{volatility} = \\operatorname{mean}_{i \\in [-14..n)}\\!\\left(\\frac{h_i - l_i}{c_i}\\right)$$

$$R_{\\text{res}} = \\max_i h_i, \\quad S_{\\text{sup}} = \\min_i l_i, \\quad D = \\frac{R_{\\text{res}} - c_{n-1}}{R_{\\text{res}}}, \\quad U = \\frac{c_{n-1} - S_{\\text{sup}}}{S_{\\text{sup}}}, \\quad V_r = \\begin{cases} \\dfrac{v_{n-1}}{\\operatorname{mean}(v_{-21..-1})} & n \\ge 22 \\land \\bar{v} > 0 \\\\ \\text{null} & \\text{otherwise} \\end{cases}$$

### 2. First-match pattern delta $\\Delta_{\\text{pat}}$ and penalty score

The classifier picks the **first** matching rule (defaulting to \`sideways_consolidation\`, $\\Delta_{\\text{pat}} = 0$), adds any triggered risk penalties ($D > 0.50 \\Rightarrow -10$; $U > 1.00 \\Rightarrow -5$; $\\text{volatility} > 0.20 \\Rightarrow -5$; $V_r \\neq \\text{null} \\land V_r < 0.50 \\Rightarrow -5$), and clamps to $[0, 100]$:

$$\\text{Score} = \\operatorname{clamp}\\!\\left(50 + \\Delta_{\\text{pat}} + \\sum_{k} \\Delta_{\\text{pen},k},\\; 0,\\; 100\\right)$$

See [references/details.md](references/details.md) for the complete 11-row ordered decision table.`,
    stepDetails: [
      {
        step: "1 · `candles`",
        operation: "market.ohlcv",
        mode: "Default",
        maxCalls: "1",
        paramsSummary:
          "`address`, `type: resolution` (`1m`, `5m`, `15m`, `30m`, `1H`, `4H`, `1D`, case-sensitive), `time_from: from`, `time_to: to`, plus Runner query defaults `mode=range&currency=usd`.",
        extractsAndUnits:
          "USD OHLCV bars (`unix_time`/`t`, `h`, `l`, `c`, `v`). Under `--short`, stdout compacts `data.sources[0].data` into `{ columns, rows }` while keeping full `skillAnalysis.findings[0]` metrics.",
        failureBehavior:
          'If `< 8` valid closed candles remain, returns `score: null, pattern: null` with `missing: ["Need at least 8 valid closed candles; got N."]` and `status: "partial"` (exit `5`).',
      },
    ],
    deepConclusion: `### Ordered 11-pattern first-match rule table

Rules are evaluated strictly from order $1$ to $10$; if none match, rule $11$ applies (where $\\tilde{V}_r = V_r \\ ?? \\ 0$):

| Order | Pattern ID | First-match condition | Pattern delta $\\Delta_{\\text{pat}}$ |
| ---: | --- | --- | --- |
| 1 | \`vertical_run_up\` | $\\text{slope} > 0.30 \\land \\text{trend} = \\texttt{up}$ | $+25 - (10 \\text{ if } D > 0.20 \\text{ else } 0)$ |
| 2 | \`uptrend_channel\` | $\\text{trend} = \\texttt{up} \\land 0.005 \\le \\text{slope} \\le 0.30 \\land D < 0.25$ | $+20 + (5 \\text{ if } \\tilde{V}_r > 1.20 \\text{ else } 0)$ |
| 3 | \`breakdown\` | $\\text{trend} = \\texttt{down} \\land \\text{slope} < -0.10 \\land D > 0.20$ | $-25$ |
| 4 | \`bounce_off_lows\` | $D > 0.25 \\land U > 0.15 \\land \\text{trend} \\neq \\texttt{down}$ | $+15 + (5 \\text{ if } \\tilde{V}_r > 1.30 \\text{ else } 0)$ |
| 5 | \`distribution_at_highs\` | $U > 0.50 \\land D < 0.15 \\land \\text{trend} \\neq \\texttt{up} \\land \\tilde{V}_r > 1.50$ | $-20$ |
| 6 | \`slow_bleed\` | $\\text{trend} = \\texttt{down} \\land -0.30 \\le \\text{slope} < -0.005$ | $-15$ |
| 7 | \`basing_at_lows\` | $D > 0.40 \\land U < 0.10 \\land \\text{trend} = \\texttt{flat}$ | $+10$ |
| 8 | \`wide_chop\` | $\\text{volatility} > 0.12 \\land \\text{trend} = \\texttt{flat}$ | $-5$ |
| 9 | \`bullish_consolidation\` | $\\text{trend} = \\texttt{up} \\land 0 \\le \\text{slope} \\le 0.01 \\land \\text{volatility} < 0.05$ | $+12$ |
| 10 | \`bearish_consolidation\` | $\\text{trend} = \\texttt{down} \\land -0.01 \\le \\text{slope} \\le 0 \\land \\text{volatility} < 0.05$ | $-12$ |
| 11 | \`sideways_consolidation\` | Fallback when rules 1-10 do not match | $0$ |

### Post-pattern penalty adjustments (cumulative)

| Condition | Adjustment reason | $\\Delta_{\\text{pen}}$ |
| --- | --- | ---: |
| $D > 0.50$ | \`drawdown > 50%\` | $-10$ |
| $U > 1.00$ | \`recovery from low > 100%\` | $-5$ |
| $\\text{volatility} > 0.20$ | \`volatility > 20%\` | $-5$ |
| $V_r \\neq \\text{null} \\land V_r < 0.50$ | \`volume ratio < 0.5\` | $-5$ |

Note that when $n < 22$ or baseline volume is zero, $V_r = \\text{null}$ and the \`volume ratio < 0.5\` penalty is skipped rather than falsely applied.`,
    answerChecklist: [
      "Report `pattern`, `score` (`0-100`), `trend`, and itemized `adjustments[]` from `data.skillAnalysis.findings[0]`.",
      "Report supporting measurements: `slope`, `volatility`, `drawdown`, `recoveryFromLow`, and `volumeRatio` (noting `null` when `< 22` closed candles).",
      "Report `observedSupport` ($\\min l_i$) and `observedResistance` ($\\max h_i$), explicitly labeling them as window extrema.",
      "Report data-hygiene counts: `closedCandles`, `invalidCandles`, `gapCount`, `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Pattern & score headline**: token address, resolution, window, \`closedCandles\` count (\`gapCount\`, \`invalidCandles\`), \`pattern\`, \`score / 100\`, and \`trend\`.
2. **Score breakdown**: base \`50\` + each \`{ reason, delta }\` in \`adjustments[]\`. *(If \`score === null\`, display the exact \`missing\` reason instead.)*
3. **Key chart measurements**: \`slope\`, \`volatility\`, \`drawdown\`, \`recoveryFromLow\`, \`volumeRatio\`, \`observedSupport\`, and \`observedResistance\`.
4. **Coverage and CU footer**: \`meta.coverage\`, \`meta.retrievedAt\`, and \`meta.cu\` (100 CU provisional reservation).`,
    workedInterpretation:
      "Across 167 closed 1H candles, PUMP fell into `sideways_consolidation` (`score 50 / 100`): drawdown was 25.8%, recovery 14.3%, and volume ratio 0.54 (just above the 0.50 low-volume penalty cutoff), leaving zero positive or negative adjustments. Support ($0.00375) and resistance ($0.00578) are the 7-day sample min/max, not order-book liquidity walls.",
    skillRules: [
      "Pass case-sensitive `--resolution` values exactly: `1m`, `5m`, `15m`, `30m`, `1H`, `4H`, `1D` (`1h` lowercase is rejected).",
      "Check `(to - from) / interval_seconds <= 5000` before choosing `--resolution 1m` over multi-day windows (`1m` maxes out at ~3.47 days; default 7 days at `1m` exceeds 5,000 intervals and fails preflight).",
    ],
    doesNotProve: [
      "A high pattern score (such as `uptrend_channel` at `75 / 100`) is a backward-looking price heuristic, not a statistically validated backtest or return forecast.",
      "`observedSupport` and `observedResistance` are simple window minimum low and maximum high, not order-book depth or AMM liquidity concentration.",
      "Bullish candlestick structure does not prove contract safety, unlocked-LP absence, or non-wash-traded volume.",
      "`gapCount > 0` often reflects periods with zero on-chain trades rather than missing API outages.",
    ],
    skillErrors: [
      "`INVALID_INPUT` (`Candle window exceeds 5000 intervals`): shorten `--window-days` (e.g. `--window-days 3` for `1m`) or choose a coarser `--resolution` (`5m`, `15m`, `1H`).",
      "Partial result (`Need at least 8 valid closed candles`): newly launched or illiquid tokens may have fewer than 8 traded intervals; widen `--window-days` or lower `--resolution`.",
    ],
    related: [
      {
        skill: "`skill-contract-dd`",
        whenToUse:
          "Pair this candlestick classification with contract controls and top-10 wallet concentration.",
      },
      {
        skill: "`skill-token-stats`",
        whenToUse:
          "Inspect USD buy/sell volume and active wallet counts across rolling 1h/24h windows (30 CU).",
      },
      {
        skill: "`skill-token-dd-score`",
        whenToUse:
          "Evaluate full 5-pillar token risk including security, holders, liquidity OHLC, and smart money.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].pattern` / `.score`",
        type: "`string \| null` / `number \| null`",
        meaning:
          "Matched pattern name and clamped `0-100` heuristic score (`null` when `< 8` valid closed candles).",
      },
      {
        path: "`data.skillAnalysis.findings[0].adjustments`",
        type: "`array`",
        meaning:
          "Ordered list of `{ reason, delta }` entries applied to the neutral `50` baseline.",
      },
      {
        path: "`data.skillAnalysis.findings[0].observedSupport` / `.observedResistance`",
        type: "`number`",
        meaning:
          "Minimum `l` and maximum `h` in USD across valid closed candles in the window.",
      },
      {
        path: "`data.skillAnalysis.findings[0].closedCandles` / `.invalidCandles` / `.gapCount`",
        type: "`integer`",
        meaning:
          "Valid closed bar count, discarded malformed bar count, and non-contiguous timestamp step count.",
      },
    ],
  },

  "skill-contract-dd": {
    mechanism:
      "Combines token overview (/defi/token_overview), Solana contract security (/defi/token_security), top-10 wallet distribution (/holder/v1/distribution), and optional closed-candle pattern analysis (/defi/v3/ohlcv) into an evidence-first report with compositeSafetyScore fixed to null.",
    concept:
      "Inspect a Solana token's contract authorities, wallet concentration, and chart behavior together without hiding missing checks behind a fake 'Safe' score. Steps 1-3 (`overview`, `security`, `distribution`) cost 78 CU and separate token-account concentration (`security.top10HolderPercent`) from owner-wallet concentration (`distribution` top-10 wallets). Step 4 (`candles`, 100 CU) adds the closed-candle pattern classifier and can be skipped via `--skip-kline`. Because honeypot simulation and independent LP-lock verification are not performed by these endpoints, `security-evidence` explicitly reports those checks in `missing` and sets `compositeSafetyScore: null` (resulting in `partial` coverage / exit code `5` by design).",
    useWhen: [
      '"Check the contract controls, top-10 wallet concentration, and chart pattern of <SOLANA_MINT>."',
      '"Review contract authorities and top-10 wallet holders on <SOLANA_MINT> without candles to save 100 CU."',
      '"Compare token-account concentration vs. top-10 wallet concentration on <SOLANA_MINT>."',
    ],
    disambiguation:
      "If the user asks for a 'due diligence score' (expecting a 0-100 letter grade), ask: 'Do you want the 0-100 five-pillar rating (`skill-token-dd-score`) or an unscored contract + top-10 wallet + chart evidence report (`skill-contract-dd`)?'",
    notFor: [
      "A 0-100 composite risk score and `A+` to `F` rating: use `skill-token-dd-score`.",
      "A single-call (30 CU) contract control check without distribution or candles: use `skill-token-security`.",
      "Historical 4h USD liquidity tracking alongside labeled holder cohorts: use `skill-rugcheck-audit` or `skill-lp-analysis`.",
    ],
    pipeline: [
      {
        step: "1 · `overview`",
        operation: "`token.overview` (`GET /defi/token_overview`)",
        inputFrom: "`--address`",
        extracts:
          "Token identity, price, market cap, liquidity, 24h volume, and price change",
        feedsInto: "`data.metrics` market snapshot & policy gate",
        mode: "Default & `--skip-kline`",
        cu: "18",
      },
      {
        step: "2 · `security`",
        operation: "`token.security` (`GET /defi/token_security`)",
        inputFrom: "`--address`",
        extracts:
          "`mintable` (`ownerAddress`), `freezeable` (`freezeAuthority`), `mutableMetadata`, `top10AccountShare`",
        feedsInto: "`security-evidence` finding & `data.metrics`",
        mode: "Default & `--skip-kline`",
        cu: "30",
      },
      {
        step: "3 · `distribution`",
        operation:
          "`token.holder-distribution` (`GET /holder/v1/distribution`)",
        inputFrom:
          "`--address` (`mode=top`, `top_n=10`, `address_type=wallet`)",
        extracts:
          "Top-10 owner wallets, token balances, and wallet-level `percent_of_supply`",
        feedsInto: "`data.metrics` & `data.sources`",
        mode: "Default & `--skip-kline`",
        cu: "30",
      },
      {
        step: "4 · `candles`",
        operation: "`market.ohlcv` (`GET /defi/v3/ohlcv`)",
        inputFrom:
          "`--address`, `--resolution` (default `15m`), `--window-days` (default `7`) or `--from/--to`",
        extracts:
          "11-pattern closed-candle classification, `0-100` chart heuristic score, support/resistance",
        feedsInto: "`kline` finding in `data.skillAnalysis.findings`",
        mode: "Default (omitted with `--skip-kline`)",
        cu: "100 (provisional)",
      },
    ],
    stopRule:
      "Passing `--skip-kline` stops after Step 3 (`distribution`), saving 100 CU. Default mode runs all 4 steps.",
    totalCuNote:
      "Default: 178 CU (4 calls, including 100 CU provisional OHLCV). With `--skip-kline`: 78 CU (3 calls).",
    modes: [
      {
        mode: "Default (with candles)",
        calls: "4",
        cu: "178 CU (provisional)",
        evidence:
          "Market snapshot + contract authorities + top-10 wallet distribution + closed-candle chart pattern.",
      },
      {
        mode: "Contract & ownership only (`--skip-kline`)",
        calls: "3",
        cu: "78 CU",
        evidence:
          "Market snapshot + contract authorities + top-10 wallet distribution (saves 100 CU).",
      },
    ],
    modeMatrix: {
      columns: ["Default (178 CU)", "`--skip-kline` (78 CU)"],
      rows: [
        {
          step: "1 · `overview` (`token.overview`)",
          cells: ["✅", "✅"],
          consequence: "Always runs.",
        },
        {
          step: "2 · `security` (`token.security`)",
          cells: ["✅", "✅"],
          consequence: "Always runs.",
        },
        {
          step: "3 · `distribution` (`token.holder-distribution`)",
          cells: ["✅", "✅"],
          consequence: "Always runs.",
        },
        {
          step: "4 · `candles` (`market.ohlcv`)",
          cells: ["✅", "-"],
          consequence:
            "`kline` pattern finding, support/resistance, and drawdown metrics are omitted.",
        },
      ],
    },
    budgetNotes:
      "Use `--skip-kline` whenever the user asks strictly about contract controls and holder concentration: it cuts reserved cost by 56% (178 CU -> 78 CU) and avoids the 5,000-interval OHLCV window constraint.",
    conclusionVariant:
      "Decision rules: Authority Resolution and Scope-Separated Concentration",
    conclusionSummary: `### 1. Solana authority resolution (\`securityControls\`)

Explicit provider booleans (\`mintable\` / \`isMintable\`, \`freezeable\`) take precedence. When absent on Solana, authority fields resolve deterministically:

$$\\text{active}(\\texttt{auth}) = \\begin{cases} \\text{false (inactive / revoked)} & \\text{if property exists and } \\texttt{auth} = \\text{null} \\text{ (or all-ones } \\texttt{111...111} \\text{ for freeze)} \\\\ \\text{true (active)} & \\text{if property is a valid 32-byte Solana Base58 address} \\\\ \\text{null (unknown)} & \\text{if property is absent or malformed} \\end{cases}$$

### 2. Concentration scope separation

- **Token-account share**: $S_{\\text{acct},10} = 100 \\times \\texttt{security.top10HolderPercent}$ (fraction $\\to \\%$).
- **Owner-wallet share**: $S_{\\text{wallet},10} = \\texttt{distribution.summary.percent\\_of\\_supply}$ (already $0..100\\%$, \`address_type = "wallet"\`).
- \`compositeSafetyScore\` is always \`null\` because bytecode auditing, sell simulation, and LP-lock verification are outside these steps. When Step 4 runs, closed candles follow the 11-pattern classifier in [references/details.md](references/details.md).`,
    stepDetails: [
      {
        step: "1 · `overview`",
        operation: "token.overview",
        mode: "All modes",
        maxCalls: "1",
        paramsSummary: "`address`.",
        extractsAndUnits:
          "`price`, `liquidity`, `v24hUSD`, `marketCap`, `fdv` (USD), `priceChange24hPercent` (`%`).",
        failureBehavior:
          "Contract mismatch or empty overview blocks subsequent steps for the token.",
      },
      {
        step: "2 · `security`",
        operation: "token.security",
        mode: "All modes",
        maxCalls: "1",
        paramsSummary: "`address`.",
        extractsAndUnits:
          "`mintable`, `freezeable`, `mintBasis`, `freezeBasis`, `mutableMetadata`, and `top10AccountShare` (raw fraction in `security-evidence`, `%` in `data.metrics`).",
        failureBehavior:
          "Always appends `Honeypot simulation and LP-lock verification are not provided by these steps.` to `findings[].missing`.",
      },
      {
        step: "3 · `distribution`",
        operation: "token.holder-distribution",
        mode: "All modes",
        maxCalls: "1",
        paramsSummary:
          '`token_address`, `mode: "top"`, `top_n: 10`, `address_type: "wallet"`, `limit: 10`.',
        extractsAndUnits:
          "Top-10 owner wallets and `summary.percent_of_supply` (`0..100%`).",
        failureBehavior: "Recorded in `data.missing` if unavailable.",
      },
      {
        step: "4 · `candles`",
        operation: "market.ohlcv",
        mode: "Default (omitted with `--skip-kline`)",
        maxCalls: "1",
        paramsSummary:
          "`address`, `type: resolution` (default `15m`), `time_from: from`, `time_to: to`.",
        extractsAndUnits:
          'Produces `findings[]` entry `{ kind: "kline", pattern, score, trend, drawdown, observedSupport, observedResistance }`.',
        failureBehavior:
          "Requires `<= 5000` intervals at preflight and `>= 8` closed bars at runtime.",
      },
    ],
    deepConclusion: `### Why \`data.status\` is \`partial\` (exit code 5) even when all 4 HTTP calls succeed

Despite the historical title *Contract Due-Diligence Score*, this skill intentionally refuses to emit a composite safety number (\`compositeSafetyScore: null\`). \`security-evidence.missing\` always records unverified honeypot simulation and LP-lock checks, which propagates \`meta.coverage = "partial"\` and CLI exit code \`5\`. Always parse stdout JSON on exit \`5\` rather than treating it as a failed command.`,
    answerChecklist: [
      "Report `mintable`, `mintBasis`, `freezeable`, `freezeBasis`, and `mutableMetadata` from `security-evidence` and `data.metrics`.",
      "Report both `top10AccountShare` (`token.security`, converted to `%`) and top-10 wallet concentration (`token.holder-distribution`), distinguishing accounts from wallets.",
      "Summarize market snapshot (`priceUsd`, `liquidityUsd`, `volume24hUsd`) from `data.metrics[0]`.",
      "When `--skip-kline` was not used, report the `kline` finding (`pattern`, `score`, `trend`, `drawdown`, `observedSupport`, `observedResistance`).",
      "State explicitly that `compositeSafetyScore` is `null` and honeypot/LP-lock checks are unverified, plus `meta.retrievedAt` and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Market & contract controls**: symbol/mint, price, liquidity, 24h volume, mint authority status + basis, freeze authority status + basis, and mutable metadata.
2. **Ownership concentration**: top-10 owner wallets (\`distribution\`) vs. top-10 token accounts (\`security\`), with top holder rows.
3. **Chart context** *(omit when \`--skip-kline\` is set)*: candle resolution/window, \`pattern\`, heuristic \`score / 100\`, \`drawdown\`, support, and resistance.
4. **Unverified checks & CU footer**: explicit note that honeypot simulation, source-code audit, and LP locks are not verified (\`compositeSafetyScore: null\`), \`meta.retrievedAt\`, and \`meta.cu\`.`,
    workedInterpretation:
      "Top-10 token accounts hold 59.4% of PUMP while mint and freeze authorities were unknown in that fixture, and 15m candles over 7d showed `bounce_off_lows` after a 25.1% drawdown. Positive bounce price action never substitutes for missing authority, honeypot, or LP-lock evidence.",
    skillRules: [
      "Treat CLI exit code `5` as expected output on this skill and parse stdout JSON normally.",
      "Never infer contract safety from a high candlestick `kline.score`.",
    ],
    doesNotProve: [
      "Revoked mint and freeze authorities do not rule out Token-2022 transfer hooks, extreme transfer fees, or unlocked LP rug pulls.",
      "A bullish candlestick pattern (`uptrend_channel` or `bounce_off_lows`) provides zero evidence that selling works for non-whitelisted wallets.",
      "Top-10 wallet share below 50% does not rule out coordinated sniper or bundler wallets split across >10 addresses.",
      "This skill does not inspect Rust/Anchor program source code or on-chain LP locker contracts.",
    ],
    skillErrors: [
      'Exit code `5` (`meta.coverage: "partial"`): normal behavior because honeypot/LP-lock verification is intentionally flagged in `missing`; read stdout JSON.',
      "`INVALID_INPUT` (`Candle window exceeds 5000 intervals`): pass `--skip-kline`, shorten `--window-days`, or choose `1H` / `4H` resolution.",
    ],
    related: [
      {
        skill: "`skill-token-dd-score`",
        whenToUse:
          "User wants an actual 0-100 composite score (`A+` to `F`) across 5 pillars.",
      },
      {
        skill: "`skill-token-security`",
        whenToUse:
          "User wants all 9 normalized security checks (including transfer fees & reported LP/honeypot flags) in 30 CU.",
      },
      {
        skill: "`skill-rugcheck-audit`",
        whenToUse:
          "User wants labeled holder cohorts (`dev`, `sniper`, `bundler`) and 4h USD liquidity history instead of price candles.",
      },
    ],
    fieldsDictionary: [
      {
        path: '`data.skillAnalysis.findings[]` (`kind: "security-evidence"`)',
        type: "`object`",
        meaning:
          "`{ compositeSafetyScore: null, mintable, freezeable, mintBasis, freezeBasis, top10AccountShare (0..1 fraction), missing }`.",
      },
      {
        path: '`data.skillAnalysis.findings[]` (`kind: "kline"`)',
        type: "`object` (optional)",
        meaning:
          "Closed-candle pattern classification and 0-100 chart heuristic score (omitted with `--skip-kline`).",
      },
      {
        path: "`data.metrics[]`",
        type: "`array`",
        meaning:
          "Normalized overview, security (`top10HolderPct` in `%`), and top-10 wallet distribution metrics.",
      },
    ],
  },

  "skill-rugcheck-audit": {
    mechanism:
      "Gathers Birdeye token overview, contract security, top-20 holder wallets, labeled holder cohorts, and 4h historical USD liquidity snapshots (/defi/v3/liquidity/history/token) to audit rug-risk evidence without calling RugCheck.org or fabricating safety verdicts.",
    concept:
      "Evaluate rug-pull exposure from measured on-chain observations rather than price-drop proxies. Across 5 fixed steps (258 CU), the skill pairs Solana authority checks (`security`) with top-20 wallet balances (`holders`), labeled risk cohorts (`profile`: `dev`, `sniper`, `bundler`, `insider`), and actual `liquidity_usd` snapshots (`liquidity` at 4h resolution over `--window-days`, default 7d). It computes exact first-to-last percentage change in USD liquidity when $\\ge 2$ snapshots exist, keeps unverified honeypot simulation and LP-lock checks explicitly listed in `missing`, and clarifies that it uses Birdeye Data Services exclusively (not RugCheck.org).",
    useWhen: [
      '"Audit <SOLANA_MINT> for rug-pull risk and check whether liquidity dropped this week."',
      '"Inspect contract authorities, dev/sniper/bundler cohorts, and 7-day liquidity history on <SOLANA_MINT>."',
      '"Check top-20 holders and historical USD liquidity changes on <SOLANA_MINT>."',
    ],
    disambiguation:
      "If the user asks for a 'quick rug check' and wants minimal CU cost without historical liquidity snapshots, ask: 'Do you want the 30-CU single-call security checklist (`skill-token-security`) or the 258-CU audit including cohorts and 4h liquidity history (`skill-rugcheck-audit`)?'",
    notFor: [
      "Querying third-party RugCheck.org scores or locker registries (this skill uses Birdeye APIs only).",
      "A fast 30-CU contract flag check without liquidity history: use `skill-token-security`.",
      "A 0-100 five-pillar composite score with 15m liquidity OHLC stability and 0-CU re-scoring: use `skill-token-dd-score`.",
      "Per-pool DEX breakdown and individual pair 24h volume: use `skill-lp-analysis`.",
    ],
    pipeline: [
      {
        step: "1 · `overview`",
        operation: "`token.overview` (`GET /defi/token_overview`)",
        inputFrom: "`--address`",
        extracts:
          "Current price, market cap, FDV, snapshot USD liquidity, and 24h volume",
        feedsInto: "`data.metrics[0]` market baseline",
        mode: "Default (single mode)",
        cu: "18",
      },
      {
        step: "2 · `security`",
        operation: "`token.security` (`GET /defi/token_security`)",
        inputFrom: "`--address`",
        extracts:
          "Solana `mintable` / `freezeable` status + basis, `mutableMetadata`, `top10HolderPercent`",
        feedsInto: "`security-evidence` finding",
        mode: "Default",
        cu: "30",
      },
      {
        step: "3 · `holders`",
        operation: "`token.holders` (`GET /defi/v3/token/holder`)",
        inputFrom: "`--address` (`mode=wallet`, `limit=20`)",
        extracts: "Top 20 holder wallets and raw/UI token balances",
        feedsInto: "`data.sources` & holder concentration metrics",
        mode: "Default",
        cu: "30",
      },
      {
        step: "4 · `profile`",
        operation: "`token.holder-profile` (`GET /token/v1/holder-profile`)",
        inputFrom: "`--address` (`interval=1h`)",
        extracts:
          "Labeled cohorts (`dev`, `sniper`, `bundler`, `insider`, `smart_trader`, `whales`, `kol`) counts & supply %",
        feedsInto: "Cohort metrics in `data.metrics`",
        mode: "Default",
        cu: "30",
      },
      {
        step: "5 · `liquidity`",
        operation:
          "`token.liquidity-history` (`GET /defi/v3/liquidity/history/token`)",
        inputFrom:
          "`--address`, `resolution=4h`, `time=to`, `count = min(100, ceil((to - from)/14400))`",
        extracts:
          "Timestamped `liquidity_usd` snapshots -> `liquidityChangePct` across the window",
        feedsInto: "`liquidity-change` finding",
        mode: "Default",
        cu: "150 (provisional 4h max tier)",
      },
    ],
    stopRule:
      "Runs all 5 steps sequentially unless halted early by budget, auth failure, or policy gate.",
    totalCuNote:
      "258 CU before retries (108 CU fixed across Steps 1-4 + 150 CU provisional reservation for `4h` liquidity history; editing Step 5 resolution to `1m` or `1D` changes Step 5 reservation to 60 CU or 600 CU).",
    modes: [
      {
        mode: "Default (`--window-days 7`, `4h` liquidity snapshots)",
        calls: "5",
        cu: "258 CU (provisional)",
        evidence:
          "Overview + contract controls + top-20 wallets + labeled cohorts + up to 100 4h liquidity snapshots.",
      },
    ],
    modeMatrix: {
      columns: ["Default (5 steps, 258 CU)"],
      rows: [
        {
          step: "1-4 · `overview`, `security`, `holders`, `profile`",
          cells: ["✅"],
          consequence:
            "Core identity, authority, top-20 wallet, and labeled cohort evidence (108 CU combined).",
        },
        {
          step: "5 · `liquidity` (`token.liquidity-history`)",
          cells: ["✅"],
          consequence:
            "Reserves $3 \\times \\text{base}$ CU (`150 CU` at `4h`); required to measure `liquidityChangePct` without price proxies.",
        },
      ],
    },
    budgetNotes:
      "Step 5 (`token.liquidity-history`) reserves $3 \\times \\text{base}$ CU (the maximum $>100$-day lookback multiplier for `count <= 100`: `150 CU` at `4h`), while upstream Birdeye bills `50 CU` ($<1$d) or `75 CU` ($1\\text{--}100$d). Pass `--max-cu 260` (or higher if allowing retries) so Step 5 is not cut off after spending 108 CU on Steps 1-4.",
    conclusionVariant:
      "Decision rules: Authority, Cohort, and Measured Liquidity-Change Rules",
    conclusionSummary: `### 1. Historical liquidity change equation

Using the valid sorted \`liquidity_usd\` snapshots from Step 5, let $p_i = (t_i, L_i)$ for $i = 0, \\dots, m - 1$ with $m \\ge 2$ and $L_0 > 0$ (evaluated in exact \`BigNumber\` decimal arithmetic):

$$\\Delta L_{\\%} = \\left(\\frac{L_{m-1}}{L_0} - 1\\right) \\times 100$$

If $m < 2$ or $L_0 \\le 0$, \`liquidityChangePct\` is \`null\` and \`missing\` records \`Need at least two liquidity snapshots\`.

### 2. Authority & non-overlapping cohort discipline

- **Authorities**: explicit booleans take precedence; on Solana, present \`ownerAddress: null\` / \`freezeAuthority: null\` (or all-ones freeze sentinel) means inactive, while absent properties stay \`null\` (\`unknown\`).
- **Cohorts**: \`dev\`, \`sniper\`, \`bundler\`, and \`insider\` shares from \`holder-profile\` are reported individually and never summed into a single percentage because wallets can hold multiple Birdeye tags.
- **No synthetic Safe verdict**: \`compositeSafetyScore\` stays \`null\`, and unverified honeypot/LP-lock checks are always listed in \`missing\`.`,
    stepDetails: [
      {
        step: "1 · `overview`",
        operation: "token.overview",
        mode: "Default",
        maxCalls: "1",
        paramsSummary: "`address`.",
        extractsAndUnits:
          "Market cap, FDV, current USD liquidity, 24h USD volume.",
        failureBehavior: "Empty overview stops dependent token steps.",
      },
      {
        step: "2 · `security`",
        operation: "token.security",
        mode: "Default",
        maxCalls: "1",
        paramsSummary: "`address`.",
        extractsAndUnits:
          "`mintable`, `freezeable`, `mintBasis`, `freezeBasis`, `top10AccountShare` (0..1 fraction; multiply by 100 for `%`).",
        failureBehavior:
          "Records unverified honeypot/LP-lock notice in `findings[0].missing`.",
      },
      {
        step: "3 · `holders`",
        operation: "token.holders",
        mode: "Default",
        maxCalls: "1",
        paramsSummary: '`address`, `mode: "wallet"`, `limit: 20`.',
        extractsAndUnits: "Top 20 holder wallets (`owner`, `ui_amount`).",
        failureBehavior: "Appends to `data.missing` on failure.",
      },
      {
        step: "4 · `profile`",
        operation: "token.holder-profile",
        mode: "Default",
        maxCalls: "1",
        paramsSummary: '`token_address`, `interval: "1h"`.',
        extractsAndUnits:
          "Per-tag `holder_count`, `percent_of_supply` (`0..100%`), and 1h buy/sell USD.",
        failureBehavior: "Appends to `data.missing` on failure.",
      },
      {
        step: "5 · `liquidity`",
        operation: "token.liquidity-history",
        mode: "Default",
        maxCalls: "1",
        paramsSummary:
          '`address`, `resolution: "4h"`, `time: to`, `direction: "back"`, `count: min(100, ceil((to - from)/14400))`.',
        extractsAndUnits:
          'Produces `{ kind: "liquidity-change", liquidityChangePct (decimal string), snapshots }`.',
        failureBehavior:
          "Fewer than 2 snapshots leaves `liquidityChangePct: null`.",
      },
    ],
    deepConclusion: `### Why declining \`liquidity_usd\` does not prove an LP withdrawal

In constant-product or concentrated-liquidity AMMs (e.g. Raydium, Orca, Pump AMM) paired against SOL or USDC, USD pool liquidity $L_{\\text{usd}} = V_{\\text{token,usd}} + V_{\\text{quote,usd}}$ falls automatically when the token's USD price drops (or when SOL's USD price drops), even if zero LP tokens were burned or withdrawn. Treat a negative \`liquidityChangePct\` as a depth contraction signal requiring pool/mint-burn inspection (\`skill-lp-analysis\` or \`token mint-burn\`), never as proof that the developer pulled LP.`,
    answerChecklist: [
      "Clarify upfront that data comes from Birdeye Data Services (not RugCheck.org).",
      "Report `mintable`, `freezeable` (with basis), `mutableMetadata`, and top-10 token-account share (`top10AccountShare * 100`).",
      "Summarize top-20 holder concentration and labeled risk cohorts (`dev`, `sniper`, `bundler`, `insider`) from `data.metrics` without summing overlapping cohort percentages.",
      "Report `liquidityChangePct` and `snapshots` count across the observation window from the `liquidity-change` finding.",
      "List unverified checks (`missing`, including honeypot simulation and independent LP-lock verification), `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Audit scope & controls**: symbol/mint, Birdeye-only data note, mint authority, freeze authority, mutable metadata, and current USD liquidity.
2. **Holders & labeled cohorts**: top-10 token-account share, top holder wallets (from 20-row sample), and individual \`dev\`, \`sniper\`, \`bundler\`, \`insider\` cohort counts/shares.
3. **Liquidity history**: window, \`snapshots\` count, and \`liquidityChangePct\` (with note that USD drops can reflect price movement as well as LP changes).
4. **Unverified checks & CU footer**: explicit gaps (honeypot simulation, LP-lock verification), \`meta.retrievedAt\`, and \`meta.cu\`.`,
    workedInterpretation:
      "Over 42 4h snapshots (7 days), PUMP's aggregate USD liquidity shifted -3.1%, while top-10 token accounts held 59.4% and mint/freeze fields were unknown in that sample. Exit code `5` (`partial`) is expected because honeypot simulation and independent LP-lock verification remain outside Birdeye's snapshot endpoints.",
    skillRules: [
      "Never state or imply that this skill queried RugCheck.org.",
      "Parse stdout JSON when CLI exits `5` (`partial`); `security-evidence` intentionally marks unverified honeypot/LP-lock checks as `missing`.",
    ],
    doesNotProve: [
      "A negative `liquidityChangePct` does not prove the creator removed liquidity; token or SOL price declines also reduce USD pool value.",
      "Stable historical liquidity does not prove LP tokens are locked; an unlocked pool can be drained in a single future block.",
      "`0%` `dev` cohort holding does not prove insiders exited if tokens were distributed to unlabeled wallets.",
      "Absence of red flags does not establish sellability (no swap/honeypot simulation is executed).",
    ],
    skillErrors: [
      "Exit code `5` (`partial`): expected because honeypot simulation and LP-lock verification are always disclosed in `missing`.",
      "`CU_BUDGET_EXCEEDED` at Step 5: `token.liquidity-history` reserves 150 CU (`4h`) or 600 CU (`1D`); budget at least 260 CU for default runs.",
    ],
    related: [
      {
        skill: "`skill-lp-analysis`",
        whenToUse:
          "Break liquidity down by individual DEX pools and inspect specific pair 24h volumes.",
      },
      {
        skill: "`skill-token-security`",
        whenToUse:
          "Check transfer-fee basis points and provider-reported `isHoneypot`/`lpLocked` flags in 30 CU.",
      },
      {
        skill: "`skill-token-dd-score`",
        whenToUse:
          "Compute a 0-100 composite risk score with 15m exit-liquidity drawdown gating.",
      },
    ],
    fieldsDictionary: [
      {
        path: '`data.skillAnalysis.findings[]` (`kind: "security-evidence"`)',
        type: "`object`",
        meaning:
          "Authority controls, `top10AccountShare` (`0..1`), and explicit `missing` audit gaps.",
      },
      {
        path: '`data.skillAnalysis.findings[]` (`kind: "liquidity-change"`)',
        type: "`object`",
        meaning:
          "`{ liquidityChangePct (string | null), snapshots (integer), sourceIds, missing, basis }`.",
      },
      {
        path: "`data.metrics[]`",
        type: "`array`",
        meaning:
          "Normalized overview metrics and per-cohort `token.holder-profile` rows.",
      },
    ],
  },
};
