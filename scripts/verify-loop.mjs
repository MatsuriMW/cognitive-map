#!/usr/bin/env node
// Diff-routed verification runner for card-walk (zero external dependencies).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_BRANCHES = new Set(["main", "master"]);
const MAX_MAIN_BYTES = Math.floor(1.5 * 1024 * 1024);
const WARN_MAIN_HEADROOM = 200 * 1024;
const MAX_CSS_BYTES = 160 * 1024;
const WARN_CSS_HEADROOM = 32 * 1024;

const ESC = String.fromCharCode(27);
const BEL = String.fromCharCode(7);
const ANSI_OSC_RE = new RegExp(`${ESC}\\]8;;.*?(?:${ESC}\\\\|${BEL})`, "g");
const ANSI_CSI_RE = new RegExp(`${ESC}\\[[0-9;?]*[ -/]*[@-~]`, "g");
const NPM_WRAPPER_RE = /^(?:npm error\s+(?:Lifecycle script|code|path|command|errno|A complete log)|npm error |npm WARN |npm ERR!|ELIFECYCLE\b|Command failed with exit code|Node\.js v\d)/i;

const ROUTE_RULES = [
  {
    match: (rel) =>
      rel.startsWith("src/core/fsrs")
      || rel.startsWith("src/core/review-scope")
      || rel.startsWith("src/host/scheduler")
      || rel.startsWith("src/host/local-scheduler"),
    tests: ["test/fsrs.test.mjs", "test/local-scheduler.test.mjs", "test/review-scope.test.mjs", "test/walk-session-fuzz.test.mjs"],
  },
  {
    match: (rel) =>
      rel.startsWith("src/core/delta")
      || rel.startsWith("src/host/alpha-log")
      || rel.startsWith("src/host/harvest")
      || rel.startsWith("src/host/inbox")
      || rel === "scripts/replay-delta.mjs",
    tests: [
      "test/delta.test.mjs",
      "test/delta-rules.test.mjs",
      "test/harvest.test.mjs",
      "test/inbox.test.mjs",
      "test/alpha-log.test.mjs",
      "test/replay-delta.test.mjs",
      "test/e2e-delta-loop.test.mjs",
      "test/walk-session-fuzz.test.mjs",
    ],
  },
  {
    match: (rel) => rel.startsWith("src/core/item-ref"),
    tests: [
      "test/item-ref.test.mjs",
      "test/pool.test.mjs",
      "test/pool-map-select.test.mjs",
      "test/inbox.test.mjs",
    ],
  },
  {
    match: (rel) =>
      rel.startsWith("src/core/pool")
      || rel.startsWith("src/host/pool")
      || rel.startsWith("src/ui/pool-map"),
    tests: [
      "test/pool.test.mjs",
      "test/pool-audit.test.mjs",
      "test/pool-map.test.mjs",
      "test/pool-map-select.test.mjs",
      "test/pool-map-time.test.mjs",
      "test/pool-topology.test.mjs",
    ],
  },
  {
    match: (rel) =>
      rel.startsWith("src/host/anki")
      || rel.startsWith("src/host/bridges")
      || rel.startsWith("src/host/state-sync")
      || rel.startsWith("src/host/relay"),
    tests: ["test/anki.test.mjs", "test/bridges-sync.test.mjs", "test/e2e-sync.test.mjs"],
  },
  {
    match: (rel) =>
      rel.startsWith("src/host/tutor-llm")
      || rel.startsWith("src/ui/tutor-chat")
      || rel.startsWith("src/ui/redteam-tutor")
      || rel.startsWith("src/core/think-loop"),
    tests: ["test/tutor-llm.test.mjs", "test/redteam-tutor.test.mjs", "test/think-loop.test.mjs"],
  },
  {
    match: (rel) => rel.startsWith("src/i18n/"),
    tests: ["test/arch.test.mjs"],
  },
  {
    match: (rel) => rel.startsWith("src/ui/walk-session"),
    tests: ["test/walk-session.test.mjs", "test/walk-session-fuzz.test.mjs"],
    ui: true,
  },
  {
    match: (rel) => rel === "styles.css" || rel.startsWith("src/ui/"),
    tests: ["test/arch.test.mjs", "test/theme.test.mjs", "test/ui-guards.test.mjs"],
    ui: true,
  },
  {
    match: (rel) =>
      rel.startsWith("scripts/")
      || ["eslint.config.mjs", "esbuild.config.mjs", "package.json", "manifest.json", "versions.json"].includes(rel),
    tests: ["test/arch.test.mjs", "test/lint-guard.test.mjs", "test/verify-loop.test.mjs"],
  },
];

