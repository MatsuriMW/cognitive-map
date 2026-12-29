import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  cleanGitEnv,
  collectGitChanges,
  extractTopErrors,
  normalizeRelPath,
  parseStatusPorcelain,
  planVerification,
  pruneOldVerifyDirs,
  readArtifactBudget,
  resolveExecutable,
} from "../scripts/verify-loop.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");

test("normalizeRelPath and parseStatusPorcelain handle leading spaces, renames, and untracked files", () => {
  assert.equal(normalizeRelPath("./src\\ui\\view.js"), "src/ui/view.js");
  const parsed = parseStatusPorcelain([
    " M styles.css",
    "M  package.json",
    "R  src/core/old.js -> src/core/new.js",
    "?? scripts/verify-loop.mjs",
  ].join("\n"));
  assert.equal(parsed.hasChanges, true);
  assert.equal(parsed.hasStaged, true);
  assert.deepEqual(parsed.untracked, ["scripts/verify-loop.mjs"]);
  assert.deepEqual(parsed.changed, [
    "package.json",
    "scripts/verify-loop.mjs",
    "src/core/new.js",
    "styles.css",
  ]);
});

test("diff routing handles ui, pool, scripts, and mixed unmapped src fallback", () => {
  const uiPlan = planVerification({ changedFiles: ["styles.css"], mode: "fast", hasOxlint: true });
  assert.equal(uiPlan.flags.uiChanged, true);
  assert.equal(uiPlan.flags.fallbackUsed, false);
  const uiStep = uiPlan.steps.find((s) => s.id === "unit-tests");
  assert.ok(uiStep?.args.includes("test/theme.test.mjs"));
  assert.ok(uiStep?.args.includes("test/ui-guards.test.mjs"));

  const poolPlan = planVerification({ changedFiles: ["src/ui/pool-map-canvas.js"], mode: "fast" });
  const poolStep = poolPlan.steps.find((s) => s.id === "unit-tests");
  assert.ok(poolStep?.args.includes("test/pool-map.test.mjs"));
  assert.ok(poolStep?.args.includes("test/pool-topology.test.mjs"));

  const itemRefPlan = planVerification({ changedFiles: ["src/core/item-ref.js"], mode: "fast" });
  assert.equal(itemRefPlan.flags.fallbackUsed, false);
  assert.deepEqual(itemRefPlan.unmappedSrcFiles, []);
  const itemRefStep = itemRefPlan.steps.find((s) => s.id === "unit-tests");
  for (const expected of ["test/item-ref.test.mjs", "test/pool.test.mjs", "test/pool-map-select.test.mjs", "test/inbox.test.mjs"]) {
    assert.ok(itemRefStep?.args.includes(expected), `item-ref route missing ${expected}`);
  }

  for (const schedFile of ["src/host/local-scheduler.js", "src/core/review-scope.js"]) {
    const schedPlan = planVerification({ changedFiles: [schedFile], mode: "fast" });
    assert.equal(schedPlan.flags.fallbackUsed, false, `${schedFile} should not fall back`);
    const schedStep = schedPlan.steps.find((s) => s.id === "unit-tests");
    for (const expected of ["test/fsrs.test.mjs", "test/local-scheduler.test.mjs", "test/review-scope.test.mjs"]) {
      assert.ok(schedStep?.args.includes(expected), `${schedFile} missing ${expected}`);
    }
  }

  const mixed = planVerification({
    changedFiles: ["src/core/fsrs.js", "src/core/new-unmapped.js"],
    mode: "fast",
    branch: "feat/add-verify-loop-skill",
    hasWorktreeChanges: true,
  });
  assert.equal(mixed.flags.dirtyOnDefaultBranch, false);
  assert.equal(mixed.flags.fallbackUsed, true);
  assert.deepEqual(mixed.unmappedSrcFiles, ["src/core/new-unmapped.js"]);
  const mixedStep = mixed.steps.find((s) => s.id === "unit-tests");
  assert.ok(mixedStep?.args.includes("test/fsrs.test.mjs"));
  assert.ok(mixedStep?.args.includes("test/arch.test.mjs"));
  assert.ok(mixedStep?.args.includes("test/lint-guard.test.mjs"));

  const dirtyMain = planVerification({
    changedFiles: ["styles.css"],
    mode: "fast",
    branch: "main",
    hasWorktreeChanges: true,
  });
  assert.equal(dirtyMain.flags.dirtyOnDefaultBranch, true);
});

