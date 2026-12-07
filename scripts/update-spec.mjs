#!/usr/bin/env node
// Refreshes the pinned OpenAPI snapshots in spec/openapi/ from the official Birdeye Data docs.
// Run when Birdeye ships API changes, then `npm run sync` and review the diff.
// Usage: node scripts/update-spec.mjs [path/to/bds-docs-mintlify]   (a checkout reads its openapi/ instead of the web)
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://data.birdeye.so/docs/openapi";
const OPENAPI = {
  "data-api": "data/openapi_docs.json",
  "blockchain-api": "blockchain/openapi_blockchain_docs.json",
  "perps-api": "perps/openapi_perps_docs.json",
};

for (const [api, path] of Object.entries(OPENAPI)) {
  let spec;
  if (process.argv[2]) spec = JSON.parse(await readFile(join(process.argv[2], "openapi", path), "utf8"));
  else {
    const res = await fetch(`${BASE}/${path}`);
    if (!res.ok) throw new Error(`${BASE}/${path}: HTTP ${res.status}`);
    spec = await res.json(); // fails loudly on a non-JSON body
  }
  if (!spec.paths) throw new Error(`${path}: not an OpenAPI document`);
  await writeFile(join(root, `spec/openapi/${api}.json`), JSON.stringify(spec, null, 2) + "\n");
  console.log(`spec/openapi/${api}.json: ${Object.keys(spec.paths).length} paths`);
}
