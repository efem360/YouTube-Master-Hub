import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

// Official Chrome Web Store developer locale codes. Mozilla also supports Khmer.
export const CHROMIUM_STORE_LOCALES = Object.freeze(["ar","am","bg","bn","ca","cs","da","de","el","en","en_AU","en_GB","en_US","es","es_419","et","fa","fi","fil","fr","gu","he","hi","hr","hu","id","it","ja","kn","ko","lt","lv","ml","mr","ms","nl","no","pl","pt_BR","pt_PT","ro","ru","sk","sl","sr","sv","sw","ta","te","th","tr","uk","vi","zh_CN","zh_TW"]);
export const FIREFOX_STORE_LOCALES = Object.freeze([...CHROMIUM_STORE_LOCALES, "km"]);
export function storeLocales(target) {
  if (target === "chrome") return CHROMIUM_STORE_LOCALES;
  if (target === "firefox" || target === "source") return FIREFOX_STORE_LOCALES;
  throw new Error("Invalid store locale target: " + target);
}
export function validateStoreMetadata(root, manifest, target) {
  if (manifest.default_locale !== "tr" ||
      manifest.name !== "__MSG_extensionName__" ||
      manifest.description !== "__MSG_extensionDescription__") {
    throw new Error("Store metadata must use Turkish-default native name and description references.");
  }
  const locales = storeLocales(target);
  const directory = path.join(root, "_locales");
  const entries = readdirSync(directory, { withFileTypes: true });
  if (entries.some(entry => !entry.isDirectory()) ||
      entries.map(entry => entry.name).sort().join(",") !== [...locales].sort().join(",")) {
    throw new Error("Missing or unsupported store locale for " + target);
  }
  for (const locale of locales) {
    const files = readdirSync(path.join(directory, locale), { withFileTypes: true });
    if (files.length !== 1 || files[0].name !== "messages.json" || !files[0].isFile()) {
      throw new Error("Invalid store locale catalog: " + locale);
    }
    const catalog = JSON.parse(readFileSync(path.join(directory, locale, "messages.json"), "utf8"));
    if (Object.keys(catalog).sort().join(",") !== "extensionDescription,extensionName" ||
        catalog.extensionName?.message !== "YouTube Master Hub") {
      throw new Error("Invalid or renamed store metadata: " + locale);
    }
    const description = catalog.extensionDescription?.message;
    if (typeof description !== "string" || description.trim() !== description ||
        description.length === 0 || [...description].length > 132 ||
        /[\u0000-\u001f\u007f]|__MSG_|\$[A-Z0-9_]+\$/i.test(description)) {
      throw new Error("Invalid native store description: " + locale);
    }
  }
}