test("readArtifactBudget flags main.js (<200 KiB left) and styles.css (<32 KiB left)", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cw-budget-test-"));
  try {
    const mainMax = Math.floor(1.5 * 1024 * 1024);
    const cssMax = 160 * 1024;
    fs.writeFileSync(path.join(tmpDir, "main.js"), Buffer.alloc(mainMax - 300 * 1024));
    fs.writeFileSync(path.join(tmpDir, "styles.css"), Buffer.alloc(cssMax - 64 * 1024));
    assert.equal(readArtifactBudget(tmpDir).hasBudgetWarning, false);

    fs.writeFileSync(path.join(tmpDir, "main.js"), Buffer.alloc(mainMax - 100 * 1024));
    assert.equal(readArtifactBudget(tmpDir).hasBudgetWarning, true);

    fs.writeFileSync(path.join(tmpDir, "main.js"), Buffer.alloc(mainMax - 300 * 1024));
    fs.writeFileSync(path.join(tmpDir, "styles.css"), Buffer.alloc(cssMax - 16 * 1024));
    assert.equal(readArtifactBudget(tmpDir).hasBudgetWarning, true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("extractTopErrors strips ANSI and filters npm/node wrapper noise", () => {
  const esc = String.fromCharCode(27);
  const errors = extractTopErrors([
    "npm error code 1",
    "npm ERR! code ENOENT",
    "Node.js v22.12.0",
    "ELIFECYCLE Command failed with exit code 1.",
    `${esc}[31m✖ failing tests:${esc}[0m`,
    `${esc}[31m✖${esc}[0m failing test foo`,
    "test at test/foo.test.mjs:12:3",
    "TypeError: Cannot read properties of undefined",
    "src/core/fsrs.js:12:4: error: bad value",
  ].join("\n"));
  assert.equal(errors.length, 4);
  assert.ok(errors[0].includes("failing test foo"));
  assert.ok(!errors[0].includes(esc));
  assert.equal(errors[1], "test at test/foo.test.mjs:12:3");
  assert.equal(errors[2], "TypeError: Cannot read properties of undefined");
  assert.ok(errors[3].includes("src/core/fsrs.js:12:4: error: bad value"));
});

test("pruneOldVerifyDirs keeps only the newest directories", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cw-prune-test-"));
  try {
    for (let i = 0; i < 5; i += 1) {
      const dir = path.join(tmpDir, `card-walk-verify-run-${i}`);
      fs.mkdirSync(dir);
      const t = 1_700_000_000 + i * 10;
      fs.utimesSync(dir, t, t);
    }
    assert.equal(pruneOldVerifyDirs(tmpDir, 2), 3);
    assert.deepEqual(
      fs.readdirSync(tmpDir).sort(),
      ["card-walk-verify-run-3", "card-walk-verify-run-4"],
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("collectGitChanges unions branch diff and dirty worktree on feature branches", () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "cw-git-union-"));
  try {
    const git = (...args) => {
      const res = spawnSync("git", args, { cwd: repo, env: cleanGitEnv(), encoding: "utf8", windowsHide: true });
      assert.equal(res.status, 0, `git ${args.join(" ")} failed: ${res.stderr || res.stdout}`);
    };
    git("init", "-b", "main");
    git("config", "user.email", "test@example.com");
    git("config", "user.name", "Test");
    fs.writeFileSync(path.join(repo, "README.md"), "base\n", "utf8");
    git("add", "README.md");
    git("commit", "-m", "base");

    git("checkout", "-b", "feat/x");
    fs.mkdirSync(path.join(repo, "src", "core"), { recursive: true });
    fs.writeFileSync(path.join(repo, "src", "core", "a.js"), "export const a = 1;\n", "utf8");
    git("add", "src/core/a.js");
    git("commit", "-m", "add a");

    fs.writeFileSync(path.join(repo, "README.md"), "dirty\n", "utf8");

    const prevGitDir = process.env.GIT_DIR;
    const prevWorkTree = process.env.GIT_WORK_TREE;
    let unionInfo;
    try {
      process.env.GIT_DIR = path.join(repo, "nonexistent.git");
      process.env.GIT_WORK_TREE = path.join(repo, "nonexistent-wt");
      unionInfo = collectGitChanges(repo, null);
    } finally {
      if (prevGitDir === undefined) delete process.env.GIT_DIR;
      else process.env.GIT_DIR = prevGitDir;
      if (prevWorkTree === undefined) delete process.env.GIT_WORK_TREE;
      else process.env.GIT_WORK_TREE = prevWorkTree;
    }
    const cleaned = cleanGitEnv({ GIT_DIR: "/x", git_index_file: "/y", PATH: "/usr/bin" });
    assert.deepEqual(cleaned, { PATH: "/usr/bin" });
    assert.equal(unionInfo.diffBase, "main...HEAD+worktree");
    assert.equal(unionInfo.hasWorktreeChanges, true);
    assert.deepEqual(unionInfo.changedFiles, ["README.md", "src/core/a.js"]);

    const wtInfo = collectGitChanges(repo, null, { worktreeOnly: true });
    assert.equal(wtInfo.diffBase, "HEAD+worktree");
    assert.deepEqual(wtInfo.changedFiles, ["README.md"]);

    assert.throws(
      () => collectGitChanges(repo, "nonexistent-ref"),
      /git diff nonexistent-ref\.\.\.HEAD failed/,
    );

    git("checkout", "--", "README.md");
    git("checkout", "main");
    const cleanDefault = collectGitChanges(repo, null);
    assert.equal(cleanDefault.diffBase, "HEAD");
    assert.deepEqual(cleanDefault.changedFiles, []);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test("resolveExecutable avoids raw npm.cmd spawn on Windows", () => {
  const viaExecPath = resolveExecutable("npm", ["run", "lint"], {
    platform: "win32",
    execPath: "C:\\node\\node.exe",
    env: { npm_execpath: "C:\\node\\npm-cli.js" },
    existsSync: (p) => p === "C:\\node\\npm-cli.js",
  });
  assert.deepEqual(viaExecPath, { bin: "C:\\node\\node.exe", args: ["C:\\node\\npm-cli.js", "run", "lint"] });

  const viaBundled = resolveExecutable("npm", ["test"], {
    platform: "win32",
    execPath: "C:\\node\\node.exe",
    env: {},
    existsSync: (p) => p === "C:\\node\\node_modules\\npm\\bin\\npm-cli.js",
  });
  assert.deepEqual(viaBundled, {
    bin: "C:\\node\\node.exe",
    args: ["C:\\node\\node_modules\\npm\\bin\\npm-cli.js", "test"],
  });

  const viaCmd = resolveExecutable("npm", ["run", "build"], {
    platform: "win32",
    execPath: "C:\\node\\node.exe",
    env: {},
    existsSync: () => false,
  });
  assert.deepEqual(viaCmd, { bin: "cmd.exe", args: ["/d", "/s", "/c", "npm", "run", "build"] });

  const plan = planVerification({ changedFiles: ["README.md"], mode: "full" });
  for (const step of plan.steps) {
    assert.notEqual(step.cmd, "npm.cmd");
  }
});

test("CI workflow npm run check commands stay in sync with verify-loop full mode", () => {
  const ci = fs.readFileSync(path.join(ROOT, ".github", "workflows", "ci.yml"), "utf8").replace(/\r\n/g, "\n");
  assert.match(ci, /run:\s*npm run check\b/);

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const checkCmds = String(pkg.scripts.check || "").split("&&").map((s) => s.trim()).filter(Boolean);
  assert.ok(checkCmds.length >= 4, `unexpected scripts.check: ${pkg.scripts.check}`);

  const fullPlan = planVerification({ changedFiles: ["README.md"], mode: "full", hasStaged: true });
  const labels = new Set(fullPlan.steps.map((s) => s.label));
  for (const cmd of checkCmds) {
    assert.ok(labels.has(cmd), `verify-loop full mode missing CI command: ${cmd}`);
  }
});
