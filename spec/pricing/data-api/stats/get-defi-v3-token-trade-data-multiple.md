---
title: "Token - Trade Data (Multiple)"
description: "Retrieve trade data of multiple tokens. Maximum 20 addresses."
hidden: false
metadata:
  title: Birdeye Data API | Token - Trade Data (Multiple)
  description: Retrieve trade data of multiple tokens. Maximum 20 addresses.
  keywords:
    - blockchain
    - data
    - crypto
    - trading
    - birdeye
    - defi
    - dex
  robots: index
openapi: "openapi/data/openapi_docs.json GET /defi/v3/token/trade-data/multiple"
keywords:
  - "batch trade data"
  - "multiple tokens"
  - "bulk trading volume"
---
<Tabs>
  <Tab title="Usage Note">
  <p><strong>Batch trading-activity stats for multiple tokens.</strong></p>
  <ul>
    <li>Pass token addresses as a comma-separated list in <code>list_address</code>.</li>
    <li>Maximum batch size is 20 token addresses per request.</li>
    <li>Use <code>frames</code> to request the same set of timeframes for every token in the batch.</li>
    <li>Returns trade, wallet, buy/sell, volume, and change metrics for indexed tokens across the same requested time windows.</li>
    <li>On Solana only, pass <code>includes=money_flow</code> to include money flow data for each token. The include adds <code>3 CU</code> to the batch base before the batch multiplier is applied.</li>
    <li>On Solana, each token also includes unique buyer and seller counts by interval, with matching history and change-percent fields.</li>
    <li>Each token's <code>money_flow</code> entries include buyer/seller trader counts, buy/sell amounts, USD values, transaction counts, wallet tags, frames, and timestamps.</li>
  </ul>
</Tab>

  <Tab title="Accessibility">
  <ul>
    <li>Premium</li>
    <li>Business</li>
    <li>Enterprise</li>
  </ul>
</Tab>

  <Tab title="Chain Supported">
  <p><strong>All chains ⛓️ ✨</strong></p>
</Tab>
</Tabs>

<Accordion title="Compute Unit ⚙️" icon="fa-gauge-high">
  <ul>
    <li>Batch CU is calculated as <code>ceil(12 * count^0.5)</code>; with <code>includes=money_flow</code>, use <code>ceil(15 * count^0.5)</code>.</li>
  </ul>
</Accordion>

<Accordion title="Use Cases 💡" icon="fa-lightbulb">
  <ul>
    <li>Compare trading activity across a watchlist or screener result set.</li>
    <li>Detect volume spikes and buy/sell pressure across many tokens with fewer API calls.</li>
    <li>Compare which tokens are attracting fresh participation or losing activity across the same recent windows.</li>
    <li>Rank tokens by recent participation, trade count, and volume momentum.</li>
    <li>Feed batch trade metrics into bots, alerting systems, and analytics pipelines.</li>
  </ul>
</Accordion>

<Accordion title="How to Use 🛠️" icon="fa-book-open">
  <ul>
    <li>Set <code>x-chain</code> for the target network.</li>
    <li>Pass <code>list_address</code> as comma-separated token addresses.</li>
    <li>Use the same <code>frames</code> across the batch so every token is comparable.</li>
    <li>Use <code>includes=money_flow</code> on Solana to add buy/sell flow context to every token returned in the batch.</li>
    <li>Compare <code>unique_buyer_&ast;</code> and <code>unique_seller_&ast;</code> across tokens to measure participation breadth consistently within the batch.</li>
    <li>Use this endpoint when you want multi-token activity windows, not just current price or valuation snapshots.</li>
    <li>Use the single endpoint for drill-down views after a user selects one token.</li>
  </ul>
</Accordion>

<Accordion title="Best Practices ✅" icon="fa-check-circle">
  <ul>
    <li>Use batch trade data for screeners and alerts where every token should be scored on the same timeframe set.</li>
    <li>Deduplicate addresses and keep the requested frame list consistent.</li>
    <li>Join with batch market data to rank both market quality and current activity.</li>
  </ul>
</Accordion>

<br />


## Resolved API contract

GET /defi/v3/token/trade-data/multiple

