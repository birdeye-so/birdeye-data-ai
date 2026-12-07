// Pure renderers for docs/api/<endpoint>.md and docs/websocket/<stream>.md (unit-tested in ../sync.test.mjs).
// Inputs are the pinned OpenAPI snapshots in spec/openapi/ and the official docs snapshot.

const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const cell = (v) => String(v ?? "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
export const table = (head, rows) =>
  [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.map(cell).join(" | ")} |`)].join("\n");

// <li> items of an Mintlify <Accordion title="Limitations ⚠️">, as plain text.
export function accordion(md, title) {
  const body = md.match(new RegExp(`<Accordion title="${title}[^"]*"[^>]*>([\\s\\S]*?)</Accordion>`))?.[1] ?? "";
  return [...body.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1].replace(/<code>([\s\S]*?)<\/code>/g, "`$1`")));
}

// guides/what-is-compute-unit-cost.md: one row per endpoint -> Map("GET /path" => { model, rule }).
export function parseCuTable(md) {
  const out = new Map();
  const unescape = (s) => s.replace(/\\([_<>*|])/g, "$1");
  for (const m of md.matchAll(/^\| <a [^>]*><code>(GET|POST|PUT|DELETE) ([^<]+)<\/code><\/a> \| [^|]* \| ([^|]+) \| (.+) \|$/gm)) {
    // the docs' Markdown turned "base * depth * lookback" into "base _depth_ lookback"
    out.set(`${m[1]} ${unescape(m[2])}`, { model: m[3].trim(), rule: unescape(m[4].trim()).replace(/ _(\w+)_ /g, " * $1 * ") });
  }
  return out;
}

export function deref(spec, o, seen = 0) {
  while (o && o.$ref && seen++ < 20) o = o.$ref.replace(/^#\//, "").split("/").reduce((a, k) => a?.[k], spec);
  return o;
}

export function exampleOf(spec, param) {
  const p = deref(spec, param);
  const s = deref(spec, p.schema) ?? {};
  if (p.example !== undefined) return p.example;
  const ex = Object.values(p.examples ?? {}).map((e) => deref(spec, e)?.value);
  if (ex.length) return ex[0];
  return s.example ?? s.default ?? s.enum?.[0];
}

// Keep examples readable: two items per array, long strings cut.
export function trimExample(v, depth = 0) {
  if (Array.isArray(v)) return v.slice(0, 2).map((x) => trimExample(x, depth + 1));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trimExample(x, depth + 1)]));
  return typeof v === "string" && v.length > 120 ? `${v.slice(0, 117)}...` : v;
}

const typeOf = (s) => (s.type === "array" ? `${deref({}, s.items)?.type ?? "any"}[]` : s.type ?? (s.oneOf || s.anyOf ? "object (varies)" : "object"));

// Field table for the response's `data`, two levels deep, so each field has its documented meaning.
export function fieldRows(spec, schema, prefix = "data", depth = 0, rows = []) {
  let s = deref(spec, schema);
  if (!s || rows.length >= 40) return rows;
  const variant = s.oneOf ?? s.anyOf;
  if (variant) s = deref(spec, variant[0]);
  if (s.type === "array") s = deref(spec, s.items) ?? {};
  for (const [name, raw] of Object.entries(s.properties ?? {})) {
    const f = deref(spec, raw);
    const path = `${prefix}.${name}`;
    const item = f.type === "array" ? deref(spec, f.items) : null;
    rows.push([`\`${path}${item ? "[]" : ""}\``, item ? `${item.type ?? "object"}[]` : typeOf(f), f.description ?? ""]);
    if (depth < 2 && (f.properties || item?.properties)) fieldRows(spec, item ?? f, `${path}${item ? "[]" : ""}`, depth + 1, rows);
    if (rows.length >= 40) break;
  }
  return rows;
}

function responseExample(spec, op) {
  const res = deref(spec, op.responses?.["200"]);
  const c = res?.content?.["application/json"];
  if (!c) return { schema: undefined, example: undefined };
  const example = c.example ?? deref(spec, Object.values(c.examples ?? {})[0])?.value;
  return { schema: deref(spec, c.schema), example };
}

