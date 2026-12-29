# birdeye-mcp

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-birdeye-so-birdeye-data-ai-0669f693/badge.svg)](https://www.tensorblock.co/mcp/servers/github-birdeye-so-birdeye-data-ai-0669f693)

Let AI assistants call Birdeye Data as tools. [MCP (Model Context Protocol)](https://modelcontextprotocol.io) is the standard way assistants such as Claude, Cursor, Codex and VS Code Copilot use external tools. Birdeye hosts the server: you only add a few lines of client config.

Part of [Birdeye Data AI](../../README.md) · [AGENTS.md](../../AGENTS.md)

| | |
| --- | --- |
| Endpoint | `https://mcp.birdeye.so/mcp` (Streamable HTTP, beta) |
| Auth | `x-api-key: <BIRDEYE_API_KEY>` header on every request |
| Tools | One tool per Birdeye Data API endpoint (list below) |
| Official guide | [data.birdeye.so/docs/agents/birdeye-mcp](https://data.birdeye.so/docs/agents/birdeye-mcp) |

## Install

Get a key at [data.birdeye.so](https://data.birdeye.so) (Security → Generate key) and export it as `BIRDEYE_API_KEY` ([how](../../README.md#quickstart)). The Claude Code, Cursor and Codex configs below read that variable, so the key stays out of the file. Claude Desktop stores the key in its config file, and VS Code prompts for it once and stores it securely.

### Claude Code

```bash
claude mcp add --transport http birdeye https://mcp.birdeye.so/mcp --header "x-api-key: $BIRDEYE_API_KEY"
```

Or commit a project-scoped `.mcp.json` (Claude Code expands `${BIRDEYE_API_KEY}` at startup):

```json
{
  "mcpServers": {
    "birdeye": {
      "type": "http",
      "url": "https://mcp.birdeye.so/mcp",
      "headers": { "x-api-key": "${BIRDEYE_API_KEY}" }
    }
  }
}
```

The [Claude Code plugin](../birdeye-skills/README.md#claude-code-plugin) sets this up together with the skills.

### Claude Desktop

`claude_desktop_config.json` ([where is it?](https://modelcontextprotocol.io/quickstart/user)). Claude Desktop reaches remote servers through the `mcp-remote` bridge, which needs [Node.js](https://nodejs.org) 18+ for `npx`:

```json
{
  "mcpServers": {
    "birdeye": {
      "command": "npx",
      "args": ["-y", "mcp-remote@0.1.38", "https://mcp.birdeye.so/mcp", "--header", "x-api-key:${API_KEY}"],
      "env": { "API_KEY": "<YOUR_BIRDEYE_API_KEY>" }
    }
  }
}
```

Keep `x-api-key:${API_KEY}` without a space after the colon: some Windows launchers split arguments on spaces. Restart Claude Desktop after editing.

### Cursor

`~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (project):

```json
{
  "mcpServers": {
    "birdeye": {
      "url": "https://mcp.birdeye.so/mcp",
      "headers": { "x-api-key": "${env:BIRDEYE_API_KEY}" }
    }
  }
}
```

### VS Code (GitHub Copilot)

`.vscode/mcp.json`. VS Code prompts for the key once and stores it securely:

```json
{
  "inputs": [
    { "type": "promptString", "id": "birdeye-api-key", "description": "Birdeye API key", "password": true }
  ],
  "servers": {
    "birdeye": {
      "type": "http",
      "url": "https://mcp.birdeye.so/mcp",
      "headers": { "x-api-key": "${input:birdeye-api-key}" }
    }
  }
}
```

### OpenAI Codex

`~/.codex/config.toml`:

```toml
[mcp_servers.birdeye]
url = "https://mcp.birdeye.so/mcp"
env_http_headers = { "x-api-key" = "BIRDEYE_API_KEY" }
```

### Any other client

Point a Streamable HTTP client at `https://mcp.birdeye.so/mcp` with the `x-api-key` header. For stdio-only clients, use the `mcp-remote` command from the Claude Desktop example.

### Verify

```bash
curl -s -i https://mcp.birdeye.so/mcp \
  -H "x-api-key: $BIRDEYE_API_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"check","version":"1.0"}}}' \
  | grep -i -E '^HTTP|mcp-session-id'
```

`HTTP/2 200` plus an `mcp-session-id` header means the key works. `401` means the header did not arrive.

## Tools

Tools mirror the [Data API](https://data.birdeye.so/docs) one-to-one. Your client's `tools/list` returns exact names and input schemas. Blockchain and Perps Data API endpoints are REST-only for now. Every endpoint with chains, lowest plan and route: [spec/README.md](../../spec/README.md).

<!-- BEGIN GENERATED:mcp-tools -->
| Group | Tools | Example endpoint | Reference |
| --- | --- | --- | --- |
| Alltime & History | 2 | [`GET /defi/v3/all-time/trades/single`](../../docs/api/get-defi-v3-all-time-trades-single.md) | [docs](https://data.birdeye.so/docs/data-api/alltime-history) |
| Balance & Transfer | 7 | [`GET /v1/wallet/token_balance`](../../docs/api/get-v1-wallet-token-balance.md) | [docs](https://data.birdeye.so/docs/data-api/balance-transfer) |
| Blockchain | 2 | [`GET /defi/networks`](../../docs/api/get-defi-networks.md) | [docs](https://data.birdeye.so/docs/data-api/blockchain) |
| Creation & Trending | 2 | [`GET /defi/token_creation_info`](../../docs/api/get-defi-token-creation-info.md) | [docs](https://data.birdeye.so/docs/data-api/creation-trending) |
| DEX & Protocol | 1 | [`GET /market/v1/blockchain-metrics`](../../docs/api/get-market-v1-blockchain-metrics.md) | [docs](https://data.birdeye.so/docs/data-api/dex-protocol) |
| Global Fees Paid | 2 | [`GET /defi/v3/token/fee/multiple`](../../docs/api/get-defi-v3-token-fee-multiple.md) | [docs](https://data.birdeye.so/docs/data-api/global-fees-paid) |
| Holder | 10 | [`GET /defi/v3/token/holder`](../../docs/api/get-defi-v3-token-holder.md) | [docs](https://data.birdeye.so/docs/data-api/holder) |
| Meme | 2 | [`GET /defi/v3/token/meme/detail/single`](../../docs/api/get-defi-v3-token-meme-detail-single.md) | [docs](https://data.birdeye.so/docs/data-api/meme) |
| Price & OHLCV | 17 | [`GET /defi/historical_price_unix`](../../docs/api/get-defi-historical-price-unix.md) | [docs](https://data.birdeye.so/docs/data-api/price-ohlcv) |
| Search & Utils | 2 | [`GET /defi/v3/search`](../../docs/api/get-defi-v3-search.md) | [docs](https://data.birdeye.so/docs/data-api/search-utils) |
| Security | 1 | [`GET /defi/token_security`](../../docs/api/get-defi-token-security.md) | [docs](https://data.birdeye.so/docs/data-api/security) |
| Smart Money | 2 | [`GET /smart-money/v1/token/list`](../../docs/api/get-smart-money-v1-token-list.md) | [docs](https://data.birdeye.so/docs/data-api/smart-money) |
| Stats & Market Data | 13 | [`GET /defi/token_overview`](../../docs/api/get-defi-token-overview.md) | [docs](https://data.birdeye.so/docs/data-api/stats) |
| Token/Market List | 5 | [`GET /defi/tokenlist`](../../docs/api/get-defi-tokenlist.md) | [docs](https://data.birdeye.so/docs/data-api/tokenmarket-list) |
| Transactions | 10 | [`GET /defi/txs/pair/seek_by_time`](../../docs/api/get-defi-txs-pair-seek-by-time.md) | [docs](https://data.birdeye.so/docs/data-api/transactions) |
| Wallet Identity | 3 | [`GET /identity/v1/domains`](../../docs/api/get-identity-v1-domains.md) | [docs](https://data.birdeye.so/docs/data-api/wallet-identity) |
| Wallet, Networth & PnL | 17 | [`GET /defi/v2/tokens/top_traders`](../../docs/api/get-defi-v2-tokens-top-traders.md) | [docs](https://data.birdeye.so/docs/data-api/wallet-networth-pnl) |
<!-- END GENERATED:mcp-tools -->

## Configuration

| Setting | Value |
| --- | --- |
| `x-api-key` header | Required. Your plan decides which tools succeed (others return `403`) |
| Chain | Each tool's input schema (`tools/list`) shows its chain parameter |
| Cost | Tool calls consume CU from your plan. Per-call MCP cost is not yet published; the REST endpoint's CU is the best estimate ([CU guide](https://data.birdeye.so/docs/guides/what-is-compute-unit-cost)) |
| Rate limits | Your plan's limits ([rate limiting](https://data.birdeye.so/docs/guides/api-access/rate-limiting)) |
| Sessions | Held server-side. If calls start failing with a session error, reconnect the server in your client |

## FAQ and troubleshooting

**`401 Unauthorized.`**: the `x-api-key` header is missing. The server requires a key, including for first tests. Check `echo ${BIRDEYE_API_KEY:+set}` in the shell that launches the client, then restart the client so it re-reads the environment.

**The config shows a literal `${BIRDEYE_API_KEY}`**: your client does not expand environment variables in that field. Use its own syntax (`${env:…}` in Cursor, `${input:…}` in VS Code, `env_http_headers` in Codex) or the `mcp-remote` form.

**`403` on some tools**: your plan does not include that endpoint. See [data accessibility by package](https://data.birdeye.so/docs/guides/data-accessibility-by-packages).

**`429`**: you hit your plan's rate limit. Wallet tools are beta and capped at 5 requests/s and 75 requests/min on every plan.

**claude.ai web connectors**: if the custom connector does not ask for a key, use Claude Desktop or Claude Code with a config above.

**Do I need `birdeye-cli`?** No. MCP covers single endpoint calls. Install the CLI and [skills](../birdeye-skills/README.md) for multi-step research with CU estimates and budgets.

**Where is the server source?** Birdeye runs the server; this folder holds client configs and the [MCP Registry](https://registry.modelcontextprotocol.io) entry ([`server.json`](server.json)). Report problems to [bds.support@birdeye.so](mailto:bds.support@birdeye.so) or in [GitHub Issues](https://github.com/birdeye-so/birdeye-data-ai/issues).

## Links

<!-- BEGIN GENERATED:links-short -->
[Birdeye Data API](https://birdeye.so/data-api) · [Dashboard](https://data.birdeye.so) · [Docs](https://data.birdeye.so/docs) · [MCP guide](https://data.birdeye.so/docs/agents/birdeye-mcp) · [X](https://x.com/birdeye_data) · [Telegram](https://t.me/bds_ann) · [Support](mailto:bds.support@birdeye.so)
<!-- END GENERATED:links-short -->
