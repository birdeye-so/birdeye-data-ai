---
title: "Token - Security"
description: "Retrieve security information of a specified token."
hidden: false
metadata:
  title: Birdeye Data API | Token - Security
  description: Retrieve security information of a specified token.
  keywords:
    - blockchain
    - data
    - crypto
    - trading
    - birdeye
    - defi
    - dex
  robots: index
openapi: "openapi/data/openapi_docs.json GET /defi/token_security"
keywords:
  - "token security"
  - "rug check"
  - "mint authority"
  - "freeze authority"
  - "honeypot"
---
<Tabs>
  <Tab title="Usage Note">
  <p><strong>Token-level security and risk context.</strong></p>
  <ul>
    <li>Use this endpoint when you need safety signals before listing, surfacing, or trading a token.</li>
    <li>Designed for token review and risk scoring, not price or holder analytics.</li>
    <li>On Solana, <code>risk_score</code> is included by default. Request optional components with the comma-separated <code>include</code> query parameter: <code>holder</code>, <code>market</code>, <code>liquidity</code>, <code>risk_score_history</code>, or <code>top_holder_list</code>.</li>
    <li>On non-Solana chains, <code>include</code> is ignored and only the base security data is returned.</li>
  </ul>
</Tab>

  <Tab title="Accessibility">
  <ul>
    <li>Lite</li>
    <li>Starter</li>
    <li>Premium</li>
    <li>Business</li>
    <li>Enterprise</li>
  </ul>
</Tab>

  <Tab title="Chain Supported">
  <p><strong>All supported chains except Sui</strong></p>
</Tab>
</Tabs>

<Accordion title="Compute Unit ⚙️" icon="fa-gauge-high">
  <ul>
    <li>Base cost is <code>30 CU</code> per request.</li>
    <li>On Solana, each distinct requested <code>include</code> component adds <code>10 CU</code>. Invalid components are rejected before the upstream request.</li>
  </ul>
</Accordion>

<Accordion title="Use Cases 💡" icon="fa-lightbulb">
  <ul>
    <li>Add safety context to token pages, scanners, and listing workflows.</li>
    <li>Flag risky tokens before bots, alerts, or trading automations react to them.</li>
    <li>Feed internal risk review or trust-scoring pipelines.</li>
    <li>On Solana, use <code>market</code> and <code>liquidity</code> for market-quality context, <code>risk_score_history</code> to review score changes over time, and <code>top_holder_list</code> to inspect concentration among leading holders.</li>
  </ul>
</Accordion>

<Accordion title="How to Use 🛠️" icon="fa-book-open">
  <ul>
    <li>Set <code>x-chain</code> for a supported non-Sui network.</li>
    <li>Pass the token <code>address</code>.</li>
    <li>On Solana, pass <code>include=holder,market,liquidity</code> or any supported subset when you need additional security components.</li>
    <li>Combine the result with price, liquidity, and holder data for a fuller decision picture.</li>
  </ul>
</Accordion>

<Accordion title="Best Practices ✅" icon="fa-check-circle">
  <ul>
    <li>Treat security data as one input in a broader review, not a standalone trading signal.</li>
    <li>Run this endpoint early for newly discovered tokens before deeper downstream analysis.</li>
  </ul>
</Accordion>

<br />


## Resolved API contract

GET /defi/token_security

