import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { validateStoreMetadata } from "./store-metadata-locales.mjs";

const root = process.cwd();
const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const expectedVersion = packageJson.version.split("-")[0];
const manifestFiles = ["manifest.chrome.json", "manifest.firefox.json"];
const errors = [];

const entry = await readFile(path.join(root, "src/content/entry.js"), "utf8");
const panel = await readFile(path.join(root, "src/content/panel.js"), "utf8");
if (entry.match(/const BUILD_VERSION = "([^"]+)"/)?.[1] !== packageJson.version) {
  errors.push("src/content/entry.js: BUILD_VERSION must match package.json");
}
if (panel.match(/version = "([^"]+)"/)?.[1] !== packageJson.version) {
  errors.push("src/content/panel.js: default version must match package.json");
}
for (const filename of ["CHANGELOG.md", "CHANGELOG.tr.md"]) {
  const log = await readFile(path.join(root, filename), "utf8");
  if (!log.includes(`## ${packageJson.version}`)) errors.push(`${filename}: missing current version heading`);
}

const requiredDataTypes = new Set([
  "authenticationInfo", "bookmarksInfo", "browsingActivity",
  "financialAndPaymentInfo", "healthInfo", "locationInfo",
  "personalCommunications", "personallyIdentifyingInfo",
  "searchTerms", "websiteActivity", "websiteContent"
]);
const optionalDataTypes = new Set([...requiredDataTypes, "technicalAndInteraction"]);

for (const filename of manifestFiles) {
  const manifest = JSON.parse(await readFile(path.join(root, filename), "utf8"));
  try { validateStoreMetadata(root, manifest, "source"); }
  catch (error) { errors.push(`${filename}: ${error.message}`); }
  if (manifest.manifest_version !== 3) errors.push(`${filename}: manifest_version must be 3`);
  if (manifest.version !== expectedVersion) errors.push(`${filename}: version must match package.json base version ${expectedVersion}`);
  if (filename === "manifest.chrome.json") {
    if (packageJson.version !== expectedVersion && manifest.version_name !== packageJson.version) {
      errors.push(`${filename}: a development manifest version_name must match package.json`);
    } else if (packageJson.version === expectedVersion && manifest.version_name && manifest.version_name !== packageJson.version) {
      errors.push(`${filename}: a stable manifest must not display another version`);
    }
  } else if (manifest.version_name !== undefined) {
    errors.push(`${filename}: Firefox does not support manifest version_name; the panel displays the full build version`);
  }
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
const dataPermissions = firefox.browser_specific_settings?.gecko?.data_collection_permissions;
const required = dataPermissions?.required;
const optional = dataPermissions?.optional ?? [];

if (!Array.isArray(required) || required.length === 0) {
  errors.push("manifest.firefox.json: data_collection_permissions.required must be a non-empty array");
} else {
  if (required.includes("none") && required.length !== 1) {
    errors.push('manifest.firefox.json: "none" cannot be combined with other required data types');
  }
  for (const type of required) {
    if (type !== "none" && !requiredDataTypes.has(type)) {
      errors.push(`manifest.firefox.json: unsupported required data type ${type}`);
    }
  }
}

if (!Array.isArray(optional)) {
  errors.push("manifest.firefox.json: data_collection_permissions.optional must be an array");
} else {
  for (const type of optional) {
    if (!optionalDataTypes.has(type)) {
      errors.push(`manifest.firefox.json: unsupported optional data type ${type}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("Manifest, data-collection declarations and source-path checks passed.");
