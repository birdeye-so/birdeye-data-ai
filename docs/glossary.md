# Glossary

Terms used across this repository: the Birdeye Data API, the MCP server, `birdeye-cli`, the skills and these docs. Use these words, in these senses, in code, docs and replies. Skills ship a shorter copy for agents: [`_shared/glossary.md`](../packages/birdeye-skills/skills/_shared/glossary.md).

## Access and cost

**API key**:
Secret created at [data.birdeye.so](https://data.birdeye.so) (Security tab). Sent as the `X-API-KEY` header (REST, MCP) or the `x-api-key` query parameter (WebSocket); kept in `BIRDEYE_API_KEY` or saved with `birdeye-cli config init`. Never pasted into chat, logs or commits.

**x402**:
Pay-per-request access to REST without a key: the client pays a small USDC amount per call on `/x402/...` routes. Needs explicit user confirmation of route, price and total before any payment.

**Plan**:
The user's Birdeye Data subscription, lowest to highest: Standard (free) < Lite < Starter < Premium < Business < Enterprise. Premium adds WebSockets. _Avoid_: tier, package (except when quoting Birdeye's own pages).

**Lowest plan**:
The cheapest plan that can call an endpoint or run a skill. A key on a lower plan gets `403`. For a skill it is the most demanding plan among its calls.

**CU (compute unit)**:
The unit Birdeye bills per call against the plan's monthly allowance. Each endpoint has a fixed, batch (per item) or dynamic CU rule; WebSockets are billed in **CU per byte** received. Rules: [cost-and-credits.md](cost-and-credits.md).

**CU estimate**:
The compute cost the CLI predicts for a skill's selected inputs and options, excluding retries (`--estimate-cu`, free, no API calls). It is distinct from the provider's confirmed billed usage.

**CU budget**:
The cap given with `--max-cu`. A run whose estimate is above it stops with `CU_BUDGET_EXCEEDED` instead of calling Birdeye.

**Credits**:
CU used and remaining in the current billing cycle (`GET /utils/v1/credits`, `birdeye-cli usage credits`).

## API

**Chain**:
The network a request targets, chosen with the `x-chain` header (default `solana`). An address on the wrong chain returns empty data, not an error.

**Endpoint**:
One REST route (`GET /defi/price`) of the Data API, Blockchain Data API or Perps Data API. Each has a page in [`api/`](api/) and a row in [`spec/README.md`](../spec/README.md).

**Stream**:
One WebSocket subscription type (`SUBSCRIBE_PRICE`, `SUBSCRIBE_TOKEN_STATS`…). Pages in [`websocket/`](websocket/).

**MCP tool**:
A Data API endpoint exposed by Birdeye's hosted MCP server (`https://mcp.birdeye.so/mcp`); tool names mirror endpoints.

**Operation**:
The CLI's name for one wrapped endpoint, such as `token.security` or `market.token-list` (`birdeye-cli capabilities`).

## Research

**Skill**:
A named research capability with a description, required inputs and instructions for obtaining a result. A skill may perform one step or several dependent steps. Agents read its `SKILL.md`; it runs through `birdeye-cli case <skill-id>`. _Avoid_: workflow, recipe or agent skill as separate public resource types.

**Compatibility skill**:
An older skill ID kept so existing installs keep working, such as `token-duediligence` (use `skill-token-dd-score`). Not listed in the current catalog.

**Case**:
One CLI run of a skill: `birdeye-cli case <skill-id> [inputs] --estimate-cu | --max-cu <n>`. Legacy case IDs remain callable but are not installable skills.

**Step**:
One data-gathering action within a skill. Its inputs may depend on evidence collected by earlier steps.

**Evidence**:
The API responses a skill collected, with their source and observation time. Results cite it; saved evidence can be re-scored without new calls.

**Signal**:
An observed fact that raises or lowers risk (mint authority present, high holder concentration, thin liquidity). Report signals, not verdicts.

**Unknown**:
A check that could not be made (missing data, unsupported chain, plan too low). An unknown is never a pass: a token is never called "safe".

**DD score**:
The 0–100 due-diligence score and A+ to F grade from `skill-token-dd-score`. Evidence for research, not a guarantee or trading advice.

**Smart money**:
Wallets Birdeye tags for consistently profitable trading. **KOL** wallets are key opinion leaders Birdeye tracks.

**Holder concentration**:
The share of supply held by the top wallets. **Mint / freeze authority**, **LP**, **FDV**, **PnL** and **OHLCV** are defined in the skills' [glossary](../packages/birdeye-skills/skills/_shared/glossary.md).

## Repository

**Spec**:
[`spec/`](../spec/), the single source for every listing: pinned OpenAPI, hand-written `links.json` and `packages.json`, the docs snapshot and the generated `endpoints.json`, `websockets.json`, `skills.json`.

**Docs snapshot**:
[`spec/pricing/`](../spec/pricing/), a copy of the official Birdeye Data docs: CU table, plan access, WebSocket pages, endpoint chains. `npm run sync` reads it; `birdeye-cli` bundles it as its knowledge base. Refresh with `npm --prefix packages/birdeye-cli run knowledge:sync`.

**Knowledge base**:
The docs snapshot plus the CLI docs and skills, bundled into `birdeye-cli` at build time and searched offline by `birdeye-cli knowledge` and the AI research interface (0 CU).

**Generated file / block**:
Output of `npm run sync` (`docs/api/`, `docs/websocket/`, skill extras, `llms.txt`, `<!-- BEGIN GENERATED:… -->` blocks). Edit the inputs, never the output; CI fails on drift (`npm run check`).

**`birdeye-api`**:
A local HTTP wrapper that ships with the CLI for research endpoints. It is not Birdeye's public REST API.

**Skills Hub**:
The public skill catalog: [`apps/skills-api/`](../apps/skills-api/) serves skill details, counters and the browser demo; [`apps/landing/`](../apps/landing/) is the landing page.
