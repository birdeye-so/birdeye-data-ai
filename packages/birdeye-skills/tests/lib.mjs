// Shared by the skill tests.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const skillsDir = join(here, "../skills");
export const spec = JSON.parse(readFileSync(join(here, "../../../spec/skills.json"), "utf8"));

export function frontmatter(md) {
  const fm = {};
  for (const line of (md.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "").split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
  }
  return fm;
}
export const fmOf = (id) => frontmatter(readFileSync(join(skillsDir, id, "SKILL.md"), "utf8"));
