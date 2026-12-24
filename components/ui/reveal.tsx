"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const VISIBLE = { opacity: 1, transform: "translateY(0px)" };

/**
 * Scroll-reveal wrapper: fades + rises into place once, the first time it
 * enters the viewport. `delay` is meant to be stacked in small increments
 * (40-80ms) across siblings to create a stagger, not used standalone.
 * Keyboard focus landing inside also reveals it, since a focused element can
 * sit within the 80px bottom margin where the scroll reveal hasn't fired yet.
 */
export function Reveal({
  children,
  delay = 0,
  y = 16,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);

  // Reduced motion drops the rise in CSS, not in `initial`: the static HTML
  // can't know the preference, and MotionConfig ignores `transform` strings.
  return (
    <motion.div
      className={cn("motion-reduce:transform-none!", className)}
      onFocus={() => setFocused(true)}
      initial={{ opacity: 0, transform: `translateY(${y}px)` }}
      animate={focused ? VISIBLE : undefined}
      whileInView={VISIBLE}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: reduceMotion ? 0.3 : 0.55,
        delay: reduceMotion ? 0 : delay,
        ease: EASE_OUT,
      }}
    >
      {children}
    </motion.div>
  );
}
