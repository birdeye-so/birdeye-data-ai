import assert from "node:assert/strict";
import { test } from "node:test";
import { chainSummary, chains, fill, frontmatter, highestPlan, parseCupb, parseEndpoint, parseWebsocket } from "./sync.mjs";
import { curl, fieldRows, parseCuTable } from "./lib/render.mjs";

const DOCS = "https://data.birdeye.so/docs";

test("frontmatter reads top-level keys only and strips quotes", () => {
  const fm = frontmatter('---\ntitle: "Price"\nmetadata:\n  title: nested\nopenapi: "spec.json GET /defi/price"\n---\nbody');
  assert.deepEqual(fm, { title: "Price", metadata: "", openapi: "spec.json GET /defi/price" });
});

test("chains normalizes list and keeps 'All …' phrases", () => {
  assert.equal(chains("<p><strong>All chains ⛓️ ✨</strong></p>"), "All chains");
  assert.equal(chains("<ul><li>Solana</li><li>BSC</li><li>Monad</li></ul>"), "Solana, BSC, Monad");
  assert.equal(chains("<p>SVM ⛓️ ✨</p><p>EVM ⛓️ ✨</p>"), "SVM, EVM");
  assert.equal(chains(""), "");
  assert.equal(chains("<li>Bsc</li><li>Hyperevm</li><li>Megaeth</li><li>ZKSync</li>"), "BSC, HyperEVM, MegaETH, zkSync");
});

test("parseEndpoint extracts route, chains, lowest plan and MCP exposure", () => {
  const md = `---
title: "Price"
openapi: "openapi/data/openapi_docs.json GET /defi/price"
---
<Tabs>
  <Tab title="Accessibility">
  <ul><li>Premium</li><li>Lite</li><li>Business</li></ul>
</Tab>
  <Tab title="Chain Supported">
  <p><strong>Solana, Fogo</strong></p>
</Tab>
</Tabs>`;
  assert.deepEqual(parseEndpoint(md, "data-api/price-ohlcv/get-defi-price.md", DOCS), {
    id: "get-defi-price",
    api: "Data API",
    group: "price-ohlcv",
    title: "Price",
    method: "GET",
    path: "/defi/price",
    docs: `${DOCS}/data-api/price-ohlcv/get-defi-price`,
    chains: "Solana, Fogo",
    lowestPlan: "Lite",
    mcp: true,
  });
  const perps = md.replace("openapi/data/openapi_docs.json", "openapi/perps/openapi_perps_docs.json");
  assert.equal(parseEndpoint(perps, "perps-api/perps-token/x.md", DOCS).mcp, false);
  assert.equal(parseEndpoint("---\ntitle: Overview\n---\n", "data-api/index.md", DOCS), null);
});

test("parseWebsocket falls back to the first SUBSCRIBE_ token and splits chain lists", () => {
  const ws = parseWebsocket(
    "---\ntitle: Meme Stats\n---\nSend SUBSCRIBE_MEME_STATS.\nThis method is currently supported only on the Solana, Base, and BSC networks.",
    "websockets/meme-stats.md",
    DOCS,
  );
  assert.deepEqual(ws, { id: "meme-stats", title: "Meme Stats", event: "SUBSCRIBE_MEME_STATS", chains: "Solana, Base, BSC", docs: `${DOCS}/websockets/meme-stats` });
  const chainsOf = (body) => parseWebsocket(`---\ntitle: t\n---\n${body}`, "websockets/x.md", DOCS).chains;
  assert.equal(chainsOf("**Chain support**: All chains<br />"), "All chains");
  assert.equal(chainsOf("timestamps. Only support on **Solana, Monad, Bsc**\n"), "Solana, Monad, BSC");
  assert.equal(chainsOf("* Supported blockchains: EVM compatible chains, Solana, etc.\n"), "EVM compatible chains, Solana");
  assert.equal(chainsOf("  This subscription is supported only on Solana.\n"), "Solana");
  assert.equal(chainsOf("lifecycle timestamps. Only support on **Solana.**\n"), "Solana");
  assert.equal(chainsOf("no statement"), "");
});

