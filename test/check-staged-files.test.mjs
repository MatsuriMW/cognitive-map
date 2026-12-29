import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  DEFAULT_MAX_BYTES,
  parseRawStagedEntries,
  validateStagedFiles,
} from "../scripts/check-staged-files.mjs";

const SCRIPT_PATH = path.resolve(import.meta.dirname, "..", "scripts", "check-staged-files.mjs");

function makeTempRepo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cognitive-map-staged-guard-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const baseEnv = {
    ...process.env,
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: path.join(dir, ".gitconfig"),
  };
  delete baseEnv.GIT_INDEX_FILE;
  delete baseEnv.ALLOW_LARGE_ASSET;
  const git = (args, extraEnv = undefined) => {
    const res = spawnSync("git", args, {
      cwd: dir,
      env: extraEnv ? { ...baseEnv, ...extraEnv } : baseEnv,
      encoding: "utf8",
      windowsHide: true,
    });
    assert.equal(res.status, 0, `git ${args.join(" ")} failed: ${res.stderr || res.stdout}`);
    return res;
  };
  git(["init", "-q"]);
  git(["config", "user.name", "Test"]);
  git(["config", "user.email", "test@example.com"]);
  return { dir, baseEnv, git };
}

test("parseRawStagedEntries parses regular files and renames while skipping non-regular modes", () => {
  const sha = "a".repeat(40);
  const raw = [
    `:100644 100644 ${sha} ${sha} M`, "src/a.js",
    `:100644 100644 ${sha} ${sha} R100`, "src/old.js", "src/new.js",
    `:120000 120000 ${sha} ${sha} A`, "link.js",
    "",
  ].join("\0");
  assert.deepEqual(parseRawStagedEntries(raw), [
    { path: "src/a.js", sha },
    { path: "src/new.js", sha },
  ]);
});

test("validateStagedFiles allows small staged files and allowlisted main.js", (t) => {
  const { dir, git } = makeTempRepo(t);
  fs.writeFileSync(path.join(dir, "small.txt"), "ok\n");
  fs.writeFileSync(path.join(dir, "main.js"), Buffer.alloc(DEFAULT_MAX_BYTES + 1024, 0x78));
  git(["add", "small.txt", "main.js"]);

  const res = validateStagedFiles({ root: dir, allowLarge: false });
  assert.equal(res.ok, true);
  assert.equal(res.checked, 2);
  assert.deepEqual(res.errors, []);
  assert.deepEqual(res.warnings, []);
});

test("validateStagedFiles blocks blobs >1024 KB unless ALLOW_LARGE_ASSET=1", (t) => {
  const { dir, git } = makeTempRepo(t);
  fs.writeFileSync(path.join(dir, "big.bin"), Buffer.alloc(DEFAULT_MAX_BYTES + 1024, 0x61));
  git(["add", "big.bin"]);

  const blocked = validateStagedFiles({ root: dir, allowLarge: false });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.warnings.length, 0);
  assert.equal(blocked.errors.length, 1);
  assert.match(blocked.errors[0], /big\.bin/);
  assert.match(blocked.errors[0], /1025\.0KB/);

  const bypassed = validateStagedFiles({ root: dir, allowLarge: true });
  assert.equal(bypassed.ok, true);
  assert.equal(bypassed.errors.length, 0);
  assert.equal(bypassed.warnings.length, 1);
  assert.match(bypassed.warnings[0], /ALLOW_LARGE_ASSET=1/);
});

test("CLI preserves GIT_INDEX_FILE for partial commits", (t) => {
  const { dir, baseEnv, git } = makeTempRepo(t);
  fs.writeFileSync(path.join(dir, "big.bin"), Buffer.alloc(DEFAULT_MAX_BYTES + 1024, 0x62));
  const altIndex = path.join(dir, ".git", "alt.index");
  git(["add", "big.bin"], { GIT_INDEX_FILE: altIndex });

  const cleanRes = spawnSync(process.execPath, [SCRIPT_PATH], {
    cwd: dir,
    env: baseEnv,
    encoding: "utf8",
    windowsHide: true,
  });
  assert.equal(cleanRes.status, 0, cleanRes.stderr || cleanRes.stdout);

  const altRes = spawnSync(process.execPath, [SCRIPT_PATH], {
    cwd: dir,
    env: { ...baseEnv, GIT_INDEX_FILE: altIndex },
    encoding: "utf8",
    windowsHide: true,
  });
  assert.equal(altRes.status, 1);
  assert.match(altRes.stderr, /big\.bin/);
});
