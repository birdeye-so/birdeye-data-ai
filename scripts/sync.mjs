#!/usr/bin/env node
// Single source of truth for every human- and agent-facing listing in this repo.
//
// Inputs (never edit the outputs by hand; edit these and run `npm run sync`):
//   spec/links.json, spec/packages.json                   hand-written
//   spec/openapi/*.json                                   pinned OpenAPI (refresh: npm run spec:update)
//   spec/pricing                                          docs snapshot: plans, chains, CU table, WebSocket pages
//   packages/birdeye-skills/skills/<id>/{SKILL.md,skill.json,references/details.md,...}
//                                                         skill sources, written by birdeye-cli `npm run skills:sync`
//   packages/birdeye-skills/content/skill-content.json    hand-written skill copy (README, examples)
//   packages/birdeye-cli/dist                             built CLI, queried for `capabilities` and skill estimates
//   packages/birdeye-skills/skills/_shared                hand-written references copied into every skill
// Outputs:
//   spec/{endpoints,websockets,skills}.json, spec/README.md, docs/api/*.md, docs/websocket/*.md,
//   packages/birdeye-skills/skills/<id>/{README.md,examples/,scripts/,references/<shared>} and the
//   "API calls, cost and plan" section of each SKILL.md, <!-- BEGIN GENERATED:x --> sections, llms.txt, llms-full.txt
//
// Usage: node scripts/sync.mjs [--check]   (--check exits 1 if any output is stale)
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseCuTable, renderApiPage, renderWsPage, table } from "./lib/render.mjs";
import { SAMPLE, SHARED, runScript, skillExamples, skillReadme, skillSection } from "./lib/skills.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CLI = "packages/birdeye-cli";
const DOCS = "spec/pricing";
const APIS = { "data-api": "Data API", "blockchain-api": "Blockchain Data API", "perps-api": "Perps Data API" };
// The hosted MCP server generates its tools from the Data API OpenAPI spec (birdeye-so/birdeye-mcp).
const MCP_SPEC = "openapi/data/openapi_docs.json";
const PLAN_ORDER = ["Standard", "Lite", "Starter", "Premium", "Business", "Enterprise"];
const SKILLS_OUT = "packages/birdeye-skills/skills";
const SKILL_CONTENT = "packages/birdeye-skills/content/skill-content.json";
const SHARED_DIR = `${SKILLS_OUT}/_shared`;
const GENERATED_DIRS = ["docs/api", "docs/websocket", SKILLS_OUT];
const MARKED = ["README.md", "AGENTS.md", "packages/birdeye-mcp/README.md", "packages/birdeye-cli/README.md", "packages/birdeye-skills/README.md"];
const FULL_ORDER = [
  "README.md",
  "AGENTS.md",
  "docs/getting-started.md",
  "docs/cost-and-credits.md",
  "docs/glossary.md",
  "packages/birdeye-mcp/README.md",
  "packages/birdeye-cli/README.md",
  "packages/birdeye-skills/README.md",
  "spec/README.md",
];

// ---------- pure helpers (unit-tested in sync.test.mjs) ----------

export function frontmatter(md) {
  const block = md.match(/^---\n([\s\S]*?)\n---/);
  const fm = {};
  for (const line of block ? block[1].split("\n") : []) {
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/); // top-level keys only
    if (kv) fm[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return fm;
}

const tab = (md, title) => md.match(new RegExp(`<Tab title="${title}">([\\s\\S]*?)</Tab>`))?.[1] ?? "";
const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/[⛓️✨]/g, "").replace(/\s+/g, " ").trim();

// Docs spell some chains inconsistently ("Bsc", "Hyperevm"); show each the way its project does.
const CHAIN_CASE = { bsc: "BSC", hyperevm: "HyperEVM", megaeth: "MegaETH", zksync: "zkSync" };
export const chainCase = (s) => s.replace(/\b(bsc|hyperevm|megaeth|zksync)\b/gi, (m) => CHAIN_CASE[m.toLowerCase()]);

