"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { MeshGradientBackground } from "@/components/ui/mesh-gradient-background";
import { Reveal } from "@/components/ui/reveal";

// Placeholder process copy — swap for the real workflow.
// `color` stays in the site's own accent family (--accent lime / --accent-strong)
// instead of an unrelated hue per card, but alternates between two members of
// that family (yellow-lime, teal-green) instead of walking a smooth gradient —
// consecutive cards overlap when stacked, and adjacent shades of the same
// green (e.g. the old #9dff00 → #b6f04a pair) read as almost no contrast at
// all once they're behind one another. Alternating hue families keeps every
// neighboring pair visually distinct while staying inside green/teal, nowhere
// near orange/blue/purple. Cards go solid (not the usual dark glass), with
// dark text on top — same contrast convention as `.btn-primary` (accent
// background, #050505 text).
const STEPS = [
  {
    step: "01",
    title: "Idea",
    description: "Me contás el video y qué querés lograr con la miniatura.",
    color: "#9dff00", // --accent — yellow-lime
    rotate: "lg:rotate-[6deg]",
  },
  {
    step: "02",
    title: "Concepto",
    description: "Propongo 2-3 direcciones visuales antes de tocar el photoshop.",
    color: "#22d3a8", // teal-green — far enough from 01 to read clearly when stacked
    rotate: "lg:-rotate-[5deg]",
  },
  {
    step: "03",
    title: "Diseño",
    description: "Diseño la miniatura elegida con ajustes de composición, tipografía y color.",
    color: "#b6f04a", // --accent-strong — back to soft lime, contrasts against 02's teal
    rotate: "lg:rotate-[6deg]",
  },
  {
    step: "04",
    title: "Entrega",
    description: "Recibís los archivos finales listos para subir, con revisiones incluidas.",
    color: "#4ade80", // true green — contrasts against 03's lime
    rotate: "lg:-rotate-[5deg]",
  },
];

// Scroll distance between one card pinning and the next one covering it. It's
// taller than one viewport on purpose — that's the "runway" each card gets.
const SLOT_VH = 140;

// How the card sits below the top of the viewport while stuck. Not a true
// vertical center (that would need ~30vh here) — a deliberate compromise so
// the incoming card's rise-and-cover timing (which depends on this offset)
// stays close enough to feel natural without exaggerating it.
const CARD_PT_VH = 18;

// How long the full stack stays pinned after the last card lands.
const LAST_CARD_DWELL_VH = 55;

// Reserved height for a card. Must cover the tallest one (~305px with three
// lines of copy), so round up if the copy grows.
const CARD_HEIGHT_PX = 360;

// A sticky element lets go at (container height - its own height). The four
// cards share one container, so giving them all this same height makes them
// let go at the same scroll position; the heading uses it too, inside a
// wrapper as tall as the cards column, so all five leave together. The runway
// lives in sibling spacers, not in the sticky's height or margin: both of
// those count towards the release point.
const STICKY_HEIGHT = `calc(${CARD_PT_VH}vh + ${CARD_HEIGHT_PX}px)`;
// max(): on extremely short viewports STICKY_HEIGHT can exceed the slot.
const SPACER_HEIGHT = `max(0px, calc(${SLOT_VH}vh - ${STICKY_HEIGHT}))`;
const LAST_SPACER_HEIGHT = `${LAST_CARD_DWELL_VH}vh`;
const HEADING_WRAP_HEIGHT = `calc(${STEPS.length - 1} * max(${SLOT_VH}vh, ${STICKY_HEIGHT}) + ${LAST_CARD_DWELL_VH}vh + ${STICKY_HEIGHT})`;

