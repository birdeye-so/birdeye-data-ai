---
title: "Data Skills: Ask Trader Questions"
description: "Focused, read-only workflows that turn natural-language research questions into structured Birdeye Data results."
sidebarTitle: "Data Skills"
keywords:
  - "data skills"
  - "data skill"
---

<CardGroup cols={2}>
  <Card title="Browse all skills" icon="layer-group" horizontal href="https://birdeye.so/data-api/skills">
    See every skill with its capabilities, example prompts, limitations, and a sample output.
  </Card>

  <Card title="View on GitHub" icon="github" horizontal href="https://github.com/birdeye-so/birdeye_cli/tree/main/skills">
    Browse the source of every skill in the Birdeye CLI repository.
  </Card>
</CardGroup>

## Install Birdeye Data Skills

Before you start, make sure you have:

- Node.js 22.16 or later, with npm. Check with `node --version`.
- macOS or Linux. On Windows, use WSL.
- An agent that can run terminal commands, such as Claude Code, Codex, or Cursor. Chat-only web apps cannot run skills.
- A free API key from the [Birdeye Data dashboard](https://data.birdeye.so/user/auth/sign-in).

<Steps>
  <Step title="Install the CLI">
    Skills run through `birdeye-cli`, so install it first.

    ```bash
    git clone https://github.com/birdeye-so/birdeye_cli.git
    cd birdeye_cli
    npm ci && npm pack
    npm install --global ./birdeye-cli-0.4.0.tgz
    birdeye-cli --version
    ```

    The last command should print `0.4.0`. If `npm pack` prints a different file name, install that file instead.
  </Step>
  <Step title="Add your API key">
    Copy your key from the Birdeye Data dashboard, then run:

    ```bash
    birdeye-cli config init
    ```

    When the terminal shows `Birdeye API key:`, paste the key and press Enter. Nothing appears while you paste, so the key stays off screen. The CLI saves it on this machine, so every terminal and agent session can use it.

    Then check that the key is saved:

    ```bash
    birdeye-cli doctor --short
    ```

    The output should include `"birdeyeConfigured":true`. Never paste your key into agent chat.

    If you already set `BIRDEYE_API_KEY` as an environment variable, the CLI uses it first, and you can skip `config init`.
  </Step>
  <Step title="Install skills into your agent">
    ```bash
    npx skills add https://github.com/birdeye-so/birdeye_cli/tree/main/skills --skill skill-trending-list --global --agent claude-code
    ```

    - Use `--agent codex` for Codex or `--agent cursor` for Cursor.
    - List more skill names after `--skill` to install several at once.
    - Reopen your agent session afterward.
  </Step>
  <Step title="Verify the setup (free, 0 CU)">
    Send this to your agent:

    ```text
    Use skill-trending-list. Run:
    birdeye-cli case skill-trending-list --estimate-cu --short
    Summarize the planned requests and CU. Do not fetch live data.
    ```

    Setup works if the agent returns a CU estimate: 50 CU for this skill.
  </Step>
  <Step title="Run safely">
    Preview the cost first. This is free and fetches no data:

    ```bash
    birdeye-cli case skill-trending-list --estimate-cu --short
    ```

    Then run it live. The run stops if it would cost more than 100 CU:

    ```bash
    birdeye-cli case skill-trending-list --max-cu 100 --short
    ```

    Token and wallet skills also need an address. Put the token's contract address (CA) or the wallet address after `--address`. This example scores JUP. Replace the address with your token's CA:

    ```bash
    birdeye-cli case skill-token-dd-score --address JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN --estimate-cu --short
    ```

    ```bash
    birdeye-cli case skill-token-dd-score --address JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN --max-cu 200 --short
    ```

    Or ask your agent in plain English with the address and a CU budget, for example: _"Run a due-diligence score on JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN, and keep it under 200 CU."_
  </Step>
</Steps>

<Tip>
  Set `--max-cu` at or above the estimate. With a lower cap, the run stops before the first request that would go over it. You get partial results, and the CU already used is still spent.
</Tip>

### Troubleshooting

| Symptom | Fix |
| :-- | :-- |
| `birdeye-cli: command not found` | Complete step 1, then restart the agent. |
| The agent doesn't see the skill | Check the `--agent` target and reopen the session. |
| `EBADENGINE` or `node:sqlite` missing | Upgrade Node.js to 22.16 or later. If you already have it, run `which -a node`: an older Node earlier in your PATH is being used. |
| `EACCES` on `npm install --global` | Fix npm's global folder permissions or use a Node version manager such as nvm, then repeat step 1. |
| The estimate works, but the live run fails | Check your API key and endpoint access. |
| A live run stops early or returns partial data | Raise `--max-cu` to at least the estimate. |

## Skills Market

Choose the trader job you need. Every card opens the skill page with its capabilities, example prompts, limitations, and a sample output.

<Tabs>
  <Tab title="Market Discovery" icon="compass">
    <CardGroup cols={2}>
      <Card title="💹 Price Surge Screen" href="https://birdeye.so/data-api/skills/skill-price-surge">
        Find tokens surging within a market-cap band on Solana, BSC, Base, Ethereum, or Robinhood, with the reason for every excluded row.
      </Card>

      <Card title="🚀 Token Launchpad Trending" href="https://birdeye.so/data-api/skills/skill-launchpad-trending">
        Scan Pump.fun, Moonshot, Raydium LaunchLab, and Meteora DBC tokens by launch stage or bonding-curve progress.
      </Card>

      <Card title="🔥 Token Trending" href="https://birdeye.so/data-api/skills/skill-trending-list">
        Rank trending Solana tokens by trending rank, volume, or liquidity over 1h to 24h, with price, market cap, FDV, and liquidity.
      </Card>

      <Card title="🧠 Smart Wallets" href="https://birdeye.so/data-api/skills/skill-smart-wallets">
        Discover smart-money wallets from the top traders of Birdeye's smart-money tokens, as a deduplicated shortlist.
      </Card>
    </CardGroup>
  </Tab>
  <Tab title="Token Due Diligence" icon="magnifying-glass-chart">
    <CardGroup cols={2}>
      <Card title="🛡️ Token Security Check" href="https://birdeye.so/data-api/skills/skill-token-security">
        Check a Solana token's mint and freeze authority, mutable metadata, transfer fees, and creator holdings.
      </Card>

      <Card title="📊 Token Stats" href="https://birdeye.so/data-api/skills/skill-token-stats">
        Get price, market cap, FDV, supply, liquidity, holders, and trading activity from 1m to 24h in one run.
      </Card>

      <Card title="🐋 Top Holder Analysis" href="https://birdeye.so/data-api/skills/skill-top-holder-analysis">
        Break down top holders by share of supply and group them by dev, sniper, bundler, and insider.
      </Card>

      <Card title="🏅 Top Trader Analysis" href="https://birdeye.so/data-api/skills/skill-top-trader-analysis">
        List up to 10 top traders of a Solana token with buy/sell volume, PnL, and wallet tags.
      </Card>

      <Card title="💧 Liquidity Pool Analysis" href="https://birdeye.so/data-api/skills/skill-lp-analysis">
        Show a token's top pools with venue, liquidity, 24h volume and age, plus total and exit liquidity over time.
      </Card>

      <Card title="🧪 Token Due Diligence Score" href="https://birdeye.so/data-api/skills/skill-token-dd-score">
        Score a Solana token 0–100 with an A+ to F rating across security, holders, activity, liquidity, and smart money, with the reason behind every deduction.
      </Card>

      <Card title="📝 Contract Due Diligence" href="https://birdeye.so/data-api/skills/skill-contract-dd">
        Review a Solana token's contract controls, top-holder concentration, and price behavior together.
      </Card>

      <Card title="🚨 RugCheck Audit" href="https://birdeye.so/data-api/skills/skill-rugcheck-audit">
        Review contract controls, holder concentration, labeled holder groups, and liquidity history, with every unverified check listed.
      </Card>

      <Card title="📈 Token Kline Pattern" href="https://birdeye.so/data-api/skills/skill-kline-pattern">
        Read a token's candles, detect one of 11 price patterns, score it 0–100 and mark observed support and resistance.
      </Card>
    </CardGroup>
  </Tab>
  <Tab title={"Wallet & Smart Money"} icon="wallet">
    <CardGroup cols={2}>
      <Card title="👀 Smart Money Holder Analysis" href="https://birdeye.so/data-api/skills/skill-smart-money-holders">
        See which smart traders hold a token, their share, PnL, and buy/sell activity.
      </Card>

      <Card title="📡 KOL Buy/Sell Signal" href="https://birdeye.so/data-api/skills/skill-kol-signal">
        Summarize KOL buying and selling on a token with buy and sell USD, net flow, and a dominance label.
      </Card>

      <Card title="🎯 Wallet Score" href="https://birdeye.so/data-api/skills/skill-wallet-score">
        Score a Solana wallet 0–100 on profitability, consistency, trade quality, and activity, with the breakdown behind each part.
      </Card>

      <Card title="🧭 Wallet Style" href="https://birdeye.so/data-api/skills/skill-wallet-style">
        Label a wallet's trading style from trade frequency and PnL, with the numbers behind the label.
      </Card>

      <Card title="💵 Wallet Analysis" href="https://birdeye.so/data-api/skills/skill-wallet-analysis">
        See holdings, realized and unrealized PnL, win rate, and per-token PnL from 24h to all time, plus the wallet that first funded it.
      </Card>

      <Card title="👤 Smart Money Profile" href="https://birdeye.so/data-api/skills/skill-smart-money-profile">
        Profile one wallet with 7-day and 30-day PnL, win rate, positions, and holdings.
      </Card>

      <Card title="🏁 Smart Money Leaderboard" href="https://birdeye.so/data-api/skills/skill-smart-money-leaderboard">
        Rank up to 10 wallets side by side on 7-day and 30-day PnL and win rate.
      </Card>
    </CardGroup>
  </Tab>
</Tabs>

## Choose how your agent connects

Select the integration mode that fits your infrastructure.

<CardGroup cols={3}>
  <Card title="Birdeye Data Skills" icon="bolt" href="https://birdeye.so/data-api/skills" cta="View Data Skills">
    Install question-specific workflows backed by Birdeye CLI and read-only data paths.
  </Card>

  <Card title="MCP" icon="plug" href="https://data.birdeye.so/docs/agents/birdeye-mcp" cta="View MCP documentation">
    Connect Birdeye Data tools directly to MCP-compatible agents and development environments.
  </Card>

  <Card title="Direct API" icon="code" href="https://data.birdeye.so/docs/getting-started" cta="View API documentation">
    Connect your agent or application directly to Birdeye Data APIs using your own API key.
  </Card>
</CardGroup>

## Ask naturally

Examples of natural language queries your agent can execute.

<CardGroup cols={2}>
  <Card title="Find opportunities" icon="compass">
    Find Solana tokens up the most in the last hour with a market cap between \$50K and \$5M.
  </Card>

  <Card title="Research a token" icon="magnifying-glass-chart">
    Run a due diligence score on this token and explain every deduction.
  </Card>

  <Card title="Understand a wallet" icon="wallet">
    How strong is this wallet as a trader, and what is its trading style?
  </Card>

  <Card title="Follow smart money" icon="arrow-trend-up">
    Are smart traders and KOLs buying or selling this token?
  </Card>
</CardGroup>

<Card title="Give your agent a reliable path to on-chain data." icon="arrow-right" href="https://birdeye.so/data-api/skills" cta="Get started with Data Skills">
  Start from a trader question, install the narrowest matching skill, and check the CU estimate before every run.
</Card>
