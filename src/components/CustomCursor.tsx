"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import GlassSurface from "@/components/GlassSurface";
import { useMode, useModeStore } from "@/store/mode";

/**
 * Optical Glassmorphic Ball Cursor
 * - Hero user image (portrait): renders the full optical glassmorphic lens with
 *   dynamic backdrop refraction, caustic displacement, and chromatic aberration.
 * - Rest of the site: clean, minimal, non-distorting interactive cursor (smooth dot /
 *   crisp hover badge).
 */
export function CustomCursor() {
  const ballRef = useRef<HTMLDivElement>(null);
  const lensWrapRef = useRef<HTMLDivElement>(null);
  const standardWrapRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const lensLabelRef = useRef<HTMLSpanElement>(null);
  const coreRef = useRef<HTMLSpanElement>(null);
  const activeTextRef = useRef("");
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const evaluateTargetRef = useRef<((targetEl: Element | null) => void) | null>(
    null,
  );
  const wasTransitioningRef = useRef(false);
  const mode = useMode();
  const transitioning = useModeStore((s) => s.transitioning);

  const accentColor =
    mode === "being"
      ? "oklch(0.72 0.22 322)" // being mode violet/pink
      : "oklch(0.74 0.17 235)"; // build mode electric cyan/blue

  useEffect(() => {
    const label = labelRef.current;
    const lensLabel = lensLabelRef.current;
    if (transitioning) {
      wasTransitioningRef.current = true;
      if (label) {
        gsap.to(label, { opacity: 0, duration: 0.1, overwrite: "auto" });
      }
      if (lensLabel) {
        gsap.to(lensLabel, { opacity: 0, duration: 0.1, overwrite: "auto" });
      }
      return;
    }

    if (wasTransitioningRef.current) {
      wasTransitioningRef.current = false;
      const last = lastPointerRef.current;
      if (last) {
        evaluateTargetRef.current?.(document.elementFromPoint(last.x, last.y));
      }
    }
  }, [transitioning]);

  useEffect(() => {
    // Only run on fine-pointer devices (mouse/trackpad), not mobile touch
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const ball = ballRef.current;
    const lensWrap = lensWrapRef.current;
    const standardWrap = standardWrapRef.current;
    const badge = badgeRef.current;
    const label = labelRef.current;
    const lensLabel = lensLabelRef.current;
    const core = coreRef.current;
    if (
      !ball ||
      !lensWrap ||
      !standardWrap ||
      !badge ||
      !label ||
      !lensLabel ||
      !core
    ) {
      return;
    }

    gsap.set(ball, { xPercent: -50, yPercent: -50, opacity: 0, scale: 1 });
    const xTo = gsap.quickTo(ball, "x", { duration: 0.26, ease: "power3.out" });
    const yTo = gsap.quickTo(ball, "y", { duration: 0.26, ease: "power3.out" });

    let isLensActive = false;

    const evaluateTarget = (targetEl: Element | null) => {
      // Check if hovering specifically over the hero portrait / user image
      const heroTarget = targetEl?.closest<HTMLElement>(
        "[data-hero-portrait], [data-cursor-lens], [data-cursor='Arise']",
      );
      const isLens = Boolean(heroTarget);

      const target = targetEl?.closest<HTMLElement>(
        "[data-cursor], a, button, [role='button'], input, textarea, select",
      );
      const rawText = target?.dataset?.cursor ?? "";
      const text = rawText.toLowerCase() === "link" ? "" : rawText;
      const interactive = Boolean(target);

      if (text !== activeTextRef.current) {
        activeTextRef.current = text;
        label.textContent = text;
        lensLabel.textContent = text || "ARISE";
      } else if (isLens && !lensLabel.textContent) {
        lensLabel.textContent = "ARISE";
      }

      const hasLabel = Boolean(text);
      const isHovering = interactive;

      // Diameter based on state:
      // - Hero user image: 92px optical glass lens
      // - Custom label elsewhere (e.g. "OPEN", "VIEW"): 70px crisp badge without distortion
      // - Interactive button/link: 44px clean ring
      // - Default moving: 12px glowing core dot
      const targetSize = isLens ? 92 : hasLabel ? 70 : isHovering ? 44 : 12;

      gsap.to(ball, {
        width: targetSize,
        height: targetSize,
        duration: 0.3,
        ease: "power3.out",
        overwrite: "auto",
      });

      // Switch between the glass lens and standard non-lens representations
      if (isLens !== isLensActive) {
        isLensActive = isLens;
        if (isLens) {
          lensWrap.style.visibility = "visible";
          gsap.to(lensWrap, {
            opacity: 1,
            scale: 1,
            duration: 0.28,
            ease: "power3.out",
            overwrite: "auto",
          });
          gsap.to(standardWrap, {
            opacity: 0,
            scale: 0.8,
            duration: 0.2,
            ease: "power2.out",
            overwrite: "auto",
            onComplete: () => {
              if (isLensActive) standardWrap.style.visibility = "hidden";
            },
          });
        } else {
          standardWrap.style.visibility = "visible";
          gsap.to(standardWrap, {
            opacity: 1,
            scale: 1,
            duration: 0.28,
            ease: "power3.out",
            overwrite: "auto",
          });
          gsap.to(lensWrap, {
            opacity: 0,
            scale: 0.8,
            duration: 0.2,
            ease: "power2.out",
            overwrite: "auto",
            onComplete: () => {
              if (!isLensActive) lensWrap.style.visibility = "hidden";
            },
          });
        }
      }

      // Restore or hide the label inside the optical hero lens
      gsap.to(lensLabel, {
        opacity: isLens ? 1 : 0,
        scale: isLens ? 1 : 0.85,
        duration: 0.22,
        ease: "power2.out",
        overwrite: "auto",
      });

      // Default dot visible only when not hovering anything and not on lens
      gsap.to(core, {
        opacity: isHovering || hasLabel || isLens ? 0 : 1,
        scale: isHovering || hasLabel || isLens ? 0 : 1,
        duration: 0.2,
        ease: "power2.out",
        overwrite: "auto",
      });

      // Standard badge visible when hovering or has label (outside hero lens)
      gsap.to(badge, {
        opacity: (isHovering || hasLabel) && !isLens ? 1 : 0,
        scale: (isHovering || hasLabel) && !isLens ? 1 : 0.6,
        backgroundColor: hasLabel
          ? "rgba(10, 10, 16, 0.86)"
          : "rgba(255, 255, 255, 0.08)",
        borderColor: hasLabel
          ? "rgba(255, 255, 255, 0.22)"
          : "rgba(255, 255, 255, 0.3)",
        duration: 0.22,
        ease: "power2.out",
        overwrite: "auto",
      });

      // Label inside standard badge
      gsap.to(label, {
        opacity: hasLabel && !isLens ? 1 : 0,
        scale: hasLabel && !isLens ? 1 : 0.7,
        duration: 0.2,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    evaluateTargetRef.current = evaluateTarget;

    const onMove = (e: PointerEvent) => {
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      if (useModeStore.getState().transitioning) return;
      xTo(e.clientX);
      yTo(e.clientY);
      gsap.to(ball, { opacity: 1, duration: 0.2, overwrite: "auto" });
      evaluateTarget(e.target as Element | null);
    };

    const onDown = () => {
      gsap.to(ball, {
        scale: 0.88,
        duration: 0.14,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const onUp = () => {
      gsap.to(ball, {
        scale: 1,
        duration: 0.28,
        ease: "back.out(2)",
        overwrite: "auto",
      });
    };

    const onLeave = () => {
      gsap.to(ball, { opacity: 0, duration: 0.25 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      evaluateTargetRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={ballRef}
      data-cursor-ball
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[120] hidden items-center justify-center will-change-transform md:flex"
      style={{
        width: 12,
        height: 12,
      }}
    >
      {/* 1. HERO LENS: Only active when hovering the hero section user image */}
      <div
        ref={lensWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0"
        style={{ visibility: "hidden" }}
      >
        <GlassSurface
          width="100%"
          height="100%"
          borderRadius={9999}
          borderWidth={0.12}
          distortionScale={-240}
          displace={0.4}
          backgroundOpacity={0.06}
          saturation={1.25}
          brightness={50}
          opacity={0.88}
          blur={11}
          redOffset={0}
          greenOffset={10}
          blueOffset={20}
          refraction={true}
          renderer="auto"
          className="pointer-events-none !rounded-full"
          style={{
            boxShadow: `
              inset 0 1px 1.5px 0 rgba(255, 255, 255, 0.75),
              inset 0 -1px 2px 0 rgba(255, 255, 255, 0.18),
              0 8px 24px -4px rgba(0, 0, 0, 0.35),
              0 0 16px -2px ${accentColor}33
            `,
          }}
        >
          <span
            ref={lensLabelRef}
            className="relative z-10 select-none px-2 text-center font-mono text-[0.62rem] font-bold uppercase tracking-[0.24em] text-white"
            style={{
              textShadow:
                "0 1px 3px rgba(0, 0, 0, 0.8), 0 0 8px rgba(0, 0, 0, 0.4)",
            }}
          >
            ARISE
          </span>
        </GlassSurface>
      </div>

      {/* 2. STANDARD CURSOR: Used everywhere else across the site */}
      <div
        ref={standardWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        {/* Tiny luminous core dot in default moving state */}
        <span
          ref={coreRef}
          className="pointer-events-none absolute size-2.5 rounded-full"
          style={{
            background: accentColor,
            boxShadow: `0 0 10px 2px ${accentColor}`,
          }}
        />

        {/* Standard hover badge for cards, buttons and links (no distortion) */}
        <div
          ref={badgeRef}
          className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full backdrop-blur-md opacity-0"
          style={{
            border: "1px solid rgba(255, 255, 255, 0.2)",
            boxShadow: "0 6px 20px -2px rgba(0, 0, 0, 0.5)",
          }}
        >
          <span
            ref={labelRef}
            className="select-none px-2 text-center font-mono text-[0.62rem] font-bold uppercase tracking-[0.2em] text-white opacity-0"
            style={{
              textShadow: "0 1px 2px rgba(0, 0, 0, 0.9)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