// Layout matches the 3.txt reference's article-cards section: a column of
// sticky cards on one side (each stays pinned centered in the viewport until
// the next one scrolls up and covers it) and a sticky heading on the other
// side that just sits there the whole time. DOM order is heading-first,
// cards-second (so mobile reads top to bottom naturally); `lg:flex-row-reverse`
// flips that visually on desktop so cards end up on the left and the heading
// on the right, without duplicating markup per breakpoint.
export function ProcessSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    // Measures the track's actual position relative to the viewport, rather
    // than reacting only to scroll events — a page can mount already
    // scrolled partway into this section (a saved scroll position restored
    // on reload, a direct link to #proceso, anything that isn't "starts at
    // the top"), and a purely event-driven tracker leaves `active` stuck at
    // its initial 0 — wrong card glowing — until the first scroll tick fires
    // and corrects it. Running this once on mount, before any scroll event,
    // is what actually fixes that first-load mismatch.
    const isDesktop = window.matchMedia("(min-width: 64rem)"); // Tailwind's lg

    const updateActive = () => {
      let idx = 0;
      if (isDesktop.matches) {
        const rect = track.getBoundingClientRect();
        const scrolled = -rect.top;
        const slotHeight = (SLOT_VH / 100) * window.innerHeight;
        idx = Math.min(STEPS.length - 1, Math.max(0, Math.floor(scrolled / slotHeight + 1e-6)));
      } else {
        // Below lg the cards are a plain column, so there are no slots to
        // count: the active card is the one closest to the viewport center.
        const center = window.innerHeight / 2;
        let closest = Infinity;
        cardRefs.current.forEach((card, i) => {
          if (!card) return;
          const rect = card.getBoundingClientRect();
          const distance = Math.abs(rect.top + rect.height / 2 - center);
          if (distance < closest) {
            closest = distance;
            idx = i;
          }
        });
      }
      setActive((prev) => (prev === idx ? prev : idx));
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  return (
    <section id="proceso" className="relative overflow-x-clip">
      {/* overflow-hidden lives on this wrapper, not the section itself —
          the section holds sticky cards below, and overflow-hidden on an
          ancestor of a sticky element neutralizes its stickiness. The
          section's own overflow-x-clip is safe (clip creates no scroll
          container) and keeps the card glows from widening the page. */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <MeshGradientBackground className="h-full w-full opacity-[0.08]" />
      </div>

      <div
        ref={trackRef}
        className="mx-auto flex max-w-6xl flex-col px-4 py-24 lg:flex-row-reverse lg:items-start lg:justify-between lg:px-12 lg:py-0"
        style={{
          ["--pt" as string]: `${CARD_PT_VH}vh`,
          ["--sticky-h" as string]: STICKY_HEIGHT,
          ["--heading-h" as string]: HEADING_WRAP_HEIGHT,
        }}
      >
        <div className="mb-12 lg:mb-0 lg:h-[var(--heading-h)] lg:w-max lg:shrink-0">
          <div className="lg:sticky lg:top-0 lg:flex lg:h-[var(--sticky-h)] lg:items-start lg:justify-center lg:pt-[var(--pt)]">
            <Reveal>
              <h2 className="text-heading text-3xl md:text-5xl">
                Cómo trabajo,
                <br />
                <span className="text-[1.2em] whitespace-nowrap text-[var(--accent)] [font-family:var(--font-garamond)]">
                  revisiones ilimitadas
                </span>
              </h2>
            </Reveal>
          </div>
        </div>

        <div className="flex flex-col gap-8 lg:flex-1 lg:gap-0">
          {STEPS.map((step, i) => {
            // Each card stays sticky (and in the DOM) well past the
            // point where it stops being the dominant one — a card two
            // steps back is often still technically on screen. The glow is
            // sized to bleed past its own card on purpose, so left
            // unconditional it piles up behind whichever card is on top.
            // Tying its opacity to `active` keeps only the current step's
            // glow visible instead of a stacked mess.
            const isActive = i === active;
            const isLast = i === STEPS.length - 1;
            const card = (
              <Reveal delay={i * 0.08} className="relative flex w-full items-center justify-center">
                {/* soft color glow, grounds the card instead of leaving it
                    floating in flat black */}
                <div
                  aria-hidden
                  className="absolute size-[26rem] rounded-full blur-3xl transition-opacity duration-500"
                  style={{ backgroundColor: step.color, opacity: isActive ? 0.16 : 0 }}
                />

                <div
                  className={cn(
                    "relative flex w-full max-w-lg flex-col gap-5 rounded-[28px] p-9 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.7)] md:p-10 lg:w-[min(480px,100%-3.25rem)]",
                    step.rotate
                  )}
                  style={{ backgroundColor: step.color }}
                >
                  <span
                    className="text-6xl italic [font-family:var(--font-garamond)]"
                    style={{ color: "#050505", opacity: 0.35 }}
                  >
                    {step.step}
                  </span>
                  <h3 className="text-3xl font-semibold" style={{ color: "#050505" }}>
                    {step.title}
                  </h3>
                  <p className="text-lg leading-relaxed" style={{ color: "#050505", opacity: 0.75 }}>
                    {step.description}
                  </p>
                </div>
              </Reveal>
            );

            return (
              <Fragment key={step.step}>
                <div
                  ref={(node) => {
                    cardRefs.current[i] = node;
                  }}
                  className="lg:sticky lg:top-0 lg:flex lg:h-[var(--sticky-h)] lg:items-start lg:justify-center lg:pt-[var(--pt)]"
                >
                  {card}
                </div>
                <div
                  aria-hidden
                  className="hidden lg:block lg:h-[var(--spacer-h)]"
                  style={{ ["--spacer-h" as string]: isLast ? LAST_SPACER_HEIGHT : SPACER_HEIGHT }}
                />
              </Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
