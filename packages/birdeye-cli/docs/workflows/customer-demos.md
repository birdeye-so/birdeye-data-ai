# Customer demos: from skill to usable product

The demos run in the **Demos** tab and through the `demo` command. Each one is an on-demand data snapshot that uses the real Birdeye API when a key is present; the UI ships no preloaded fake market data. Tests use their own fixtures. Solana only.

## Choosing a demo by customer problem

| Demo / ID | Customer and task | Workflow run | Product output | Catalog CU / max requests |
| --- | --- | --- | --- | --- |
| Research terminal / `terminal` | A research desk wants a shortlist of tokens for deeper research | Market Opportunities core, 20-row discovery, enriches up to 3 tokens | Price/liquidity/volume table and control observations per token | 145 / 7; `--limit 2` is 105 / 5 |
| DEX token inspector / `dex-inspector` | A DEX wants a token and pool info page before the user moves on to a separate quote step | Token Research full | Market snapshot, pool page, security observations; raw pair/profile remain in sources | 130 / 6 |
| Wallet intelligence / `wallet-intelligence` | A trading platform needs to find wallets before researching them | Smart Wallets fast → select wallet → Wallet Analysis 7d/30d | Deduplicated shortlist; PnL/holdings for the selected wallet | Discovery 110 / 4 (limit 3), 80 / 3 (limit 2); analysis 90 / 4 separately |
| Security signals / `security-signals` | A token review desk wants to queue checks by threshold | Contract Due-Diligence Score skill, without candles | 3 rules + 38 additional metrics/observations, holder wallet table; source IDs and timestamps | 70 / 3 |
| Telegram research brief / `telegram-brief` | A community bot wants to answer token lookups with a short brief | Token DD skill | Plain-text message + full JSON evidence for the bot to use | 50 / 3 |

CU is the output of the current catalog, before retries; dependent branches may make fewer calls if subjects are missing. **It is not a current billing quote**: research on 2026-10-16 recorded Security at 30 CU live versus 25 in the catalog, and Wallet PnL summary at 30 live versus 20 in the catalog. Not all prices have been cross-checked, so no new “live” total is computed. See [workflow scope and limits](migration-audit.md). `--max-cu` caps usage by catalog; it is not a billing ceiling guaranteed upstream.

## Running demos in the UI

```bash
npm run build
node dist/index.js --format interface --bind 127.0.0.1:8787
```

1. Open the URL shown in the terminal. In Settings, save a Birdeye key with access to the required endpoints. No AI key is needed.
2. Choose **Demos → use case tab**. Open **Use case and data coverage** to read about the customer, results and limits.
3. Enter a token if the demo needs one. Wallet intelligence starts with discovery and takes no wallet input; select a wallet from the shortlist to analyze in a separate run. Terminal lets you choose the number of tokens; Security signals lets you adjust the liquidity/top-10 thresholds. The default thresholds of 100,000 USD and 50% are example settings, not safety standards.
4. Set a CU limit, then choose **Create draft**. The UI validates parameters and runs a free CU estimate, then runs immediately if the budget is sufficient. An insufficient budget or invalid input is reported before any data API is called.
5. The draft fetches real Birdeye data and saves it to History. You can Stop; requests already sent are still recorded in the ledger.
6. View the product screen and interact as described in the table below. Open **Source evidence** to trace timestamps/requests. Export JSON; Telegram also has **Export message**.
7. Reopen from History to use the saved snapshot without calling the API. Editing the form does not change earlier results; to fetch new data, choose Create draft.

| Screen | How to use the data |
| --- | --- |
| Terminal | Filter by symbol/address, sort by volume/liquidity/24h change, and select a token row to see the detail panel. The liquidity bar uses the same scale as the largest value in the watchlist; it is not price history. |
| DEX | Pools are sorted by liquidity, descending. Select a pool to see its address, liquidity, volume and original request; it does not infer the best swap route. |
| Wallet | Discover smart wallets → Select wallet → Create draft to run the analysis. The shortlist follows provider order, deduplicated; each wallet keeps its own token observations and sources. The 7 days / 30 days buttons only switch the displayed period within the fetched data. The profit/loss chart has a zero baseline in the middle; allocation is computed over the priced page and does not claim to cover the whole wallet. |
| Security | Gauges show the observed value, the threshold marker and the trigger condition; the All/Attention/Unknown filter does not call the API. Unknown never becomes pass. |
| Telegram | View the bot message as a conversation, open Inspect plain text and Export message. The text version adds run/source references; there is no Send function. |

A screen without data shows the form and a one-line hint to create a draft. The UI does not draw candles or price history when the workflow returns only a snapshot. Small prices keep their decimals; amounts carry USD, ratios carry %, and negative/zero values are distinguished from missing ones. Older snapshots missing newer fields still open; the UI shows those fields as Unknown instead of calling the API again.

