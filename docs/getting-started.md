# Getting started with Birdeye Data

This guide takes you from no account to a working API call. You create an account, generate an API key, and call `GET /defi/price`. If you are building an agent that should pay per request instead of holding a key, read the x402 section. At the end you pick an interface: MCP, CLI, Skills, or plain REST. Costs are covered in [Cost and credits](cost-and-credits.md).

## 1. Create an account

1. Open the dashboard at <https://data.birdeye.so> and sign up or sign in. The product page is <https://birdeye.so/data-api>.
2. Choose a package. The free **Standard** package includes 30,000 CU per month at 1 request per second and works for every example in this guide.

Plans, lowest to highest: Standard (free) < Lite < Starter < Premium (adds WebSockets) < Business < Enterprise. A key on a plan that does not include an endpoint gets `403`. See [pricing](https://data.birdeye.so/docs/guides/payment/pricing) and [access by plan](https://data.birdeye.so/docs/guides/data-accessibility-by-packages).

## 2. Create an API key

1. In the dashboard, open the **Security** tab.
2. Click **Generate key**.
3. Copy the key and store it like a password.

The Security tab also has IP whitelist and blacklist controls for production. Rotate the key if it leaks. Never put it in frontend code or a public repository. Details: [Authentication](https://data.birdeye.so/docs/authentication), [Security dashboard](https://data.birdeye.so/docs/dashboard/dashboard-security).

Every package in this repo reads the key from `BIRDEYE_API_KEY`. Set it without echoing it to the terminal or shell history:

```bash
read -rs BIRDEYE_API_KEY && export BIRDEYE_API_KEY
```

Paste the key, press Enter. Nothing is shown.

## 3. Make your first call

REST base URL: `https://public-api.birdeye.so`.

| Header | Value | Required |
| --- | --- | --- |
| `X-API-KEY` | your key | yes |
| `x-chain` | chain name, default `solana` | no |
| `accept` | `application/json` | recommended |

The cheapest check is the price of wrapped SOL. It costs 3 CU and works on the Standard plan.

```bash
curl -sS 'https://public-api.birdeye.so/defi/price?address=So11111111111111111111111111111111111111112' \
  -H "X-API-KEY: $BIRDEYE_API_KEY" \
  -H 'x-chain: solana' \
  -H 'accept: application/json'
```

JavaScript (Node 18+ or any runtime with `fetch`):

```js
const url = new URL("https://public-api.birdeye.so/defi/price");
url.searchParams.set("address", "So11111111111111111111111111111111111111112");

const res = await fetch(url, {
  headers: {
    "X-API-KEY": process.env.BIRDEYE_API_KEY,
    "x-chain": "solana",
    accept: "application/json",
  },
});
const body = await res.json();
if (!res.ok || body.success !== true) throw new Error(`Birdeye ${res.status}: ${body.message ?? "unknown error"}`);
console.log(body.data);
```

Keep the key on a server. Proxy browser requests through your backend.

## 4. Read the result

Every response has the same envelope: `{ "success": true, "data": ... }`. Treat `success: false` as an error, even when the HTTP status looks fine. Errors carry a `message` field.

Example response from the official docs:

```json
{
  "success": true,
  "data": {
    "isScaledUiToken": false,
    "value": 0.38622452197470425,
    "updateUnixTime": 1745058945,
    "updateHumanTime": "2025-04-19T10:35:45",
    "priceChange24h": 1.933391934259418,
    "priceInNative": 0.0027761598581298626,
    "liquidity": 10854103.37938592
  }
}
```

| Field | Meaning |
| --- | --- |
| `value` | Latest price, typically in USD. |
| `updateUnixTime` | When this price was last updated, Unix seconds. |
| `updateHumanTime` | The same time as a readable string. |
| `priceChange24h` | Price change over the last 24 hours, in percent (`1.93` means +1.93%). |
| `liquidity` | Token liquidity in USD. Only present when you pass `include_liquidity=true` and the value is available. |
| `priceInNative` | Price in the chain's native asset (SOL on Solana), when available. May be missing. |
| `isScaledUiToken` | `true` for Solana Token-2022 tokens with scaled UI amounts. Those responses add `scaledValue`, `multiplier`, `scaledPriceInNative`. |

`{ "success": true, "data": null }` is not an error. It means the token is unknown, unsupported, or not yet indexed on the chain in `x-chain`. Check the address and the chain. Fields can also be omitted for the same reasons, so do not assume every field exists.

Full parameter list: [get-defi-price](api/get-defi-price.md) in this repo, or the [official Price page](https://data.birdeye.so/docs/data-api/price-ohlcv/get-defi-price).

## Alternative: pay per request with x402 (no key)

x402 is an open HTTP payment standard built on the `402 Payment Required` status code. Birdeye calls it its Pay As You Go package. It sits alongside subscription plans and does not replace them. If you already have an API key, you do not need x402.

How a request works:

1. The client sends a request to an `/x402/...` route with no API key.
2. The server answers `402 Payment Required` with a payment payload that describes the amount and the recipient address.
3. The client signs a USDC payment.
4. The client resends the request with the payment proof. Birdeye verifies it through a facilitator and returns the data.

| Detail | Value (from the official docs) |
| --- | --- |
| Price per request | $0.003 |
| Payment | USDC |
| Networks | Base, Solana (the April 2026 launch note mentions Solana only) |
| Facilitators | Coinbase CDP on Base, PayAI on Solana |
| Settlement | About 2 seconds on-chain |
| WebSockets | Not supported. Use a subscription plan with WebSocket access. |
| Route prefix | Every x402 route starts with `/x402`, for example `/x402/defi/...`, `/x402/defi/v3/...`, `/x402/token/v1/...`, `/x402/trader/...`, `/x402/holder/v1/...`, `/x402/smart-money/v1/...`, `/x402/wallet/v2/...` |
| Discovery | `GET /x402/discover` lists supported routes with pricing and network details |

Things the docs snapshot does not settle:

- **Host.** The docs give the `/x402` path prefix but not the host name. Check the [official x402 reference](https://data.birdeye.so/docs/resources/x402) before you hard-code one.
- **Coverage.** The agents page says "all endpoints". The changelog lists 47 routes at launch plus 12 batch routes added in July 2026. Call `GET /x402/discover` for the real list.
- **402 body.** The exact JSON shape of the `402` response is not documented. Let an x402 client library parse it.

x402 routes behave like their normal counterparts. Same parameters, same response format. Only the payment step differs.

Build the client with an x402 SDK, not by hand:

- [Coinbase x402 documentation](https://docs.cdp.coinbase.com/x402/docs/welcome) (TypeScript and Go SDKs)
- [x402 open standard](https://x402.org/)
- [Birdeye x402 and Agentic Payments](https://data.birdeye.so/docs/agents/x402-agentic-payments)

> **SAFETY: rules for AI agents using x402**
>
> - **State the price first.** Before any paid call, tell the user the route, the price per request, the number of requests you plan to make, and the total.
> - **Get explicit confirmation.** Do not sign or submit any x402 payment until the user says yes for that specific spend. Silence or a general "go ahead" earlier in the chat does not cover new payments.
> - **Never handle keys.** Never ask for, accept, store or repeat a wallet private key or seed phrase in chat. If a user pastes one, stop, tell them to treat that wallet as compromised, and do not use it. Signing happens in the user's own x402 client or wallet, outside the conversation.
> - **Stop on surprises.** If the `402` payload asks for a different amount, token, network or recipient than expected, stop and show it to the user.

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `401` "Unauthorized. Authentication required." | Missing or wrong `X-API-KEY`. | Check `echo ${#BIRDEYE_API_KEY}` prints a non-zero length. Regenerate the key in the Security tab if needed. |
| `403` "Access Denied..." | Your plan does not include this endpoint. | Check the lowest plan in [spec/README.md](../spec/README.md). Upgrade if needed. If you use IP whitelist/blacklist rules, check them too. |
| `429` "Too many requests..." | Account rate limit exceeded (Standard is 1 request/s). Wallet endpoints have their own limit: 5 requests/s and 75 requests/min on every plan. | Slow down, back off exponentially, then retry. Use batch endpoints where your plan has them. |
| `402 Payment Required` | Expected first response on an `/x402/...` route. | Let your x402 client pay and retry, after user confirmation. If you meant to use your key, call the normal route without `/x402`. |
| `200` with `"data": null` | Unknown token, not indexed yet, or wrong chain. | Check the address and the `x-chain` header. |
| `400` or `422` | Invalid or missing parameters. | Compare your request with the endpoint page. |

Full list: [Error handling](https://data.birdeye.so/docs/guides/error-handling). What happens when you run out of CU: [Cost and credits](cost-and-credits.md#when-credits-run-out).

## Next steps: pick an interface

| Interface | Use it when | Start here |
| --- | --- | --- |
| MCP server | Your AI assistant (Claude, Cursor, and others) should call Birdeye as tools. | [packages/birdeye-mcp/README.md](../packages/birdeye-mcp/README.md) |
| CLI | You want terminal commands, CU estimates before each call, budgets, and saved results. | [packages/birdeye-cli/README.md](../packages/birdeye-cli/README.md) |
| Skills | Your agent should follow ready-made research workflows. | [packages/birdeye-skills/README.md](../packages/birdeye-skills/README.md) |
| REST | You are writing your own client. | [spec/README.md](../spec/README.md) (every endpoint, plan and CU) |

The CLI can preview any call for free:

```bash
birdeye-cli token price So11111111111111111111111111111111111111112 --estimate-cu --short
```

Agents working in this repo should also read [AGENTS.md](../AGENTS.md).
