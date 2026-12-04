# Contributing

Thanks for helping improve Birdeye Data AI. Bugs and feature ideas go to [GitHub Issues](https://github.com/birdeye-so/birdeye-data/issues); security problems go through [SECURITY.md](SECURITY.md).

## How this repo is built

Most listings in this repo are **generated**, so each fact is written once:

| You want to change | Edit | Then run |
| --- | --- | --- |
| A Birdeye link (docs, dashboard, community) | `spec/links.json` | `npm run sync` |
| A package description or install command | `spec/packages.json` | `npm run sync` |
| Endpoints, parameters, responses (Birdeye shipped API changes) | nothing by hand: refresh `spec/openapi/` and the docs snapshot | `npm run spec:update`, `npm --prefix packages/birdeye-cli run knowledge:sync`, then `npm run sync` and review the diff |
| Rules every skill shares (preflight, errors, presentation, glossary) | `packages/birdeye-skills/skills/_shared/*.md` | `npm run sync` (copies them into each skill's `references/`) |
| A guide (getting started, cost and credits) | `docs/*.md` | nothing |
| A skill's text, inputs or limits | `packages/birdeye-cli/src/workflows/*`, `packages/birdeye-cli/catalog/skill-content.json` | `npm --prefix packages/birdeye-cli run skills:sync`, then `npm run sync` |
| CLI behavior | `packages/birdeye-cli/` ([CLI contributing guide](packages/birdeye-cli/CONTRIBUTING.md)) | its tests, then `npm run sync` |
| Hand-written prose in a README or `AGENTS.md` | the file, outside `<!-- BEGIN GENERATED -->` blocks | `npm run sync` |

Do not edit `spec/*.json` (except `links.json`, `packages.json`), `spec/README.md`, `docs/api/`, `docs/websocket/`, `packages/birdeye-skills/skills/` (except `_shared/`), `llms.txt`, `llms-full.txt` or any generated block by hand: `npm run sync` overwrites them and CI (`npm run check`) fails when they drift.

## Local checks

Requires Node.js ≥ 22.16.

```bash
npm --prefix packages/birdeye-cli ci && npm --prefix packages/birdeye-cli run build   # sync reads the built CLI
npm run sync     # regenerate
npm run check    # what CI runs
npm test         # sync unit tests + skill structure tests
BIRDEYE_ROUTING_EVAL=1 node --test packages/birdeye-skills/tests/routing.llm.test.mjs   # optional: Claude picks each skill (needs @anthropic-ai/sdk and an Anthropic key)
```

## Pull requests

One focused change per PR. Fill in the PR template, keep API keys and private data out of examples and logs, and update `packages/birdeye-cli/CHANGELOG.md` for any CLI change. By contributing you agree your work is released under the [MIT License](LICENSE) and you follow the [Code of Conduct](CODE_OF_CONDUCT.md).
