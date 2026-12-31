import test from "node:test";
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const repo = fileURLToPath(new URL("../", import.meta.url));

test("both browser builds ship exact GPL LICENSE and third-party notices", async () => {
  const workdir = await mkdtemp(path.join(os.tmpdir(), "ytmh-license-test-"));
  try {
    for (const filename of ["package.json", "manifest.chrome.json", "manifest.firefox.json", "LICENSE", "THIRD-PARTY-NOTICES.md"]) {
      await cp(path.join(repo, filename), path.join(workdir, filename));
    }
    await cp(path.join(repo, "_locales"), path.join(workdir, "_locales"), {recursive: true});
    await mkdir(path.join(workdir, "src"));
    await mkdir(path.join(workdir, "icons"));
    const license = await readFile(path.join(repo, "LICENSE"));
    const notices = await readFile(path.join(repo, "THIRD-PARTY-NOTICES.md"));
    for (const target of ["chrome", "firefox"]) {
      execFileSync(process.execPath, [path.join(repo, "scripts/build.mjs"), target], {cwd: workdir});
      assert.deepEqual(await readFile(path.join(workdir, "dist", target, "LICENSE")), license);
      assert.deepEqual(await readFile(path.join(workdir, "dist", target, "THIRD-PARTY-NOTICES.md")), notices);
    }
  } finally {
    await rm(workdir, {recursive: true, force: true});
  }
});
