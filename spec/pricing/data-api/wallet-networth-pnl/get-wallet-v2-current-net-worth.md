---
title: "Wallet - Portfolio (V2)"
description: "Retrieve the portfolio and total asset value of a given wallet address."
hidden: false
metadata:
  title: Birdeye Data API | Wallet - Portfolio (V2)
  description: Retrieve the portfolio and total asset value of a given wallet address.
  keywords:
    - blockchain
    - data
    - crypto
    - trading
    - birdeye
    - defi
    - dex
  robots: index
openapi: "openapi/data/openapi_docs.json GET /wallet/v2/current-net-worth"
keywords:
  - "wallet portfolio"
  - "current net worth"
  - "wallet holdings"
  - "portfolio V2"
sidebarTitle: "Wallet - Portfolio (V2)"
---
<Tabs>
  <Tab title="Usage Note">
  <p><strong>Current Solana wallet portfolio and valuation.</strong></p>
  <ul>
    <li>This endpoint returns a current wallet portfolio snapshot with total asset value and paginated asset rows.</li>
    <li><code>limit</code> supports <code>1</code> to <code>100</code> items per request, and <code>offset</code> supports up to <code>10,000</code>.</li>
    <li><code>filter_value</code> can be used to hide small positions below a minimum USD threshold.</li>
    <li><code>flags</code> can include additional portfolio behaviors such as <code>include_low_liquidity</code>.</li>
    <li><code>sort_by</code> is currently value-oriented and <code>sort_type</code> supports ascending or descending order.</li>
    <li>If <code>items</code> is missing, <code>null</code>, or has an invalid type, treat the holdings list as unavailable, not empty. Preserve valid <code>offset</code>, <code>limit</code>, and <code>total</code> fields, but leave whether another page is needed unknown.</li>
    <li>When <code>offset</code> and <code>total</code> are usable and consistent with the returned row count, compare <code>offset + items.length</code> with <code>total</code> to determine whether a later reported page exists. If the values contradict each other, report the page decision as unknown.</li>
    <li>A terminal reported page does not prove that earlier rows were observed or that the wallet's complete holdings were returned.</li>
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
  <p><strong>Solana, Robinhood</strong></p>
</Tab>
</Tabs>

<Accordion title="Compute Unit ⚙️" icon="fa-gauge-high">
  <ul>
    <li>This endpoint consumes <code>30 CU</code> per request.</li>
  </ul>
</Accordion>

<Accordion title="Use Cases 💡" icon="fa-lightbulb">
  <ul>
    <li>Show a wallet's current portfolio value and holdings breakdown.</li>
    <li>Power wallet overview pages, treasury dashboards, and portfolio snapshots.</li>
    <li>Filter out dust positions and focus on the holdings that matter.</li>
    <li>Rank or inspect one wallet's top assets before drilling into per-token PnL.</li>
  </ul>
</Accordion>

<Accordion title="How to Use 🛠️" icon="fa-book-open">
  <ul>
    <li>Set <code>x-chain=solana</code>.</li>
    <li>Pass the wallet address in <code>wallet</code>.</li>
    <li>Use <code>filter_value</code> to suppress tiny positions.</li>
    <li>Page through holdings with <code>offset</code> and <code>limit</code>.</li>
  </ul>
</Accordion>

<Accordion title="Best Practices ✅" icon="fa-check-circle">
  <ul>
    <li>Use this as the primary current-portfolio endpoint instead of stitching holdings and prices manually.</li>
    <li>Apply <code>filter_value</code> in UI views where dust assets would otherwise drown out signal.</li>
    <li>Cache per-wallet snapshots for a short interval rather than polling every interaction.</li>
  </ul>
</Accordion>

<Accordion title="Limitations ⚠️" icon="fa-exclamation-triangle">
  <ul>
    <li>Robinhood portfolio values use an effective valuation price and do not include historical balance-change data.</li>
  </ul>
</Accordion>

<br />


## Resolved API contract

GET /wallet/v2/current-net-worth

