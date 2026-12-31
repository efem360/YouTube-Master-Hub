import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/modules/dearrow.js", import.meta.url), "utf8");
const ranking = source.slice(source.indexOf("    function accepted("), source.indexOf("    function parseDuration("));
const timestamp = source.slice(source.indexOf("    async function getTimestamp("), source.indexOf("    function makeThumbnailUrl("));
function fixture(fallback = "original") {
  const context = { fallback, getDuration: () => 100, deterministicRandomTime: () => .25,
    avoidSponsorSegments: async (_id, _duration, candidate) => candidate };
  vm.runInNewContext(ranking + timestamp + "\nthis.api={accepted,getTimestamp};", context);
  return context.api;
}
const rejected = { votes: -1, locked: false, title: "Rejected", timestamp: 12 };
const later = { votes: 3, locked: false, title: "Later", timestamp: 42 };
test("DeArrow follows the highest-ranked community record rather than selecting a lower entry after rejection", async () => {
  const f = fixture();
  assert.equal(f.accepted([rejected, later]), null);
  assert.equal(f.accepted([null, later]), null);
  assert.equal(await f.getTimestamp({videoDuration:100, thumbnails:[rejected,later]},null,"aaaaaaaaaaa"), null);
});
test("DeArrow preserves top locked and valid records, explicit original choices, and zero time", async () => {
  const f = fixture();
  const locked = {...rejected, locked:true};
  const first = { votes: 0, locked:false, title:"Exact ✨ title", timestamp:0 };
  const original = { votes: 2, original:true, timestamp:10 };
  assert.equal(f.accepted([locked,later]), locked);
  assert.equal(f.accepted([first,later]), first);
  assert.equal(f.accepted([original,later]), original);
  assert.equal(await f.getTimestamp({videoDuration:100, thumbnails:[locked,later]},null,"aaaaaaaaaaa"),12);
  assert.equal(await f.getTimestamp({videoDuration:100, thumbnails:[first,later]},null,"aaaaaaaaaaa"),0);
  assert.equal(await f.getTimestamp({videoDuration:100, thumbnails:[original,later]},null,"aaaaaaaaaaa"),null);
});
test("DeArrow configured random fallback remains available when the highest-ranked submission is rejected or missing", async () => {
  const f = fixture("random");
  assert.equal(await f.getTimestamp({videoDuration:100, randomTime:.25, thumbnails:[rejected,later]},null,"aaaaaaaaaaa"),25);
  assert.equal(await f.getTimestamp({videoDuration:100, randomTime:.25, thumbnails:[]},null,"aaaaaaaaaaa"),25);
  assert.equal(await f.getTimestamp({videoDuration:100, randomTime:.25, thumbnails:[{...later,original:true}]},null,"aaaaaaaaaaa"),null);
});
