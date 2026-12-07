// Model-judged routing test: for every example prompt in spec/skills.json, Claude sees only the skills'
// `name` + `description` (what an agent sees before loading a skill) and must pick the prompt's own skill.
//
// Opt-in, because it calls the Claude API (~60 short requests):
//   npm i --no-save @anthropic-ai/sdk
//   BIRDEYE_ROUTING_EVAL=1 node --test packages/birdeye-skills/tests/routing.llm.test.mjs
// Credentials: ANTHROPIC_API_KEY, or a profile from `ant auth login`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fmOf, spec } from "./lib.mjs";

const enabled = process.env.BIRDEYE_ROUTING_EVAL === "1";
const current = spec.filter((s) => !s.compatibility);
const catalog = current.map((s) => ({ name: fmOf(s.id).name, description: fmOf(s.id).description }));

test("routing: Claude picks the right skill for each example prompt", { skip: !enabled && "set BIRDEYE_ROUTING_EVAL=1 to run" }, async () => {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const client = new Anthropic();
  const system = `You route a user's request to exactly one research skill. Pick the skill whose description best fits. Skills:\n${catalog.map((c) => `- ${c.name}: ${c.description}`).join("\n")}`;
  const schema = {
    type: "object",
    properties: { skill: { type: "string", enum: catalog.map((c) => c.name) } },
    required: ["skill"],
    additionalProperties: false,
  };
  const misses = [];
  for (const s of current) {
    for (const prompt of s.examplePrompts) {
      const response = await client.beta.messages.create({
        model: "claude-opus-5-5",
        max_tokens: 2048,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low", format: { type: "json_schema", schema } },
        system,
        messages: [{ role: "user", content: prompt }],
      });
      if (response.stop_reason === "refusal") {
        misses.push(`"${prompt}": refused`);
        continue;
      }
      const text = response.content.find((b) => b.type === "text")?.text ?? "{}";
      const picked = JSON.parse(text).skill;
      if (picked !== s.id) misses.push(`"${prompt}": picked ${picked}, expected ${s.id}`);
    }
  }
  assert.deepEqual(misses, [], `Sharpen these skills' descriptions:\n${misses.join("\n")}`);
});
