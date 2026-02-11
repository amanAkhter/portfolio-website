"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useProjectTransition } from "@/components/ProjectTransition";
import { createLensMapUrl, LENS_BEZEL } from "@/lib/lensMap";
import { useModeStore } from "@/store/mode";

const FILTER_ID = "mode-lens-refraction";
const LENS_NAME = "mode-lens";

/** Radius of the lens at click time: half of the 92px cursor lens. */
const START_RADIUS = 92; // old : 46
/** The new mode is revealed inside this fraction of the lens radius. */
const SEAM = 1.0; // old : 1.0
/** Final lens radius as a multiple of the distance to the farthest corner. */
const REACH = 1.5; // old : 1.5
const MAX_RADIUS = 4200;
const DURATION = 1250;
const EASING = "cubic-bezier(0.55, 0.04, 0.3, 1)";
/** Largest sideways shift of the refracted backdrop, in px. */
const MAX_SHIFT = 200; // old : 90
/** Red / green / blue displacement multipliers (chromatic dispersion). */
const DISPERSION = [1, 1.05, 1.1];

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * The single mechanism for every BUILD <-> BEING change, wherever it starts.
 *
 * Browsers with the View Transitions API: the glass lens under the cursor
 * grows from its own size until it has swallowed the viewport. The page is
 * committed to the new mode at the first frame and the new mode is shown live
 * inside the lens, the old mode outside it. The lens rim refracts both, and
 * damped ripple rings trail behind it.
 *
 * Everything else (and reduced motion): the original overlay wipe / crossfade.
 */
