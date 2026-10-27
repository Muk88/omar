"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

type Props = { value: number; prefix?: string; suffix?: string; from?: number };

/** Counts up to `value` once visible. Years count from a nearby start so they read naturally. */
export function Counter({ value, prefix = "", suffix = "", from }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const start = from ?? (value > 1900 && value < 2100 ? value - 40 : 0);
  const [display, setDisplay] = useState(start);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(start, value, {
      duration: reduce ? 0 : 1.6,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, start, value]);

  return (
    <span ref={ref} aria-label={`${prefix}${value}${suffix}`}>
      <span aria-hidden>
        {prefix}
        {display}
        {suffix}
      </span>
    </span>
  );
}
