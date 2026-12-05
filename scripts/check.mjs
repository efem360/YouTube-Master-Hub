import { access, readFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const expectedVersion = packageJson.version.split("-")[0];
const manifestFiles = ["manifest.chrome.json", "manifest.firefox.json"];
const errors = [];

for (const filename of manifestFiles) {
  const manifest = JSON.parse(await readFile(path.join(root, filename), "utf8"));
  if (manifest.manifest_version !== 3) errors.push(`${filename}: manifest_version must be 3`);
  if (manifest.version !== expectedVersion) errors.push(`${filename}: version must match package.json base version ${expectedVersion}`);
  if (!manifest.content_scripts?.length) errors.push(`${filename}: missing content_scripts`);

  for (const script of manifest.content_scripts ?? []) {
    for (const file of script.js ?? []) {
      try {
        await access(path.join(root, file));
      } catch {
        errors.push(`${filename}: missing content script ${file}`);
      }
    }
  }

  for (const iconPath of Object.values(manifest.action?.default_icon ?? {})) {
    try { await access(path.join(root, iconPath)); }
    catch { errors.push(`${filename}: missing toolbar icon ${iconPath}`); }
  }

  if ((manifest.host_permissions ?? []).some((host) => host === "<all_urls>")) {
    errors.push(`${filename}: broad <all_urls> host permission is not allowed`);
  }
}

const firefox = JSON.parse(await readFile(path.join(root, "manifest.firefox.json"), "utf8"));
if (!firefox.browser_specific_settings?.gecko?.data_collection_permissions?.required?.includes("none")) {
  errors.push("manifest.firefox.json: declare the current no-data-collection state");
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("Manifest and source-path checks passed.");
