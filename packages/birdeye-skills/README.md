# birdeye-skills

Ready-made research recipes for AI coding agents. A **skill** is a `SKILL.md` file ([Agent Skills](https://agentskills.io) format) that tells the agent which Birdeye data to fetch, in what order, how to stay within a CU budget and how to report the evidence. Works with Claude Code, Codex, Cursor, OpenCode, Gemini CLI and any agent that loads `SKILL.md` files.

Skills run through [`birdeye-cli`](../birdeye-cli/README.md), so install both: the skill supplies the procedure, the CLI makes the calls.

Part of [Birdeye Data AI](../../README.md) · [AGENTS.md](../../AGENTS.md)

## Install

**1. CLI and key** (skills call the CLI):

```bash
git clone https://github.com/birdeye-so/birdeye-data-ai && cd birdeye-data-ai/packages/birdeye-cli && npm ci && npm i -g "./$(npm pack --silent | tail -1)"
birdeye-cli config init      # saves your Birdeye API key through a hidden prompt (or export BIRDEYE_API_KEY)
birdeye-cli doctor --short   # checks setup, free
```

**2. Skills**, using [`skills`](https://github.com/vercel-labs/skills), the open-source installer that copies `SKILL.md` folders into each coding agent it detects:

```bash
npx skills@1.10.0 add https://github.com/birdeye-so/birdeye-data-ai/tree/main/packages/birdeye-skills/skills --global
```

One skill only: append `--skill skill-token-dd-score`. Preview without installing: append `--list`. From a local checkout: `npx skills@1.10.0 add ./packages/birdeye-skills/skills`.

### Claude Code plugin

Installs every skill plus the [Birdeye MCP server](../birdeye-mcp/README.md) in one step. MCP reads `BIRDEYE_API_KEY`; the skills still need `birdeye-cli` from step 1.

```text
/plugin marketplace add birdeye-so/birdeye-data-ai
/plugin install birdeye@birdeye-data-ai
```

### Manual

Copy a skill folder into your agent's skills directory, for example `cp -r skills/skill-wallet-score ~/.claude/skills/`.

## Skills

<!-- BEGIN GENERATED:skills -->
| Skill | What it does | Est. CU | Lowest plan | Chains |
| --- | --- | --- | --- | --- |
| [`skill-contract-dd`](skills/skill-contract-dd/README.md) | Check a Solana token’s contract controls, holder concentration and optional candle pattern, with missing controls kept unknown and no overall safety score. | 178 | Lite | solana |
| [`skill-kline-pattern`](skills/skill-kline-pattern/README.md) | Read a Solana token’s candlestick chart at a chosen resolution and window, detect the price pattern, score it 0–100 and mark observed support and resistance levels. | 100 | Standard | solana |
| [`skill-kol-signal`](skills/skill-kol-signal/README.md) | Summarize KOL buying and selling on a Solana token over a chosen window, showing buy and sell USD, net flow, a buy/sell dominance label and optional wallet-level activity. | 30 | Lite | solana |
| [`skill-launchpad-trending`](skills/skill-launchpad-trending/README.md) | Scan Solana launchpad tokens — Pump.fun, Moonshot, Raydium LaunchLab and Meteora DBC — by launch stage or bonding-curve progress, filtered by liquidity, showing progress, creator, liquidity and trading activity. | 30 | Lite | solana |
| [`skill-lp-analysis`](skills/skill-lp-analysis/README.md) | Analyze where and how deep a Solana token can be traded — its top pools with venue, liquidity, 24h volume and age, plus total and exit liquidity over time. | 70 | Standard | solana |
| [`skill-price-surge`](skills/skill-price-surge/README.md) | Screen tokens surging in price over 1m to 30d on Solana, BSC, Base, Ethereum or Robinhood within a market-cap band, filtered by liquidity, volume and holders, and auto-exclude rows with risk signs, with deeper rug and honeypot checks in advanced mode — showing price change, volume, trades, liquidity and the reason for every exclusion. | 50 | Standard | solana, bsc, base, ethereum, robinhood |
| [`skill-rugcheck-audit`](skills/skill-rugcheck-audit/README.md) | Review a Solana token’s rug risk — contract controls, holder concentration, labeled holder groups and liquidity history — with every unverified check listed instead of assumed safe. | 258 | Lite | solana |
| [`skill-smart-money-holders`](skills/skill-smart-money-holders/README.md) | See which smart traders hold a Solana token, showing each wallet’s share of supply, average buy price, PnL, buy/sell volume and first trade time, plus the cohort’s buy/sell activity over time. | 60 | Standard | solana |
| [`skill-smart-money-leaderboard`](skills/skill-smart-money-leaderboard/README.md) | Rank up to 10 Solana wallets side by side on 7-day and 30-day PnL and win rate, to see which one performs best. | 140 | Standard | solana |
| [`skill-smart-money-profile`](skills/skill-smart-money-profile/README.md) | Profile a Solana wallet in one run — 7-day and 30-day PnL, win rate, positions, holdings, swaps and net-worth history. | 190 | Lite | solana |
| [`skill-smart-wallets`](skills/skill-smart-wallets/README.md) | Discover smart-money wallets on Solana from the top traders of Birdeye’s smart-money tokens, with a deduplicated shortlist and fast, standard or deep scan depth. | 110 | Lite | solana |
| [`skill-token-dd-score`](skills/skill-token-dd-score/README.md) | Score any Solana token 0–100 with an A+ to F rating across five pillars — security, holder concentration, trading activity, liquidity and smart money — showing each pillar’s points and the reason behind every deduction. | 181 | Lite | solana |
| [`skill-token-security`](skills/skill-token-security/README.md) | Check a Solana token’s contract risks — mint and freeze authority, mutable metadata, transfer fees and creator holding, plus provider-reported honeypot and LP-lock flags — with each check marked observed or unknown. | 30 | Lite | solana |
| [`skill-token-stats`](skills/skill-token-stats/README.md) | Get a Solana token’s full stats in one run — price, market cap, FDV, supply, liquidity, holder count and number of markets — plus trades, buys/sells, volume and unique buyers/sellers from 1m to 24h, each with change vs the previous period. | 30 | Standard | solana |
| [`skill-top-holder-analysis`](skills/skill-top-holder-analysis/README.md) | Break down a Solana token’s top holders by share of supply with top-N concentration, and group holders by tag — dev, sniper, bundler, insider — showing each group’s holding, buy/sell volume, average buy price and PnL. | 30 | Lite | solana |
| [`skill-top-trader-analysis`](skills/skill-top-trader-analysis/README.md) | List up to 10 top traders of a Solana token over 30m to all-time, sorted by volume, trades or PnL, showing buy/sell volume, trade count, realized, unrealized and total PnL, and wallet tags such as sniper, insider or smart trader. | 30 | Standard | solana |
| [`skill-trending-list`](skills/skill-trending-list/README.md) | Rank trending Solana tokens by trending rank, volume or liquidity over 1h to 24h, showing price, price and volume change, market cap, FDV and liquidity. | 50 | Standard | solana |
| [`skill-wallet-analysis`](skills/skill-wallet-analysis/README.md) | Deep-dive a Solana wallet’s portfolio and performance — holdings, realized and unrealized PnL, ROI, win rate and per-token PnL from 24h to all-time — plus the wallet that first funded it. | 240 | Lite | solana |
| [`skill-wallet-score`](skills/skill-wallet-score/README.md) | Score any Solana wallet 0–100 on profitability, consistency, trade quality and activity, showing PnL, win rate and the breakdown behind each component. | 150 | Lite | solana |
| [`skill-wallet-style`](skills/skill-wallet-style/README.md) | Tag a Solana wallet’s trading style from trade frequency and PnL profile, with a style label and the numbers behind it. | 140 | Lite | solana |
<!-- END GENERATED:skills -->

Not sure which risk skill to use? See [choosing a skill](../../AGENTS.md#research-skills). `skills/token-duediligence` is a compatibility alias of `skill-token-dd-score`; install the latter. Chain scope and limits per skill: [docs/workflows/skill-support.md](../../docs/workflows/skill-support.md).

## What is in a skill folder

```text
skills/
├── _shared/              rules every skill follows (hand-written, copied into each skill)
│   ├── preflight.md      checks before running: CLI, key, plan, estimate, budget
│   ├── errors.md         401/403/429, budget and credit errors and what to do
│   ├── presentation.md   how to report: signals and unknowns, sources, CU line
│   └── glossary.md
└── <skill>/
    ├── SKILL.md          for the agent: when to use, input, steps, API calls with CU and lowest plan, safety rules
    ├── README.md         for people: what it does, install, prompts to try, cost, limitations
    ├── references/       skill details (scoring, fields, HTTP wrapper) + copies of _shared/
    ├── examples/         prompts, estimate/run commands, sample output
    └── scripts/run.mjs   runs the skill via birdeye-cli; estimate only unless --max-cu is given
```

Each folder is self-contained, so copying one folder is enough. [`tests/`](tests/) checks this layout, the `SKILL.md` frontmatter and that skill descriptions stay distinct; `tests/routing.llm.test.mjs` (opt-in) checks that Claude picks the right skill for every example prompt.

## Example prompts

- "Use skill-trending-list with Birdeye's trending rank to show the top 20 Solana tokens. Estimate CU first."
- "Run skill-token-dd-score on token address `<address>` with a 200 CU budget and summarize the risk signals."
- "Score wallet `<address>` with skill-wallet-score and tell me if it is worth copy-trading."
- "Use skill-smart-money-leaderboard, then profile the top 3 wallets."

## Configuration

| Setting | How |
| --- | --- |
| API key | `BIRDEYE_API_KEY`, or `birdeye-cli config init` (hidden prompt, saved under `~/.config/birdeye`) |
| CU budget | Skills preview with `--estimate-cu` and run with `--max-cu <n>`; agents should show you the estimate first |
| Output size | `--short` trims output for agent context windows (does not change cost) |

## FAQ and troubleshooting

**The agent does not see the skills.** Restart the agent after installing. Check the skill folder exists in the agent's skills directory (`~/.claude/skills/`, `~/.codex/skills/`, …) and contains `SKILL.md`.

**`birdeye-cli: command not found`.** Install the CLI (step 1). It needs Node.js ≥ 22.16 and is not on the npm registry yet.

**`401` / missing key.** Run `birdeye-cli doctor --short`. Export `BIRDEYE_API_KEY` in the shell the agent runs in, or save it with `birdeye-cli config init`. Keep the key out of chat.

**`CU_BUDGET_EXCEEDED`.** The estimate is above `--max-cu`. Narrow the inputs or approve a bigger budget.

**Which chains?** Most research skills are Solana-only; `skill-price-surge` also covers BSC, Base, Ethereum and Robinhood. See the Chains column above.

**Can I edit a skill here?** Edit `content/skill-content.json` (descriptions, prompts, limitations) and `skills/_shared/` by hand. Each skill's `SKILL.md`, `skill.json` and `references/details.md` come from the skill definition in `packages/birdeye-cli/src/workflows/` (`npm --prefix packages/birdeye-cli run skills:sync`); its README, examples, scripts and cost section come from `npm run sync` at the repo root. This folder is the only copy of the skills: the CLI no longer keeps its own.

## Links

<!-- BEGIN GENERATED:links-short -->
[Birdeye Data API](https://birdeye.so/data-api) · [Dashboard](https://data.birdeye.so) · [Docs](https://data.birdeye.so/docs) · [MCP guide](https://data.birdeye.so/docs/agents/birdeye-mcp) · [X](https://x.com/birdeye_data) · [Telegram](https://t.me/bds_ann) · [Support](mailto:bds.support@birdeye.so)
<!-- END GENERATED:links-short -->
