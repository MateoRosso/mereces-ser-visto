// Shrinks the raw source images in assets/thumbnails-src/** before they get
// committed to git. Source screenshots often come in at 3000px+/10MB+ (way
// past what any marquee tile needs — see optimize-images.mjs, which only
// ever outputs a 640px-wide WebP from these), and since git keeps every
// version of every blob forever, committing them at full size permanently
// bloats the repo and makes every future push slower.
//
// Run this once after dropping new files into assets/thumbnails-src/ and
// before committing — not wired into predev/prebuild, since it mutates
// source files (resizes + converts to .jpg) and shouldn't run on every dev
// server boot.
import { readdir, rename, stat, unlink } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_DIRS = ["assets/thumbnails-src/thumbnails", "assets/thumbnails-src/more-thumbnails"];

const MAX_WIDTH = 1600;
const JPEG_QUALITY = 88;
// Skip files already reasonably small — makes re-running this safe/idempotent
// instead of re-encoding every file (and touching its git status) every time.
const SKIP_UNDER_BYTES = 900 * 1024;

async function main() {
  let totalBefore = 0;
  let totalAfter = 0;
  let touched = 0;

  for (const relDir of SRC_DIRS) {
    const dir = path.join(ROOT, relDir);
    const files = (await readdir(dir)).filter((f) => /\.(png|jpe?g)$/i.test(f));

    for (const file of files) {
      const srcPath = path.join(dir, file);
      const { size: before } = await stat(srcPath);

      if (before < SKIP_UNDER_BYTES) continue;

      const jpgName = `${path.basename(file, path.extname(file))}.jpg`;
      const jpgPath = path.join(dir, jpgName);
      const tmpPath = `${jpgPath}.tmp`;

      await sharp(srcPath)
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .jpeg({ quality: JPEG_QUALITY })
        .toFile(tmpPath);

      if (srcPath !== jpgPath) await unlink(srcPath);
      await rename(tmpPath, jpgPath);

      const { size: after } = await stat(jpgPath);
      totalBefore += before;
      totalAfter += after;
      touched++;

      console.log(
        `${file} -> ${jpgName}: ${(before / 1024 / 1024).toFixed(1)}MB -> ${(after / 1024 / 1024).toFixed(1)}MB`
      );
    }
  }

  console.log(
    `\ncompress-thumbnail-sources: ${touched} files, ${(totalBefore / 1024 / 1024).toFixed(1)}MB -> ${(totalAfter / 1024 / 1024).toFixed(1)}MB`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
