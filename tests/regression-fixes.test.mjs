import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("Premium logo detection checks the wordmark, not only the shared play icon", async () => {
  const source = await read("src/modules/youtube-logo-style.js");
  assert.ok(source.includes('svg.getAttribute("data-ytmh-premium-logo") === "true"'));
  assert.ok(source.includes('svg.setAttribute("data-ytmh-premium-logo", "true")'));
  assert.ok(source.includes("ytd-logo > yt-icon > span > div"));
});

test("SponsorBlock draft markers do not depend on browser crypto or service identity", async () => {
  const source = await read("src/modules/sponsorblock.js");
  const start = source.indexOf("function generateSubmissionSegmentId()");
  const end = source.indexOf("\n    }", start);
  const generator = source.slice(start, end);
  assert.ok(generator.includes('return "draft-"'));
  assert.ok(!generator.includes("getRandomValues"));
  assert.ok(!generator.includes("serviceIdentity"));
});

test("SponsorBlock special segment formats match server validation", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.ok(source.includes('segment: [0, 0], category: category.value, actionType: type, description: ""'));
  assert.ok(source.includes('segment: [video.currentTime, video.currentTime], category: "poi_highlight", actionType: type, description: ""'));
  assert.ok(source.includes("description: \"\""));
});

test("SponsorBlock submissions use the local user ID and required segment fields", async () => {
  const source = await read("src/background.js");
  const start = source.indexOf("async function handleSponsorBlockSubmit");
  const end = source.indexOf("async function handleSponsorBlockRequest", start);
  const handler = source.slice(start, end);
  assert.ok(handler.includes("userID: localUserId"));
  assert.ok(handler.includes("segments, videoDuration: duration"));
  assert.ok(handler.includes("userAgent: getExtensionUserAgent()"));
  assert.ok(!handler.includes("getPublicUserId(localUserId)"));
  assert.ok(handler.includes("typeof item.description !== \"string\""));
});

test("SponsorBlock votes use the local user ID", async () => {
  const source = await read("src/background.js");
  const start = source.indexOf("async function handleSponsorBlockVote");
  const end = source.indexOf("async function handleSponsorBlockSubmit", start);
  const handler = source.slice(start, end);
  assert.ok(handler.includes("userID: localUserId"));
  assert.ok(!handler.includes("getPublicUserId(localUserId)"));
});

test("DeArrow submissions and votes use the local user ID and refresh cached branding", async () => {
  const source = await read("src/background.js");
  const start = source.indexOf("async function handleDeArrowSubmit");
  const end = source.indexOf("async function handleDeArrowBrandingRequest", start);
  const handler = source.slice(start, end);
  assert.ok(handler.includes("userID: localUserId"));
  assert.ok(!handler.includes("getPublicUserId(localUserId)"));
  assert.ok(handler.includes("invalidateDeArrowBranding(videoId)"));
  assert.match(source, /function invalidateDeArrowBranding\(videoId\)[\s\S]*?deArrowCache\.delete\(videoId\)/);
});

test("DeArrow uses the same deterministic random frame as the official extension", async () => {
  const source = await read("src/modules/dearrow.js");
  assert.ok(source.includes("function aleaRandom(seed)"));
  assert.ok(source.includes("aleaRandom(id)()"));
});

test("Community submissions identify the installed extension and its manifest version", async () => {
  const background = await read("src/background.js");
  assert.ok(background.includes("function getExtensionUserAgent()"));
  assert.ok(background.includes('return (runtime?.id || "YouTube-Master-Hub") + "/v" + version'));
});

test("SponsorBlock send button reaches the real API POST handler", async () => {
  const moduleSource = await read("src/modules/sponsorblock.js");
  const background = await read("src/background.js");
  assert.ok(moduleSource.includes('const SUBMIT_MESSAGE = "YTMH_SPONSORBLOCK_SUBMIT"'));
  assert.ok(background.includes('fetch("https://sponsor.ajay.app/api/skipSegments"'));
  assert.ok(background.includes('method: "POST"'));
  assert.ok(background.includes("if (!response.ok)"));
  assert.ok(background.includes("segments: Array.isArray(data) ? data : []"));
});

test("SponsorBlock chapter suggestions require and preserve a readable chapter title", async () => {
  const source = await read("src/modules/sponsorblock.js");
  assert.ok(source.includes('class="chapter-description"'));
  assert.ok(source.includes('type === "chapter" && !description'));
  assert.ok(source.includes('actionType: type, description'));
});
