// Detailed operational, mathematical, and decision-rule specifications for the 7 Wallet and Cohort skills.
export const walletSpecs = {
  "skill-wallet-score": {
    mechanism:
      "Fetches matched 30-day and 90-day duration_only PnL summaries, 24-hour PnL context, up to 100 30-day position details, and optional holdings and first-funding provenance to compute a 0-100 four-component Wallet Alpha score with strict sustainability caps.",
    concept:
      "Evaluate whether a Solana wallet's recent gains reflect repeatable trading quality rather than a single lucky lottery ticket or unrealized bagholding. The scorer (`reference-alpha-v3.2-strict-v1`) blends Profitability (35%), Consistency (35%), Trade Quality (20%), and Activity (10%) across matched `30d` and `90d` `duration_only` PnL windows plus up to 100 `30d` positions under the same accounting method (`wac` or `net_cash`), then applies sustainability caps when 30d PnL is non-positive (`<= 39`), 90d PnL is non-positive (`<= 49`), or the prior 60 days lost more than $100 (`<= 69`). Missing or mismatched required inputs keep `alphaScore: null` rather than zero-filling. Passing `--skip-portfolio --skip-first-funded` trims cost from 190 CU down to 120 CU while preserving the full alpha calculation.",
    useWhen: [
      '"Score Solana wallet <WALLET_ADDRESS> from 0 to 100 and show the component breakdown."',
      '"Is <WALLET_ADDRESS> a consistent trader worth watching, or did one lucky trade carry its 30d PnL?"',
      '"Estimate the CU to compute Wallet Score on <WALLET_ADDRESS> without holdings or first-funding checks."',
      '"Compare <WALLET_ADDRESS>\'s 30d profitability against its 90d sustainability."',
    ],
    disambiguation:
      "If the user supplies multiple wallet addresses and asks 'which wallet scores highest?', ask: 'Should I run relative side-by-side ranking across the list (`skill-smart-money-leaderboard`, 90 CU/wallet) or compute standalone 0-100 Alpha scores (`skill-wallet-score`, 120-190 CU/wallet)?'",
    notFor: [
      "Ranking 2 to 10 candidate wallets side by side in one call plan: use `skill-smart-money-leaderboard`.",
      "Classifying trade frequency and loss-share tier over a 7d window: use `skill-wallet-style`.",
      "Comparing 5 separate PnL windows (24h, 7d, 30d, 90d, all-time) with recent transaction history: use `skill-wallet-analysis`.",
      "Discovering candidate smart-money wallets across the market without an address: use `skill-smart-wallets`.",
    ],
    pipeline: [
      {
        step: "1 · `pnl30`",
        operation: "`portfolio.pnl-summary` (`GET /wallet/v2/pnl/summary`)",
        inputFrom:
          "`--address`, `duration=30d`, `--pnl-method` (`wac` | `net_cash`), `position_scope=duration_only`",
        extracts:
          "$R_{30}$, $U_{30}$, $I_{30}$, $S_{30}$, $W_{30}$, $L_{30}$, $T_{30}$",
        feedsInto: "All 4 Alpha components & 30d sustainability cap",
        mode: "Required for Alpha",
        cu: "30",
      },
      {
        step: "2 · `pnl90`",
        operation: "`portfolio.pnl-summary` (`GET /wallet/v2/pnl/summary`)",
        inputFrom:
          "`--address`, `duration=90d`, `--pnl-method`, `position_scope=duration_only`",
        extracts:
          "$R_{90}$ -> prior 60-day realized PnL $R_{\\text{prev}} = R_{90} - R_{30}$",
        feedsInto:
          "Consistency trend score $S_{\\text{trend}}$ & 90d/prior-60d caps",
        mode: "Required for Alpha",
        cu: "30",
      },
      {
        step: "3 · `pnl24`",
        operation: "`portfolio.pnl-summary` (`GET /wallet/v2/pnl/summary`)",
        inputFrom:
          "`--address`, `duration=24h`, `--pnl-method`, `position_scope=duration_only`",
        extracts:
          "24h realized/unrealized PnL and trade count (context only; never enters Alpha formula)",
        feedsInto: "`data.metrics` recent-day context",
        mode: "All modes",
        cu: "30",
      },
      {
        step: "4 · `pnl-details`",
        operation: "`portfolio.pnl-details` (`POST /wallet/v2/pnl/details`)",
        inputFrom:
          "`--address`, `duration=30d`, `--pnl-method`, `position_scope=duration_only`, `limit=100`",
        extracts:
          "Up to 100 token positions ($R_i, U_i, I_i, \\text{pct}_i, \\text{buy}_i, \\text{sell}_i$) -> diversification $D$ and position quality",
        feedsInto: "Consistency $S_{\\text{dist}}$ & Trade Quality $Q$",
        mode: "Required for Alpha (skipped by `--skip-positions`, setting score `null`)",
        cu: "30",
      },
      {
        step: "5 · `holdings`",
        operation: "`portfolio.holdings` (`GET /wallet/v2/current-net-worth`)",
        inputFrom: "`--address`, `limit=100`",
        extracts: "Current net worth and up to 100 held token balances/weights",
        feedsInto: "`data.metrics` portfolio context",
        mode: "Default (omitted by `--skip-portfolio`)",
        cu: "30",
      },
      {
        step: "6 · `first-funded`",
        operation:
          "`portfolio.first-funded` (`POST /wallet/v2/tx/first-funded`)",
        inputFrom: "`--address`",
        extracts:
          "First funding transaction, funder address, and timestamp (provenance only)",
        feedsInto: "`data.sources` provenance context",
        mode: "Default (omitted by `--skip-first-funded`)",
        cu: "40",
      },
    ],
    stopRule:
      "Default runs all 6 steps (190 CU). Passing `--skip-portfolio --skip-first-funded` stops after the 4 PnL/position steps (120 CU) while keeping the full Alpha score intact.",
    totalCuNote:
      "Default: 190 CU (6 calls). Alpha-only (`--skip-portfolio --skip-first-funded`): 120 CU (4 calls). Skipping positions (`--skip-positions`) saves 30 CU but makes `alphaScore` unavailable (`null`).",
    modes: [
      {
        mode: "Default (full context)",
        calls: "6",
        cu: "190 CU",
        evidence:
          "0-100 Alpha score + 24h/30d/90d PnL + 100 positions + current holdings + first-funding provenance.",
      },
      {
        mode: "Alpha-only (`--skip-portfolio --skip-first-funded`)",
        calls: "4",
        cu: "120 CU",
        evidence:
          "Identical 0-100 Alpha score and 4-component breakdown without holdings or funding provenance (saves 70 CU).",
      },
    ],
    modeMatrix: {
      columns: [
        "Default (190 CU)",
        "`--skip-portfolio --skip-first-funded` (120 CU)",
        "`--skip-positions` (160 CU)",
      ],
      rows: [
        {
          step: "1-3 · `pnl30`, `pnl90`, `pnl24` (`portfolio.pnl-summary`)",
          cells: ["✅", "✅", "✅"],
          consequence:
            "Always run (90 CU combined); editing `pnl30`/`pnl90` durations via overrides invalidates Alpha.",
        },
        {
          step: "4 · `pnl-details` (`portfolio.pnl-details`)",
          cells: ["✅", "✅", "-"],
          consequence:
            "`alphaScore` and `components` become `null` (`Position details unavailable`).",
        },
        {
          step: "5 · `holdings` (`portfolio.holdings`)",
          cells: ["✅", "-", "✅"],
          consequence:
            "Current net-worth and token holdings snapshot omitted; Alpha score is unaffected.",
        },
        {
          step: "6 · `first-funded` (`portfolio.first-funded`)",
          cells: ["✅", "-", "✅"],
          consequence: "Funding provenance omitted; Alpha score is unaffected.",
        },
      ],
    },
    budgetNotes:
      "When evaluating multiple wallets under a tight CU budget, pass `--skip-portfolio --skip-first-funded` to drop cost by ~37% (190 CU -> 120 CU per wallet) with zero change to `alphaScore` or `components`.",
    conclusionVariant:
      "Scoring model: Four-Component Wallet Alpha and Sustainability Caps (`reference-alpha-v3.2-strict-v1`)",
    conclusionSummary: `### 1. Required scope & helper definitions

Let $\\operatorname{clamp}(x) = \\min(\\max(x, 0), 100)$. Scoring requires matched wallet, \`pnl_method\`, \`position_scope = "duration_only"\`, $I_{30} > 0$, and $m \\ge 1$ valid 30d positions $(R_i, U_i, I_i, \\text{pct}_i, b_i, s_i)$:

$$\\text{WR}_{30} = \\frac{W_{30}}{W_{30} + L_{30}}, \\quad R_{\\text{prev}} = R_{90} - R_{30}, \\quad C = \\begin{cases} \\dfrac{\\max_i \\max(0, R_i)}{\\sum_i \\max(0, R_i)} & \\sum_i \\max(0, R_i) > 0 \\\\ 1 & \\text{otherwise} \\end{cases}, \\quad D = 100(1 - C)$$

$$S_{\\text{conf}} = \\operatorname{clamp}\\!\\left(\\frac{\\ln(1 + T_{30})}{\\ln 301} \\cdot 100\\right)$$

### 2. Four component equations and sustainability caps

- **Profitability ($35\\%$)** ($E_{30} = \\min(R_{30}, R_{30} + U_{30})$):
  $$P = \\operatorname{clamp}\\!\\Biggl(\\max\\!\\left(\\operatorname{clamp}\\!\\left(\\frac{E_{30}/\\max(I_{30},1) + 0.05}{0.35}\\cdot 100\\right),\\; \\mathbb{I}_{R_{30}>0}\\operatorname{clamp}\\!\\left(20\\log_{10}\\frac{\\max(R_{30},1)}{100}\\right)\\right) \\cdot \\left(1 - \\mathbb{I}_{U_{30}<0 \\land R_{30}>0}\\min\\!\\left(1, \\frac{|U_{30}|}{R_{30}}\\right)\\right)\\Biggr)$$
- **Consistency ($35\\%$)**: $K = 0.20\\,\\operatorname{clamp}\\!\\left(\\frac{\\text{WR}_{30}}{0.60}\\cdot 100\\right) + 0.40\\,S_{\\text{trend}} + 0.25\\,S_{\\text{dist}} + 0.15\\,S_{\\text{conf}}$
- **Trade Quality ($20\\%$)**: $Q = 0.35\\,S_{\\text{real}} + 0.35\\,D + 0.30\\,\\dfrac{\\sum_i \\max(I_i, 10^{-9})\\,s_i}{\\sum_i \\max(I_i, 10^{-9})}$
- **Activity ($10\\%$)**: $A = \\left(0.60\\,\\operatorname{clamp}\\!\\left(20\\log_{10}\\frac{\\max(I_{30}, S_{30}, 1)}{1000}\\right) + 0.40\\,S_{\\text{conf}}\\right) \\cdot \\begin{cases} \\max\\!\\left(\\sqrt{300/T_{30}},\\, 0.70\\right) & T_{30} > 300 \\\\ 1 & T_{30} \\le 300 \\end{cases}$

$$\\alpha_{\\text{raw}} = 0.35 P + 0.35 K + 0.20 Q + 0.10 A, \\qquad \\alpha = \\operatorname{round}_2\\!\\begin{cases} \\min(\\alpha_{\\text{raw}}, 39) & R_{30} \\le 0 \\\\ \\min(\\alpha_{\\text{raw}}, 49) & R_{30} > 0 \\land R_{90} \\le 0 \\\\ \\min(\\alpha_{\\text{raw}}, 69) & R_{30} > 0 \\land R_{90} > 0 \\land R_{\\text{prev}} < -100 \\\\ \\alpha_{\\text{raw}} & \\text{otherwise} \\end{cases}$$

See [references/details.md](references/details.md) for the exact sub-equations of $S_{\\text{trend}}$, $S_{\\text{dist}}$, $S_{\\text{real}}$, and $s_i$.`,
    stepDetails: [
      {
        step: "1-3 · `pnl30`, `pnl90`, `pnl24`",
        operation: "portfolio.pnl-summary",
        mode: "All modes",
        maxCalls: "3 (one per duration: `30d`, `90d`, `24h`)",
        paramsSummary:
          '`wallet: address`, `duration` (`30d` | `90d` | `24h`), `pnl_method: pnlMethod` (default `wac`), `position_scope: "duration_only"`.',
        extractsAndUnits:
          "USD `realized_profit_usd`, `unrealized_usd`, `total_usd`, `cashflow_usd.{total_invested, total_sold}`, and integer `counts.{total_win, total_loss, total_trade, win_rate}`.",
        failureBehavior:
          "Missing summary fields, $W_{30}+L_{30}=0$, $I_{30} \\le 0$, or scope/method mismatch sets `alphaScore: null` with explicit reasons in `findings[0].missing`.",
      },
      {
        step: "4 · `pnl-details`",
        operation: "portfolio.pnl-details",
        mode: "Default (omitted with `--skip-positions`)",
        maxCalls: "1",
        paramsSummary:
          '`wallet: address`, `duration: "30d"` (validated at preflight), `pnl_method: pnlMethod`, `position_scope: "duration_only"`, `limit: 100`.',
        extractsAndUnits:
          "Up to 100 per-token position rows: `pnl.{realized_profit_usd, unrealized_usd, total_percent}`, `counts.{total_buy, total_sell}`, `cashflow_usd.total_invested`.",
        failureBehavior:
          "Empty positions or any position row missing required numeric fields causes `alphaScore: null` rather than dropping bad rows silently.",
      },
      {
        step: "5 · `holdings`",
        operation: "portfolio.holdings",
        mode: "Default (omitted with `--skip-portfolio`)",
        maxCalls: "1",
        paramsSummary: "`wallet: address`, `limit: 100`.",
        extractsAndUnits:
          "Current net worth and up to 100 token holdings (`observedWeightPct` computed over priced rows on the fetched page).",
        failureBehavior:
          'Failure marks `data.status = "partial"` without invalidating `alphaScore`.',
      },
      {
        step: "6 · `first-funded`",
        operation: "portfolio.first-funded",
        mode: "Default (omitted with `--skip-first-funded`)",
        maxCalls: "1",
        paramsSummary: "`wallet: address` (single-wallet POST body).",
        extractsAndUnits:
          "First observed funding source and timestamp (provenance only, not verified wallet creation age).",
        failureBehavior:
          "Failure or absent funding record leaves `alphaScore` intact.",
      },
    ],
    deepConclusion: `### Sub-component formulas in \`walletAlpha\`

1. **90-day vs. 30-day daily trend consistency ($S_{\\text{trend}}$)**:
   Let daily realized pace ratio be $\\rho = \\dfrac{R_{30} / 30}{R_{\\text{prev}} / 60}$ when $R_{30} > 0 \\land R_{\\text{prev}} > 0$:
   $$S_{\\text{trend}} = \\begin{cases} 50 & |R_{30}| \\le 100 \\land |R_{\\text{prev}}| \\le 100 \\\\ 70 + 30 \\min(\\rho,\\, 1/\\rho) & R_{30} > 0 \\land R_{\\text{prev}} > 0 \\\\ 85 & R_{30} > 0 \\land |R_{\\text{prev}}| \\le 100 \\\\ 35 & R_{30} > 0 \\land R_{\\text{prev}} < -100 \\\\ 15 & R_{30} \\le 0 \\land R_{\\text{prev}} > 0 \\\\ 0 & R_{30} \\le 0 \\land R_{\\text{prev}} \\le 0 \\end{cases}$$

2. **Closed-position win breadth and diversification ($S_{\\text{dist}}$)**:
   Define closed positions $\\mathcal{C} = \\{i : b_i > 0 \\land s_i > 0\\}$ and profitable closed subset $\\mathcal{C}_{+} = \\{i \\in \\mathcal{C} : R_i > 0\\}$:
   $$S_{\\text{dist}} = \\begin{cases} 0 & |\\mathcal{C}| = 0 \\\\ \\operatorname{clamp}\\!\\left(0.60\\,\\operatorname{clamp}\\!\\left(\\frac{|\\mathcal{C}_{+}| / |\\mathcal{C}|}{0.60}\\cdot 100\\right) + 0.40\\,D\\right) & |\\mathcal{C}| > 0 \\end{cases}$$

3. **Realized-vs-unrealized profit ratio ($S_{\\text{real}}$) and invested-weighted position quality ($s_i$)**:
   $$S_{\\text{real}} = \\begin{cases} \\dfrac{100\\,\\max(R_{30}, 0)}{\\max(R_{30}, 0) + \\max(U_{30}, 0)} & \\max(R_{30}, 0) + \\max(U_{30}, 0) > 0 \\\\[8pt] 0 & \\text{otherwise} \\end{cases}$$
   $$s_i = \\begin{cases} \\operatorname{clamp}\\!\\left(\\dfrac{R_i}{|U_i|}\\cdot 100\\right) & R_i > 0 \\land U_i < 0 \\\\[6pt] 100 & R_i > 0 \\land U_i \\ge 0 \\\\[6pt] \\operatorname{clamp}\\!\\bigl(50(1 - |\\min(\\text{pct}_i, 0)|),\\, 0,\\, 50\\bigr) & R_i \\le 0 \\end{cases}$$

Notice why the sample wallet \`FtFt...kJPQ\` in \`SKILL.md\` shows \`profitability = 0\` despite positive realized PnL: when open unrealized losses $|U_{30}| \\ge R_{30}$, the unrealized-drag factor $1 - \\min(1, |U_{30}| / R_{30})$ drives $P$ to $0$.`,
    answerChecklist: [
      "Report `alphaScore` (`0-100` or `null`), `formulaVersion` (`reference-alpha-v3.2-strict-v1`), `observedPositions`, and the 4 `components` (`profitability`, `consistency`, `quality`, `activity`) from `data.skillAnalysis.findings[0]`.",
      "Report the supporting 24h, 30d, and 90d PnL summaries (`realizedPnlUsd`, `unrealizedPnlUsd`, `winRate`, `trades`, `pnlMethod`) from `data.metrics`, noting if a sustainability cap (`39`, `49`, or `69`) or unrealized-loss penalty compressed the score.",
      "Include current holdings and first-funding provenance when fetched (or state if skipped via `--skip-portfolio` / `--skip-first-funded`).",
      "Disclose any `missing` items, the 100-position page boundary, `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Alpha verdict**: wallet address, accounting method (\`wac\` / \`net_cash\`), \`alphaScore / 100\` (or \`unavailable\` + reason), \`observedPositions\`, and whether any sustainability cap applied.
2. **Component breakdown table**: \`Profitability (35%)\`, \`Consistency (35%)\`, \`Quality (20%)\`, \`Activity (10%)\`.
3. **PnL window context**: separate rows for \`24h\`, \`30d\`, and \`90d\` realized/unrealized PnL, win rate, and trade count.
4. **Portfolio & provenance** *(omit skipped sections)*: top current holdings and first-funding transaction provenance.
5. **Coverage and CU footer**: 100-row sample reminder, \`missing\` items, \`meta.retrievedAt\`, and \`meta.cu\`.`,
    workedInterpretation:
      "Wallet FtFt...kJPQ scored 52.8 / 100 across 100 positions: Consistency (91), Quality (70), and Activity (70) were high, but Profitability scored 0 because open unrealized losses wiped out its 30-day realized profit (`|U_30| >= R_30`). Reading the 4 components prevents mistaking high win-rate bot churn with heavy open bags for clean copy-trade alpha.",
    skillRules: [
      "Keep `--duration 30d` (the default); passing any other `--duration` fails preflight validation because Alpha requires a 30d position scope.",
      "Never edit `pnl30`, `pnl90`, or `pnl-details` durations via `--step-overrides`; mismatched scopes force `alphaScore: null`.",
    ],
    doesNotProve: [
      "A high `alphaScore` does not guarantee positive future copy-trading returns; copy-traders suffer execution delay, slippage, and MEV sandwich drag.",
      "First-funding provenance does not prove true wallet age or owner identity (fresh wallets are routinely funded from mixers or CEX hot wallets).",
      "Scoring up to 100 positions does not capture tail losses on older or unindexed tokens beyond the first page.",
      "Inbound token transfers or airdrops sold on DEXs can distort cost basis under both `wac` and `net_cash`.",
    ],
    skillErrors: [
      "`INVALID_INPUT` (`Wallet Score alpha requires a 30d position scope`): omit `--duration` or set `--duration 30d` (use `skill-wallet-style` or `skill-wallet-analysis` for `7d`).",
      "Partial result (`alphaScore: null` with `No duration_only investments` or `Position details contain missing required fields`): wallet had zero 30d buys or incomplete upstream PnL indexing.",
    ],
    related: [
      {
        skill: "`skill-wallet-style`",
        whenToUse:
          "Classify how frequently the wallet trades (`Rare` to `Machine`) and its `-50%` heavy-loss position share over `7d` or `30d`.",
      },
      {
        skill: "`skill-smart-money-leaderboard`",
        whenToUse:
          "Rank 2 to 10 candidate wallets against one another at 90 CU per wallet.",
      },
      {
        skill: "`skill-smart-money-profile`",
        whenToUse:
          "Inspect the wallet's recent DEX swaps and 30-day daily net-worth trajectory.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].alphaScore`",
        type: "`number \| null`",
        meaning:
          "Clamped and sustainability-capped `0-100` Alpha score rounded to 2 decimal places (`null` when required inputs are incomplete).",
      },
      {
        path: "`data.skillAnalysis.findings[0].components`",
        type: "`object \| null`",
        meaning:
          "`{ profitability, consistency, quality, activity }`, each rounded to 2 decimal places on `0..100`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].observedPositions`",
        type: "`integer`",
        meaning:
          "Count of 30d position rows inspected from `portfolio.pnl-details` (`0..100`).",
      },
      {
        path: "`data.metrics[]`",
        type: "`array`",
        meaning:
          "Normalized `24h`, `30d`, and `90d` PnL summary rows plus priced-page portfolio weights.",
      },
    ],
  },

  "skill-wallet-style": {
    mechanism:
      "Combines a 7-day or 30-day duration_only PnL summary with matching per-token position details (plus optional first-funding and transaction pages) to classify a Solana wallet onto a 4x5 trade-frequency by PnL-outcome grid.",
    concept:
      "Tell an automated HFT/MEV bot apart from a low-frequency swing trader before following or segmenting a Solana wallet. Over `--duration 30d` (default) or `7d`, the classifier (`reference-style-corrected-v1`) computes daily trade pace (`trades / days`) to assign one of 4 frequency tiers (`Rare`, `Regular`, `Frequent`, `Machine`) and evaluates realized ROI (`realized_profit_usd / total_invested`), win rate, and the share of fetched positions losing more than 50% (`realized_profit_percent < -0.5`) to assign one of 5 PnL tiers (`Strong profit`, `Net profit`, `Break-even`, `Net loss`, `Heavy loss`). Optional first-funding (40 CU) and transaction history (50 CU) can be skipped via `--skip-first-funded --skip-transactions`, cutting cost from 150 CU to 60 CU without affecting the style label.",
    useWhen: [
      '"What kind of trader is Solana wallet <WALLET_ADDRESS>? Is it a bot or a swing trader?"',
      '"Classify <WALLET_ADDRESS>\'s trading style over the last 7 days."',
      '"How many trades per day does <WALLET_ADDRESS> execute, and what share of its positions lost over 50%?"',
    ],
    disambiguation:
      "If the user asks 'evaluate this trader' without specifying whether they want a behavioral style label or a 0-100 quality score, ask: 'Do you want a behavioral frequency x PnL style label (`skill-wallet-style`, 60-150 CU) or a 0-100 four-pillar Alpha score (`skill-wallet-score`, 120-190 CU)?'",
    notFor: [
      "A 0-100 numerical Alpha score with 90-day sustainability caps: use `skill-wallet-score`.",
      "Side-by-side PnL across 24h, 7d, 30d, 90d, and all-time plus current holdings: use `skill-wallet-analysis`.",
      "30-day daily net-worth chart snapshots and recent DEX swap cursor: use `skill-smart-money-profile`.",
    ],
    pipeline: [
      {
        step: "1 · `pnl`",
        operation: "`portfolio.pnl-summary` (`GET /wallet/v2/pnl/summary`)",
        inputFrom:
          "`--address`, `--duration` (`7d` | `30d`, default `30d`), `--pnl-method`, `position_scope=duration_only`",
        extracts:
          "Realized PnL $R$, total invested $I$, win rate $\\text{WR}$, and total trade count $T$",
        feedsInto: "`frequency` tier, `roi`, and `pnl` tier",
        mode: "Required for classification",
        cu: "30",
      },
      {
        step: "2 · `pnl-details`",
        operation: "`portfolio.pnl-details` (`POST /wallet/v2/pnl/details`)",
        inputFrom:
          "`--address`, matching `--duration` (`7d` | `30d`), `--pnl-method`, `limit=100`",
        extracts:
          "Up to 100 token positions -> `observedPositions` and `lossShare` ($\\text{pct}_i < -0.5$)",
        feedsInto: "`Strong profit` and `Heavy loss` rules",
        mode: "Required for classification (omitted by `--skip-positions`)",
        cu: "30",
      },
      {
        step: "3 · `first-funded`",
        operation:
          "`portfolio.first-funded` (`POST /wallet/v2/tx/first-funded`)",
        inputFrom: "`--address`",
        extracts: "First funding transaction and funder provenance",
        feedsInto: "`data.sources` provenance context",
        mode: "Default (omitted by `--skip-first-funded`)",
        cu: "40",
      },
      {
        step: "4 · `transactions`",
        operation: "`portfolio.transactions` (`GET /v1/wallet/tx_list`)",
        inputFrom: "`--address`, `limit=100`",
        extracts:
          "Up to 100 recent wallet transactions (transfers, swaps, program calls)",
        feedsInto: "`data.sources` activity sample",
        mode: "Default (omitted by `--skip-transactions`)",
        cu: "50",
      },
    ],
    stopRule:
      "Default runs all 4 steps (150 CU). Passing `--skip-first-funded --skip-transactions` stops after Step 2 (`pnl-details`) at 60 CU with the complete `style` classification intact.",
    totalCuNote:
      "Default: 150 CU (4 calls). Classification-only (`--skip-first-funded --skip-transactions`): 60 CU (2 calls).",
    modes: [
      {
        mode: "Default (with provenance & tx sample)",
        calls: "4",
        cu: "150 CU",
        evidence:
          "Style classification + up to 100 positions + first-funding provenance + 100 recent transactions.",
      },
      {
        mode: "Classification-only (`--skip-first-funded --skip-transactions`)",
        calls: "2",
        cu: "60 CU",
        evidence:
          "Identical `Frequency · PnL` style label, `dailyTrades`, `roi`, and `lossShare` (saves 90 CU).",
      },
    ],
    modeMatrix: {
      columns: [
        "Default (150 CU)",
        "`--skip-first-funded --skip-transactions` (60 CU)",
        "`--skip-positions` (120 CU)",
      ],
      rows: [
        {
          step: "1 · `pnl` (`portfolio.pnl-summary`)",
          cells: ["✅", "✅", "✅"],
          consequence: "Always runs (30 CU).",
        },
        {
          step: "2 · `pnl-details` (`portfolio.pnl-details`)",
          cells: ["✅", "✅", "-"],
          consequence:
            "`style` becomes `null` (`Position details unavailable`).",
        },
        {
          step: "3 · `first-funded` (`portfolio.first-funded`)",
          cells: ["✅", "-", "✅"],
          consequence:
            "Funding provenance omitted; `style` classification unaffected (saves 40 CU).",
        },
        {
          step: "4 · `transactions` (`portfolio.transactions`)",
          cells: ["✅", "-", "✅"],
          consequence:
            "Recent 100-tx list omitted; `style` classification unaffected (saves 50 CU).",
        },
      ],
    },
    budgetNotes:
      "Use `--skip-first-funded --skip-transactions` whenever you only need the style label and metrics: it reduces cost by 60% (150 CU -> 60 CU).",
    conclusionVariant:
      "Decision rules: 4x5 Trade-Frequency by Realized-PnL Classification (`reference-style-corrected-v1`)",
    conclusionSummary: `### 1. Derived metrics ($d \\in \\{7, 30\\}$ days, $m \\in [1, 100]$ fetched positions)

Requires matched wallet, \`pnl_method\`, \`duration\`, \`position_scope = "duration_only"\`, $I > 0$, $m \\ge 1$, and non-null \`realized_profit_percent\` ($\\text{rpct}_i$, expressed on a ratio scale where $-0.5 = -50\\%$):

$$\\text{dailyTrades} = \\frac{T}{d}, \\qquad \\text{roi} = \\frac{R}{I}, \\qquad \\text{lossShare} = \\frac{\\left|\\{i \\in \\{1,\\dots,m\\} : \\text{rpct}_i < -0.5\\}\\right|}{m}$$

### 2. Frequency tier and first-match PnL tier

$$\\text{frequency} = \\begin{cases} \\texttt{Rare} & \\text{dailyTrades} < 1 \\\\ \\texttt{Regular} & 1 \\le \\text{dailyTrades} < 10 \\\\ \\texttt{Frequent} & 10 \\le \\text{dailyTrades} \\le 50 \\\\ \\texttt{Machine} & \\text{dailyTrades} > 50 \\end{cases}$$

Evaluated in strict top-down order:

| Order | \`pnl\` tier | First-match condition |
| ---: | --- | --- |
| 1 | \`Strong profit\` | $\\text{roi} > 0.50 \\;\\land\\; m \\ge 5 \\;\\land\\; (\\text{WR} \\ge 0.50 \\lor \\text{lossShare} < 0.15)$ |
| 2 | \`Net profit\` | $\\text{roi} > 0.10$ |
| 3 | \`Heavy loss\` | $\\text{lossShare} \\ge 0.40 \\;\\land\\; R < 0$ |
| 4 | \`Break-even\` | $|\\text{roi}| \\le 0.10$ |
| 5 | \`Net loss\` | $R < 0$ |
| 6 | \`Break-even\` | Fallback |

Output string: $\\texttt{style} = \\text{frequency} \\;\\Vert\\; \\text{" · "} \\;\\Vert\\; \\text{pnl}$.`,
    stepDetails: [
      {
        step: "1 · `pnl`",
        operation: "portfolio.pnl-summary",
        mode: "All modes",
        maxCalls: "1",
        paramsSummary:
          '`wallet: address`, `duration` (`7d` | `30d`), `pnl_method` (`wac` | `net_cash`), `position_scope: "duration_only"`.',
        extractsAndUnits:
          "USD `realized_profit_usd`, `cashflow_usd.total_invested`, `counts.{total_trade, total_win, total_loss, win_rate}`.",
        failureBehavior:
          "$I \\le 0$ or missing summary metrics yields `style: null` with reason in `missing`.",
      },
      {
        step: "2 · `pnl-details`",
        operation: "portfolio.pnl-details",
        mode: "Default (omitted with `--skip-positions`)",
        maxCalls: "1",
        paramsSummary:
          '`wallet: address`, matching `duration`, `pnl_method`, `position_scope: "duration_only"`, `limit: 100`.',
        extractsAndUnits:
          "Up to 100 positions; reads `pnl.realized_profit_percent` (decimal ratio, `-0.5` = `-50%`).",
        failureBehavior:
          "Empty page or any null `realized_profit_percent` yields `style: null` (`Position loss percentages incomplete`).",
      },
      {
        step: "3 · `first-funded`",
        operation: "portfolio.first-funded",
        mode: "Default (omitted with `--skip-first-funded`)",
        maxCalls: "1",
        paramsSummary: "`wallet: address`.",
        extractsAndUnits: "First observed funding source and timestamp.",
        failureBehavior: "Does not block style classification.",
      },
      {
        step: "4 · `transactions`",
        operation: "portfolio.transactions",
        mode: "Default (omitted with `--skip-transactions`)",
        maxCalls: "1",
        paramsSummary: "`wallet: address`, `limit: 100`.",
        extractsAndUnits:
          "Up to 100 recent transactions from `/v1/wallet/tx_list` (Beta).",
        failureBehavior: "Does not block style classification.",
      },
    ],
    deepConclusion: `### Edge-case ordering note: \`Heavy loss\` vs. \`Break-even\`

Because Rule 3 (\`Heavy loss\`: $\\text{lossShare} \\ge 0.40 \\land R < 0$) runs **before** Rule 4 (\`Break-even\`: $|\\text{roi}| \\le 0.10$), a wallet whose aggregate dollar loss is modest (say $\\text{roi} = -4\\%$, $R < 0$) because one big winner offset dozens of rugged micro-cap bets ($\\ge 40\\%$ of positions losing more than $50\\%$) is intentionally classified as \`Heavy loss\` rather than \`Break-even\`.`,
    answerChecklist: [
      "Report `style`, `frequency`, `pnl`, `dailyTrades`, `roi`, `lossShare`, and `observedPositions` from `data.skillAnalysis.findings[0]`.",
      "State the requested `--duration` (`7d` or `30d`), `--pnl-method`, realized/unrealized USD PnL, and win rate from `data.metrics[0]`.",
      "Summarize first-funding provenance and recent transactions if fetched (or note if skipped).",
      "Report the 100-position sample bound, `missing` items, `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Style headline**: wallet address, window (\`7d\` or \`30d\`), \`style\` (\`Frequency · PnL\`), \`dailyTrades\`, and realized \`roi\`.
2. **Supporting metrics**: realized/unrealized USD PnL, win rate, \`lossShare\` (% of \`observedPositions\` below \`-50%\` realized return), and accounting method.
3. **Provenance & recent activity** *(omit skipped steps)*: first-funding source and recent transaction highlights.
4. **Coverage and CU footer**: 100-row sample reminder, \`missing\`, \`meta.retrievedAt\`, and \`meta.cu\`.`,
    workedInterpretation:
      "Over 30 days, wallet FtFt...kJPQ averaged 12,917 trades/day (`Machine`, well above 50/day) with +0.04% realized ROI (`|roi| <= 10%`) and only 9% heavy-loss positions, classifying it as `Machine · Break-even`: a classic high-frequency market-making or arbitrage bot unsuitable for manual human copy-trading.",
    skillRules: [
      "Only `--duration 7d` and `--duration 30d` are valid; other durations fail preflight.",
      "Note that `roi` and `lossShare` in `findings[0]` are raw ratios (`0.0004` = `0.04%`, `0.09` = `9%`); convert to percentages when presenting to humans.",
    ],
    doesNotProve: [
      "`Machine` frequency (>50 trades/day) indicates automated execution pace, not whether the bot is profitable after priority fees and Jito tips.",
      "Trade frequency does not measure average holding duration (a wallet opening 15 positions/day for multi-day holds still registers as `Frequent`).",
      "`lossShare` counts only realized return `< -50%` across up to 100 positions; unrealized bagholding on unsold tokens does not raise realized `lossShare`.",
      "First-funding timestamp is provenance, not verified wallet age.",
    ],
    skillErrors: [
      "`INVALID_INPUT` (`Wallet Style uses 7d or 30d`): pass `--duration 7d` or `--duration 30d`.",
      "Partial result (`style: null`): occurs when the wallet made zero `duration_only` investments in the window or `--skip-positions` was set.",
    ],
    related: [
      {
        skill: "`skill-wallet-score`",
        whenToUse:
          "Score the wallet 0-100 across Profitability, Consistency, Quality, and Activity (penalizing open unrealized losses).",
      },
      {
        skill: "`skill-wallet-analysis`",
        whenToUse:
          "Inspect all 5 PnL windows (`24h` through `all`) and current portfolio holdings.",
      },
      {
        skill: "`skill-smart-money-profile`",
        whenToUse:
          "Inspect recent swaps (`portfolio.trades`) and 30 daily net-worth snapshots.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].style`",
        type: "`string \| null`",
        meaning:
          'Combined `<Frequency> · <PnL>` label (for example `"Machine · Break-even"`), or `null` if required inputs are incomplete.',
      },
      {
        path: "`data.skillAnalysis.findings[0].frequency` / `.pnl`",
        type: "`string \| null`",
        meaning:
          "Individual frequency tier (`Rare` | `Regular` | `Frequent` | `Machine`) and PnL tier (`Strong profit` | `Net profit` | `Break-even` | `Net loss` | `Heavy loss`).",
      },
      {
        path: "`data.skillAnalysis.findings[0].dailyTrades` / `.roi` / `.lossShare`",
        type: "`number \| null`",
        meaning:
          "Trades per day (`T / d`), realized return ratio (`R / I`), and fraction of fetched positions (`0..1`) with `realized_profit_percent < -0.5`.",
      },
    ],
  },

  "skill-wallet-analysis": {
    mechanism:
      "Fetches 1 to 5 distinct duration_only PnL summary windows (24h, 7d, 30d, 90d, all) alongside optional per-token positions, current net-worth holdings, first-funding provenance, and recent transactions for one Solana wallet.",
    concept:
      "Give a complete multi-horizon portfolio and PnL statement for a Solana wallet without collapsing nested windows into a single distorted total. By default (9 calls, 300 CU), the skill queries all 5 PnL horizons (`24h`, `7d`, `30d`, `90d`, `all` at 30 CU each), one 100-row per-token PnL page (`--duration`, default `30d`, 30 CU), one 100-row current holdings page (30 CU), first-funding provenance (40 CU), and 100 recent transactions (50 CU). Because `24h` sits inside `7d`, `7d` inside `30d`, and so on, windows are displayed side by side and never summed. Users can narrow `--intervals` (for example `--intervals 7d,30d`) and combine four `--skip-*` flags to tailor cost anywhere from 300 CU down to 30 CU.",
    useWhen: [
      '"Give me a full breakdown of Solana wallet <WALLET_ADDRESS>: PnL across 24h/7d/30d/90d/all, current holdings, and recent trades."',
      '"Compare <WALLET_ADDRESS>\'s 7d and 30d PnL side by side without fetching transactions or funding."',
      '"What tokens does <WALLET_ADDRESS> currently hold, and what were its biggest 30d winners and losers?"',
    ],
    disambiguation:
      "If the user simply says 'check wallet <ADDRESS>' and CU budget matters, ask: 'Full multi-window Wallet Analysis costs 300 CU (9 calls); would you like the full 5-window + portfolio view, a compact 7d/30d PnL + holdings check (`--intervals 7d,30d --skip-transactions --skip-first-funded`, 120 CU), or a 0-100 Alpha score (`skill-wallet-score`)?'",
    notFor: [
      "A 0-100 numerical trader quality score: use `skill-wallet-score`.",
      "A behavioral frequency x PnL style label (`Rare..Machine` x `Strong profit..Heavy loss`): use `skill-wallet-style`.",
      "30 daily historical net-worth chart points and DEX swap seek-by-time cursor: use `skill-smart-money-profile`.",
      "Ranking multiple wallets against each other: use `skill-smart-money-leaderboard`.",
    ],
    pipeline: [
      {
        step: "1..w · `pnl-<interval>`",
        operation: "`portfolio.pnl-summary` (`GET /wallet/v2/pnl/summary`)",
        inputFrom:
          "`--address`, each window in `--intervals` (1..5 of `24h,7d,30d,90d,all`), `--pnl-method`",
        extracts:
          "Per-window realized, unrealized, total PnL (USD), win rate, wins/losses, and trade count",
        feedsInto: "`data.metrics` multi-window PnL table",
        mode: "Always runs ($w \\in [1, 5]$, default 5)",
        cu: "30 × w (default 150)",
      },
      {
        step: "w+1 · `pnl-details`",
        operation: "`portfolio.pnl-details` (`POST /wallet/v2/pnl/details`)",
        inputFrom:
          "`--address`, `--duration` (default `30d`), `--pnl-method`, `limit=100`",
        extracts:
          "Up to 100 per-token PnL breakdowns for the selected `--duration`",
        feedsInto: "`data.sources` per-token winners/losers",
        mode: "Default (omitted by `--skip-positions`)",
        cu: "30",
      },
      {
        step: "w+2 · `holdings`",
        operation: "`portfolio.holdings` (`GET /wallet/v2/current-net-worth`)",
        inputFrom: "`--address`, `limit=100`",
        extracts:
          "Total net worth and up to 100 current token balances + priced-page weights",
        feedsInto: "`data.metrics` holdings table",
        mode: "Default (omitted by `--skip-portfolio`)",
        cu: "30",
      },
      {
        step: "w+3 · `first-funded`",
        operation:
          "`portfolio.first-funded` (`POST /wallet/v2/tx/first-funded`)",
        inputFrom: "`--address`",
        extracts: "First funding transaction and funder wallet",
        feedsInto: "`data.sources` provenance",
        mode: "Default (omitted by `--skip-first-funded`)",
        cu: "40",
      },
      {
        step: "w+4 · `transactions`",
        operation: "`portfolio.transactions` (`GET /v1/wallet/tx_list`)",
        inputFrom: "`--address`, `limit=100`",
        extracts: "Up to 100 recent wallet transactions",
        feedsInto: "`data.sources` recent activity",
        mode: "Default (omitted by `--skip-transactions`)",
        cu: "50",
      },
    ],
    stopRule:
      "Executes $w$ summary steps (`w = intervals.length`) plus whichever of the 4 optional steps are not disabled by `--skip-*`.",
    totalCuNote:
      "Default (`5` intervals + all 4 enrichments): $150 + 30 + 30 + 40 + 50 = 300$ CU (9 calls). Minimum (`--intervals 30d` + all four `--skip-*` flags): 30 CU (1 call).",
    modes: [
      {
        mode: "Default (5 windows + full enrichment)",
        calls: "9",
        cu: "300 CU",
        evidence:
          "24h/7d/30d/90d/all PnL + 30d per-token positions + holdings + first funding + 100 recent transactions.",
      },
      {
        mode: "Compact portfolio (`--intervals 7d,30d --skip-first-funded --skip-transactions`)",
        calls: "4",
        cu: "120 CU",
        evidence:
          "7d & 30d PnL summaries + 30d per-token positions + current holdings (saves 180 CU).",
      },
      {
        mode: "Summary-only (`--intervals 7d,30d,90d --skip-positions --skip-portfolio --skip-first-funded --skip-transactions`)",
        calls: "3",
        cu: "90 CU",
        evidence:
          "Side-by-side PnL curve across selected windows at 30 CU per window.",
      },
    ],
    modeMatrix: {
      columns: [
        "Default (300 CU)",
        "Compact (120 CU)",
        "Summary-only (30 × w CU)",
      ],
      rows: [
        {
          step: "`pnl-<interval>` (`portfolio.pnl-summary`)",
          cells: ["✅ (5 windows)", "✅ (`7d,30d`)", "✅ ($w$ windows)"],
          consequence: "Unrequested intervals are omitted (saving 30 CU each).",
        },
        {
          step: "`pnl-details` (`portfolio.pnl-details`)",
          cells: ["✅", "✅", "-"],
          consequence:
            "Per-token winners and losers breakdown omitted (saves 30 CU).",
        },
        {
          step: "`holdings` (`portfolio.holdings`)",
          cells: ["✅", "✅", "-"],
          consequence:
            "Current wallet net worth and held token balances omitted (saves 30 CU).",
        },
        {
          step: "`first-funded` (`portfolio.first-funded`)",
          cells: ["✅", "-", "-"],
          consequence: "Initial funding provenance omitted (saves 40 CU).",
        },
        {
          step: "`transactions` (`portfolio.transactions`)",
          cells: ["✅", "-", "-"],
          consequence: "Recent 100-transaction feed omitted (saves 50 CU).",
        },
      ],
    },
    budgetNotes:
      "Total planned CU follows the exact linear formula $\\text{CU} = 30w + 30(1 - s_{\\text{pos}}) + 30(1 - s_{\\text{hold}}) + 40(1 - s_{\\text{fund}}) + 50(1 - s_{\\text{tx}})$, where $w \\in [1, 5]$ is the unique interval count and $s_{\\bullet} \\in \\{0, 1\\}$ indicates each `--skip-*` flag.",
    conclusionVariant:
      "Decision rules: Nested-Window Non-Additivity and Fetched-Page Portfolio Weights",
    conclusionSummary: `### 1. Nested PnL horizon invariant

The five available \`duration_only\` windows satisfy strict set inclusion ending at retrieval time $t_{\\text{now}}$:

$$[t_{\\text{now}} - 24\\text{h},\\, t_{\\text{now}}] \\subset [t_{\\text{now}} - 7\\text{d},\\, t_{\\text{now}}] \\subset [t_{\\text{now}} - 30\\text{d},\\, t_{\\text{now}}] \\subset [t_{\\text{now}} - 90\\text{d},\\, t_{\\text{now}}] \\subseteq \\text{all}$$

Never add realized PnL or trade counts across windows ($R_{7\\text{d}} + R_{30\\text{d}}$ double-counts the last 7 days). To isolate an intermediate slice (such as days 8 to 30), take differences of cumulative realized dollar totals under the **same** \`pnl_method\`: $R_{8..30\\text{d}} = R_{30\\text{d}} - R_{7\\text{d}}$. Note also that per-token \`pnl-details\` uses the single \`--duration\` flag (default \`30d\`), independent of \`--intervals\`.

### 2. Priced-page portfolio weight (\`observedWeightPct\`)

For the fetched \`portfolio.holdings\` page ($m \\le 100$ assets) with priced USD values $V_i \\ge 0$ and priced page sum $V_{\\text{page}} = \\sum_{j : V_j \\neq \\text{null}} V_j$:

$$\\text{observedWeightPct}_i = \\begin{cases} \\dfrac{V_i}{V_{\\text{page}}} \\times 100 & \\text{if } V_i \\neq \\text{null and } V_{\\text{page}} > 0 \\\\[8pt] \\text{null} & \\text{otherwise} \\end{cases}$$`,
    stepDetails: [
      {
        step: "1..w · `pnl-<interval>`",
        operation: "portfolio.pnl-summary",
        mode: "All modes (`--intervals`, default `24h,7d,30d,90d,all`)",
        maxCalls: "1..5",
        paramsSummary:
          '`wallet: address`, `duration` per requested interval, `pnl_method: pnlMethod` (default `wac`), `position_scope: "duration_only"`.',
        extractsAndUnits:
          "Normalized rows in `data.metrics`: `realizedPnlUsd`, `unrealizedPnlUsd`, `totalPnlUsd`, `winRate` (`0..1` ratio or `%` per upstream), `wins`, `losses`, `trades`.",
        failureBehavior:
          'Failed window is recorded in `data.missing` (`status: "partial"`) while other windows remain usable.',
      },
      {
        step: "w+1 · `pnl-details`",
        operation: "portfolio.pnl-details",
        mode: "Default (omitted with `--skip-positions`)",
        maxCalls: "1",
        paramsSummary:
          '`wallet: address`, `duration` (default `30d`), `pnl_method`, `position_scope: "duration_only"`, `limit: 100`.',
        extractsAndUnits:
          "Per-token PnL items in `data.sources` (truncated to 5 rows in stdout under `--short`).",
        failureBehavior: 'Failure marks `data.status = "partial"`.',
      },
      {
        step: "w+2 · `holdings`",
        operation: "portfolio.holdings",
        mode: "Default (omitted with `--skip-portfolio`)",
        maxCalls: "1",
        paramsSummary: "`wallet: address`, `limit: 100`.",
        extractsAndUnits:
          'Current wallet net worth and per-asset `valueUsd` + `observedWeightPct` (`coverage: "page"`).',
        failureBehavior:
          "Unpriced illiquid tokens have `observedWeightPct: null`.",
      },
      {
        step: "w+3 · `first-funded` & w+4 · `transactions`",
        operation: "portfolio.first-funded",
        mode: "Default (omitted with `--skip-first-funded` / `--skip-transactions`)",
        maxCalls:
          "1 + 1 (`portfolio.first-funded` 40 CU, `portfolio.transactions` 50 CU)",
        paramsSummary:
          "`wallet: address` (`limit: 100` on `portfolio.transactions`).",
        extractsAndUnits:
          "Funding provenance and 100 most recent wallet transactions.",
        failureBehavior: "Optional context; failures append to `data.missing`.",
      },
    ],
    deepConclusion: `### Why current net worth and PnL move independently

- \`portfolio.holdings\` (\`GET /wallet/v2/current-net-worth\`) measures point-in-time wallet asset balances priced in USD right now. Depositing 500 SOL into a wallet raises net worth immediately without generating any PnL, whereas withdrawing trading profits to a cold wallet lowers net worth while leaving historical realized PnL high.
- \`position_scope = "duration_only"\` restricts PnL calculations to positions opened/traded within the requested duration so legacy multi-year bags do not dominate short-window realized metrics.`,
    answerChecklist: [
      "Present a side-by-side PnL table across every requested `--intervals` window (`realizedPnlUsd`, `unrealizedPnlUsd`, `totalPnlUsd`, `winRate`, `trades`) from `data.metrics`, stating the `--pnl-method` (`wac` or `net_cash`) and that windows overlap.",
      "Summarize top held tokens (`symbol`, `valueUsd`, `observedWeightPct`) when `holdings` ran, noting the 100-asset page basis.",
      "Highlight notable per-token PnL positions (noting their separate `--duration`, default `30d`), first-funding provenance, and recent transactions for steps that ran.",
      "Report any skipped steps or `data.missing` entries, `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Wallet header**: address, accounting method (\`wac\` / \`net_cash\`), requested PnL windows, and \`meta.retrievedAt\`.
2. **PnL by window table** *(labeled overlapping, not additive)*: \`Window\`, \`Realized PnL\`, \`Unrealized PnL\`, \`Total PnL\`, \`Win Rate\`, \`Trades\`.
3. **Current holdings** *(omit if \`--skip-portfolio\`)*: top priced holdings and \`observedWeightPct\` across the fetched page.
4. **Per-token positions, funding & recent activity** *(omit skipped sections)*: top winners/losers for \`--duration\`, first-funding source, and recent transactions.
5. **Coverage and CU footer**: 100-row page limits (and \`--short\` 5-row preview truncation if active), \`data.missing\`, and \`meta.cu\`.`,
    workedInterpretation:
      "On wallet FtFt...kJPQ, 90d realized profit (+$73.80K) and 30d realized profit (+$31.07K) coexist with a -$57.87K 7d realized loss and -$89K unrealized drawdown. Viewing nested horizons side by side immediately exposes a recent 7-day regime breakdown that a single 30d or 90d headline would hide.",
    skillRules: [
      "Never sum PnL, volume, or trade counts across `24h`, `7d`, `30d`, `90d`, and `all`.",
      "Label per-token `pnl-details` with its own `--duration` (`30d` default) so readers do not assume it covers `all` time.",
    ],
    doesNotProve: [
      "High current net worth does not prove trading profitability (balances reflect external transfers and deposits).",
      "Positive 90d realized PnL does not mean the strategy still works today if 24h and 7d windows turned sharply negative.",
      "One 100-row holdings or positions page is not a complete audit for hyper-active wallets holding thousands of dust tokens.",
      "First-funding provenance does not prove true wallet age or beneficial ownership.",
    ],
    skillErrors: [
      "`INVALID_INPUT` on `--intervals`: supply 1 to 5 comma-separated values from `24h`, `7d`, `30d`, `90d`, `all`.",
      "Note on `--short`: truncates raw arrays in `data.sources` (`pnl-details`, `holdings`, `transactions`) to 5 rows on stdout while preserving full summary `data.metrics` and SQLite history.",
    ],
    related: [
      {
        skill: "`skill-wallet-score`",
        whenToUse:
          "Condense matched 30d/90d PnL and positions into a single 0-100 Alpha score.",
      },
      {
        skill: "`skill-smart-money-profile`",
        whenToUse:
          "Replace generic `/v1/wallet/tx_list` (50 CU) with trader swaps (`/trader/txs/seek_by_time`, 12 CU) plus 30 daily net-worth chart points.",
      },
      {
        skill: "`skill-wallet-style`",
        whenToUse:
          "Classify trade pace and `-50%` heavy-loss position share in 60 CU.",
      },
    ],
    fieldsDictionary: [
      {
        path: '`data.metrics[]` (`operation: "portfolio.pnl-summary"`)',
        type: "`array`",
        meaning:
          "One normalized row per requested `--intervals` window with `duration`, `pnlMethod`, `realizedPnlUsd`, `unrealizedPnlUsd`, `totalPnlUsd`, `winRate`, `wins`, `losses`, `trades`.",
      },
      {
        path: '`data.metrics[]` (`operation: "portfolio.holdings"`)',
        type: "`array`",
        meaning:
          "Priced assets on the fetched holdings page with `valueUsd` and `observedWeightPct`.",
      },
      {
        path: "`data.sources[]`",
        type: "`array`",
        meaning:
          "Raw step responses for `pnl-*`, `pnl-details`, `holdings`, `first-funded`, and `transactions`.",
      },
    ],
  },

  "skill-smart-money-profile": {
    mechanism:
      "Profiles one Solana wallet across 7-day and 30-day duration_only PnL summaries, per-token PnL details, current holdings, first-funding provenance, DEX swaps before --to (/trader/txs/seek_by_time), and 30 daily net-worth snapshots (/wallet/v2/net-worth).",
    concept:
      "Build a deep trader dossier on a wallet surfaced from Smart Wallets, Top Traders, or a KOL feed. Compared with `skill-wallet-analysis`, this skill locks PnL horizons to `7d` and `30d` (60 CU), swaps the generic 50-CU beta tx list for Birdeye's 12-CU trader swap endpoint (`GET /trader/txs/seek_by_time` anchored at `before_time = to`), and adds 30 daily balance-sheet snapshots (`GET /wallet/v2/net-worth`, 50 CU). Default cost is 222 CU across 7 calls (trimmable down to 110 CU with four `--skip-*` flags). Net-worth changes combine trading PnL, token price drift, deposits, and withdrawals, so balance growth is strictly separated from trading ROI.",
    useWhen: [
      '"Build a full trader profile on Solana wallet <WALLET_ADDRESS>, including its 30-day net-worth curve and recent swaps."',
      '"How did <WALLET_ADDRESS>\'s net worth change over the past 30 days compared with its 7d and 30d trading PnL?"',
      '"Inspect the recent DEX swaps and current positions of smart-money candidate <WALLET_ADDRESS>."',
    ],
    disambiguation:
      "If the user asks to 'find smart money profiles' without giving a wallet address, ask: 'This skill profiles one known wallet (`--address`); do you want to discover candidate wallets across today's market first (`skill-smart-wallets`)?'",
    notFor: [
      "Discovering smart-money wallets when you do not yet have a wallet address: use `skill-smart-wallets`.",
      "Finding smart-trader wallets holding a specific token mint: use `skill-smart-money-holders`.",
      "Ranking 2 to 10 known wallets side by side: use `skill-smart-money-leaderboard`.",
      "Computing a 0-100 numerical Alpha score: use `skill-wallet-score`.",
    ],
    pipeline: [
      {
        step: "1 · `pnl7`",
        operation: "`portfolio.pnl-summary` (`GET /wallet/v2/pnl/summary`)",
        inputFrom:
          "`--address`, `duration=7d`, `--pnl-method`, `position_scope=duration_only`",
        extracts:
          "7-day realized/unrealized/total PnL, win rate, and trade count",
        feedsInto: "`data.metrics` short-horizon PnL",
        mode: "All modes",
        cu: "30",
      },
      {
        step: "2 · `pnl30`",
        operation: "`portfolio.pnl-summary` (`GET /wallet/v2/pnl/summary`)",
        inputFrom:
          "`--address`, `duration=30d`, `--pnl-method`, `position_scope=duration_only`",
        extracts:
          "30-day realized/unrealized/total PnL, win rate, and trade count",
        feedsInto: "`data.metrics` monthly PnL",
        mode: "All modes",
        cu: "30",
      },
      {
        step: "3 · `pnl-details`",
        operation: "`portfolio.pnl-details` (`POST /wallet/v2/pnl/details`)",
        inputFrom:
          "`--address`, `--duration` (default `30d`), `--pnl-method`, `limit=100`",
        extracts: "Up to 100 per-token PnL rows",
        feedsInto: "`data.sources` token-by-token breakdown",
        mode: "Default (omitted by `--skip-positions`)",
        cu: "30",
      },
      {
        step: "4 · `holdings`",
        operation: "`portfolio.holdings` (`GET /wallet/v2/current-net-worth`)",
        inputFrom: "`--address`, `limit=100`",
        extracts:
          "Current net worth and up to 100 token holdings + priced-page weights",
        feedsInto: "`data.metrics` holdings snapshot",
        mode: "Default (omitted by `--skip-portfolio`)",
        cu: "30",
      },
      {
        step: "5 · `first-funded`",
        operation:
          "`portfolio.first-funded` (`POST /wallet/v2/tx/first-funded`)",
        inputFrom: "`--address`",
        extracts: "First funding transaction and funder address",
        feedsInto: "`data.sources` provenance",
        mode: "Default (omitted by `--skip-first-funded`)",
        cu: "40",
      },
      {
        step: "6 · `trades`",
        operation: "`portfolio.trades` (`GET /trader/txs/seek_by_time`)",
        inputFrom: "`--address`, `before_time=to`, `limit=100`",
        extracts:
          "Up to 100 DEX swaps at or before `--to` (no `--from` lower cutoff on this endpoint)",
        feedsInto: "`data.sources` swap tape",
        mode: "Default (omitted by `--skip-transactions`)",
        cu: "12",
      },
      {
        step: "7 · `net-worth-history`",
        operation: "`portfolio.net-worth-history` (`GET /wallet/v2/net-worth`)",
        inputFrom:
          "`--address`, UTC `YYYY-MM-DD HH:mm:ss` formatted from `--to`, `count=30`",
        extracts: "30 daily net-worth snapshots ending at `--to`",
        feedsInto: "`data.sources` net-worth trajectory",
        mode: "All modes",
        cu: "50",
      },
    ],
    stopRule:
      "Default runs all 7 steps (222 CU). Optional `--skip-positions` (-30 CU), `--skip-portfolio` (-30 CU), `--skip-first-funded` (-40 CU), and `--skip-transactions` (-12 CU) skip Steps 3-6 selectively.",
    totalCuNote:
      "Default: 222 CU (7 calls). Core PnL + net-worth curve (`--skip-positions --skip-portfolio --skip-first-funded --skip-transactions`): 110 CU (3 calls).",
    modes: [
      {
        mode: "Default (full 7-step dossier)",
        calls: "7",
        cu: "222 CU",
        evidence:
          "7d & 30d PnL + 100 positions + 100 holdings + first funding + 100 recent swaps + 30 daily net-worth points.",
      },
      {
        mode: "Lean trader profile (`--skip-first-funded`)",
        calls: "6",
        cu: "182 CU",
        evidence:
          "Full PnL, positions, holdings, swaps, and 30d net-worth curve without 40-CU funding provenance.",
      },
      {
        mode: "PnL & net-worth trajectory only (all four `--skip-*` flags)",
        calls: "3",
        cu: "110 CU",
        evidence: "7d/30d PnL summaries + 30 daily net-worth snapshots.",
      },
    ],
    modeMatrix: {
      columns: [
        "Default (222 CU)",
        "`--skip-first-funded` (182 CU)",
        "All `--skip-*` (110 CU)",
      ],
      rows: [
        {
          step: "1-2 · `pnl7`, `pnl30` (`portfolio.pnl-summary`)",
          cells: ["✅", "✅", "✅"],
          consequence: "Always run (60 CU combined).",
        },
        {
          step: "3 · `pnl-details` (`portfolio.pnl-details`)",
          cells: ["✅", "✅", "-"],
          consequence: "Per-token PnL rows omitted (saves 30 CU).",
        },
        {
          step: "4 · `holdings` (`portfolio.holdings`)",
          cells: ["✅", "✅", "-"],
          consequence: "Current holdings breakdown omitted (saves 30 CU).",
        },
        {
          step: "5 · `first-funded` (`portfolio.first-funded`)",
          cells: ["✅", "-", "-"],
          consequence: "First-funding provenance omitted (saves 40 CU).",
        },
        {
          step: "6 · `trades` (`portfolio.trades`)",
          cells: ["✅", "✅", "-"],
          consequence: "Recent 100 DEX swaps omitted (saves 12 CU).",
        },
        {
          step: "7 · `net-worth-history` (`portfolio.net-worth-history`)",
          cells: ["✅", "✅", "✅"],
          consequence:
            "Always runs (50 CU); supplies 30 daily balance snapshots.",
        },
      ],
    },
    budgetNotes:
      "Note that Step 6 (`portfolio.trades`) costs only 12 CU (compared with 50 CU for `portfolio.transactions` in `skill-wallet-analysis`), while Step 5 (`first-funded`, 40 CU) and Step 7 (`net-worth-history`, 50 CU) account for ~41% of the default 222 CU budget.",
    conclusionVariant:
      "Decision rules: Balance-Sheet vs. Trading-PnL Separation and Cursor Scope Rules",
    conclusionSummary: `### 1. Net-worth accounting identity vs. trading PnL

Between two net-worth snapshots $\\text{NW}(t_0)$ and $\\text{NW}(t_1)$ from \`/wallet/v2/net-worth\`, total balance change decomposes into:

$$\\Delta \\text{NW} = \\text{NW}(t_1) - \\text{NW}(t_0) = \\Pi_{\\text{realized}} + \\Delta \\Pi_{\\text{unrealized (all held assets)}} + \\text{CF}_{\\text{inbound transfers}} - \\text{CF}_{\\text{outbound transfers}}$$

Therefore $\\Delta \\text{NW} / \\text{NW}(t_0)$ is **never** trading ROI: profit sweeping to a vault makes $\\Delta \\text{NW} < 0$ on a winning trader, while external SOL top-ups make $\\Delta \\text{NW} > 0$ on a losing trader. Compare $\\Delta \\text{NW}$ alongside \`pnl7\` and \`pnl30\` ($R_{7\\text{d}}, R_{30\\text{d}}$) to detect whether a wallet compounds profits or sweeps gains out.

### 2. Three distinct time scopes in one run

1. **Summaries (\`pnl7\`, \`pnl30\`)**: fixed overlapping 7-day and 30-day \`duration_only\` windows ending now.
2. **Positions (\`pnl-details\`)**: governed by \`--duration\` (default \`30d\`).
3. **Swaps (\`trades\`)**: \`/trader/txs/seek_by_time\` takes \`before_time = to\` and \`limit = 100\` with **no** \`after_time = from\` cutoff; quiet wallets may show swaps older than 30d, whereas high-frequency bots fill all 100 rows within minutes.`,
    stepDetails: [
      {
        step: "1-2 · `pnl7`, `pnl30`",
        operation: "portfolio.pnl-summary",
        mode: "All modes",
        maxCalls: "2",
        paramsSummary:
          '`wallet: address`, `duration` (`7d` and `30d`), `pnl_method` (`wac` | `net_cash`), `position_scope: "duration_only"`.',
        extractsAndUnits:
          "USD realized/unrealized/total PnL, win rate, wins/losses, and trade counts in `data.metrics`.",
        failureBehavior: "Recorded in `data.missing` if unavailable.",
      },
      {
        step: "3-5 · `pnl-details`, `holdings`, `first-funded`",
        operation: "portfolio.pnl-details",
        mode: "Default (each controllable by its `--skip-*` flag)",
        maxCalls:
          "Up to 3 (`pnl-details` 30 CU, `holdings` 30 CU, `first-funded` 40 CU)",
        paramsSummary:
          "`wallet: address` (`limit: 100` on positions and holdings; `--duration` on positions).",
        extractsAndUnits:
          "Per-token PnL rows, current net worth + priced-page weights, and funding provenance.",
        failureBehavior:
          "Optional steps; partial failures preserve remaining profile sections.",
      },
      {
        step: "6 · `trades`",
        operation: "portfolio.trades",
        mode: "Default (omitted with `--skip-transactions`)",
        maxCalls: "1",
        paramsSummary:
          "`address`, `before_time: to`, `limit: 100` (Runner defaults `tx_type=swap`).",
        extractsAndUnits:
          "Up to 100 DEX swap records in reverse chronological order ending at `to` (not transfers).",
        failureBehavior:
          "Does not enforce `from` as a lower bound; inspect each trade's `block_unix_time`.",
      },
      {
        step: "7 · `net-worth-history`",
        operation: "portfolio.net-worth-history",
        mode: "All modes",
        maxCalls: "1",
        paramsSummary:
          '`wallet: address`, `time: "YYYY-MM-DD HH:mm:ss"` (UTC derived from `--to`), `count: 30` (Runner defaults `type=1d`, `direction=back`, `sort=desc`).',
        extractsAndUnits: "Up to 30 daily USD net-worth snapshots.",
        failureBehavior:
          'Failure marks `data.status = "partial"` while keeping PnL and trade sections.',
      },
    ],
    deepConclusion: `### Reconciling swap tape (\`portfolio.trades\`) with \`pnl30\`

When \`pnl30.trades\` is in the tens of thousands (as on automated bots), the 100-row \`portfolio.trades\` page covers only the latest slice before \`--to\`. Always check \`pnl30.trades\` alongside the earliest \`block_unix_time\` in \`trades\` before describing those 100 swaps as "this month's trades."`,
    answerChecklist: [
      "Compare `7d` and `30d` PnL summaries (`realizedPnlUsd`, `unrealizedPnlUsd`, `totalPnlUsd`, `winRate`, `trades`, `pnlMethod`) side by side from `data.metrics`.",
      "Summarize the 30-day net-worth trajectory from `net-worth-history`, explicitly noting that net-worth changes include deposits and withdrawals.",
      "Highlight current holdings, top per-token positions, recent swaps before `--to` (noting the time span covered by the 100-swap sample), and first-funding provenance for steps that ran.",
      "Report any `data.missing` items, `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Profile header**: wallet address, accounting method, observation timestamp \`--to\`, and \`meta.retrievedAt\`.
2. **7d vs. 30d PnL comparison** *(overlapping, not additive)*: realized, unrealized, total PnL, win rate, and trade count.
3. **30-day net-worth trajectory**: start/end/min/max net worth across the 30 daily snapshots (with transfer-cashflow caveat).
4. **Holdings, positions, recent swaps & provenance** *(omit skipped steps)*: top current holdings, top 30d token winners/losers, latest DEX swaps, and first funding.
5. **Coverage and CU footer**: 100-row page limits, \`data.missing\`, and \`meta.cu\`.`,
    workedInterpretation:
      "Wallet FtFt...kJPQ booked +$31.07K realized PnL over 30d (85.6% win rate across 387,507 trades) but -$57.87K realized PnL over the most recent 7d, with -$88.6K in open unrealized losses pulling both total PnL windows negative. Pairing `pnl7`/`pnl30` with 30 daily net-worth snapshots shows whether the operator withdrew earlier realized gains or watched total equity erode.",
    skillRules: [
      "Never compute `ROI %` from `net-worth-history` start-to-end balances.",
      "Check timestamps on `trades` rows rather than assuming all 100 swaps occurred inside `--from`..`--to`.",
    ],
    doesNotProve: [
      "Rising net worth does not prove profitable trading (inbound transfers inflate balances).",
      "Falling net worth does not prove trading losses (smart traders routinely sweep profits to cold storage or CEXs).",
      "`portfolio.trades` covers DEX swaps only, not SPL token transfers, staking, or bridge movements.",
      "Calling this skill on an arbitrary address does not mean Birdeye labels that wallet `smart_trader`.",
    ],
    skillErrors: [
      "`INVALID_INPUT` when `--from` and `--to` are supplied separately: always pass `--from <UNIX> --to <UNIX>` together (or omit both to anchor `--to` at current UTC time).",
      "Note on `--short`: truncates raw arrays in `data.sources` (`pnl-details`, `holdings`, `trades`, `net-worth-history`) to 5 preview items on stdout; omit `--short` when plotting all 30 daily net-worth points.",
    ],
    related: [
      {
        skill: "`skill-wallet-score`",
        whenToUse:
          "Compute a 0-100 four-component Alpha score with 90d sustainability caps.",
      },
      {
        skill: "`skill-smart-wallets`",
        whenToUse:
          "Discover new candidate smart-money wallets from Birdeye's 1d smart-money token feed.",
      },
      {
        skill: "`skill-smart-money-leaderboard`",
        whenToUse:
          "Compare up to 10 candidate wallets side by side before profiling the winner.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.metrics[]`",
        type: "`array`",
        meaning:
          "Normalized `7d` and `30d` PnL summary rows plus priced-page `holdings` weights.",
      },
      {
        path: '`data.sources[]` (`meta.operation === "portfolio.net-worth-history"`)',
        type: "`object`",
        meaning: "Up to 30 daily net-worth snapshots ending at `--to`.",
      },
      {
        path: '`data.sources[]` (`meta.operation === "portfolio.trades"`)',
        type: "`object`",
        meaning:
          "Up to 100 recent DEX swaps before `--to` from `/trader/txs/seek_by_time`.",
      },
    ],
  },

  "skill-smart-money-leaderboard": {
    mechanism:
      "Deduplicates 1 to 10 supplied Solana wallet addresses, fetches matched 7-day PnL summary, 30-day PnL summary, and per-token position pages for each wallet (90 CU per wallet), and ranks eligible wallets on 30d win rate (40%), tie-averaged 30d PnL percentile (40%), token breadth (10%), and 7d-vs-30d momentum (10%).",
    concept:
      "Rank an explicit candidate shortlist of 1 to 10 Solana wallets fairly under identical accounting rules (`wac` or `net_cash`) and identical `duration_only` windows (`7d` and `30d`). Every unique wallet executes 3 requests (`7d` summary 30 CU + `30d` summary 30 CU + `positions` 30 CU = 90 CU/wallet, max 900 CU for 10 wallets). The relative scorer (`reference-ranking-corrected-v1`) fixes earlier reference bugs so higher 30d realized PnL always earns a higher tie-averaged percentile, combines it with 30d win rate, min-max normalized unique-token breadth, and clamped 7d-minus-30d win-rate momentum, and leaves any wallet with missing or mismatched summary metrics unranked (`rank: null, rankingScore: null`) at the bottom rather than inventing zero scores.",
    useWhen: [
      '"Rank these 4 Solana wallets by 30-day trading performance: <W1>,<W2>,<W3>,<W4>."',
      '"Which of these candidate copy-trade wallets had the best 30d PnL and win-rate momentum?"',
      '"Estimate the CU to compare 8 Solana wallets on a leaderboard."',
    ],
    disambiguation:
      "If the user asks 'show me the Solana smart-money leaderboard' without supplying wallet addresses, ask: 'Smart Money Leaderboard compares 1 to 10 wallet addresses you supply (`--wallets`); should I discover candidate wallets across today's market first (`skill-smart-wallets`), or do you have addresses to compare?'",
    notFor: [
      "Discovering top wallets market-wide without an input address list: use `skill-smart-wallets`.",
      "An absolute standalone 0-100 Alpha score that does not depend on peer comparison: use `skill-wallet-score`.",
      "Comparing more than 10 wallets in a single run (capped at 10 unique wallets; split larger cohorts or score individually with `skill-wallet-score`).",
    ],
    pipeline: [
      {
        step: "3i-2 · `wallet-<i>-7d`",
        operation: "`portfolio.pnl-summary` (`GET /wallet/v2/pnl/summary`)",
        inputFrom:
          "Wallet $i \\in \\{1,\\dots,N\\}$ from deduplicated `--wallets`, `duration=7d`, `--pnl-method`",
        extracts: "7d win rate $\\text{WR}_{7,i}$ and 7d PnL summary",
        feedsInto:
          "Momentum term $\\Delta\\text{WR}_i = \\operatorname{clamp}(\\text{WR}_{7,i} - \\text{WR}_{30,i}, -0.5, 0.5)$",
        mode: "Per supplied wallet ($N \\in [1, 10]$)",
        cu: "30 × N",
      },
      {
        step: "3i-1 · `wallet-<i>-30d`",
        operation: "`portfolio.pnl-summary` (`GET /wallet/v2/pnl/summary`)",
        inputFrom:
          "Wallet $i$, `duration=30d`, `--pnl-method`, `position_scope=duration_only`",
        extracts:
          "30d realized PnL $R_{30,i}$, 30d win rate $\\text{WR}_{30,i}$, unique tokens $U_i = \\texttt{counts.unique\\_tokens}$",
        feedsInto:
          "30d win-rate term, PnL percentile $P_i$, and breadth $\\operatorname{minmax}(U_i)$",
        mode: "Per supplied wallet ($N \\in [1, 10]$)",
        cu: "30 × N",
      },
      {
        step: "3i · `wallet-<i>-positions`",
        operation: "`portfolio.pnl-details` (`POST /wallet/v2/pnl/details`)",
        inputFrom:
          "Wallet $i$, `--duration` (default `30d`), `--pnl-method`, `limit=100`",
        extracts: "Up to 100 per-token PnL rows per wallet",
        feedsInto: "`data.sources` per-wallet token evidence",
        mode: "Per supplied wallet ($N \\in [1, 10]$)",
        cu: "30 × N",
      },
    ],
    stopRule:
      "Deduplicates `--wallets` in input order first, then runs all $3N$ steps sequentially ($N \\in [1, 10]$).",
    totalCuNote:
      "$90N$ CU across $3N$ calls for $N$ unique wallets (90 CU for 1 wallet, 180 CU for 2 wallets, 270 CU for 3 wallets, 450 CU for 5 wallets, 900 CU for 10 wallets).",
    modes: [
      {
        mode: "Small comparison (`2..3` unique wallets)",
        calls: "6..9",
        cu: "180..270 CU",
        evidence:
          "Relative leaderboard + 7d/30d summaries + per-token PnL pages for each candidate.",
      },
      {
        mode: "Full cohort (`10` unique wallets, max)",
        calls: "30",
        cu: "900 CU",
        evidence:
          "Complete 10-wallet relative leaderboard and per-wallet position evidence.",
      },
    ],
    modeMatrix: {
      columns: ["$N$ unique wallets ($90N$ CU, $1 \\le N \\le 10$)"],
      rows: [
        {
          step: "`wallet-<i>-7d` (`portfolio.pnl-summary`, `7d`)",
          cells: ["✅ ($N$ calls)"],
          consequence:
            "Supplies $\\text{WR}_{7,i}$; missing 7d win rate leaves wallet $i$ unranked (`rank: null`).",
        },
        {
          step: "`wallet-<i>-30d` (`portfolio.pnl-summary`, `30d`)",
          cells: ["✅ ($N$ calls)"],
          consequence:
            "Supplies $R_{30,i}$, $\\text{WR}_{30,i}$, and $U_i$; missing values leave wallet $i$ unranked.",
        },
        {
          step: "`wallet-<i>-positions` (`portfolio.pnl-details`)",
          cells: ["✅ ($N$ calls)"],
          consequence:
            "Supplies up to 100 per-token PnL rows per wallet in `data.sources`.",
        },
      ],
    },
    budgetNotes:
      "Because cost scales linearly at $90N$ CU, always run `--estimate-cu` first and confirm `--max-cu` with the user when $N \\ge 4$ ($\\ge 360$ CU). Duplicate addresses in `--wallets` are automatically collapsed before planning so you never pay twice for the same wallet.",
    conclusionVariant:
      "Scoring model: Relative Multi-Wallet Ranking Formula (`reference-ranking-corrected-v1`)",
    conclusionSummary: `### 1. Eligibility filter

Let $\\mathcal{E} \\subseteq \\{1,\\dots,N\\}$ ($M = |\\mathcal{E}|$) be the subset of supplied wallets whose \`7d\` and \`30d\` summaries share identical wallet, \`pnl_method\`, and \`position_scope = "duration_only"\`, and have finite $R_{30,i}$, $\\text{WR}_{30,i} \\in [0, 1]$, $\\text{WR}_{7,i} \\in [0, 1]$, and $U_i = \\texttt{unique\\_tokens}_{30,i} \\ge 0$. Any wallet $k \\notin \\mathcal{E}$ receives \`rank: null, rankingScore: null\`.

### 2. Normalization primitives over $\\mathcal{E}$ ($M \\ge 1$)

- **Tie-averaged 30d realized PnL percentile** (higher $R_{30,i} \\implies$ higher $P_i \\in (0, 1]$):
  $$P_i = \\frac{\\left|\\{j \\in \\mathcal{E} : R_{30,j} < R_{30,i}\\}\\right| + \\tfrac{1}{2}\\left(\\left|\\{j \\in \\mathcal{E} : R_{30,j} = R_{30,i}\\}\\right| + 1\\right)}{M}$$
- **Min-max feature scaling** (neutral $0.5$ when all eligible peers tie):
  $$\\operatorname{minmax}(x_i, \\mathbf{x}) = \\begin{cases} 0.5 & \\max_{j \\in \\mathcal{E}} x_j = \\min_{j \\in \\mathcal{E}} x_j \\\\[6pt] \\dfrac{x_i - \\min_{j \\in \\mathcal{E}} x_j}{\\max_{j \\in \\mathcal{E}} x_j - \\min_{j \\in \\mathcal{E}} x_j} & \\text{otherwise} \\end{cases}$$
- **Clamped 7d-vs-30d win-rate momentum**:
  $$\\Delta \\text{WR}_i = \\min\\!\\bigl(\\max(\\text{WR}_{7,i} - \\text{WR}_{30,i},\\, -0.5),\\, 0.5\\bigr)$$

### 3. Composite relative ranking score and tie-break order

$$\\text{rankingScore}_i = \\operatorname{round}_2\\!\\Bigl(100 \\cdot \\bigl(0.40\\,\\text{WR}_{30,i} + 0.40\\,P_i + 0.10\\,\\operatorname{minmax}(U_i, \\mathbf{U}) + 0.10\\,\\operatorname{minmax}(\\Delta\\text{WR}_i, \\Delta\\mathbf{WR})\\bigr)\\Bigr)$$

Eligible wallets are sorted by descending \`rankingScore\` (breaking ties by descending $R_{30,i}$) and assigned $\\text{rank} = 1, \\dots, M$.`,
    stepDetails: [
      {
        step: "3i-2 & 3i-1 · `wallet-<i>-7d`, `wallet-<i>-30d`",
        operation: "portfolio.pnl-summary",
        mode: "All modes ($2N$ calls)",
        maxCalls: "2..20",
        paramsSummary:
          '`wallet`, `duration` (`7d` and `30d`), `pnl_method` (default `wac`), `position_scope: "duration_only"`.',
        extractsAndUnits:
          "`pnl30` (`realized_profit_usd`), `wr30` (`0..1`), `wr7` (`0..1`), and `unique` (`counts.unique_tokens`).",
        failureBehavior:
          "If a wallet had 0 closed trades (`W + L = 0`, so `win_rate` is `null`) in either `7d` or `30d`, it stays unranked (`rank: null`) at the end of `rows` and appends `Incomplete comparison: <wallet>` to `missing`.",
      },
      {
        step: "3i · `wallet-<i>-positions`",
        operation: "portfolio.pnl-details",
        mode: "All modes ($N$ calls)",
        maxCalls: "1..10",
        paramsSummary:
          '`wallet`, `duration` (default `30d`), `pnl_method`, `position_scope: "duration_only"`, `limit: 100`.',
        extractsAndUnits:
          "Per-token PnL rows stored in `data.sources` for drill-down inspection.",
        failureBehavior:
          'Position-page errors mark `data.status = "partial"` without altering summary-based `rankingScore`.',
      },
    ],
    deepConclusion: `### Why \`rankingScore\` is cohort-relative (not comparable across separate runs)

When $M = 1$ (a single eligible wallet), $P_1 = (0 + 1)/1 = 1.0$, $\\operatorname{minmax}(U_1) = 0.5$, and $\\operatorname{minmax}(\\Delta\\text{WR}_1) = 0.5$, yielding $\\text{rankingScore}_1 = 100(0.40\\,\\text{WR}_{30,1} + 0.40 + 0.05 + 0.05) = 50 + 40\\,\\text{WR}_{30,1}$ even if $R_{30,1} < 0$. Adding or removing a wallet from \`--wallets\` shifts $P_i$ and the min-max bounds for every peer. Use \`skill-wallet-score\` whenever you need a cohort-independent absolute 0-100 quality threshold.`,
    answerChecklist: [
      "Render the ranked table from `data.skillAnalysis.findings[0].rows[]` (`rank`, `wallet`, `pnl30`, `wr30`, `wr7`, `unique`, `rankingScore`).",
      "List any unranked wallets (`rank: null`) separately with their missing metric reason (`Incomplete comparison inputs`), never dropping them silently or assigning score `0`.",
      "State the accounting `--pnl-method` (`wac` or `net_cash`) and emphasize that `rankingScore` is relative to this supplied list only.",
      "Report `meta.coverage`, `meta.retrievedAt`, and `meta.cu` ($90N$ CU).",
    ],
    displayTemplate: `Use this fixed section order:
1. **Leaderboard summary**: unique wallet count $N$, ranked count $M$, unranked count $N - M$, accounting method, and \`meta.retrievedAt\`.
2. **Ranked wallets table**: \`Rank\`, \`Wallet\`, \`30d Realized PnL\`, \`30d Win Rate\`, \`7d Win Rate\`, \`30d Unique Tokens\`, \`Relative Score\`.
3. **Unranked wallets** *(omit if all $N$ wallets were eligible)*: wallet address, observed partial fields, and why it could not be ranked.
4. **Coverage and CU footer**: cohort-relative score caveat, \`meta.coverage\`, and \`meta.cu\`.`,
    workedInterpretation:
      "Among 4 supplied wallets, FtFt...kJPQ ranked #1 (`90.5`) as the only wallet with positive 30d realized PnL (+$31.07K) and an 85.6% 30d win rate, while #2 (`4aWg...sH4M`, score `57.0`) still lost -$17.04K over 30d. Being #1 or #2 on a relative leaderboard only means 'best of the supplied list,' never 'profitable to copy'; follow up on #1 with `skill-wallet-score` to check unrealized-loss drag.",
    skillRules: [
      "Supply 1 to 10 comma-separated Solana addresses in `--wallets W1,W2,...` (no spaces around commas).",
      "Always inspect absolute `pnl30` (and unrealized PnL in `data.metrics`) before recommending the #1 ranked wallet: every wallet in a weak list can have negative dollar PnL.",
    ],
    doesNotProve: [
      "Rank #1 does not prove the wallet is profitable overall (all supplied wallets may have lost money, or open unrealized losses may exceed `pnl30`).",
      "`rankingScore` cannot be compared between two separate runs with different `--wallets` lists.",
      "`rankingScore` does not penalize single-trade profit concentration or open unrealized bagholding (check `skill-wallet-score` for those penalties).",
      "Win rate counts closed tokens equally regardless of dollar bet size.",
    ],
    skillErrors: [
      "`INVALID_INPUT` on `--wallets`: requires 1 to 10 valid 32-byte Solana Base58 wallet addresses separated by commas.",
      "Partial result (`Incomplete comparison: <wallet>`, exit code `5`): occurs when at least one supplied wallet had zero closed trades in `7d` (for example a dormant swing trader) or `30d`; read stdout JSON to get the ranked peers.",
    ],
    related: [
      {
        skill: "`skill-smart-wallets`",
        whenToUse:
          "Generate a shortlist of candidate trader addresses from Birdeye's smart-money token feed first.",
      },
      {
        skill: "`skill-wallet-score`",
        whenToUse:
          "Run an absolute 0-100 Alpha audit (including unrealized-loss penalties and 90d caps) on the top-ranked candidate.",
      },
      {
        skill: "`skill-wallet-style`",
        whenToUse:
          "Check whether the top-ranked candidate is a human-followable trader or a 10,000-trade/day `Machine` bot.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].rows[]`",
        type: "`array`",
        meaning:
          "Ordered leaderboard rows `{ rank (1..M | null), wallet, pnl30, wr30 (0..1), wr7 (0..1), unique, rankingScore (0..100 | null), sourceIds }`.",
      },
      {
        path: "`data.skillAnalysis.findings[0].missing`",
        type: "`string[]`",
        meaning:
          "`Incomplete comparison: <wallet>` entries for any unranked addresses.",
      },
      {
        path: "`data.metrics[]`",
        type: "`array`",
        meaning:
          "Per-wallet `7d` and `30d` normalized PnL summary rows (including `unrealizedPnlUsd` and `totalPnlUsd`).",
      },
    ],
  },

  "skill-smart-money-holders": {
    mechanism:
      "Takes a Solana token mint (--address), reads smart_trader cohort supply exposure (/token/v1/holder-profile) and up to 50 individual smart_trader positions (/token/v1/holder-positions), and in full depth adds bucketed smart_trader buy/sell USD timeline and sampled active wallets.",
    concept:
      "Answer two distinct token-centric smart-money questions without mixing their time scopes: (1) *Who holds right now?* Core mode (2 calls, 60 CU) fetches total `smart_trader` holder count and supply share plus up to 50 individual `smart_trader` positions (excluding zero-balance exited wallets unless `--include-exited` is passed), alongside each wallet's lifetime buy/sell USD and position PnL on this token. (2) *Were smart traders net buyers or sellers during a bounded window?* Full mode (`--depth full`, 4 calls, 120 CU) adds `token.tags-tracker` and `token.tags-tracker-details` across `--from/--to` (default last 24h in `1h` buckets) and classifies net USD flow.",
    useWhen: [
      '"Are Birdeye-labeled smart traders currently holding Solana token <TOKEN_MINT>, and how much supply do they own?"',
      '"Show the top smart-money positions in <TOKEN_MINT>, including each wallet\'s position PnL."',
      '"Include smart-trader wallets that already exited <TOKEN_MINT> (`--include-exited`)."',
      '"Were smart traders net buying or selling <TOKEN_MINT> over the last 24 hours?"',
    ],
    disambiguation:
      "Remember that `--address` on `skill-smart-money-holders` is a **token mint**, not a wallet! If the user supplies a wallet address, route to `skill-smart-money-profile` or `skill-wallet-analysis`; if they ask about smart traders on a token without specifying whether they need recent hourly buy/sell flow, ask: 'Core current holdings costs 60 CU (`--depth core`) and adding the 24h buy/sell timeline costs 120 CU (`--depth full`); which depth do you prefer?'",
    notFor: [
      "Profiling a wallet address (subject here is a Solana **token** mint): use `skill-smart-money-profile` or `skill-wallet-score`.",
      "Measuring KOL cohort buy/sell pressure on a token: use `skill-kol-signal`.",
      "Inspecting overall top-10/top-50 holders regardless of smart-trader tag: use `skill-top-holder-analysis`.",
      "Discovering smart-money tokens across the market without a token address: use `skill-smart-wallets`.",
    ],
    pipeline: [
      {
        step: "1 · `profile`",
        operation: "`token.holder-profile` (`GET /token/v1/holder-profile`)",
        inputFrom: "`--address` (Solana token mint)",
        extracts:
          "`smart_trader` cohort `holder_count` and `percent_of_supply` (`0..100%`)",
        feedsInto: "`summary.{cohortHolders, cohortSupplyPct}`",
        mode: "`core` & `full`",
        cu: "30",
      },
      {
        step: "2 · `positions`",
        operation:
          "`token.holder-positions` (`GET /token/v1/holder-positions`)",
        inputFrom:
          '`--address`, `labels=["smart_trader"]`, `include_zero_balance=includeExited` (default `false`), `limit=scanLimit` (1..50)',
        extracts:
          "Up to 50 `smart_trader` wallets: `holdingTokens`, `supplyPct`, `positionPnlUsd`, `lifetimeBuyUsd`, `lifetimeSellUsd`, `firstTradeAt`",
        feedsInto:
          "`Smart-trader positions · current holdings and lifetime activity` table",
        mode: "`core` & `full`",
        cu: "30",
      },
      {
        step: "3 · `timeline`",
        operation: "`token.tags-tracker` (`GET /token/v1/wallet-tags-tracker`)",
        inputFrom:
          '`--address`, `tags=["smart_trader"]`, `--from/--to` (default 24h), `--tracker-frame` (default `1h`), `include_tag_combinations=false`',
        extracts:
          "In-window buy/sell USD buckets -> `buyUsd`, `sellUsd`, `netFlowUsd`, and `observedSignal` dominance label",
        feedsInto:
          "`Observed cohort activity buckets` table & `summary.observedSignal`",
        mode: "`full` (`--depth full`)",
        cu: "30",
      },
      {
        step: "4 · `timeline-wallets`",
        operation:
          "`token.tags-tracker-details` (`GET /token/v1/wallet-tags-tracker/details`)",
        inputFrom:
          '`--address`, `tags=["smart_trader"]`, `--from/--to`, `--tracker-frame`, `limit_wallet=scanLimit`, `limit_bucket=100`',
        extracts:
          "Sampled per-bucket `smart_trader` wallet buys/sells and `observedUniqueWallets`",
        feedsInto: "`Sampled wallet activity · per bucket` table",
        mode: "`full` (`--depth full`)",
        cu: "30",
      },
    ],
    stopRule:
      "`core` depth (`--depth core`, default) stops after Step 2 (`positions`, 60 CU). `full` depth runs all 4 steps (120 CU).",
    totalCuNote:
      "Core: 60 CU (2 calls × 30 CU). Full: 120 CU (4 calls × 30 CU).",
    modes: [
      {
        mode: "`core` (`--depth core`, default)",
        calls: "2",
        cu: "60 CU",
        evidence:
          "Aggregate `smart_trader` holder count & supply % + up to 50 active smart-trader positions (or active + exited with `--include-exited`).",
      },
      {
        mode: "`full` (`--depth full`)",
        calls: "4",
        cu: "120 CU",
        evidence:
          "Adds dated `smart_trader` buy/sell USD buckets, net-flow dominance classification, and per-bucket sampled wallet activity.",
      },
    ],
    modeMatrix: {
      columns: ["`core` (60 CU, default)", "`full` (120 CU, `--depth full`)"],
      rows: [
        {
          step: "1 · `profile` (`token.holder-profile`)",
          cells: ["✅", "✅"],
          consequence:
            "Always runs; reads cohort-wide `smart_trader` holder count and supply share.",
        },
        {
          step: "2 · `positions` (`token.holder-positions`)",
          cells: ["✅", "✅"],
          consequence:
            "Always runs; lists up to `--scan-limit` (`1..50`) `smart_trader` positions.",
        },
        {
          step: "3 · `timeline` (`token.tags-tracker`)",
          cells: ["-", "✅"],
          consequence:
            "Windowed `buyUsd`, `sellUsd`, `netFlowUsd`, and `observedSignal` are omitted (saves 30 CU).",
        },
        {
          step: "4 · `timeline-wallets` (`token.tags-tracker-details`)",
          cells: ["-", "✅"],
          consequence:
            "Per-bucket active `smart_trader` wallet sample is omitted (saves 30 CU).",
        },
      ],
    },
    budgetNotes:
      "Increasing `--scan-limit` from `10` up to `50` costs 0 extra CU in both `core` (60 CU) and `full` (120 CU). Note that passing `--from/--to` without `--depth full` fails preflight so users never think a core snapshot was filtered by historical timestamps.",
    conclusionVariant:
      "Decision rules: Snapshot-vs-Timeline Scope Isolation and Cohort Net-Flow Dominance",
    conclusionSummary: `### 1. Current holder filter and lifetime-vs-window separation

In Step 2 (\`positions\`), let $h_w = \\texttt{hold\\_amount}_w$. When \`--include-exited\` is \`false\` (default), only rows with known $h_w > 0$ are kept; rows with $h_w = \\text{null}$ are excluded and flagged in \`missing\`. In \`positions\`, \`lifetimeBuyUsd\` and \`lifetimeSellUsd\` span the wallet's **entire history** on this token, whereas \`timeline\` (\`--depth full\`) sums strictly over deduplicated buckets $t \\in [t_{\\text{from}}, t_{\\text{to}}]$:

$$B = \\sum_{t \\in \\mathcal{T}} \\text{buyUsd}_t, \\qquad S = \\sum_{t \\in \\mathcal{T}} \\text{sellUsd}_t, \\qquad \\text{Net} = B - S$$

### 2. Net-flow dominance classification ($\\theta = 0$ USD default on smart-money holders)

$$\\text{observedSignal} = \\begin{cases} \\texttt{unknown} & \\text{Net} = \\text{null (missing or improperly scoped timeline)} \\\\ \\texttt{no-observed-activity} & B = 0 \\land S = 0 \\\\ \\texttt{buy-dominant} & \\text{Net} > \\theta \\\\ \\texttt{sell-dominant} & \\text{Net} < -\\theta \\\\ \\texttt{balanced} & |\\text{Net}| \\le \\theta \\end{cases}$$`,
    stepDetails: [
      {
        step: "1 · `profile`",
        operation: "token.holder-profile",
        mode: "`core` & `full`",
        maxCalls: "1",
        paramsSummary: '`token_address: address`, `interval: "1h"`.',
        extractsAndUnits:
          'Extracts `tags[]` entry with `tag === "smart_trader"`: `holder_count` (integer) and `percent_of_supply` (`0..100%`).',
        failureBehavior:
          "Missing `smart_trader` tag sets `cohortHolders` / `cohortSupplyPct` to `null` and appends to `missing`.",
      },
      {
        step: "2 · `positions`",
        operation: "token.holder-positions",
        mode: "`core` & `full`",
        maxCalls: "1",
        paramsSummary:
          '`token_address: address`, `labels: ["smart_trader"]`, `include_zero_balance: includeExited` (default `false`), `limit: scanLimit` (1..50, default 20; CLI usage example passes `--scan-limit 10`).',
        extractsAndUnits:
          "Exact `holdingTokens` decimal string, `supplyPct` (`0..100%`), signed `positionPnlUsd`, `lifetimeBuyUsd`, `lifetimeSellUsd`, `firstTradeAt`.",
        failureBehavior:
          'Verifies `labels` is scoped exclusively to `["smart_trader"]`; `has_more === true` appends pagination truncation notice.',
      },
      {
        step: "3 · `timeline`",
        operation: "token.tags-tracker",
        mode: "`full`",
        maxCalls: "1",
        paramsSummary:
          '`token_address: address`, `tags: ["smart_trader"]`, `time_from: from`, `time_to: to`, `time_frame: trackerFrame` (default `1h`), `include_tag_combinations: false`.',
        extractsAndUnits:
          "`groups.tags.smart_trader[]` deduplicated by `unix_time` within `[from, to]`; exact `BigNumber` `buyUsd`, `sellUsd`, `netFlowUsd`.",
        failureBehavior:
          "Duplicate timestamps or `has_more === true` are recorded in `missing`.",
      },
      {
        step: "4 · `timeline-wallets`",
        operation: "token.tags-tracker-details",
        mode: "`full`",
        maxCalls: "1",
        paramsSummary:
          '`token_address: address`, `tags: ["smart_trader"]`, `time_from: from`, `time_to: to`, `time_frame: trackerFrame`, `limit_wallet: scanLimit`, `limit_bucket: 100`.',
        extractsAndUnits:
          'Deduplicated `(time, wallet)` rows carrying `"smart_trader"` in `w.tags`, plus `observedUniqueWallets`.',
        failureBehavior:
          "Detail rows are bucket aggregates (`buyWalletTransactions`, `sellWalletTransactions`), never individual tx hashes.",
      },
    ],
    deepConclusion: `### Why \`include_tag_combinations: false\` is enforced

Birdeye's \`/token/v1/wallet-tags-tracker\` can optionally emit intersection groups (such as \`smart_trader+whales\` or \`smart_trader+kol\`). Setting \`include_tag_combinations: false\` ensures \`groups.tags.smart_trader\` represents the full standalone \`smart_trader\` cohort without double-counting or splitting flow across tag combinations.`,
    answerChecklist: [
      "Report `cohortHolders`, `cohortSupplyPct`, `observedPositions`, and `includeExited` from `data.skillAnalysis.findings[0].summary`.",
      "Present the `Smart-trader positions` table (`wallet`, `holdingTokens`, `supplyPct`, `positionPnlUsd`, `lifetimeBuyUsd`, `lifetimeSellUsd`), labeling buy/sell totals as lifetime on this token.",
      "When `--depth full` ran, report the timeline window `[from, to]`, `bucketFrame`, `buyUsd`, `sellUsd`, `netFlowUsd`, `observedSignal`, and `observedUniqueWallets` across sampled buckets.",
      "Disclose `pagination` (`hasMore` when `cohortHolders > scanLimit`), `missing` items, `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Cohort snapshot**: token mint, total \`smart_trader\` holders, aggregate \`cohortSupplyPct\`, \`observedPositions\` (active-only vs. \`includeExited\`), and \`meta.retrievedAt\`.
2. **Smart-trader positions table**: \`Wallet\`, \`Holding (Tokens)\`, \`Supply %\`, \`Position PnL (USD)\`, \`Lifetime Buy (USD)\`, \`Lifetime Sell (USD)\`.
3. **Windowed smart-trader flow** *(omit when \`--depth core\`)*: window \`[from, to]\`, \`bucketFrame\`, \`buyUsd\`, \`sellUsd\`, \`netFlowUsd\`, \`observedSignal\`, and top active wallets per bucket.
4. **Coverage and CU footer**: \`pagination\` (\`hasMore\`), \`missing\`, and \`meta.cu\` (60 or 120 CU).`,
    workedInterpretation:
      "Across PUMP, 2,167 Birdeye-labeled smart traders hold 0.33% of total supply; the top two sampled positions hold 0.025% each with +$404K and +$553K in token PnL, and full-depth 24h flow recorded $2.00M bought vs. $951.45K sold (`net +$1.04M -> buy-dominant`). Notice how modest supply ownership (0.33%) can coexist with significant recent net buying.",
    skillRules: [
      "Always pass a **Solana token mint** to `--address`, never a wallet address.",
      "Add `--depth full` whenever passing `--from/--to` or `--tracker-frame` (`core` rejects historical time flags).",
    ],
    doesNotProve: [
      "Presence of `smart_trader` holders does not prove they bought recently (unless verified via `--depth full` or `firstTradeAt`) or that they will not dump next block.",
      "`smart_trader` is an algorithmic Birdeye cohort label, not a verified fund or identity.",
      "A 10- to 50-row `positions` page is a bounded sample when `cohortHolders` numbers in the hundreds or thousands.",
      "Positive `positionPnlUsd` can reflect tokens received via transfer rather than DEX purchases if `lifetimeBuyUsd` is near zero.",
    ],
    skillErrors: [
      "`INVALID_INPUT` (`Historical from/to applies to full depth only`): add `--depth full` when supplying `--from` and `--to`, or omit `--from/--to` for a 60-CU `core` snapshot.",
      "Wallet address passed by mistake to `--address`: returns `0` holders / empty cohort data; use `skill-smart-money-profile` for wallet addresses.",
    ],
    related: [
      {
        skill: "`skill-kol-signal`",
        whenToUse:
          "Measure dated buy/sell net flow for Birdeye's `kol` cohort on the same token (30-60 CU).",
      },
      {
        skill: "`skill-smart-money-profile`",
        whenToUse:
          "Deep-dive one specific `smart_trader` wallet address surfaced in the positions table.",
      },
      {
        skill: "`skill-top-holder-analysis`",
        whenToUse:
          "Check whether unlabeled whales, snipers, or bundlers dwarf the `smart_trader` supply share.",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].summary`",
        type: "`object`",
        meaning:
          '`{ cohort: "smart_trader", cohortHolders, cohortSupplyPct, observedPositions, includeExited }` plus timeline keys (`buyUsd`, `sellUsd`, `netFlowUsd`, `observedSignal`, `observedUniqueWallets`) in `full` depth.',
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[0]`",
        type: "`object`",
        meaning:
          "`Smart-trader positions · current holdings and lifetime activity` (`wallet`, `holdingTokens`, `supplyPct`, `positionPnlUsd`, `lifetimeBuyUsd`, `lifetimeSellUsd`).",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[1..2]`",
        type: "`array` (optional)",
        meaning:
          "`Observed cohort activity buckets` and `Sampled wallet activity · per bucket` when `--depth full` is active.",
      },
    ],
  },

  "skill-kol-signal": {
    mechanism:
      "Queries Birdeye's Wallet Tags Tracker (/token/v1/wallet-tags-tracker) scoped exclusively to the kol tag for a Solana token mint across a bounded window, computes exact buy, sell, and net USD flow with a thresholded dominance label, and in full depth adds per-bucket KOL wallet samples (/token/v1/wallet-tags-tracker/details).",
    concept:
      "Check whether Birdeye-labeled KOL wallets are net accumulating or dumping a Solana token during a specific time window without confusing social hype for actual on-chain flow. Core mode costs 30 CU (1 call) and aggregates dated buckets (default last 24h in `1h` buckets, configurable from `1m` to `1D` across any `--from/--to` range) into exact `buyUsd`, `sellUsd`, `netFlowUsd`, and a deterministic 5-state `observedSignal` against `--signal-threshold-usd` (default `$0`). Full mode (`--depth full`, 2 calls, 60 CU) adds per-bucket KOL wallet addresses, USD volumes, and buy/sell transaction counts.",
    useWhen: [
      '"Are KOL wallets net buying or selling Solana token <TOKEN_MINT> over the last 24 hours?"',
      '"Which specific KOL wallets traded <TOKEN_MINT> today, and did they buy or dump?"',
      '"Measure KOL net USD flow on <TOKEN_MINT> in 15m buckets with a $5,000 noise threshold."',
    ],
    disambiguation:
      "If the user asks 'what are KOLs doing on <TOKEN>?' without specifying whether they want wallet addresses or just aggregate net flow, note that `--depth full` costs only 60 CU (vs. 30 CU for `core`) and default CLI usage runs `--depth full --tracker-frame 1h`; if they ask for 'live KOL alerts,' clarify that this skill executes a single point-in-time historical query and does not subscribe or push alerts.",
    notFor: [
      "Continuous real-time monitoring, webhook subscriptions, or push alerts (runs once per invocation).",
      "Inspecting `smart_trader` current token balances and lifetime position PnL: use `skill-smart-money-holders`.",
      "Inspecting top-10 profitable traders regardless of KOL tag: use `skill-top-trader-analysis`.",
      "Profiling one specific KOL's entire Solana wallet across all tokens: use `skill-smart-money-profile` or `skill-wallet-analysis`.",
    ],
    pipeline: [
      {
        step: "1 · `timeline`",
        operation: "`token.tags-tracker` (`GET /token/v1/wallet-tags-tracker`)",
        inputFrom:
          '`--address` (Solana token mint), `tags=["kol"]`, `--from/--to` (default 24h), `--tracker-frame` (default `1h`), `include_tag_combinations=false`',
        extracts:
          "Sorted in-window KOL `buyUsd` and `sellUsd` buckets -> aggregate `buyUsd`, `sellUsd`, `netFlowUsd`, `observedSignal`",
        feedsInto: "`summary` & `Observed cohort activity buckets` table",
        mode: "`core` & `full`",
        cu: "30",
      },
      {
        step: "2 · `timeline-wallets`",
        operation:
          "`token.tags-tracker-details` (`GET /token/v1/wallet-tags-tracker/details`)",
        inputFrom:
          '`--address`, `tags=["kol"]`, `--from/--to`, `--tracker-frame`, `limit_wallet=scanLimit` (1..50, default 20), `limit_bucket=100`',
        extracts:
          "Per-bucket KOL `wallet`, `buyUsd`, `sellUsd`, `buyWalletTransactions`, `sellWalletTransactions`, and `observedUniqueWallets`",
        feedsInto: "`Sampled wallet activity · per bucket` table",
        mode: "`full` (`--depth full`)",
        cu: "30",
      },
    ],
    stopRule:
      "`core` depth (`--depth core`, default schema value) stops after Step 1 (`timeline`, 30 CU). `full` depth (used in the recommended `--depth full --tracker-frame 1h` run command) runs both steps (60 CU).",
    totalCuNote: "Core: 30 CU (1 call). Full: 60 CU (2 calls).",
    modes: [
      {
        mode: "`core` (`--depth core`)",
        calls: "1",
        cu: "30 CU",
        evidence:
          "Aggregate KOL `buyUsd`, `sellUsd`, `netFlowUsd`, `observedSignal`, and per-bucket USD totals.",
      },
      {
        mode: "`full` (`--depth full`, recommended)",
        calls: "2",
        cu: "60 CU",
        evidence:
          "Adds sampled KOL wallet addresses, per-bucket wallet buy/sell USD, tx counts, and `observedUniqueWallets`.",
      },
    ],
    modeMatrix: {
      columns: ["`core` (30 CU)", "`full` (60 CU, `--depth full`)"],
      rows: [
        {
          step: "1 · `timeline` (`token.tags-tracker`)",
          cells: ["✅", "✅"],
          consequence:
            "Always runs; computes KOL buy/sell totals and `observedSignal`.",
        },
        {
          step: "2 · `timeline-wallets` (`token.tags-tracker-details`)",
          cells: ["-", "✅"],
          consequence:
            "Individual KOL wallet addresses and `observedUniqueWallets` are omitted (saves 30 CU).",
        },
      ],
    },
    budgetNotes:
      "At 30 CU (`core`) or 60 CU (`full`), `skill-kol-signal` is one of the cheapest follow-up checks to pair with `skill-price-surge` or `skill-token-dd-score` inside a multi-command `--workflow` budget.",
    conclusionVariant:
      "Decision rules: Bucketed KOL Net-Flow Summation and Threshold Classification (`token-data-v1`)",
    conclusionSummary: `### 1. Exact in-window bucket aggregation

Let $\\mathcal{T}$ be the set of unique bucket timestamps $t \\in [t_{\\text{from}}, t_{\\text{to}}]$ returned in \`groups.tags.kol\` (when \`tags\` is scoped exclusively to \`["kol"]\`). Duplicate timestamps are discarded and logged in \`missing\`. Using exact \`BigNumber\` arithmetic (returning \`null\` if any kept bucket has a \`null\` USD volume):

$$B = \\sum_{t \\in \\mathcal{T}} \\text{buyUsd}_t, \\qquad S = \\sum_{t \\in \\mathcal{T}} \\text{sellUsd}_t, \\qquad \\text{Net} = B - S$$

### 2. Five-state threshold dominance rule ($\\theta = \\texttt{signalThresholdUsd} \\ge 0$, default $0$)

$$\\text{observedSignal} = \\begin{cases} \\texttt{unknown} & \\text{Net} = \\text{null} \\\\ \\texttt{no-observed-activity} & B = 0 \\land S = 0 \\text{ (including } |\\mathcal{T}| = 0 \\text{ on a valid response)} \\\\ \\texttt{buy-dominant} & \\text{Net} > \\theta \\\\ \\texttt{sell-dominant} & \\text{Net} < -\\theta \\\\ \\texttt{balanced} & |\\text{Net}| \\le \\theta \\land (B > 0 \\lor S > 0) \\end{cases}$$

Notice that with default $\\theta = 0$, a tiny net edge (such as $+\\$3.75\\text{K}$ on $\\$229\\text{K}$ gross turnover) classifies as \`buy-dominant\`; set \`--signal-threshold-usd\` (for example \`5000\`) to require a meaningful dollar imbalance before calling a side dominant.`,
    stepDetails: [
      {
        step: "1 · `timeline`",
        operation: "token.tags-tracker",
        mode: "`core` & `full`",
        maxCalls: "1",
        paramsSummary:
          '`token_address: address`, `tags: ["kol"]`, `time_from: from`, `time_to: to` (default 24h window), `time_frame: trackerFrame` (`1m` | `5m` | `15m` | `1h` | `2h` | `4h` | `8h` | `1D`, default `1h`), `include_tag_combinations: false`.',
        extractsAndUnits:
          "`observedBuckets`, `buyUsd`, `sellUsd`, `netFlowUsd` (USD), `observedSignal`, `signalThresholdUsd`, `timelineHasMore`.",
        failureBehavior:
          'Missing or unscoped `groups.tags.kol` leaves `observedSignal = "unknown"` and appends `kol timeline unavailable or incompatible source tags` to `missing`.',
      },
      {
        step: "2 · `timeline-wallets`",
        operation: "token.tags-tracker-details",
        mode: "`full`",
        maxCalls: "1",
        paramsSummary:
          '`token_address: address`, `tags: ["kol"]`, `time_from: from`, `time_to: to`, `time_frame: trackerFrame`, `limit_wallet: scanLimit` (1..50, default 20), `limit_bucket: 100`.',
        extractsAndUnits:
          'Per-bucket wallet rows (`time`, `wallet`, `buyUsd`, `sellUsd`, `buyWalletTransactions`, `sellWalletTransactions`) filtered to `w.tags.includes("kol")`, plus deduplicated `observedUniqueWallets`.',
        failureBehavior:
          "`limit_bucket: 100` caps detailed buckets on fine resolutions (for example `1m` over 24h has 1,440 minutes); `pagination` and `missing` report `hasMore` truncation.",
      },
    ],
    deepConclusion: `### Choosing \`--tracker-frame\` and \`--signal-threshold-usd\`

- **Bucket granularity**: over a 24-hour window, \`1h\` produces at most 24 buckets (well inside Step 2's \`limit_bucket = 100\`), whereas \`5m\` produces 288 buckets and \`1m\` produces 1,440 buckets (truncating Step 2 wallet details). Match \`--tracker-frame\` to window length so \`(to - from) / frame_seconds <= 100\` when full wallet detail coverage matters.
- **Gross turnover vs. net flow**: always report $B$ and $S$ alongside $\\text{Net} = B - S$. Two-sided churn ($B = \\$116.35\\text{K}, S = \\$112.60\\text{K}, \\text{Net} = +\\$3.75\\text{K}$) carries very different conviction from one-way accumulation ($B = \\$116.35\\text{K}, S = \\$0$).`,
    answerChecklist: [
      "Report the token mint, window `[from, to]`, `bucketFrame`, `observedBuckets`, `buyUsd`, `sellUsd`, `netFlowUsd`, `observedSignal`, and `signalThresholdUsd` from `findings[0].summary`.",
      "Contextualize `netFlowUsd` against gross KOL turnover (`buyUsd + sellUsd`) and render key hourly/bucket rows from `Observed cohort activity buckets`.",
      "When `--depth full` ran, report `observedUniqueWallets` and top active KOL wallets from `Sampled wallet activity · per bucket` (noting that rows are bucket aggregates, not individual tx hashes).",
      "Report `timelineHasMore` / `pagination` truncation if true, `missing`, `meta.retrievedAt`, and `meta.cu`.",
    ],
    displayTemplate: `Use this fixed section order:
1. **Signal headline**: token mint, window \`[from, to]\`, \`bucketFrame\`, \`buyUsd\`, \`sellUsd\`, \`netFlowUsd\`, and \`observedSignal\` (stating \`signalThresholdUsd\`).
2. **Bucketed KOL flow table**: \`Bucket Start (UTC)\`, \`Buy USD\`, \`Sell USD\`, \`Net USD\`.
3. **Sampled KOL wallets** *(omit when \`--depth core\`)*: \`observedUniqueWallets\` count and top wallet-bucket rows (\`Wallet\`, \`Bucket\`, \`Buy USD\`, \`Sell USD\`, \`Buy/Sell Tx Counts\`).
4. **Coverage and CU footer**: Birdeye-labeled \`kol\` cohort scope reminder, \`pagination\` (\`hasMore\`), \`missing\`, \`meta.retrievedAt\`, and \`meta.cu\` (30 or 60 CU).`,
    workedInterpretation:
      "Over 24 hourly buckets on PUMP, Birdeye-labeled KOL wallets bought $116.35K and sold $112.60K (`net +$3.75K`), yielding `buy-dominant` under the default `$0` threshold even though buying exceeded selling by only 3.2% of gross volume. Reporting both gross legs prevents overstating nearly balanced two-way KOL churn as strong accumulation.",
    skillRules: [
      "Pass a **Solana token mint** to `--address`, never a KOL's wallet address.",
      "Never fabricate transaction hashes from `Sampled wallet activity · per bucket`; each row aggregates a wallet's trades inside one time bucket.",
    ],
    doesNotProve: [
      "`buy-dominant` KOL flow is not a buy signal or proof that KOLs still hold (they may have transferred tokens out to unlabeled wallets to sell).",
      "Only wallets tagged `kol` in Birdeye's registry are counted; undisclosed influencer or burner wallets are invisible to this tracker.",
      "`no-observed-activity` means zero indexed trades by Birdeye-labeled `kol` wallets in the window, not zero market volume.",
      "Current KOL token balances are not returned by `tags-tracker` (check `token.holder-profile` via `skill-top-holder-analysis --depth full` or `skill-token-dd-score` for snapshot `kol` holdings).",
    ],
    skillErrors: [
      "`INVALID_INPUT` when only one of `--from` or `--to` is supplied: always provide both Unix timestamps together.",
      "Partial coverage (`timelineHasMore: true` or `timeline-wallets` `hasMore: true`): narrow `[from, to]` or coarsen `--tracker-frame` (for example `15m` -> `1h`, or `1h` -> `4h` on multi-day windows).",
    ],
    related: [
      {
        skill: "`skill-smart-money-holders`",
        whenToUse:
          "Inspect `smart_trader` current holdings, position PnL, and dated flow on the same token.",
      },
      {
        skill: "`skill-smart-money-profile`",
        whenToUse:
          "Profile an individual KOL wallet address discovered in `--depth full`.",
      },
      {
        skill: "`skill-token-dd-score`",
        whenToUse:
          "Evaluate full 5-pillar token risk (which includes multi-cohort `token.money-flow` in Advanced mode).",
      },
    ],
    fieldsDictionary: [
      {
        path: "`data.skillAnalysis.findings[0].summary`",
        type: "`object`",
        meaning:
          '`{ cohort: "kol", from, to, bucketFrame, observedBuckets, buyUsd, sellUsd, netFlowUsd, observedSignal, signalThresholdUsd, timelineHasMore, observedUniqueWallets? }`.',
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[0]`",
        type: "`object`",
        meaning:
          "`Observed cohort activity buckets` (`time`, `buyUsd`, `sellUsd`).",
      },
      {
        path: "`data.skillAnalysis.findings[0].tables[1]`",
        type: "`object` (optional)",
        meaning:
          "`Sampled wallet activity · per bucket` (`time`, `wallet`, `buyUsd`, `sellUsd`, `buyWalletTransactions`, `sellWalletTransactions`) in `--depth full`.",
      },
    ],
  },
};
