import adblockRust from "adblock-rs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const readFixture = name => readFile(path.join(root, "fixtures", name), "utf8");

const filterSet = new adblockRust.FilterSet(true);
filterSet.addFilters(await readFixture("engine-smoke.txt"));
filterSet.addFilters(await readFixture("uassets-youtube.txt"));

const engine = new adblockRust.Engine(filterSet);
const samples = [
  {
    name: "synthetic YouTube pagead URL",
    url: "https://www.youtube.com/pagead/ads?sample=1",
    source: "https://www.youtube.com/watch?v=abcdefghijk",
    type: "xmlhttprequest"
  },
  {
    name: "normal Googlevideo media URL must remain allowed",
    url: "https://rr.googlevideo.com/videoplayback?id=sample",
    source: "https://www.youtube.com/watch?v=abcdefghijk",
    type: "media"
  }
];

const network = samples.map(sample => ({
  ...sample,
  result: engine.check(sample.url, sample.source, sample.type, "get", true)
}));

const cosmetic = engine.urlCosmeticResources(
  "https://www.youtube.com/watch?v=abcdefghijk"
);

console.log(JSON.stringify({
  engine: "adblock-rs 0.13.5 (Node native binding)",
  network,
  cosmetic,
  note: "This is an offline parser/matcher prototype, not a Chrome/Firefox runtime integration."
}, null, 2));
