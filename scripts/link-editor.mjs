// Local tool to fill in lib/video-links.json by looking at each thumbnail.
// Run with `npm run links`. It is not part of the site: nothing here is exported.
// Pass --no-open (or NO_OPEN=1) to keep the browser closed.
import { execFile } from "node:child_process";
import { readFile, rename, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { NOT_FOUND, videoId } from "./youtube-links.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const LINKS_PATH = path.join(ROOT, "lib/video-links.json");
const SLUGS_PATH = path.join(ROOT, "lib/work-images.generated.json");
const PAGE_PATH = path.join(ROOT, "scripts/link-editor.html");
const IMAGES_DIR = path.join(ROOT, "public/work");

const HOST = "127.0.0.1";
const PORT = 4321;
const URL_LOCAL = `http://${HOST}:${PORT}`;
const ALLOWED_HOSTS = [`${HOST}:${PORT}`, `localhost:${PORT}`];
const MAX_BODY = 4096; // bytes

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT" && fallback !== undefined) return fallback;
    throw new Error(`${path.relative(ROOT, file)}: ${err.message}`);
  }
}

let slugs;
let known;

// Runs again on every page load, so new thumbnails show up without a restart.
async function loadSlugs() {
  slugs = await readJson(SLUGS_PATH);
  known = Object.fromEntries(slugs.map((slug) => [slug, true]));
}
await loadSlugs();

const isValid = (value) => value === "" || value === NOT_FOUND || videoId(value) !== null;

// One write at a time, each on a fresh read, so edits made by hand are kept.
let queue = Promise.resolve();

function saveLink(slug, value) {
  const write = queue.then(async () => {
    const links = await readJson(LINKS_PATH, {});
    links[slug] = value;
    const temp = `${LINKS_PATH}.${process.pid}.tmp`;
    await writeFile(temp, JSON.stringify(links, null, 2) + "\n");
    await rename(temp, LINKS_PATH);
  });
  queue = write.catch(() => {});
  return write;
}

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

// Resolves to null when the body is too big (it is still drained, not stored).
async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= MAX_BODY) chunks.push(chunk);
  }
  return size > MAX_BODY ? null : Buffer.concat(chunks).toString("utf8");
}

async function handleSave(req, res) {
  const { origin } = req.headers;
  if (origin !== undefined && !ALLOWED_HOSTS.some((host) => origin === `http://${host}`)) {
    return send(res, 403, { error: "origin" });
  }
  const type = (req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return send(res, 415, { error: "content-type" });

  const raw = await readBody(req);
  if (raw === null) return send(res, 413, { error: "too-large" });

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return send(res, 400, { error: "json" });
  }
  const { slug, value } = data ?? {};
  if (typeof slug !== "string" || !Object.hasOwn(known, slug)) {
    return send(res, 404, { error: "unknown-slug" });
  }
  if (typeof value !== "string" || !isValid(value.trim())) {
    return send(res, 400, { error: "invalid-link" });
  }
  await saveLink(slug, value.trim());
  return send(res, 200, { value: value.trim() });
}

async function handle(req, res) {
  // Rejects other hostnames pointed at 127.0.0.1 (DNS rebinding).
  if (!ALLOWED_HOSTS.includes(req.headers.host)) return send(res, 403, { error: "host" });

  const [pathname] = req.url.split("?");

  if (req.method === "POST" && pathname === "/api/link") return handleSave(req, res);
  if (req.method !== "GET") return send(res, 405, { error: "method" });

  if (pathname === "/") {
    return send(res, 200, await readFile(PAGE_PATH), "text/html; charset=utf-8");
  }
  if (pathname === "/api/items") {
    await loadSlugs();
    const links = await readJson(LINKS_PATH, {});
    const items = slugs.map((slug) => {
      const value = String(links[slug] ?? "").trim();
      return { slug, value, valid: isValid(value) };
    });
    return send(res, 200, { notFound: NOT_FOUND, items });
  }

  // Only names from the manifest reach the disk, so the path cannot be escaped.
  const image = pathname.match(/^\/img\/(full\/)?([^/]+)\.webp$/);
  if (image && Object.hasOwn(known, image[2])) {
    const file = path.join(IMAGES_DIR, image[1] ?? "", `${image[2]}.webp`);
    try {
      return send(res, 200, await readFile(file), "image/webp");
    } catch (err) {
      if (err.code !== "ENOENT") throw err;
    }
  }
  return send(res, 404, { error: "not-found" });
}

const server = createServer((req, res) => {
  handle(req, res).catch((err) => {
    console.error(`link-editor: ${err.message}`);
    if (!res.headersSent) send(res, 500, { error: "server" });
  });
});

server.on("error", (err) => {
  console.error(
    err.code === "EADDRINUSE"
      ? `link-editor: el puerto ${PORT} está ocupado. Puede que el editor ya esté abierto en ${URL_LOCAL}. Si no, cerrá el programa que usa ese puerto y volvé a probar.`
      : `link-editor: ${err.message}`,
  );
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log(`link-editor: abrí ${URL_LOCAL} (Ctrl+C para cerrar)`);
  const noOpen = process.argv.includes("--no-open") || process.env.NO_OPEN;
  if (process.platform === "darwin" && !noOpen) {
    execFile("open", [URL_LOCAL], () => {}); // if it fails, the URL is printed above
  }
});
