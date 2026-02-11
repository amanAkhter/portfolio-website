"use client";

import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { otherMode, useModeStore } from "@/store/mode";

/**
 * The hero portrait — two pixel-aligned renderings of the same frame.
 *  - cursor hover: a soft radial hole in the top image reveals the other self
 *  - click: requests a site-wide mode switch originating from that exact pixel
 * On touch: press-and-hold to peek, tap to switch.
 */
export function HeroPortrait({
  professionalPortrait,
  personalPortrait,
  professionalAlt = "Portrait of Aman Akhter",
  personalAlt = "Portrait of Aman Akhter",
}: {
  professionalPortrait: string;
  personalPortrait: string;
  professionalAlt?: string;
  personalAlt?: string;
}) {
  const mode = useModeStore((s) => s.mode);
  const requestSwitch = useModeStore((s) => s.requestSwitch);
  const wrapRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLImageElement>(null);
  const radius = useRef(0);
  const point = useRef({ x: 0, y: 0 });
  const [peeking, setPeeking] = useState(false);

  const top = mode === "build" ? professionalPortrait : personalPortrait;
  const under = mode === "build" ? personalPortrait : professionalPortrait;
  const topAlt = mode === "build" ? professionalAlt : personalAlt;

  const applyMask = useCallback(() => {
    const el = topRef.current;
    if (!el) return;
    const r = radius.current;
    const { x, y } = point.current;
    if (r < 1) {
      el.style.maskImage = "none";
      el.style.webkitMaskImage = "none";
      return;
    }
    const mask = `radial-gradient(circle ${r}px at ${x}px ${y}px, transparent 0%, transparent 58%, #000 100%)`;
    el.style.maskImage = mask;
    el.style.webkitMaskImage = mask;
  }, []);

  const setRadius = useCallback(
    (value: number) => {
      gsap.to(radius, {
        current: value,
        duration: 0.45,
        ease: "power3.out",
        onUpdate: applyMask,
      });
    },
    [applyMask],
  );

  const onMove = (e: React.PointerEvent) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    point.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    applyMask();
  };

  const onClick = (e: React.MouseEvent) => {
    requestSwitch(otherMode(mode), { x: e.clientX, y: e.clientY });
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: mode is intentionally a re-run trigger (reset peek state on mode switch), not read in the body
  useEffect(() => {
    radius.current = 0;
    applyMask();
  }, [mode, applyMask]);

  return (
    // biome-ignore lint/a11y/useSemanticElements: verbatim migration from portfolio-new (custom pointer/mask interactions need a div), full a11y pass is Phase 11
    <div
      ref={wrapRef}
      data-cursor="Arise"
      data-hero-portrait="true"
      data-cursor-lens="true"
      role="button"
      tabIndex={0}
      aria-label={`Switch to ${otherMode(mode).toUpperCase()} mode`}
      onPointerMove={onMove}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") {
          setPeeking(true);
          setRadius(190);
        }
      }}
      onPointerLeave={() => {
        setPeeking(false);
        setRadius(0);
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") {
          onMove(e);
          setPeeking(true);
          setRadius(170);
        }
      }}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") {
          setPeeking(false);
          setRadius(0);
        }
      }}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const rect = wrapRef.current?.getBoundingClientRect();
          requestSwitch(otherMode(mode), {
            x: (rect?.left ?? 0) + (rect?.width ?? 0) / 2,
            y: (rect?.top ?? 0) + (rect?.height ?? 0) / 2,
          });
        }
      }}
      className="relative isolate w-full cursor-none select-none touch-none"
    >
      <div
        className="pointer-events-none absolute -inset-10 -z-10 rounded-full opacity-70 blur-3xl transition-opacity duration-700"
        style={{
          background:
            "radial-gradient(circle at 50% 40%, color-mix(in oklab, var(--glow) 45%, transparent), transparent 65%)",
          opacity: peeking ? 0.95 : 0.5,
        }}
      />
      {under ? (
        // biome-ignore lint/performance/noImgElement: runtime radial-mask + ref manipulation on the image element, next/image swap is Phase 11 alongside the real R2 URLs
        <img
          src={under}
          alt=""
          aria-hidden
          className="w-full select-none"
          draggable={false}
        />
      ) : null}
      {top ? (
        // biome-ignore lint/performance/noImgElement: runtime radial-mask + ref manipulation on the image element, next/image swap is Phase 11 alongside the real R2 URLs
        <img
          ref={topRef}
          src={top}
          alt={topAlt}
          className="absolute inset-0 h-full w-full select-none"
          draggable={false}
        />
      ) : null}
      <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[0.6rem] uppercase tracking-[0.28em] text-muted-foreground md:hidden">
        hold to peek · tap to switch
      </span>
    </div>
  );
}