Wallet discovery uses the smart-money token list (1d, one page of up to 20 tokens) and top traders (30d, one page of 10 traders per token) for up to `limit` tokens. The shortlist selects up to `limit` valid wallets, deduplicated in provider order; it is not a wallet-wide PnL leaderboard. Wallets are found because they traded tokens on the smart-money list; they are not labeled smart money by default. PnL/holdings are fetched only when you select a wallet and run the analysis; it does not run for every wallet automatically. The two phases have separate CU and SQLite snapshots, and History distinguishes `discover` from the shortened wallet address. Reopen a discovery to pick another wallet without calling the discovery API again. An empty wallet (`address` omitted, an empty string or whitespace) is normalized to no address; discovery preview/run does not require a wallet. A non-empty but invalid address is still rejected. The CLI with `--address` still supports analyzing a known wallet directly; omitting `--address` runs discovery. `data.demo.walletStage` distinguishes `discovery` from `analysis`; older reports missing this field still open based on `input.address`.

The demos are product presets. To edit the API for each step or add chart/liquidity history, use the corresponding workflow in Research or import JSON; do not assume flags not shown in a demo are applied automatically.

## Running from the CLI

Replace `TOKEN_MINT`, `WALLET_ADDRESS` and `RUN_ID` with real values. If installed globally, replace `node dist/index.js` with `birdeye-cli`.

```bash
# List and estimate: free, no key needed
node dist/index.js demos --short
node dist/index.js demo terminal --limit 2 --estimate-cu --short
node dist/index.js demo dex-inspector --address TOKEN_MINT --estimate-cu
node dist/index.js demo wallet-intelligence --limit 2 --estimate-cu
node dist/index.js demo wallet-intelligence --address WALLET_ADDRESS --estimate-cu
node dist/index.js demo security-signals --address TOKEN_MINT --min-liquidity 200000 --max-top10-pct 40 --estimate-cu
node dist/index.js demo telegram-brief --address TOKEN_MINT --estimate-cu

# Real runs: the commands below call Birdeye and do not retry the whole workflow
node dist/index.js demo terminal --limit 2 --max-cu 150 > terminal-result.json
node dist/index.js demo dex-inspector --address TOKEN_MINT --max-cu 180 > dex-result.json
node dist/index.js demo wallet-intelligence --limit 2 --max-cu 100 > wallet-discovery.json
# Pick a wallet from Discovered wallets in the discovery file before this step
node dist/index.js demo wallet-intelligence --address WALLET_ADDRESS --max-cu 150 > wallet-result.json
node dist/index.js demo security-signals --address TOKEN_MINT --min-liquidity 200000 --max-top10-pct 40 --max-cu 120 > signals-result.json
node dist/index.js demo telegram-brief --address TOKEN_MINT --max-cu 100 > brief-result.json

# Reuse the original data; no Birdeye or AI calls
node dist/index.js history list --short
node dist/index.js history show RUN_ID > saved-run.json
```

`demo <id>` accepts `--address`, `--limit` (terminal or wallet discovery, 1–5, default 3), `--min-liquidity`/`--max-top10-pct` (security rules), the `--from`/`--to` pair (observation window in Unix seconds) and the shared flags `--estimate-cu`, `--max-cu`, `--workflow`, `--short`, `--config-dir`. `from/to` only apply to steps that use a window; they do not turn token overview/current holdings or PnL duration into as-of data in the past. `--format interface` opens from the root command, after which you choose Demos; it does not open directly via `demo <id>`.

## Contract for embedding in a terminal, DEX or trading platform

Run the CLI on your application's backend; do not expose the key to the browser. Pass argv as an array; do not concatenate user input into a shell. The following Node.js example uses the global CLI:

```js
import { spawn } from 'node:child_process';

export function researchDemo(id, address) {
  return new Promise((resolve, reject) => {
    const args = ['demo', id, '--max-cu', '200'];
    if (address) args.push('--address', address);
    const child = spawn('birdeye-cli', args, { shell: false });
    let stdout = '', stderr = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', chunk => { stdout += chunk; });
    child.stderr.on('data', chunk => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', code => {
      // Exit 5 still carries useful data: read coverage/missing instead of discarding the JSON.
      if (code !== 0 && code !== 5) return reject(new Error(stderr));
      try { resolve(JSON.parse(stdout)); } catch (error) { reject(error); }
    });
  });
}
```

A production backend also needs concurrency limits, timeout/cancel, output size limits and per-customer quotas. The UI server is currently a single-user workspace, not a multi-tenant SaaS API.

| JSON field | Used for |
| --- | --- |
| `data.demo.version`, `id` | Selecting the UI adapter; the current contract version is 1 |
| `data.demo.input` | The actual input/thresholds and window used in the run |
| `data.demo.sections[]` | Product tables: title, columns `{key,label}`, rows; null must be displayed as Unavailable |
| `data.demo.signalState` | `attention`, `unknown`, `no-configured-rule-triggered`; Security signals only |
| `data.demo.message`, `delivery` | Plain-text brief and `preview-only` status; Telegram brief only |
| `data.sources[]`, `data.metrics` | Original evidence, formulas/units, source request IDs |
| `data.missing`, `data.scopeNotes`, `meta.coverage` | Scope of missing data; do not use partial results as complete data |
| `meta.runId`, `meta.retrievedAt`, `meta.cu` | Tracing, freshness and cost of the run |

