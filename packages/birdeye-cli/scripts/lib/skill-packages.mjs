import {
  readFile,
  readdir,
  mkdir,
  writeFile,
  realpath,
} from "node:fs/promises";
import { resolve, relative, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  loadSkillRuntime,
  publicSkill,
  sharedSkillLimitations,
} from "./skill-runtime.mjs";
import { skillContent, validateSkillContent } from "./skill-content.mjs";
import { skillDetails } from "./skill-details.mjs";
import { getSkillSpec } from "./skill-specs.mjs";
import { birdeyeEndpoints } from "./birdeye-endpoints.mjs";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const repo = resolve(root, "../..");
export const apps = resolve(repo, "apps");
// Skills are published from birdeye-skills; this CLI only generates them.
export const skillsRoot = resolve(repo, "packages/birdeye-skills/skills");
// Definitions and catalogs use logical paths: skills/* in birdeye-skills, docs/* at the repository root.
export const sourcePath = (path) =>
  path.startsWith("skills/")
    ? resolve(skillsRoot, path.slice("skills/".length))
    : resolve(repo, path);
// scripts/sync.mjs in the repository root appends this section to each generated SKILL.md.
export const syncedSection = "\n\n## API calls, cost and plan\n";

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
const manifestSchema = z
  .object({
    category: slug,
    resources: z.record(z.string(), z.string()).default({}),
    legacy: z.boolean().default(false),
    generated: z.boolean().default(false),
  })
  .strict();

