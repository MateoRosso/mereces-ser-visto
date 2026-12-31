"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { LayoutGrid, Play, ThumbsUp, X } from "lucide-react";
import { ChannelAvatar } from "@/components/ui/channel-avatar";
import { OutlierBadge } from "@/components/ui/outlier-badge";
import { collectionOf } from "@/lib/collections";
import { outlierOf } from "@/lib/outliers";
import {
  compact,
  formatSubscribers,
  formatViews,
  slugOf,
  VIDEO_STATS,
  type VideoStats,
} from "@/lib/video-stats";
import { cn } from "@/lib/utils";

/** Laid out like a YouTube watch page: title, channel row, description box. */
function VideoInfo({ video }: { video: VideoStats }) {
  const outlier = outlierOf(video.url);
  return (
    <div data-video-info className="flex flex-col gap-3 text-left">
      {video.title && (
        <h2 className="text-heading line-clamp-2 text-lg leading-snug @xl:text-xl">{video.title}</h2>
      )}

      {/* Narrow: the channel takes the first line, the pills go below. */}
      <div className="flex flex-wrap items-center gap-3 @xl:flex-nowrap">
        {video.channel && (
          <div className="flex w-full min-w-0 items-center gap-3 @xl:mr-3 @xl:w-auto">
            <ChannelAvatar channel={video.channel} avatar={video.avatar} />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-base font-semibold">{video.channel}</p>
              {video.subscribers !== undefined && (
                <p className="truncate text-xs text-[var(--fg-muted)]">{formatSubscribers(video.subscribers)}</p>
              )}
            </div>
          </div>
        )}
        {/* The ::after stretches the touch target to 44px. */}
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="relative flex h-9 shrink-0 items-center gap-2 rounded-full bg-[var(--fg)] px-4 text-sm font-medium text-[var(--bg)] transition-colors after:absolute after:inset-x-0 after:-inset-y-1 hover:bg-[var(--fg)]/85"
        >
          <Play className="size-3.5 fill-current" aria-hidden />
          Ver en YouTube
        </a>
        {!!video.likes && (
          <p className="flex h-9 shrink-0 items-center gap-2 rounded-full bg-[var(--surface-hover)] px-4 text-sm font-medium @xl:ml-auto">
            <ThumbsUp className="size-4" aria-hidden />
            {compact(video.likes)}
            <span className="sr-only">me gusta</span>
          </p>
        )}
      </div>

      {(video.views !== undefined || outlier) && (
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-[var(--surface-hover)] p-3 text-base font-semibold">
          {video.views !== undefined && <p>{formatViews(video.views)}</p>}
          {outlier && <OutlierBadge score={outlier} />}
        </div>
      )}
    </div>
  );
}

// scripts/optimize-images.mjs writes a large variant of every tile here.
const fullSrc = (src: string) => src.replace("/work/", "/work/full/");

/**
 * Full-screen view of a single carousel thumbnail. Built on the native modal
 * <dialog>, which brings the focus trap, Escape to close and the top layer.
 * `src` is the open image, or null when closed. `collectionLink` is off on the
 * collection page itself.
 */
export function ThumbnailLightbox({
  src,
  onClose,
  collectionLink = true,
}: {
  src: string | null;
  onClose: () => void;
  collectionLink?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = src !== null;
  const video = src !== null ? VIDEO_STATS[slugOf(src)] : undefined;
  const collection = collectionLink && src !== null ? collectionOf(slugOf(src)) : undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0; // the browser keeps the scroll of the last one
    }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Miniatura ampliada"
      className="lightbox"
      onClose={onClose}
      onClick={(e) => {
        // Anything that isn't the image, its info or the button counts as "outside".
        if (!(e.target as Element).closest("img, button, a, [data-video-info]")) dialogRef.current?.close();
      }}
    >
      {src !== null && (
        // With the collection link, the top padding keeps the image below it.
        <div
          className={cn("flex min-h-full flex-col items-center justify-center gap-5 p-4", collection && "pt-19")}
        >
          <button
            type="button"
            aria-label="Cerrar"
            className="btn btn-secondary absolute top-4 right-4 size-11 rounded-full"
            onClick={() => dialogRef.current?.close()}
          >
            <X className="size-5" aria-hidden />
          </button>
          {/* After the close button, so that one keeps the initial focus. */}
          {collection && (
            <Link
              href={`/coleccion/${collection.slug}`}
              className="btn btn-secondary absolute top-4 left-4 h-11 rounded-full px-4 text-sm font-medium whitespace-nowrap"
            >
              <LayoutGrid className="size-4" aria-hidden />
              Mirá esta colección
            </Link>
          )}

          <div
            className={cn(
              "@container flex flex-col gap-4",
              !video
                ? "w-[min(100%,1600px,calc((100dvh-9rem)*16/9))]"
                : collection
                  ? "w-[min(100%,1600px,max(18rem,calc((100dvh-18rem)*16/9)))]"
                  : "w-[min(100%,1600px,max(18rem,calc((100dvh-16rem)*16/9)))]",
            )}
          >
            {/* The small tile is already cached: it fills the frame while the
                large file loads. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fullSrc(src)}
              alt={video?.title ? `Miniatura de "${video.title}"` : "Miniatura diseñada por MateoGraphics"}
              width={1600}
              height={900}
              className="h-auto w-full rounded-xl bg-cover bg-center shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
              style={{ backgroundImage: `url("${src}")` }}
            />

            {video && <VideoInfo video={video} />}
          </div>
        </div>
      )}
    </dialog>
  );
}
