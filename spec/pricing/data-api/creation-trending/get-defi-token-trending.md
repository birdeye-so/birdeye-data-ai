---
title: "Token - Trending List"
description: "Retrieve a dynamic and up-to-date list of trending tokens based on specified sorting criteria."
hidden: false
metadata:
  title: Birdeye Data API | Token - Trending List
  description: >-
    Retrieve a dynamic and up-to-date list of trending tokens based on specified
    sorting criteria.
  keywords:
    - blockchain
    - data
    - crypto
    - trading
    - birdeye
    - defi
    - dex
  robots: index
openapi: "openapi/data/openapi_docs.json GET /defi/token_trending"
keywords:
  - "trending tokens"
  - "trending list"
  - "hot tokens"
  - "token momentum"
---
<Tabs>
  <Tab title="Usage Note">
  <p><strong>Dynamic token discovery ranked by recent trend signals.</strong></p>
  <ul>
    <li>Use sorting and interval parameters to define what “trending” means for your screen or workflow.</li>
    <li>The optional <code>mode</code> parameter defaults to <code>classic</code>.</li>
    <li><code>selective</code> applies the newer algorithm and focuses on tokens showing true trending activity.</li>
    <li><code>classic</code> returns the deeper trending list as before. It supports <code>1h</code>, <code>4h</code>, and <code>24h</code>; use <code>selective</code> for <code>5m</code> or <code>30m</code>.</li>
    <li>This is a discovery endpoint, not a full token fundamentals endpoint.</li>
    <li>Results are paginated for leaderboard-style browsing.</li>
  </ul>
</Tab>

  <Tab title="Accessibility">
  <ul>
    <li>Standard</li>
    <li>Lite</li>
    <li>Starter</li>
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
    <li>This endpoint consumes <code>30 CU</code> per request.</li>
  </ul>
</Accordion>

<Accordion title="Use Cases 💡" icon="fa-lightbulb">
  <ul>
    <li>Surface hot tokens across supported chains.</li>
    <li>Build trend boards, token-discovery feeds, and alert candidates.</li>
    <li>Feed watchlist generation with recently accelerating tokens.</li>
  </ul>
</Accordion>

<Accordion title="How to Use 🛠️" icon="fa-book-open">
  <ul>
    <li>Set <code>x-chain</code> for the target network.</li>
    <li>Choose the sort and interval parameters that match the trend horizon you care about.</li>
    <li>Page through results with <code>offset</code> and <code>limit</code>.</li>
  </ul>
</Accordion>

<Accordion title="Best Practices ✅" icon="fa-check-circle">
  <ul>
    <li>Use this endpoint for discovery first, then hydrate shortlisted tokens with market, price, or security data.</li>
    <li>Keep the selected interval visible in product UI so users understand the trend horizon.</li>
  </ul>
</Accordion>

<br />


## Resolved API contract

GET /defi/token_trending

