"use client";

import { useState } from "react";
import { ThumbnailLightbox } from "@/components/ui/thumbnail-lightbox";

/** Thumbnails of one collection; each opens in the same viewer as the home page. */
export function CollectionGrid({ items }: { items: { src: string; alt: string }[] }) {
  const [openSrc, setOpenSrc] = useState<string | null>(null);

  return (
    <>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {items.map(({ src, alt }, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => setOpenSrc(src)}
              className="group block aspect-video w-full cursor-pointer overflow-hidden rounded-[var(--radius-thumb)] bg-[var(--surface)] shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                width={640}
                height={360}
                loading={i < 3 ? "eager" : "lazy"}
                className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </button>
          </li>
        ))}
      </ul>
      <ThumbnailLightbox src={openSrc} onClose={() => setOpenSrc(null)} collectionLink={false} />
    </>
  );
}
