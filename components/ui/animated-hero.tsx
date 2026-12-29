"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { HeroBackground } from "@/components/ui/hero-background";
import { MarqueeRow } from "@/components/ui/marquee-row";
import { ThumbnailLightbox } from "@/components/ui/thumbnail-lightbox";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

function HeroMarquee({
  images,
  reverse,
  paused,
  onOpen,
}: {
  images: string[];
  reverse?: boolean;
  paused?: boolean;
  onOpen: (src: string) => void;
}) {
  return (
    <MarqueeRow
      images={images}
      reverse={reverse}
      paused={paused}
      speed={110.95}
      fadeDelay={1}
      trackClassName="flex w-max items-center gap-2 md:gap-3"
      renderTile={(src, i) => (
        <button
          key={i}
          type="button"
          aria-label="Ver miniatura en grande"
          // Tiles repeat to fill the loop, so only one copy (the second, which has
          // room to slide either way) is reachable with Tab.
          tabIndex={i >= images.length && i < images.length * 2 ? 0 : -1}
          onClick={(e) => {
            // Mouse clicks drop focus, so closing the viewer doesn't leave the
            // row paused on this tile. Keyboard clicks (detail 0) keep it.
            if (e.detail > 0) e.currentTarget.blur();
            onOpen(src);
          }}
          className="group relative cursor-pointer focus-visible:-outline-offset-2 h-[110px] w-[199px] flex-none overflow-hidden rounded-[var(--radius-thumb)] bg-black/40 shadow-[0_8px_24px_rgba(0,0,0,0.5)] sm:h-[132px] sm:w-[242px] md:h-[176px] md:w-[310px]"
        >
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            style={{ backgroundImage: `url("${src}")` }}
          />
        </button>
      )}
    />
  );
}

const MARQUEE_ROW_COUNT = 4;

function splitIntoRows(images: string[], rowCount: number): string[][] {
  const rows: string[][] = Array.from({ length: rowCount }, () => []);
  images.forEach((src, i) => rows[i % rowCount].push(src));
  return rows;
}

function Hero({ images = [] }: { images?: string[] }) {
  // Memoized: a new array would make every row re-measure when the viewer opens.
  const rows = useMemo(() => splitIntoRows(images, MARQUEE_ROW_COUNT), [images]);
  const [openSrc, setOpenSrc] = useState<string | null>(null);

  return (
    <>
      <HeroBackground />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 pt-28 pb-10 text-center">
      <motion.div
        initial={{ opacity: 0, transform: "translateY(28px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)" }}
        transition={{ duration: 0.7, delay: 0.28, ease: EASE_OUT }}
        className="motion-reduce:transform-none!"
      >
        {/* Placeholder headline — swap for the real pitch */}
        <h1 className="text-display whitespace-nowrap text-[min(8.6vw,6.75rem)] [font-family:var(--font-archivo-black),sans-serif]! [font-weight:400]!">
          <span className="text-[var(--accent)]">Mereces ser visto</span>
        </h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, transform: "translateY(20px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)" }}
        transition={{ duration: 0.7, delay: 0.4, ease: EASE_OUT }}
        className="mt-5 max-w-xl motion-reduce:transform-none!"
      >
        {/* Placeholder subhead — swap for the real pitch */}
        <p className="text-body text-sm sm:text-xl">
          Diseño miniaturas para creadores de todo el mundo
          
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, transform: "translateY(16px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)" }}
        transition={{ duration: 0.7, delay: 0.52, ease: EASE_OUT }}
        className="mt-9 flex flex-wrap items-center justify-center gap-3 motion-reduce:transform-none!"
      >
        <Button
          variant="primary"
          onClick={() => document.getElementById("contacto")?.scrollIntoView()}
        >
          Aumenta tu CTR
        </Button>
        <Button
          variant="secondary"
          onClick={() => document.getElementById("portfolio")?.scrollIntoView()}
        >
          Mis trabajos
        </Button>
      </motion.div>

      {images.length > 0 && (
        <div
          id="portfolio"
          role="group"
          aria-label="Muestra de miniaturas para YouTube diseñadas por MateoGraphics"
          className="mt-14 flex w-full flex-col gap-2 md:gap-3"
        >
          {rows.map((row, i) => (
            <HeroMarquee
              key={i}
              images={row}
              reverse={i % 2 === 1}
              paused={openSrc !== null}
              onOpen={setOpenSrc}
            />
          ))}
        </div>
      )}
      </div>
      <ThumbnailLightbox src={openSrc} onClose={() => setOpenSrc(null)} />
    </>
  );
}

export { Hero };