```json
{
  "tags": [
    "Creation & Trending"
  ],
  "summary": "Token - Trending List",
  "description": "Retrieve a dynamic and up-to-date list of trending tokens based on specified sorting criteria.",
  "parameters": [
    {
      "name": "x-chain",
      "description": "Select one network or multi_chain for a combined trending list.",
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
          "megaeth",
          "multi_chain"
        ],
        "default": "solana"
      }
    },
    {
      "name": "sort_by",
      "description": "Specify the sort field.",
      "in": "query",
      "required": false,
      "schema": {
        "type": "string",
        "enum": [
          "rank",
          "volumeUSD",
          "liquidity"
        ],
        "default": "rank"
      }
    },
    {
      "name": "mode",
      "in": "query",
      "required": false,
      "description": "Trending list mode. Classic is the default and supports 1h, 4h, and 24h; use selective for all intervals, including 5m and 30m.",
      "schema": {
        "type": "string",
        "enum": [
          "selective",
          "classic"
        ],
        "default": "classic"
      }
    },
    {
      "name": "interval",
      "description": "Trending interval. The 5m and 30m intervals are available only in selective mode.",
      "in": "query",
      "required": false,
      "schema": {
        "type": "string",
        "enum": [
          "5m",
          "30m",
          "1h",
          "4h",
          "24h"
        ],
        "default": "24h"
      }
    },
    {
      "name": "includes",
      "description": "Optional Solana enrichment groups. Accepts comma-separated or repeated values. EVM rows are unchanged.",
      "in": "query",
      "required": false,
      "schema": {
        "type": "array",
        "uniqueItems": true,
        "maxItems": 2,
        "items": {
          "type": "string",
          "enum": [
            "holder_stats",
            "trade_data"
          ]
        }
      },
      "style": "form",
      "explode": false,
      "example": [
        "holder_stats",
        "trade_data"
      ]
    },
    {
      "name": "frames",
      "description": "Additional trade-data intervals. Requires includes=trade_data. The primary interval is always included and duplicate intervals are removed.",
      "in": "query",
      "required": false,
      "schema": {
        "type": "array",
        "uniqueItems": true,
        "maxItems": 5,
        "items": {
          "type": "string",
          "enum": [
            "5m",
            "30m",
            "1h",
            "4h",
            "24h"
          ]
        }
      },
      "style": "form",
      "explode": false,
      "example": [
        "5m",
        "1h"
      ]
    },
    {
      "name": "sort_type",
      "description": "Specify the sort order.",
      "in": "query",
      "required": false,
      "schema": {
        "type": "string",
        "enum": [
          "asc",
          "desc"
        ],
        "default": "asc"
      }
    },
    {
      "name": "offset",
      "description": "Specify the offset for pagination. Filter for records with offset greater than the specified offset value, including those with offset equal to the specified offset.",
      "in": "query",
      "required": false,
      "schema": {
        "type": "integer",
        "default": 0
      }
    },
    {
      "name": "limit",
      "description": "Number of items per page.",
      "in": "query",
      "required": false,
      "schema": {
        "type": "integer",
        "default": 50,
        "minimum": 1,
        "maximum": 50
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
    }
  ],
  "responses": {
    "200": {
      "description": "JSON object containing a list of trending tokens",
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
                "description": "Trending-token payload with ranking metadata and token rows.",
                "properties": {
                  "updateUnixTime": {
                    "type": "integer",
                    "description": "Unix timestamp in seconds when the trending snapshot was last refreshed."
                  },
                  "updateTime": {
                    "type": "string",
                    "description": "Human-readable timestamp when the trending snapshot was last refreshed."
                  },
                  "total": {
                    "type": "number",
                    "description": "Total number of tokens included in the trending ranking before pagination is applied."
                  },
                  "tokens": {
                    "type": "array",
                    "description": "Trending token rows returned for the current page.",
                    "items": {
                      "type": "object",
                      "description": "One token row from the trending list. Volume and price change fields use the requested interval; only the corresponding interval fields are returned.",
                      "properties": {
                        "address": {
                          "type": "string",
                          "description": "Token mint or contract address."
                        },
                        "decimals": {
                          "type": "integer",
                          "description": "Number of decimal places used by the token."
                        },
                        "liquidity": {
                          "type": "number",
                          "description": "Current token liquidity in USD."
                        },
                        "logoURI": {
                          "type": "string",
                          "description": "Logo image URL for the token."
                        },
                        "name": {
                          "type": "string",
                          "description": "Display name of the token."
                        },
                        "symbol": {
                          "type": "string",
                          "description": "Ticker symbol for the token."
                        },
                        "volume5mUSD": {
                          "type": "number",
                          "nullable": true,
                          "description": "Total traded USD volume during the latest 5m window."
                        },
                        "volume5mChangePercent": {
                          "type": "number",
                          "nullable": true,
                          "description": "Percentage change in 5m USD volume versus the previous 5m window."
                        },
                        "price5mChangePercent": {
                          "type": "number",
                          "nullable": true,
                          "description": "Percentage change in price over the latest 5m window."
                        },
                        "volume30mUSD": {
                          "type": "number",
                          "nullable": true,
                          "description": "Total traded USD volume during the latest 30m window."
                        },
                        "volume30mChangePercent": {
                          "type": "number",
                          "nullable": true,
                          "description": "Percentage change in 30m USD volume versus the previous 30m window."
                        },
                        "price30mChangePercent": {
                          "type": "number",
                          "nullable": true,
                          "description": "Percentage change in price over the latest 30m window."
                        },
                        "volume1hUSD": {
                          "type": "number",
                          "nullable": true,
                          "description": "Total traded USD volume during the latest 1h window."
                        },
                        "volume1hChangePercent": {
                          "type": "number",
                          "nullable": true,
                          "description": "Percentage change in 1h USD volume versus the previous 1h window."
                        },
                        "price1hChangePercent": {
                          "type": "number",
                          "nullable": true,
                          "description": "Percentage change in price over the latest 1h window."
                        },
                        "volume4hUSD": {
                          "type": "number",
                          "nullable": true,
                          "description": "Total traded USD volume during the latest 4h window."
                        },
                        "volume4hChangePercent": {
                          "type": "number",
                          "nullable": true,
                          "description": "Percentage change in 4h USD volume versus the previous 4h window."
                        },
                        "price4hChangePercent": {
                          "type": "number",
                          "nullable": true,
                          "description": "Percentage change in price over the latest 4h window."
                        },
                        "volume24hUSD": {
                          "type": "number",
                          "nullable": true,
                          "description": "Total traded USD volume during the latest 24-hour window."
                        },
                        "volume24hChangePercent": {
                          "type": "number",
                          "nullable": true,
                          "description": "Percentage change in 24-hour USD volume versus the previous 24-hour window."
                        },
                        "rank": {
                          "type": "integer",
                          "description": "Trending rank of the token in the returned list."
                        },
                        "price": {
                          "type": "number",
                          "description": "Latest token price in USD."
                        },
                        "price24hChangePercent": {
                          "type": "number",
                          "nullable": true,
                          "description": "Percentage change in price over the latest 24-hour window."
                        },
                        "fdv": {
                          "type": "number",
                          "description": "Fully diluted valuation based on total supply and latest price."
                        },
                        "marketcap": {
                          "type": "number",
                          "description": "Current market capitalization."
                        },
                        "holderStats": {
                          "type": "object",
                          "nullable": true,
                          "description": "Optional Solana holder enrichment. Null when the requested data is unavailable within the enrichment deadline.",
                          "properties": {
                            "holderCount": {
                              "type": "integer",
                              "nullable": true,
                              "description": "Current number of token holders."
                            },
                            "top10HolderPercent": {
                              "type": "number",
                              "nullable": true,
                              "description": "Percentage of total holdings owned by the top 10 holders that are on curve."
                            }
                          }
                        },
                        "tradeData": {
                          "type": "object",
                          "nullable": true,
                          "description": "Optional Solana trade enrichment keyed by interval. An interval is null when its data is unavailable within the enrichment deadline.",
                          "additionalProperties": {
                            "type": "object",
                            "nullable": true,
                            "properties": {
                              "buy": {
                                "type": "integer",
                                "description": "Buy transaction count during the interval."
                              },
                              "sell": {
                                "type": "integer",
                                "description": "Sell transaction count during the interval."
                              },
                              "volumeBuyUSD": {
                                "type": "number",
                                "description": "Buy volume in USD during the interval."
                              },
                              "volumeSellUSD": {
                                "type": "number",
                                "description": "Sell volume in USD during the interval."
                              },
                              "priceChangePercent": {
                                "type": "number",
                                "nullable": true,
                                "description": "Price change percentage during the interval."
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "examples": {
            "SolanaScaledUIAmount": {
              "value": {
                "success": true,
                "data": {
                  "updateUnixTime": 1726681733,
                  "updateTime": "2024-09-18T17:48:53",
                  "tokens": [
                    {
                      "address": "HJXh1XULVe2Mdp6mTKd5K7of1uFqBTbmcWzvBv6cpump",
                      "decimals": 6,
                      "liquidity": 34641.80933146691,
                      "logoURI": "https://ipfs.io/ipfs/QmR7QnPaYcfwoG8oymK5JRDsB9GSgHr71mJmL2MuJ7Qk3x",
                      "name": "AVOCATO",
                      "symbol": "ATO",
                      "volume24hUSD": 1202872.3148187269,
                      "volume24hChangePercent": 33,
                      "rank": 1,
                      "price": 0.00010551649518689046,
                      "price24hChangePercent": 210,
                      "fdv": 17028232129,
                      "marketcap": 28232129,
                      "holderStats": {
                        "holderCount": 2994,
                        "top10HolderPercent": 0.4995666236
                      },
                      "tradeData": {
                        "24h": {
                          "buy": 812,
                          "sell": 744,
                          "volumeBuyUSD": 651231.42,
                          "volumeSellUSD": 551640.89,
                          "priceChangePercent": 210
                        }
                      }
                    },
                    {
                      "address": "HYFDwieKWth1kzKbtLFMtgMVwukyvyWNYFxyQDcWpump",
                      "decimals": 6,
                      "liquidity": 73874.80948083404,
                      "logoURI": "https://ipfs.io/ipfs/QmUxhHFAugzzWmTMCMCky1QjaJNjtpBNhC2iRELb77Vqfw",
                      "name": "The Liquidator",
                      "symbol": "LIQUIDATOR",
                      "volume24hUSD": 920580.3615402475,
                      "volume24hChangePercent": 5,
                      "rank": 2,
                      "price": 0.0006106216453936813,
                      "price24hChangePercent": 12,
                      "fdv": 1495237953,
                      "marketcap": 5425292
                    }
                  ],
                  "total": 1000
                }
              }
            },
            "Tokens": {
              "value": {
                "data": {
                  "updateUnixTime": 1726681733,
                  "updateTime": "2024-09-18T17:48:53",
                  "tokens": [
                    {
                      "address": "HJXh1XULVe2Mdp6mTKd5K7of1uFqBTbmcWzvBv6cpump",
                      "decimals": 6,
                      "liquidity": 34641.80933146691,
                      "logoURI": "https://ipfs.io/ipfs/QmR7QnPaYcfwoG8oymK5JRDsB9GSgHr71mJmL2MuJ7Qk3x",
                      "name": "AVOCATO",
                      "symbol": "ATO",
                      "volume24hUSD": 1202872.3148187269,
                      "volume24hChangePercent": 33,
                      "rank": 1,
                      "price": 0.00010551649518689046,
                      "price24hChangePercent": 210,
                      "fdv": 17028232129,
                      "marketcap": 28232129
                    },
                    {
                      "address": "HYFDwieKWth1kzKbtLFMtgMVwukyvyWNYFxyQDcWpump",
                      "decimals": 6,
                      "liquidity": 73874.80948083404,
                      "logoURI": "https://ipfs.io/ipfs/QmUxhHFAugzzWmTMCMCky1QjaJNjtpBNhC2iRELb77Vqfw",
                      "name": "The Liquidator",
                      "symbol": "LIQUIDATOR",
                      "volume24hUSD": 920580.3615402475,
                      "volume24hChangePercent": 5,
                      "rank": 2,
                      "price": 0.0006106216453936813,
                      "price24hChangePercent": 12,
                      "fdv": 1495237953,
                      "marketcap": 5425292
                    }
                  ],
                  "total": 1000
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
  "operationId": "get-defi-token_trending",
  "x-mint": {
    "href": "/data-api/creation-trending/get-defi-token-trending"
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