const isSolanaish = (chains) => !chains || /solana|all|svm/i.test(chains);

export function curl(spec, ep, op) {
  const params = (op.parameters ?? []).map((p) => deref(spec, p));
  const chain = isSolanaish(ep.chains) ? "solana" : ep.chains.split(/[, ]+/)[0].toLowerCase();
  const query = [];
  const headers = [`-H "X-API-KEY: $BIRDEYE_API_KEY"`, `-H "accept: application/json"`];
  let path = ep.path;
  for (const p of params) {
    const value = p.name === "x-chain" ? chain : exampleOf(spec, p);
    if (p.in === "header") {
      if (p.required || p.name === "x-chain") headers.push(`-H "${p.name}: ${value ?? `<${p.name}>`}"`);
    } else if (p.in === "path") path = path.replace(`{${p.name}}`, String(value ?? `<${p.name}>`));
    else if (p.in === "query" && p.required) query.push(`${p.name}=${encodeURIComponent(String(value ?? `<${p.name}>`)).replace(/%3C|%3E/g, (m) => (m === "%3C" ? "<" : ">"))}`);
  }
  const lines = [`curl -s ${ep.method === "GET" ? "" : `-X ${ep.method} `}"https://public-api.birdeye.so${path}${query.length ? `?${query.join("&")}` : ""}"`, ...headers];
  const body = deref(spec, op.requestBody)?.content?.["application/json"];
  if (body) {
    const ex = body.example ?? deref(spec, Object.values(body.examples ?? {})[0])?.value ?? {};
    lines.push(`-H "content-type: application/json"`, `-d '${JSON.stringify(ex)}'`);
  }
  return lines.join(" \\\n  ");
}

function paramRows(spec, op) {
  const rows = (op.parameters ?? []).map((raw) => {
    const p = deref(spec, raw);
    const s = deref(spec, p.schema) ?? {};
    const allowed = s.enum ? `One of: ${s.enum.map((v) => `\`${v}\``).join(", ")}.` : "";
    const def = s.default !== undefined ? `Default \`${s.default}\`.` : "";
    return [`\`${p.name}\``, p.in, p.required ? "yes" : "no", typeOf(s), [p.description, allowed, def].filter(Boolean).join(" ")];
  });
  const body = deref(spec, deref(spec, op.requestBody)?.content?.["application/json"]?.schema);
  for (const [name, raw] of Object.entries(body?.properties ?? {})) {
    const s = deref(spec, raw);
    rows.push([`\`${name}\``, "body", body.required?.includes(name) ? "yes" : "no", typeOf(s), s.description ?? ""]);
  }
  return rows;
}

const ERROR_FIX = {
  400: "Check required parameters, address format and that the endpoint supports this `x-chain`.",
  401: "Send a valid key in `X-API-KEY`; check `BIRDEYE_API_KEY` is set in this shell.",
  403: "Your plan does not include this endpoint. See *Lowest plan* above.",
  429: "Rate limited. Back off exponentially (start at 1 s) and lower concurrency.",
  500: "Server error. Retry later; report persistent failures to support.",
};