export function normalizeRelPath(filePath) {
  let text = String(filePath || "").replace(/\\/g, "/").trim();
  while (text.startsWith("./")) text = text.slice(2);
  while (text.includes("//")) text = text.replace("//", "/");
  return text;
}

export function stripAnsi(text) {
  return String(text || "").replace(ANSI_OSC_RE, "").replace(ANSI_CSI_RE, "");
}

export function extractTopErrors(text, limit = 5) {
  const lines = stripAnsi(text).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const highSignal = [];
  const fallback = [];
  const seen = new Set();

  const push = (bucket, line) => {
    const snippet = line.slice(0, 240);
    if (!seen.has(snippet)) {
      seen.add(snippet);
      bucket.push(snippet);
    }
  };

  for (const line of lines) {
    if (NPM_WRAPPER_RE.test(line)) continue;
    if (/^(?:✗|✖|×)\s*failing tests:?$/i.test(line)) continue;
    if (
      /^(?:✗|✖|×|not ok\b|test at .+:\d+(?::\d+)?$|AssertionError\b|SyntaxError\b|TypeError\b|ReferenceError\b|RangeError\b|error\[E\d+\])/i.test(line)
      || /^\S+\.(?:m?js|cjs|ts):\d+(?::\d+)?[:\s]/.test(line)
      || /\S+:\d+(?::\d+)?:\s*error:\s+/i.test(line)
      || line.includes("error:")
    ) {
      push(highSignal, line);
      continue;
    }
    if (/^(?:fail|error)\b/i.test(line) || /violation/i.test(line)) {
      push(fallback, line);
    }
  }

  const results = [...highSignal, ...fallback].slice(0, limit);
  if (!results.length && lines.length) return [lines[lines.length - 1].slice(0, 240)];
  return results;
}

export function parseStatusPorcelain(stdout) {
  const changed = new Set();
  const untracked = new Set();
  let hasStaged = false;

  for (const rawLine of String(stdout || "").split(/\r?\n/)) {
    if (rawLine.length < 4) continue;
    const x = rawLine[0];
    const y = rawLine[1];
    let filePart = rawLine.slice(3);
    if (filePart.includes(" -> ")) filePart = filePart.split(" -> ").slice(1).join(" -> ");
    const rel = normalizeRelPath(filePart);
    if (!rel) continue;
    changed.add(rel);
    if (x !== " " && x !== "?") hasStaged = true;
    if (x === "?" && y === "?") untracked.add(rel);
  }

  return {
    hasChanges: changed.size > 0,
    hasStaged,
    changed: [...changed].sort(),
    untracked: [...untracked].sort(),
  };
}