`history show` wraps the report in `result`; UI exports and `demo` stdout return the report directly. Short output keeps the product result and trims source arrays; drop `--short` when you need full evidence.

## Security signals: exact meaning

- **Liquidity:** attention when the observed value is below minLiquidity; this does not imply trades can be filled at that liquidity level.
- **Concentration:** attention when top10HolderPercent from the Security API, converted from ratio × 100, exceeds maxTop10Pct. This is the token-account share; it is not replaced by the wallet share from the distribution step.
- **Freezeable:** only boolean `true` is attention; `false` is not-observed. Missing values, invalid strings or ratios outside [0,100] are unknown.
- The overall verdict prioritizes attention, then unknown, and finally no-configured-rule-triggered. The final state only says the three rules did not trigger; it does not mean the token is safe. Contract Due-Diligence Score can still be partial because there is no honeypot/LP-lock evidence.

New snapshots add four data groups (38 fields) and a holder table, reusing the three existing sources without increasing catalog requests/CU:

- **Market depth & activity (14):** market cap, FDV, holder count, total/circulating supply, liquidity/market cap %, volume/liquidity, 24h trade/buy/sell/active wallet counts, buy/sell/net-buy volume in USD. Net buy volume is a volume difference, not net capital flowing into the token.
- **Ownership concentration (13):** share and balance of the top-10 token accounts, top-10 unique users, creator, owner and metadata authority. Shares from the Security API are converted from ratio × 100; groups can overlap, so do not add the shares. Also includes the wallet count, total token amount and % of total supply for the top 10 group from the distribution summary.
- **Token control observations (7):** freezeable, mutable metadata, transfer fee, non-transferable, Token-2022, imitation/canonical flags. Only real booleans are accepted; the last two identity flags are provider heuristics. This is supporting data and adds no rules to `signalState`.
- **Authority addresses (4):** creator, owner, freeze authority, metadata update authority. A missing address does not prove the authority has been revoked.
- **Holder wallets:** top 10 wallets in provider order, with `holding` and `percent_of_supply` from the distribution API with `address_type=wallet`. Distribution already returns a percentage (not multiplied by 100). Balances are not divided by supply from another API, because scaled UI units may differ.

Each observation keeps `sourceId`, `asOf`, unit and basis. Invalid negative numbers, out-of-range ratios, non-integer counts and zero denominators become unavailable (net buy volume may still be negative). Balances keep their precision in JSON and tooltips. Snapshots saved by older versions still open; run a new snapshot to get the new sections.

Continuous monitoring needs a scheduler/stream, a baseline for the same token/window, cooldowns and alert dedup. The demo currently does not run in the background or auto-refresh.

## Telegram: connecting to the customer's bot

The demo produces a real brief from Birdeye data; it does not register a bot or send messages. In your Telegram adapter:

1. Receive a command such as `/research TOKEN_MINT`, verify the chat/user is authorized and check quotas.
2. Call `demo telegram-brief --address ...` with argv; do not use shell input.
3. Read exit 0/5 and `data.demo.message`, and store `meta.runId` for tracing/dedup; do not re-run the workflow just to resend a message.
4. Send the message with the Bot API on your own infrastructure, as plain text (do not set parse_mode). Keep the bot token on the server; add authorization, update dedup and rate limiting before opening it to many chats.

The brief includes source IDs, run ID, time, coverage and CU, and never includes the API key. The demo CLI/UI makes no Telegram network calls.

## Testing

```bash
npm run typecheck
npm test
npm run build
# After npm test: standalone regression, fixture transport, no real CU spent
node --test .test-dist/tests/demos.test.js
# Needs Chrome and permission to listen on loopback; fixtures, no real Birdeye calls
npm run test:browser
# UI only: needs only Chrome, no HTTP listen; interactions + capture of 5 demos
npm run test:demos:browser
# Render/format regression, no Chrome needed
node --test tests/demo-ui.test.mjs
```

The suite covers render/format for each UI, small/zero/negative/missing prices, legacy snapshots, wallet discovery → select wallet → analysis and the 5 recipes, estimates, fixed windows, budget-blocked requests, missing/malformed/zero observations, HTTP execution, persistence/restart, CLI preflight and message preview. The browser smoke test covers demo estimate/run, invalidation on input edits, desktop/mobile and History reuse. The standalone UI test checks filter/sort/selection, PnL period switching, rule filtering and message export using fixtures. The current development environment blocks TCP listen and Chrome launch (`EPERM`/`SIGABRT`), so there are no demo captures yet and entitlements/billing have not been verified against the live API.