function field(text, name) {
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
  const value = frontmatter
    ?.match(new RegExp(`^${name}:\\s*(.+)$`, "m"))?.[1]
    ?.replace(/^['"]|['"]$/g, "");
  if (!value) throw new Error(`Missing skill frontmatter field: ${name}`);
  return value;
}

function contained(parent, path) {
  const suffix = relative(parent, path);
  return (
    suffix &&
    suffix !== ".." &&
    !suffix.startsWith(`..${sep}`) &&
    !suffix.startsWith(sep)
  );
}

const cell = (value) =>
  String(value ?? "")
    .replaceAll("|", "\\|")
    .replaceAll("\n", "<br>");

function formatDefault(value) {
  if (value === null || value === undefined) return "None";
  if (typeof value === "object") return `\`${JSON.stringify(value)}\``;
  if (typeof value === "string" && value.includes(" ")) return value;
  return `\`${value}\``;
}

function renderSkillMarkdown({
  skill,
  definition,
  content,
  detail,
  spec,
  hasResearchApi,
}) {
  const cliRecipe =
    skill.id === "skill-price-surge"
      ? "`birdeye-cli price-surge`"
      : skill.id === "skill-token-dd-score"
        ? "`birdeye-cli case skill-token-dd-score` (or `token-dd-score`)"
        : `\`birdeye-cli case ${skill.id}\``;
  const chains = content.supported_chains
    .map((chain) => `\`${chain}\``)
    .join(", ");

  const inputsRows = detail.cli_parameters
    .map(
      (param) =>
        `| \`${cell(param.param)}\` | ${param.required ? "Yes" : "No"} | ${cell(formatDefault(param.default))} | ${cell(param.values)} |`,
    )
    .join("\n");

  const pipelineRows = spec.pipeline
    .map(
      (row) =>
        `| ${cell(row.step)} | ${cell(row.operation)} | ${cell(row.inputFrom)} | ${cell(row.extracts)} | ${cell(row.feedsInto)} | ${cell(row.mode)} | ${cell(row.cu)} |`,
    )
    .join("\n");

  const modeRows = spec.modes
    .map(
      (row) =>
        `| ${cell(row.mode)} | ${cell(row.calls)} | ${cell(row.cu)} | ${cell(row.evidence)} |`,
    )
    .join("\n");

  const matrixHeader = `| Step | ${spec.modeMatrix.columns.map(cell).join(" | ")} | Consequence when skipped |\n| --- | ${spec.modeMatrix.columns.map(() => ":---:").join(" | ")} | --- |`;
  const matrixRows = spec.modeMatrix.rows
    .map(
      (row) =>
        `| ${cell(row.step)} | ${row.cells.map(cell).join(" | ")} | ${cell(row.consequence)} |`,
    )
    .join("\n");

  const rescoreSection =
    skill.id === "skill-token-dd-score"
      ? `\n4. **Re-score saved evidence locally (0 API calls, 0 CU)**:\n   \`\`\`bash\n   birdeye-cli case skill-token-dd-score --rescore <RUN_ID_OR_FULL_JSON_PATH> --dd-mode advanced --top-n 25\n   \`\`\`\n   Local re-scoring recalculates pillar weights, \`--top-n\`, or \`--liq-candles\` against stored SQLite evidence without network traffic, and writes a new zero-CU run record.`
      : `\n4. **Inspect or audit without re-fetching (0 CU)**:\n   Review full untruncated evidence from the local SQLite store via \`birdeye-cli history\` or check session spend via \`birdeye-cli usage\` instead of repeating paid API calls.`;

  const httpApiNote = hasResearchApi
    ? `\n\nFor standalone HTTP automation via \`birdeye-api\` (\`POST ${skill.id === "skill-price-surge" ? "/price-surge" : "/token-dd"}\` with caller-supplied \`X-API-KEY\`), read [references/internal-api.md](references/internal-api.md). Terminal usage runs in-process and needs no background server.`
    : "";

  const workedCommand = skill.usage.run_command
    .replace("<SOLANA_ADDRESS>", "pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn")
    .replace(
      "<WALLET_1,WALLET_2>",
      "FtFtF8iamFC3gCv5VYUTBd1G4r1XEc1TbcHyuy6hkJPQ,4aWgCnEDx7YnriGShBxSRRNjy6RN8wZrMQGHgzA8sH4M",
    );

  const referenceRows = [
    [
      "[references/details.md](references/details.md)",
      "Read when verifying official Birdeye endpoint contracts, exact mathematical derivations, edge-case rules, or JSON output paths.",
    ],
    [
      "[references/preflight.md](references/preflight.md)",
      "Read when setting up credentials, estimating CU, enforcing `--max-cu`, or sharing a multi-command `workflow create` budget.",
    ],
    [
      "[references/presentation.md](references/presentation.md)",
      "Read when formatting percentages, missing/unknown fields, overlapping windows, or pagination disclosures.",
    ],
    [
      "[references/errors.md](references/errors.md)",
      "Read when handling exit code `5` (`partial`), `CU_BUDGET_EXCEEDED`, `RATE_LIMIT`, or upstream HTTP errors.",
    ],
    [
      "[references/glossary.md](references/glossary.md)",
      "Read when clarifying Birdeye terms (CU, BDS plan tiers, x402, cohort labels, authorities, and FDV).",
    ],
  ];
  if (hasResearchApi) {
    referenceRows.push([
      "[references/internal-api.md](references/internal-api.md)",
      "Read when integrating the standalone `birdeye-api` HTTP wrapper (`X-API-KEY` forwarding, snake_case inputs, and partial HTTP 200 responses).",
    ]);
  }

  return `---
name: ${skill.id}
description: ${JSON.stringify(skill.description)}
---

<!-- Generated from src/workflows/${skill.id}/definition.ts, packages/birdeye-skills/content/skill-content.json, and scripts/lib/skill-specs.mjs; run npm run skills:sync. -->

# ${skill.title}

${spec.mechanism}

- **Runtime requirement**: Requires the separately installed \`birdeye-cli\` (Node.js >=22.16) and configured Birdeye credentials.
- **Executable CLI recipe**: ${cliRecipe}
- **Supported chains**: ${chains}

## Concept and core capabilities

${spec.concept}

### Core capabilities

${content.core_capabilities.map((item) => `- ${item}`).join("\n")}

## When to use and not for

### Use when

${spec.useWhen.map((item) => `- ${item}`).join("\n")}

### Disambiguation

${spec.disambiguation}

### Not for

${spec.notFor.map((item) => `- ${item}`).join("\n")}

## Preflight

1. Verify local CLI credentials before any live call: \`birdeye-cli config show --short\` (\`birdeyeConfigured: true\`).
2. Preview the exact step plan and CU reservation offline at 0 CU: \`${skill.usage.preview_command}\`.
3. Choose the narrowest mode that answers the question and pass \`--max-cu <CU_BUDGET>\` (ask the user first if \`estimatedCu\` exceeds their budget).

See [references/preflight.md](references/preflight.md) for credential setup and multi-command \`workflow create\` session caps.

## Inputs

| Parameter | Required | Default | Allowed values and notes |
| --- | :---: | --- | --- |
${inputsRows}

## Execution flow, modes, and cost

### Pipeline at a glance

| Step | Operation / endpoint | Input from | Extracts / computes | Feeds into | Mode | CU |
| --- | --- | --- | --- | --- | --- | ---: |
${pipelineRows}

- **Total CU by mode**: ${spec.totalCuNote}
- **Stop rule**: ${spec.stopRule}

### Modes and cost

| Mode | Max API calls | Planned CU | Evidence produced |
| --- | --- | --- | --- |
${modeRows}

### Mode by step matrix

${matrixHeader}
${matrixRows}

### Cost and budget

${spec.budgetNotes}${httpApiNote}

## How to run

1. **Estimate cost (0 API calls, 0 CU)**:
   \`\`\`bash
   ${skill.usage.preview_command}
   \`\`\`
2. **Confirm budget if needed**: when \`estimatedCu\` exceeds the user's explicit cap or switches into multi-subject hydration, state the call count and planned CU and confirm before spending credits.
3. **Execute with an explicit CU cap**:
   \`\`\`bash
   ${skill.usage.run_command} --max-cu <CU_BUDGET>
   \`\`\`${rescoreSection}

Use \`birdeye-cli ${skill.id === "skill-price-surge" ? "price-surge" : `case ${skill.id}`} --help\` from any directory to inspect all flags.

## Conclusion logic

**${spec.conclusionVariant}**

${spec.conclusionSummary}

Full step-by-step contracts, edge-case derivations, and official Birdeye endpoint documentation live in [references/details.md](references/details.md).

## Output and presentation

### What the answer must contain

Read the JSON envelope in this order: \`meta.coverage\` and \`data.status\` (\`"complete-for-requested-scope"\` on exit code \`0\`, or \`"partial"\` on exit code \`5\` when any check or step is incomplete), \`data.missing\`, \`data.skillAnalysis.findings\` (or \`data.rows\` on Price Surge / \`data.metrics\`), and \`meta.cu\`.

${spec.answerChecklist.map((item) => `- ${item}`).join("\n")}

### Display template

${spec.displayTemplate}

### Worked example

Illustrative example command and condensed output (values below are documentation illustrations from \`packages/birdeye-skills/content/skill-content.json\`, not live market quotes):

\`\`\`bash
${workedCommand} --max-cu 300
\`\`\`

\`\`\`text
${content.sample_output.output}
\`\`\`

**How to read this output**: ${spec.workedInterpretation}

## Rules and what this result does not prove

### Presentation rules

Follow [references/presentation.md](references/presentation.md) alongside these skill-specific rules:

${spec.skillRules.map((item) => `- ${item}`).join("\n")}

### What this result does not prove

${spec.doesNotProve.map((item) => `- ${item}`).join("\n")}

## Supported chains, limitations, and errors

Supported chains in this CLI: ${chains}. Broader upstream Birdeye network coverage does not enable extra chains for this skill.

### Key limitations

${content.limitations.map((item) => `- ${item}`).join("\n")}

### Execution notes

${definition.limitations.map((item) => `- ${item}`).join("\n")}

${sharedSkillLimitations}

### Skill-specific errors

${spec.skillErrors.map((item) => `- ${item}`).join("\n")}

For exit codes (\`0\`, \`2\`, \`3\`, \`4\`, \`5\`), rate-limit handling, and ledger uncertainty reconciliation, read [references/errors.md](references/errors.md).

## Related skills and references

### Related skills

| Skill | When to switch |
| --- | --- |
${spec.related.map((row) => `| ${cell(row.skill)} | ${cell(row.whenToUse)} |`).join("\n")}

### References

| File | When to read |
| --- | --- |
${referenceRows.map(([file, when]) => `| ${file} | ${cell(when)} |`).join("\n")}
`;
}

function renderDetailsMarkdown({ skill, spec, hasResearchApi }) {
  const uniqueOps = [
    ...new Set(spec.stepDetails.map((step) => step.operation)),
  ];
  const endpointRows = uniqueOps
    .map((op) => {
      const info = birdeyeEndpoints[op];
      if (!info)
        throw new Error(`Unknown Birdeye operation in ${skill.id}: ${op}`);
      return `| \`${op}\` | \`${info.method} ${info.path}\` | [${info.docTitle}](${info.docUrl}) | ${cell(info.cliCuNote)} | ${cell(info.upstreamCuNote)} |`;
    })
    .join("\n");

  const stepBlocks = spec.stepDetails
    .map((step) => {
      const info = birdeyeEndpoints[step.operation];
      return `### ${step.step}

- **CLI operation & wire endpoint**: \`${step.operation}\` (\`${info.method} ${info.path}\`)
- **Official Birdeye reference**: [${info.docTitle}](${info.docUrl})
- **Active mode & max calls**: ${step.mode}; max calls per run: ${step.maxCalls}
- **CU reservation**: ${info.cliCuNote} *(upstream: ${info.upstreamCuNote})*
- **Request parameters**: ${step.paramsSummary}
- **Extracted fields & units**: ${step.extractsAndUnits}
- **Missing or failure behavior**: ${step.failureBehavior}`;
    })
    .join("\n\n");

  const localSummary = spec.conclusionSummary.replaceAll(
    "[references/details.md](references/details.md)",
    "[the extended notes below](#extended-notes-and-edge-cases)",
  );

  const fieldRows = spec.fieldsDictionary
    .map(
      (row) =>
        `| ${cell(row.path)} | ${cell(row.type)} | ${cell(row.meaning)} |`,
    )
    .join("\n");

  const companionLinks = [
    "- [../SKILL.md](../SKILL.md): quick operational guide, mode matrix, and display template.",
    "- [preflight.md](preflight.md): credential check, `--estimate-cu`, and `--max-cu` session budgeting.",
    "- [presentation.md](presentation.md): unit, `null`-preservation, and window-isolation rules.",
    "- [errors.md](errors.md): CLI exit codes, application error codes, and upstream HTTP statuses.",
    "- [glossary.md](glossary.md): Birdeye Data terms, plan tiers, and metric definitions.",
  ];
  if (hasResearchApi) {
    companionLinks.push(
      "- [internal-api.md](internal-api.md): standalone `birdeye-api` HTTP server contract and `X-API-KEY` header forwarding.",
    );
  }

  return `<!-- Generated from src/workflows/${skill.id}/definition.ts and scripts/lib/skill-specs.mjs; run npm run skills:sync. -->

# ${skill.title}: API, Mathematical, and Field Reference

Companion reference for [../SKILL.md](../SKILL.md) (\`${skill.id}\`).

## Official Birdeye API endpoints and CU pricing

All endpoint paths, parameters, and Compute Unit (CU) models below are verified against official Birdeye Data Services documentation:
- [What is Compute Unit Cost](https://data.birdeye.so/docs/guides/what-is-compute-unit-cost)
- [Dynamic Compute Unit Cost](https://data.birdeye.so/docs/guides/compute-unit-cost/dynamic-compute-unit-cost)
- [Error Handling](https://data.birdeye.so/docs/guides/error-handling)

| CLI operation | HTTP endpoint | Official Birdeye documentation | CLI reservation | Upstream Birdeye CU rule |
| --- | --- | --- | --- | --- |
${endpointRows}

## Step-by-step specification

${stepBlocks}

## Complete derivations and rules

**${spec.conclusionVariant}**

${localSummary}

## Extended notes and edge cases

${spec.deepConclusion}

## Output field dictionary

### Envelope invariants

- \`schemaVersion\`: integer \`1\`.
- \`data.status\` and \`meta.coverage\`: \`"complete-for-requested-scope"\` (CLI exit code \`0\`) when every planned step and required check succeeded, or \`"partial"\` (CLI exit code \`5\`) when any step failed, returned empty, truncated pages, or left required observations unknown. Always parse stdout JSON on exit code \`5\`.
- \`data.missing\`: array explaining every skipped, truncated, or unavailable step or metric.
- \`meta.retrievedAt\`: ISO-8601 UTC retrieval timestamp.
- \`meta.cu\`: local SQLite ledger reservation summary (\`attempts\`, \`estimatedCu\`, \`uncertainCu\`).
- \`--short\` behavior: compacts large raw \`data.sources\` arrays to 5 preview items on stdout (\`meta.outputTruncation\`) while preserving full derived findings and full SQLite history.

### Skill-specific fields

| JSON path | Type | Meaning |
| --- | --- | --- |
${fieldRows}

## Companion files in this package

${companionLinks.join("\n")}
`;
}

export async function skillPackages() {
  const entries = await readdir(skillsRoot, { withFileTypes: true });
  const packages = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
    const directory = resolve(skillsRoot, entry.name);
    const raw = await readFile(resolve(directory, "SKILL.md"), "utf8");
    const id = slug.parse(field(raw, "name"));
    if (id !== entry.name)
      throw new Error(`Skill name must match directory: ${entry.name}`);
    const manifest = manifestSchema.parse(
      JSON.parse(await readFile(resolve(directory, "skill.json"), "utf8")),
    );
    packages.push({
      id,
      title: id,
      description: field(raw, "description"),
      category: manifest.category,
      source: `skills/${id}/SKILL.md`,
      directory,
      resources: manifest.resources,
      legacy: manifest.legacy,
      generated: manifest.generated,
    });
  }
  return packages;
}

export async function syncSkillPackages({ check = false } = {}) {
  const runtime = await loadSkillRuntime();
  const definitions = runtime
    .workflowCatalog()
    .filter((item) => item.family !== "legacy");
  validateSkillContent(definitions);

  for (const definition of definitions) {
    const skill = publicSkill(definition, { includeSupport: false });
    const content = skillContent(skill.id);
    const detail = skillDetails(definition, runtime);
    const spec = getSkillSpec(skill.id);
    const directory = resolve(skillsRoot, skill.id);
    const hasResearchApi = [
      "skill-price-surge",
      "skill-token-dd-score",
    ].includes(definition.kind);

    const resources = {
      "references/preflight.md":
        "packages/birdeye-skills/skills/_shared/preflight.md",
      "references/errors.md":
        "packages/birdeye-skills/skills/_shared/errors.md",
      "references/presentation.md":
        "packages/birdeye-skills/skills/_shared/presentation.md",
      "references/glossary.md":
        "packages/birdeye-skills/skills/_shared/glossary.md",
      ...(hasResearchApi
        ? { "references/internal-api.md": "docs/internal-api.md" }
        : {}),
    };

    const instructions = renderSkillMarkdown({
      skill,
      definition,
      content,
      detail,
      spec,
      hasResearchApi,
    });
    const detailsMarkdown = renderDetailsMarkdown({
      skill,
      spec,
      hasResearchApi,
    });
    const manifest =
      JSON.stringify(
        { category: skill.category, generated: true, resources },
        null,
        2,
      ) + "\n";

    for (const [name, expected] of [
      ["SKILL.md", instructions],
      ["references/details.md", detailsMarkdown],
      ["skill.json", manifest],
    ]) {
      const path = resolve(directory, name);
      let previous;
      try {
        previous = await readFile(path, "utf8");
      } catch {}
      if (
        name === "SKILL.md"
          ? previous?.split(syncedSection)[0].trimEnd() === expected.trimEnd()
          : previous === expected
      )
        continue;
      if (check)
        throw new Error(
          `Stale generated skill: ${skill.id}/${name}; run npm run skills:sync`,
        );
      // Never overwrite a separately authored package with a colliding ID.
      if (
        name === "SKILL.md" &&
        previous &&
        !previous.includes("<!-- Generated from src/workflows/")
      )
        throw new Error(
          `Skill ID collides with a maintained package: ${skill.id}`,
        );
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, expected);
    }
  }

  const supportPath = sourcePath("docs/skill-support.md");
  const support = `# Skill chain support and limitations

<!-- Generated from workflow definitions by npm run skills:sync. -->

This matrix describes the skills implemented by \`birdeye-cli\`, not every network supported upstream by Birdeye Data Services. Checked against the execution definitions and request catalog on 2026-10-28. The public catalog contains ${definitions.length} current skills; one legacy instruction package remains for compatibility.

${sharedSkillLimitations}

## Current skills

| Skill | Supported chains in this CLI | Limitations |
| --- | --- | --- |
${definitions.map((item) => `| [${item.title}](../packages/birdeye-skills/skills/${item.kind}/SKILL.md) (\`${item.kind}\`) | ${item.supportedChains.map((chain) => `\`${chain}\``).join(", ")} | ${item.limitations.map(cell).join("<br><br>")} |`).join("\n")}

## Compatibility packages

Maintained compatibility packages sit outside the current public catalog. Their full research procedures remain Solana-only, and individual raw operation exceptions do not extend an entire package's chain support.

| Package | Supported chain | Limits and current alternative |
| --- | --- | --- |
| [token-duediligence](../packages/birdeye-skills/skills/token-duediligence/SKILL.md) | \`solana\` | Compatibility entrypoint for Token Due-Diligence Score; identical mode, coverage, provisional liquidity-CU, and re-score limits to \`skill-token-dd-score\`. |

Older \`case\` recipes remain callable on Solana for compatibility and are not separately installable current skills. In particular, \`token-research\` is a legacy case ID rather than an installable skill directory.

## Endpoint support versus skill support

\`birdeye-cli cases --short\` reports each current skill's \`supportedChains\` and \`limitations\`. \`birdeye-cli capabilities --short\` reports the implemented \`chains\` for each raw operation, where singular \`chain\` is the default. \`birdeye-cli chains\` summarizes implemented chains and scope; \`chains --refresh\` queries Birdeye's wider network list without enabling extra CLI skill support. Imported workflows and legacy demo recipes remain Solana-only.

The raw \`market.token-list\`, \`token.security\`, and \`token.top-traders\` operations support the five Price Surge chains (\`solana\`, \`bsc\`, \`base\`, \`ethereum\`, \`robinhood\`). Other raw operations remain Solana-only. Use a 20-byte \`0x\` contract address on EVM chains and a 32-byte Base58 address on Solana. A supported chain does not guarantee that every upstream field is populated.

[Token - List (V3)](https://data.birdeye.so/docs/data-api/tokenmarket-list/get-defi-v3-token-list) documents additional networks outside this implementation, excluding Arbitrum. [Token - Holder Profile](https://data.birdeye.so/docs/data-api/holder/get-token-v1-holder-profile) documents Robinhood as well as Solana, while this CLI's \`token.holder-profile\` operation and Price Surge holder-health step remain Solana-only. [Token - Top Traders](https://data.birdeye.so/docs/data-api/wallet-networth-pnl/get-defi-v2-tokens-top-traders) exposes Solana-specific tag and holder options. [Token - Security](https://data.birdeye.so/docs/data-api/security/get-defi-token-security) returns chain-dependent fields.

See [Price Surge skill](../packages/birdeye-skills/skills/skill-price-surge/SKILL.md), [Standalone research API](internal-api.md), [Installation](installation.md), and [Usage](usage.md) for commands and configuration.
`;

  let previousSupport;
  try {
    previousSupport = await readFile(supportPath, "utf8");
  } catch {}
  if (previousSupport !== support) {
    if (check)
      throw new Error("Stale skill support matrix; run npm run skills:sync");
    await writeFile(supportPath, support);
  }

  for (const skill of await skillPackages()) {
    for (const [target, source] of Object.entries(skill.resources)) {
      const destination = resolve(skill.directory, target);
      const origin = await realpath(sourcePath(source));
      if (
        !target.startsWith("references/") ||
        !contained(skill.directory, destination) ||
        !contained(repo, origin)
      ) {
        throw new Error(
          `Resource escapes its package/repository: ${skill.id}/${target}`,
        );
      }
      const rawOrigin = await readFile(origin, "utf8");
      const isShared = source.startsWith(
        "packages/birdeye-skills/skills/_shared/",
      );
      const strippedOrigin = rawOrigin.replace(
        /^<!-- Generated from [^\n]+ -->\r?\n\r?\n/,
        "",
      );
      const expected = isShared
        ? rawOrigin
        : `<!-- Generated from ${source}; edit the source and run npm run skills:sync. -->\n\n` +
          strippedOrigin;
      let current;
      try {
        current = await readFile(destination, "utf8");
      } catch {}
      if (current === expected) continue;
      if (check)
        throw new Error(
          `Stale skill resource: ${skill.id}/${target}; run npm run skills:sync`,
        );
      await mkdir(dirname(destination), { recursive: true });
      await writeFile(destination, expected);
    }
    await validateSkillLinks(skill.directory);
  }
}

export async function validateSkillLinks(directory) {
  directory = await realpath(directory);
  async function visit(folder) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      const path = resolve(folder, entry.name);
      if (entry.isSymbolicLink())
        throw new Error(
          `Skill packages must contain files, not symlinks: ${path}`,
        );
      if (entry.isDirectory()) {
        await visit(path);
        continue;
      }
      if (!entry.name.endsWith(".md")) continue;
      const text = await readFile(path, "utf8");
      for (const match of text.matchAll(/\]\(([^\s)]+)(?:\s+[^)]*)?\)/g)) {
        const link = match[1];
        if (/^(?:https?:|mailto:|#)/.test(link)) continue;
        const destination = resolve(
          dirname(path),
          decodeURIComponent(link.split("#")[0]),
        );
        if (!contained(directory, destination))
          throw new Error(`Skill link leaves package: ${path} -> ${link}`);
        const actual = await realpath(destination);
        if (!contained(directory, actual))
          throw new Error(
            `Skill link resolves outside package: ${path} -> ${link}`,
          );
      }
    }
  }
  await visit(directory);
}
