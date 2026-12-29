// What counts as a valid value in lib/video-links.json. Shared by
// fetch-video-stats.mjs and link-editor.mjs.

// Marks a thumbnail whose video could not be found: treated as having no link.
export const NOT_FOUND = "no-encontrado";

export function videoId(link) {
  const match = link.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})(?![\w-])/,
  );
  return match?.[1] ?? null;
}
