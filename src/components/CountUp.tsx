"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

/*
  Counts a stat up from zero the first time it scrolls into view.
  Parses the numeric prefix and keeps any suffix ("%", "x") and the
  source's decimal precision. Static under prefers-reduced-motion.
*/

type CountUpProps = {
  value: string;
  className?: string;
};

export function CountUp({ value, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);

  const match = value.match(/^([0-9]+(?:\.([0-9]+))?)(.*)$/);

  useEffect(() => {
    if (!match || reduce || !inView) return;

    const target = parseFloat(match[1]);
    const decimals = match[2]?.length ?? 0;
    const suffix = match[3] ?? "";

    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(v.toFixed(decimals) + suffix),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