```json
{
  "x-metadata": {
    "released_at": 1752105600,
    "new": true
  },
  "tags": [
    "Wallet, Networth & PnL"
  ],
  "summary": "Wallet - Portfolio (V2)",
  "description": "Retrieve the current portfolio on Solana or Robinhood. For Robinhood, unavailable item value and valuation_price are null; a missing spot price is null, while an available spot is preserved. Proven zero values remain zero. total_value is the numeric string sum of known adjusted values across the filtered wallet, not just the returned page; unavailable valuations contribute 0. Balance and decimals are retained. This is an accounting valuation, not an executable sale quote. Staking/LP classification is not included.",
  "parameters": [
    {
      "name": "x-chain",
      "description": "Solana or Robinhood. Robinhood supports balance-change, current-net-worth, V1/V2 token balance and /defi/v3/token/holder. Other wallet history and transfer endpoints have separate chain support.",
      "in": "header",
      "required": false,
      "schema": {
        "type": "string",
        "enum": [
          "solana",
          "robinhood"
        ],
        "default": "solana"
      }
    },
    {
      "name": "wallet",
      "description": "The wallet of the account.",
      "in": "query",
      "required": true,
      "schema": {
        "type": "string"
      },
      "examples": {
        "solana": {
          "value": "eJpBLoF3bgXpzjxqJRAvMchjEo4EqdAmiQh3ASmEtZT"
        }
      }
    },
    {
      "name": "filter_value",
      "description": "Minimum value threshold; returns tokens with value ≥ this (optional, no default).",
      "in": "query",
      "schema": {
        "type": "number"
      },
      "example": "12.5"
    },
    {
      "name": "sort_by",
      "description": "Specify the sort field.",
      "in": "query",
      "required": false,
      "schema": {
        "type": "string",
        "enum": [
          "value"
        ],
        "default": "value"
      }
    },
    {
      "name": "flags",
      "in": "query",
      "description": "Modifiers that change result behavior (default: empty; excludes low-liquidity tokens < $100, use include_low_liquidity to include them).",
      "required": false,
      "style": "form",
      "explode": true,
      "schema": {
        "type": "array",
        "items": {
          "type": "string",
          "enum": [
            "include_low_liquidity"
          ]
        },
        "example": [
          "include_low_liquidity"
        ]
      }
    },
    {
      "name": "sort_type",
      "description": "Specify the sort order.",
      "in": "query",
      "required": true,
      "schema": {
        "type": "string",
        "enum": [
          "desc",
          "asc"
        ],
        "default": "desc"
      }
    },
    {
      "name": "limit",
      "in": "query",
      "required": false,
      "schema": {
        "type": "integer",
        "default": 20,
        "minimum": 1,
        "maximum": 100
      }
    },
    {
      "name": "offset",
      "description": "Make sure offset <= 10000",
      "in": "query",
      "required": false,
      "schema": {
        "type": "integer",
        "default": 0,
        "minimum": 0,
        "maximum": 10000
      }
    }
  ],
  "responses": {
    "200": {
      "description": "JSON object containing portfolio of an address",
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
                "description": "Whether the request succeeded."
              },
              "data": {
                "type": "object",
                "properties": {
                  "wallet_address": {
                    "type": "string",
                    "description": "Wallet address whose net worth was calculated."
                  },
                  "wallet": {
                    "type": "string",
                    "description": "Wallet address in the Robinhood response."
                  },
                  "currency": {
                    "type": "string",
                    "description": "Display currency used for valuation."
                  },
                  "total_value": {
                    "type": [
                      "number",
                      "string"
                    ],
                    "description": "Current total net worth in the selected currency."
                  },
                  "current_timestamp": {
                    "type": "string",
                    "description": "Timestamp when the valuation snapshot was computed."
                  },
                  "items": {
                    "type": "array",
                    "description": "Assets contributing to the current net-worth snapshot.",
                    "items": {
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "address": {
                          "type": "string",
                          "description": "Token mint or contract address."
                        },
                        "decimals": {
                          "type": "integer",
                          "description": "Number of token decimals."
                        },
                        "balance": {
                          "type": [
                            "number",
                            "string"
                          ],
                          "description": "Raw token balance before decimal scaling. Robinhood returns a decimal string to preserve UInt256 precision."
                        },
                        "uiAmount": {
                          "type": "number",
                          "description": "Human-readable token amount after decimals are applied."
                        },
                        "chainId": {
                          "type": "string",
                          "description": "Network identifier for the token balance."
                        },
                        "network": {
                          "type": "string",
                          "description": "Network name when the response uses `network` instead of `chainId`."
                        },
                        "name": {
                          "type": "string",
                          "description": "Token display name."
                        },
                        "symbol": {
                          "type": "string",
                          "description": "Token symbol."
                        },
                        "icon": {
                          "type": "string",
                          "description": "Icon URL for the token when returned."
                        },
                        "logoURI": {
                          "type": "string",
                          "description": "Logo URL for the token when using camelCase fields."
                        },
                        "logo_uri": {
                          "type": "string",
                          "description": "Logo URL for the token when using snake_case fields."
                        },
                        "priceUsd": {
                          "type": [
                            "number",
                            "null"
                          ],
                          "description": "Market price in USD. Robinhood V1 may return null when price enrichment is unavailable; an actual zero remains 0."
                        },
                        "price": {
                          "type": [
                            "number",
                            "null"
                          ],
                          "description": "Latest spot price in USD. Robinhood returns null when the quote is unavailable; known zero remains 0."
                        },
                        "valuation_price": {
                          "type": [
                            "number",
                            "null"
                          ],
                          "description": "Robinhood effective per-unit price used for portfolio valuation. value = amount × valuation_price (V1: valueUsd = uiAmount × valuation_price). It equals the market price when unadjusted and may be lower under a liquidity guard. It is position-dependent, not a market/sell quote. V1 may return null without price enrichment; actual zero price returns 0."
                        },
                        "valueUsd": {
                          "type": [
                            "number",
                            "null"
                          ],
                          "description": "Current USD portfolio value. On Robinhood V1, uiAmount × valuation_price; may be null when price enrichment is unavailable."
                        },
                        "value": {
                          "type": [
                            "number",
                            "string",
                            "null"
                          ],
                          "description": "Current USD portfolio value when using `value`. Robinhood known values retain string encoding; unavailable valuation is null and contributes 0 to the numeric total."
                        },
                        "amount": {
                          "type": "number",
                          "description": "Human-readable token amount when the response uses `amount`."
                        },
                        "isScaledUiToken": {
                          "type": "boolean",
                          "description": "Whether the token uses Solana Token-2022 scaled UI amounts."
                        },
                        "multiplier": {
                          "type": [
                            "number",
                            "null"
                          ],
                          "description": "Scaled UI multiplier for Token-2022 assets when available."
                        }
                      }
                    }
                  }
                }
              },
              "pagination": {
                "type": "object",
                "properties": {
                  "limit": {
                    "type": "integer",
                    "description": "Requested page size."
                  },
                  "offset": {
                    "type": "integer",
                    "description": "Requested pagination offset."
                  },
                  "total": {
                    "type": "integer",
                    "description": "Total number of available asset rows."
                  }
                }
              }
            }
          },
          "examples": {
            "Robinhood": {
              "summary": "Illustrative two-token portfolio with one adjusted and one unadjusted holding",
              "value": {
                "success": true,
                "data": {
                  "wallet": "0x63C12667638f2Ae6fC6ae09B43D98Ec84a8586eA",
                  "currency": "usd",
                  "total_value": "2263",
                  "current_timestamp": "2026-10-05T06:00:00Z",
                  "items": [
                    {
                      "address": "0xb773ec2c326b7f98a5a83fc098825492f020a4c7",
                      "decimals": 9,
                      "balance": "10000000000",
                      "amount": 10,
                      "price": 500,
                      "valuation_price": 200,
                      "value": "2000",
                      "network": "robinhood",
                      "name": "Staked NET",
                      "symbol": "SNET",
                      "logo_uri": ""
                    },
                    {
                      "address": "0x08E91b659a545Bfb52F1a5e588Bf6Dc2FA85DE7A",
                      "decimals": 18,
                      "balance": "1000000000000000000",
                      "amount": 1,
                      "price": 263,
                      "valuation_price": 263,
                      "value": "263",
                      "network": "robinhood",
                      "name": "McDonald's • Robinhood Token",
                      "symbol": "MCD",
                      "logo_uri": ""
                    }
                  ]
                },
                "pagination": {
                  "limit": 20,
                  "offset": 0,
                  "total": 2
                }
              }
            },
            "Solana": {
              "value": {
                "success": true,
                "data": {
                  "wallet_address": "8X35rQUK2u9hfn8rMPwwr6ZSEUhbmfDPEapp589XyoM1",
                  "currency": "usd",
                  "total_value": "0.010349446772590722",
                  "current_timestamp": "2025-05-19T04:47:19.414327725Z",
                  "items": [
                    {
                      "address": "cCpv5Z3nqKbKohYqgY7rxFebjMjvU7SBhwgYbCipump",
                      "decimals": 6,
                      "price": 0.00014999198221145974,
                      "balance": "69000000",
                      "amount": 69,
                      "network": "solana",
                      "name": "Smellow",
                      "symbol": "SMLO",
                      "logo_uri": "https://pump.mypinata.cloud/ipfs/QmcCjKS4MMeji11PqnNhqDSXd6gD4iGj1nC6zjyfaekuQZ",
                      "value": "0.010349446772590722"
                    }
                  ]
                },
                "pagination": {
                  "limit": 100,
                  "offset": 0,
                  "total": 1
                }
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
  "operationId": "get-wallet-v2-current-net-worth",
  "x-mint": {
    "href": "/data-api/wallet-networth-pnl/get-wallet-v2-current-net-worth"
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
