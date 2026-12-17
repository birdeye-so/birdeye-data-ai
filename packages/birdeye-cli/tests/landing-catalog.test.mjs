import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  createCatalog,
  destination,
} from "../scripts/sync-landing-catalog.mjs";

test("landing exposes one skill list with descriptions and usage instructions", async () => {
  const catalog = await createCatalog();
  assert.equal(catalog.schemaVersion, 3);
  assert.equal(catalog.skills.length, 20);
  assert.ok(!("workflows" in catalog));
  for (const skill of catalog.skills) {
    assert.ok(catalog.categories.some((item) => item.id === skill.category));
    assert.ok(catalog.documents[skill.source]);
    assert.ok(
      skill.description && skill.usage.instructions && skill.usage.result,
    );
    assert.match(skill.usage.preview_command, /--estimate-cu$/);
    assert.ok(!("steps" in skill));
  }
  assert.match(
    catalog.skills.find((item) => item.id === "skill-token-dd-score").usage
      .run_command,
    /--address <SOLANA_ADDRESS>/,
  );
  assert.match(
    catalog.skills.find((item) => item.id === "skill-smart-money-leaderboard")
      .usage.run_command,
    /--wallets/,
  );
  assert.match(
    catalog.documents["docs/installation.md"],
    /npm install --global/,
  );
});

test("catalog revision is deterministic and the checked-in snapshot matches source", async () => {
  const current = await createCatalog();
  const next = await createCatalog();
  assert.equal(current.revision, next.revision);
  const snapshot = JSON.parse(await readFile(destination, "utf8"));
  assert.equal(
    snapshot.revision,
    current.revision,
    "Run npm run landing:sync after updating skills/workflows",
  );
  assert.ok(
    !Object.values(current.documents).some((text) =>
      text.startsWith("---\nname:"),
    ),
  );
});

test("source watcher regenerates JSON and preserves the last valid snapshot on invalid edits", async () => {
  const { mkdtemp, cp, mkdir, symlink, writeFile, rm } =
    await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { resolve } = await import("node:path");
  const { spawn } = await import("node:child_process");
  const { setTimeout: delay } = await import("node:timers/promises");
  const fixture = await mkdtemp(resolve(tmpdir(), "landing-watch-"));
  let child;
  try {
    // Monorepo layout: the CLI, published skills, root docs and apps.
    const cli = resolve(fixture, "packages/birdeye-cli");
    for (const directory of ["src", "catalog", "scripts/lib"])
      await cp(directory, resolve(cli, directory), { recursive: true });
    for (const directory of [
      "packages/birdeye-skills/skills",
      "packages/birdeye-skills/content",
    ])
      await cp(resolve("../..", directory), resolve(fixture, directory), {
        recursive: true,
      });
    for (const file of [
      "docs/installation.md",
      "docs/usage.md",
      "docs/browser-demo.md",
      "docs/internal-api.md",
      "docs/skill-support.md",
      "apps/landing/catalog.config.json",
    ]) {
      await mkdir(resolve(fixture, file, ".."), { recursive: true });
      await cp(resolve("../..", file), resolve(fixture, file));
    }
    await cp(
      "scripts/sync-landing-catalog.mjs",
      resolve(cli, "scripts/sync-landing-catalog.mjs"),
    );
    await cp("package.json", resolve(cli, "package.json"));
    await symlink(resolve("node_modules"), resolve(cli, "node_modules"), "dir");
    const output = resolve(fixture, "apps/landing/public/catalog.json");
    let log = "";
    child = spawn(
      process.execPath,
      ["scripts/sync-landing-catalog.mjs", "--watch"],
      { cwd: cli, stdio: ["ignore", "pipe", "pipe"] },
    );
    child.stdout.on("data", (data) => {
      log += data;
    });
    child.stderr.on("data", (data) => {
      log += data;
    });
    async function until(check) {
      for (let i = 0; i < 40; i++) {
        try {
          if (await check()) return;
        } catch {}
        await delay(200);
      }
      assert.fail(`Watcher did not update: ${log}`);
    }
    await until(
      async () => JSON.parse(await readFile(output, "utf8")).revision,
    );
    // Allow the watcher to establish its initial fingerprint before editing.
    await delay(300);
    const source = resolve(
      cli,
      "src/workflows/skill-token-dd-score/definition.ts",
    );
    await writeFile(
      source,
      (await readFile(source, "utf8")).replace('title: "', 'title: "Updated '),
    );
    await until(async () =>
      JSON.parse(await readFile(output, "utf8"))
        .skills.find((item) => item.id === "skill-token-dd-score")
        .title.startsWith("Updated "),
    );
    const before = await readFile(output, "utf8");
    await writeFile(
      resolve(fixture, "apps/landing/catalog.config.json"),
      "{broken",
    );
    await until(async () => log.includes("keeping the last valid catalog"));
    assert.equal(await readFile(output, "utf8"), before);
  } finally {
    if (child && child.exitCode === null) {
      child.kill("SIGTERM");
      await new Promise((resolve) => child.once("exit", resolve));
    }
    await rm(fixture, { recursive: true, force: true });
  }
});