```json
{
  "tags": [
    "Security"
  ],
  "summary": "Token - Security",
  "description": "Retrieve security information of a specified token. On Solana, risk_score and token_rating are always included directly in data. Base cost: 30 CU; each distinct include adds 10 CU on Solana. Other chains ignore include and return base security data.",
  "parameters": [
    {
      "name": "include",
      "in": "query",
      "required": false,
      "description": "Optional security components, separated by commas. Supported only on Solana, where each distinct component adds 10 CU. Ignored on other chains without additional CU charges.",
      "style": "form",
      "explode": false,
      "schema": {
        "type": "array",
        "uniqueItems": true,
        "items": {
          "type": "string",
          "enum": [
            "holder",
            "market",
            "liquidity",
            "risk_score_history",
            "top_holder_list"
          ]
        }
      }
    },
    {
      "name": "x-chain",
      "description": "A chain name listed in supported networks except Sui.",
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
      "name": "address",
      "description": "The address of the token contract.",
      "in": "query",
      "required": true,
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
    }
  ],
  "responses": {
    "200": {
      "description": "JSON object containing a security information of a token",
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
                "oneOf": [
                  {
                    "type": "object",
                    "description": "Security profile returned for Solana tokens, including creator, authority, concentration, and token-standard controls.",
                    "additionalProperties": true,
                    "properties": {
                      "creatorAddress": {
                        "type": "string",
                        "description": "Wallet or contract address identified as the token creator or deployer."
                      },
                      "creatorBalance": {
                        "type": [
                          "number",
                          "string",
                          "null"
                        ],
                        "description": "Current token balance held by the creator address."
                      },
                      "creatorPercentage": {
                        "type": [
                          "number",
                          "string",
                          "null"
                        ],
                        "description": "Share of total supply held by creatorAddress. Multiply by 100 if you need percent display."
                      },
                      "ownerAddress": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Current token owner or privileged owner address, when the token standard exposes one."
                      },
                      "ownerBalance": {
                        "type": [
                          "number",
                          "string",
                          "null"
                        ],
                        "description": "Current token balance held by ownerAddress."
                      },
                      "ownerPercentage": {
                        "type": [
                          "number",
                          "string",
                          "null"
                        ],
                        "description": "Share of total supply held by ownerAddress. Multiply by 100 if you need percent display."
                      },
                      "totalSupply": {
                        "type": [
                          "number",
                          "string",
                          "null"
                        ],
                        "description": "Current total token supply."
                      },
                      "creatorOwnerAddress": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Owner of the creator wallet when that relationship is known."
                      },
                      "ownerOfOwnerAddress": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Owner of ownerAddress when Birdeye can resolve a higher-level owner."
                      },
                      "creationTx": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Transaction signature that created the token or mint account."
                      },
                      "creationTime": {
                        "type": [
                          "integer",
                          "null"
                        ],
                        "description": "Unix timestamp in seconds when the token was created."
                      },
                      "creationSlot": {
                        "type": [
                          "integer",
                          "null"
                        ],
                        "description": "Solana slot when the token was created."
                      },
                      "mintTx": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Transaction signature for the mint or initial issuance event."
                      },
                      "mintTime": {
                        "type": [
                          "integer",
                          "null"
                        ],
                        "description": "Unix timestamp in seconds of the mint or issuance event."
                      },
                      "mintSlot": {
                        "type": [
                          "integer",
                          "null"
                        ],
                        "description": "Solana slot of the mint or issuance event."
                      },
                      "metaplexUpdateAuthority": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Metaplex update authority that can modify on-chain token metadata."
                      },
                      "metaplexOwnerUpdateAuthority": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Owner of the Metaplex update authority, when resolvable."
                      },
                      "metaplexUpdateAuthorityBalance": {
                        "type": [
                          "number",
                          "null"
                        ],
                        "description": "Current token balance held by the Metaplex update authority."
                      },
                      "metaplexUpdateAuthorityPercent": {
                        "type": [
                          "number",
                          "null"
                        ],
                        "description": "Share of total supply held by the Metaplex update authority. Multiply by 100 if you need percent display."
                      },
                      "mutableMetadata": {
                        "type": [
                          "boolean",
                          "null"
                        ],
                        "description": "Whether token metadata is still mutable."
                      },
                      "top10HolderBalance": {
                        "type": [
                          "number",
                          "null"
                        ],
                        "description": "Combined token balance held by the top 10 holder accounts."
                      },
                      "top10HolderPercent": {
                        "type": [
                          "number",
                          "null"
                        ],
                        "description": "Combined share of total supply held by the top 10 holder accounts."
                      },
                      "top10UserBalance": {
                        "type": [
                          "number",
                          "null"
                        ],
                        "description": "Combined token balance held by the top 10 unique users after deduplicating related holder accounts."
                      },
                      "top10UserPercent": {
                        "type": [
                          "number",
                          "null"
                        ],
                        "description": "Combined share of total supply held by the top 10 unique users."
                      },
                      "isTrueToken": {
                        "type": [
                          "boolean",
                          "null"
                        ],
                        "description": "Birdeye trust heuristic for whether the token is recognized as the intended or canonical asset."
                      },
                      "fakeToken": {
                        "type": [
                          "boolean",
                          "null"
                        ],
                        "description": "Birdeye heuristic flag for likely imitation or spoofed tokens."
                      },
                      "preMarketHolder": {
                        "type": "array",
                        "description": "List of pre-market or pre-launch holders when such attribution is available.",
                        "items": {
                          "type": "object",
                          "additionalProperties": true
                        }
                      },
                      "lockInfo": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Lock metadata for the token or related pool when supported.",
                        "additionalProperties": true
                      },
                      "freezeable": {
                        "type": [
                          "boolean",
                          "null"
                        ],
                        "description": "Whether the token can be frozen by a privileged authority."
                      },
                      "freezeAuthority": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Authority address that can freeze token accounts on supported token standards."
                      },
                      "transferFeeEnable": {
                        "type": [
                          "boolean",
                          "null"
                        ],
                        "description": "Whether transfer fees are enabled for the token."
                      },
                      "transferFeeData": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Transfer fee configuration object for supported token standards.",
                        "additionalProperties": true
                      },
                      "isToken2022": {
                        "type": [
                          "boolean",
                          "null"
                        ],
                        "description": "Whether this asset uses the Token-2022 program."
                      },
                      "nonTransferable": {
                        "type": [
                          "boolean",
                          "null"
                        ],
                        "description": "Whether the token is configured as non-transferable."
                      },
                      "jupStrictList": {
                        "type": [
                          "boolean",
                          "null"
                        ],
                        "description": "Whether the token appears on Jupiter's strict list."
                      },
                      "risk_score": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Risk score and token rating. Included by default.",
                        "additionalProperties": true
                      },
                      "holder": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Holder metrics. Returned when include contains holder (+10 CU).",
                        "additionalProperties": true
                      },
                      "market": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Market metrics. Returned when include contains market (+10 CU).",
                        "additionalProperties": true
                      },
                      "liquidity": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Liquidity metrics. Returned when include contains liquidity (+10 CU).",
                        "additionalProperties": true
                      },
                      "risk_score_history": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Risk score history. Returned when requested (+10 CU).",
                        "additionalProperties": true
                      },
                      "top_holder_list": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Top holders. Returned when requested (+10 CU).",
                        "additionalProperties": true
                      }
                    }
                  },
                  {
                    "type": "object",
                    "description": "Security profile returned for EVM tokens, including trading restrictions, ownership controls, tax flags, and LP lock analysis.",
                    "additionalProperties": true,
                    "properties": {
                      "creatorAddress": {
                        "type": "string",
                        "description": "Wallet or contract address identified as the token creator or deployer."
                      },
                      "creatorBalance": {
                        "type": [
                          "number",
                          "string",
                          "null"
                        ],
                        "description": "Current token balance held by the creator address."
                      },
                      "creatorPercentage": {
                        "type": [
                          "number",
                          "string",
                          "null"
                        ],
                        "description": "Share of total supply held by creatorAddress. Multiply by 100 if you need percent display."
                      },
                      "ownerAddress": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Current token owner or privileged owner address, when the token standard exposes one."
                      },
                      "ownerBalance": {
                        "type": [
                          "number",
                          "string",
                          "null"
                        ],
                        "description": "Current token balance held by ownerAddress."
                      },
                      "ownerPercentage": {
                        "type": [
                          "number",
                          "string",
                          "null"
                        ],
                        "description": "Share of total supply held by ownerAddress. Multiply by 100 if you need percent display."
                      },
                      "totalSupply": {
                        "type": [
                          "number",
                          "string",
                          "null"
                        ],
                        "description": "Current total token supply."
                      },
                      "antiWhaleModifiable": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating whether anti-whale restrictions can still be modified."
                      },
                      "buyTax": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Configured buy tax, usually expressed as a stringified numeric value."
                      },
                      "canTakeBackOwnership": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating whether ownership can be reclaimed after renouncing or transferring it."
                      },
                      "cannotBuy": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating whether buys are blocked under current contract rules."
                      },
                      "cannotSellAll": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating whether users may be prevented from fully selling their holdings."
                      },
                      "externalCall": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag for whether the contract performs external calls that may affect trading behavior or risk."
                      },
                      "hiddenOwner": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag for whether hidden ownership or hidden privileged control is detected."
                      },
                      "holderCount": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Number of holder addresses tracked for the token."
                      },
                      "honeypotWithSameCreator": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Count of honeypot tokens previously linked to the same creator, when available."
                      },
                      "isAntiWhale": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating anti-whale limits such as max wallet or max transaction rules."
                      },
                      "isBlacklisted": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating blacklist logic exists or is currently active."
                      },
                      "isHoneypot": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating honeypot behavior was detected."
                      },
                      "isInDex": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating whether the token is currently trading on a decentralized exchange."
                      },
                      "isMintable": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating the token supply can still be minted."
                      },
                      "isOpenSource": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating verified or open-source contract code is available."
                      },
                      "isProxy": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating the token contract uses a proxy pattern."
                      },
                      "isWhitelisted": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating whitelist logic exists or can control who is allowed to trade."
                      },
                      "lpHolderCount": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Number of tracked LP holder addresses for the token's main liquidity pools."
                      },
                      "lpHolders": {
                        "type": "array",
                        "description": "Liquidity-provider holders and locker contracts associated with the token's LP supply.",
                        "items": {
                          "type": "object",
                          "additionalProperties": true,
                          "properties": {
                            "address": {
                              "type": "string",
                              "description": "LP holder or locker address."
                            },
                            "tag": {
                              "type": [
                                "string",
                                "null"
                              ],
                              "description": "Human-readable label for the LP holder, such as a locker provider name."
                            },
                            "value": {
                              "type": [
                                "number",
                                "string",
                                "null"
                              ],
                              "description": "Auxiliary valuation field when available from the underlying security provider."
                            },
                            "is_contract": {
                              "type": [
                                "integer",
                                "boolean",
                                "null"
                              ],
                              "description": "Whether the LP holder address is a contract."
                            },
                            "balance": {
                              "type": [
                                "number",
                                "string",
                                "null"
                              ],
                              "description": "LP token balance held by this address."
                            },
                            "percent": {
                              "type": [
                                "number",
                                "string",
                                "null"
                              ],
                              "description": "Share of LP total supply held by this address."
                            },
                            "NFT_list": {
                              "type": [
                                "array",
                                "null"
                              ],
                              "description": "Associated NFT positions when the locker or LP position is NFT-based.",
                              "items": {
                                "type": "object",
                                "additionalProperties": true
                              }
                            },
                            "is_locked": {
                              "type": [
                                "integer",
                                "boolean",
                                "null"
                              ],
                              "description": "Whether the LP position is currently locked or burned."
                            },
                            "locked_detail": {
                              "type": [
                                "array",
                                "null"
                              ],
                              "description": "Detailed lock tranches for this LP holder when available.",
                              "items": {
                                "type": "object",
                                "additionalProperties": true,
                                "properties": {
                                  "amount": {
                                    "type": [
                                      "number",
                                      "string",
                                      "null"
                                    ],
                                    "description": "Amount of LP tokens covered by this lock tranche."
                                  },
                                  "end_time": {
                                    "type": [
                                      "string",
                                      "null"
                                    ],
                                    "description": "ISO-8601 timestamp when this lock tranche unlocks."
                                  },
                                  "opt_time": {
                                    "type": [
                                      "string",
                                      "null"
                                    ],
                                    "description": "ISO-8601 timestamp when the lock operation was recorded."
                                  }
                                }
                              }
                            }
                          }
                        }
                      },
                      "lpTotalSupply": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Total LP token supply tracked for the token's primary liquidity pools."
                      },
                      "ownerChangeBalance": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Owner balance delta or owner-controlled balance metric from the security provider."
                      },
                      "personalSlippageModifiable": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating per-wallet slippage rules can still be changed."
                      },
                      "sellTax": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Configured sell tax, usually expressed as a stringified numeric value."
                      },
                      "slippageModifiable": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating trading slippage constraints can still be modified."
                      },
                      "tokenName": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Token name reported by the security provider."
                      },
                      "tokenSymbol": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Token symbol reported by the security provider."
                      },
                      "tradingCooldown": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating whether cooldown rules exist between trades."
                      },
                      "transferPausable": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "Flag indicating token transfers can be paused by a privileged role."
                      },
                      "risk_score": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Risk score and token rating. Included by default.",
                        "additionalProperties": true
                      },
                      "holder": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Holder metrics. Returned when include contains holder (+10 CU).",
                        "additionalProperties": true
                      },
                      "market": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Market metrics. Returned when include contains market (+10 CU).",
                        "additionalProperties": true
                      },
                      "liquidity": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Liquidity metrics. Returned when include contains liquidity (+10 CU).",
                        "additionalProperties": true
                      },
                      "risk_score_history": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Risk score history. Returned when requested (+10 CU).",
                        "additionalProperties": true
                      },
                      "top_holder_list": {
                        "type": [
                          "object",
                          "null"
                        ],
                        "description": "Top holders. Returned when requested (+10 CU).",
                        "additionalProperties": true
                      }
                    }
                  }
                ],
                "description": "Token security profile. Returned shape depends on the chain family."
              }
            }
          },
          "examples": {
            "Solana": {
              "value": {
                "data": {
                  "creatorAddress": "AYEHKbGooTCishm755ArC88YZPJ29Rfh3b4q2hpyJPAQ",
                  "creatorOwnerAddress": null,
                  "ownerAddress": null,
                  "ownerOfOwnerAddress": null,
                  "creationTx": "oGn3sHY5FVJuGs5C8mmZZwfNytGWoUPHFgu5WXQFgRS2XV1eFkqmrBrdHpcdJSc5Ecf9iEAYHLub5g6KmVEJ2gM",
                  "creationTime": 1793925357,
                  "creationSlot": 465909523,
                  "mintTx": "oGn3sHY5FVJuGs5C8mmZZwfNytGWoUPHFgu5WXQFgRS2XV1eFkqmrBrdHpcdJSc5Ecf9iEAYHLub5g6KmVEJ2gM",
                  "mintTime": 1793925357,
                  "mintSlot": 465909523,
                  "creatorBalance": 0,
                  "ownerBalance": null,
                  "ownerPercentage": null,
                  "creatorPercentage": 0,
                  "metaplexUpdateAuthority": null,
                  "metaplexOwnerUpdateAuthority": null,
                  "metaplexUpdateAuthorityBalance": null,
                  "metaplexUpdateAuthorityPercent": null,
                  "mutableMetadata": null,
                  "top10HolderBalance": 579835844.6357961,
                  "top10HolderPercent": 0.5798358446357973,
                  "top10UserBalance": 279116788.444701,
                  "top10UserPercent": 0.27911678844470156,
                  "isTrueToken": null,
                  "fakeToken": null,
                  "totalSupply": 999999999.999998,
                  "preMarketHolder": [],
                  "lockInfo": null,
                  "freezeable": null,
                  "freezeAuthority": null,
                  "transferFeeEnable": null,
                  "transferFeeData": null,
                  "isToken2022": true,
                  "nonTransferable": null,
                  "jupStrictList": false,
                  "risk_score": 0.5133848899,
                  "token_rating": "E",
                  "liquidity": {
                    "exit_liquidity": 100,
                    "current": 30,
                    "min_24h": 5,
                    "max_24h": 200,
                    "max_drawdown_24h_percent": 30
                  },
                  "top_holder_list": {
                    "holders": [
                      {
                        "owner": "GV4uxHTXt2vZ5ZcyG7vNkxbehs9GDtMznnLE8ayBJwEw",
                        "balance": "184306964482516",
                        "tags": [
                          "pool"
                        ]
                      },
                      {
                        "owner": "J9TYAsWWidbrcZybmLSfrLzryANf4CgJBLdvwdGuC8MB",
                        "balance": "25994890682889",
                        "tags": []
                      },
                      {
                        "owner": "74xVT9FWhn5fGNgHAGmipmUU4W5nUvskEotcDhEuwJqC",
                        "balance": "22556155448222",
                        "tags": []
                      },
                      {
                        "owner": "6W7XRVdo8LC6r5p3GyrHCsvTS5fwxqdNj2sytNuLuTgQ",
                        "balance": "22270162735556",
                        "tags": []
                      },
                      {
                        "owner": "3gHrfi6t4xG2KEH4gga9HxLRYqws9iTKdkLG55NwaTZJ",
                        "balance": "21301863105398",
                        "tags": []
                      },
                      {
                        "owner": "7NPLMWgrFWEADvHu4BwzgpAKcyD42TWdgJAHWW2iYTJS",
                        "balance": "20597924344097",
                        "tags": []
                      },
                      {
                        "owner": "BXGo9i9bWJPBNyjpfhjGF8NdYaJLeZvmhNsCLZLxZLxD",
                        "balance": "20411200836042",
                        "tags": []
                      },
                      {
                        "owner": "E31pmJ1eoymDHbCBogCdy7dhWCxKZMZMJu7HsGZqf8WL",
                        "balance": "19144342913914",
                        "tags": []
                      },
                      {
                        "owner": "DAEdBmTPEKM6xkwfzC3d411QUe6coKpkND6UURa4CvHC",
                        "balance": "17165680287950",
                        "tags": []
                      },
                      {
                        "owner": "99qdx885wDC6afSh7LmU1MXCcAGbFVmJd24BSCTGt1YM",
                        "balance": "15798922726118",
                        "tags": []
                      },
                      {
                        "owner": "AySEWGvxwJn7mJLTjGeGG4G1NfFbKfgXQezWtt4aPN1x",
                        "balance": "13134024688740",
                        "tags": []
                      },
                      {
                        "owner": "9fRqMeWsAUXniGPjK1tETaP8LNzS4hkaQCEn9L9XvZ54",
                        "balance": "11855475293037",
                        "tags": []
                      },
                      {
                        "owner": "7y75CqEhYc8Dw6xz2CpTxrsTG7oMKFkR4ezG78myjHLE",
                        "balance": "11162744594783",
                        "tags": []
                      },
                      {
                        "owner": "Hm7mS6Q414drzvhMPrm5oG8xvMTvLjFmqNp4Tc2RMYEB",
                        "balance": "10286110235070",
                        "tags": []
                      },
                      {
                        "owner": "Dfrs5rFb2UL9eC8za9MadA44bom4NK6gPnyfqMo1P7SE",
                        "balance": "10033704669595",
                        "tags": []
                      },
                      {
                        "owner": "ANWHfy5FVbM5Tx8PxbWTaUShqrStAn5qbSvGZT3PFL1c",
                        "balance": "9809356053639",
                        "tags": []
                      },
                      {
                        "owner": "6UexzomAbwFN2PpBM9BZv9biYiNhvKMohAdVBXybNTDY",
                        "balance": "9673630492947",
                        "tags": []
                      },
                      {
                        "owner": "9dr7jzENWa6sZUdJMWz4EKpMJytuN2GhX88afxAGu6mP",
                        "balance": "9331468628711",
                        "tags": []
                      },
                      {
                        "owner": "AJ3pjAESdpE9KubiQZemPYWdC3Q12VwiWdhhFojvKJ8X",
                        "balance": "9180640349980",
                        "tags": []
                      },
                      {
                        "owner": "2i5Dwe9n26jYi8mYay1JsMvvVFCXCaJkofpQ7EqzuHVv",
                        "balance": "8364157623590",
                        "tags": []
                      }
                    ]
                  }
                },
                "success": true
              }
            },
            "EVM": {
              "value": {
                "data": {
                  "antiWhaleModifiable": "1",
                  "buyTax": "0",
                  "canTakeBackOwnership": "1",
                  "cannotBuy": "0",
                  "cannotSellAll": "0",
                  "creatorAddress": "0xf103d2aba493749a402b7de11cf31f5844062b74",
                  "creatorBalance": "3808465770.234542109",
                  "creatorPercentage": "0.000000",
                  "externalCall": "0",
                  "hiddenOwner": "0",
                  "holderCount": "1878049",
                  "honeypotWithSameCreator": "9",
                  "isAntiWhale": "1",
                  "isBlacklisted": "0",
                  "isHoneypot": "0",
                  "isInDex": "1",
                  "isMintable": "0",
                  "isOpenSource": "1",
                  "isProxy": "0",
                  "isWhitelisted": "1",
                  "lpHolderCount": "1166",
                  "lpHolders": [
                    {
                      "address": "0x407993575c91ce7643a4d4ccacc9a98c36ee1bbe",
                      "tag": "PinkLock02",
                      "value": null,
                      "is_contract": 1,
                      "balance": "215866.727575831313305613",
                      "percent": "0.697982323890454407",
                      "NFT_list": null,
                      "is_locked": 1,
                      "locked_detail": [
                        {
                          "amount": "108702.712185185487786736",
                          "end_time": "2024-11-30T12:49:00+00:00",
                          "opt_time": "2023-11-01T23:07:06+00:00"
                        },
                        {
                          "amount": "107164.015390645825518877",
                          "end_time": "2024-11-30T23:06:00+00:00",
                          "opt_time": "2023-11-01T23:07:06+00:00"
                        }
                      ]
                    },
                    {
                      "address": "0x000000000000000000000000000000000000dead",
                      "tag": "",
                      "value": null,
                      "is_contract": 0,
                      "balance": "92623.746470095960966348",
                      "percent": "0.299489127086188853",
                      "NFT_list": null,
                      "is_locked": 1
                    }
                  ],
                  "lpTotalSupply": "309272.484685028715377955",
                  "ownerAddress": "0x0000000000000000000000000000000000000000",
                  "ownerBalance": "0",
                  "ownerChangeBalance": "0",
                  "ownerPercentage": "0.000000",
                  "personalSlippageModifiable": "0",
                  "sellTax": "0",
                  "slippageModifiable": "1",
                  "tokenName": "Baby Doge Coin",
                  "tokenSymbol": "BabyDoge",
                  "totalSupply": "420000000000000000",
                  "tradingCooldown": "0",
                  "transferPausable": "0"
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
  "operationId": "get-defi-token_security",
  "x-mint": {
    "href": "/data-api/security/get-defi-token-security"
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
