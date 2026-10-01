"use client";

import { motion, useReducedMotion } from "motion/react";

/*
  Word-mask headline entrance. Each word rises out of its own
  overflow-hidden wrapper with a short stagger, reading as a line
  wipe at any wrapping width. Segments carry an optional className
  so individual words can keep their field-color tint.

  The mask spans get a small padding-bottom (compensated by negative
  margin) so Fraunces descenders are not clipped at rest.

  Renders plain static text under prefers-reduced-motion.
*/

export type TextSegment = {
  text: string;
  className?: string;
};

type MaskedTextProps = {
  segments: TextSegment[];
  delay?: number;
  /* Per-word stagger in seconds */
  stagger?: number;
};

export function MaskedText({
  segments,
  delay = 0,
  stagger = 0.035,
}: MaskedTextProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <>
        {segments.map((s, i) => (
          <span key={i} className={s.className}>
            {s.text}
          </span>
        ))}
      </>
    );
  }

  let word = 0;

  return (
    <>
      {segments.map((s, si) => (
        <span key={si} className={s.className}>
          {s.text.split(/(\s+)/).map((part, pi) => {
            if (part === "" || /^\s+$/.test(part)) {
              return part;
            }
            const index = word++;
            return (
              <span
                key={pi}
                className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]"
              >
                <motion.span
                  className="inline-block"
                  initial={{ y: "115%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    duration: 0.7,
                    delay: delay + index * stagger,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {part}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </>
  );
}
