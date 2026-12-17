# birdeye-cli

Birdeye Data from your terminal, for people and AI agents. Look up tokens, markets and wallets; run multi-step research such as token due diligence or wallet scoring; see the CU cost before you spend it; and reopen saved results for free. Includes an optional local web interface with AI chat.

Part of [Birdeye Data AI](../../README.md) · [AGENTS.md](../../AGENTS.md) · [Changelog](../../CHANGELOG.md)

**Status:** pre-1.0 (`0.4.0`), under active development. Not on the npm registry yet; install from source as below. Most research supports **Solana**; Price Surge also covers BSC, Base, Ethereum and Robinhood. Read-only: it never trades or asks for a wallet private key.

## Install

Requirements: Node.js **22.16+** and npm, on macOS or Linux (Windows: use WSL). A [Birdeye API key](https://data.birdeye.so) is needed for live data only; help, cost estimates and saved results work without one.

```bash
git clone https://github.com/birdeye-so/birdeye-data-ai && cd birdeye-data-ai/packages/birdeye-cli && npm ci && npm i -g "./$(npm pack --silent | tail -1)"
birdeye-cli --version
```

`npm pack` builds the CLI and creates a tarball, which is then installed globally, so the install keeps working if you move or delete the clone. To run without installing, use `node dist/index.js` from this folder after `npm run build`. Updates, uninstalling, backups and PATH issues: [docs/installation.md](../../docs/installation.md).

## First run

```bash
birdeye-cli config init         # saves your Birdeye key through a hidden prompt
birdeye-cli doctor --short      # checks setup; free
birdeye-cli token price So11111111111111111111111111111111111111112 --estimate-cu --short   # shows the request and cost; free
birdeye-cli token price So11111111111111111111111111111111111111112 --max-cu 3 --short      # live call, capped at 3 CU
birdeye-cli usage show --short  # CU spent so far
```

## Commands

| Command | What it does |
| --- | --- |
| `token <command>` | One token: `price`, `overview`, `security`, `holders`, `search`, `markets`, `trade-data`, `top-traders`, liquidity and holder analytics |
| `market <command>` | Rankings and candles: `trending`, `ohlcv`, `new-listings`, `smart-money`, `pair-overview` |
| `portfolio <command>` | One wallet: `holdings`, `pnl-summary`, `pnl-details`, `trades`, `net-worth-history`, `first-funded` |
| `cases` / `case <skill>` | List and run multi-step research skills (see below) |
| `price-surge` | Screen tokens surging in price within a market-cap band ([guide](../birdeye-skills/skills/skill-price-surge/SKILL.md)) |
| `capabilities`, `chains` | Every raw operation with its chains, inputs and CU; implemented chains |
| `history`, `workflow` | Reopen saved runs without API calls; group calls under one budget |
| `knowledge` | Search the bundled Birdeye docs offline (0 CU) |
| `usage`, `config`, `doctor` | CU ledger, keys and settings, setup checks |

Every command takes `--help`. Global options that matter most:

| Option | Effect |
| --- | --- |
| `--estimate-cu` | Plan the request and show its CU cost without calling Birdeye |
| `--max-cu <n>` | Refuse to run if the estimate exceeds `n` CU (no limit unless set) |
| `--short` | Compact output for scripts and agent context windows (does not change cost) |
| `--chain <chain>` | Chain to query (default `solana`) |
| `--format <format>` | `json` (default), `table`, `plain` or `interface` |

`--max-cu` caps documented estimates; actual billing can differ. [Costs and output](../../docs/usage.md#costs-and-output).

## Research skills

A skill runs several API calls, scores the evidence and reports what is missing. Preview, then run within a budget:

```bash
birdeye-cli cases --short
birdeye-cli case skill-token-dd-score --address <token-address> --estimate-cu --short
birdeye-cli case skill-token-dd-score --address <token-address> --max-cu 200 --short
```

To let a coding agent use them, install the published skills from [birdeye-skills](../birdeye-skills/README.md). Chain scope and limits per skill: [docs/skill-support.md](../../docs/skill-support.md). Skills are generated from `src/workflows/` and `scripts/lib/skill-specs/` straight into [`../birdeye-skills/skills`](../birdeye-skills/skills), their only copy; the CLI package does not ship them directly. `npm run build` bundles the Birdeye docs snapshot from [`spec/pricing/`](../../spec/pricing/) plus the CLI guides and skills into `knowledge/birdeye` for `birdeye-cli knowledge`.

## Local web interface

```bash
birdeye-cli --format interface --bind 127.0.0.1:8787 --max-cu 250 --session-max-cu 2000
```

Open `http://127.0.0.1:8787`, choose a workflow, check its estimate, then run it. **History** reopens saved results without new API calls. AI chat is optional and needs your own AI provider key, billed separately from Birdeye CU. The interface is one shared local workspace with no per-user accounts; use an [SSH tunnel](../../docs/installation.md#remote-access) for remote access. Press `Ctrl+C` to stop.

## Local research API (`birdeye-api`)

The CLI also ships `birdeye-api`, a small HTTP server **you run yourself** that exposes the research logic as `POST /price-surge` and `POST /token-dd`. It is not Birdeye's public REST API (`public-api.birdeye.so`).

```bash
birdeye-api --port 8788 --max-cu 320
```

Each request carries the caller's own Birdeye key in `X-API-KEY`; the server stores no key. Responses include raw evidence, computed results and CU used. Inputs, chains and limits: [docs/internal-api.md](../../docs/internal-api.md).

## Configuration

| Setting | How |
| --- | --- |
| Birdeye API key | `BIRDEYE_API_KEY` if set, otherwise the key saved by `config init`. An empty or stale exported variable hides a good saved key |
| Config directory | `~/.config/birdeye` (keys in `config.sqlite`, history in `usage.sqlite`); override with `--config-dir` or `BIRDEYE_CONFIG_DIR` |
| Budgets | `--max-cu` per run, `--session-max-cu` per web session, `workflow` budgets across runs |
| AI chat (optional) | `birdeye-cli config ai init`; see [AI setup](../../docs/usage.md#optional-ai-chat) |

The same `BIRDEYE_API_KEY` also works for [birdeye-mcp](../birdeye-mcp/README.md), so one export covers every package. Storage and access details: [SECURITY.md](../../SECURITY.md).

## FAQ and troubleshooting

**`birdeye-cli: command not found`.** Re-run the install line above with Node.js 22.16+, and check that npm's global bin directory (`npm prefix -g`, then `/bin`) is on your `PATH`.

**`401` or "missing key".** Run `birdeye-cli doctor --short`. If `BIRDEYE_API_KEY` is exported but empty or old, it overrides the saved key: `unset BIRDEYE_API_KEY` or fix it.

**`403`.** Your plan does not include that endpoint. The *Lowest plan* column in [the spec](../../spec/README.md) shows which plan does.

**`CU_BUDGET_EXCEEDED`.** The estimate is above `--max-cu`. Re-run with `--estimate-cu`, narrow the inputs or raise the budget.

**`429`.** Rate limited. Wallet endpoints are beta and capped at 5 requests/s and 75 requests/min on every plan; retry later or lower concurrency.

**Partial or missing data.** Most research skills are Solana-only. Each result lists per-source coverage and timestamps; missing checks stay unknown.

More errors: [Usage → Common errors](../../docs/usage.md#common-errors).

## Documentation

| Topic | Guide |
| --- | --- |
| Install, update, back up, uninstall | [docs/installation.md](../../docs/installation.md) |
| Commands, output, AI chat, common errors | [docs/usage.md](../../docs/usage.md) |
| Skill chain support and limits | [docs/skill-support.md](../../docs/skill-support.md) |
| Standalone HTTP research API | [docs/internal-api.md](../../docs/internal-api.md) |
| How skills execute | [docs/architecture.md](../../docs/architecture.md) |
| Browser-only demo build | [docs/browser-demo.md](../../docs/browser-demo.md) |
| Product landing site (Next.js) | [apps/landing/README.md](../../apps/landing/README.md) |
| Releases | [docs/releasing.md](../../docs/releasing.md), [CHANGELOG.md](../../CHANGELOG.md) |
| Security and local storage | [SECURITY.md](../../SECURITY.md) |

## Development

```bash
npm ci
npm run typecheck
npm test                 # builds first; uses fixtures, no API key needed
npm run check:changelog  # every change needs a CHANGELOG.md entry
npm run test:package     # installs the packed CLI into a temp prefix and smoke-tests it
```

Browser tests, fixtures and conventions: [CONTRIBUTING.md](../../CONTRIBUTING.md). After changing skills, also run `npm run sync` from the repository root.

## Links

<!-- BEGIN GENERATED:links-short -->
[Birdeye Data API](https://birdeye.so/data-api) · [Dashboard](https://data.birdeye.so) · [Docs](https://data.birdeye.so/docs) · [MCP guide](https://data.birdeye.so/docs/agents/birdeye-mcp) · [X](https://x.com/birdeye_data) · [Telegram](https://t.me/bds_ann) · [Support](mailto:bds.support@birdeye.so)
<!-- END GENERATED:links-short -->

## Support and license

Report bugs in [GitHub Issues](https://github.com/birdeye-so/birdeye-data-ai/issues) with your CLI and Node versions, OS, a redacted command, and the expected and actual results. Never include API keys or config databases. Licensed under [MIT](../../LICENSE); bundled third-party material: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
