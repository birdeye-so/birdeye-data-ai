# Contributing

Thanks for helping improve Birdeye Data AI. Bugs and feature ideas go to [GitHub Issues](https://github.com/birdeye-so/birdeye-data-ai/issues); security problems go through [SECURITY.md](SECURITY.md).

## How this repo is built

Most listings in this repo are **generated**, so each fact is written once:

| You want to change | Edit | Then run |
| --- | --- | --- |
| A Birdeye link (docs, dashboard, community) | `spec/links.json` | `npm run sync` |
| A package description or install command | `spec/packages.json` | `npm run sync` |
| Endpoints, parameters, responses (Birdeye shipped API changes) | nothing by hand: refresh `spec/openapi/` and the docs snapshot in `spec/pricing/` | `npm run spec:update`, `npm --prefix packages/birdeye-cli run knowledge:sync`, then `npm run sync` and review the diff |
| Rules every skill shares (preflight, errors, presentation, glossary) | `packages/birdeye-skills/skills/_shared/*.md` | `npm --prefix packages/birdeye-cli run skills:sync`, then `npm run sync` (copies them into each skill's `references/`) |
| A guide (getting started, cost and credits, installation, usage, internal API, glossary) | `docs/*.md` (except generated `docs/skill-support.md`) | `npm --prefix packages/birdeye-cli run catalog:sync`, then `npm run sync` (`docs/internal-api.md` feeds skill references and website catalogs) |
| A skill's text, formulas, inputs or limits | `packages/birdeye-cli/src/workflows/*`, `packages/birdeye-cli/scripts/lib/skill-specs/*`, `packages/birdeye-skills/content/skill-content.json` | `npm --prefix packages/birdeye-cli run catalog:sync` (writes `SKILL.md`, `skill.json`, `references/details.md` into `packages/birdeye-skills/skills/`, `docs/skill-support.md`, and app catalogs), then `npm run sync` |
| CLI behavior | `packages/birdeye-cli/` ([CLI development](#cli-development)) | its tests, then `npm run sync` |
| The landing page or Skills API | `apps/landing/`, `apps/skills-api/` | `npm --prefix packages/birdeye-cli run catalog:sync` |
| Hand-written prose in a README or `AGENTS.md` | the file, outside `<!-- BEGIN GENERATED -->` blocks | `npm run sync` |

Do not edit `spec/*.json` (except `links.json`, `packages.json`), `spec/README.md`, `docs/api/`, `docs/websocket/`, `docs/skill-support.md`, `packages/birdeye-skills/skills/` (skill sources come from `skills:sync`; `_shared/` is hand-written), `llms.txt`, `llms-full.txt` or any generated block by hand: `npm run sync` overwrites them and CI (`npm run check`) fails when they drift.

## Local checks

Requires Node.js ≥ 22.16.

```bash
npm --prefix packages/birdeye-cli ci && npm --prefix packages/birdeye-cli run build   # sync reads the built CLI
npm run sync     # regenerate
npm run check    # what CI runs
npm test         # sync unit tests + skill structure tests
BIRDEYE_ROUTING_EVAL=1 node --test packages/birdeye-skills/tests/routing.llm.test.mjs   # optional: Claude picks each skill (needs @anthropic-ai/sdk and an Anthropic key)
```

## CLI development

See [Skills and execution](docs/architecture.md) before adding a skill or catalog consumer. Run these from `packages/birdeye-cli/`:

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run check:changelog
npm run check:public
npm run test:package
```

Use Node >=22.16.0. `npm test` builds production entrypoints through `pretest` before compiling/running the test suite. Tests must run from a clean checkout without API keys or sibling repositories. Keep test documents/fixtures in `packages/birdeye-cli/tests/fixtures` or create them in a temporary directory. Do not add real credentials or live paid calls to the default test suite.

For browser coverage, install Chrome/Chromium and set `CHROME_PATH` to its executable if it is not at the default macOS Chrome path:

```bash
CHROME_PATH=/path/to/chrome npm run test:browser
CHROME_PATH=/path/to/chrome npm run test:demos:browser
```

These browser scripts use fixture providers. They are not part of `npm test`; record whether they ran when changing UI behavior.

### Every CLI update needs a changelog entry

Update [CHANGELOG.md](CHANGELOG.md) in the same pull request as CLI code, dependencies, documentation or CI changes. Add a concise entry under **Unreleased**, grouped under Added, Changed, Deprecated, Removed, Fixed or Security. Explain what users/maintainers can observe and any migration action. Do not dump commit messages or create a dated release section before release preparation.

The changelog check compares a base commit with the current checkout and fails if repository changes do not include a changelog edit. Run it before opening a PR:

```bash
npm run check:changelog
npm run check:changelog -- --base origin/main
```

The base comparison uses committed changes; run it after making your local commit. The content check reads the working tree.

### CLI pull requests

Describe the problem, changed behavior and checks actually run. Update usage docs when commands, defaults, errors, costs or configuration change. Include regression coverage for behavior changes. Preserve JSON output, credential redaction and offline/no-charge planning. Keep unrelated formatting and generated snapshot changes separate from the requested change. Run `npm run format` before committing; `npm run lint` must pass.

Before sharing logs, redact keys, provider credentials, connection codes, cookies and private research data. Release instructions are in [docs/releasing.md](docs/releasing.md).

Internal source documents, plans and research notes must stay in ignored local directories. Never force-add them, paste them into public guides, or include them in generated knowledge/catalog files. Run `npm run check:public` before submitting a PR.

## Pull requests

One focused change per PR. Fill in the PR template, keep API keys and private data out of examples and logs, and update [CHANGELOG.md](CHANGELOG.md) for any CLI change. By contributing you agree your work is released under the [MIT License](LICENSE) and you follow the [Code of Conduct](CODE_OF_CONDUCT.md).
