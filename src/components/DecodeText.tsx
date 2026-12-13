"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&*+/<>";

/** Decodes text characters from telemetry glyphs on scroll entry. */
export function DecodeText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = text;
      return;
    }

    let frame = 0;
    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        const run = () => {
          frame += 1;
          const revealed = Math.floor(frame / 1.6);
          el.textContent = text
            .split("")
            .map((c, i) =>
              i < revealed || c === " "
                ? c
                : (GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? c),
            )
            .join("");
          if (revealed <= text.length) raf = requestAnimationFrame(run);
        };
        raf = requestAnimationFrame(run);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
