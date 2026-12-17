import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { loadSkillRuntime, root } from "./lib/skill-runtime.mjs";

const { workflowCatalog, planCase } = await loadSkillRuntime();
const address = "So11111111111111111111111111111111111111112";
const at = 1800000000;
const variants = [
  ["Default", {}],
  ["Full", { depth: "full" }],
  ["Standard DD", { ddMode: "standard" }],
  ["Standard discovery", { skillDepth: "standard" }],
  ["Deep", { skillDepth: "deep" }],
  ["All includes", { include: ["list", "advanced_security", "risk_history"] }],
];
const rows = workflowCatalog()
  .filter((item) => item.family !== "legacy")
  .map((item) => {
    const base = {
      kind: item.kind,
      ...(["token", "wallet"].includes(item.subject)
        ? { address }
        : item.subject === "wallets"
          ? { wallets: [address] }
          : {}),
    };
    const plans = [];
    const choices =
      item.kind === "skill-price-surge"
        ? [
            ["Standard", { priceSurge: { mode: "standard" } }],
            ["Advanced", { priceSurge: { mode: "advanced" } }],
            [
              "Advanced + security",
              { priceSurge: { mode: "advanced", with_security: true } },
            ],
          ]
        : variants;
    for (const [label, extra] of choices) {
      const plan = planCase({ ...base, ...extra }, at);
      const key = JSON.stringify(plan.steps);
      if (!plans.some((item) => item.key === key))
        plans.push({ label, plan, key });
    }
    if (item.subject === "optional-wallet")
      plans.push({
        label: "With wallet",
        plan: planCase({ ...base, address }, at),
      });
    if (item.subject === "wallets")
      plans.push({
        label: "10 wallets",
        plan: planCase(
          {
            ...base,
            wallets: Array.from(
              { length: 10 },
              (_, i) => "1".repeat(31) + "ABCDEFGHJK"[i],
            ),
          },
          at,
        ),
      });
    return {
      item,
      plans,
      complex: plans.some(
        ({ plan }) =>
          plan.steps.length >= 4 || plan.steps.some((step) => step.subjects),
      ),
    };
  });
const complex = rows.filter((row) => row.complex);
const questions = {
  "skill-token-dd-score":
    "Advanced defaults to 7 steps while Standard runs 2; liquidity OHLC 30 CU remains provisional. Confirm default mode and minimum evidence threshold before scoring.",
  "skill-smart-wallets":
    "Chains token list -> top traders -> deduplicated wallets -> optional PnL and positions. Confirm deduplication cap and Fast/Standard/Deep defaults; never sum token-scoped PnL into wallet-wide PnL.",
  "skill-contract-dd":
    "Includes OHLCV candles by default alongside contract and top-10 distribution; `--skip-kline` drops candles (-100 CU). Price structure never proves contract safety.",
  "skill-rugcheck-audit":
    "Uses Birdeye Data Services exclusively rather than RugCheck.org. Confirm title clarity and scope boundaries.",
  "skill-wallet-score":
    "Requires matched 30d/90d summaries and 30d positions; holdings and first-funded are optional context. Missing required evidence keeps `alphaScore = null`.",
  "skill-wallet-style":
    "Classification uses PnL summary and positions; first-funded and transactions can be skipped (-90 CU). Confirm whether optional context should run by default.",
  "skill-wallet-analysis":
    "Defaults to 5 overlapping PnL windows plus 4 enrichment steps (300 CU). Confirm whether fewer windows should run by default; overlapping windows are never summed.",
  "skill-smart-money-profile":
    "Combines 7d/30d PnL, positions, holdings, first-funding, swaps, and 30 daily net-worth points (222 CU). Confirm which steps should remain default vs. opt-in.",
  "skill-smart-money-leaderboard":
    "Executes 3 requests (90 CU) per unique wallet for up to 10 supplied wallets. Confirm uniform PnL scope enforcement and unranked placement for incomplete wallets.",
};
const lines = [
  "| Skill ID | Default: steps / requests / CU | Other modes | Review notes |",
  "| --- | --- | --- | --- |",
];
for (const { item, plans } of complex) {
  const first = plans[0].plan;
  lines.push(
    `| \`${item.kind}\` | ${first.steps.length} / ${first.maxRequests} / ${first.estimatedCu} | ${
      plans
        .slice(1)
        .map(
          ({ label, plan }) =>
            `${label}: ${plan.steps.length} steps, ${plan.maxRequests} req, ${plan.estimatedCu} CU`,
        )
        .join("; ") || "None"
    } | ${questions[item.kind] || "Review step count and data scope before changing defaults."} |`,
  );
}
lines.push("", "## Execution details for review", "");
for (const { item, plans } of complex) {
  lines.push(
    `### ${item.title} (\`${item.kind}\`)`,
    "",
    `Definition: [definition.ts](../src/workflows/${item.kind}/definition.ts).`,
    "",
  );
  for (const { label, plan } of plans) {
    lines.push(
      `**${label}: ${plan.steps.length} steps / max ${plan.maxRequests} requests / ${plan.estimatedCu} CU before retries.**`,
      "",
    );
    for (const [index, step] of plan.steps.entries()) {
      const selector = step.subjects;
      const dependency = selector
        ? `; selects up to ${selector.take} ${selector.kind} from ${selector.from.map((id) => `\`${id}\``).join(", ")}${selector.sort ? ", sorted by volume24hUSD" : ", preserving provider order"}`
        : "";
      lines.push(
        `${index + 1}. \`${step.id}\` -> \`${step.operation}\` (${step.cost} CU/request${dependency}).`,
      );
    }
    lines.push("");
  }
}
lines.push(
  "## Single-step and bounded 2-step skills",
  "",
  ...rows
    .filter((row) => !row.complex)
    .map(
      ({ item, plans }) =>
        `- \`${item.kind}\`: ${plans[0].plan.steps.length} steps, ${plans[0].plan.maxRequests} requests, ${plans[0].plan.estimatedCu} CU default.`,
    ),
  "",
);
const start = "<!-- GENERATED SKILL REVIEW START -->",
  end = "<!-- GENERATED SKILL REVIEW END -->";
const path = resolve(root, "docs/SKILL_REVIEW.md");
let previous;
try {
  previous = await readFile(path, "utf8");
} catch {}
const header = `# Multi-Step Skills Review Matrix\n\nMaintainer review reference outside the public catalog. No execution logic, step ordering, or default modes are altered by this script.\n\nFlags skills with at least 4 steps in a checked mode or fan-out subject selection from prior steps (${complex.length}/${rows.length} current skills). Request counts include fan-out multipliers before retries and are not billing invoices; liquidity OHLC pricing in Token Due-Diligence Score remains provisional.\n\nRun \`npm run skills:review\` to regenerate the block below; notes outside the generated markers are preserved.\n\n`;
const generated = `${start}\n${lines.join("\n")}\n${end}`;
const content =
  previous?.includes(start) && previous.includes(end)
    ? previous.slice(0, previous.indexOf(start)) +
      generated +
      previous.slice(previous.indexOf(end) + end.length)
    : header +
      generated +
      "\n\n## Maintainer decisions\n\n- Pending review. Record skill ID, steps to trim or split, and preferred default mode here.\n";
if (process.argv.includes("--check")) {
  if (previous !== content)
    throw new Error("Skill review is stale; run npm run skills:review");
} else {
  // Private maintainer note (gitignored); the public guides live in the repository's docs/.
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}
console.log(
  `Skill review: ${complex.length} multi-step/dependent skills; no API calls`,
);
