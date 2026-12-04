#!/usr/bin/env node
// Refreshes the pinned OpenAPI snapshots in spec/openapi/ from the official Birdeye Data docs.
// Run when Birdeye ships API changes, then `npm run sync` and review the diff.
import { writeFile } from "node:fs/promises";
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
  const res = await fetch(`${BASE}/${path}`);
  if (!res.ok) throw new Error(`${BASE}/${path}: HTTP ${res.status}`);
  const spec = await res.json(); // fails loudly on a non-JSON body
  if (!spec.paths) throw new Error(`${path}: not an OpenAPI document`);
  await writeFile(join(root, `spec/openapi/${api}.json`), JSON.stringify(spec, null, 2) + "\n");
  console.log(`spec/openapi/${api}.json: ${Object.keys(spec.paths).length} paths`);
}
