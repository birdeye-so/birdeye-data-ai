---
title: "Wallet - Balance Change"
description: "Get a wallet's balance change history, showing how each token balance moved over time. Use it to audit inflows and outflows."
hidden: false
metadata:
  title: "Birdeye Data API | Wallet - Balance Change"
  description: "Retrieve the balance change history of a wallet."
  keywords:
    - "blockchain"
    - "data"
    - "crypto"
    - "trading"
    - "birdeye"
    - "defi"
    - "dex"
  robots: "index"
openapi: "openapi/data/openapi_docs.json GET /wallet/v2/balance-change"
keywords:
  - "balance change"
  - "wallet balance history"
  - "inflows"
  - "outflows"
---

<Tabs>
  <Tab title="Usage Note">
  <p><strong>Balance-delta history for one Solana or Robinhood wallet.</strong></p>
  <ul>
    <li>Filter by <code>token_address</code> when you want one token only, or omit it for broader wallet activity.</li>
    <li><code>token_type</code> and <code>change_type</code> narrow the result to the asset class and change direction you care about.</li>
    <li><code>time_from</code> and <code>time_to</code> let you constrain the review window.</li>
    <li>Pagination uses <code>offset</code> up to <code>10,000</code> and <code>limit</code> up to <code>100</code>.</li>
    <li><code>ui_amount_mode=scaled</code> applies Solana Token-2022 scaled UI amount when the token supports the scaled UI extension.</li>
    <li>For <code>x-chain=robinhood</code>, rows summarize block-level balance movements. A <code>tx_hash</code> may be empty or representative of a fee account, and <code>unverified_balance</code> marks rows that are not RPC-certified.</li>
  </ul>
  <p><strong>Reading the numbers.</strong> Balance-change rows explain how a wallet's token balance moved over time, which token changed, and by how much after decimal or scaled UI normalization.</p>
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
    <li>This endpoint consumes <code>10 CU</code> per request.</li>
  </ul>
</Accordion>

<Accordion title="Use Cases 💡" icon="fa-lightbulb">
  <ul>
    <li>Review how a wallet accumulated, distributed, or rotated tokens over time.</li>
    <li>Power audit trails, treasury monitoring, and operator activity review.</li>
    <li>Isolate changes for one token before drilling into transfer-level events.</li>
  </ul>
</Accordion>

<Accordion title="How to Use 🛠️" icon="fa-book-open">
  <ul>
    <li>Set <code>x-chain=solana</code> or <code>x-chain=robinhood</code>.</li>
    <li>Pass the wallet address in <code>wallet</code>.</li>
    <li>Add <code>token_address</code>, <code>token_type</code>, or <code>change_type</code> when you need a narrower slice.</li>
    <li>Use <code>time_from</code> and <code>time_to</code> for bounded investigations.</li>
    <li>Page through results with <code>offset</code> and <code>limit</code>.</li>
  </ul>
</Accordion>

<Accordion title="Best Practices ✅" icon="fa-check-circle">
  <ul>
    <li>Start broad, then add token and change filters once you see the wallet's activity pattern.</li>
    <li>Use this endpoint to find the interesting timestamps, then pair it with transfer endpoints for exact movement details.</li>
    <li>Keep <code>ui_amount_mode</code> aligned with other Solana Token-2022 analysis for consistent quantities; scaled UI amounts apply only to Solana.</li>
  </ul>
</Accordion>

<Accordion title="Limitations ⚠️" icon="fa-exclamation-triangle">
  <ul>
    <li>Robinhood balance changes are block-level summaries rather than a complete transfer-by-transfer history.</li>
    <li>Offset pagination tops out at <code>10,000</code>.</li>
  </ul>
</Accordion>

<br />


## Resolved API contract

GET /wallet/v2/balance-change

