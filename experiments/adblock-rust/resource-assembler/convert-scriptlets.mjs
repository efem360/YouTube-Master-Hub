import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [upstreamRoot, outputPath] = process.argv.slice(2);
if (!upstreamRoot || !outputPath) {
  throw new Error("usage: node convert-scriptlets.mjs <uBlock-src-root> <output-json>");
}

// uBO's scriptlet entry point registers the complete current ES-module graph.
// Its registration metadata provides canonical names, aliases, dependency edges,
// and requiresTrust. Importing it lets Node's ESM loader resolve the real graph;
// no source concatenation or regex-based import rewriting is used.
globalThis.self ??= globalThis;
const entry = pathToFileURL(path.resolve(upstreamRoot, "js/resources/scriptlets.js")).href;
const { builtinScriptlets } = await import(entry);
if (!Array.isArray(builtinScriptlets) || builtinScriptlets.length === 0) {
  throw new Error("uBlock scriptlet entry point registered no scriptlets");
}

const byName = new Map();
for (const item of builtinScriptlets) {
  const { name, fn, aliases, dependencies, requiresTrust } = item;
  if (typeof name !== "string" || typeof fn !== "function") {
    throw new Error("invalid uBlock scriptlet registration");
  }
  if (byName.has(name)) throw new Error(`duplicate uBlock resource name: ${name}`);
  const rawSource = Function.prototype.toString.call(fn);
  const isHelper = name.endsWith(".fn");
  let source;
  if (isHelper) {
    // Rust concatenates fn/javascript resources into the injected prelude.
    // Bind helper expressions to their registered identifier for dependents.
    if (!/^[A-Za-z_$][\\w$]*$/.test(fn.name)) {
      throw new Error(`helper has no safe identifier: ${name}`);
    }
    source = `const ${fn.name} = (${rawSource});`;
  } else {
    if (!/^function\\s+[^ (]+\\s*\\(/.test(rawSource)) {
      throw new Error(`scriptlet is not a named function supported by adblock-rust: ${name}`);
    }
    source = rawSource;
  }
  const deps = Array.isArray(dependencies) ? dependencies : [];
  if (deps.some(dep => typeof dep !== "string" || dep.length === 0)) {
    throw new Error(`invalid dependency metadata for ${name}`);
  }
  byName.set(name, {
    name,
    aliases: Array.isArray(aliases) ? aliases : [],
    dependencies: deps,
    requiresTrust: requiresTrust === true,
    source
  });
}

for (const resource of byName.values()) {
  for (const dependency of resource.dependencies) {
    if (!byName.has(dependency)) {
      throw new Error(`unresolved uBlock dependency ${dependency} required by ${resource.name}`);
    }
  }
}

for (const required of ["json-prune.js", "trusted-edit-inbound-object.js"]) {
  if (!byName.has(required)) throw new Error(`pinned uBlock source is missing ${required}`);
}

const resources = [...byName.values()].map(resource => ({
  name: resource.name,
  aliases: resource.aliases,
  kind: { mime: resource.name.endsWith(".fn") ? "fn/javascript" : "application/javascript" },
  content: Buffer.from(resource.source, "utf8").toString("base64"),
  dependencies: resource.dependencies,
  // adblock-rust PermissionMask bit 0 is the trust capability used by this
  // isolated fixture. Trusted filter lists must receive this bit explicitly.
  permission: resource.requiresTrust ? 1 : 0
}));

await writeFile(outputPath, JSON.stringify(resources, null, 2) + "\n", "utf8");
const summary = {
  converter: "uBlock registered ES-module graph -> adblock-rust Resource[]",
  source: entry,
  resources: resources.length,
  function_resources: resources.filter(r => r.kind.mime === "fn/javascript").length,
  scriptlets: resources.filter(r => r.kind.mime === "application/javascript").length,
  trusted_resources: resources.filter(r => r.permission !== 0).map(r => r.name),
  required: ["json-prune.js", "trusted-edit-inbound-object.js"],
  result: "ok"
};
console.log(JSON.stringify(summary));
