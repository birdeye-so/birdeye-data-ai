@AGENTS.md

## Claude Code specifics

Everything in `AGENTS.md` applies. Claude-only setup:

**Plugin (skills + MCP in one step).** Skills still need `birdeye-cli` on `PATH` (install line in `AGENTS.md`).

```text
/plugin marketplace add birdeye-so/birdeye-data-ai
/plugin install birdeye@birdeye-data-ai
```

The plugin's MCP config reads `${BIRDEYE_API_KEY}`, so export it before starting Claude Code. Sources: [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json), [`packages/birdeye-skills/.claude-plugin/plugin.json`](packages/birdeye-skills/.claude-plugin/plugin.json), [`packages/birdeye-skills/.mcp.json`](packages/birdeye-skills/.mcp.json).

**MCP only.**

```bash
claude mcp add --transport http birdeye https://mcp.birdeye.so/mcp --header "x-api-key: $BIRDEYE_API_KEY"
```

Check with `/mcp`: `birdeye` should be connected with Birdeye tools listed. `401 Unauthorized.` means the variable was empty when the server was added or Claude Code started; export it and restart. Claude Desktop and other clients: [`packages/birdeye-mcp/README.md`](packages/birdeye-mcp/README.md).

**Skills only.** `npx skills@1.10.0 add https://github.com/birdeye-so/birdeye-data-ai/tree/main/packages/birdeye-skills/skills --global`, or copy folders from `packages/birdeye-skills/skills/` into `~/.claude/skills/`.

**In this repo.** Run `npm run sync` after editing `spec/`, skill sources (`packages/birdeye-cli/src/workflows/`, `packages/birdeye-skills/content/`, then `npm --prefix packages/birdeye-cli run skills:sync`) or `packages/birdeye-skills/skills/_shared/`, then `npm test` and `npm run check`. Never commit `.env` files or API keys.
