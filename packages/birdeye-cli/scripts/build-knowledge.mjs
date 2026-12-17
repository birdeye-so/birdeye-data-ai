// Assembles the knowledge base bundled with the CLI (`birdeye-cli knowledge`, AI docs search) in knowledge/birdeye:
// the provider docs snapshot from spec/pricing plus the public CLI docs and skills. Generated; not tracked in Git.
import {
  cpSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  mkdirSync,
  rmSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const project = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repo = resolve(project, "../..");
const snapshot = join(repo, "spec/pricing");
const target = join(project, "knowledge/birdeye");
const manifest = JSON.parse(
  readFileSync(join(snapshot, "manifest.json"), "utf8"),
);
const digest = (body) => createHash("sha256").update(body).digest("hex");

// Start clean so private or removed copies never survive a rebuild.
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
cpSync(snapshot, join(target, "docs"), {
  recursive: true,
  filter: (path) => path !== join(snapshot, "manifest.json"),
});
// id: path in the knowledge base; path: file in the repository.
function add(id, path) {
  const body = readFileSync(join(repo, path), "utf8");
  const title = (
    body.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] ||
    body.match(/^# (.+)$/m)?.[1] ||
    path.split("/").at(-1)
  ).replace(/["']$/g, "");
  mkdirSync(dirname(join(target, id)), { recursive: true });
  writeFileSync(join(target, id), body);
  manifest.entries.push({
    id,
    title,
    source: `cli:${id.slice("cli/".length)}`,
    sha256: digest(body),
    sourceSha256: digest(body),
  });
}
// Per-skill copies that scripts/sync.mjs adds for people; indexing them would repeat the same text per skill.
const skillCopies = new Set([
  "README.md",
  "examples",
  "scripts",
  "preflight.md",
  "errors.md",
  "presentation.md",
  "glossary.md",
]);
function directory(id, path, skip = new Set()) {
  for (const entry of readdirSync(join(repo, path), {
    withFileTypes: true,
  }).sort((a, b) => a.name.localeCompare(b.name, "en"))) {
    if (/^[._]/.test(entry.name) || skip.has(entry.name)) continue;
    if (entry.isDirectory())
      directory(`${id}/${entry.name}`, `${path}/${entry.name}`, skip);
    else if (entry.isFile() && entry.name.endsWith(".md"))
      add(`${id}/${entry.name}`, `${path}/${entry.name}`);
  }
}
add("cli/README.md", "packages/birdeye-cli/README.md");
add("cli/docs/installation.md", "docs/installation.md");
add("cli/docs/usage.md", "docs/usage.md");
add("cli/docs/browser-demo.md", "docs/browser-demo.md");
add("cli/docs/internal-api.md", "docs/internal-api.md");
add("cli/docs/skill-support.md", "docs/skill-support.md");
directory("cli/skills", "packages/birdeye-skills/skills", skillCopies);
writeFileSync(
  join(target, "manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(
  `Knowledge base: ${manifest.entries.length} documents (${manifest.entries.filter((entry) => entry.id.startsWith("cli/")).length} CLI) in knowledge/birdeye`,
);
