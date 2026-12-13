"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

const TONE_PALETTE = {
  being: ["oklch(0.7 0.22 322)", "oklch(0.72 0.2 285)", "oklch(0.68 0.21 305)"],
  build: [
    "oklch(0.72 0.16 243)",
    "oklch(0.78 0.15 220)",
    "oklch(0.68 0.14 252)",
  ],
} as const;

/** Scroll-scrubbed hairline divider with ambient orb glow and optional build-mode node reticle. */
export function SectionDivider({
  variant = 0,
  tone = "being",
}: {
  variant?: 0 | 1 | 2;
  tone?: "build" | "being";
}) {
  const lineRef = useRef<SVGLineElement>(null);
  const nodeRef = useRef<SVGRectElement>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced || !ref.current || !lineRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { strokeDashoffset: 800 },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 80%",
            end: "bottom 20%",
            scrub: true,
          },
        },
      );
      if (nodeRef.current) {
        gsap.fromTo(
          nodeRef.current,
          { opacity: 0.15, scale: 0.7 },
          {
            opacity: 0.85,
            scale: 1,
            transformOrigin: "400px 6px",
            ease: "none",
            scrollTrigger: {
              trigger: ref.current,
              start: "top 75%",
              end: "bottom 25%",
              scrub: true,
            },
          },
        );
      }
    });
    return () => ctx.revert();
  }, []);

  const orbColor = TONE_PALETTE[tone][variant];

  return (
    <div
      ref={ref}
      className="relative flex items-center justify-center overflow-hidden py-6"
    >
      <div
        aria-hidden
        className="orb-drift pointer-events-none absolute h-[260px] w-[260px] rounded-full blur-[100px] opacity-[0.12]"
        style={{
          background: `radial-gradient(circle, ${orbColor}, transparent 70%)`,
          animationDelay: `${variant * -4}s`,
        }}
      />
      <svg
        aria-hidden="true"
        className="relative w-full max-w-3xl overflow-visible"
        height={tone === "build" ? "12" : "2"}
        viewBox={tone === "build" ? "0 0 800 12" : "0 0 800 2"}
        preserveAspectRatio="none"
      >
        <line
          ref={lineRef}
          x1="0"
          y1={tone === "build" ? "6" : "1"}
          x2="800"
          y2={tone === "build" ? "6" : "1"}
          stroke={orbColor}
          strokeWidth="1"
          strokeOpacity="0.4"
          strokeDasharray="800"
          strokeDashoffset="800"
        />
        {tone === "build" && (
          <rect
            ref={nodeRef}
            x="396"
            y="2"
            width="8"
            height="8"
            rx="1.5"
            transform="rotate(45 400 6)"
            fill="var(--background)"
            stroke={orbColor}
            strokeWidth="1.2"
          />
        )}
      </svg>
    </div>
  );
}
