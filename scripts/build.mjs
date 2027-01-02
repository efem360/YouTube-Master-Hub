import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { storeLocales, validateStoreMetadata } from "./store-metadata-locales.mjs";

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
const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const extensionVersion = packageJson.version.split("-")[0];
if (!/^\d+\.\d+\.\d+(?:\.\d+)?$/.test(extensionVersion)) {
  throw new Error(`Invalid extension version derived from package.json: ${extensionVersion}`);
}
manifest.version = extensionVersion;
if (target === "chrome" && packageJson.version !== extensionVersion) manifest.version_name = packageJson.version;
else delete manifest.version_name;

validateStoreMetadata(root, manifest, "source");
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await cp(path.join(root, "src"), path.join(outDir, "src"), { recursive: true });
await cp(path.join(root, "icons"), path.join(outDir, "icons"), { recursive: true });
for (const locale of storeLocales(target)) {
  await cp(path.join(root, "_locales", locale), path.join(outDir, "_locales", locale), {recursive: true});
}
await cp(path.join(root, "LICENSE"), path.join(outDir, "LICENSE"));
await cp(path.join(root, "THIRD-PARTY-NOTICES.md"), path.join(outDir, "THIRD-PARTY-NOTICES.md"));
await writeFile(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

validateStoreMetadata(outDir, manifest, target);

console.log(`Built ${target} package at dist/${target}`);
