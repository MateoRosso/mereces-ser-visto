// Regenerates public/work/*.webp from assets/thumbnails-src/thumbnails/.
// Runs automatically before every build (see package.json "prebuild") so any
// image dropped into assets/thumbnails-src/thumbnails/ is picked up with no manual step.
import { readdir, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_DIRS = ["assets/thumbnails-src/thumbnails"];
const OUT_DIR = path.join(ROOT, "public/work");
const MANIFEST_PATH = path.join(ROOT, "lib/work-images.generated.json");

// Two sizes: a small one for the marquee tiles, and a large one that only
// downloads when a visitor opens a thumbnail in the viewer.
const VARIANTS = [
  { dir: OUT_DIR, width: 640, quality: 72 },
  { dir: path.join(OUT_DIR, "full"), width: 1600, quality: 85 },
];

function slugify(filename) {
  return path
    .basename(filename, path.extname(filename))
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function main() {
  await rm(OUT_DIR, { recursive: true, force: true });
  for (const { dir } of VARIANTS) await mkdir(dir, { recursive: true });

  const slugs = [];
  const seen = new Set();

  for (const relDir of SRC_DIRS) {
    const dir = path.join(ROOT, relDir);
    const files = (await readdir(dir)).filter((f) => /\.(png|jpe?g)$/i.test(f));

    for (const file of files) {
      const slug = slugify(file);
      if (seen.has(slug)) {
        throw new Error(`Duplicate slug "${slug}" from ${file} — rename the source file.`);
      }
      seen.add(slug);
      slugs.push(slug);

      const srcPath = path.join(dir, file);

      for (const { dir: outDir, width, quality } of VARIANTS) {
        await sharp(srcPath)
          .resize({ width, withoutEnlargement: true })
          .webp({ quality })
          .toFile(path.join(outDir, `${slug}.webp`));
      }
    }
  }

  slugs.sort();
  await mkdir(path.dirname(MANIFEST_PATH), { recursive: true });
  await writeFile(MANIFEST_PATH, JSON.stringify(slugs, null, 2) + "\n");

  console.log(`optimize-images: ${slugs.length} images -> public/work/, manifest written.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
