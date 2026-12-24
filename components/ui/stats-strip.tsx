"use client";

import { Award, Clock, Image as ImageIcon } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

// Placeholder metrics — swap for real numbers. Icon labels the metric (not
// decoration) and doubles as a visual anchor so each stat reads as its own
// tile instead of a bare number floating in a hairline-divided row.
const STATS = [
  { value: "+3", label: "Años de experiencia", Icon: Award },
  { value: "48h", label: "Tiempo de entrega promedio", Icon: Clock },
  { value: "+500", label: "Miniaturas", Icon: ImageIcon },
];

export function StatsStrip() {
  return (
    <section className="relative py-20 md:py-28">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 px-4 sm:grid-cols-3 md:gap-6 md:px-8">
        {STATS.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.08} className="h-full">
            <div className="material group relative flex h-full flex-col items-center gap-4 overflow-hidden rounded-3xl px-6 py-10 text-center transition-transform duration-300 hover:-translate-y-1">
              {/* soft accent glow behind the number — same device as the
                  process cards, so this reads as the site's own language
                  rather than a one-off decoration */}
              <div
                aria-hidden
                className="absolute top-1/2 left-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)] opacity-[0.08] blur-3xl transition-opacity duration-300 group-hover:opacity-[0.14]"
              />

              <stat.Icon className="relative size-6 text-[var(--accent)]" strokeWidth={1.5} aria-hidden />

              <span className="relative text-5xl font-semibold text-[var(--accent)] md:text-6xl [font-family:var(--font-garamond)]">
                {stat.value}
              </span>
              <span className="text-body relative text-xs tracking-[0.2em] text-[var(--fg-muted)] uppercase">
                {stat.label}
              </span>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
