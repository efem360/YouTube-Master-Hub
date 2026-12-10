import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("YouTube Redux 3.12.0 is registered in Chrome and Firefox", async () => {
  const [chrome, firefox, entry, source] = await Promise.all([
    read("manifest.chrome.json").then(JSON.parse),
    read("manifest.firefox.json").then(JSON.parse),
    read("src/content/entry.js"),
    read("src/modules/youtube-redux.js")
  ]);
  for (const manifest of [chrome, firefox]) {
    assert.ok(manifest.content_scripts[0].js.includes("src/modules/youtube-redux.js"));
    assert.ok(manifest.web_accessible_resources.some(item =>
      item.resources.includes("src/vendor/youtube-redux/images/*") &&
      item.resources.includes("src/vendor/youtube-redux/helpers/resize.js")
    ));
  }
  assert.match(entry, /createYouTubeReduxModule\(storage\)/);
  assert.match(source, /YouTube Redux 3\.12\.0/);
  assert.match(source, /omnidevZero\/YouTubeRedux/);
});

test("all upstream Redux settings are exposed to the Master Hub panel", async () => {
  const source = await read("src/modules/youtube-redux.js");
  const match = source.match(/const REDUX_SETTING_DEFS = (\[[\s\S]*?\n  \]);/);
  assert.ok(match, "Redux setting definition array must be present");
  const settings = JSON.parse(match[1]);
  const keys = settings.map(setting => setting.key);
  assert.equal(settings.length, 78);
  assert.equal(new Set(keys).size, keys.length);
  for (const key of ["gridItems", "smallPlayerWidth", "classicLogoChoice", "favicon", "titleFontValue", "hideThanks", "redirectShorts"]) {
    assert.ok(keys.includes(key), "missing setting " + key);
  }
  for (const setting of settings.filter(item => item.options?.length === 2)) {
    assert.deepEqual(setting.options.map(option => option.value), ["on", "off"]);
  }
});

test("Redux vendor assets required by the runtime exist", async () => {
  const assets = [
    "images/2005logo.svg", "images/2005logo-dark.svg",
    "images/2011logo.svg", "images/2013logo.svg",
    "images/2015logo.svg", "images/XLlogo.png", "images/XLlogo-dark.png",
    "images/favicon1.ico", "images/favicon2.png", "images/favicon3.ico",
    "images/like.png", "images/dislike.png", "images/verified1.png",
    "images/verified2.png", "helpers/resize.js"
  ];
  await Promise.all(assets.map(asset =>
    access(new URL("../src/vendor/youtube-redux/" + asset, import.meta.url))
  ));
});

test("Redux numeric and free-text controls are supported by the panel", async () => {
  const panel = await read("src/content/panel.js");
  assert.match(panel, /setting\.type === "number" \|\| setting\.type === "text"/);
  assert.match(panel, /setting\.type === "text"/);
});
