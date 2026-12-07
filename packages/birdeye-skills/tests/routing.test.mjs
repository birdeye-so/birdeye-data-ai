// Structure and routing-signal tests for the published skills. Run: npm test (repo root). No network, no key.
//
// Agents choose a skill from its `name` and `description`, so each description must be present, within the
// Agent Skills limits, and distinct from its siblings. The model-judged routing test (does Claude pick the
// right skill for each example prompt?) lives in routing.llm.test.mjs and is opt-in because it costs tokens.
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fmOf, skillsDir, spec } from "./lib.mjs";

const current = spec.filter((s) => !s.compatibility);

const words = (t) => new Set(t.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []);
const jaccard = (a, b) => [...a].filter((w) => b.has(w)).length / new Set([...a, ...b]).size;

test("every skill has the published layout", () => {
  for (const s of current) {
    const dir = join(skillsDir, s.id);
    const files = ["SKILL.md", "README.md", "examples/README.md", "scripts/run.mjs", ...["preflight", "errors", "presentation", "glossary"].map((n) => `references/${n}.md`)];
    for (const f of files) assert.ok(existsSync(join(dir, f)), `${s.id}: missing ${f}`);
  }
  assert.ok(existsSync(join(skillsDir, "_shared/preflight.md")));
  const folders = readdirSync(skillsDir).filter((f) => !f.startsWith("_") && !f.startsWith("."));
  assert.deepEqual(folders.sort(), spec.map((s) => s.id).sort(), "spec/skills.json and skills/ disagree; run npm run sync");
});

test("SKILL.md frontmatter follows the Agent Skills spec", () => {
  for (const s of spec) {
    const fm = fmOf(s.id);
    assert.equal(fm.name, s.id, `${s.id}: name must match its folder`);
    assert.match(fm.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(fm.name.length <= 64, `${s.id}: name over 64 chars`);
    assert.ok(fm.description && fm.description.length <= 1024, `${s.id}: description must be 1–1024 chars`);
  }
});

test("every skill has routing examples, a cost estimate and a plan", () => {
  for (const s of current) {
    assert.ok(s.examplePrompts?.length >= 2, `${s.id}: needs at least two example prompts`);
    assert.ok(s.estimatedCu > 0, `${s.id}: missing CU estimate`);
    assert.ok(s.lowestPlan, `${s.id}: missing lowest plan`);
  }
});

test("no two skill descriptions are near-duplicates", () => {
  const docs = current.map((s) => ({ id: s.id, w: words(fmOf(s.id).description) }));
  for (let i = 0; i < docs.length; i++)
    for (let j = i + 1; j < docs.length; j++) {
      const sim = jaccard(docs[i].w, docs[j].w);
      assert.ok(sim < 0.5, `${docs[i].id} and ${docs[j].id} descriptions overlap ${(sim * 100).toFixed(0)}%; agents cannot tell them apart`);
    }
});
