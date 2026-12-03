import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const target = process.argv[2];
const manifests = {
  chrome: "manifest.chrome.json",
  firefox: "manifest.firefox.json"
};

if (!Object.hasOwn(manifests, target)) {
  console.error("Usage: node scripts/build.mjs <chrome|firefox>");
  process.exit(2);
}

const root = process.cwd();
const outDir = path.join(root, "dist", target);
const manifestPath = path.join(root, manifests[target]);
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await cp(path.join(root, "src"), path.join(outDir, "src"), { recursive: true });
await writeFile(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

console.log(`Built ${target} package at dist/${target}`);