export function renderApiPage({ ep, op, spec, docMd, cu, banner, rel }) {
  const { schema, example } = responseExample(spec, op);
  const fields = schema ? fieldRows(spec, schema.properties?.data ?? schema) : [];
  const params = paramRows(spec, op);
  const howTo = accordion(docMd, "How to Use");
  const limits = accordion(docMd, "Limitations");
  const errors = Object.keys(op.responses ?? {})
    .filter((c) => c !== "200")
    .map((c) => [`\`${c}\``, deref(spec, op.responses[c])?.description ?? "", ERROR_FIX[c] ?? ""]);
  const exampleJson = example === undefined ? "" : JSON.stringify(trimExample(example), null, 2);
  return [
    `# ${ep.title}`,
    banner,
    op.description ?? op.summary ?? "",
    table(
      ["Property", "Value"],
      [
        ["Route", `\`${ep.method} ${ep.path}\``],
        ["API", ep.api],
        ["Lowest plan", ep.lowestPlan || "see docs"],
        ["Chains", ep.chains || "see docs"],
        ["Compute units", cu ? `${cu.rule} (${cu.model})` : "see [CU guide](https://data.birdeye.so/docs/guides/what-is-compute-unit-cost)"],
        ["MCP tool", ep.mcp ? "yes, on `https://mcp.birdeye.so/mcp`" : "no (REST only)"],
        ["CLI", ep.cli.length ? ep.cli.map((c) => `\`birdeye-cli ${c.operation.replace(".", " ")}\``).join(", ") : "not wrapped; use REST or MCP"],
        ["Official reference", `[${ep.docs.replace(/^https:\/\//, "")}](${ep.docs})`],
      ],
    ),
    "## Example request",
    "```bash\n" + curl(spec, ep, op) + "\n```",
    params.length ? "## Parameters\n\n" + table(["Name", "In", "Required", "Type", "Description"], params) : "",
    howTo.length ? "## How to use\n\n" + howTo.map((x) => `- ${x}`).join("\n") : "",
    exampleJson ? "## Example response\n\nArrays are cut to two items.\n\n```json\n" + exampleJson + "\n```" : "",
    fields.length ? "## Response fields\n\n" + table(["Field", "Type", "Meaning"], fields) : "",
    limits.length ? "## Limitations\n\n" + limits.map((x) => `- ${x}`).join("\n") : "",
    "## Errors\n\n" +
      table(["Status", "Meaning", "What to do"], errors) +
      "\n\nA `200` with `\"success\": false` is also an error. A `200` with empty `data` usually means the address is not indexed on that `x-chain`.",
    `Source: ${rel}. More: [AGENTS.md](../../AGENTS.md#troubleshoot), [cost and credits](../cost-and-credits.md).`,
  ]
    .filter(Boolean)
    .join("\n\n") + "\n";
}

// Official WebSocket pages are already Markdown; drop MDX-only tags and the duplicated H1.
export function cleanWsBody(md) {
  return md
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/<br\s*\/?>/g, " ")
    .replace(/<\/?(Warning|Note|Info|Tip)>/g, "")
    .replace(/^# .+\n/m, "")
    .replace(/\]\(\/(?!\/)/g, "](https://data.birdeye.so/docs/")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function renderWsPage({ ws, md, cupb, banner, rel, accessibility }) {
  const event = ws.event || "SUBSCRIBE_…";
  return [
    `# ${ws.title} (\`${event}\`)`,
    banner,
    table(
      ["Property", "Value"],
      [
        ["Subscribe message type", `\`${event}\``],
        ["Chains", ws.chains || "see official reference"],
        ["Lowest plan", `Premium ([access by plan](${accessibility}))`],
        ["Cost", cupb ? `${cupb} CU per byte received (CUPB)` : "billed per byte; see [CU guide](https://data.birdeye.so/docs/guides/what-is-compute-unit-cost#websocket)"],
        ["x402", "not supported for WebSockets"],
        ["Official reference", `[${ws.docs.replace(/^https:\/\//, "")}](${ws.docs})`],
      ],
    ),
    "## Connect",
    "Every stream uses the same connection. Both headers are required; without them the server closes the socket.",
    "```js\n" +
      `// Node.js 22+: npm i ws\nimport WebSocket from "ws";\n\nconst ws = new WebSocket(\`wss://public-api.birdeye.so/socket/solana?x-api-key=\${process.env.BIRDEYE_API_KEY}\`, "echo-protocol", {\n  headers: { Origin: "ws://public-api.birdeye.so" },\n});\nws.on("open", () => ws.send(JSON.stringify({ type: "${event}", data: { /* see below */ } })));\nws.on("message", (raw) => console.log(JSON.parse(raw)));\n` +
      "```",
    "Replace `solana` in the URL with the chain you need. Send pings or reconnect with backoff if the connection drops.",
    "## Reference (from the official docs)",
    cleanWsBody(md),
    `Source: ${rel}.`,
  ].join("\n\n") + "\n";
}