test("chainSummary collapses mixed chain support into one readable cell", () => {
  assert.equal(chainSummary(["Solana", "Solana"]), "Solana");
  assert.equal(chainSummary(["All supported chains except Sui"]), "All supported chains except Sui");
  assert.equal(chainSummary(["All chains", "Solana, Fogo", "Base"]), "Multi-chain; varies by endpoint");
  assert.equal(chainSummary(["All chains", "Solana"]), "Multi-chain; some endpoints Solana-only");
  assert.equal(chainSummary(["All chains", "SVM, EVM"]), "Multi-chain");
  assert.equal(chainSummary(["Solana, BSC, Monad", "Solana"]), "Solana, BSC, Monad");
});

test("fill replaces only the marked section and keeps '$' literal", () => {
  const doc = "a\n<!-- BEGIN GENERATED:x -->\nold\n<!-- END GENERATED:x -->\nb";
  assert.equal(fill(doc, "x", "echo $BIRDEYE_API_KEY $&\n", "f"), "a\n<!-- BEGIN GENERATED:x -->\necho $BIRDEYE_API_KEY $&\n<!-- END GENERATED:x -->\nb");
  assert.throws(() => fill(doc, "y", "z", "README.md"), /README\.md: missing .*GENERATED:y/);
});

test("parseCuTable reads every CU row and repairs the docs' Markdown escapes", () => {
  const md = [
    '| <a href="../data-api/x"><code>GET /defi/price</code></a> | Price | fixed | 3 CU |',
    '| <a href="../data-api/y"><code>POST /defi/multi\\_price</code></a> | Price - Multiple | batch | ceil(3 \\* count^0.8) |',
    '| <a href="../data-api/z"><code>GET /defi/v3/liquidity/history/token</code></a> | L | dynamic-by-resolution | \\<=100 x1; formula: ceil(base _depth_ lookback) |',
  ].join("\n");
  const t = parseCuTable(md);
  assert.deepEqual(t.get("GET /defi/price"), { model: "fixed", rule: "3 CU" });
  assert.deepEqual(t.get("POST /defi/multi_price"), { model: "batch", rule: "ceil(3 * count^0.8)" });
  assert.equal(t.get("GET /defi/v3/liquidity/history/token").rule, "<=100 x1; formula: ceil(base * depth * lookback)");
});

test("parseCupb maps WebSocket events to CU per byte, fixing the docs' SUBCRIBE typo", () => {
  const md = "## Websocket\n\n- [SUBSCRIBE_PRICE (OHLCV)](/a) and [SUBSCRIBE_BASE_QUOTE_PRICE](/b) - `0.0015`\n- [SUBCRIBE_MEME](/c) - `0.001`\n";
  assert.deepEqual(parseCupb(md), { SUBSCRIBE_PRICE: 0.0015, SUBSCRIBE_BASE_QUOTE_PRICE: 0.0015, SUBSCRIBE_MEME: 0.001 });
});

test("highestPlan picks the most demanding plan", () => {
  assert.equal(highestPlan(["Standard", "Lite", "Standard"]), "Lite");
  assert.equal(highestPlan([]), "");
});

test("curl uses required params, example values, headers and request bodies", () => {
  const spec = {
    components: { parameters: { addr: { name: "address", in: "query", required: true, schema: { type: "string" }, examples: { a: { value: "So1" } } } } },
  };
  const op = {
    parameters: [{ $ref: "#/components/parameters/addr" }, { name: "x-chain", in: "header", schema: { type: "string" } }, { name: "limit", in: "query", schema: { type: "integer" } }],
  };
  const get = curl(spec, { method: "GET", path: "/defi/price", chains: "Solana" }, op);
  assert.match(get, /^curl -s "https:\/\/public-api\.birdeye\.so\/defi\/price\?address=So1"/);
  assert.match(get, /-H "x-chain: solana"/);
  assert.doesNotMatch(get, /limit=/);
  const post = curl(spec, { method: "POST", path: "/p", chains: "Ethereum" }, { requestBody: { content: { "application/json": { example: { a: 1 } } } } });
  assert.match(post, /-X POST/);
  assert.match(post, /-d '\{"a":1\}'/);
});

test("fieldRows lists data fields with nested array items", () => {
  const schema = { type: "object", properties: { items: { type: "array", description: "Rows", items: { type: "object", properties: { address: { type: "string", description: "Mint" } } } } } };
  assert.deepEqual(fieldRows({}, schema), [
    ["`data.items[]`", "object[]", "Rows"],
    ["`data.items[].address`", "string", "Mint"],
  ]);
});
