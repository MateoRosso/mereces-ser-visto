// One-command workflow for adding new thumbnails to the site:
//   1. Drop the image files (png/jpg) into assets/thumbnails-src/thumbnails/.
//   2. Run `npm run add-thumbnails`.
// This shrinks any large source files (compress-thumbnail-sources.mjs), then
// regenerates public/work/*.webp + the manifest (optimize-images.mjs), and
// prints which thumbnails are new. Commit the result, then `npm run deploy`
// to publish.
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const MANIFEST_PATH = path.join(ROOT, "lib/work-images.generated.json");

async function readManifest() {
  try {
    return JSON.parse(await readFile(MANIFEST_PATH, "utf8"));
  } catch {
    return [];
  }
}

const before = await readManifest();

console.log("1/2 — shrinking any large source images...\n");
execFileSync("node", ["scripts/compress-thumbnail-sources.mjs"], { cwd: ROOT, stdio: "inherit" });

console.log("\n2/2 — regenerating public/work/ and the manifest...\n");
execFileSync("node", ["scripts/optimize-images.mjs"], { cwd: ROOT, stdio: "inherit" });
// Adds an empty line per new thumbnail to lib/video-links.json, for its YouTube link.
execFileSync("node", ["scripts/fetch-video-stats.mjs"], { cwd: ROOT, stdio: "inherit" });

const after = await readManifest();
const added = after.filter((slug) => !before.includes(slug));
const removed = before.filter((slug) => !after.includes(slug));

console.log("\n" + "-".repeat(48));
if (added.length > 0) {
  console.log(`${added.length} new thumbnail${added.length === 1 ? "" : "s"} added:`);
  for (const slug of added) console.log(`  + ${slug}`);
}
if (removed.length > 0) {
  console.log(`${removed.length} thumbnail${removed.length === 1 ? "" : "s"} removed (source file no longer present):`);
  for (const slug of removed) console.log(`  - ${slug}`);
}
if (added.length === 0 && removed.length === 0) {
  console.log("No new thumbnails found in assets/thumbnails-src/thumbnails/ — nothing changed.");
}
console.log(`Total thumbnails on the site: ${after.length}`);
console.log("\nNext: commit the changes, then run `npm run deploy` to publish.");
