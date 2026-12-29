import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../src/content/panel.js", import.meta.url), "utf8");

test("module card keeps native detail, pin and toggle controls separate", () => {
  const card = source.slice(source.indexOf("function makeCard("), source.indexOf("function renderCards("));
  assert.match(card, /document\.createElement\("button"\);\s*name.type = "button";\s*name\.className = "module-name"/);
  assert.doesNotMatch(card, /card\.setAttribute\("role",\s*"button"\)/);
  assert.doesNotMatch(card, /card\.addEventListener\("keydown"/);
  assert.match(card, /pin\.setAttribute\("aria-pressed"/);
});

function focusFixture() {
  const host = {};
  const document = {body: {}, activeElement: host};
  const shadow = {activeElement: null};
  const panel = {hidden: false};
  const state = {selected: "module"};
  const row = {dataset: {settingKey: "notice"}};
  const makeControl = () => ({
    disabled: false, closest: selector => selector === "[data-setting-key]" ? row : null,
    focus() { shadow.activeElement = this; },
  });
  const oldControl = makeControl();
  const newControl = makeControl();
  let rows = [oldControl];
  row.querySelectorAll = () => rows;
  const settingsBox = {contains: () => true, querySelectorAll: () => [row]};
  shadow.activeElement = oldControl;
  const code = source.slice(source.indexOf("function captureSettingFocus("), source.indexOf("function renderSettings("));
  const api = vm.runInNewContext(code + "\n({ captureSettingFocus, restoreSettingFocus })",
    {shadow, panel, state, document, host, settingsBox});
  const saved = api.captureSettingFocus({id: "module"});
  rows = [newControl];
  shadow.activeElement = null;
  document.activeElement = document.body;
  return {api, saved, newControl, shadow, state, panel, document};
}

test("settings rebuild restores the focused native control by setting key", () => {
  const f = focusFixture();
  assert.equal(f.saved.key, "notice");
  f.api.restoreSettingFocus(f.saved);
  assert.equal(f.shadow.activeElement, f.newControl);
});

test("an asynchronous settings save does not steal focus after another selection or close", () => {
  for (const change of [
    f => { f.state.selected = "different"; },
    f => { f.panel.hidden = true; },
    f => { f.document.activeElement = {}; },
    f => { f.newControl.disabled = true; }
  ]) {
    const f = focusFixture();
    change(f); f.api.restoreSettingFocus(f.saved);
    assert.equal(f.shadow.activeElement, null);
  }
});
