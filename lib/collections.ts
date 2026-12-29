// Channels with their own page at /coleccion/<slug>. To add one, list it here
// with the channel name exactly as YouTube returns it; its thumbnails are picked
// up from the generated data.
import { VIDEO_STATS } from "@/lib/video-stats";
import workSlugs from "@/lib/work-images.generated.json";

export type Collection = { slug: string; channel: string };

export const COLLECTIONS: Collection[] = [{ slug: "youarelouis", channel: "YouAreLouis" }];

export const findCollection = (slug: string) => COLLECTIONS.find((c) => c.slug === slug);

/** The collection a thumbnail belongs to, if any. */
export function collectionOf(thumbnail: string) {
  const channel = VIDEO_STATS[thumbnail]?.channel;
  return channel ? COLLECTIONS.find((c) => c.channel === channel) : undefined;
}

/** Thumbnail slugs of a collection, most viewed video first. */
export function thumbnailsOf(collection: Collection) {
  return (workSlugs as string[])
    .filter((slug) => VIDEO_STATS[slug]?.channel === collection.channel)
    .sort((a, b) => (VIDEO_STATS[b].views ?? 0) - (VIDEO_STATS[a].views ?? 0));
}