export function pruneOldVerifyDirs(baseDir, keep = 10) {
  let entries;
  try {
    entries = fs.readdirSync(baseDir, { withFileTypes: true })
      .filter((ent) => ent.isDirectory() && ent.name.startsWith("card-walk-verify-"))
      .map((ent) => {
        const abs = path.join(baseDir, ent.name);
        return { abs, mtimeMs: fs.statSync(abs).mtimeMs };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs);
  } catch {
    return 0;
  }
  let removed = 0;
  for (const old of entries.slice(Math.max(keep, 0))) {
    try {
      fs.rmSync(old.abs, { recursive: true, force: true });
      removed += 1;
    } catch {
      continue;
    }
  }
  return removed;
}

export function readArtifactBudget(root = DEFAULT_ROOT) {
  const targets = [
    { file: "main.js", maxBytes: MAX_MAIN_BYTES, warnHeadroomBytes: WARN_MAIN_HEADROOM },
    { file: "styles.css", maxBytes: MAX_CSS_BYTES, warnHeadroomBytes: WARN_CSS_HEADROOM },
  ];
  const artifacts = targets.map(({ file, maxBytes, warnHeadroomBytes }) => {
    const abs = path.join(root, file);
    if (!fs.existsSync(abs)) {
      return { file, exists: false, bytes: 0, maxBytes, remainingBytes: maxBytes, pct: 0, warn: false };
    }
    const bytes = fs.statSync(abs).size;
    const remainingBytes = maxBytes - bytes;
    const pct = Number(((bytes / maxBytes) * 100).toFixed(1));
    return { file, exists: true, bytes, maxBytes, remainingBytes, pct, warn: remainingBytes < warnHeadroomBytes };
  });
  return {
    artifacts,
    hasBudgetWarning: artifacts.some((item) => item.warn),
  };
}

function makeStep(id, label, cmd, args, skipReason = null, { stripGitEnv = false } = {}) {
  return { id, label, cmd, args, skipReason, stripGitEnv };
}

export function cleanGitEnv(baseEnv = process.env) {
  const env = { ...baseEnv };
  for (const key of Object.keys(env)) {
    if (/^GIT_/i.test(key)) delete env[key];
  }
  return env;
}

function detectOxlint() {
  const checkCmd = process.platform === "win32" ? "where" : "which";
  const res = spawnSync(checkCmd, ["oxlint"], { encoding: "utf8", windowsHide: true });
  return res.status === 0;
}

export function resolveExecutable(
  cmd,
  args,
  {
    platform = process.platform,
    execPath = process.execPath,
    env = process.env,
    existsSync = fs.existsSync,
  } = {},
) {
  if (cmd === "node") {
    return { bin: execPath, args };
  }
  if (cmd === "npm") {
    const npmExecPath = env.npm_execpath;
    if (npmExecPath && /\.(?:js|cjs|mjs)$/i.test(npmExecPath) && existsSync(npmExecPath)) {
      return { bin: execPath, args: [npmExecPath, ...args] };
    }
    if (platform === "win32") {
      const bundledCli = path.win32.join(path.win32.dirname(execPath), "node_modules", "npm", "bin", "npm-cli.js");
      if (existsSync(bundledCli)) {
        return { bin: execPath, args: [bundledCli, ...args] };
      }
      return { bin: "cmd.exe", args: ["/d", "/s", "/c", "npm", ...args] };
    }
    return { bin: "npm", args };
  }
  return { bin: cmd, args };
}

export function planVerification({
  changedFiles = [],
  mode = "fast",
  hasStaged = false,
  branch = null,
  hasWorktreeChanges = false,
  hasOxlint = false,
}) {
  const npmCmd = "npm";
  const normalized = [...new Set(changedFiles.map(normalizeRelPath).filter(Boolean))].sort();
  const flags = {
    uiChanged: false,
    fallbackUsed: false,
    dirtyOnDefaultBranch: Boolean(branch && DEFAULT_BRANCHES.has(branch) && hasWorktreeChanges),
  };

  if (mode === "full") {
    const steps = [
      makeStep("lint", "npm run lint", npmCmd, ["run", "lint"]),
      hasOxlint
        ? makeStep("oxlint", "oxlint src test scripts", "oxlint", ["src", "test", "scripts", "esbuild.config.mjs", "eslint.config.mjs"])
        : makeStep("oxlint", "oxlint src test scripts", "oxlint", [], "oxlint not installed"),
      makeStep("test", "npm test", npmCmd, ["test"]),
      makeStep("build", "npm run build", npmCmd, ["run", "build"]),
      makeStep("syntax-check", "node --check main.js", "node", ["--check", "main.js"]),
      makeStep("git-diff-check", "git diff --check", "git", ["-c", "core.quotepath=false", "diff", "--no-ext-diff", "--check"], null, { stripGitEnv: true }),
    ];
    if (hasStaged) {
      steps.push(makeStep(
        "git-diff-cached-check",
        "git diff --cached --check",
        "git",
        ["-c", "core.quotepath=false", "diff", "--cached", "--no-ext-diff", "--check"],
        null,
        { stripGitEnv: true },
      ));
    }
    return { mode, steps, flags, unmappedSrcFiles: [] };
  }

  const selectedTests = new Set();
  const matchedSrc = new Set();
  let needsLint = false;

  for (const rel of normalized) {
    let matchedRule = false;
    for (const rule of ROUTE_RULES) {
      if (rule.match(rel)) {
        matchedRule = true;
        needsLint = true;
        for (const t of rule.tests) selectedTests.add(t);
        if (rule.ui) flags.uiChanged = true;
      }
    }
    if (matchedRule && rel.startsWith("src/")) matchedSrc.add(rel);
    if (rel.startsWith("test/") && rel.endsWith(".test.mjs")) {
      needsLint = true;
      selectedTests.add(rel);
    }
    if (rel.endsWith(".js") && rel.startsWith("src/")) needsLint = true;
  }

  const unmappedSrcFiles = normalized.filter((rel) => rel.startsWith("src/") && !matchedSrc.has(rel));
  if (unmappedSrcFiles.length > 0) {
    flags.fallbackUsed = true;
    needsLint = true;
    selectedTests.add("test/arch.test.mjs");
    selectedTests.add("test/lint-guard.test.mjs");
  }

  const steps = [];
  if (needsLint) {
    steps.push(makeStep("lint", "npm run lint", npmCmd, ["run", "lint"]));
    if (hasOxlint) {
      steps.push(makeStep("oxlint", "oxlint src test scripts", "oxlint", ["src", "test", "scripts", "esbuild.config.mjs", "eslint.config.mjs"]));
    }
  }
  if (selectedTests.size > 0) {
    const ordered = [...selectedTests].sort();
    steps.push(makeStep(
      "unit-tests",
      `node --test (${ordered.length} file(s))`,
      "node",
      ["--import", "./test/helpers/register-obsidian.mjs", "--test", ...ordered],
    ));
  }
  if (steps.length === 0) {
    const reason = normalized.length === 0 ? "no changed files detected" : "docs/metadata changes only";
    steps.push(makeStep("no-changes", "no verification steps required", "", [], reason));
  }
  return { mode, steps, flags, unmappedSrcFiles };
}

function runGit(root, args) {
  return spawnSync("git", ["-c", "core.quotepath=false", ...args], {
    cwd: root,
    env: cleanGitEnv(),
    encoding: "utf8",
    windowsHide: true,
  });
}

export function collectGitChanges(root = DEFAULT_ROOT, baseOverride = null, { worktreeOnly = false } = {}) {
  const branchRes = runGit(root, ["rev-parse", "--abbrev-ref", "HEAD"]);
  const branch = branchRes.status === 0 ? branchRes.stdout.trim() : "unknown";

  const statusRes = runGit(root, ["status", "--porcelain=v1", "-uall"]);
  if (statusRes.status !== 0) {
    throw new Error(`git status failed: ${(statusRes.stderr || statusRes.stdout).trim()}`);
  }
  const status = parseStatusPorcelain(statusRes.stdout);
  const worktreeSet = new Set();
  if (status.hasChanges) {
    const diffRes = runGit(root, ["diff", "--no-ext-diff", "--name-only", "HEAD"]);
    if (diffRes.status === 0) {
      for (const line of diffRes.stdout.split(/\r?\n/)) {
        const rel = normalizeRelPath(line);
        if (rel) worktreeSet.add(rel);
      }
    }
    for (const rel of status.untracked) worktreeSet.add(rel);
    for (const rel of status.changed) worktreeSet.add(rel);
  }

  const base = baseOverride || "main";
  const includeBranchDiff = !worktreeOnly && (Boolean(baseOverride) || !DEFAULT_BRANCHES.has(branch));
  const branchSet = new Set();
  let branchDiffUsed = false;
  if (includeBranchDiff) {
    const diffRes = runGit(root, ["diff", "--no-ext-diff", "--name-only", `${base}...HEAD`]);
    if (diffRes.status === 0) {
      branchDiffUsed = true;
      for (const line of diffRes.stdout.split(/\r?\n/)) {
        const rel = normalizeRelPath(line);
        if (rel) branchSet.add(rel);
      }
    } else if (baseOverride || !status.hasChanges) {
      throw new Error(`git diff ${base}...HEAD failed: ${(diffRes.stderr || diffRes.stdout).trim()}`);
    }
  }

  const changedFiles = [...new Set([...branchSet, ...worktreeSet])].sort();
  let diffBase = "HEAD";
  if (branchDiffUsed && status.hasChanges) diffBase = `${base}...HEAD+worktree`;
  else if (branchDiffUsed) diffBase = `${base}...HEAD`;
  else if (status.hasChanges) diffBase = "HEAD+worktree";
  else if (worktreeOnly) diffBase = "worktree-only";

  return {
    branch,
    diffBase,
    hasWorktreeChanges: status.hasChanges,
    hasStaged: status.hasStaged,
    changedFiles,
  };
}

function runCommandChronological(cmd, args, cwd, timeoutMs = 180000, { stripGitEnv = false } = {}) {
  return new Promise((resolve) => {
    const chunks = [];
    let settled = false;
    let killTimer = null;
    const finish = (exitCode) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (killTimer) clearTimeout(killTimer);
      resolve({ exitCode, output: Buffer.concat(chunks).toString("utf8") });
    };

    const { bin, args: resolvedArgs } = resolveExecutable(cmd, args);
    const child = spawn(bin, resolvedArgs, {
      cwd,
      env: stripGitEnv ? cleanGitEnv() : process.env,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    const timer = setTimeout(() => {
      chunks.push(Buffer.from(`\nTimed out after ${timeoutMs / 1000}s\n`, "utf8"));
      try {
        child.kill("SIGTERM");
      } catch {
        // Ignore kill failures on already-exited processes.
      }
      killTimer = setTimeout(() => {
        if (settled) return;
        try {
          child.kill("SIGKILL");
        } catch {
          // Ignore kill failures on already-exited processes.
        }
      }, 2000);
      killTimer.unref();
      finish(124);
    }, timeoutMs);
    child.stdout.on("data", (buf) => chunks.push(buf));
    child.stderr.on("data", (buf) => chunks.push(buf));
    child.on("error", (err) => {
      chunks.push(Buffer.from(`${err.message}\n`, "utf8"));
      finish(127);
    });
    child.on("close", (code) => finish(code ?? 1));
  });
}

function parseArgs(argv) {
  const opts = { mode: "fast", base: null, json: false, dryRun: false, worktreeOnly: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--mode" && argv[i + 1]) {
      opts.mode = argv[i + 1];
      i += 1;
    } else if (arg === "--base" && argv[i + 1]) {
      opts.base = argv[i + 1];
      i += 1;
    } else if (arg === "--json") opts.json = true;
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--worktree-only") opts.worktreeOnly = true;
  }
  if (opts.mode !== "fast" && opts.mode !== "full") {
    throw new Error(`Invalid --mode: ${opts.mode}`);
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const gitInfo = collectGitChanges(DEFAULT_ROOT, opts.base, { worktreeOnly: opts.worktreeOnly });
  const plan = planVerification({
    changedFiles: gitInfo.changedFiles,
    mode: opts.mode,
    hasStaged: gitInfo.hasStaged,
    branch: gitInfo.branch,
    hasWorktreeChanges: gitInfo.hasWorktreeChanges,
    hasOxlint: detectOxlint(),
  });

  if (opts.dryRun) {
    const payload = { repo: "card-walk", dryRun: true, ...gitInfo, ...plan };
    if (opts.json) console.log(JSON.stringify(payload, null, 2));
    else {
      console.log(`DRY-RUN card-walk (${opts.mode}) branch=${gitInfo.branch} diffBase=${gitInfo.diffBase} files=${gitInfo.changedFiles.length}`);
      if (plan.flags.dirtyOnDefaultBranch) {
        console.log(`WARN: uncommitted changes on '${gitInfo.branch}' — switch to a feature branch before committing.`);
      }
      if (plan.flags.fallbackUsed) {
        console.log(`FALLBACK: unmapped src files: ${plan.unmappedSrcFiles.join(", ")}`);
      }
      for (const step of plan.steps) {
        const tag = step.skipReason ? `SKIP (${step.skipReason})` : "PLAN";
        console.log(`  [${tag}] ${step.id}: ${step.label}`);
      }
    }
    return;
  }

  const runStarted = Date.now();
  const tmpRoot = os.tmpdir();
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const logDir = path.join(tmpRoot, `card-walk-verify-${stamp}-${process.pid}`);
  fs.mkdirSync(logDir, { recursive: true });
  pruneOldVerifyDirs(tmpRoot, 10);

  const stepResults = [];
  let failed = false;
  for (let i = 0; i < plan.steps.length; i += 1) {
    const step = plan.steps[i];
    if (step.skipReason) {
      stepResults.push({
        id: step.id, label: step.label, status: "SKIP", durationMs: 0, exitCode: 0,
        reason: step.skipReason, logPath: null, topErrors: [], firstError: null,
      });
      continue;
    }
    if (failed) {
      stepResults.push({
        id: step.id, label: step.label, status: "SKIP", durationMs: 0, exitCode: null,
        reason: "previous step failed", logPath: null, topErrors: [], firstError: null,
      });
      continue;
    }
    const logPath = path.join(logDir, `${String(i + 1).padStart(2, "0")}-${step.id}.log`);
    const started = Date.now();
    const res = await runCommandChronological(step.cmd, step.args, DEFAULT_ROOT, 180000, { stripGitEnv: step.stripGitEnv });
    const durationMs = Date.now() - started;
    fs.writeFileSync(logPath, res.output, "utf8");
    const ok = res.exitCode === 0;
    const topErrors = ok ? [] : extractTopErrors(res.output, 5);
    stepResults.push({
      id: step.id, label: step.label, status: ok ? "PASS" : "FAIL", durationMs, exitCode: res.exitCode,
      logPath, topErrors, firstError: topErrors[0] || null,
    });
    if (!ok) failed = true;
  }

  const artifactBudget = readArtifactBudget(DEFAULT_ROOT);
  const summary = {
    repo: "card-walk",
    ok: !failed,
    mode: opts.mode,
    platform: process.platform,
    ...gitInfo,
    flags: plan.flags,
    unmappedSrcFiles: plan.unmappedSrcFiles,
    metrics: {
      totalDurationMs: Date.now() - runStarted,
      artifactBudget,
    },
    logDir,
    steps: stepResults,
  };
  const summaryPath = path.join(logDir, "summary.json");
  fs.writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, "utf8");

  if (opts.json) {
    console.log(JSON.stringify({ ...summary, summaryPath }, null, 2));
  } else {
    console.log(`\n=== card-walk verify (${opts.mode}) [${summary.ok ? "PASS" : "FAIL"}] ===`);
    console.log(`Branch: ${gitInfo.branch} | Diff base: ${gitInfo.diffBase} (${gitInfo.changedFiles.length} file(s))`);
    if (plan.flags.dirtyOnDefaultBranch) {
      console.log(`WARN: uncommitted changes on '${gitInfo.branch}' — switch to a feature branch before committing.`);
    }
    if (plan.flags.fallbackUsed) {
      console.log(`FALLBACK: unmapped src files (${plan.unmappedSrcFiles.join(", ")})`);
    }
    for (const item of stepResults) {
      const extra = item.status === "SKIP" ? `(${item.reason})` : `${(item.durationMs / 1000).toFixed(2)}s -> ${item.logPath}`;
      console.log(`  [${item.status}] ${item.id.padEnd(22)} ${item.label}  ${extra}`);
      for (const err of item.topErrors.slice(0, 3)) console.log(`         error: ${err}`);
    }
    console.log("Artifact budget:");
    for (const art of artifactBudget.artifacts) {
      if (!art.exists) console.log(`  - ${art.file}: missing`);
      else {
        const tag = art.warn ? " [BUDGET WARN]" : "";
        console.log(`  - ${art.file}: ${(art.bytes / 1024).toFixed(1)} KiB / ${(art.maxBytes / 1024).toFixed(1)} KiB (${art.pct}%, remaining ${(art.remainingBytes / 1024).toFixed(1)} KiB)${tag}`);
      }
    }
    console.log(`Summary: ${summaryPath}`);
  }
  if (failed) process.exit(1);
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