export function ModeTransition() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const mapImageRef = useRef<SVGFEImageElement>(null);
  const mapRefs = useRef<Array<SVGFEDisplacementMapElement | null>>([]);
  const requestId = useModeStore((s) => s.requestId);
  const origin = useModeStore((s) => s.origin);
  const transitioning = useModeStore((s) => s.transitioning);
  const commit = useModeStore((s) => s.commit);
  const endTransition = useModeStore((s) => s.endTransition);
  const { entering } = useProjectTransition();
  const lastRequestId = useRef(requestId);

  useEffect(() => {
    const url = createLensMapUrl();
    if (!url) return;
    mapImageRef.current?.setAttribute("href", url);
    const warm = new Image();
    warm.src = url;
    warm.decode().catch(() => {});
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: fires once per requestId increment by design
  useEffect(() => {
    if (
      entering ||
      !transitioning ||
      !requestId ||
      requestId === lastRequestId.current
    ) {
      lastRequestId.current = requestId;
      return;
    }
    lastRequestId.current = requestId;

    const el = overlayRef.current;
    const lens = lensRef.current;
    if (!el) {
      commit();
      endTransition();
      return;
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? window.innerHeight / 2;
    const far = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    if (!reduced && lens && "startViewTransition" in document) {
      const maps = mapRefs.current.filter(
        (node): node is SVGFEDisplacementMapElement => node !== null,
      );
      return runLens({
        lens,
        maps,
        x,
        y,
        far,
        commit,
        done: endTransition,
      });
    }

    const r = far;
    gsap.killTweensOf(el);
    el.style.pointerEvents = "auto";

    if (reduced) {
      // Simplified, still-polished fallback: a crossfade rather than a wipe.
      gsap.set(el, { clipPath: "none", opacity: 0 });
      const tl = gsap.timeline({ onComplete: endTransition });
      tl.to(el, { opacity: 1, duration: 0.22, onComplete: commit })
        .to(el, { opacity: 0, duration: 0.28 })
        .set(el, { pointerEvents: "none" });
      return () => void tl.kill();
    }

    gsap.set(el, {
      opacity: 1,
      clipPath: `circle(0px at ${x}px ${y}px)`,
    });

    const tl = gsap.timeline({ onComplete: endTransition });
    tl.to(el, {
      clipPath: `circle(${r}px at ${x}px ${y}px)`,
      duration: 0.72,
      ease: "power3.inOut",
      onComplete: commit,
    })
      .to(el, { opacity: 0, duration: 0.55, ease: "power2.out" }, ">-0.05")
      .set(el, { pointerEvents: "none", clipPath: "none" });

    return () => void tl.kill();
  }, [requestId]);

  return (
    <>
      <svg
        aria-hidden
        width="0"
        height="0"
        focusable="false"
        className="pointer-events-none fixed left-0 top-0"
      >
        <title>Mode switch lens filter</title>
        <defs>
          <filter
            id={FILTER_ID}
            colorInterpolationFilters="sRGB"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
          >
            <feImage
              ref={mapImageRef}
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap
              ref={(node) => {
                mapRefs.current[0] = node;
              }}
              in="SourceGraphic"
              in2="map"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
              result="shiftRed"
            />
            <feColorMatrix
              in="shiftRed"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="red"
            />
            <feDisplacementMap
              ref={(node) => {
                mapRefs.current[1] = node;
              }}
              in="SourceGraphic"
              in2="map"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
              result="shiftGreen"
            />
            <feColorMatrix
              in="shiftGreen"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="green"
            />
            <feDisplacementMap
              ref={(node) => {
                mapRefs.current[2] = node;
              }}
              in="SourceGraphic"
              in2="map"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
              result="shiftBlue"
            />
            <feColorMatrix
              in="shiftBlue"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="blue"
            />
            <feBlend in="red" in2="green" mode="screen" result="redGreen" />
            <feBlend in="redGreen" in2="blue" mode="screen" />
          </filter>
        </defs>
      </svg>

      <div
        ref={lensRef}
        aria-hidden
        className="pointer-events-none fixed h-2 w-2"
        style={{ left: 0, top: 0 }}
      />

      <div
        ref={overlayRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[90] opacity-0"
        style={{
          background:
            "radial-gradient(circle at center, color-mix(in oklab, var(--glow) 55%, var(--background)), var(--background) 72%)",
        }}
      >
        <div className="noise scanlines absolute inset-0" />
      </div>
    </>
  );
}

function runLens({
  lens,
  maps,
  x,
  y,
  far,
  commit,
  done,
}: {
  lens: HTMLElement;
  maps: SVGFEDisplacementMapElement[];
  x: number;
  y: number;
  far: number;
  commit: () => void;
  done: () => void;
}) {
  const root = document.documentElement;
  const ball = document.querySelector<HTMLElement>("[data-cursor-ball]");
  const r0 = START_RADIUS;
  const r1 = Math.min(MAX_RADIUS, far * REACH);
  // progress at which the refracting rim has left the screen
  const rimGone = Math.min(
    1,
    Math.max(0, (far / (1 - LENS_BEZEL) - r0) / (r1 - r0)),
  );
  const chromium = /Chrome\//.test(navigator.userAgent);
  let frame = 0;
  let finished = false;
  const activeLens = ball ?? lens;

  const refract = (progress: number) => {
    const radius = r0 + (r1 - r0) * progress;
    const shift = Math.min(MAX_SHIFT, radius * 0.4);
    const calm = 1 - smoothstep(rimGone, 1, progress);
    maps.forEach((map, i) => {
      map.setAttribute("scale", String(2 * shift * calm * DISPERSION[i]));
    });
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    root.removeAttribute("data-lens-vt");
    root.removeAttribute("data-lens-fx");
    root.style.removeProperty("--lens-x");
    root.style.removeProperty("--lens-y");
    activeLens.style.removeProperty("view-transition-name");
    refract(0);
    done();
  };

  root.setAttribute("data-lens-vt", "");
  root.setAttribute("data-lens-fx", chromium ? "svg" : "frost");
  root.style.setProperty("--lens-x", `${x}px`);
  root.style.setProperty("--lens-y", `${y}px`);
  activeLens.style.setProperty("view-transition-name", LENS_NAME);
  refract(0);

  const transition = document.startViewTransition(() => {
    flushSync(commit);
    root.setAttribute("data-mode", useModeStore.getState().mode);
  });

  transition.ready
    .then(() => {
      const timing: KeyframeAnimationOptions = {
        duration: DURATION,
        easing: EASING,
        fill: "both",
      };
      const side = (r: number) => `${2 * r}px`;
      const shift = (r: number) => `translate(${x - r}px, ${y - r}px)`;
      const lensMotion = root.animate(
        {
          width: [side(r0), side(r1)],
          height: [side(r0), side(r1)],
          transform: [shift(r0), shift(r1)],
        },
        { ...timing, pseudoElement: `::view-transition-group(${LENS_NAME})` },
      );
      root.animate(
        {
          clipPath: [
            `circle(${r0 * SEAM}px at ${x}px ${y}px)`,
            `circle(${r1 * SEAM}px at ${x}px ${y}px)`,
          ],
        },
        { ...timing, pseudoElement: "::view-transition-new(root)" },
      );
      const tick = () => {
        const progress = lensMotion.effect?.getComputedTiming().progress;
        refract(typeof progress === "number" ? progress : 1);
        frame = requestAnimationFrame(tick);
      };
      tick();
    })
    .catch(() => {});

  transition.finished.then(finish, finish);

  return () => {
    finish();
  };
}
