// Typed access to the YouTube data written by scripts/fetch-video-stats.mjs,
// plus the formatters shared by the viewer and the collection pages.
import videoStats from "@/lib/video-stats.generated.json";

export type VideoStats = {
  url: string;
  title?: string;
  channel?: string;
  avatar?: string;
  subscribers?: number;
  views?: number;
  likes?: number;
};

export const VIDEO_STATS = videoStats as Record<string, VideoStats>;

export const slugOf = (src: string) => src.split("/").pop()!.replace(".webp", "");

// Shortened and rounded down like YouTube does: 9645 -> "9,6 K", 641989 -> "641 K".
export function compact(n: number, digits = 2) {
  if (n < 1000) return String(n);
  const [size, unit] = n < 1_000_000 ? [1000, "K"] : [1_000_000, "M"];
  const decimals = Math.max(0, digits - String(Math.floor(n / size)).length);
  const step = size / 10 ** decimals;
  return `${((Math.floor(n / step) * step) / size).toLocaleString("es-AR")} ${unit}`;
}

export function formatViews(views: number) {
  if (views === 1) return "1 vista";
  return `${compact(views)} ${views >= 1_000_000 ? "de vistas" : "vistas"}`;
}

export function formatSubscribers(subscribers: number) {
  if (subscribers === 1) return "1 suscriptor";
  return `${compact(subscribers, 3)} ${subscribers >= 1_000_000 ? "de suscriptores" : "suscriptores"}`;
}