```json
{
  "tags": [
    "Stats"
  ],
  "summary": "Token - Trade Data (Multiple)",
  "description": "Retrieve trade data of multiple tokens. Maximum 20 addresses.",
  "parameters": [
    {
      "name": "x-chain",
      "description": "A chain name listed in supported networks.",
      "in": "header",
      "required": false,
      "schema": {
        "type": "string",
        "enum": [
          "solana",
          "ethereum",
          "bsc",
          "base",
          "robinhood",
          "arc",
          "sui",
          "mantle",
          "hyperevm",
          "arbitrum",
          "avalanche",
          "optimism",
          "polygon",
          "zksync",
          "monad",
          "aptos",
          "fogo",
          "megaeth"
        ],
        "default": "solana"
      }
    },
    {
      "name": "list_address",
      "description": "A list of token addresses in string separated by commas (,)",
      "in": "query",
      "required": true,
      "schema": {
        "type": "string"
      },
      "examples": {
        "solana": {
          "value": "So11111111111111111111111111111111111111112,mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So,EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"
        },
        "ethereum": {
          "value": "0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce,0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"
        },
        "solana_scaled_ui": {
          "value": "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh,Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg,XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp"
        }
      }
    },
    {
      "name": "frames",
      "description": "A list of custom time intervals separated by comma (,). Users can pass up to 8 intervals.\nRules:\n- Minute intervals: from 1m up to 1440m (e.g. 1m,15m,16m,17m,89m,90m,92m,1440m ...).\n- Second intervals: must be multiples of 5s, from 5s up to 3600s (e.g. 5s,10s,15s,90s,3600s   ...).\n- Hours intervals: only support (1h 2h 4h 8h 24h)\n",
      "in": "query",
      "required": false,
      "schema": {
        "type": "string"
      },
      "examples": {
        "minute_intervals": {
          "value": "1m,15m,30m,90m,1000m,1440m"
        },
        "second_intervals": {
          "value": "5s,15s,30s,1000s,3600s"
        },
        "mixed": {
          "value": "5s,300s,30m,90m,1440m"
        }
      }
    },
    {
      "name": "ui_amount_mode",
      "description": "Indicate whether to use the scaled amount for scaled ui amount tokens. Only support solana",
      "in": "query",
      "required": false,
      "schema": {
        "type": "string",
        "enum": [
          "raw",
          "scaled"
        ],
        "default": "scaled"
      }
    },
    {
      "name": "includes",
      "description": "Specify additional information to include in the response. `money_flow` is supported only on Solana. Use `includes=money_flow` to include money flow data.",
      "in": "query",
      "required": false,
      "schema": {
        "type": "string",
        "enum": [
          "money_flow"
        ]
      },
      "example": "money_flow"
    }
  ],
  "responses": {
    "200": {
      "description": "JSON object containing trade data of multiple tokens",
      "content": {
        "application/json": {
          "schema": {
            "type": "object",
            "required": [
              "success",
              "data"
            ],
            "properties": {
              "success": {
                "type": "boolean",
                "description": "Whether the request completed successfully."
              },
              "data": {
                "type": "object",
                "description": "Map keyed by token address. Each value is the token trade-data object for that token, or `null` when trade data is unavailable.",
                "additionalProperties": {
                  "type": "object",
                  "required": [
                    "address",
                    "liquidity",
                    "last_trade_unix_time",
                    "last_trade_human_time",
                    "price",
                    "history_30m_price",
                    "price_change_30m_percent",
                    "history_1h_price",
                    "price_change_1h_percent",
                    "history_2h_price",
                    "price_change_2h_percent",
                    "history_4h_price",
                    "price_change_4h_percent",
                    "history_6h_price",
                    "price_change_6h_percent",
                    "history_8h_price",
                    "price_change_8h_percent",
                    "history_12h_price",
                    "price_change_12h_percent",
                    "history_24h_price",
                    "price_change_24h_percent",
                    "unique_wallet_30m",
                    "unique_wallet_history_30m",
                    "unique_wallet_30m_change_percent",
                    "unique_wallet_1h",
                    "unique_wallet_history_1h",
                    "unique_wallet_1h_change_percent",
                    "unique_wallet_2h",
                    "unique_wallet_history_2h",
                    "unique_wallet_2h_change_percent",
                    "unique_wallet_4h",
                    "unique_wallet_history_4h",
                    "unique_wallet_4h_change_percent",
                    "unique_wallet_8h",
                    "unique_wallet_history_8h",
                    "unique_wallet_8h_change_percent",
                    "unique_wallet_24h",
                    "unique_wallet_history_24h",
                    "unique_wallet_24h_change_percent",
                    "trade_30m",
                    "trade_history_30m",
                    "trade_30m_change_percent",
                    "sell_30m",
                    "sell_history_30m",
                    "sell_30m_change_percent",
                    "buy_30m",
                    "buy_history_30m",
                    "buy_30m_change_percent",
                    "volume_30m",
                    "volume_30m_usd",
                    "volume_history_30m",
                    "volume_history_30m_usd",
                    "volume_30m_change_percent",
                    "volume_buy_30m",
                    "volume_buy_30m_usd",
                    "volume_buy_history_30m",
                    "volume_buy_history_30m_usd",
                    "volume_buy_30m_change_percent",
                    "volume_sell_30m",
                    "volume_sell_30m_usd",
                    "volume_sell_history_30m",
                    "volume_sell_history_30m_usd",
                    "volume_sell_30m_change_percent",
                    "trade_1h",
                    "trade_history_1h",
                    "trade_1h_change_percent",
                    "sell_1h",
                    "sell_history_1h",
                    "sell_1h_change_percent",
                    "buy_1h",
                    "buy_history_1h",
                    "buy_1h_change_percent",
                    "volume_1h",
                    "volume_1h_usd",
                    "volume_history_1h",
                    "volume_history_1h_usd",
                    "volume_1h_change_percent",
                    "volume_buy_1h",
                    "volume_buy_1h_usd",
                    "volume_buy_history_1h",
                    "volume_buy_history_1h_usd",
                    "volume_buy_1h_change_percent",
                    "volume_sell_1h",
                    "volume_sell_1h_usd",
                    "volume_sell_history_1h",
                    "volume_sell_history_1h_usd",
                    "volume_sell_1h_change_percent",
                    "trade_2h",
                    "trade_history_2h",
                    "trade_2h_change_percent",
                    "sell_2h",
                    "sell_history_2h",
                    "sell_2h_change_percent",
                    "buy_2h",
                    "buy_history_2h",
                    "buy_2h_change_percent",
                    "volume_2h",
                    "volume_2h_usd",
                    "volume_history_2h",
                    "volume_history_2h_usd",
                    "volume_2h_change_percent",
                    "volume_buy_2h",
                    "volume_buy_2h_usd",
                    "volume_buy_history_2h",
                    "volume_buy_history_2h_usd",
                    "volume_buy_2h_change_percent",
                    "volume_sell_2h",
                    "volume_sell_2h_usd",
                    "volume_sell_history_2h",
                    "volume_sell_history_2h_usd",
                    "volume_sell_2h_change_percent",
                    "trade_4h",
                    "trade_history_4h",
                    "trade_4h_change_percent",
                    "sell_4h",
                    "sell_history_4h",
                    "sell_4h_change_percent",
                    "buy_4h",
                    "buy_history_4h",
                    "buy_4h_change_percent",
                    "volume_4h",
                    "volume_4h_usd",
                    "volume_history_4h",
                    "volume_history_4h_usd",
                    "volume_4h_change_percent",
                    "volume_buy_4h",
                    "volume_buy_4h_usd",
                    "volume_buy_history_4h",
                    "volume_buy_history_4h_usd",
                    "volume_buy_4h_change_percent",
                    "volume_sell_4h",
                    "volume_sell_4h_usd",
                    "volume_sell_history_4h",
                    "volume_sell_history_4h_usd",
                    "volume_sell_4h_change_percent",
                    "trade_8h",
                    "trade_history_8h",
                    "trade_8h_change_percent",
                    "sell_8h",
                    "sell_history_8h",
                    "sell_8h_change_percent",
                    "buy_8h",
                    "buy_history_8h",
                    "buy_8h_change_percent",
                    "volume_8h",
                    "volume_8h_usd",
                    "volume_history_8h",
                    "volume_history_8h_usd",
                    "volume_8h_change_percent",
                    "volume_buy_8h",
                    "volume_buy_8h_usd",
                    "volume_buy_history_8h",
                    "volume_buy_history_8h_usd",
                    "volume_buy_8h_change_percent",
                    "volume_sell_8h",
                    "volume_sell_8h_usd",
                    "volume_sell_history_8h",
                    "volume_sell_history_8h_usd",
                    "volume_sell_8h_change_percent",
                    "trade_24h",
                    "trade_history_24h",
                    "trade_24h_change_percent",
                    "sell_24h",
                    "sell_history_24h",
                    "sell_24h_change_percent",
                    "buy_24h",
                    "buy_history_24h",
                    "buy_24h_change_percent",
                    "volume_24h",
                    "volume_24h_usd",
                    "volume_history_24h",
                    "volume_history_24h_usd",
                    "volume_24h_change_percent",
                    "volume_buy_24h",
                    "volume_buy_24h_usd",
                    "volume_buy_history_24h",
                    "volume_buy_history_24h_usd",
                    "volume_buy_24h_change_percent",
                    "volume_sell_24h",
                    "volume_sell_24h_usd",
                    "volume_sell_history_24h",
                    "volume_sell_history_24h_usd",
                    "volume_sell_24h_change_percent"
                  ],
                  "properties": {
                    "address": {
                      "type": "string",
                      "description": "Token mint or contract address."
                    },
                    "liquidity": {
                      "type": "number",
                      "description": "Current token liquidity in USD."
                    },
                    "last_trade_unix_time": {
                      "type": "number",
                      "description": "Unix timestamp in seconds of the latest observed trade."
                    },
                    "last_trade_human_time": {
                      "type": "string",
                      "description": "Human-readable timestamp of the latest observed trade."
                    },
                    "price": {
                      "type": "number",
                      "description": "Latest token price in USD."
                    },
                    "holder": {
                      "type": "number",
                      "description": "Current holder count when available for the chain."
                    },
                    "market": {
                      "type": "number",
                      "description": "Number of markets or pools contributing to the token's trade activity when available."
                    },
                    "is_scaled_ui_token": {
                      "type": "boolean",
                      "description": "True when the token uses Solana Token-2022 scaled UI amounts."
                    },
                    "multiplier": {
                      "type": "number",
                      "nullable": true,
                      "description": "Scaled UI multiplier for Token-2022 assets. Present when scaled UI metadata is available."
                    },
                    "history_1m_price": {
                      "type": "number",
                      "description": "Reference price from 1m ago used as the baseline for current price change."
                    },
                    "price_change_1m_percent": {
                      "type": "number",
                      "description": "Percentage change between the latest price and the baseline price from 1m ago."
                    },
                    "history_5m_price": {
                      "type": "number",
                      "description": "Reference price from 5m ago used as the baseline for current price change."
                    },
                    "price_change_5m_percent": {
                      "type": "number",
                      "description": "Percentage change between the latest price and the baseline price from 5m ago."
                    },
                    "history_30m_price": {
                      "type": "number",
                      "description": "Reference price from 30m ago used as the baseline for current price change."
                    },
                    "price_change_30m_percent": {
                      "type": "number",
                      "description": "Percentage change between the latest price and the baseline price from 30m ago."
                    },
                    "history_1h_price": {
                      "type": "number",
                      "description": "Reference price from 1h ago used as the baseline for current price change."
                    },
                    "price_change_1h_percent": {
                      "type": "number",
                      "description": "Percentage change between the latest price and the baseline price from 1h ago."
                    },
                    "history_2h_price": {
                      "type": "number",
                      "description": "Reference price from 2h ago used as the baseline for current price change."
                    },
                    "price_change_2h_percent": {
                      "type": "number",
                      "description": "Percentage change between the latest price and the baseline price from 2h ago."
                    },
                    "history_4h_price": {
                      "type": "number",
                      "description": "Reference price from 4h ago used as the baseline for current price change."
                    },
                    "price_change_4h_percent": {
                      "type": "number",
                      "description": "Percentage change between the latest price and the baseline price from 4h ago."
                    },
                    "history_6h_price": {
                      "type": "number",
                      "description": "Reference price from 6h ago used as the baseline for current price change."
                    },
                    "price_change_6h_percent": {
                      "type": "number",
                      "description": "Percentage change between the latest price and the baseline price from 6h ago."
                    },
                    "history_8h_price": {
                      "type": "number",
                      "description": "Reference price from 8h ago used as the baseline for current price change."
                    },
                    "price_change_8h_percent": {
                      "type": "number",
                      "description": "Percentage change between the latest price and the baseline price from 8h ago."
                    },
                    "history_12h_price": {
                      "type": "number",
                      "description": "Reference price from 12h ago used as the baseline for current price change."
                    },
                    "price_change_12h_percent": {
                      "type": "number",
                      "description": "Percentage change between the latest price and the baseline price from 12h ago."
                    },
                    "history_24h_price": {
                      "type": "number",
                      "description": "Reference price from 24h ago used as the baseline for current price change."
                    },
                    "price_change_24h_percent": {
                      "type": "number",
                      "description": "Percentage change between the latest price and the baseline price from 24h ago."
                    },
                    "unique_wallet_30m": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the latest 30m window."
                    },
                    "unique_wallet_history_30m": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the previous 30m window used for comparison."
                    },
                    "unique_wallet_30m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct trading wallets versus the previous 30m window."
                    },
                    "trade_30m": {
                      "type": "number",
                      "description": "Total trade count during the latest 30m window."
                    },
                    "trade_history_30m": {
                      "type": "number",
                      "description": "Total trade count during the previous 30m window used for comparison."
                    },
                    "trade_30m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total trade count versus the previous 30m window."
                    },
                    "sell_30m": {
                      "type": "number",
                      "description": "Sell-side trade count during the latest 30m window."
                    },
                    "sell_history_30m": {
                      "type": "number",
                      "description": "Sell-side trade count during the previous 30m window used for comparison."
                    },
                    "sell_30m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side trade count versus the previous 30m window."
                    },
                    "buy_30m": {
                      "type": "number",
                      "description": "Buy-side trade count during the latest 30m window."
                    },
                    "buy_history_30m": {
                      "type": "number",
                      "description": "Buy-side trade count during the previous 30m window used for comparison."
                    },
                    "buy_30m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side trade count versus the previous 30m window."
                    },
                    "volume_30m": {
                      "type": "number",
                      "description": "Total traded token volume during the latest 30m window."
                    },
                    "volume_30m_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the latest 30m window."
                    },
                    "volume_history_30m": {
                      "type": "number",
                      "description": "Total traded token volume during the previous 30m window used for comparison."
                    },
                    "volume_history_30m_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the previous 30m window used for comparison."
                    },
                    "volume_30m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total traded token volume versus the previous 30m window."
                    },
                    "volume_buy_30m": {
                      "type": "number",
                      "description": "Buy-side token volume during the latest 30m window."
                    },
                    "volume_buy_30m_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the latest 30m window."
                    },
                    "volume_buy_history_30m": {
                      "type": "number",
                      "description": "Buy-side token volume during the previous 30m window used for comparison."
                    },
                    "volume_buy_history_30m_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the previous 30m window used for comparison."
                    },
                    "volume_buy_30m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side token volume versus the previous 30m window."
                    },
                    "volume_sell_30m": {
                      "type": "number",
                      "description": "Sell-side token volume during the latest 30m window."
                    },
                    "volume_sell_30m_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the latest 30m window."
                    },
                    "volume_sell_history_30m": {
                      "type": "number",
                      "description": "Sell-side token volume during the previous 30m window used for comparison."
                    },
                    "volume_sell_history_30m_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the previous 30m window used for comparison."
                    },
                    "volume_sell_30m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side token volume versus the previous 30m window."
                    },
                    "unique_wallet_1h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the latest 1h window."
                    },
                    "unique_wallet_history_1h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the previous 1h window used for comparison."
                    },
                    "unique_wallet_1h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct trading wallets versus the previous 1h window."
                    },
                    "trade_1h": {
                      "type": "number",
                      "description": "Total trade count during the latest 1h window."
                    },
                    "trade_history_1h": {
                      "type": "number",
                      "description": "Total trade count during the previous 1h window used for comparison."
                    },
                    "trade_1h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total trade count versus the previous 1h window."
                    },
                    "sell_1h": {
                      "type": "number",
                      "description": "Sell-side trade count during the latest 1h window."
                    },
                    "sell_history_1h": {
                      "type": "number",
                      "description": "Sell-side trade count during the previous 1h window used for comparison."
                    },
                    "sell_1h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side trade count versus the previous 1h window."
                    },
                    "buy_1h": {
                      "type": "number",
                      "description": "Buy-side trade count during the latest 1h window."
                    },
                    "buy_history_1h": {
                      "type": "number",
                      "description": "Buy-side trade count during the previous 1h window used for comparison."
                    },
                    "buy_1h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side trade count versus the previous 1h window."
                    },
                    "volume_1h": {
                      "type": "number",
                      "description": "Total traded token volume during the latest 1h window."
                    },
                    "volume_1h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the latest 1h window."
                    },
                    "volume_history_1h": {
                      "type": "number",
                      "description": "Total traded token volume during the previous 1h window used for comparison."
                    },
                    "volume_history_1h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the previous 1h window used for comparison."
                    },
                    "volume_1h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total traded token volume versus the previous 1h window."
                    },
                    "volume_buy_1h": {
                      "type": "number",
                      "description": "Buy-side token volume during the latest 1h window."
                    },
                    "volume_buy_1h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the latest 1h window."
                    },
                    "volume_buy_history_1h": {
                      "type": "number",
                      "description": "Buy-side token volume during the previous 1h window used for comparison."
                    },
                    "volume_buy_history_1h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the previous 1h window used for comparison."
                    },
                    "volume_buy_1h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side token volume versus the previous 1h window."
                    },
                    "volume_sell_1h": {
                      "type": "number",
                      "description": "Sell-side token volume during the latest 1h window."
                    },
                    "volume_sell_1h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the latest 1h window."
                    },
                    "volume_sell_history_1h": {
                      "type": "number",
                      "description": "Sell-side token volume during the previous 1h window used for comparison."
                    },
                    "volume_sell_history_1h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the previous 1h window used for comparison."
                    },
                    "volume_sell_1h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side token volume versus the previous 1h window."
                    },
                    "unique_wallet_2h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the latest 2h window."
                    },
                    "unique_wallet_history_2h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the previous 2h window used for comparison."
                    },
                    "unique_wallet_2h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct trading wallets versus the previous 2h window."
                    },
                    "trade_2h": {
                      "type": "number",
                      "description": "Total trade count during the latest 2h window."
                    },
                    "trade_history_2h": {
                      "type": "number",
                      "description": "Total trade count during the previous 2h window used for comparison."
                    },
                    "trade_2h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total trade count versus the previous 2h window."
                    },
                    "sell_2h": {
                      "type": "number",
                      "description": "Sell-side trade count during the latest 2h window."
                    },
                    "sell_history_2h": {
                      "type": "number",
                      "description": "Sell-side trade count during the previous 2h window used for comparison."
                    },
                    "sell_2h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side trade count versus the previous 2h window."
                    },
                    "buy_2h": {
                      "type": "number",
                      "description": "Buy-side trade count during the latest 2h window."
                    },
                    "buy_history_2h": {
                      "type": "number",
                      "description": "Buy-side trade count during the previous 2h window used for comparison."
                    },
                    "buy_2h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side trade count versus the previous 2h window."
                    },
                    "volume_2h": {
                      "type": "number",
                      "description": "Total traded token volume during the latest 2h window."
                    },
                    "volume_2h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the latest 2h window."
                    },
                    "volume_history_2h": {
                      "type": "number",
                      "description": "Total traded token volume during the previous 2h window used for comparison."
                    },
                    "volume_history_2h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the previous 2h window used for comparison."
                    },
                    "volume_2h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total traded token volume versus the previous 2h window."
                    },
                    "volume_buy_2h": {
                      "type": "number",
                      "description": "Buy-side token volume during the latest 2h window."
                    },
                    "volume_buy_2h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the latest 2h window."
                    },
                    "volume_buy_history_2h": {
                      "type": "number",
                      "description": "Buy-side token volume during the previous 2h window used for comparison."
                    },
                    "volume_buy_history_2h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the previous 2h window used for comparison."
                    },
                    "volume_buy_2h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side token volume versus the previous 2h window."
                    },
                    "volume_sell_2h": {
                      "type": "number",
                      "description": "Sell-side token volume during the latest 2h window."
                    },
                    "volume_sell_2h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the latest 2h window."
                    },
                    "volume_sell_history_2h": {
                      "type": "number",
                      "description": "Sell-side token volume during the previous 2h window used for comparison."
                    },
                    "volume_sell_history_2h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the previous 2h window used for comparison."
                    },
                    "volume_sell_2h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side token volume versus the previous 2h window."
                    },
                    "unique_wallet_4h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the latest 4h window."
                    },
                    "unique_wallet_history_4h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the previous 4h window used for comparison."
                    },
                    "unique_wallet_4h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct trading wallets versus the previous 4h window."
                    },
                    "trade_4h": {
                      "type": "number",
                      "description": "Total trade count during the latest 4h window."
                    },
                    "trade_history_4h": {
                      "type": "number",
                      "description": "Total trade count during the previous 4h window used for comparison."
                    },
                    "trade_4h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total trade count versus the previous 4h window."
                    },
                    "sell_4h": {
                      "type": "number",
                      "description": "Sell-side trade count during the latest 4h window."
                    },
                    "sell_history_4h": {
                      "type": "number",
                      "description": "Sell-side trade count during the previous 4h window used for comparison."
                    },
                    "sell_4h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side trade count versus the previous 4h window."
                    },
                    "buy_4h": {
                      "type": "number",
                      "description": "Buy-side trade count during the latest 4h window."
                    },
                    "buy_history_4h": {
                      "type": "number",
                      "description": "Buy-side trade count during the previous 4h window used for comparison."
                    },
                    "buy_4h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side trade count versus the previous 4h window."
                    },
                    "volume_4h": {
                      "type": "number",
                      "description": "Total traded token volume during the latest 4h window."
                    },
                    "volume_4h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the latest 4h window."
                    },
                    "volume_history_4h": {
                      "type": "number",
                      "description": "Total traded token volume during the previous 4h window used for comparison."
                    },
                    "volume_history_4h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the previous 4h window used for comparison."
                    },
                    "volume_4h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total traded token volume versus the previous 4h window."
                    },
                    "volume_buy_4h": {
                      "type": "number",
                      "description": "Buy-side token volume during the latest 4h window."
                    },
                    "volume_buy_4h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the latest 4h window."
                    },
                    "volume_buy_history_4h": {
                      "type": "number",
                      "description": "Buy-side token volume during the previous 4h window used for comparison."
                    },
                    "volume_buy_history_4h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the previous 4h window used for comparison."
                    },
                    "volume_buy_4h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side token volume versus the previous 4h window."
                    },
                    "volume_sell_4h": {
                      "type": "number",
                      "description": "Sell-side token volume during the latest 4h window."
                    },
                    "volume_sell_4h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the latest 4h window."
                    },
                    "volume_sell_history_4h": {
                      "type": "number",
                      "description": "Sell-side token volume during the previous 4h window used for comparison."
                    },
                    "volume_sell_history_4h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the previous 4h window used for comparison."
                    },
                    "volume_sell_4h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side token volume versus the previous 4h window."
                    },
                    "unique_wallet_6h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the latest 6h window."
                    },
                    "unique_wallet_history_6h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the previous 6h window used for comparison."
                    },
                    "unique_wallet_6h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct trading wallets versus the previous 6h window."
                    },
                    "trade_6h": {
                      "type": "number",
                      "description": "Total trade count during the latest 6h window."
                    },
                    "trade_history_6h": {
                      "type": "number",
                      "description": "Total trade count during the previous 6h window used for comparison."
                    },
                    "trade_6h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total trade count versus the previous 6h window."
                    },
                    "sell_6h": {
                      "type": "number",
                      "description": "Sell-side trade count during the latest 6h window."
                    },
                    "sell_history_6h": {
                      "type": "number",
                      "description": "Sell-side trade count during the previous 6h window used for comparison."
                    },
                    "sell_6h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side trade count versus the previous 6h window."
                    },
                    "buy_6h": {
                      "type": "number",
                      "description": "Buy-side trade count during the latest 6h window."
                    },
                    "buy_history_6h": {
                      "type": "number",
                      "description": "Buy-side trade count during the previous 6h window used for comparison."
                    },
                    "buy_6h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side trade count versus the previous 6h window."
                    },
                    "volume_6h": {
                      "type": "number",
                      "description": "Total traded token volume during the latest 6h window."
                    },
                    "volume_6h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the latest 6h window."
                    },
                    "volume_history_6h": {
                      "type": "number",
                      "description": "Total traded token volume during the previous 6h window used for comparison."
                    },
                    "volume_history_6h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the previous 6h window used for comparison."
                    },
                    "volume_6h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total traded token volume versus the previous 6h window."
                    },
                    "volume_buy_6h": {
                      "type": "number",
                      "description": "Buy-side token volume during the latest 6h window."
                    },
                    "volume_buy_6h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the latest 6h window."
                    },
                    "volume_buy_history_6h": {
                      "type": "number",
                      "description": "Buy-side token volume during the previous 6h window used for comparison."
                    },
                    "volume_buy_history_6h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the previous 6h window used for comparison."
                    },
                    "volume_buy_6h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side token volume versus the previous 6h window."
                    },
                    "volume_sell_6h": {
                      "type": "number",
                      "description": "Sell-side token volume during the latest 6h window."
                    },
                    "volume_sell_6h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the latest 6h window."
                    },
                    "volume_sell_history_6h": {
                      "type": "number",
                      "description": "Sell-side token volume during the previous 6h window used for comparison."
                    },
                    "volume_sell_history_6h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the previous 6h window used for comparison."
                    },
                    "volume_sell_6h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side token volume versus the previous 6h window."
                    },
                    "unique_wallet_8h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the latest 8h window."
                    },
                    "unique_wallet_history_8h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the previous 8h window used for comparison."
                    },
                    "unique_wallet_8h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct trading wallets versus the previous 8h window."
                    },
                    "trade_8h": {
                      "type": "number",
                      "description": "Total trade count during the latest 8h window."
                    },
                    "trade_history_8h": {
                      "type": "number",
                      "description": "Total trade count during the previous 8h window used for comparison."
                    },
                    "trade_8h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total trade count versus the previous 8h window."
                    },
                    "sell_8h": {
                      "type": "number",
                      "description": "Sell-side trade count during the latest 8h window."
                    },
                    "sell_history_8h": {
                      "type": "number",
                      "description": "Sell-side trade count during the previous 8h window used for comparison."
                    },
                    "sell_8h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side trade count versus the previous 8h window."
                    },
                    "buy_8h": {
                      "type": "number",
                      "description": "Buy-side trade count during the latest 8h window."
                    },
                    "buy_history_8h": {
                      "type": "number",
                      "description": "Buy-side trade count during the previous 8h window used for comparison."
                    },
                    "buy_8h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side trade count versus the previous 8h window."
                    },
                    "volume_8h": {
                      "type": "number",
                      "description": "Total traded token volume during the latest 8h window."
                    },
                    "volume_8h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the latest 8h window."
                    },
                    "volume_history_8h": {
                      "type": "number",
                      "description": "Total traded token volume during the previous 8h window used for comparison."
                    },
                    "volume_history_8h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the previous 8h window used for comparison."
                    },
                    "volume_8h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total traded token volume versus the previous 8h window."
                    },
                    "volume_buy_8h": {
                      "type": "number",
                      "description": "Buy-side token volume during the latest 8h window."
                    },
                    "volume_buy_8h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the latest 8h window."
                    },
                    "volume_buy_history_8h": {
                      "type": "number",
                      "description": "Buy-side token volume during the previous 8h window used for comparison."
                    },
                    "volume_buy_history_8h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the previous 8h window used for comparison."
                    },
                    "volume_buy_8h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side token volume versus the previous 8h window."
                    },
                    "volume_sell_8h": {
                      "type": "number",
                      "description": "Sell-side token volume during the latest 8h window."
                    },
                    "volume_sell_8h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the latest 8h window."
                    },
                    "volume_sell_history_8h": {
                      "type": "number",
                      "description": "Sell-side token volume during the previous 8h window used for comparison."
                    },
                    "volume_sell_history_8h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the previous 8h window used for comparison."
                    },
                    "volume_sell_8h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side token volume versus the previous 8h window."
                    },
                    "unique_wallet_12h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the latest 12h window."
                    },
                    "unique_wallet_history_12h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the previous 12h window used for comparison."
                    },
                    "unique_wallet_12h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct trading wallets versus the previous 12h window."
                    },
                    "trade_12h": {
                      "type": "number",
                      "description": "Total trade count during the latest 12h window."
                    },
                    "trade_history_12h": {
                      "type": "number",
                      "description": "Total trade count during the previous 12h window used for comparison."
                    },
                    "trade_12h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total trade count versus the previous 12h window."
                    },
                    "sell_12h": {
                      "type": "number",
                      "description": "Sell-side trade count during the latest 12h window."
                    },
                    "sell_history_12h": {
                      "type": "number",
                      "description": "Sell-side trade count during the previous 12h window used for comparison."
                    },
                    "sell_12h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side trade count versus the previous 12h window."
                    },
                    "buy_12h": {
                      "type": "number",
                      "description": "Buy-side trade count during the latest 12h window."
                    },
                    "buy_history_12h": {
                      "type": "number",
                      "description": "Buy-side trade count during the previous 12h window used for comparison."
                    },
                    "buy_12h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side trade count versus the previous 12h window."
                    },
                    "volume_12h": {
                      "type": "number",
                      "description": "Total traded token volume during the latest 12h window."
                    },
                    "volume_12h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the latest 12h window."
                    },
                    "volume_history_12h": {
                      "type": "number",
                      "description": "Total traded token volume during the previous 12h window used for comparison."
                    },
                    "volume_history_12h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the previous 12h window used for comparison."
                    },
                    "volume_12h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total traded token volume versus the previous 12h window."
                    },
                    "volume_buy_12h": {
                      "type": "number",
                      "description": "Buy-side token volume during the latest 12h window."
                    },
                    "volume_buy_12h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the latest 12h window."
                    },
                    "volume_buy_history_12h": {
                      "type": "number",
                      "description": "Buy-side token volume during the previous 12h window used for comparison."
                    },
                    "volume_buy_history_12h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the previous 12h window used for comparison."
                    },
                    "volume_buy_12h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side token volume versus the previous 12h window."
                    },
                    "volume_sell_12h": {
                      "type": "number",
                      "description": "Sell-side token volume during the latest 12h window."
                    },
                    "volume_sell_12h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the latest 12h window."
                    },
                    "volume_sell_history_12h": {
                      "type": "number",
                      "description": "Sell-side token volume during the previous 12h window used for comparison."
                    },
                    "volume_sell_history_12h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the previous 12h window used for comparison."
                    },
                    "volume_sell_12h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side token volume versus the previous 12h window."
                    },
                    "unique_wallet_24h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the latest 24h window."
                    },
                    "unique_wallet_history_24h": {
                      "type": "number",
                      "description": "Number of distinct wallets that traded the token during the previous 24h window used for comparison."
                    },
                    "unique_wallet_24h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct trading wallets versus the previous 24h window."
                    },
                    "trade_24h": {
                      "type": "number",
                      "description": "Total trade count during the latest 24h window."
                    },
                    "trade_history_24h": {
                      "type": "number",
                      "description": "Total trade count during the previous 24h window used for comparison."
                    },
                    "trade_24h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total trade count versus the previous 24h window."
                    },
                    "sell_24h": {
                      "type": "number",
                      "description": "Sell-side trade count during the latest 24h window."
                    },
                    "sell_history_24h": {
                      "type": "number",
                      "description": "Sell-side trade count during the previous 24h window used for comparison."
                    },
                    "sell_24h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side trade count versus the previous 24h window."
                    },
                    "buy_24h": {
                      "type": "number",
                      "description": "Buy-side trade count during the latest 24h window."
                    },
                    "buy_history_24h": {
                      "type": "number",
                      "description": "Buy-side trade count during the previous 24h window used for comparison."
                    },
                    "buy_24h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side trade count versus the previous 24h window."
                    },
                    "volume_24h": {
                      "type": "number",
                      "description": "Total traded token volume during the latest 24h window."
                    },
                    "volume_24h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the latest 24h window."
                    },
                    "volume_history_24h": {
                      "type": "number",
                      "description": "Total traded token volume during the previous 24h window used for comparison."
                    },
                    "volume_history_24h_usd": {
                      "type": "number",
                      "description": "Total traded USD volume during the previous 24h window used for comparison."
                    },
                    "volume_24h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in total traded token volume versus the previous 24h window."
                    },
                    "volume_buy_24h": {
                      "type": "number",
                      "description": "Buy-side token volume during the latest 24h window."
                    },
                    "volume_buy_24h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the latest 24h window."
                    },
                    "volume_buy_history_24h": {
                      "type": "number",
                      "description": "Buy-side token volume during the previous 24h window used for comparison."
                    },
                    "volume_buy_history_24h_usd": {
                      "type": "number",
                      "description": "Buy-side USD volume during the previous 24h window used for comparison."
                    },
                    "volume_buy_24h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in buy-side token volume versus the previous 24h window."
                    },
                    "volume_sell_24h": {
                      "type": "number",
                      "description": "Sell-side token volume during the latest 24h window."
                    },
                    "volume_sell_24h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the latest 24h window."
                    },
                    "volume_sell_history_24h": {
                      "type": "number",
                      "description": "Sell-side token volume during the previous 24h window used for comparison."
                    },
                    "volume_sell_history_24h_usd": {
                      "type": "number",
                      "description": "Sell-side USD volume during the previous 24h window used for comparison."
                    },
                    "volume_sell_24h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in sell-side token volume versus the previous 24h window."
                    },
                    "unique_buyer_1m": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the latest 1m window. Solana only."
                    },
                    "unique_buyer_history_1m": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the previous 1m window. Solana only."
                    },
                    "unique_buyer_1m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct buyers versus the previous 1m window. Solana only."
                    },
                    "unique_seller_1m": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the latest 1m window. Solana only."
                    },
                    "unique_seller_history_1m": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the previous 1m window. Solana only."
                    },
                    "unique_seller_1m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct sellers versus the previous 1m window. Solana only."
                    },
                    "unique_buyer_5m": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the latest 5m window. Solana only."
                    },
                    "unique_buyer_history_5m": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the previous 5m window. Solana only."
                    },
                    "unique_buyer_5m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct buyers versus the previous 5m window. Solana only."
                    },
                    "unique_seller_5m": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the latest 5m window. Solana only."
                    },
                    "unique_seller_history_5m": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the previous 5m window. Solana only."
                    },
                    "unique_seller_5m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct sellers versus the previous 5m window. Solana only."
                    },
                    "unique_buyer_15m": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the latest 15m window. Solana only."
                    },
                    "unique_buyer_history_15m": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the previous 15m window. Solana only."
                    },
                    "unique_buyer_15m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct buyers versus the previous 15m window. Solana only."
                    },
                    "unique_seller_15m": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the latest 15m window. Solana only."
                    },
                    "unique_seller_history_15m": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the previous 15m window. Solana only."
                    },
                    "unique_seller_15m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct sellers versus the previous 15m window. Solana only."
                    },
                    "unique_buyer_30m": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the latest 30m window. Solana only."
                    },
                    "unique_buyer_history_30m": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the previous 30m window. Solana only."
                    },
                    "unique_buyer_30m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct buyers versus the previous 30m window. Solana only."
                    },
                    "unique_seller_30m": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the latest 30m window. Solana only."
                    },
                    "unique_seller_history_30m": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the previous 30m window. Solana only."
                    },
                    "unique_seller_30m_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct sellers versus the previous 30m window. Solana only."
                    },
                    "unique_buyer_1h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the latest 1h window. Solana only."
                    },
                    "unique_buyer_history_1h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the previous 1h window. Solana only."
                    },
                    "unique_buyer_1h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct buyers versus the previous 1h window. Solana only."
                    },
                    "unique_seller_1h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the latest 1h window. Solana only."
                    },
                    "unique_seller_history_1h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the previous 1h window. Solana only."
                    },
                    "unique_seller_1h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct sellers versus the previous 1h window. Solana only."
                    },
                    "unique_buyer_2h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the latest 2h window. Solana only."
                    },
                    "unique_buyer_history_2h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the previous 2h window. Solana only."
                    },
                    "unique_buyer_2h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct buyers versus the previous 2h window. Solana only."
                    },
                    "unique_seller_2h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the latest 2h window. Solana only."
                    },
                    "unique_seller_history_2h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the previous 2h window. Solana only."
                    },
                    "unique_seller_2h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct sellers versus the previous 2h window. Solana only."
                    },
                    "unique_buyer_4h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the latest 4h window. Solana only."
                    },
                    "unique_buyer_history_4h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the previous 4h window. Solana only."
                    },
                    "unique_buyer_4h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct buyers versus the previous 4h window. Solana only."
                    },
                    "unique_seller_4h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the latest 4h window. Solana only."
                    },
                    "unique_seller_history_4h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the previous 4h window. Solana only."
                    },
                    "unique_seller_4h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct sellers versus the previous 4h window. Solana only."
                    },
                    "unique_buyer_6h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the latest 6h window. Solana only."
                    },
                    "unique_buyer_history_6h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the previous 6h window. Solana only."
                    },
                    "unique_buyer_6h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct buyers versus the previous 6h window. Solana only."
                    },
                    "unique_seller_6h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the latest 6h window. Solana only."
                    },
                    "unique_seller_history_6h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the previous 6h window. Solana only."
                    },
                    "unique_seller_6h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct sellers versus the previous 6h window. Solana only."
                    },
                    "unique_buyer_8h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the latest 8h window. Solana only."
                    },
                    "unique_buyer_history_8h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the previous 8h window. Solana only."
                    },
                    "unique_buyer_8h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct buyers versus the previous 8h window. Solana only."
                    },
                    "unique_seller_8h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the latest 8h window. Solana only."
                    },
                    "unique_seller_history_8h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the previous 8h window. Solana only."
                    },
                    "unique_seller_8h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct sellers versus the previous 8h window. Solana only."
                    },
                    "unique_buyer_24h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the latest 24h window. Solana only."
                    },
                    "unique_buyer_history_24h": {
                      "type": "number",
                      "description": "Number of distinct buyers that traded the token during the previous 24h window. Solana only."
                    },
                    "unique_buyer_24h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct buyers versus the previous 24h window. Solana only."
                    },
                    "unique_seller_24h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the latest 24h window. Solana only."
                    },
                    "unique_seller_history_24h": {
                      "type": "number",
                      "description": "Number of distinct sellers that traded the token during the previous 24h window. Solana only."
                    },
                    "unique_seller_24h_change_percent": {
                      "type": "number",
                      "description": "Percentage change in distinct sellers versus the previous 24h window. Solana only."
                    }
                  },
                  "additionalProperties": true
                },
                "maxProperties": 50
              }
            }
          },
          "examples": {
            "TokenTradeDataMultipleWithMoneyFlow": {
              "value": {
                "data": {
                  "So11111111111111111111111111111111111111112": {
                    "address": "So11111111111111111111111111111111111111112",
                    "holder": 8596195,
                    "market": 235945,
                    "last_trade_unix_time": 1791363534,
                    "last_trade_human_time": "2026-10-07T08:58:54",
                    "price": 118.18646840038393,
                    "history_1m_price": 118.00803409132938,
                    "price_change_1m_percent": 0.15120522126184827,
                    "history_5m_price": 118.3592979876135,
                    "price_change_5m_percent": -0.1460211324062252,
                    "history_30m_price": 118.47128989915075,
                    "price_change_30m_percent": -0.24041394249127604,
                    "history_1h_price": 118.61286150666882,
                    "price_change_1h_percent": -0.35948302812078925,
                    "history_2h_price": 118.78905884330865,
                    "price_change_2h_percent": -0.5072777314614322,
                    "history_4h_price": 118.1259461085469,
                    "price_change_4h_percent": 0.05123539224940234,
                    "history_6h_price": 118.26143195986805,
                    "price_change_6h_percent": -0.06338800253116915,
                    "history_8h_price": 120.56886684844714,
                    "price_change_8h_percent": -1.9759648658370859,
                    "history_12h_price": 120.93206723192017,
                    "price_change_12h_percent": -2.2703645892952515,
                    "history_24h_price": 120.55604937879657,
                    "price_change_24h_percent": -1.9655429906857955,
                    "unique_wallet_1m": 9967,
                    "unique_wallet_history_1m": 11720,
                    "unique_wallet_1m_change_percent": -14.957337883959044,
                    "unique_wallet_5m": 29330,
                    "unique_wallet_history_5m": 27541,
                    "unique_wallet_5m_change_percent": 6.495769942994081,
                    "unique_wallet_30m": 80223,
                    "unique_wallet_history_30m": 94138,
                    "unique_wallet_30m_change_percent": -14.781491002570695,
                    "unique_wallet_1h": 130834,
                    "unique_wallet_history_1h": 135502,
                    "unique_wallet_1h_change_percent": -3.4449676019542146,
                    "unique_wallet_2h": 195874,
                    "unique_wallet_history_2h": 224661,
                    "unique_wallet_2h_change_percent": -12.81352793764828,
                    "unique_wallet_4h": 309702,
                    "unique_wallet_history_4h": 348833,
                    "unique_wallet_4h_change_percent": -11.217688693443568,
                    "unique_wallet_8h": 494404,
                    "unique_wallet_history_8h": 610222,
                    "unique_wallet_8h_change_percent": -18.97965002900584,
                    "unique_wallet_24h": 1159832,
                    "unique_wallet_history_24h": 1131178,
                    "unique_wallet_24h_change_percent": 2.53311149969324,
                    "trade_1m": 21794,
                    "trade_history_1m": 24025,
                    "trade_1m_change_percent": -9.286160249739854,
                    "sell_1m": 13319,
                    "sell_history_1m": 13583,
                    "sell_1m_change_percent": -1.9436059780608113,
                    "buy_1m": 8475,
                    "buy_history_1m": 10442,
                    "buy_1m_change_percent": -18.837387473664048,
                    "volume_1m": 15164.731401587003,
                    "volume_1m_usd": 1793469.8173815552,
                    "volume_history_1m": 14501.377964415999,
                    "volume_history_1m_usd": 1714271.3871911927,
                    "volume_1m_change_percent": 4.574416574747346,
                    "volume_buy_1m": 6928.266499031001,
                    "volume_buy_1m_usd": 819342.8319314565,
                    "volume_buy_history_1m": 7474.442709090001,
                    "volume_buy_history_1m_usd": 883548.3019434653,
                    "volume_buy_1m_change_percent": -7.307249935768059,
                    "volume_sell_1m": 8236.464902556001,
                    "volume_sell_1m_usd": 974126.9854500989,
                    "volume_sell_history_1m": 7026.935255325998,
                    "volume_sell_history_1m_usd": 830723.0852477275,
                    "volume_sell_1m_change_percent": 17.21276208306106,
                    "trade_5m": 120652,
                    "trade_history_5m": 120548,
                    "trade_5m_change_percent": 0.08627268805786907,
                    "sell_5m": 72933,
                    "sell_history_5m": 72439,
                    "sell_5m_change_percent": 0.6819530915666975,
                    "buy_5m": 47719,
                    "buy_history_5m": 48109,
                    "buy_5m_change_percent": -0.8106591282296451,
                    "volume_5m": 86895.463029879,
                    "volume_5m_usd": 10278815.668071283,
                    "volume_history_5m": 88729.111286816,
                    "volume_history_5m_usd": 10501834.95097426,
                    "volume_5m_change_percent": -2.0665689426435794,
                    "volume_buy_5m": 41580.587691841,
                    "volume_buy_5m_usd": 4918546.364985634,
                    "volume_buy_history_5m": 43482.618957541,
                    "volume_buy_history_5m_usd": 5146583.766188996,
                    "volume_buy_5m_change_percent": -4.374233455342832,
                    "volume_sell_5m": 45314.875338038,
                    "volume_sell_5m_usd": 5360269.303085649,
                    "volume_sell_history_5m": 45246.492329274995,
                    "volume_sell_history_5m_usd": 5355251.184785263,
                    "volume_sell_5m_change_percent": 0.1511343868721517,
                    "trade_30m": 721605,
                    "trade_history_30m": 720963,
                    "trade_30m_change_percent": 0.08904756554774655,
                    "sell_30m": 434861,
                    "sell_history_30m": 431383,
                    "sell_30m_change_percent": 0.8062441032678617,
                    "buy_30m": 286744,
                    "buy_history_30m": 289580,
                    "buy_30m_change_percent": -0.9793494025830513,
                    "volume_30m": 548503.19166271,
                    "volume_30m_usd": 64951490.42071681,
                    "volume_history_30m": 625542.3425551557,
                    "volume_history_30m_usd": 74156125.3538195,
                    "volume_30m_change_percent": -12.315577324112628,
                    "volume_buy_30m": 265373.575010133,
                    "volume_buy_30m_usd": 31424656.78110266,
                    "volume_buy_history_30m": 312062.8049077739,
                    "volume_buy_history_30m_usd": 36993686.82591537,
                    "volume_buy_30m_change_percent": -14.961485048318824,
                    "volume_sell_30m": 283129.61665257707,
                    "volume_sell_30m_usd": 33526833.639614142,
                    "volume_sell_history_30m": 313479.5376473819,
                    "volume_sell_history_30m_usd": 37162438.52790414,
                    "volume_sell_30m_change_percent": -9.6816274588691,
                    "trade_1h": 1339691,
                    "trade_history_1h": 1410079,
                    "trade_1h_change_percent": -4.991777056462794,
                    "sell_1h": 806073,
                    "sell_history_1h": 841450,
                    "sell_1h_change_percent": -4.204290213322241,
                    "buy_1h": 533618,
                    "buy_history_1h": 568629,
                    "buy_1h_change_percent": -6.157090123788973,
                    "volume_1h": 1091156.319910218,
                    "volume_1h_usd": 129286328.21605596,
                    "volume_history_1h": 1091408.760934217,
                    "volume_history_1h_usd": 129593698.82003877,
                    "volume_1h_change_percent": -0.023129833022671634,
                    "volume_buy_1h": 533725.9851559299,
                    "volume_buy_1h_usd": 63240028.8549001,
                    "volume_buy_history_1h": 535012.9310921809,
                    "volume_buy_history_1h_usd": 63529413.14572504,
                    "volume_buy_1h_change_percent": -0.24054482825747434,
                    "volume_sell_1h": 557430.334754288,
                    "volume_sell_1h_usd": 66046299.36115586,
                    "volume_sell_history_1h": 556395.829842036,
                    "volume_sell_history_1h_usd": 66064285.67431373,
                    "volume_sell_1h_change_percent": 0.18592966675283273,
                    "trade_2h": 2641481,
                    "trade_history_2h": 2777644,
                    "trade_2h_change_percent": -4.902104085332749,
                    "sell_2h": 1582365,
                    "sell_history_2h": 1663664,
                    "sell_2h_change_percent": -4.886743957914579,
                    "buy_2h": 1059116,
                    "buy_history_2h": 1113980,
                    "buy_2h_change_percent": -4.925043537585953,
                    "volume_2h": 2102453.3540693787,
                    "volume_2h_usd": 249376622.74030975,
                    "volume_history_2h": 1933777.5086757226,
                    "volume_history_2h_usd": 229347086.94523004,
                    "volume_2h_change_percent": 8.722608709477006,
                    "volume_buy_2h": 1028864.6020928129,
                    "volume_buy_2h_usd": 122038999.50457798,
                    "volume_buy_history_2h": 963679.6449557177,
                    "volume_buy_history_2h_usd": 114295243.41345854,
                    "volume_buy_2h_change_percent": 6.764172874076892,
                    "volume_sell_2h": 1073588.751976566,
                    "volume_sell_2h_usd": 127337623.23573177,
                    "volume_sell_history_2h": 970097.8637200049,
                    "volume_sell_history_2h_usd": 115051843.5317715,
                    "volume_sell_2h_change_percent": 10.668087429829773,
                    "trade_4h": 5870121,
                    "trade_history_4h": 6557334,
                    "trade_4h_change_percent": -10.480067051640193,
                    "sell_4h": 3508575,
                    "sell_history_4h": 3937063,
                    "sell_4h_change_percent": -10.883442810033774,
                    "buy_4h": 2361546,
                    "buy_history_4h": 2620271,
                    "buy_4h_change_percent": -9.873978683884225,
                    "volume_4h": 4398360.178021534,
                    "volume_4h_usd": 521449294.4920431,
                    "volume_history_4h": 5189086.7983584255,
                    "volume_history_4h_usd": 616210333.7087593,
                    "volume_4h_change_percent": -15.23826158751167,
                    "volume_buy_4h": 2174386.6271130433,
                    "volume_buy_4h_usd": 257789409.91395617,
                    "volume_buy_history_4h": 2553077.832043976,
                    "volume_buy_history_4h_usd": 303182294.7334247,
                    "volume_buy_4h_change_percent": -14.832732483825422,
                    "volume_sell_4h": 2223973.550908491,
                    "volume_sell_4h_usd": 263659884.5780869,
                    "volume_sell_history_4h": 2636008.96631445,
                    "volume_sell_history_4h_usd": 313028038.9753346,
                    "volume_sell_4h_change_percent": -15.63103239296065,
                    "trade_8h": 11752772,
                    "trade_history_8h": 13824976,
                    "trade_8h_change_percent": -14.988843380270605,
                    "sell_8h": 7045631,
                    "sell_history_8h": 8234544,
                    "sell_8h_change_percent": -14.438115820378153,
                    "buy_8h": 4707141,
                    "buy_history_8h": 5590432,
                    "buy_8h_change_percent": -15.800049083863286,
                    "volume_8h": 9063045.851591378,
                    "volume_8h_usd": 1075708698.3106809,
                    "volume_history_8h": 10092780.712647825,
                    "volume_history_8h_usd": 1218754809.676429,
                    "volume_8h_change_percent": -10.20268735023668,
                    "volume_buy_8h": 4468439.729140434,
                    "volume_buy_8h_usd": 530371573.3556565,
                    "volume_buy_history_8h": 5028407.684294,
                    "volume_buy_history_8h_usd": 607233527.0712087,
                    "volume_buy_8h_change_percent": -11.136089002938245,
                    "volume_sell_8h": 4594606.122450943,
                    "volume_sell_8h_usd": 545337124.9550245,
                    "volume_sell_history_8h": 5064373.028353826,
                    "volume_sell_history_8h_usd": 611521282.6052203,
                    "volume_sell_8h_change_percent": -9.275914378202522,
                    "trade_24h": 37042250,
                    "trade_history_24h": 36116889,
                    "trade_24h_change_percent": 2.5621282054498105,
                    "sell_24h": 22135729,
                    "sell_history_24h": 21606822,
                    "sell_24h_change_percent": 2.447870399450692,
                    "buy_24h": 14906521,
                    "buy_history_24h": 14510067,
                    "buy_24h_change_percent": 2.732268569125146,
                    "volume_24h": 28429905.126891844,
                    "volume_24h_usd": 3412252959.5988812,
                    "volume_history_24h": 27145090.08586103,
                    "volume_history_24h_usd": 3266494871.6436644,
                    "volume_24h_change_percent": 4.733139720542059,
                    "volume_buy_24h": 14081863.143555187,
                    "volume_buy_24h_usd": 1690245626.2221837,
                    "volume_buy_history_24h": 13444074.223458767,
                    "volume_buy_history_24h_usd": 1617862672.1142254,
                    "volume_buy_24h_change_percent": 4.744015166053846,
                    "volume_sell_24h": 14348041.983336657,
                    "volume_sell_24h_usd": 1722007333.3766975,
                    "volume_sell_history_24h": 13701015.862402264,
                    "volume_sell_history_24h_usd": 1648632199.529439,
                    "volume_sell_24h_change_percent": 4.722468227410308,
                    "is_scaled_ui_token": false,
                    "multiplier": null,
                    "money_flow": [
                      {
                        "uniq_trader": 324,
                        "trader_buy": 47,
                        "trader_sell": 297,
                        "frame": "1m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "all",
                        "unix_time": 1791363475,
                        "total_amount_buy": "797399893461",
                        "total_amount_sell": "1538820818469",
                        "total_ui_amount_buy": 797.399893461,
                        "total_ui_amount_sell": 1538.820818469,
                        "total_value_buy": 94267.08200927958,
                        "total_value_sell": 181872.962864929,
                        "total_tx_buy": 380,
                        "total_tx_sell": 387,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 43,
                        "trader_buy": 28,
                        "trader_sell": 22,
                        "frame": "1m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "smart_money",
                        "unix_time": 1791363475,
                        "total_amount_buy": "74459428264",
                        "total_amount_sell": "33660584445",
                        "total_ui_amount_buy": 74.459428264,
                        "total_ui_amount_sell": 33.660584445000005,
                        "total_value_buy": 8802.405925068075,
                        "total_value_sell": 3979.0507317432066,
                        "total_tx_buy": 44,
                        "total_tx_sell": 25,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176082
                      },
                      {
                        "uniq_trader": 7,
                        "trader_buy": 5,
                        "trader_sell": 4,
                        "frame": "1m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "kol",
                        "unix_time": 1791363475,
                        "total_amount_buy": "5748081496",
                        "total_amount_sell": "4672562231",
                        "total_ui_amount_buy": 5.748081496,
                        "total_ui_amount_sell": 4.672562231,
                        "total_value_buy": 679.6275404965346,
                        "total_value_sell": 552.4545425021129,
                        "total_tx_buy": 5,
                        "total_tx_sell": 9,
                        "last_unix_time": 1791363515,
                        "last_block_number": 454176020
                      },
                      {
                        "uniq_trader": 274,
                        "trader_buy": 14,
                        "trader_sell": 271,
                        "frame": "1m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "whales",
                        "unix_time": 1791363475,
                        "total_amount_buy": "717192383701",
                        "total_amount_sell": "1500487671793",
                        "total_ui_amount_buy": 717.192383701,
                        "total_ui_amount_sell": 1500.4876717930001,
                        "total_value_buy": 84785.04854371495,
                        "total_value_sell": 177341.45759068368,
                        "total_tx_buy": 331,
                        "total_tx_sell": 353,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 1178,
                        "trader_buy": 110,
                        "trader_sell": 1140,
                        "frame": "5m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "all",
                        "unix_time": 1791363235,
                        "total_amount_buy": "2137156302560",
                        "total_amount_sell": "3940516086862",
                        "total_ui_amount_buy": 2137.1563025600003,
                        "total_ui_amount_sell": 3940.516086862,
                        "total_value_buy": 252810.92835948843,
                        "total_value_sell": 465921.2121592681,
                        "total_tx_buy": 1872,
                        "total_tx_sell": 1947,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 125,
                        "trader_buy": 84,
                        "trader_sell": 92,
                        "frame": "5m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "smart_money",
                        "unix_time": 1791363235,
                        "total_amount_buy": "265021741217",
                        "total_amount_sell": "202245812272",
                        "total_ui_amount_buy": 265.021741217,
                        "total_ui_amount_sell": 202.245812272,
                        "total_value_buy": 31345.596488698568,
                        "total_value_sell": 23916.820233203835,
                        "total_tx_buy": 167,
                        "total_tx_sell": 160,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176082
                      },
                      {
                        "uniq_trader": 14,
                        "trader_buy": 8,
                        "trader_sell": 11,
                        "frame": "5m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "kol",
                        "unix_time": 1791363235,
                        "total_amount_buy": "15726805235",
                        "total_amount_sell": "19362585641",
                        "total_ui_amount_buy": 15.726805234999999,
                        "total_ui_amount_sell": 19.362585641,
                        "total_value_buy": 1859.8332888196887,
                        "total_value_sell": 2290.05779272422,
                        "total_tx_buy": 17,
                        "total_tx_sell": 24,
                        "last_unix_time": 1791363515,
                        "last_block_number": 454176020
                      },
                      {
                        "uniq_trader": 1041,
                        "trader_buy": 18,
                        "trader_sell": 1039,
                        "frame": "5m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "whales",
                        "unix_time": 1791363235,
                        "total_amount_buy": "1856407756108",
                        "total_amount_sell": "3724917491122",
                        "total_ui_amount_buy": 1856.4077561080003,
                        "total_ui_amount_sell": 3724.9174911220007,
                        "total_value_buy": 219605.49858197023,
                        "total_value_sell": 440425.55873417,
                        "total_tx_buy": 1688,
                        "total_tx_sell": 1766,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 2513,
                        "trader_buy": 434,
                        "trader_sell": 2429,
                        "frame": "30m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "all",
                        "unix_time": 1791361735,
                        "total_amount_buy": "15614213736030",
                        "total_amount_sell": "19916588788324",
                        "total_ui_amount_buy": 15614.21373603,
                        "total_ui_amount_sell": 19916.588788323996,
                        "total_value_buy": 1849656.7713467877,
                        "total_value_sell": 2357851.4901674734,
                        "total_tx_buy": 10491,
                        "total_tx_sell": 11332,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 454,
                        "trader_buy": 373,
                        "trader_sell": 379,
                        "frame": "30m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "smart_money",
                        "unix_time": 1791361735,
                        "total_amount_buy": "2583487859945",
                        "total_amount_sell": "2394361477808",
                        "total_ui_amount_buy": 2583.487859945,
                        "total_ui_amount_sell": 2394.361477808,
                        "total_value_buy": 305960.1210234531,
                        "total_value_sell": 283549.7548302603,
                        "total_tx_buy": 1170,
                        "total_tx_sell": 1075,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176082
                      },
                      {
                        "uniq_trader": 43,
                        "trader_buy": 34,
                        "trader_sell": 35,
                        "frame": "30m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "kol",
                        "unix_time": 1791361735,
                        "total_amount_buy": "168263428082",
                        "total_amount_sell": "174369434881",
                        "total_ui_amount_buy": 168.263428082,
                        "total_ui_amount_sell": 174.369434881,
                        "total_value_buy": 19932.831384194953,
                        "total_value_sell": 20647.64552016554,
                        "total_tx_buy": 112,
                        "total_tx_sell": 215,
                        "last_unix_time": 1791363515,
                        "last_block_number": 454176020
                      },
                      {
                        "uniq_trader": 2022,
                        "trader_buy": 29,
                        "trader_sell": 2021,
                        "frame": "30m",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "whales",
                        "unix_time": 1791361735,
                        "total_amount_buy": "12865236909833",
                        "total_amount_sell": "17367425349844",
                        "total_ui_amount_buy": 12865.236909833,
                        "total_ui_amount_sell": 17367.425349844,
                        "total_value_buy": 1524092.4547549859,
                        "total_value_sell": 2055971.0092558637,
                        "total_tx_buy": 9212,
                        "total_tx_sell": 10067,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 2760,
                        "trader_buy": 1863,
                        "trader_sell": 2638,
                        "frame": "1h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "all",
                        "unix_time": 1791359880,
                        "total_amount_buy": "61628140648839",
                        "total_amount_sell": "47676173769686",
                        "total_ui_amount_buy": 61628.14064883899,
                        "total_ui_amount_sell": 47676.17376968599,
                        "total_value_buy": 7303088.51375476,
                        "total_value_sell": 5648494.500109599,
                        "total_tx_buy": 23761,
                        "total_tx_sell": 33464,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 679,
                        "trader_buy": 583,
                        "trader_sell": 568,
                        "frame": "1h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "smart_money",
                        "unix_time": 1791359880,
                        "total_amount_buy": "9640620203320",
                        "total_amount_sell": "5439333087817",
                        "total_ui_amount_buy": 9640.620203319999,
                        "total_ui_amount_sell": 5439.333087817,
                        "total_value_buy": 1142474.7134637744,
                        "total_value_sell": 644520.7943303648,
                        "total_tx_buy": 2476,
                        "total_tx_sell": 2091,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176082
                      },
                      {
                        "uniq_trader": 57,
                        "trader_buy": 49,
                        "trader_sell": 49,
                        "frame": "1h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "kol",
                        "unix_time": 1791359880,
                        "total_amount_buy": "474072096354",
                        "total_amount_sell": "431729959673",
                        "total_ui_amount_buy": 474.07209635399994,
                        "total_ui_amount_sell": 431.72995967299994,
                        "total_value_buy": 56182.727788384596,
                        "total_value_sell": 51147.102619649355,
                        "total_tx_buy": 408,
                        "total_tx_sell": 582,
                        "last_unix_time": 1791363515,
                        "last_block_number": 454176020
                      },
                      {
                        "uniq_trader": 2035,
                        "trader_buy": 1239,
                        "trader_sell": 2031,
                        "frame": "1h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "whales",
                        "unix_time": 1791359880,
                        "total_amount_buy": "51596125917077",
                        "total_amount_sell": "41892256719177",
                        "total_ui_amount_buy": 51596.125917076984,
                        "total_ui_amount_sell": 41892.256719176985,
                        "total_value_buy": 6114229.084195035,
                        "total_value_sell": 4963147.089942108,
                        "total_tx_buy": 20891,
                        "total_tx_sell": 30826,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 3147,
                        "trader_buy": 2221,
                        "trader_sell": 3001,
                        "frame": "2h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "all",
                        "unix_time": 1791356280,
                        "total_amount_buy": "115636841534660",
                        "total_amount_sell": "79921007225661",
                        "total_ui_amount_buy": 115636.84153466002,
                        "total_ui_amount_sell": 79921.00722566103,
                        "total_value_buy": 13719392.483678162,
                        "total_value_sell": 9478066.700795542,
                        "total_tx_buy": 46405,
                        "total_tx_sell": 60833,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 1032,
                        "trader_buy": 911,
                        "trader_sell": 903,
                        "frame": "2h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "smart_money",
                        "unix_time": 1791356280,
                        "total_amount_buy": "40309395385107",
                        "total_amount_sell": "12918500236385",
                        "total_ui_amount_buy": 40309.39538510698,
                        "total_ui_amount_sell": 12918.500236385,
                        "total_value_buy": 4785864.021341288,
                        "total_value_sell": 1532893.0598418985,
                        "total_tx_buy": 4996,
                        "total_tx_sell": 4451,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176082
                      },
                      {
                        "uniq_trader": 90,
                        "trader_buy": 82,
                        "trader_sell": 77,
                        "frame": "2h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "kol",
                        "unix_time": 1791356280,
                        "total_amount_buy": "941720362953",
                        "total_amount_sell": "785707881853",
                        "total_ui_amount_buy": 941.7203629529996,
                        "total_ui_amount_sell": 785.7078818529999,
                        "total_value_buy": 111760.64715500508,
                        "total_value_sell": 93189.56282804193,
                        "total_tx_buy": 711,
                        "total_tx_sell": 1181,
                        "last_unix_time": 1791363515,
                        "last_block_number": 454176020
                      },
                      {
                        "uniq_trader": 2041,
                        "trader_buy": 1242,
                        "trader_sell": 2036,
                        "frame": "2h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "whales",
                        "unix_time": 1791356280,
                        "total_amount_buy": "74619118034027",
                        "total_amount_sell": "66532354124357",
                        "total_ui_amount_buy": 74619.118034027,
                        "total_ui_amount_sell": 66532.354124357,
                        "total_value_buy": 8849467.423200864,
                        "total_value_sell": 7889417.836106382,
                        "total_tx_buy": 40733,
                        "total_tx_sell": 55273,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 4385,
                        "trader_buy": 3433,
                        "trader_sell": 3645,
                        "frame": "4h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "all",
                        "unix_time": 1791349080,
                        "total_amount_buy": "187225634256140",
                        "total_amount_sell": "138723124197162",
                        "total_ui_amount_buy": 187225.63425613992,
                        "total_ui_amount_sell": 138723.12419716193,
                        "total_value_buy": 22212059.438545678,
                        "total_value_sell": 16453024.50938373,
                        "total_tx_buy": 95769,
                        "total_tx_sell": 114874,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 1667,
                        "trader_buy": 1525,
                        "trader_sell": 1493,
                        "frame": "4h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "smart_money",
                        "unix_time": 1791349080,
                        "total_amount_buy": "59209389537121",
                        "total_amount_sell": "32290265072235",
                        "total_ui_amount_buy": 59209.38953712098,
                        "total_ui_amount_sell": 32290.26507223499,
                        "total_value_buy": 7027275.965685301,
                        "total_value_sell": 3831273.5548785105,
                        "total_tx_buy": 10438,
                        "total_tx_sell": 9791,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176082
                      },
                      {
                        "uniq_trader": 143,
                        "trader_buy": 129,
                        "trader_sell": 132,
                        "frame": "4h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "kol",
                        "unix_time": 1791349080,
                        "total_amount_buy": "2765756612587",
                        "total_amount_sell": "2518652112253",
                        "total_ui_amount_buy": 2765.7566125869985,
                        "total_ui_amount_sell": 2518.6521122529994,
                        "total_value_buy": 328155.66457717586,
                        "total_value_sell": 298606.38650671224,
                        "total_tx_buy": 1590,
                        "total_tx_sell": 2703,
                        "last_unix_time": 1791363515,
                        "last_block_number": 454176020
                      },
                      {
                        "uniq_trader": 2597,
                        "trader_buy": 1798,
                        "trader_sell": 2039,
                        "frame": "4h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "whales",
                        "unix_time": 1791349080,
                        "total_amount_buy": "125761491658235",
                        "total_amount_sell": "107947972010520",
                        "total_ui_amount_buy": 125761.49165823503,
                        "total_ui_amount_sell": 107947.97201052001,
                        "total_value_buy": 14917275.047620863,
                        "total_value_sell": 12802962.122896224,
                        "total_tx_buy": 83851,
                        "total_tx_sell": 102526,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 5708,
                        "trader_buy": 5485,
                        "trader_sell": 4871,
                        "frame": "8h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "all",
                        "unix_time": 1791334680,
                        "total_amount_buy": "535380472671819",
                        "total_amount_sell": "500858754983131",
                        "total_ui_amount_buy": 535380.4726718188,
                        "total_ui_amount_sell": 500858.7549831311,
                        "total_value_buy": 63381678.61055028,
                        "total_value_sell": 59319043.65943589,
                        "total_tx_buy": 217441,
                        "total_tx_sell": 241420,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 2901,
                        "trader_buy": 2701,
                        "trader_sell": 2639,
                        "frame": "8h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "smart_money",
                        "unix_time": 1791334680,
                        "total_amount_buy": "139063367869207",
                        "total_amount_sell": "90688020928656",
                        "total_ui_amount_buy": 139063.367869207,
                        "total_ui_amount_sell": 90688.02092865598,
                        "total_value_buy": 16482279.485410616,
                        "total_value_sell": 10750571.104733264,
                        "total_tx_buy": 25228,
                        "total_tx_sell": 23066,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176082
                      },
                      {
                        "uniq_trader": 230,
                        "trader_buy": 213,
                        "trader_sell": 213,
                        "frame": "8h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "kol",
                        "unix_time": 1791334680,
                        "total_amount_buy": "7404303743225",
                        "total_amount_sell": "7729539739197",
                        "total_ui_amount_buy": 7404.3037432249985,
                        "total_ui_amount_sell": 7729.539739197,
                        "total_value_buy": 878303.8594830611,
                        "total_value_sell": 917152.0680162989,
                        "total_tx_buy": 3870,
                        "total_tx_sell": 6432,
                        "last_unix_time": 1791363515,
                        "last_block_number": 454176020
                      },
                      {
                        "uniq_trader": 2615,
                        "trader_buy": 2604,
                        "trader_sell": 2054,
                        "frame": "8h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "whales",
                        "unix_time": 1791334680,
                        "total_amount_buy": "391005159863585",
                        "total_amount_sell": "408026353315199",
                        "total_ui_amount_buy": 391005.15986358526,
                        "total_ui_amount_sell": 408026.3533151991,
                        "total_value_buy": 46268915.91700481,
                        "total_value_sell": 48314813.20932702,
                        "total_tx_buy": 188601,
                        "total_tx_sell": 212230,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 8163,
                        "trader_buy": 7904,
                        "trader_sell": 7330,
                        "frame": "24h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "all",
                        "unix_time": 1791277080,
                        "total_amount_buy": "1591113722473846",
                        "total_amount_sell": "1470489454700609",
                        "total_ui_amount_buy": 1591113.7224738463,
                        "total_ui_amount_sell": 1470489.454700609,
                        "total_value_buy": 190807514.00358537,
                        "total_value_sell": 176265838.48398975,
                        "total_tx_buy": 669281,
                        "total_tx_sell": 676804,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      },
                      {
                        "uniq_trader": 5198,
                        "trader_buy": 4983,
                        "trader_sell": 4942,
                        "frame": "24h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "smart_money",
                        "unix_time": 1791277080,
                        "total_amount_buy": "394209581962712",
                        "total_amount_sell": "312947057985307",
                        "total_ui_amount_buy": 394209.58196271205,
                        "total_ui_amount_sell": 312947.05798530683,
                        "total_value_buy": 47288771.01489609,
                        "total_value_sell": 37584726.52783263,
                        "total_tx_buy": 105019,
                        "total_tx_sell": 90236,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176082
                      },
                      {
                        "uniq_trader": 370,
                        "trader_buy": 349,
                        "trader_sell": 355,
                        "frame": "24h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "kol",
                        "unix_time": 1791277080,
                        "total_amount_buy": "34745295054510",
                        "total_amount_sell": "40070717579432",
                        "total_ui_amount_buy": 34745.295054509996,
                        "total_ui_amount_sell": 40070.717579431985,
                        "total_value_buy": 4179745.3648039773,
                        "total_value_sell": 4820536.550980989,
                        "total_tx_buy": 16538,
                        "total_tx_sell": 26354,
                        "last_unix_time": 1791363515,
                        "last_block_number": 454176020
                      },
                      {
                        "uniq_trader": 2656,
                        "trader_buy": 2632,
                        "trader_sell": 2091,
                        "frame": "24h",
                        "token_address": "So11111111111111111111111111111111111111112",
                        "tag": "whales",
                        "unix_time": 1791277080,
                        "total_amount_buy": "1173021639902481",
                        "total_amount_sell": "1131897585428693",
                        "total_ui_amount_buy": 1173021.6399024813,
                        "total_ui_amount_sell": 1131897.5854286936,
                        "total_value_buy": 140645089.22925115,
                        "total_value_sell": 135590883.27173558,
                        "total_tx_buy": 548989,
                        "total_tx_sell": 561610,
                        "last_unix_time": 1791363532,
                        "last_block_number": 454176083
                      }
                    ]
                  },
                  "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz": {
                    "address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                    "holder": 6886,
                    "market": 33,
                    "last_trade_unix_time": 1791363532,
                    "last_trade_human_time": "2026-10-07T08:58:52",
                    "price": 0.005189452308573594,
                    "history_1m_price": 0.005042782056738598,
                    "price_change_1m_percent": 2.9085185555263653,
                    "history_5m_price": 0.005091272063796518,
                    "price_change_5m_percent": 1.928403030653676,
                    "history_30m_price": 0.004728622288075628,
                    "price_change_30m_percent": 9.745545159317585,
                    "history_1h_price": 0.005193804533500066,
                    "price_change_1h_percent": -0.08379647132270139,
                    "history_2h_price": 0.004333377202401478,
                    "price_change_2h_percent": 19.755379377029435,
                    "history_4h_price": 0.005966257946803159,
                    "price_change_4h_percent": -13.019980784535019,
                    "history_6h_price": 0.005499388945297464,
                    "price_change_6h_percent": -5.635837723187346,
                    "history_8h_price": 0.003176701711409619,
                    "price_change_8h_percent": 63.35976053196523,
                    "history_12h_price": 0.001271400008721075,
                    "price_change_12h_percent": 308.1683398597552,
                    "history_24h_price": 0.000003846661631341811,
                    "price_change_24h_percent": 134807.94891578195,
                    "unique_wallet_1m": 15,
                    "unique_wallet_history_1m": 18,
                    "unique_wallet_1m_change_percent": -16.666666666666668,
                    "unique_wallet_5m": 67,
                    "unique_wallet_history_5m": 75,
                    "unique_wallet_5m_change_percent": -10.666666666666666,
                    "unique_wallet_30m": 305,
                    "unique_wallet_history_30m": 350,
                    "unique_wallet_30m_change_percent": -12.857142857142858,
                    "unique_wallet_1h": 574,
                    "unique_wallet_history_1h": 1009,
                    "unique_wallet_1h_change_percent": -43.11199207135778,
                    "unique_wallet_2h": 1359,
                    "unique_wallet_history_2h": 1258,
                    "unique_wallet_2h_change_percent": 8.028616852146264,
                    "unique_wallet_4h": 2190,
                    "unique_wallet_history_4h": 3361,
                    "unique_wallet_4h_change_percent": -34.840821184171375,
                    "unique_wallet_8h": 4626,
                    "unique_wallet_history_8h": 7907,
                    "unique_wallet_8h_change_percent": -41.494877956241304,
                    "unique_wallet_24h": 10482,
                    "unique_wallet_history_24h": 0,
                    "unique_wallet_24h_change_percent": null,
                    "trade_1m": 31,
                    "trade_history_1m": 33,
                    "trade_1m_change_percent": -6.0606060606060606,
                    "sell_1m": 16,
                    "sell_history_1m": 24,
                    "sell_1m_change_percent": -33.33333333333333,
                    "buy_1m": 15,
                    "buy_history_1m": 9,
                    "buy_1m_change_percent": 66.66666666666666,
                    "volume_1m": 492171.269446,
                    "volume_1m_usd": 2523.5986258815556,
                    "volume_history_1m": 739576.6849240001,
                    "volume_history_1m_usd": 3757.947808780672,
                    "volume_1m_change_percent": -33.45230055534049,
                    "volume_buy_1m": 325966.02992999996,
                    "volume_buy_1m_usd": 1693.65885329229,
                    "volume_buy_history_1m": 20356.589091,
                    "volume_buy_history_1m_usd": 105.67622268128046,
                    "volume_buy_1m_change_percent": 1501.2801971530444,
                    "volume_sell_1m": 166205.239516,
                    "volume_sell_1m_usd": 829.9397725892655,
                    "volume_sell_history_1m": 719220.095833,
                    "volume_sell_history_1m_usd": 3652.2715860993917,
                    "volume_sell_1m_change_percent": -76.89090718140999,
                    "trade_5m": 155,
                    "trade_history_5m": 215,
                    "trade_5m_change_percent": -27.906976744186046,
                    "sell_5m": 81,
                    "sell_history_5m": 87,
                    "sell_5m_change_percent": -6.896551724137931,
                    "buy_5m": 74,
                    "buy_history_5m": 128,
                    "buy_5m_change_percent": -42.1875,
                    "volume_5m": 2284237.117242,
                    "volume_5m_usd": 11731.58361208328,
                    "volume_history_5m": 2074519.2634900003,
                    "volume_history_5m_usd": 10700.720205419104,
                    "volume_5m_change_percent": 10.109226626278117,
                    "volume_buy_5m": 983750.341525,
                    "volume_buy_5m_usd": 5139.043359782516,
                    "volume_buy_history_5m": 1586500.9664770002,
                    "volume_buy_history_5m_usd": 8239.445704790594,
                    "volume_buy_5m_change_percent": -37.99245242758813,
                    "volume_sell_5m": 1300486.7757170002,
                    "volume_sell_5m_usd": 6592.540252300764,
                    "volume_sell_history_5m": 488018.297013,
                    "volume_sell_history_5m_usd": 2461.2745006285104,
                    "volume_sell_5m_change_percent": 166.48320025639478,
                    "trade_30m": 1033,
                    "trade_history_30m": 1292,
                    "trade_30m_change_percent": -20.046439628482972,
                    "sell_30m": 456,
                    "sell_history_30m": 690,
                    "sell_30m_change_percent": -33.91304347826087,
                    "buy_30m": 577,
                    "buy_history_30m": 602,
                    "buy_30m_change_percent": -4.152823920265781,
                    "volume_30m": 19214166.911028,
                    "volume_30m_usd": 94851.3904834316,
                    "volume_history_30m": 29332806.339334,
                    "volume_history_30m_usd": 146805.3916968249,
                    "volume_30m_change_percent": -34.49598143201644,
                    "volume_buy_30m": 12338704.403281001,
                    "volume_buy_30m_usd": 61532.25789680721,
                    "volume_buy_history_30m": 9371311.470044002,
                    "volume_buy_history_30m_usd": 47478.26022884634,
                    "volume_buy_30m_change_percent": 31.66464952875018,
                    "volume_sell_30m": 6875462.507747,
                    "volume_sell_30m_usd": 33319.132586624386,
                    "volume_sell_history_30m": 19961494.869289998,
                    "volume_sell_history_30m_usd": 99327.13146797856,
                    "volume_sell_30m_change_percent": -65.55637464644676,
                    "trade_1h": 2207,
                    "trade_history_1h": 4861,
                    "trade_1h_change_percent": -54.59781937872865,
                    "sell_1h": 1075,
                    "sell_history_1h": 2511,
                    "sell_1h_change_percent": -57.18837116686579,
                    "buy_1h": 1132,
                    "buy_history_1h": 2350,
                    "buy_1h_change_percent": -51.829787234042556,
                    "volume_1h": 44821280.39726101,
                    "volume_1h_usd": 223883.50316790305,
                    "volume_history_1h": 110958694.48500499,
                    "volume_history_1h_usd": 604520.1088187017,
                    "volume_1h_change_percent": -59.60543641461267,
                    "volume_buy_1h": 20286026.113686003,
                    "volume_buy_1h_usd": 102125.48754805194,
                    "volume_buy_history_1h": 62350501.09096899,
                    "volume_buy_history_1h_usd": 337980.98251316993,
                    "volume_buy_1h_change_percent": -67.4645339512367,
                    "volume_sell_1h": 24535254.283575002,
                    "volume_sell_1h_usd": 121758.01561985111,
                    "volume_sell_history_1h": 48608193.394035995,
                    "volume_sell_history_1h_usd": 266539.12630553177,
                    "volume_sell_1h_change_percent": -49.52444727850065,
                    "trade_2h": 6840,
                    "trade_history_2h": 7248,
                    "trade_2h_change_percent": -5.629139072847682,
                    "sell_2h": 3459,
                    "sell_history_2h": 3728,
                    "sell_2h_change_percent": -7.215665236051502,
                    "buy_2h": 3381,
                    "buy_history_2h": 3520,
                    "buy_2h_change_percent": -3.9488636363636367,
                    "volume_2h": 150790598.86508596,
                    "volume_2h_usd": 802029.1774044768,
                    "volume_history_2h": 214557412.34855902,
                    "volume_history_2h_usd": 1042583.7228673461,
                    "volume_2h_change_percent": -29.720163375143972,
                    "volume_buy_2h": 81571286.257334,
                    "volume_buy_2h_usd": 434373.6493130974,
                    "volume_buy_history_2h": 93490552.18428102,
                    "volume_buy_history_2h_usd": 462254.820650883,
                    "volume_buy_2h_change_percent": -12.74916625099479,
                    "volume_sell_2h": 69219312.60775198,
                    "volume_sell_2h_usd": 367655.5280913794,
                    "volume_sell_history_2h": 121066860.16427799,
                    "volume_sell_history_2h_usd": 580328.9022164631,
                    "volume_sell_2h_change_percent": -42.82554902817588,
                    "trade_4h": 17880,
                    "trade_history_4h": 33622,
                    "trade_4h_change_percent": -46.8205341740527,
                    "sell_4h": 9176,
                    "sell_history_4h": 16683,
                    "sell_4h_change_percent": -44.997902055985136,
                    "buy_4h": 8704,
                    "buy_history_4h": 16939,
                    "buy_4h_change_percent": -48.615620756833344,
                    "volume_4h": 447851810.834203,
                    "volume_4h_usd": 2360732.381617329,
                    "volume_history_4h": 1108392975.7995322,
                    "volume_history_4h_usd": 4599053.796275911,
                    "volume_4h_change_percent": -59.594492151021804,
                    "volume_buy_4h": 214977743.09479204,
                    "volume_buy_4h_usd": 1151191.6337827614,
                    "volume_buy_history_4h": 555453500.5094061,
                    "volume_buy_history_4h_usd": 2351746.209276517,
                    "volume_buy_4h_change_percent": -61.296896518315926,
                    "volume_sell_4h": 232874067.73941094,
                    "volume_sell_4h_usd": 1209540.7478345674,
                    "volume_sell_history_4h": 552939475.2901261,
                    "volume_sell_history_4h_usd": 2247307.586999394,
                    "volume_sell_4h_change_percent": -57.884347537816424,
                    "trade_8h": 47228,
                    "trade_history_8h": 118510,
                    "trade_8h_change_percent": -60.148510674204715,
                    "sell_8h": 23620,
                    "sell_history_8h": 56513,
                    "sell_8h_change_percent": -58.204306973616696,
                    "buy_8h": 23608,
                    "buy_history_8h": 61997,
                    "buy_8h_change_percent": -61.92073810023066,
                    "volume_8h": 1462667517.8685932,
                    "volume_8h_usd": 6386085.066359915,
                    "volume_history_8h": 10925468374.584656,
                    "volume_history_8h_usd": 17568267.190969422,
                    "volume_8h_change_percent": -86.61231292132867,
                    "volume_buy_8h": 724333558.7972062,
                    "volume_buy_8h_usd": 3216329.0515239835,
                    "volume_buy_history_8h": 5871823682.673128,
                    "volume_buy_history_8h_usd": 8712925.72296056,
                    "volume_buy_8h_change_percent": -87.66424882724925,
                    "volume_sell_8h": 738333959.0713869,
                    "volume_sell_8h_usd": 3169756.014835931,
                    "volume_sell_history_8h": 5053644691.911528,
                    "volume_sell_history_8h_usd": 8855341.468008861,
                    "volume_sell_8h_change_percent": -85.39006985882669,
                    "trade_24h": 162210,
                    "trade_history_24h": 0,
                    "trade_24h_change_percent": null,
                    "sell_24h": 78421,
                    "sell_history_24h": 0,
                    "sell_24h_change_percent": null,
                    "buy_24h": 83789,
                    "buy_history_24h": 0,
                    "buy_24h_change_percent": null,
                    "volume_24h": 12244223730.864365,
                    "volume_24h_usd": 23488382.03245901,
                    "volume_history_24h": 0,
                    "volume_history_24h_usd": 0,
                    "volume_24h_change_percent": null,
                    "volume_buy_24h": 6530547676.381648,
                    "volume_buy_24h_usd": 11712434.88095969,
                    "volume_buy_history_24h": 0,
                    "volume_buy_history_24h_usd": 0,
                    "volume_buy_24h_change_percent": null,
                    "volume_sell_24h": 5713676054.482716,
                    "volume_sell_24h_usd": 11775947.15149932,
                    "volume_sell_history_24h": 0,
                    "volume_sell_history_24h_usd": 0,
                    "volume_sell_24h_change_percent": null,
                    "is_scaled_ui_token": false,
                    "multiplier": null,
                    "money_flow": [
                      {
                        "uniq_trader": 1,
                        "trader_buy": 1,
                        "trader_sell": 0,
                        "frame": "1m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "all",
                        "unix_time": 1791363475,
                        "total_amount_buy": "5330371791",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 5330.371791,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 27.534241246418336,
                        "total_value_sell": 0,
                        "total_tx_buy": 1,
                        "total_tx_sell": 0,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 0,
                        "trader_buy": 0,
                        "trader_sell": 0,
                        "frame": "1m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "smart_money",
                        "unix_time": 1791363475,
                        "total_amount_buy": "0",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 0,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 0,
                        "total_value_sell": 0,
                        "total_tx_buy": 0,
                        "total_tx_sell": 0,
                        "last_unix_time": 0,
                        "last_block_number": 0
                      },
                      {
                        "uniq_trader": 0,
                        "trader_buy": 0,
                        "trader_sell": 0,
                        "frame": "1m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "kol",
                        "unix_time": 1791363475,
                        "total_amount_buy": "0",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 0,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 0,
                        "total_value_sell": 0,
                        "total_tx_buy": 0,
                        "total_tx_sell": 0,
                        "last_unix_time": 0,
                        "last_block_number": 0
                      },
                      {
                        "uniq_trader": 1,
                        "trader_buy": 1,
                        "trader_sell": 0,
                        "frame": "1m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "whales",
                        "unix_time": 1791363475,
                        "total_amount_buy": "5330371791",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 5330.371791,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 27.534241246418336,
                        "total_value_sell": 0,
                        "total_tx_buy": 1,
                        "total_tx_sell": 0,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 1,
                        "trader_buy": 1,
                        "trader_sell": 0,
                        "frame": "5m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "all",
                        "unix_time": 1791363235,
                        "total_amount_buy": "23395580387",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 23395.580387,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 122.14598640725836,
                        "total_value_sell": 0,
                        "total_tx_buy": 3,
                        "total_tx_sell": 0,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 0,
                        "trader_buy": 0,
                        "trader_sell": 0,
                        "frame": "5m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "smart_money",
                        "unix_time": 1791363235,
                        "total_amount_buy": "0",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 0,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 0,
                        "total_value_sell": 0,
                        "total_tx_buy": 0,
                        "total_tx_sell": 0,
                        "last_unix_time": 0,
                        "last_block_number": 0
                      },
                      {
                        "uniq_trader": 0,
                        "trader_buy": 0,
                        "trader_sell": 0,
                        "frame": "5m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "kol",
                        "unix_time": 1791363235,
                        "total_amount_buy": "0",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 0,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 0,
                        "total_value_sell": 0,
                        "total_tx_buy": 0,
                        "total_tx_sell": 0,
                        "last_unix_time": 0,
                        "last_block_number": 0
                      },
                      {
                        "uniq_trader": 1,
                        "trader_buy": 1,
                        "trader_sell": 0,
                        "frame": "5m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "whales",
                        "unix_time": 1791363235,
                        "total_amount_buy": "23395580387",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 23395.580387,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 122.14598640725836,
                        "total_value_sell": 0,
                        "total_tx_buy": 3,
                        "total_tx_sell": 0,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 10,
                        "trader_buy": 8,
                        "trader_sell": 3,
                        "frame": "30m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "all",
                        "unix_time": 1791361735,
                        "total_amount_buy": "1138047187363",
                        "total_amount_sell": "623967639034",
                        "total_ui_amount_buy": 1138047.187363,
                        "total_ui_amount_sell": 623967.6390339999,
                        "total_value_buy": 5708.7080311949,
                        "total_value_sell": 2997.455371307031,
                        "total_tx_buy": 23,
                        "total_tx_sell": 8,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 4,
                        "trader_buy": 3,
                        "trader_sell": 1,
                        "frame": "30m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "smart_money",
                        "unix_time": 1791361735,
                        "total_amount_buy": "1015082013288",
                        "total_amount_sell": "588038193289",
                        "total_ui_amount_buy": 1015082.013288,
                        "total_ui_amount_sell": 588038.193289,
                        "total_value_buy": 5081.979538069034,
                        "total_value_sell": 2823.7769625976293,
                        "total_tx_buy": 8,
                        "total_tx_sell": 2,
                        "last_unix_time": 1791362991,
                        "last_block_number": 454174060
                      },
                      {
                        "uniq_trader": 0,
                        "trader_buy": 0,
                        "trader_sell": 0,
                        "frame": "30m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "kol",
                        "unix_time": 1791361735,
                        "total_amount_buy": "0",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 0,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 0,
                        "total_value_sell": 0,
                        "total_tx_buy": 0,
                        "total_tx_sell": 0,
                        "last_unix_time": 0,
                        "last_block_number": 0
                      },
                      {
                        "uniq_trader": 6,
                        "trader_buy": 5,
                        "trader_sell": 2,
                        "frame": "30m",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "whales",
                        "unix_time": 1791361735,
                        "total_amount_buy": "122965174075",
                        "total_amount_sell": "35929445745",
                        "total_ui_amount_buy": 122965.174075,
                        "total_ui_amount_sell": 35929.445745,
                        "total_value_buy": 626.7284931258666,
                        "total_value_sell": 173.67840870940148,
                        "total_tx_buy": 15,
                        "total_tx_sell": 6,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 23,
                        "trader_buy": 19,
                        "trader_sell": 7,
                        "frame": "1h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "all",
                        "unix_time": 1791359880,
                        "total_amount_buy": "2209759189104",
                        "total_amount_sell": "2409117240266",
                        "total_ui_amount_buy": 2209759.189104,
                        "total_ui_amount_sell": 2409117.240266,
                        "total_value_buy": 11120.83843192508,
                        "total_value_sell": 11773.604014982157,
                        "total_tx_buy": 58,
                        "total_tx_sell": 22,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 13,
                        "trader_buy": 10,
                        "trader_sell": 4,
                        "frame": "1h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "smart_money",
                        "unix_time": 1791359880,
                        "total_amount_buy": "1839065313124",
                        "total_amount_sell": "2325932628009",
                        "total_ui_amount_buy": 1839065.3131239996,
                        "total_ui_amount_sell": 2325932.628009,
                        "total_value_buy": 9210.994022235489,
                        "total_value_sell": 11357.926185448596,
                        "total_tx_buy": 29,
                        "total_tx_sell": 8,
                        "last_unix_time": 1791362991,
                        "last_block_number": 454174060
                      },
                      {
                        "uniq_trader": 0,
                        "trader_buy": 0,
                        "trader_sell": 0,
                        "frame": "1h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "kol",
                        "unix_time": 1791359880,
                        "total_amount_buy": "0",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 0,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 0,
                        "total_value_sell": 0,
                        "total_tx_buy": 0,
                        "total_tx_sell": 0,
                        "last_unix_time": 0,
                        "last_block_number": 0
                      },
                      {
                        "uniq_trader": 10,
                        "trader_buy": 9,
                        "trader_sell": 3,
                        "frame": "1h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "whales",
                        "unix_time": 1791359880,
                        "total_amount_buy": "370693875980",
                        "total_amount_sell": "83184612257",
                        "total_ui_amount_buy": 370693.87598,
                        "total_ui_amount_sell": 83184.612257,
                        "total_value_buy": 1909.8444096895932,
                        "total_value_sell": 415.67782953356203,
                        "total_tx_buy": 29,
                        "total_tx_sell": 14,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 43,
                        "trader_buy": 33,
                        "trader_sell": 17,
                        "frame": "2h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "all",
                        "unix_time": 1791356280,
                        "total_amount_buy": "14091214087518",
                        "total_amount_sell": "5107717172463",
                        "total_ui_amount_buy": 14091214.087517994,
                        "total_ui_amount_sell": 5107717.172463,
                        "total_value_buy": 78726.9092666122,
                        "total_value_sell": 27366.306717677326,
                        "total_tx_buy": 201,
                        "total_tx_sell": 87,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 32,
                        "trader_buy": 24,
                        "trader_sell": 13,
                        "frame": "2h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "smart_money",
                        "unix_time": 1791356280,
                        "total_amount_buy": "13506384089861",
                        "total_amount_sell": "4887698603585",
                        "total_ui_amount_buy": 13506384.089860994,
                        "total_ui_amount_sell": 4887698.603584999,
                        "total_value_buy": 75617.26571083823,
                        "total_value_sell": 26147.37372535825,
                        "total_tx_buy": 111,
                        "total_tx_sell": 30,
                        "last_unix_time": 1791362991,
                        "last_block_number": 454174060
                      },
                      {
                        "uniq_trader": 0,
                        "trader_buy": 0,
                        "trader_sell": 0,
                        "frame": "2h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "kol",
                        "unix_time": 1791356280,
                        "total_amount_buy": "0",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 0,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 0,
                        "total_value_sell": 0,
                        "total_tx_buy": 0,
                        "total_tx_sell": 0,
                        "last_unix_time": 0,
                        "last_block_number": 0
                      },
                      {
                        "uniq_trader": 11,
                        "trader_buy": 9,
                        "trader_sell": 4,
                        "frame": "2h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "whales",
                        "unix_time": 1791356280,
                        "total_amount_buy": "584829997657",
                        "total_amount_sell": "220018568878",
                        "total_ui_amount_buy": 584829.997657,
                        "total_ui_amount_sell": 220018.568878,
                        "total_value_buy": 3109.6435557739924,
                        "total_value_sell": 1218.93299231908,
                        "total_tx_buy": 90,
                        "total_tx_sell": 57,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 63,
                        "trader_buy": 47,
                        "trader_sell": 28,
                        "frame": "4h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "all",
                        "unix_time": 1791349080,
                        "total_amount_buy": "39187353667011",
                        "total_amount_sell": "26611975607899",
                        "total_ui_amount_buy": 39187353.66701099,
                        "total_ui_amount_sell": 26611975.607899,
                        "total_value_buy": 203140.3885645847,
                        "total_value_sell": 134225.54639526914,
                        "total_tx_buy": 399,
                        "total_tx_sell": 199,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 50,
                        "trader_buy": 36,
                        "trader_sell": 23,
                        "frame": "4h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "smart_money",
                        "unix_time": 1791349080,
                        "total_amount_buy": "38126643715592",
                        "total_amount_sell": "26191847062285",
                        "total_ui_amount_buy": 38126643.71559199,
                        "total_ui_amount_sell": 26191847.062285,
                        "total_value_buy": 197495.05230148113,
                        "total_value_sell": 131929.03556865602,
                        "total_tx_buy": 235,
                        "total_tx_sell": 98,
                        "last_unix_time": 1791362991,
                        "last_block_number": 454174060
                      },
                      {
                        "uniq_trader": 2,
                        "trader_buy": 2,
                        "trader_sell": 0,
                        "frame": "4h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "kol",
                        "unix_time": 1791349080,
                        "total_amount_buy": "117207166456",
                        "total_amount_sell": "0",
                        "total_ui_amount_buy": 117207.166456,
                        "total_ui_amount_sell": 0,
                        "total_value_buy": 589.0828261700374,
                        "total_value_sell": 0,
                        "total_tx_buy": 2,
                        "total_tx_sell": 0,
                        "last_unix_time": 1791351401,
                        "last_block_number": 454130786
                      },
                      {
                        "uniq_trader": 12,
                        "trader_buy": 10,
                        "trader_sell": 5,
                        "frame": "4h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "whales",
                        "unix_time": 1791349080,
                        "total_amount_buy": "1060359281684",
                        "total_amount_sell": "420128545614",
                        "total_ui_amount_buy": 1060359.281684,
                        "total_ui_amount_sell": 420128.545614,
                        "total_value_buy": 5643.338267098598,
                        "total_value_sell": 2296.510826613121,
                        "total_tx_buy": 163,
                        "total_tx_sell": 101,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 152,
                        "trader_buy": 116,
                        "trader_sell": 96,
                        "frame": "8h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "all",
                        "unix_time": 1791334680,
                        "total_amount_buy": "106578223477240",
                        "total_amount_sell": "102049892873768",
                        "total_ui_amount_buy": 106578223.47724,
                        "total_ui_amount_sell": 102049892.873768,
                        "total_value_buy": 502042.08846772806,
                        "total_value_sell": 447102.4801752262,
                        "total_tx_buy": 1177,
                        "total_tx_sell": 683,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 135,
                        "trader_buy": 103,
                        "trader_sell": 89,
                        "frame": "8h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "smart_money",
                        "unix_time": 1791334680,
                        "total_amount_buy": "97888454694154",
                        "total_amount_sell": "96324343679732",
                        "total_ui_amount_buy": 97888454.69415398,
                        "total_ui_amount_sell": 96324343.67973201,
                        "total_value_buy": 461531.14162499906,
                        "total_value_sell": 417179.58943416324,
                        "total_tx_buy": 604,
                        "total_tx_sell": 376,
                        "last_unix_time": 1791362991,
                        "last_block_number": 454174060
                      },
                      {
                        "uniq_trader": 5,
                        "trader_buy": 3,
                        "trader_sell": 2,
                        "frame": "8h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "kol",
                        "unix_time": 1791334680,
                        "total_amount_buy": "996437358041",
                        "total_amount_sell": "4545704190854",
                        "total_ui_amount_buy": 996437.3580410001,
                        "total_ui_amount_sell": 4545704.190854,
                        "total_value_buy": 2987.7042231591995,
                        "total_value_sell": 24090.039915714013,
                        "total_tx_buy": 3,
                        "total_tx_sell": 10,
                        "last_unix_time": 1791351401,
                        "last_block_number": 454130786
                      },
                      {
                        "uniq_trader": 14,
                        "trader_buy": 12,
                        "trader_sell": 5,
                        "frame": "8h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "whales",
                        "unix_time": 1791334680,
                        "total_amount_buy": "9166094614587",
                        "total_amount_sell": "1179845003182",
                        "total_ui_amount_buy": 9166094.614587002,
                        "total_ui_amount_sell": 1179845.003182,
                        "total_value_buy": 44078.76791378131,
                        "total_value_sell": 5832.85082534896,
                        "total_tx_buy": 585,
                        "total_tx_sell": 297,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 383,
                        "trader_buy": 370,
                        "trader_sell": 295,
                        "frame": "24h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "all",
                        "unix_time": 1791277080,
                        "total_amount_buy": "1177614228771152",
                        "total_amount_sell": "938040914922818",
                        "total_ui_amount_buy": 1177614228.771152,
                        "total_ui_amount_sell": 938040914.9228177,
                        "total_value_buy": 2039591.7705572038,
                        "total_value_sell": 2050836.7431502596,
                        "total_tx_buy": 4614,
                        "total_tx_sell": 3574,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      },
                      {
                        "uniq_trader": 350,
                        "trader_buy": 340,
                        "trader_sell": 276,
                        "frame": "24h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "smart_money",
                        "unix_time": 1791277080,
                        "total_amount_buy": "1050034725716758",
                        "total_amount_sell": "860473160476882",
                        "total_ui_amount_buy": 1050034725.716758,
                        "total_ui_amount_sell": 860473160.4768819,
                        "total_value_buy": 1760666.664041305,
                        "total_value_sell": 1892047.4630304123,
                        "total_tx_buy": 2592,
                        "total_tx_sell": 2351,
                        "last_unix_time": 1791362991,
                        "last_block_number": 454174060
                      },
                      {
                        "uniq_trader": 22,
                        "trader_buy": 22,
                        "trader_sell": 17,
                        "frame": "24h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "kol",
                        "unix_time": 1791277080,
                        "total_amount_buy": "150062701605270",
                        "total_amount_sell": "114312914190091",
                        "total_ui_amount_buy": 150062701.60527003,
                        "total_ui_amount_sell": 114312914.19009101,
                        "total_value_buy": 162273.29006069832,
                        "total_value_sell": 266815.88928619353,
                        "total_tx_buy": 176,
                        "total_tx_sell": 197,
                        "last_unix_time": 1791351401,
                        "last_block_number": 454130786
                      },
                      {
                        "uniq_trader": 17,
                        "trader_buy": 14,
                        "trader_sell": 6,
                        "frame": "24h",
                        "token_address": "39ahtL8ynzE4amH26J29C93PA5172V3ft9UuUcqQS8fz",
                        "tag": "whales",
                        "unix_time": 1791277080,
                        "total_amount_buy": "38010702023208",
                        "total_amount_sell": "7179726472550",
                        "total_ui_amount_buy": 38010702.023208015,
                        "total_ui_amount_sell": 7179726.472550005,
                        "total_value_buy": 154726.15604210846,
                        "total_value_sell": 22276.873049606398,
                        "total_tx_buy": 1890,
                        "total_tx_sell": 1134,
                        "last_unix_time": 1791363476,
                        "last_block_number": 454175877
                      }
                    ]
                  }
                },
                "success": true
              }
            },
            "SolanaScaledUIAmount": {
              "value": {
                "success": true,
                "data": {
                  "So11111111111111111111111111111111111111112": {
                    "address": "So11111111111111111111111111111111111111112",
                    "holder": 3499140,
                    "market": 189737,
                    "last_trade_unix_time": 1755058812,
                    "last_trade_human_time": "2025-08-13T04:20:12",
                    "price": 199.98794169268422,
                    "history_1m_price": 199.7093584833286,
                    "price_change_1m_percent": 0.13949431887983973,
                    "history_5m_price": 199.08815924367772,
                    "price_change_5m_percent": 0.45195176469796405,
                    "history_30m_price": 198.22141301108715,
                    "price_change_30m_percent": 0.8911896322211458,
                    "history_1h_price": 198.54371624183344,
                    "price_change_1h_percent": 0.7274092971502866,
                    "history_2h_price": 194.28095313746698,
                    "price_change_2h_percent": 2.9374925658199516,
                    "history_4h_price": 192.49069567980555,
                    "price_change_4h_percent": 3.8948615081893583,
                    "history_6h_price": 192.60116257977168,
                    "price_change_6h_percent": 3.83527233894711,
                    "history_8h_price": 191.01937366628366,
                    "price_change_8h_percent": 4.6951091160360034,
                    "history_12h_price": 181.53883656902224,
                    "price_change_12h_percent": 10.162621658450208,
                    "history_24h_price": 175.7360146296086,
                    "price_change_24h_percent": 13.80020317075608,
                    "unique_wallet_1m": 9919,
                    "unique_wallet_history_1m": 10205,
                    "unique_wallet_1m_change_percent": -2.8025477707006368,
                    "unique_wallet_5m": 30876,
                    "unique_wallet_history_5m": 30852,
                    "unique_wallet_5m_change_percent": 0.07779074290159471,
                    "unique_wallet_30m": 84877,
                    "unique_wallet_history_30m": 91310,
                    "unique_wallet_30m_change_percent": -7.045230533347936,
                    "unique_wallet_1h": 140850,
                    "unique_wallet_history_1h": 139362,
                    "unique_wallet_1h_change_percent": 1.0677229086838593,
                    "unique_wallet_2h": 232838,
                    "unique_wallet_history_2h": 256234,
                    "unique_wallet_2h_change_percent": -9.130716454490816,
                    "unique_wallet_4h": 397846,
                    "unique_wallet_history_4h": 319789,
                    "unique_wallet_4h_change_percent": 24.408907123134316,
                    "unique_wallet_8h": 616497,
                    "unique_wallet_history_8h": 598174,
                    "unique_wallet_8h_change_percent": 3.0631555366833063,
                    "unique_wallet_24h": 1312571,
                    "unique_wallet_history_24h": 1595218,
                    "unique_wallet_24h_change_percent": -17.718393348119193,
                    "trade_1m": 22382,
                    "trade_history_1m": 24983,
                    "trade_1m_change_percent": -10.411079534083177,
                    "sell_1m": 12625,
                    "sell_history_1m": 14424,
                    "sell_1m_change_percent": -12.472268441486412,
                    "buy_1m": 9757,
                    "buy_history_1m": 10559,
                    "buy_1m_change_percent": -7.595416232597783,
                    "volume_1m": 19402.25827599,
                    "volume_1m_usd": 3877354.094558342,
                    "volume_history_1m": 22411.114589328998,
                    "volume_history_1m_usd": 4475845.358663695,
                    "volume_1m_change_percent": -13.425732581688099,
                    "volume_buy_1m": 10919.262528264999,
                    "volume_buy_1m_usd": 2182246.2382117016,
                    "volume_buy_history_1m": 11059.580722686998,
                    "volume_buy_history_1m_usd": 2208895.1658868995,
                    "volume_buy_1m_change_percent": -1.2687478661298504,
                    "volume_sell_1m": 8482.995747725001,
                    "volume_sell_1m_usd": 1695107.8563466403,
                    "volume_sell_history_1m": 11351.533866642,
                    "volume_sell_history_1m_usd": 2266950.192776796,
                    "volume_sell_1m_change_percent": -25.270048546889168,
                    "trade_5m": 120448,
                    "trade_history_5m": 132553,
                    "trade_5m_change_percent": -9.13219617813252,
                    "sell_5m": 68867,
                    "sell_history_5m": 74871,
                    "sell_5m_change_percent": -8.019126230449707,
                    "buy_5m": 51581,
                    "buy_history_5m": 57682,
                    "buy_5m_change_percent": -10.576956416213031,
                    "volume_5m": 134293.28506683398,
                    "volume_5m_usd": 26766762.067839466,
                    "volume_history_5m": 169555.78181202302,
                    "volume_history_5m_usd": 33700058.87877406,
                    "volume_5m_change_percent": -20.796988677320712,
                    "volume_buy_5m": 71284.36863666699,
                    "volume_buy_5m_usd": 14209360.95633716,
                    "volume_buy_history_5m": 86179.23586617,
                    "volume_buy_history_5m_usd": 17129947.159285817,
                    "volume_buy_5m_change_percent": -17.283591667758163,
                    "volume_sell_5m": 63008.916430166995,
                    "volume_sell_5m_usd": 12557401.111502308,
                    "volume_sell_history_5m": 83376.54594585301,
                    "volume_sell_history_5m_usd": 16570111.71948824,
                    "volume_sell_5m_change_percent": -24.428487993390018,
                    "trade_30m": 701197,
                    "trade_history_30m": 726567,
                    "trade_30m_change_percent": -3.491763319831481,
                    "sell_30m": 405193,
                    "sell_history_30m": 423206,
                    "sell_30m_change_percent": -4.256319617396729,
                    "buy_30m": 296004,
                    "buy_history_30m": 303361,
                    "buy_30m_change_percent": -2.42516341916067,
                    "volume_30m": 949543.568352686,
                    "volume_30m_usd": 188331559.77578738,
                    "volume_history_30m": 1007682.2970747652,
                    "volume_history_30m_usd": 200156959.86425337,
                    "volume_30m_change_percent": -5.769549479121749,
                    "volume_buy_30m": 473130.29251346184,
                    "volume_buy_30m_usd": 93856764.62199154,
                    "volume_buy_history_30m": 479675.0794320691,
                    "volume_buy_history_30m_usd": 95280522.80842383,
                    "volume_buy_30m_change_percent": -1.3644208755552232,
                    "volume_sell_30m": 476413.2758392241,
                    "volume_sell_30m_usd": 94474795.15379584,
                    "volume_sell_history_30m": 528007.2176426961,
                    "volume_sell_history_30m_usd": 104876437.05582954,
                    "volume_sell_30m_change_percent": -9.771446313520995,
                    "trade_1h": 1323781,
                    "trade_history_1h": 1460948,
                    "trade_1h_change_percent": -9.388903643387717,
                    "sell_1h": 766537,
                    "sell_history_1h": 833994,
                    "sell_1h_change_percent": -8.088427494682215,
                    "buy_1h": 557244,
                    "buy_history_1h": 626954,
                    "buy_1h_change_percent": -11.1188380646746,
                    "volume_1h": 1820201.59264859,
                    "volume_1h_usd": 361341012.2305983,
                    "volume_history_1h": 2215504.2512326725,
                    "volume_history_1h_usd": 436450282.08621264,
                    "volume_1h_change_percent": -17.842559244205567,
                    "volume_buy_1h": 887557.0838598588,
                    "volume_buy_1h_usd": 176209011.91770583,
                    "volume_buy_history_1h": 1115539.1923768108,
                    "volume_buy_history_1h_usd": 219688244.87947023,
                    "volume_buy_1h_change_percent": -20.436942966674668,
                    "volume_sell_1h": 932644.5087887311,
                    "volume_sell_1h_usd": 185132000.31289244,
                    "volume_sell_history_1h": 1099965.058855862,
                    "volume_sell_history_1h_usd": 216762037.2067424,
                    "volume_sell_1h_change_percent": -15.211442283554966,
                    "trade_2h": 2680277,
                    "trade_history_2h": 2737323,
                    "trade_2h_change_percent": -2.084006892865767,
                    "sell_2h": 1540883,
                    "sell_history_2h": 1520437,
                    "sell_2h_change_percent": 1.344744964769997,
                    "buy_2h": 1139394,
                    "buy_history_2h": 1216886,
                    "buy_2h_change_percent": -6.368057484431573,
                    "volume_2h": 3831436.2591108195,
                    "volume_2h_usd": 757193487.9218342,
                    "volume_history_2h": 4109861.943241723,
                    "volume_history_2h_usd": 795392999.4275689,
                    "volume_2h_change_percent": -6.774575106804935,
                    "volume_buy_2h": 1923072.2242222985,
                    "volume_buy_2h_usd": 379995670.0617659,
                    "volume_buy_history_2h": 2184514.4664095147,
                    "volume_buy_history_2h_usd": 422774489.6633253,
                    "volume_buy_2h_change_percent": -11.967979439244672,
                    "volume_sell_2h": 1908364.0348885208,
                    "volume_sell_2h_usd": 377197817.8600683,
                    "volume_sell_history_2h": 1925347.4768322085,
                    "volume_sell_history_2h_usd": 372618509.7642436,
                    "volume_sell_2h_change_percent": -0.8820974991813233,
                    "trade_4h": 5678777,
                    "trade_history_4h": 4738200,
                    "trade_4h_change_percent": 19.850934954202017,
                    "sell_4h": 3202740,
                    "sell_history_4h": 2598002,
                    "sell_4h_change_percent": 23.277041357166006,
                    "buy_4h": 2476037,
                    "buy_history_4h": 2140198,
                    "buy_4h_change_percent": 15.691959342079564,
                    "volume_4h": 8309320.811196025,
                    "volume_4h_usd": 1622815342.7326021,
                    "volume_history_4h": 5827559.3867111625,
                    "volume_history_4h_usd": 1117139333.4616933,
                    "volume_4h_change_percent": 42.586634640637584,
                    "volume_buy_4h": 4284655.759920602,
                    "volume_buy_4h_usd": 836546459.2978258,
                    "volume_buy_history_4h": 2923792.0279110167,
                    "volume_buy_history_4h_usd": 560556194.860776,
                    "volume_buy_4h_change_percent": 46.54447782258615,
                    "volume_sell_4h": 4024665.0512754233,
                    "volume_sell_4h_usd": 786268883.4347763,
                    "volume_sell_history_4h": 2903767.358800146,
                    "volume_sell_history_4h_usd": 556583138.6009173,
                    "volume_sell_4h_change_percent": 38.60149777764701,
                    "trade_8h": 9833979,
                    "trade_history_8h": 10453618,
                    "trade_8h_change_percent": -5.9275075863686615,
                    "sell_8h": 5479388,
                    "sell_history_8h": 5773818,
                    "sell_8h_change_percent": -5.099398699439435,
                    "buy_8h": 4354591,
                    "buy_history_8h": 4679800,
                    "buy_8h_change_percent": -6.949207231078251,
                    "volume_8h": 13222473.11080315,
                    "volume_8h_usd": 2564461762.1546955,
                    "volume_history_8h": 14155274.76815367,
                    "volume_history_8h_usd": 2581042172.9211245,
                    "volume_8h_change_percent": -6.589781354503434,
                    "volume_buy_8h": 6715098.255980505,
                    "volume_buy_8h_usd": 1302403501.8965921,
                    "volume_buy_history_8h": 7280589.108363739,
                    "volume_buy_history_8h_usd": 1327749998.8559382,
                    "volume_buy_8h_change_percent": -7.767102963324963,
                    "volume_sell_8h": 6507374.854822645,
                    "volume_sell_8h_usd": 1262058260.2581036,
                    "volume_sell_history_8h": 6874685.65978993,
                    "volume_sell_history_8h_usd": 1253292174.0651865,
                    "volume_sell_8h_change_percent": -5.342946909059243,
                    "trade_24h": 30745188,
                    "trade_history_24h": 33058246,
                    "trade_24h_change_percent": -6.996916896316882,
                    "sell_24h": 17120896,
                    "sell_history_24h": 18482135,
                    "sell_24h_change_percent": -7.365161005479075,
                    "buy_24h": 13624292,
                    "buy_history_24h": 14576111,
                    "buy_24h_change_percent": -6.5299928080953835,
                    "volume_24h": 43277742.1619526,
                    "volume_24h_usd": 7920279131.146593,
                    "volume_history_24h": 49475082.60178679,
                    "volume_history_24h_usd": 8868558906.245562,
                    "volume_24h_change_percent": -12.52618512982609,
                    "volume_buy_24h": 21921600.663383704,
                    "volume_buy_24h_usd": 4013460416.672328,
                    "volume_buy_history_24h": 24403487.274207145,
                    "volume_buy_history_24h_usd": 4374621039.616789,
                    "volume_buy_24h_change_percent": -10.170212900049862,
                    "volume_sell_24h": 21356141.4985689,
                    "volume_sell_24h_usd": 3906818714.4742656,
                    "volume_sell_history_24h": 25071595.327579647,
                    "volume_sell_history_24h_usd": 4493937866.628773,
                    "volume_sell_24h_change_percent": -14.819375394606885,
                    "is_scaled_ui_token": false,
                    "multiplier": null
                  },
                  "mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So": {
                    "address": "mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So",
                    "holder": 154578,
                    "market": 109,
                    "last_trade_unix_time": 1755058809,
                    "last_trade_human_time": "2025-08-13T04:20:09",
                    "price": 262.98670680518865,
                    "history_1m_price": 262.70278280753195,
                    "price_change_1m_percent": 0.10807803199584518,
                    "history_5m_price": 261.91755440219526,
                    "price_change_5m_percent": 0.4082018883513294,
                    "history_30m_price": 260.7109387939594,
                    "price_change_30m_percent": 0.8729085253410946,
                    "history_1h_price": 261.1699519292572,
                    "price_change_1h_percent": 0.695621706291677,
                    "history_2h_price": 255.60795345564043,
                    "price_change_2h_percent": 2.886746382415979,
                    "history_4h_price": 252.63997246560257,
                    "price_change_4h_percent": 4.095446274241028,
                    "history_6h_price": 252.45441235151782,
                    "price_change_6h_percent": 4.171958951149426,
                    "history_8h_price": 251.48576070904278,
                    "price_change_8h_percent": 4.573199716643966,
                    "history_12h_price": 239.02755642073214,
                    "price_change_12h_percent": 10.023593406228036,
                    "history_24h_price": 231.16561917408512,
                    "price_change_24h_percent": 13.765493218582755,
                    "unique_wallet_1m": 28,
                    "unique_wallet_history_1m": 43,
                    "unique_wallet_1m_change_percent": -34.883720930232556,
                    "unique_wallet_5m": 102,
                    "unique_wallet_history_5m": 73,
                    "unique_wallet_5m_change_percent": 39.726027397260275,
                    "unique_wallet_30m": 288,
                    "unique_wallet_history_30m": 301,
                    "unique_wallet_30m_change_percent": -4.318936877076412,
                    "unique_wallet_1h": 482,
                    "unique_wallet_history_1h": 623,
                    "unique_wallet_1h_change_percent": -22.63242375601926,
                    "unique_wallet_2h": 976,
                    "unique_wallet_history_2h": 982,
                    "unique_wallet_2h_change_percent": -0.6109979633401222,
                    "unique_wallet_4h": 1740,
                    "unique_wallet_history_4h": 1491,
                    "unique_wallet_4h_change_percent": 16.70020120724346,
                    "unique_wallet_8h": 2940,
                    "unique_wallet_history_8h": 3087,
                    "unique_wallet_8h_change_percent": -4.761904761904762,
                    "unique_wallet_24h": 6691,
                    "unique_wallet_history_24h": 5459,
                    "unique_wallet_24h_change_percent": 22.56823594064847,
                    "trade_1m": 73,
                    "trade_history_1m": 177,
                    "trade_1m_change_percent": -58.75706214689266,
                    "sell_1m": 36,
                    "sell_history_1m": 89,
                    "sell_1m_change_percent": -59.55056179775281,
                    "buy_1m": 37,
                    "buy_history_1m": 88,
                    "buy_1m_change_percent": -57.95454545454546,
                    "volume_1m": 12.059571704,
                    "volume_1m_usd": 3171.3705478902007,
                    "volume_history_1m": 37.398013155,
                    "volume_history_1m_usd": 9824.980892155985,
                    "volume_1m_change_percent": -67.75344279917267,
                    "volume_buy_1m": 6.029785852,
                    "volume_buy_1m_usd": 1585.7385240127205,
                    "volume_buy_history_1m": 18.503508619999998,
                    "volume_buy_history_1m_usd": 4861.455461890566,
                    "volume_buy_1m_change_percent": -67.41274330273477,
                    "volume_sell_1m": 6.029785852,
                    "volume_sell_1m_usd": 1585.6320238774802,
                    "volume_sell_history_1m": 18.894504535,
                    "volume_sell_history_1m_usd": 4963.525430265419,
                    "volume_sell_1m_change_percent": -68.08709198576506,
                    "trade_5m": 653,
                    "trade_history_5m": 406,
                    "trade_5m_change_percent": 60.83743842364532,
                    "sell_5m": 324,
                    "sell_history_5m": 204,
                    "sell_5m_change_percent": 58.82352941176471,
                    "buy_5m": 329,
                    "buy_history_5m": 202,
                    "buy_5m_change_percent": 62.87128712871287,
                    "volume_5m": 162.28248443299998,
                    "volume_5m_usd": 42558.97155905787,
                    "volume_history_5m": 106.457894647,
                    "volume_history_5m_usd": 27843.252679286117,
                    "volume_5m_change_percent": 52.43818691991493,
                    "volume_buy_5m": 80.69316228699999,
                    "volume_buy_5m_usd": 21163.129320319964,
                    "volume_buy_history_5m": 52.24340721,
                    "volume_buy_history_5m_usd": 13664.499121192126,
                    "volume_buy_5m_change_percent": 54.456163172210516,
                    "volume_sell_5m": 81.58932214599999,
                    "volume_sell_5m_usd": 21395.84223873791,
                    "volume_sell_history_5m": 54.214487437,
                    "volume_sell_history_5m_usd": 14178.753558093993,
                    "volume_sell_5m_change_percent": 50.493578383104584,
                    "trade_30m": 2750,
                    "trade_history_30m": 3048,
                    "trade_30m_change_percent": -9.776902887139109,
                    "sell_30m": 1382,
                    "sell_history_30m": 1557,
                    "sell_30m_change_percent": -11.23956326268465,
                    "buy_30m": 1368,
                    "buy_history_30m": 1491,
                    "buy_30m_change_percent": -8.249496981891348,
                    "volume_30m": 799.0710690200001,
                    "volume_30m_usd": 208527.97926690662,
                    "volume_history_30m": 2481.054935338,
                    "volume_history_30m_usd": 648754.0741432161,
                    "volume_30m_change_percent": -67.79309246084304,
                    "volume_buy_30m": 373.422228748,
                    "volume_buy_30m_usd": 97472.73322911118,
                    "volume_buy_history_30m": 522.7496909670001,
                    "volume_buy_history_30m_usd": 136616.53562110744,
                    "volume_buy_30m_change_percent": -28.565767670329773,
                    "volume_sell_30m": 425.64884027200003,
                    "volume_sell_30m_usd": 111055.24603779544,
                    "volume_sell_history_30m": 1958.305244371,
                    "volume_sell_history_30m_usd": 512137.5385221087,
                    "volume_sell_30m_change_percent": -78.26442831139347,
                    "trade_1h": 5309,
                    "trade_history_1h": 7560,
                    "trade_1h_change_percent": -29.775132275132275,
                    "sell_1h": 2687,
                    "sell_history_1h": 3808,
                    "sell_1h_change_percent": -29.438025210084035,
                    "buy_1h": 2622,
                    "buy_history_1h": 3752,
                    "buy_1h_change_percent": -30.11727078891258,
                    "volume_1h": 3138.6927878439997,
                    "volume_1h_usd": 820410.1239532583,
                    "volume_history_1h": 3282.0023030169996,
                    "volume_history_1h_usd": 851813.8301435173,
                    "volume_1h_change_percent": -4.3665269534168765,
                    "volume_buy_1h": 824.397139262,
                    "volume_buy_1h_usd": 215375.7401405987,
                    "volume_buy_history_1h": 1399.4322926629998,
                    "volume_buy_history_1h_usd": 363318.59453095926,
                    "volume_buy_1h_change_percent": -41.0906019830911,
                    "volume_sell_1h": 2314.2956485819996,
                    "volume_sell_1h_usd": 605034.3838126595,
                    "volume_sell_history_1h": 1882.5700103539998,
                    "volume_sell_history_1h_usd": 488495.235612558,
                    "volume_sell_1h_change_percent": 22.93277996852918,
                    "trade_2h": 12547,
                    "trade_history_2h": 12272,
                    "trade_2h_change_percent": 2.2408735332464147,
                    "sell_2h": 6334,
                    "sell_history_2h": 6048,
                    "sell_2h_change_percent": 4.728835978835979,
                    "buy_2h": 6213,
                    "buy_history_2h": 6224,
                    "buy_2h_change_percent": -0.17673521850899743,
                    "volume_2h": 6316.872997122,
                    "volume_2h_usd": 1645085.3454827392,
                    "volume_history_2h": 7986.443651562,
                    "volume_history_2h_usd": 2035706.3497173262,
                    "volume_2h_change_percent": -20.90505771130637,
                    "volume_buy_2h": 2172.1645888589997,
                    "volume_buy_2h_usd": 565188.3951737988,
                    "volume_buy_history_2h": 4509.220244333001,
                    "volume_buy_history_2h_usd": 1149040.4230995753,
                    "volume_buy_2h_change_percent": -51.8283767223638,
                    "volume_sell_2h": 4144.708408263,
                    "volume_sell_2h_usd": 1079896.9503089404,
                    "volume_sell_history_2h": 3477.223407229,
                    "volume_sell_history_2h_usd": 886665.9266177509,
                    "volume_sell_2h_change_percent": 19.195919354687625,
                    "trade_4h": 25318,
                    "trade_history_4h": 16850,
                    "trade_4h_change_percent": 50.255192878338285,
                    "sell_4h": 12628,
                    "sell_history_4h": 8470,
                    "sell_4h_change_percent": 49.09090909090909,
                    "buy_4h": 12690,
                    "buy_history_4h": 8380,
                    "buy_4h_change_percent": 51.43198090692124,
                    "volume_4h": 14337.506949092993,
                    "volume_4h_usd": 3688905.157495865,
                    "volume_history_4h": 9402.798090806,
                    "volume_history_4h_usd": 2372860.9187707277,
                    "volume_4h_change_percent": 52.48128068507737,
                    "volume_buy_4h": 6744.683454876996,
                    "volume_buy_4h_usd": 1730053.0971775858,
                    "volume_buy_history_4h": 4024.800055123,
                    "volume_buy_history_4h_usd": 1016578.6286089938,
                    "volume_buy_4h_change_percent": 67.57809984354301,
                    "volume_sell_4h": 7592.823494215997,
                    "volume_sell_4h_usd": 1958852.0603182793,
                    "volume_sell_history_4h": 5377.998035683,
                    "volume_sell_history_4h_usd": 1356282.290161734,
                    "volume_sell_4h_change_percent": 41.18308418555821,
                    "trade_8h": 40860,
                    "trade_history_8h": 39077,
                    "trade_8h_change_percent": 4.562786293727768,
                    "sell_8h": 20461,
                    "sell_history_8h": 19558,
                    "sell_8h_change_percent": 4.617036506800287,
                    "buy_8h": 20399,
                    "buy_history_8h": 19519,
                    "buy_8h_change_percent": 4.508427685844562,
                    "volume_8h": 22711.31062530999,
                    "volume_8h_usd": 5801740.492862853,
                    "volume_history_8h": 31386.551458990005,
                    "volume_history_8h_usd": 7548528.231382184,
                    "volume_8h_change_percent": -27.639993661027635,
                    "volume_buy_8h": 9883.368016022996,
                    "volume_buy_8h_usd": 2522686.871093817,
                    "volume_buy_history_8h": 12230.382385765002,
                    "volume_buy_history_8h_usd": 2929602.9775913735,
                    "volume_buy_8h_change_percent": -19.190032622967756,
                    "volume_sell_8h": 12827.942609286996,
                    "volume_sell_8h_usd": 3279053.621769036,
                    "volume_sell_history_8h": 19156.169073225003,
                    "volume_sell_history_8h_usd": 4618925.253790811,
                    "volume_sell_8h_change_percent": -33.03492697181874,
                    "trade_24h": 93721,
                    "trade_history_24h": 65222,
                    "trade_24h_change_percent": 43.6953788598939,
                    "sell_24h": 46575,
                    "sell_history_24h": 32556,
                    "sell_24h_change_percent": 43.06118687799484,
                    "buy_24h": 47146,
                    "buy_history_24h": 32666,
                    "buy_24h_change_percent": 44.32743525378069,
                    "volume_24h": 78243.334932192,
                    "volume_24h_usd": 18897097.90192979,
                    "volume_history_24h": 50370.62079124302,
                    "volume_history_24h_usd": 11776721.001745548,
                    "volume_24h_change_percent": 55.33526032260987,
                    "volume_buy_24h": 42989.095074099,
                    "volume_buy_24h_usd": 10271722.313242288,
                    "volume_buy_history_24h": 29127.373655922,
                    "volume_buy_history_24h_usd": 6775170.992515063,
                    "volume_buy_24h_change_percent": 47.590014746690755,
                    "volume_sell_24h": 35254.23985809299,
                    "volume_sell_24h_usd": 8625375.5886875,
                    "volume_sell_history_24h": 21243.247135321017,
                    "volume_sell_history_24h_usd": 5001550.009230484,
                    "volume_sell_24h_change_percent": 65.95504271790907,
                    "is_scaled_ui_token": false,
                    "multiplier": null
                  },
                  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v": {
                    "address": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
                    "holder": 5154436,
                    "market": 13924,
                    "last_trade_unix_time": 1755058812,
                    "last_trade_human_time": "2025-08-13T04:20:12",
                    "price": 0.99982817,
                    "history_1m_price": 0.99983,
                    "price_change_1m_percent": -0.00018303111528764472,
                    "history_5m_price": 0.99985096,
                    "price_change_5m_percent": -0.002279339712784718,
                    "history_30m_price": 0.99981573,
                    "price_change_30m_percent": 0.0012442292741285887,
                    "history_1h_price": 0.9998087,
                    "price_change_1h_percent": 0.0019473725323675833,
                    "history_2h_price": 0.99977426,
                    "price_change_2h_percent": 0.005392217239118594,
                    "history_4h_price": 0.99982515,
                    "price_change_4h_percent": 0.0003020528139309876,
                    "history_6h_price": 0.99979,
                    "price_change_6h_percent": 0.0038178017383710128,
                    "history_8h_price": 0.99989717,
                    "price_change_8h_percent": -0.006900709599966739,
                    "history_12h_price": 0.99987,
                    "price_change_12h_percent": -0.0041835438607039374,
                    "history_24h_price": 0.99985,
                    "price_change_24h_percent": -0.0021833274991249147,
                    "unique_wallet_1m": 788,
                    "unique_wallet_history_1m": 867,
                    "unique_wallet_1m_change_percent": -9.111880046136102,
                    "unique_wallet_5m": 2834,
                    "unique_wallet_history_5m": 2470,
                    "unique_wallet_5m_change_percent": 14.736842105263158,
                    "unique_wallet_30m": 11107,
                    "unique_wallet_history_30m": 11401,
                    "unique_wallet_30m_change_percent": -2.5787211648101045,
                    "unique_wallet_1h": 18673,
                    "unique_wallet_history_1h": 20161,
                    "unique_wallet_1h_change_percent": -7.380586280442438,
                    "unique_wallet_2h": 32553,
                    "unique_wallet_history_2h": 28401,
                    "unique_wallet_2h_change_percent": 14.619203549170804,
                    "unique_wallet_4h": 50145,
                    "unique_wallet_history_4h": 45190,
                    "unique_wallet_4h_change_percent": 10.964815224607214,
                    "unique_wallet_8h": 79361,
                    "unique_wallet_history_8h": 84308,
                    "unique_wallet_8h_change_percent": -5.867770555581914,
                    "unique_wallet_24h": 174611,
                    "unique_wallet_history_24h": 189227,
                    "unique_wallet_24h_change_percent": -7.724056292178178,
                    "trade_1m": 3336,
                    "trade_history_1m": 4958,
                    "trade_1m_change_percent": -32.7148043565954,
                    "sell_1m": 1990,
                    "sell_history_1m": 2938,
                    "sell_1m_change_percent": -32.26684819605173,
                    "buy_1m": 1346,
                    "buy_history_1m": 2020,
                    "buy_1m_change_percent": -33.366336633663366,
                    "volume_1m": 1308404.009448,
                    "volume_1m_usd": 1308333.7870999281,
                    "volume_history_1m": 2041033.7818900002,
                    "volume_history_1m_usd": 2041005.2145372764,
                    "volume_1m_change_percent": -35.89503412156089,
                    "volume_buy_1m": 413612.422125,
                    "volume_buy_1m_usd": 413584.4634477553,
                    "volume_buy_history_1m": 442307.3128550001,
                    "volume_buy_history_1m_usd": 442295.99373712466,
                    "volume_buy_1m_change_percent": -6.487546078490237,
                    "volume_sell_1m": 894791.587323,
                    "volume_sell_1m_usd": 894749.3236521728,
                    "volume_sell_history_1m": 1598726.469035,
                    "volume_sell_history_1m_usd": 1598709.2208001518,
                    "volume_sell_1m_change_percent": -44.03097686478532,
                    "trade_5m": 19059,
                    "trade_history_5m": 14490,
                    "trade_5m_change_percent": 31.53209109730849,
                    "sell_5m": 11062,
                    "sell_history_5m": 7934,
                    "sell_5m_change_percent": 39.425258381648604,
                    "buy_5m": 7997,
                    "buy_history_5m": 6556,
                    "buy_5m_change_percent": 21.97986577181208,
                    "volume_5m": 8100982.060734,
                    "volume_5m_usd": 8100710.993758566,
                    "volume_history_5m": 5912049.999242,
                    "volume_history_5m_usd": 5911844.975958601,
                    "volume_5m_change_percent": 37.02492471769773,
                    "volume_buy_5m": 2254139.6831360003,
                    "volume_buy_5m_usd": 2254073.993651012,
                    "volume_buy_history_5m": 2948171.02885,
                    "volume_buy_history_5m_usd": 2948025.698099201,
                    "volume_buy_5m_change_percent": -23.541081535718163,
                    "volume_sell_5m": 5846842.377598,
                    "volume_sell_5m_usd": 5846637.000107554,
                    "volume_sell_history_5m": 2963878.970392,
                    "volume_sell_history_5m_usd": 2963819.2778594,
                    "volume_sell_5m_change_percent": 97.26994374620843,
                    "trade_30m": 92499,
                    "trade_history_30m": 107437,
                    "trade_30m_change_percent": -13.903962322105048,
                    "sell_30m": 49070,
                    "sell_history_30m": 53177,
                    "sell_30m_change_percent": -7.723263817063768,
                    "buy_30m": 43429,
                    "buy_history_30m": 54260,
                    "buy_30m_change_percent": -19.961297456690012,
                    "volume_30m": 46140187.79487201,
                    "volume_30m_usd": 46138347.92390235,
                    "volume_history_30m": 57457497.16842799,
                    "volume_history_30m_usd": 57455175.09102805,
                    "volume_30m_change_percent": -19.696836672820947,
                    "volume_buy_30m": 20421163.090902995,
                    "volume_buy_30m_usd": 20420285.68942718,
                    "volume_buy_history_30m": 27067094.84286599,
                    "volume_buy_history_30m_usd": 27066254.220179565,
                    "volume_buy_30m_change_percent": -24.553546623843328,
                    "volume_sell_30m": 25719024.703969013,
                    "volume_sell_30m_usd": 25718062.234475173,
                    "volume_sell_history_30m": 30390402.325561997,
                    "volume_sell_history_30m_usd": 30388920.87084848,
                    "volume_sell_30m_change_percent": -15.371226650934434,
                    "trade_1h": 183426,
                    "trade_history_1h": 243809,
                    "trade_1h_change_percent": -24.76651805306613,
                    "sell_1h": 94226,
                    "sell_history_1h": 125768,
                    "sell_1h_change_percent": -25.07951148145792,
                    "buy_1h": 89200,
                    "buy_history_1h": 118041,
                    "buy_1h_change_percent": -24.433035979024236,
                    "volume_1h": 92749755.27730599,
                    "volume_1h_usd": 92746037.12634899,
                    "volume_history_1h": 147967895.39918795,
                    "volume_history_1h_usd": 147961003.80891407,
                    "volume_1h_change_percent": -37.31764919201858,
                    "volume_buy_1h": 42212679.94161198,
                    "volume_buy_1h_usd": 42211074.238075525,
                    "volume_buy_history_1h": 67930255.24647099,
                    "volume_buy_history_1h_usd": 67926771.65416785,
                    "volume_buy_1h_change_percent": -37.858793863718105,
                    "volume_sell_1h": 50537075.33569401,
                    "volume_sell_1h_usd": 50534962.88827346,
                    "volume_sell_history_1h": 80037640.15271696,
                    "volume_sell_history_1h_usd": 80034232.15474622,
                    "volume_sell_1h_change_percent": -36.858364090612845,
                    "trade_2h": 412431,
                    "trade_history_2h": 386632,
                    "trade_2h_change_percent": 6.672753419272073,
                    "sell_2h": 212386,
                    "sell_history_2h": 198632,
                    "sell_2h_change_percent": 6.9243626404607515,
                    "buy_2h": 200045,
                    "buy_history_2h": 188000,
                    "buy_2h_change_percent": 6.406914893617022,
                    "volume_2h": 233556433.41227996,
                    "volume_2h_usd": 233546096.14317834,
                    "volume_history_2h": 200676703.92325795,
                    "volume_history_2h_usd": 200670380.0438611,
                    "volume_2h_change_percent": 16.38442771194596,
                    "volume_buy_2h": 107292908.10336798,
                    "volume_buy_2h_usd": 107287917.68279324,
                    "volume_buy_history_2h": 95716891.60262197,
                    "volume_buy_history_2h_usd": 95714426.14595845,
                    "volume_buy_2h_change_percent": 12.094016329745616,
                    "volume_sell_2h": 126263525.30891198,
                    "volume_sell_2h_usd": 126258178.46038508,
                    "volume_sell_history_2h": 104959812.32063597,
                    "volume_sell_history_2h_usd": 104955953.89790262,
                    "volume_sell_2h_change_percent": 20.297018942065616,
                    "trade_4h": 830719,
                    "trade_history_4h": 739363,
                    "trade_4h_change_percent": 12.356041619610394,
                    "sell_4h": 427554,
                    "sell_history_4h": 390782,
                    "sell_4h_change_percent": 9.409849993090777,
                    "buy_4h": 403165,
                    "buy_history_4h": 348581,
                    "buy_4h_change_percent": 15.658914283911058,
                    "volume_4h": 444764661.72954196,
                    "volume_4h_usd": 444747744.9248905,
                    "volume_history_4h": 403490702.36459595,
                    "volume_history_4h_usd": 403476786.22676635,
                    "volume_4h_change_percent": 10.229221918390248,
                    "volume_buy_4h": 209077860.69843987,
                    "volume_buy_4h_usd": 209070141.66263077,
                    "volume_buy_history_4h": 206645655.16793695,
                    "volume_buy_history_4h_usd": 206636627.6737574,
                    "volume_buy_4h_change_percent": 1.1769933069854814,
                    "volume_sell_4h": 235686801.0311021,
                    "volume_sell_4h_usd": 235677603.26225972,
                    "volume_sell_history_4h": 196845047.196659,
                    "volume_sell_history_4h_usd": 196840158.5530089,
                    "volume_sell_4h_change_percent": 19.732146877761192,
                    "trade_8h": 1502472,
                    "trade_history_8h": 1579030,
                    "trade_8h_change_percent": -4.848419599374299,
                    "sell_8h": 782357,
                    "sell_history_8h": 845060,
                    "sell_8h_change_percent": -7.419946512673656,
                    "buy_8h": 720115,
                    "buy_history_8h": 733970,
                    "buy_8h_change_percent": -1.8876793329427635,
                    "volume_8h": 821709120.2497389,
                    "volume_8h_usd": 821679006.179775,
                    "volume_history_8h": 946874319.4912045,
                    "volume_history_8h_usd": 946849383.5006773,
                    "volume_8h_change_percent": -13.218776416781703,
                    "volume_buy_8h": 401974198.85122186,
                    "volume_buy_8h_usd": 401957962.7464045,
                    "volume_buy_history_8h": 435401537.64981294,
                    "volume_buy_history_8h_usd": 435390296.48382026,
                    "volume_buy_8h_change_percent": -7.677358922300407,
                    "volume_sell_8h": 419734921.39851713,
                    "volume_sell_8h_usd": 419721043.4333705,
                    "volume_sell_history_8h": 511472781.84139156,
                    "volume_sell_history_8h_usd": 511459087.01685715,
                    "volume_sell_8h_change_percent": -17.936019999461568,
                    "trade_24h": 3866559,
                    "trade_history_24h": 3269920,
                    "trade_24h_change_percent": 18.246287370944856,
                    "sell_24h": 2033949,
                    "sell_history_24h": 1655266,
                    "sell_24h_change_percent": 22.877471052990877,
                    "buy_24h": 1832610,
                    "buy_history_24h": 1614654,
                    "buy_24h_change_percent": 13.498619518485075,
                    "volume_24h": 2045204750.9809194,
                    "volume_24h_usd": 2045144320.587021,
                    "volume_history_24h": 1543163627.203192,
                    "volume_history_24h_usd": 1543123874.7516944,
                    "volume_24h_change_percent": 32.53323982808094,
                    "volume_buy_24h": 973697087.8169838,
                    "volume_buy_24h_usd": 973667513.1963601,
                    "volume_buy_history_24h": 807894931.7944231,
                    "volume_buy_history_24h_usd": 807872635.6768489,
                    "volume_buy_24h_change_percent": 20.522737486952167,
                    "volume_sell_24h": 1071507663.1639357,
                    "volume_sell_24h_usd": 1071476807.390661,
                    "volume_sell_history_24h": 735268695.4087689,
                    "volume_sell_history_24h_usd": 735251239.0748456,
                    "volume_sell_24h_change_percent": 45.73008069767426,
                    "is_scaled_ui_token": false,
                    "multiplier": null
                  }
                }
              }
            },
            "TokenTradeDataMultiple": {
              "value": {
                "data": {
                  "So11111111111111111111111111111111111111112": {
                    "address": "So11111111111111111111111111111111111111112",
                    "holder": 1760230,
                    "market": 196569,
                    "last_trade_unix_time": 1746802179,
                    "last_trade_human_time": "2025-05-09T14:49:39",
                    "price": 168.6163239777922,
                    "history_1m_price": 167.8048566230487,
                    "price_change_1m_percent": 0.4835779911700451,
                    "history_5m_price": 169.09729500392336,
                    "price_change_5m_percent": -0.28443448851148007,
                    "history_30m_price": 171.0111537830427,
                    "price_change_30m_percent": -1.4003939230120266,
                    "history_1h_price": 173.19810480366027,
                    "price_change_1h_percent": -2.6453989384364425,
                    "history_2h_price": 172.2847660639025,
                    "price_change_2h_percent": -2.1292898785662997,
                    "history_4h_price": 170.20060302676234,
                    "price_change_4h_percent": -0.9308304558245422,
                    "history_6h_price": 166.77262847108634,
                    "price_change_6h_percent": 1.105514450187799,
                    "history_8h_price": 163.78096525226772,
                    "price_change_8h_percent": 2.9523325363705752,
                    "history_12h_price": 162.85944689196924,
                    "price_change_12h_percent": 3.5348745164544955,
                    "history_24h_price": 157.54129242137248,
                    "price_change_24h_percent": 7.029923003803708,
                    "unique_wallet_1m": 7701,
                    "unique_wallet_history_1m": 8889,
                    "unique_wallet_1m_change_percent": -13.364832939588256,
                    "unique_wallet_5m": 26522,
                    "unique_wallet_history_5m": 27287,
                    "unique_wallet_5m_change_percent": -2.8035328178253383,
                    "unique_wallet_30m": 98738,
                    "unique_wallet_history_30m": 98887,
                    "unique_wallet_30m_change_percent": -0.15067703540404703,
                    "unique_wallet_1h": 166368,
                    "unique_wallet_history_1h": 145186,
                    "unique_wallet_1h_change_percent": 14.5895609769537,
                    "unique_wallet_2h": 266222,
                    "unique_wallet_history_2h": 181521,
                    "unique_wallet_2h_change_percent": 46.661818742735,
                    "unique_wallet_4h": 383247,
                    "unique_wallet_history_4h": 275988,
                    "unique_wallet_4h_change_percent": 38.86364624548894,
                    "unique_wallet_8h": 566554,
                    "unique_wallet_history_8h": 593685,
                    "unique_wallet_8h_change_percent": -4.569931866225355,
                    "unique_wallet_24h": 1666417,
                    "unique_wallet_history_24h": 1404422,
                    "unique_wallet_24h_change_percent": 18.65500540435852,
                    "trade_1m": 21329,
                    "trade_history_1m": 24598,
                    "trade_1m_change_percent": -13.289698349459306,
                    "sell_1m": 11442,
                    "sell_history_1m": 13713,
                    "sell_1m_change_percent": -16.560927586961277,
                    "buy_1m": 9887,
                    "buy_history_1m": 10885,
                    "buy_1m_change_percent": -9.168580615525954,
                    "volume_1m": 32886.042657262,
                    "volume_1m_usd": 5569412.577064864,
                    "volume_history_1m": 36817.037119158005,
                    "volume_history_1m_usd": 6259558.328708703,
                    "volume_1m_change_percent": -10.677107039258427,
                    "volume_buy_1m": 21175.290352262997,
                    "volume_buy_1m_usd": 3572722.6990984404,
                    "volume_buy_history_1m": 16240.604788685003,
                    "volume_buy_history_1m_usd": 2777543.101086156,
                    "volume_buy_1m_change_percent": 30.384863296569105,
                    "volume_sell_1m": 11710.752304999001,
                    "volume_sell_1m_usd": 1996689.877966424,
                    "volume_sell_history_1m": 20576.432330473006,
                    "volume_sell_history_1m_usd": 3482015.227622547,
                    "volume_sell_1m_change_percent": -43.08657537460578,
                    "trade_5m": 113382,
                    "trade_history_5m": 126445,
                    "trade_5m_change_percent": -10.330973941239275,
                    "sell_5m": 63801,
                    "sell_history_5m": 71439,
                    "sell_5m_change_percent": -10.691639020702977,
                    "buy_5m": 49581,
                    "buy_history_5m": 55006,
                    "buy_5m_change_percent": -9.862560447951132,
                    "volume_5m": 148139.64909717703,
                    "volume_5m_usd": 25242382.01732124,
                    "volume_history_5m": 190968.88301959998,
                    "volume_history_5m_usd": 32599167.024338104,
                    "volume_5m_change_percent": -22.42733645670808,
                    "volume_buy_5m": 76037.241803054,
                    "volume_buy_5m_usd": 12976982.958676936,
                    "volume_buy_history_5m": 95496.301480897,
                    "volume_buy_history_5m_usd": 16337365.895444943,
                    "volume_buy_5m_change_percent": -20.37676787067568,
                    "volume_sell_5m": 72102.40729412301,
                    "volume_sell_5m_usd": 12265399.058644304,
                    "volume_sell_history_5m": 95472.58153870297,
                    "volume_sell_history_5m_usd": 16261801.12889316,
                    "volume_sell_5m_change_percent": -24.478414501765712,
                    "trade_30m": 819946,
                    "trade_history_30m": 797963,
                    "trade_30m_change_percent": 2.7548896377400958,
                    "sell_30m": 460007,
                    "sell_history_30m": 446408,
                    "sell_30m_change_percent": 3.046316374258526,
                    "buy_30m": 359939,
                    "buy_history_30m": 351555,
                    "buy_30m_change_percent": 2.38483309866166,
                    "volume_30m": 1300593.600139237,
                    "volume_30m_usd": 222767664.984795,
                    "volume_history_30m": 1014809.626640769,
                    "volume_history_30m_usd": 176963012.98413345,
                    "volume_30m_change_percent": 28.16133844181913,
                    "volume_buy_30m": 645088.0375125521,
                    "volume_buy_30m_usd": 110334385.91274282,
                    "volume_buy_history_30m": 515256.87016754213,
                    "volume_buy_history_30m_usd": 89409857.07236338,
                    "volume_buy_30m_change_percent": 25.197367538795508,
                    "volume_sell_30m": 655505.562626685,
                    "volume_sell_30m_usd": 112433279.07205218,
                    "volume_sell_history_30m": 499552.7564732268,
                    "volume_sell_history_30m_usd": 87553155.91177008,
                    "volume_sell_30m_change_percent": 31.2184857620371,
                    "trade_1h": 1497621,
                    "trade_history_1h": 1320699,
                    "trade_1h_change_percent": 13.396087980682955,
                    "sell_1h": 838726,
                    "sell_history_1h": 721102,
                    "sell_1h_change_percent": 16.31170070253584,
                    "buy_1h": 658895,
                    "buy_history_1h": 599597,
                    "buy_1h_change_percent": 9.889642543241543,
                    "volume_1h": 2155096.4900977304,
                    "volume_1h_usd": 372099117.86534846,
                    "volume_history_1h": 1783376.1195459762,
                    "volume_history_1h_usd": 315517691.7376682,
                    "volume_1h_change_percent": 20.843632842094426,
                    "volume_buy_1h": 1074875.1483996215,
                    "volume_buy_1h_usd": 185033216.42392257,
                    "volume_buy_history_1h": 870775.027542904,
                    "volume_buy_history_1h_usd": 151538134.971131,
                    "volume_buy_1h_change_percent": 23.43890378122508,
                    "volume_sell_1h": 1080221.341698109,
                    "volume_sell_1h_usd": 187065901.4414259,
                    "volume_sell_history_1h": 912601.092003072,
                    "volume_sell_history_1h_usd": 163979556.76653722,
                    "volume_sell_1h_change_percent": 18.36730759626054,
                    "trade_2h": 2700735,
                    "trade_history_2h": 2273625,
                    "trade_2h_change_percent": 18.78541975919512,
                    "sell_2h": 1495863,
                    "sell_history_2h": 1214967,
                    "sell_2h_change_percent": 23.119640286526298,
                    "buy_2h": 1204872,
                    "buy_history_2h": 1058658,
                    "buy_2h_change_percent": 13.81125916018204,
                    "volume_2h": 3777744.0079868184,
                    "volume_2h_usd": 659336304.7277063,
                    "volume_history_2h": 4986668.953994334,
                    "volume_history_2h_usd": 876699150.961254,
                    "volume_2h_change_percent": -24.24313619293223,
                    "volume_buy_2h": 1859472.8275801751,
                    "volume_buy_2h_usd": 321565280.427372,
                    "volume_buy_history_2h": 2552431.93778671,
                    "volume_buy_history_2h_usd": 447965734.71457183,
                    "volume_buy_2h_change_percent": -27.148975059739318,
                    "volume_sell_2h": 1918271.180406643,
                    "volume_sell_2h_usd": 337771024.30033433,
                    "volume_sell_history_2h": 2434237.0162076233,
                    "volume_sell_history_2h_usd": 428733416.24668217,
                    "volume_sell_2h_change_percent": -21.196203671441168,
                    "trade_4h": 5123157,
                    "trade_history_4h": 4712834,
                    "trade_4h_change_percent": 8.706502287158852,
                    "sell_4h": 2789623,
                    "sell_history_4h": 2530641,
                    "sell_4h_change_percent": 10.233849842786867,
                    "buy_4h": 2333534,
                    "buy_history_4h": 2182193,
                    "buy_4h_change_percent": 6.935271078222686,
                    "volume_4h": 8985805.366700899,
                    "volume_4h_usd": 1573444650.61512,
                    "volume_history_4h": 8303593.777521941,
                    "volume_history_4h_usd": 1399553943.2157688,
                    "volume_4h_change_percent": 8.215859391215929,
                    "volume_buy_4h": 4531957.405336594,
                    "volume_buy_4h_usd": 789561842.2425901,
                    "volume_buy_history_4h": 4305672.358770635,
                    "volume_buy_history_4h_usd": 725954295.8032504,
                    "volume_buy_4h_change_percent": 5.255510120388459,
                    "volume_sell_4h": 4453847.961364305,
                    "volume_sell_4h_usd": 783882808.3725297,
                    "volume_sell_history_4h": 3997921.418751306,
                    "volume_sell_history_4h_usd": 673599647.4125183,
                    "volume_sell_4h_change_percent": 11.404089647049664,
                    "trade_8h": 9321207,
                    "trade_history_8h": 9379085,
                    "trade_8h_change_percent": -0.6170964438428695,
                    "sell_8h": 5046590,
                    "sell_history_8h": 5093401,
                    "sell_8h_change_percent": -0.9190519262080483,
                    "buy_8h": 4274617,
                    "buy_history_8h": 4285684,
                    "buy_8h_change_percent": -0.2582318248382288,
                    "volume_8h": 15955390.884366825,
                    "volume_8h_usd": 2740816553.9291916,
                    "volume_history_8h": 9435031.81369001,
                    "volume_history_8h_usd": 1548030762.8614295,
                    "volume_8h_change_percent": 69.1079712229049,
                    "volume_buy_8h": 8077437.272185957,
                    "volume_buy_8h_usd": 1383375089.9782276,
                    "volume_buy_history_8h": 4725061.174831935,
                    "volume_buy_history_8h_usd": 774623834.5994598,
                    "volume_buy_8h_change_percent": 70.94884009566843,
                    "volume_sell_8h": 7877953.612180868,
                    "volume_sell_8h_usd": 1357441463.9509637,
                    "volume_sell_history_8h": 4709970.638858074,
                    "volume_sell_history_8h_usd": 773406928.2619697,
                    "volume_sell_8h_change_percent": 67.2612042883322,
                    "trade_24h": 29336226,
                    "trade_history_24h": 24668611,
                    "trade_24h_change_percent": 18.92127205702826,
                    "sell_24h": 15999666,
                    "sell_history_24h": 13552421,
                    "sell_24h_change_percent": 18.05762232445406,
                    "buy_24h": 13336560,
                    "buy_history_24h": 11116190,
                    "buy_24h_change_percent": 19.974199793274494,
                    "volume_24h": 38792027.488995165,
                    "volume_24h_usd": 6459392062.652276,
                    "volume_history_24h": 27529677.595021047,
                    "volume_history_24h_usd": 4160810504.560139,
                    "volume_24h_change_percent": 40.90985030645982,
                    "volume_buy_24h": 19586757.81966657,
                    "volume_buy_24h_usd": 3255526835.774689,
                    "volume_buy_history_24h": 13821503.465453008,
                    "volume_buy_history_24h_usd": 2090095440.02877,
                    "volume_buy_24h_change_percent": 41.71220857863888,
                    "volume_sell_24h": 19205269.6693286,
                    "volume_sell_24h_usd": 3203865226.877587,
                    "volume_sell_history_24h": 13708174.129568037,
                    "volume_sell_history_24h_usd": 2070715064.5313692,
                    "volume_sell_24h_change_percent": 40.100858712492766
                  },
                  "NeonTjSjsuo3rexg9o6vHuMXw62f9V7zvmu8M8Zut44": {
                    "address": "NeonTjSjsuo3rexg9o6vHuMXw62f9V7zvmu8M8Zut44",
                    "holder": 15925,
                    "market": 18,
                    "last_trade_unix_time": 1746802079,
                    "last_trade_human_time": "2025-05-09T14:47:59",
                    "price": 0.12420729138723606,
                    "history_1m_price": 0.12420729138723606,
                    "price_change_1m_percent": 0,
                    "history_5m_price": 0.12414728918836315,
                    "price_change_5m_percent": 0.0483314611742098,
                    "history_30m_price": 0.1257361799789287,
                    "price_change_30m_percent": -1.2159496112804191,
                    "history_1h_price": 0.1285564153653252,
                    "price_change_1h_percent": -3.383047019263886,
                    "history_2h_price": 0.127335918828378,
                    "price_change_2h_percent": -2.456987368472731,
                    "history_4h_price": 0.125698740869959,
                    "price_change_4h_percent": -1.1865269869854211,
                    "history_6h_price": 0.12533027081460005,
                    "price_change_6h_percent": -0.8960161181054185,
                    "history_8h_price": 0.12394386406068382,
                    "price_change_8h_percent": 0.21253761010973832,
                    "history_12h_price": 0.12275308532670935,
                    "price_change_12h_percent": 1.1846594785428937,
                    "history_24h_price": 0.1210786804346019,
                    "price_change_24h_percent": 2.583948669909736,
                    "unique_wallet_1m": 0,
                    "unique_wallet_history_1m": 1,
                    "unique_wallet_1m_change_percent": -100,
                    "unique_wallet_5m": 3,
                    "unique_wallet_history_5m": 3,
                    "unique_wallet_5m_change_percent": 0,
                    "unique_wallet_30m": 11,
                    "unique_wallet_history_30m": 14,
                    "unique_wallet_30m_change_percent": -21.428571428571427,
                    "unique_wallet_1h": 19,
                    "unique_wallet_history_1h": 8,
                    "unique_wallet_1h_change_percent": 137.5,
                    "unique_wallet_2h": 23,
                    "unique_wallet_history_2h": 45,
                    "unique_wallet_2h_change_percent": -48.888888888888886,
                    "unique_wallet_4h": 54,
                    "unique_wallet_history_4h": 48,
                    "unique_wallet_4h_change_percent": 12.5,
                    "unique_wallet_8h": 76,
                    "unique_wallet_history_8h": 33,
                    "unique_wallet_8h_change_percent": 130.3030303030303,
                    "unique_wallet_24h": 118,
                    "unique_wallet_history_24h": 120,
                    "unique_wallet_24h_change_percent": -1.6666666666666667,
                    "trade_1m": 0,
                    "trade_history_1m": 1,
                    "trade_1m_change_percent": -100,
                    "sell_1m": 0,
                    "sell_history_1m": 0,
                    "sell_1m_change_percent": null,
                    "buy_1m": 0,
                    "buy_history_1m": 1,
                    "buy_1m_change_percent": -100,
                    "volume_1m": 0,
                    "volume_1m_usd": 0,
                    "volume_history_1m": 79.862867037,
                    "volume_history_1m_usd": 9.919785,
                    "volume_1m_change_percent": -100,
                    "volume_buy_1m": 0,
                    "volume_buy_1m_usd": 0,
                    "volume_buy_history_1m": 79.862867037,
                    "volume_buy_history_1m_usd": 9.919785,
                    "volume_buy_1m_change_percent": -100,
                    "volume_sell_1m": 0,
                    "volume_sell_1m_usd": 0,
                    "volume_sell_history_1m": 0,
                    "volume_sell_history_1m_usd": 0,
                    "volume_sell_1m_change_percent": null,
                    "trade_5m": 3,
                    "trade_history_5m": 3,
                    "trade_5m_change_percent": 0,
                    "sell_5m": 0,
                    "sell_history_5m": 2,
                    "sell_5m_change_percent": -100,
                    "buy_5m": 3,
                    "buy_history_5m": 1,
                    "buy_5m_change_percent": 200,
                    "volume_5m": 518.532281063,
                    "volume_5m_usd": 64.394683,
                    "volume_history_5m": 544.339203843,
                    "volume_history_5m_usd": 67.282128,
                    "volume_5m_change_percent": -4.740963465024143,
                    "volume_buy_5m": 518.532281063,
                    "volume_buy_5m_usd": 64.394683,
                    "volume_buy_history_5m": 135.449365223,
                    "volume_buy_history_5m_usd": 16.816176,
                    "volume_buy_5m_change_percent": 282.8237070061592,
                    "volume_sell_5m": 0,
                    "volume_sell_5m_usd": 0,
                    "volume_sell_history_5m": 408.88983862,
                    "volume_sell_history_5m_usd": 50.465952,
                    "volume_sell_5m_change_percent": -100,
                    "trade_30m": 24,
                    "trade_history_30m": 49,
                    "trade_30m_change_percent": -51.02040816326531,
                    "sell_30m": 12,
                    "sell_history_30m": 30,
                    "sell_30m_change_percent": -60,
                    "buy_30m": 12,
                    "buy_history_30m": 19,
                    "buy_30m_change_percent": -36.84210526315789,
                    "volume_30m": 32306.264221494,
                    "volume_30m_usd": 4030.288435322418,
                    "volume_history_30m": 59684.326486043996,
                    "volume_history_30m_usd": 7469.499588545696,
                    "volume_30m_change_percent": -45.87144377167734,
                    "volume_buy_30m": 16283.755177089,
                    "volume_buy_30m_usd": 2040.2546082400142,
                    "volume_buy_history_30m": 18300.105601477,
                    "volume_buy_history_30m_usd": 2295.4225363394503,
                    "volume_buy_30m_change_percent": -11.018244748408776,
                    "volume_sell_30m": 16022.509044405,
                    "volume_sell_30m_usd": 1990.033827082404,
                    "volume_sell_history_30m": 41384.220884566996,
                    "volume_sell_history_30m_usd": 5174.077052206246,
                    "volume_sell_30m_change_percent": -61.283531012709936,
                    "trade_1h": 69,
                    "trade_history_1h": 17,
                    "trade_1h_change_percent": 305.88235294117646,
                    "sell_1h": 42,
                    "sell_history_1h": 7,
                    "sell_1h_change_percent": 500,
                    "buy_1h": 27,
                    "buy_history_1h": 10,
                    "buy_1h_change_percent": 170,
                    "volume_1h": 82384.74373696599,
                    "volume_1h_usd": 10292.237858328092,
                    "volume_history_1h": 3564.2949645470003,
                    "volume_history_1h_usd": 454.32065689977003,
                    "volume_1h_change_percent": 2211.38961720124,
                    "volume_buy_1h": 24978.013807993997,
                    "volume_buy_1h_usd": 3128.126979039443,
                    "volume_buy_history_1h": 2523.265494998,
                    "volume_buy_history_1h_usd": 322.2482526219116,
                    "volume_buy_1h_change_percent": 889.9082699584808,
                    "volume_sell_1h": 57406.729928971996,
                    "volume_sell_1h_usd": 7164.110879288649,
                    "volume_sell_history_1h": 1041.0294695490002,
                    "volume_sell_history_1h_usd": 132.07240427785842,
                    "volume_sell_1h_change_percent": 5414.4192943780945,
                    "trade_2h": 86,
                    "trade_history_2h": 270,
                    "trade_2h_change_percent": -68.14814814814815,
                    "sell_2h": 49,
                    "sell_history_2h": 139,
                    "sell_2h_change_percent": -64.74820143884892,
                    "buy_2h": 37,
                    "buy_history_2h": 131,
                    "buy_2h_change_percent": -71.7557251908397,
                    "volume_2h": 85949.038701513,
                    "volume_2h_usd": 10746.558515227862,
                    "volume_history_2h": 121116.066490666,
                    "volume_history_2h_usd": 15340.380299133165,
                    "volume_2h_change_percent": -29.035807393780576,
                    "volume_buy_2h": 27501.279302991996,
                    "volume_buy_2h_usd": 3450.3752316613545,
                    "volume_buy_history_2h": 59906.41115064099,
                    "volume_buy_history_2h_usd": 7619.477501910608,
                    "volume_buy_2h_change_percent": -54.092927994239005,
                    "volume_sell_2h": 58447.759398521,
                    "volume_sell_2h_usd": 7296.183283566507,
                    "volume_sell_history_2h": 61209.655340025005,
                    "volume_sell_history_2h_usd": 7720.902797222558,
                    "volume_sell_2h_change_percent": -4.512189990552036,
                    "trade_4h": 398,
                    "trade_history_4h": 298,
                    "trade_4h_change_percent": 33.557046979865774,
                    "sell_4h": 207,
                    "sell_history_4h": 170,
                    "sell_4h_change_percent": 21.764705882352942,
                    "buy_4h": 191,
                    "buy_history_4h": 128,
                    "buy_4h_change_percent": 49.21875,
                    "volume_4h": 227158.78789799998,
                    "volume_4h_usd": 28606.589461036434,
                    "volume_history_4h": 182988.70116253902,
                    "volume_history_4h_usd": 22853.481010176198,
                    "volume_4h_change_percent": 24.138149762715162,
                    "volume_buy_4h": 102252.90269332401,
                    "volume_buy_4h_usd": 12933.95725902829,
                    "volume_buy_history_4h": 83234.866083524,
                    "volume_buy_history_4h_usd": 10419.548846173395,
                    "volume_buy_4h_change_percent": 22.84864204709107,
                    "volume_sell_4h": 124905.88520467599,
                    "volume_sell_4h_usd": 15672.632202008142,
                    "volume_sell_history_4h": 99753.835079015,
                    "volume_sell_history_4h_usd": 12433.932164002801,
                    "volume_sell_4h_change_percent": 25.214118440396856,
                    "trade_8h": 567,
                    "trade_history_8h": 137,
                    "trade_8h_change_percent": 313.8686131386861,
                    "sell_8h": 311,
                    "sell_history_8h": 63,
                    "sell_8h_change_percent": 393.6507936507936,
                    "buy_8h": 256,
                    "buy_history_8h": 74,
                    "buy_8h_change_percent": 245.94594594594597,
                    "volume_8h": 354287.212231586,
                    "volume_8h_usd": 44429.920860648606,
                    "volume_history_8h": 168314.641242657,
                    "volume_history_8h_usd": 20661.27679053176,
                    "volume_8h_change_percent": 110.49102420080898,
                    "volume_buy_8h": 160253.477232887,
                    "volume_buy_8h_usd": 20180.43414548757,
                    "volume_buy_history_8h": 88467.665032377,
                    "volume_buy_history_8h_usd": 10904.625741904958,
                    "volume_buy_8h_change_percent": 81.14355925889775,
                    "volume_sell_8h": 194033.73499869902,
                    "volume_sell_8h_usd": 24249.486715161038,
                    "volume_sell_history_8h": 79846.97621028,
                    "volume_sell_history_8h_usd": 9756.651048626803,
                    "volume_sell_8h_change_percent": 143.00699188370504,
                    "trade_24h": 1134,
                    "trade_history_24h": 875,
                    "trade_24h_change_percent": 29.599999999999998,
                    "sell_24h": 612,
                    "sell_history_24h": 461,
                    "sell_24h_change_percent": 32.75488069414317,
                    "buy_24h": 522,
                    "buy_history_24h": 414,
                    "buy_24h_change_percent": 26.08695652173913,
                    "volume_24h": 838772.492908917,
                    "volume_24h_usd": 103602.6151341583,
                    "volume_history_24h": 1065654.20492195,
                    "volume_history_24h_usd": 123913.53811871028,
                    "volume_24h_change_percent": -21.29036895506362,
                    "volume_buy_24h": 392626.32190174906,
                    "volume_buy_24h_usd": 48695.964598773375,
                    "volume_buy_history_24h": 487588.68761235796,
                    "volume_buy_history_24h_usd": 56983.39472233019,
                    "volume_buy_24h_change_percent": -19.475916509799287,
                    "volume_sell_24h": 446146.17100716796,
                    "volume_sell_24h_usd": 54906.65053538493,
                    "volume_sell_history_24h": 578065.517309592,
                    "volume_sell_history_24h_usd": 66930.1433963801,
                    "volume_sell_24h_change_percent": -22.82082953440943
                  }
                },
                "success": true
              }
            }
          }
        }
      }
    },
    "400": {
      "description": "Bad Request",
      "content": {
        "application/json": {
          "schema": {
            "type": "object",
            "properties": {
              "success": {
                "type": "boolean"
              },
              "message": {
                "type": "string"
              }
            }
          },
          "example": {
            "success": false,
            "message": "Bad request"
          }
        }
      }
    },
    "401": {
      "description": "Unauthorized. API key is missing or invalid",
      "content": {
        "application/json": {
          "schema": {
            "type": "object",
            "properties": {
              "success": {
                "type": "boolean"
              },
              "message": {
                "type": "string"
              }
            }
          },
          "example": {
            "success": false,
            "message": "Unauthorized"
          }
        }
      }
    },
    "403": {
      "description": "Forbidden. Request is blacklisted or not whitelisted",
      "content": {
        "application/json": {
          "schema": {
            "type": "object",
            "properties": {
              "success": {
                "type": "boolean"
              },
              "message": {
                "type": "string"
              }
            }
          },
          "example": {
            "success": false,
            "message": "Access Denied"
          }
        }
      }
    },
    "429": {
      "description": "Too Many Requests. Rate limit reached",
      "content": {
        "application/json": {
          "schema": {
            "type": "object",
            "properties": {
              "success": {
                "type": "boolean"
              },
              "message": {
                "type": "string"
              }
            }
          },
          "example": {
            "success": false,
            "message": "Too many requests"
          }
        }
      }
    },
    "500": {
      "description": "Internal Server Error",
      "content": {
        "application/json": {
          "schema": {
            "type": "object",
            "properties": {
              "success": {
                "type": "boolean"
              },
              "message": {
                "type": "string"
              }
            }
          },
          "example": {
            "success": false,
            "message": "Internal Server Error"
          }
        }
      }
    }
  },
  "operationId": "get-defi-v3-token-trade-data-multiple",
  "x-mint": {
    "href": "/data-api/stats/get-defi-v3-token-trade-data-multiple"
  },
  "security": [
    {
      "apiKeyAuth": []
    }
  ],
  "servers": [
    {
      "url": "https://public-api.birdeye.so"
    }
  ]
}
```
