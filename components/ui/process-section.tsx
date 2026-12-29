"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { MeshGradientBackground } from "@/components/ui/mesh-gradient-background";
import { Reveal } from "@/components/ui/reveal";

// Placeholder process copy — swap for the real workflow.
const STEPS = [
  {
    step: "01",
    title: "Idea",
    description: "Me contás el video y qué querés lograr con la miniatura.",
  },
  {
    step: "02",
    title: "Concepto",
    description: "Propongo 2-3 direcciones visuales antes de tocar el photoshop.",
  },
  {
    step: "03",
    title: "Diseño",
    description: "Diseño la miniatura elegida con ajustes de composición, tipografía y color.",
  },
  {
    step: "04",
    title: "Entrega",
    description: "Recibís los archivos finales listos para subir, con revisiones incluidas.",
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

// Every card has this height on desktop, so a covered card never sticks out
// below the one on top. Must fit three lines of copy.
const CARD_HEIGHT_PX = 264;

// Each card lands this much lower than the previous one, leaving the covered
// card's number strip visible. Shrinks on short viewports so the stack fits.
const PEEK = "min(56px, 7vh)";

// A sticky element lets go at (container height - its own height). The four
// cards share one container, so giving them all this same height makes them
// let go at the same scroll position; the heading uses it too, inside a
// wrapper as tall as the cards column, so all five leave together. The runway
// lives in sibling spacers, not in the sticky's height or margin: both of
// those count towards the release point.
const STICKY_HEIGHT = `calc(${CARD_PT_VH}vh + ${STEPS.length - 1} * ${PEEK} + ${CARD_HEIGHT_PX}px)`;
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
          container) and keeps wide text from widening the page. */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <MeshGradientBackground className="h-full w-full opacity-[0.08]" />
      </div>

      <div
        ref={trackRef}
        className="mx-auto flex max-w-6xl flex-col px-4 py-[var(--section-space)] xl:max-w-7xl lg:flex-row-reverse lg:items-start lg:justify-between lg:px-12 lg:py-0"
        style={{
          ["--pt" as string]: `${CARD_PT_VH}vh`,
          ["--sticky-h" as string]: STICKY_HEIGHT,
          ["--heading-h" as string]: HEADING_WRAP_HEIGHT,
          ["--peek" as string]: PEEK,
          ["--card-h" as string]: `${CARD_HEIGHT_PX}px`,
        }}
      >
        <div className="mb-12 lg:mb-0 lg:h-[var(--heading-h)] lg:w-max lg:shrink-0">
          <div className="lg:sticky lg:top-0 lg:flex lg:h-[var(--sticky-h)] lg:items-start lg:justify-center lg:pt-[var(--pt)]">
            <Reveal>
              <h2 className="text-heading heading-section">
                Cómo trabajo,
                <br />
                <span className="text-serif text-[1.2em] whitespace-nowrap text-[var(--accent)]">
                  revisiones ilimitadas
                </span>
              </h2>
            </Reveal>
          </div>
        </div>

        <div className="flex flex-col gap-8 lg:flex-1 lg:gap-0">
          {STEPS.map((step, i) => {
            // Only the current step gets the lime number and border; the ones
            // already covered fall back to neutral.
            const isActive = i === active;
            const isLast = i === STEPS.length - 1;
            const card = (
              <Reveal delay={i * 0.08} className="flex w-full items-center justify-center">
                {/* Opaque on purpose: a translucent card would show the text
                    of the ones stacked behind it. */}
                <div
                  className={cn(
                    "w-full max-w-lg overflow-hidden rounded-[var(--radius-card)] border bg-[#121411] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_-12px_32px_rgba(0,0,0,0.45)] transition-colors duration-300 lg:h-[var(--card-h)] lg:w-[min(480px,100%-3.25rem)]",
                    isActive ? "border-[var(--accent-border)]" : "border-[var(--border)]"
                  )}
                >
                  <div className="flex h-14 items-center px-7 md:px-8 lg:h-[var(--peek)]">
                    <span
                      className={cn(
                        "text-3xl leading-none italic [font-family:var(--font-garamond)] transition-colors duration-300",
                        isActive ? "text-[var(--accent)]" : "text-[var(--fg-muted)]"
                      )}
                    >
                      {step.step}
                    </span>
                  </div>
                  <div className="flex flex-col gap-3 border-t border-[var(--border)] px-7 pt-6 pb-8 md:px-8">
                    <h3 className="text-heading text-3xl">{step.title}</h3>
                    <p className="text-body text-lg">{step.description}</p>
                  </div>
                </div>
              </Reveal>
            );

            return (
              <Fragment key={step.step}>
                <div
                  ref={(node) => {
                    cardRefs.current[i] = node;
                  }}
                  className="lg:sticky lg:top-0 lg:flex lg:h-[var(--sticky-h)] lg:items-start lg:justify-center lg:pt-[calc(var(--pt)+var(--i)*var(--peek))]"
                  style={{ ["--i" as string]: i }}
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
