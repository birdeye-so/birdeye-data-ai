# Changelog

Changes to `birdeye-cli` ([packages/birdeye-cli](packages/birdeye-cli/)) and the skills it generates. User-visible changes are recorded here using [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) categories and [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Updated CLI catalog CU reservations to match current Birdeye Data Services pricing: `token.search` (`/defi/v3/search`, 3 → 25 CU), `portfolio.pnl-summary` (`/wallet/v2/pnl/summary`, 20 → 30 CU), `portfolio.holdings` (`/wallet/v2/current-net-worth`, 20 → 30 CU), `market.trending` (`/defi/token_trending`, 25 → 30 CU), `market.trader-ranking` (`/trader/gainers-losers`, 25 → 30 CU), `market.new-listings` (`/defi/v2/tokens/new_listing`, 20 → 25 CU), `market.pair-overview` (`/defi/v3/pair/overview/single`, 15 → 18 CU), and `portfolio.trades` (`/trader/txs/seek_by_time`, 10 → 12 CU), recalculating skill and workflow CU estimates (`skill-wallet-analysis` 240 → 300, `skill-smart-money-profile` 190 → 222, `skill-wallet-score` 150 → 190, `skill-smart-money-leaderboard` 140 → 180 for two wallets, `skill-wallet-style` 140 → 150, `skill-lp-analysis` 70 → 79).
- Rewrote all 20 installable `packages/birdeye-skills/skills/*/SKILL.md` packages and per-skill `references/details.md` guides around a unified 12-section human-readable structure with LaTeX mathematical formulas, mode-by-step matrices, official Birdeye Data Services endpoint references, and synced shared references (`preflight.md`, `presentation.md`, `errors.md`, `glossary.md`). Relocated `docs/internal-api.md` and `docs/skill-support.md` to top-level `docs/`.
- The Birdeye docs snapshot (`spec/pricing/`) and OpenAPI specs are refreshed from the docs site's `master` branch (290 navigation pages, 113 API contracts, 11 WebSocket streams including Money Flow). `knowledge:sync` now defaults to the `bds-docs-mintlify` checkout next to this repository, replaces the snapshot instead of leaving removed pages behind, and records navigation group titles; `npm run spec:update -- <checkout>` reads OpenAPI from a local docs checkout.
- The repository is reorganized so each kind of content has one home. Skills are generated into and published from `packages/birdeye-skills/skills/` (editorial copy: `packages/birdeye-skills/content/skill-content.json`); the CLI package no longer ships a `skills/` folder. The Birdeye docs snapshot moved to `spec/pricing/` and is bundled into `knowledge/birdeye` at build time. CLI guides moved to the root `docs/` (`installation.md`, `usage.md`, `architecture.md`, `releasing.md`, `browser-demo.md`, `skill-support.md`, `internal-api.md`), the glossary to `docs/glossary.md`, and the landing page and Skills API to `apps/`. `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md` and `LICENSE` are kept once, at the repository root.
- The CLI now lives in the `packages/birdeye-cli/` folder of the [birdeye-so/birdeye-data-ai](https://github.com/birdeye-so/birdeye-data-ai) monorepo, imported with full history from `birdeye-so/birdeye_cli`. Clone the monorepo and build from `birdeye-data-ai/packages/birdeye-cli`. Published skills install from `https://github.com/birdeye-so/birdeye-data-ai/tree/main/packages/birdeye-skills/skills`; package metadata, issue links and generated skill install commands point there.

### Security

- Interface sign-in no longer trusts browser headers, which any local process can forge. On loopback the terminal prints a link with the connection code in its `#code=` fragment; open it to sign in. After a restart, open the new link or enter the new code.
- Settings can no longer point an AI provider at loopback or private network addresses, which let connected users send requests to local and internal services. Origins configured before startup, such as a local model server set with `config ai init`, keep working.
- Reject malformed browser-preview request URLs with HTTP 400 without terminating the server.
- Bind shared-interface environment credentials to startup profile names, variable names and provider origins; UI-created or redirected profiles require explicit credentials.
- Deduplicate public skill statistics by keyed client IP, skill and action for 24 hours; limit writes to 60 per client per minute and trust forwarded addresses only from configured proxy IPs.
- Upgrade Zod to 4.6.7 in all packages. Remove credential literals from bundled documentation and sanitize future imports; add source/history, package-content and dependency security gates.

### Added

- Send an AI chat message with Cmd+Enter on macOS or Ctrl+Enter on Windows and Linux. The shortcut works only when Send is enabled, ignores keys while an input method such as Vietnamese Telex is composing, and is shown under the message box.

- AI profiles accept extra request parameters for provider-specific fields: a JSON object in Settings or `config ai init --request-params`. Values override app defaults and `null` removes one, for example `{"max_completion_tokens":1800}` to cap output on newer OpenAI models. `model`, `messages`/`input`, `tools` and `stream` remain app-controlled.

- Optional AI relay for browser storage mode: `--ai-relay <hosts>` lets the preview server forward chat requests for allowlisted AI providers whose CORS preflight fails in browsers, such as `api.z.ai`. Only POST requests to `/chat/completions` and `/responses` are relayed with `Authorization` and `Content-Type`; keys stay in memory and are never logged. Settings and the workspace bar disclose relayed hosts, and connection errors now explain how to resolve blocked providers.

- Settings and Ask AI check whether the configured AI model supports function calling with one small test request when the provider is saved or chat opens. When the model answers without calling the test tool, or the provider rejects tools for the current settings, Settings and Ask AI show the provider's reason and explain that AI chat cannot fetch Birdeye data or run skills until it works; **Check function calling** repeats the test.

- Skills API list/view/download responses include `demo_url`, built from the canonical path and the origin configured with `--demo-host` or `SKILL_DEMO_HOST`. Trailing slashes are normalized; the default is the local API listener origin.

- Eight installable data skills: Launchpad Trending, Token Security, Token Stats, Top Holder Analysis, Top Trader Analysis, LP Analysis, Smart Money Holders and KOL Buy/Sell Signal. Each includes purpose-specific inputs, use cases, Birdeye API references, normalized evidence tables, bounded CU plans and explicit missing-data/pagination limits.

- Standalone `birdeye-api` entrypoint with `/price-surge` and Solana `/token-dd`, caller-supplied Birdeye keys in `X-API-KEY`, per-request server CU ceilings, durable checkpoints and graceful cancellation. Each request uses its caller's key without persisting it or falling back to server credentials; estimates need no key. The research API runs independently of the CLI web interface; clients must migrate the old UI `/price-surge` route to this service.

- Price Surge Screen: an aggregate `/price-surge` internal API, matching `birdeye-cli price-surge` command and installable `skill-price-surge` package. Includes server-side market filters, two-pass risk screening, bounded multi-chain enrichment, source evidence, CU budgets and installation/API documentation.

- Public HTTPS reverse-proxy support for browser storage mode via `--public-url`, while serving only static assets and keeping user workspaces in the browser.

- A browser-only static research demo with password-encrypted IndexedDB keys/history, temporary sessions, direct CORS-enabled provider calls, automatic locking, and `--storage browser` preview without SQLite.

- A scripted landing-page demo with UI/CLI playback, three research scenarios, timeline controls, JSON scripts and a self-contained offline HTML export.
- An npm installation quickstart and bundled installation/usage guides, available from the landing page and embedded documentation.
- A standalone Next.js landing and documentation app with an embeddable library, portable React components, searchable skills/workflows, and a generated JSON catalog that refreshes from source edits.
- English installation and usage guides.
- MIT license, contribution and security guidance, and a public-release readiness review.
- A release process and CI checks requiring changelog updates for repository changes.
- An isolated tarball installation smoke test covering CLI version/help, offline estimates, bundled knowledge and the local web interface.

### Changed

- Source, tests and scripts are formatted with Prettier. Run `npm run format` before committing; `npm run lint` checks formatting.
- Docs, tests and the `--demo-host` error message use `https://demo.example.com` as the example demo origin instead of a deployment domain.
- Chat Completions requests no longer send `max_tokens: 1800`. Providers disagree on `max_tokens` and `max_completion_tokens`, and newer OpenAI models reject `max_tokens`. The provider's default output limit applies unless a profile sets one in its extra request parameters.

- Renamed skills in the API, packages and demo: Trending List → Token Trending, Token DD → Token Due-Diligence Score, Contract DD → Contract Due-Diligence Score, LP Analysis → Liquidity Pool Analysis, Kline Pattern → Token Kline Pattern. Skill IDs are unchanged.
- Renamed categories: Market Discovery, Token Due Diligence, and Wallet & Smart Money. Category IDs are unchanged.
- The demo UI shows the same Lucide icons as the Skills API `icon_url`, inlined so no remote images load.

- Skills API defaults to port 3003 and accepts `--port`, which takes precedence over `SKILL_API_PORT`; valid ports remain 1–65535.

- Descriptions, use cases, capabilities, agent prompts, chain summaries, limitations and illustrative samples for all 20 current skills now have one editable source in `catalog/skill-content.json`. API list/view expose the authored fields and `sample_output.example` while retaining generated CLI parameters and the JSON CU preview. Installable skill descriptions/instructions and the landing catalog synchronize from that source. Skill icon URLs use `#00ffa3`.

- GET `/agent/api/skills` now returns complete view data for every skill, including capabilities, agent prompts, CLI parameters and sample output, so frontends can cache the list for detail navigation. Category filters preserve the full objects and GET does not increment view/download counters.

- Skill list, view and download responses now share canonical `skill_id`, `demo_path` and advertised aliases with both demo hosts. View/download/stat accept short IDs and Price Surge spelling aliases and count them under the existing canonical ID; download now returns the skill summary and installation instructions in `data`.

- Eight token-data skill demos now open with task-specific summaries: launch screening, security controls, rolling activity, holder/trader comparisons, pool liquidity and cohort flow. Search, sorting, selection and timeline inspection replace the initial wall of tables; complete evidence remains available in disclosures, with missing values and scope limits preserved.

- Skills API `/agent/api/skills/view` now returns detail content for all 20 current skills: core capabilities, agent prompts, CLI parameter tables, demo paths and reproducible offline cost-preview samples, together with atomically updated view/download counts. Catalog schema v4 adds the detail data; deploy the matching service and catalog together. Skill-list, download and stat response shapes remain unchanged.

- Updated Trade Data and Markets reservations to 12 and 25 CU from current public endpoint documentation. New cohort reports use historical tracker buckets; rolling stats and trader rankings reject historical timestamp inputs.

- Local and browser-only demo skill filters now share Agent API category IDs, titles and public-skill counts; archived workflows are excluded consistently.

- Every current skill now states its implemented chains and evidence limits in its generated instructions and catalog usage. Added an all-skill support matrix, clarified compatibility packages, and corrected stale Solana-only guidance and retired skill installation examples.

- Workflows now own metadata, validation and planning in individual modules registered once; CLI IDs, commands, request scopes and CU accounting remain compatible.
- Agent skill packages carry their own reference documents, synchronized from canonical sources with isolated-package link checks. The `token-dd-score` executable moves into the CLI's `bin/` directory; its installed command stays unchanged.
- Public API and landing now expose one catalog of 23 skills with descriptions and usage instructions. Each skill has a generated, independently installable `SKILL.md`; four older broad packages remain available only for compatibility. Existing skill IDs, event routes and counters are preserved. Complex step plans and overlapping capabilities are recorded separately in `docs/SKILL_REVIEW.md` for maintainer review.

- Internal source documents, planning/research notes and their knowledge copies are excluded from public source and package distributions; private files remain available locally.
- Public-file checks reject tracked/internal package paths and provide a full-history check before public release.

- Package metadata now links to the repository, issues and documentation; user guides, license and changelog ship with the tarball.
- CI now covers the minimum Node version on Linux, Node 24 on Linux and Node 22 on macOS.

### Removed

- Redundant `docs/workflows/` Markdown guides and example stubs (`workflow-*.md`, `birdeye-data-skills.md`, `token-data-skills.md`, `price-surge.md`, `customer-demos.md`, `migration-audit.md`, and `import-examples/`), plus non-English (Chinese and Vietnamese) documentation sections across `docs/installation.md`, `packages/birdeye-cli/README.md`, and `packages/birdeye-cli/scripts/build-skill-review.mjs`; canonical per-skill documentation now lives once in English under `packages/birdeye-skills/skills/<id>/SKILL.md` and `packages/birdeye-skills/skills/<id>/references/`.
- The bundled Birdeye documentation snapshot keeps only pages published in the docs site navigation (298 pages, all 113 API contracts). Hidden, draft and copied pages are no longer bundled or searchable, and `knowledge:sync` now applies the same rule.
- Markdown workflow imports no longer turn shell commands into suggested endpoints or built-in recipes. Import a Birdeye workflow JSON manifest or a Birdeye Data Skills document for an executable plan; imports saved earlier keep their recipes.
- The `birdeye-market`, `birdeye-portfolio` and `birdeye-token` compatibility packages are no longer in `skills/`. They were not in the catalog; use the current skills instead. Their `case` commands still run.
- GitHub Actions workflows are no longer part of the repository. Run the checks in [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/releasing.md](docs/releasing.md) locally.

### Fixed

- Top Trader Analysis runs with its default settings. Choosing it set **Maximum page rows** to 20 while the skill allows at most 10, so Run research was blocked by a browser tooltip with no message in the page. Each skill now starts within its own row cap.

- Research form address handling: in browser storage mode an invalid address now shows the validator's message, such as "Use a Solana address, not a token symbol.", instead of raw issue JSON, and the error no longer pushes **CLI command** beside it. With the address empty, the estimate line asks you to fill in the address field instead of showing a CU estimate and budget warning next to a disabled Run button. Token skills and wallet skills keep separate addresses, so a token address is never sent to a wallet skill, and each address survives skills without an address field and Back/Forward. Going Back or Forward between tabs clears the previous tab's error.

- Header tabs have their own URLs: Demos, Usage & credits and Settings add `?view=demos`, `?view=usage` or `?view=settings` to the current page, so they can be linked, reloaded and left with Back without clearing the research form. The browser tab title names the open skill or tab.
- Price Surge Screen shows Chain, Surge interval and minimum/maximum market cap in the research form; previously these were only reachable under API steps. USD amount fields in skill settings accept decimals.
- Number fields in the research form can be cleared with Backspace. Clearing one left a `0`, so typing 20 showed `020`, and fields with a default such as **Top holder wallets** snapped back to it and kept its first digit. A cleared field now stays empty, shows its default as a placeholder and uses that default when the skill runs.

- Price Surge Screen runs in the demo now show their results: ranked surging tokens with price change, liquidity and key metrics, a selectable token detail, and every excluded token with its reasons. Previously the screen produced findings the UI did not render, leaving an empty Research findings section.

- AI provider errors now include the provider's own JSON error message (bounded, with the configured key redacted) instead of only the HTTP status, so unsupported parameters or unknown models can be diagnosed from Settings and chat.

- Keys saved in Settings now reach other open tabs and browsers sharing the local workspace when they are shown or focused, instead of requiring a reload. The save confirmation says the keys are active immediately, and focus refreshes keep unsaved AI settings edits.

- Browser preview startup now reports `ADDRESS_IN_USE` with the occupied bind address and recovery instructions instead of a generic `INTERNAL_ERROR` when another process already uses the port.

- Selecting a skill or switching to a category with a different selected skill now updates the demo URL. Browser Back/Forward restores the skill and its category without reloading the workspace or creating duplicate history entries.

- Demo preview on port 8787 now opens current skills directly via `/<skill-id>` in browser and SQLite modes. Short skill IDs and Price Surge Screen aliases redirect to the canonical skill URL, preserving query parameters; unknown routes remain 404.

- Smart Money Profile and legacy wallet workflows now use one trade time cursor instead of the invalid two-bound request. Net-worth history sends and validates UTC `YYYY-MM-DD HH:mm:ss` values instead of Unix strings.
- Token Security Check, Token DD, Contract DD and RugCheck Audit now share Solana authority normalization: explicit null authorities mean inactive, missing/malformed values remain unknown, and mint evidence falls back to `ownerAddress` instead of requiring an absent `mintable` field. Reports disclose the interpretation basis.

- Landing and embedded documentation use a green design system with neutral charcoal surfaces, replacing the incorrectly inherited blue console palette.
- Workflow import tests no longer require an untracked `birdeye-data-skills` checkout.
- The lockfile includes esbuild packages for all supported platforms, so `npm ci` succeeds from a clean checkout.
- `npm test` builds the production entrypoints first, so tests do not depend on a stale or pre-existing `dist` directory.

## Development baseline: 0.4.0 (not a tagged release)

The local checkout had no release tags or project changelog when this file was introduced on 2026-10-23. Earlier commits reused `0.4.0`; the entries below summarize observable development history and do not claim separate published releases.

### Added

- Solana data commands, CU estimates and budgets, SQLite configuration/usage/history, and a local research interface.
- Optional AI chat, bundled documentation search, MCP discovery/calls, workflow imports and live-demo recipes.
- Workflow CLI command previews and token due-diligence scoring updates.

### Fixed

- Connection codes can be reused by multiple browsers within one server session and expire on restart.
- Public URL handling supports an HTTPS reverse proxy forwarding to loopback.

See [development history](https://github.com/birdeye-so/birdeye_cli/commits/main/) for individual commits. Published versions will use dated sections and immutable `vX.Y.Z` tags; release notes must identify breaking changes, migration steps and known limitations.