export function chains(raw) {
  const text = plain(raw);
  if (!text) return "";
  return chainCase(/\ball\b/i.test(text) ? text : text.split(/[\s,]+/).filter(Boolean).join(", "));
}

export function parseEndpoint(md, rel, docsBase) {
  const fm = frontmatter(md);
  const [spec, method, path] = (fm.openapi ?? "").split(/\s+/);
  if (!method || !path) return null;
  const [api, group] = rel.split("/");
  const plans = [...tab(md, "Accessibility").matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
  return {
    id: basename(rel, ".md"),
    api: APIS[api] ?? api,
    group,
    title: fm.title,
    method,
    path,
    docs: `${docsBase}/${rel.replace(/\.md$/, "")}`,
    chains: chains(tab(md, "Chain Supported")),
    lowestPlan: PLAN_ORDER.find((p) => plans.includes(p)) ?? "",
    mcp: spec === MCP_SPEC,
  };
}

export function parseWebsocket(md, rel, docsBase) {
  const fm = frontmatter(md);
  // WS pages state chain support in free text; these are the phrasings the docs use today.
  const supported =
    md.match(/supported only on (?:the )?(.+?)(?: networks?)?\./i)?.[1] ??
    md.match(/Chain support\*\*:\s*([^<\n]+)/i)?.[1] ??
    md.match(/Only support on \*\*([^*]+)\*\*/i)?.[1] ??
    md.match(/Supported blockchains:\s*([^\n]+?)(?:,\s*etc)?\.?$/im)?.[1];
  return {
    id: basename(rel, ".md"),
    title: fm.title,
    event: fm.excerpt || md.match(/\bSUBSCRIBE_[A-Z_]+/)?.[0] || "",
    chains: supported ? chainCase(supported.trim().replace(/\.$/, "").replace(/,?\s+and\s+/, ", ")) : "",
    docs: `${docsBase}/${rel.replace(/\.md$/, "")}`,
  };
}

// "## Websocket" section of the CU guide: "- [SUBSCRIBE_X](...) and [SUBSCRIBE_Y](...) - `0.0015`".
export function parseCupb(md) {
  const section = md.split(/^## Websocket/m)[1] ?? "";
  const out = {};
  for (const line of section.split("\n")) {
    const value = line.match(/ - `([\d.]+)`\s*$/)?.[1];
    if (value) for (const [ev] of line.matchAll(/SUBS?CRIBE_[A-Z_]+/g)) out[ev.replace(/^SUBCRIBE_/, "SUBSCRIBE_")] = Number(value);
  }
  return out;
}

// One readable cell for a group of endpoints whose chain support differs.
export function chainSummary(values) {
  const set = [...new Set(values.filter(Boolean))];
  if (set.length <= 1) return set[0] ?? "";
  const isMulti = (c) => /\ball\b|SVM|EVM/i.test(c);
  const limited = [...new Set(set.filter((c) => !isMulti(c)).flatMap((c) => c.split(", ")))];
  if (!set.some(isMulti)) return limited.join(", ");
  if (!limited.length) return "Multi-chain";
  return limited.length === 1 ? `Multi-chain; some endpoints ${limited[0]}-only` : "Multi-chain; varies by endpoint";
}

export const highestPlan = (plans) => PLAN_ORDER[Math.max(-1, ...plans.map((p) => PLAN_ORDER.indexOf(p)))] ?? "";

export function fill(text, name, body, file) {
  const re = new RegExp(`(<!-- BEGIN GENERATED:${name} -->\\n)[\\s\\S]*?(<!-- END GENERATED:${name} -->)`);
  if (!re.test(text)) throw new Error(`${file}: missing <!-- BEGIN GENERATED:${name} --> marker`);
  return text.replace(re, (_, open, close) => `${open}${body.trimEnd()}\n${close}`); // fn form: body may contain "$"
}

const banner = "<!-- Generated by scripts/sync.mjs from spec/. Do not edit by hand; run `npm run sync`. -->";
// sync appends this section to each generated SKILL.md; birdeye-cli `skills:sync` owns everything above it.
const SKILL_SECTION = "\n\n## API calls, cost and plan\n";
// Files sync writes into each skill folder; everything else there is source and passes through unchanged.
const skillExtra = (rel) => /^[^/]+\/(README\.md|examples\/README\.md|scripts\/run\.mjs)$/.test(rel) || SHARED.some((f) => rel.endsWith(`/references/${f}`));

// ---------- IO ----------

const read = (p) => readFile(join(root, p), "utf8");
async function walk(dir) {
  const out = [];
  if (!existsSync(join(root, dir))) return out;
  for (const e of await readdir(join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name !== ".DS_Store") out.push(p);
  }
  return out.sort();
}

async function cli(args) {
  const bin = join(root, CLI, "dist/index.js");
  if (!existsSync(bin)) throw new Error(`birdeye-cli is not built. Run: npm --prefix ${CLI} ci && npm --prefix ${CLI} run build`);
  const configDir = await mkdtemp(join(tmpdir(), "birdeye-sync-")); // keep the user's ~/.config/birdeye untouched
  try {
    const out = execFileSync(process.execPath, [bin, ...args], {
      encoding: "utf8",
      env: { ...process.env, BIRDEYE_CONFIG_DIR: configDir, BIRDEYE_API_KEY: "", NO_COLOR: "1", NODE_NO_WARNINGS: "1" },
    });
    return JSON.parse(out);
  } finally {
    await rm(configDir, { recursive: true, force: true });
  }
}

async function build() {
  const links = JSON.parse(await read("spec/links.json"));
  const link = Object.fromEntries(links.map((l) => [l.id, l.url]));
  const packages = JSON.parse(await read("spec/packages.json"));
  const repo = JSON.parse(await read("package.json")).repository.url.replace(/^git\+|\.git$/g, "");
  const blob = (p) => `${repo}/blob/main/${p}`;
  const cuGuide = await read(`${DOCS}/guides/what-is-compute-unit-cost.md`);
  const cuTable = parseCuTable(cuGuide);
  const manifest = JSON.parse(await read(`${DOCS}/manifest.json`));
  const cupb = parseCupb(cuGuide);
  const openapi = {};
  for (const api of Object.keys(APIS)) openapi[api] = JSON.parse(await read(`spec/openapi/${api}.json`));

  // Endpoints + CLI coverage
  const ops = await cli(["capabilities", "--short"]);
  const opByName = new Map(ops.map((op) => [op.operation, op]));
  const byRoute = new Map();
  for (const op of ops) {
    const key = `${op.method} ${op.path}`;
    byRoute.set(key, [...(byRoute.get(key) ?? []), { operation: op.operation, cu: op.estimatedCu }]);
  }
  const endpoints = [];
  const pages = []; // { ep, md, api }
  const groupTitles = { ...manifest.groups }; // site navigation titles; a group index page, when present, overrides
  for (const api of Object.keys(APIS)) {
    for (const file of await walk(`${DOCS}/${api}`)) {
      const rel = file.slice(DOCS.length + 1);
      const md = await read(file);
      if (rel.endsWith("/index.md")) {
        groupTitles[rel.replace(/\/index\.md$/, "")] = frontmatter(md).title;
        continue;
      }
      const ep = parseEndpoint(md, rel, link.docs);
      if (!ep) continue;
      const route = `${ep.method} ${ep.path}`;
      const full = { ...ep, cu: cuTable.get(route) ?? null, cli: byRoute.get(route) ?? [], page: `docs/api/${ep.id}.md` };
      endpoints.push(full);
      pages.push({ ep: full, md, api });
    }
  }
  const dupes = endpoints.map((e) => e.id).filter((id, i, a) => a.indexOf(id) !== i);
  if (dupes.length) throw new Error(`duplicate endpoint page ids: ${dupes.join(", ")}`);
  const apiKey = (e) => Object.keys(APIS).find((k) => APIS[k] === e.api);
  for (const e of endpoints) e.groupTitle = groupTitles[`${apiKey(e)}/${e.group}`] ?? e.group;
  const unmatched = ops.filter((op) => !endpoints.some((e) => e.method === op.method && e.path === op.path));
  const routeOf = (operation) => {
    const op = opByName.get(operation);
    return op ? endpoints.find((e) => e.method === op.method && e.path === op.path) : undefined;
  };

  const outputs = new Map();

  // docs/api/<id>.md from OpenAPI + docs snapshot
  for (const { ep, md, api } of pages) {
    const op = openapi[api].paths?.[ep.path]?.[ep.method.toLowerCase()];
    if (!op) throw new Error(`${ep.method} ${ep.path} is in the docs but not in spec/openapi/${api}.json; run npm run spec:update`);
    outputs.set(ep.page, renderApiPage({ ep, op, spec: openapi[api], docMd: md, cu: ep.cu, banner, rel: `[${ep.title}](${ep.docs})` }));
  }

  // WebSockets
  const websockets = [];
  for (const file of await walk(`${DOCS}/websockets`)) {
    const md = await read(file);
    const ws = parseWebsocket(md, file.slice(DOCS.length + 1), link.docs);
    const full = { ...ws, cupb: cupb[ws.event] ?? null, lowestPlan: "Premium", page: `docs/websocket/${ws.id}.md` };
    websockets.push(full);
    outputs.set(full.page, renderWsPage({ ws: full, md, cupb: full.cupb, banner, rel: `[${ws.title}](${ws.docs})`, accessibility: link.accessibility }));
  }

  // Skills: birdeye-skills/skills holds the sources; add API/cost/safety, README, examples, scripts, shared references
  const content = JSON.parse(await read(SKILL_CONTENT)).skills;
  const cases = new Map((await cli(["cases", "--short"])).map((c) => [c.kind, c]));
  const shared = await Promise.all(SHARED.map(async (f) => [f, await read(`${SHARED_DIR}/${f}`)]));
  const skills = [];
  for (const file of await walk(SKILLS_OUT)) {
    const rel = file.slice(SKILLS_OUT.length + 1);
    if (rel.startsWith("_shared/") || skillExtra(rel)) continue;
    if (!rel.endsWith("/SKILL.md") || rel.split("/").length !== 2) {
      outputs.set(file, await read(file));
      continue;
    }
    const id = rel.split("/")[0];
    const md = (await read(file)).split(SKILL_SECTION)[0];
    const fm = frontmatter(md);
    const meta = JSON.parse(await read(`${SKILLS_OUT}/${id}/skill.json`));
    const m = md.match(/Supported chains in this CLI: (.+?)\./);
    const skill = {
      id,
      title: md.match(/^# (.+)$/m)?.[1] ?? id,
      description: fm.description,
      category: meta.category ?? "",
      compatibility: !id.startsWith("skill-"),
      chains: (m ? m[1] : md.match(/- \*\*Supported chains\*\*: (.+)$/m)?.[1] ?? "").replace(/`/g, ""),
      path: `${SKILLS_OUT}/${id}/SKILL.md`,
    };
    skills.push(skill);
    if (skill.compatibility) {
      outputs.set(skill.path, md);
      for (const [f, text] of shared) outputs.set(`${SKILLS_OUT}/${id}/references/${f}`, text);
      continue;
    }
    const subject = cases.get(id)?.subject ?? "none";
    const plan = await cli(["case", id, ...(SAMPLE[subject] ?? []), "--estimate-cu", "--short"]);
    const steps = plan.steps.map((st) => {
      const ep = routeOf(st.operation);
      return { operation: st.operation, route: ep ? `${ep.method} ${ep.path}` : "", cu: st.cost, lowestPlan: ep?.lowestPlan ?? "" };
    });
    Object.assign(skill, {
      subject,
      estimatedCu: plan.estimatedCu,
      requests: plan.maxRequests ?? steps.length,
      lowestPlan: highestPlan(steps.map((s) => s.lowestPlan)),
      operations: [...new Set(steps.map((s) => s.operation))],
      examplePrompts: content[id]?.just_say_to_your_agent ?? [],
    });
    const dir = `${SKILLS_OUT}/${id}`;
    outputs.set(skill.path, `${md.trimEnd()}\n\n${skillSection({ ...skill, steps })}\n`);
    if (content[id]) {
      outputs.set(`${dir}/README.md`, skillReadme(skill, content[id]));
      outputs.set(`${dir}/examples/README.md`, skillExamples(skill, content[id]));
    }
    outputs.set(`${dir}/scripts/run.mjs`, runScript(id));
    for (const [f, text] of shared) outputs.set(`${dir}/references/${f}`, text);
  }
  for (const [f, text] of shared) outputs.set(`${SHARED_DIR}/${f}`, text); // hand-written: keeps them out of the stale-file sweep

  // ---------- sections ----------
  const groups = [];
  for (const e of endpoints) {
    let g = groups.find((x) => x.api === e.api && x.group === e.group);
    if (!g) groups.push((g = { api: e.api, group: e.group, title: e.groupTitle, items: [], docs: `${link.docs}/${apiKey(e)}/${e.group}` }));
    g.items.push(e);
  }
  const uniq = (xs) => [...new Set(xs.filter(Boolean))];
  const currentSkills = skills.filter((s) => !s.compatibility);

  const sections = {
    packages: table(
      ["Package", "What it is", "Install (one line)"],
      packages.map((p) => [`[\`${p.name}\`](packages/${p.name}/)`, p.description, `\`${p.install}\``]),
    ),
    links: uniq(links.map((l) => l.group))
      .map((g) => `**${g}**\n\n${links.filter((l) => l.group === g).map((l) => `- [${l.label}](${l.url}): ${l.description}`).join("\n")}`)
      .join("\n\n"),
    "links-short": ["dataApi", "dashboard", "docs", "mcpDocs", "x", "telegram", "support"].map((id) => `[${links.find((l) => l.id === id).label}](${link[id]})`).join(" · "),
    "api-matrix":
      table(
        ["API", "Group", "Endpoints", "Chains", "MCP tools", "CLI commands", "Reference"],
        groups.map((g) => [
          g.api,
          g.title,
          g.items.length,
          chainSummary(g.items.map((e) => e.chains)),
          g.items.every((e) => e.mcp) ? "✅" : g.items.some((e) => e.mcp) ? "partial" : "—",
          g.items.filter((e) => e.cli.length).length || "—",
          `[docs](${g.docs})`,
        ]),
      ) +
      `\n\n**${endpoints.length} REST endpoints** (${endpoints.filter((e) => e.mcp).length} exposed as MCP tools, ${endpoints.filter((e) => e.cli.length).length} wrapped by \`birdeye-cli\`). "Multi-chain" means the group works across Birdeye's supported chains; a few endpoints in it may be narrower. Every endpoint has its own page in \`docs/api/\` (curl, parameters, response fields, CU, lowest plan, errors), indexed in [spec/README.md](spec/README.md).`,
    websockets:
      table(
        ["Stream", "Subscribe message", "Chains", "CU per byte", "Guide"],
        websockets.map((w) => [w.title, `\`${w.event}\``, w.chains || "see docs", w.cupb ?? "see docs", `[${w.id}](docs/websocket/${w.id}.md)`]),
      ) +
      `\n\nEndpoint: \`wss://public-api.birdeye.so/socket/<chain>?x-api-key=<KEY>\`. WebSockets need a Premium plan or higher ([access by plan](${link.accessibility})) and are billed per byte received.`,
    skills: table(
      ["Skill", "What it does", "Est. CU", "Lowest plan", "Chains"],
      currentSkills.map((s) => [`[\`${s.id}\`](${s.path.replace(/^packages\/birdeye-skills\//, "").replace(/SKILL\.md$/, "README.md")})`, s.description, s.estimatedCu, s.lowestPlan, s.chains]),
    ),
    "skills-root": table(
      ["Skill", "What it does", "Est. CU"],
      currentSkills.map((s) => [`[\`${s.id}\`](${s.path.replace(/SKILL\.md$/, "README.md")})`, s.description, s.estimatedCu]),
    ),
    "mcp-tools": table(
      ["Group", "Tools", "Example endpoint", "Reference"],
      groups
        .filter((g) => g.items.some((e) => e.mcp))
        .map((g) => [g.title, g.items.length, `[\`${g.items[0].method} ${g.items[0].path}\`](../../${g.items[0].page})`, `[docs](${g.docs})`]),
    ),
  };

  for (const file of MARKED) {
    let text = await read(file);
    for (const [, name] of text.matchAll(/<!-- BEGIN GENERATED:([\w-]+) -->/g)) {
      if (!(name in sections)) throw new Error(`${file}: unknown generated section "${name}"`);
      text = fill(text, name, sections[name], file);
    }
    outputs.set(file, text);
  }

  // ---------- spec/ ----------
  const jsonOut = (v) => JSON.stringify(v, null, 2) + "\n";
  outputs.set("spec/endpoints.json", jsonOut(endpoints.map(({ groupTitle, ...e }) => ({ ...e, group: groupTitle }))));
  outputs.set("spec/websockets.json", jsonOut(websockets));
  outputs.set("spec/skills.json", jsonOut(skills));
  outputs.set(
    "spec/README.md",
    [
      "# Birdeye Data spec",
      banner,
      `Every endpoint, stream and skill Birdeye exposes, with route, chains, lowest plan and compute units (CU). Each name links to its page in [\`docs/\`](../docs/) (curl, parameters, response fields, errors). Machine-readable: [endpoints.json](endpoints.json), [websockets.json](websockets.json), [skills.json](skills.json); raw OpenAPI in [openapi/](openapi/). Source of truth for API behaviour is the [Birdeye Data docs](${link.docs}).`,
      `**Plans, lowest to highest:** Standard (free) < Lite < Starter < Premium (adds WebSockets) < Business < Enterprise. *Lowest plan* is the cheapest plan that can call the endpoint; a key on a lower plan gets \`403\`. Prices and limits: [pricing](${link.pricing}), [access by plan](${link.accessibility}). How CU rules work: [cost and credits](../docs/cost-and-credits.md).`,
      ...Object.values(APIS).map((api) =>
        [
          `## ${api}`,
          table(
            ["Endpoint", "Route", "Chains", "Lowest plan", "CU", "MCP", "CLI operation"],
            endpoints
              .filter((e) => e.api === api)
              .map((e) => [
                `[${e.title}](../${e.page})`,
                `\`${e.method} ${e.path}\``,
                e.chains,
                e.lowestPlan,
                e.cu?.rule ?? "",
                e.mcp ? "✅" : "",
                e.cli.map((c) => `\`${c.operation}\``).join(", "),
              ]),
          ),
        ].join("\n\n"),
      ),
      "## WebSockets",
      table(
        ["Stream", "Subscribe message", "Chains", "CU per byte"],
        websockets.map((w) => [`[${w.title}](../${w.page})`, `\`${w.event}\``, w.chains || "see docs", w.cupb ?? "see docs"]),
      ),
      "## Skills",
      table(
        ["Skill", "Category", "Chains", "Est. CU", "Lowest plan", "What it does"],
        skills.map((s) => [
          `[\`${s.id}\`](../${s.path})${s.compatibility ? " (compatibility)" : ""}`,
          s.category,
          s.chains,
          s.estimatedCu ?? "",
          s.lowestPlan ?? "",
          s.description,
        ]),
      ),
      unmatched.length
        ? `## CLI operations without a matching docs page\n\n${unmatched.map((o) => `- \`${o.operation}\`: \`${o.method} ${o.path}\``).join("\n")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n") + "\n",
  );

  // ---------- llms.txt / llms-full.txt (https://llmstxt.org) ----------
  outputs.set(
    "llms.txt",
    [
      "# Birdeye Data AI",
      "> Official Birdeye Data toolkit for developers and AI agents: a hosted MCP server, a CLI and agent skills for real-time and historical on-chain data (prices, OHLCV, tokens, wallets, trades, holders, smart money, security) across Solana, EVM chains and more.",
      `Auth: every request needs a Birdeye API key from ${link.dashboard} (Security tab), sent as the \`X-API-KEY\` header (REST, MCP) or \`x-api-key\` query parameter (WebSocket); REST can also be paid per request with x402. Set the key as \`BIRDEYE_API_KEY\`. REST base URL: https://public-api.birdeye.so, chain selected with the \`x-chain\` header (default \`solana\`). Each call costs compute units (CU).`,
      "## Start here",
      [
        `- [Getting started](${blob("docs/getting-started.md")}): Account, API key or x402, first call, reading the response.`,
        `- [AGENTS.md](${blob("AGENTS.md")}): How agents authenticate, choose MCP vs CLI vs REST, stay safe and troubleshoot.`,
        `- [Cost and credits](${blob("docs/cost-and-credits.md")}): CU rules, estimating a workflow, remaining credits.`,
        `- [Glossary](${blob("docs/glossary.md")}): Terms used across the API, CLI, skills and docs (CU, plan, case, skill, evidence, x402…).`,
        `- [Spec index](${blob("spec/README.md")}): Every endpoint, WebSocket and skill with chains, plan and CU.`,
      ].join("\n"),
      "## Packages",
      packages.map((p) => `- [${p.name}](${blob(`packages/${p.name}/README.md`)}): ${p.description} Install: \`${p.install}\``).join("\n"),
      "## Skills",
      currentSkills.map((s) => `- [${s.id}](${blob(s.path)}): ${s.description} (~${s.estimatedCu} CU, ${s.lowestPlan}+)`).join("\n"),
      "## REST API reference",
      endpoints.map((e) => `- [${e.title}](${blob(e.page)}): \`${e.method} ${e.path}\` (${e.api}; ${e.lowestPlan || "?"}+${e.cu ? `; ${e.cu.rule}` : ""})`).join("\n"),
      "## WebSocket reference",
      websockets.map((w) => `- [${w.title}](${blob(w.page)}): \`${w.event}\` (Premium+)`).join("\n"),
      "## Birdeye Data",
      links.filter((l) => l.url.startsWith("http")).map((l) => `- [${l.label}](${l.url}): ${l.description}`).join("\n"),
      "## Optional",
      `- [llms-full.txt](${blob("llms-full.txt")}): All READMEs, AGENTS.md, guides, the spec index and every SKILL.md in one file.`,
    ].join("\n\n") + "\n",
  );
  const fullSources = [...FULL_ORDER, ...skills.map((s) => s.path)];
  const full = await Promise.all(fullSources.map(async (p) => `<!-- source: ${p} -->\n\n${outputs.get(p) ?? (await read(p))}`));
  outputs.set("llms-full.txt", full.join("\n\n---\n\n"));

  return {
    outputs,
    stats: {
      endpoints: endpoints.length,
      websockets: websockets.length,
      skills: skills.length,
      unmatched: unmatched.length,
      endpointsWithoutCu: endpoints.filter((e) => !e.cu).length,
    },
  };
}

async function main() {
  const check = process.argv.includes("--check");
  const { outputs, stats } = await build();
  const extra = [];
  for (const dir of GENERATED_DIRS) for (const p of await walk(dir)) if (!outputs.has(p)) extra.push(p);
  if (check) {
    const stale = [...extra];
    for (const [p, content] of outputs) if (!existsSync(join(root, p)) || (await read(p)) !== content) stale.push(p);
    if (stale.length) {
      console.error(`Generated files are out of date. Run \`npm run sync\`:\n  ${stale.join("\n  ")}`);
      process.exit(1);
    }
    console.log(`sync --check: up to date (${JSON.stringify(stats)})`);
    return;
  }
  for (const p of extra) await rm(join(root, p));
  for (const [p, content] of outputs) {
    await mkdir(dirname(join(root, p)), { recursive: true });
    await writeFile(join(root, p), content);
  }
  console.log(`sync: wrote ${outputs.size} files, removed ${extra.length} (${JSON.stringify(stats)})`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
