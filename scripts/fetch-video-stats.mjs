// Reads the YouTube links in lib/video-links.json and writes the title, views,
// etc. of each video to lib/video-stats.generated.json.
// Runs automatically before dev and build; the daily GitHub Action keeps it fresh.
// Needs YOUTUBE_API_KEY (GitHub secret, or .env.local on this computer). Without
// it, the data of the last run is kept; new links only show the "Ver en YouTube" button.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NOT_FOUND, videoId } from "./youtube-links.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const LINKS_PATH = path.join(ROOT, "lib/video-links.json");
const STATS_PATH = path.join(ROOT, "lib/video-stats.generated.json");
const SLUGS_PATH = path.join(ROOT, "lib/work-images.generated.json");
const BATCH_SIZE = 50; // most ids the API accepts per request

try {
  process.loadEnvFile(path.join(ROOT, ".env.local"));
} catch {
  // No .env.local: fine, the key may come from the environment.
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    throw new Error(`${path.relative(ROOT, file)}: ${err.message}`);
  }
}

// `resource` is "videos" or "channels". Returns the items by id.
async function fetchItems(resource, part, ids, key) {
  const items = new Map();
  for (let i = 0; i < ids.length; i += BATCH_SIZE) {
    const params = new URLSearchParams({
      part,
      id: ids.slice(i, i + BATCH_SIZE).join(","),
    });
    const res = await fetch(`https://www.googleapis.com/youtube/v3/${resource}?${params}`, {
      headers: { "X-Goog-Api-Key": key },
      signal: AbortSignal.timeout(20_000),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(`YouTube API ${res.status}: ${body.error?.message}`);
    for (const item of body.items ?? []) items.set(item.id, item);
  }
  return items;
}

const toNumber = (value) => (value === undefined ? undefined : Number(value));

async function main() {
  const links = await readJson(LINKS_PATH, {});

  // New thumbnails get an empty line, ready for their link.
  const missing = (await readJson(SLUGS_PATH, [])).filter((slug) => !(slug in links));
  if (missing.length > 0) {
    for (const slug of missing) links[slug] = "";
    await writeFile(LINKS_PATH, JSON.stringify(links, null, 2) + "\n");
  }

  const idBySlug = new Map();
  for (const [slug, link] of Object.entries(links)) {
    if (!link.trim() || link.trim() === NOT_FOUND) continue;
    const id = videoId(link.trim());
    if (id) idBySlug.set(slug, id);
    else console.warn(`video-stats: "${slug}" no tiene un link de YouTube válido: ${link}`);
  }

  const key = process.env.YOUTUBE_API_KEY;
  let videos = new Map();
  let channels = new Map();
  if (idBySlug.size > 0 && !key) {
    console.warn("video-stats: falta YOUTUBE_API_KEY, no se actualizan los títulos ni las vistas.");
  } else if (idBySlug.size > 0) {
    try {
      videos = await fetchItems("videos", "snippet,statistics", [...new Set(idBySlug.values())], key);
      const channelIds = [...new Set([...videos.values()].map((video) => video.snippet.channelId))];
      channels = await fetchItems("channels", "snippet,statistics", channelIds, key);
    } catch (err) {
      // On the daily run, stop: the site already online keeps its last numbers.
      if (process.env.GITHUB_EVENT_NAME === "schedule") throw err;
      console.warn(`video-stats: ${err.message}. No se actualizaron todos los datos.`);
    }
  }

  // The daily run must not replace the site online with one that has no data.
  if (process.env.GITHUB_EVENT_NAME === "schedule" && idBySlug.size > 0 && videos.size === 0) {
    throw new Error(
      key ? "video-stats: la API no devolvió ningún video." : "video-stats: falta YOUTUBE_API_KEY.",
    );
  }

  // Without fresh data, keep what the last run found for the same video.
  const previous = await readJson(STATS_PATH, {});
  const stats = {};
  for (const [slug, id] of idBySlug) {
    const video = videos.get(id);
    if (videos.size > 0 && !video) {
      console.warn(`video-stats: el video de "${slug}" es privado o ya no existe.`);
      continue;
    }
    const url = `https://www.youtube.com/watch?v=${id}`;
    if (!video) {
      stats[slug] = previous[slug]?.url === url ? previous[slug] : { url };
      continue;
    }
    // If "channels" failed, the avatar and subscribers of the last run are still good.
    const old = previous[slug]?.url === url ? previous[slug] : undefined;
    const channel = channels.get(video.snippet.channelId);
    // A channel can hide its count: then there is nothing to show.
    let subscribers = old?.subscribers;
    if (channel) {
      subscribers = channel.statistics?.hiddenSubscriberCount
        ? undefined
        : toNumber(channel.statistics?.subscriberCount);
    }
    stats[slug] = {
      url,
      title: video.snippet.title,
      channel: video.snippet.channelTitle,
      avatar: channel?.snippet.thumbnails?.medium?.url ?? old?.avatar,
      subscribers,
      views: toNumber(video.statistics?.viewCount),
      likes: toNumber(video.statistics?.likeCount),
    };
  }

  await writeFile(STATS_PATH, JSON.stringify(stats, null, 2) + "\n");
  console.log(`video-stats: ${Object.keys(stats).length} miniaturas con video.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
