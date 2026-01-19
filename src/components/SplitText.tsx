"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type ElementType, useEffect, useRef } from "react";
import { cn } from "@/lib/utils/cn";

let registered = false;
function ensurePlugins() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
}

/**
 * Word-by-word masked rise driven by GSAP ScrollTrigger.
 * Ported directly from portfolio-reference-projects-animation Text.tsx.
 */
export function SplitText({
  text,
  as = "h2",
  className,
  delay = 0,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  // biome-ignore lint/suspicious/noExplicitAny: polymorphic tag
  const Tag = as as any;

  useEffect(() => {
    ensurePlugins();
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const words = el.querySelectorAll<HTMLElement>("[data-word]");
    if (reduced) {
      gsap.set(words, { yPercent: 0, opacity: 1 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 118, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          delay,
          stagger: 0.055,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        },
      );
    }, el);
    return () => ctx.revert();
  }, [delay]);

  return (
    <Tag ref={ref as never} className={cn("block", className)}>
      {text.split(" ").map((word, i) => {
        const wordKey = `${word}-${i}`;
        return (
          <span
            key={wordKey}
            className="inline-block overflow-hidden align-bottom"
          >
            <span data-word className="inline-block will-change-transform">
              {word}
              {"\u00A0"}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