```json
{
  "x-metadata": {
    "released_at": 1748476800,
    "new": true
  },
  "tags": [
    "Balance & Transfer"
  ],
  "summary": "Wallet - Balance Change",
  "description": "Retrieve wallet balance-change history on Solana or Robinhood (10 CU). Supply time_from and time_to together or omit both. On Robinhood, rows summarize block-level balance movements, not individual transfers: tx_hash can be empty for reconciliation/accrual and fee-account hashes are representative, not necessarily the cause of the change. Rows marked unverified_balance are not RPC-certified. Adjacent rows need not connect when filtered or when token balances change without Transfer events. Scaled UI applies only to Solana.",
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
      "name": "address",
      "description": "The address of the account.",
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
      "name": "token_address",
      "description": "The address of the token contract.",
      "in": "query",
      "schema": {
        "type": "string"
      },
      "examples": {
        "wsol": {
          "value": "So11111111111111111111111111111111111111112"
        },
        "solana": {
          "value": "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"
        },
        "ethereum": {
          "value": "0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce"
        },
        "solana_scaled_ui": {
          "value": "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh"
        }
      }
    },
    {
      "name": "time_from",
      "description": "Specify the start time using unix timestamps in seconds",
      "in": "query",
      "required": false,
      "schema": {
        "type": "integer",
        "minimum": 0,
        "maximum": 10000000000
      },
      "example": 1726700000
    },
    {
      "name": "time_to",
      "description": "Specify the end time using unix timestamps in seconds",
      "in": "query",
      "required": false,
      "schema": {
        "type": "integer",
        "minimum": 0,
        "maximum": 10000000000
      },
      "example": 1726704000
    },
    {
      "name": "type",
      "in": "query",
      "description": "Solana: SOL or SPL. Robinhood: NATIVE or TOKEN. Omit to include all supported token types.",
      "schema": {
        "type": "string",
        "enum": [
          "SOL",
          "SPL",
          "NATIVE",
          "TOKEN"
        ]
      }
    },
    {
      "name": "change_type",
      "in": "query",
      "schema": {
        "type": "string",
        "enum": [
          "increase",
          "decrease"
        ]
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
      "description": "JSON object containing a list of balance changes of an address",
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
                  "items": {
                    "type": "array",
                    "description": "Balance-change events for the requested wallet.",
                    "items": {
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "time": {
                          "type": "string",
                          "description": "Human-readable event time."
                        },
                        "block_number": {
                          "type": [
                            "integer",
                            "string"
                          ],
                          "description": "Block or slot number of the event."
                        },
                        "block_unix_time": {
                          "type": "integer",
                          "description": "Block timestamp in Unix seconds."
                        },
                        "address": {
                          "type": "string",
                          "description": "Wallet address whose balance changed."
                        },
                        "token_account": {
                          "type": "string",
                          "description": "Token account or balance slot address."
                        },
                        "tx_hash": {
                          "type": "string",
                          "description": "Transaction signature or hash. May be empty for Robinhood reconciliation/accrual; native fee credits can carry a representative block transaction hash."
                        },
                        "unverified_balance": {
                          "type": "boolean",
                          "description": "When true, the balance values are not certified by RPC verification. May be omitted on Solana."
                        },
                        "pre_balance": {
                          "type": [
                            "number",
                            "string"
                          ],
                          "description": "Balance before the change."
                        },
                        "post_balance": {
                          "type": [
                            "number",
                            "string"
                          ],
                          "description": "Balance after the change."
                        },
                        "amount": {
                          "type": [
                            "number",
                            "string"
                          ],
                          "description": "Signed balance delta for the event."
                        },
                        "token_info": {
                          "type": "object",
                          "additionalProperties": true,
                          "description": "Metadata for the token whose balance changed."
                        },
                        "type": {
                          "type": [
                            "integer",
                            "string"
                          ],
                          "description": "Machine-readable event type."
                        },
                        "type_text": {
                          "type": "string",
                          "description": "Human-readable event type."
                        },
                        "change_type": {
                          "type": [
                            "integer",
                            "string"
                          ],
                          "description": "Machine-readable change-direction classification."
                        },
                        "change_type_text": {
                          "type": "string",
                          "description": "Human-readable change-direction label."
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "examples": {
            "Robinhood": {
              "summary": "Illustrative block-level native balance change",
              "value": {
                "success": true,
                "data": {
                  "items": [
                    {
                      "time": "2026-10-13T00:00:00Z",
                      "block_number": 86000000,
                      "block_unix_time": 1791849600,
                      "address": "0x1111111111111111111111111111111111111111",
                      "token_account": "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
                      "tx_hash": "",
                      "pre_balance": "1000000000000000000",
                      "post_balance": "1000000000000000001",
                      "amount": "1",
                      "unverified_balance": false,
                      "token_info": {
                        "address": "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
                        "decimals": 18,
                        "symbol": "ETH",
                        "name": "Ether",
                        "logo_uri": ""
                      },
                      "type": 1,
                      "type_text": "NATIVE",
                      "change_type": 1,
                      "change_type_text": "INCR"
                    }
                  ]
                }
              }
            },
            "Solana": {
              "value": {
                "success": true,
                "data": {
                  "items": [
                    {
                      "time": "2025-08-01T08:55:58Z",
                      "block_number": 357129280,
                      "block_unix_time": 1754038558,
                      "address": "51dEMNojjd2hZKrMeDWBRMPmhDS5QH1eCQWCdtR7CYKp",
                      "token_account": "ATgjegWTEidtsDniCfVJp5Py86fi5X8nzRyzndfimr59",
                      "tx_hash": "mBxrLzapLZtcdPsKSr6EkUUXgFJDyXJs7bJcwQ58xh7JXhN7nsz9ELNspxsnG6TxVaJdzsbrkvhjgrX8QArrp4h",
                      "pre_balance": "257629693",
                      "post_balance": "293106471",
                      "amount": "35476777",
                      "token_info": {
                        "address": "4a79c1TRehFCpHxQ7niHAiBAvHRJRWey3UkWuMDREKL7",
                        "decimals": 9,
                        "symbol": "",
                        "name": "",
                        "logo_uri": "",
                        "is_scaled_ui_token": true,
                        "multiplier": 1.5
                      },
                      "type": 2,
                      "type_text": "SPL",
                      "change_type": 1,
                      "change_type_text": "INCR"
                    }
                  ]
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
  "operationId": "get-wallet-v2-balance-change",
  "x-mint": {
    "href": "/data-api/balance-transfer/get-wallet-v2-balance-change"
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
